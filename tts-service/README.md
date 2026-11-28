# VoiceSathi neural voice service

Natural-sounding speech for **Bengali, Marathi, Tamil, Telugu and Kannada** using Meta's open
[MMS-TTS](https://huggingface.co/facebook/mms-tts) models. These are the languages that desktop browsers
like Chrome on Windows usually cannot speak. Free, runs on CPU, no API keys.

- `GET /tts?lang=ta&text=...` returns a WAV file. Numbers and ₹ are read out in words (Indian lakh/crore system).
- `GET /health` lists the languages and which models are loaded.
- The main app uses this service automatically when it is reachable (`NEURAL_TTS_URL`, default
  `http://127.0.0.1:5050`). If it is down, the app falls back to eSpeak NG, so it is never silent.

## Run locally
```bash
python -m venv .venv && .venv/Scripts/pip install -r requirements.txt      # Windows (use .venv/bin on Linux/Mac)
.venv/Scripts/python -m uvicorn app:app --port 5050
```
The first start downloads about 700 MB of models. Each language uses roughly 150 MB of RAM.

## With Docker
`docker compose --profile voice up --build` (from the repo root) starts the app **and** this service.

## Free hosting for the deployed app
Render's free plan (512 MB) is too small for these models. Deploy this folder as a free
**Hugging Face Docker Space** (CPU basic, 16 GB RAM), then set `NEURAL_TTS_URL=https://<you>-<space>.hf.space`
on the main app.

Licence note: the MMS-TTS weights are CC-BY-NC 4.0 (non-commercial), which is fine for this prototype.
A commercial launch would switch to a commercially licensed voice (e.g. AI4Bharat Indic-TTS, or a paid API).
