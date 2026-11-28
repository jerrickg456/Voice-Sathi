"""VoiceSathi neural voice service – free, offline, no API keys.

Meta's open MMS-TTS models (VITS) give natural-sounding speech for Bengali, Marathi, Tamil, Telugu
and Kannada: languages most desktop browsers (e.g. Chrome on Windows) have no voice for.
The main app calls GET /tts?lang=ta&text=... and falls back to eSpeak NG if this service is down.

Run:  python -m uvicorn app:app --host 0.0.0.0 --port 5050
Models: facebook/mms-tts-{ben,mar,tam,tel,kan} (CC-BY-NC 4.0 – fine for this non-commercial prototype).
"""
import io
import os
import re
import threading
from collections import OrderedDict

import numpy as np
import scipy.io.wavfile as wavfile
import torch
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import JSONResponse, Response
from transformers import AutoTokenizer, VitsModel

from indic_numbers import verbalise

MODELS = {"bn": "facebook/mms-tts-ben", "mr": "facebook/mms-tts-mar", "ta": "facebook/mms-tts-tam",
          "te": "facebook/mms-tts-tel", "kn": "facebook/mms-tts-kan"}
LANGS = [l for l in os.environ.get("TTS_LANGS", ",".join(MODELS)).split(",") if l in MODELS]
torch.set_num_threads(max(1, (os.cpu_count() or 2) // 2))

app = FastAPI(title="VoiceSathi neural TTS")
_models: dict[str, tuple] = {}
_lock = threading.Lock()
_cache: "OrderedDict[str, bytes]" = OrderedDict()
CACHE_MAX = 500


def load(lang: str):
    with _lock:
        if lang not in _models:
            tok = AutoTokenizer.from_pretrained(MODELS[lang])
            model = VitsModel.from_pretrained(MODELS[lang]).eval()
            model.speaking_rate = 1.05   # a touch faster than the default reading pace
            model.noise_scale = 0.6      # slightly steadier, less "wobbly" voice
            _models[lang] = (tok, model, set(tok.get_vocab().keys()))
        return _models[lang]


def clean(text: str, lang: str, vocab: set) -> list[str]:
    """Numbers → words, drop symbols the model never saw, split into short sentences for natural pauses."""
    text = verbalise(text, lang)
    text = re.sub(r"[“”\"'()\[\]*_#·•→–—/|]", " ", text)
    sentences = [s.strip() for s in re.split(r"(?<=[।.!?:;])\s+|\n+", text) if s.strip()]
    out = []
    for s in sentences:
        kept = "".join(ch for ch in s.lower() if ch in vocab or ch == " ")
        kept = re.sub(r"\s+", " ", kept).strip()
        if kept:
            out.append(kept)
    return out


def synth(text: str, lang: str) -> bytes:
    tok, model, vocab = load(lang)
    sr = model.config.sampling_rate
    pause = np.zeros(int(sr * 0.25), dtype=np.float32)
    chunks = []
    for sentence in clean(text, lang, vocab):
        inputs = tok(sentence, return_tensors="pt")
        if inputs["input_ids"].shape[-1] < 2:
            continue
        with torch.no_grad():
            wav = model(**inputs).waveform[0].numpy().astype(np.float32)
        chunks += [wav, pause]
    audio = np.concatenate(chunks) if chunks else np.zeros(int(sr * 0.2), dtype=np.float32)
    peak = float(np.max(np.abs(audio))) or 1.0
    audio = np.clip(audio / peak * 0.9, -1, 1)          # normalise loudness
    pcm = (audio * 32767).astype(np.int16)
    buf = io.BytesIO()
    wavfile.write(buf, sr, pcm)
    return buf.getvalue()


@app.on_event("startup")
def warm():
    # Load models in the background so the service answers /health immediately.
    def run():
        for lang in LANGS:
            load(lang)
            synth("1", lang)
    threading.Thread(target=run, daemon=True).start()


@app.get("/health")
def health():
    return JSONResponse({"ok": True, "langs": LANGS, "loaded": sorted(_models)})


@app.get("/tts")
def tts(lang: str = Query(...), text: str = Query(..., min_length=1, max_length=1500)):
    if lang not in LANGS:
        raise HTTPException(404, f"No neural voice for '{lang}'")
    key = f"{lang}|{text}"
    if key in _cache:
        _cache.move_to_end(key)
        wav = _cache[key]
    else:
        wav = synth(text, lang)
        _cache[key] = wav
        if len(_cache) > CACHE_MAX:
            _cache.popitem(last=False)
    return Response(wav, media_type="audio/wav", headers={"Cache-Control": "public, max-age=86400"})
