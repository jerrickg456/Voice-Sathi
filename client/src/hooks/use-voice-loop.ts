// client/src/hooks/use-voice-loop.ts
// Promise-based speak() / listen() so a conversation reads like a script:
//   await speak(question); const answer = await listen();
// Listening uses the browser's built-in Web Speech API (no keys). Speaking uses the browser's own
// voices, or the server's offline eSpeak NG voice when the browser has none for that language.

import { useCallback, useEffect, useRef, useState } from "react";
import { bcp47, type Lang } from "@shared/i18n";

export type VoiceState = "idle" | "speaking" | "listening";

const ttsUrl = (l: Lang, s: string) => `/api/tts?lang=${l}&text=${encodeURIComponent(s.slice(0, 1200))}`;

/** Split on sentence ends (incl. the Devanagari danda); merge very short pieces into the previous one. */
export function splitSentences(text: string): string[] {
  const parts = text.split(/(?<=[।.!?])\s+/).map((x) => x.trim()).filter(Boolean);
  const out: string[] = [];
  for (const p of parts) {
    if (out.length && p.length < 12) out[out.length - 1] += " " + p; else out.push(p);
  }
  return out;
}

/** serverTts: the server can speak (eSpeak NG) for languages the browser has no voice for. */
export function useVoiceLoop(lang: Lang, serverTts = false) {
  const [state, setState] = useState<VoiceState>("idle");
  const [interim, setInterim] = useState("");
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const recRef = useRef<any>(null);
  const cancelled = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const SR = typeof window !== "undefined" ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : null;
  const canListen = Boolean(SR);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  useEffect(() => {
    if (!canSpeak) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, [canSpeak]);

  const pickVoice = useCallback((l: Lang) => {
    const code = bcp47(l).toLowerCase();
    const same = voices.filter((v) => v.lang.replace("_", "-").toLowerCase() === code);
    const prefix = voices.filter((v) => v.lang.toLowerCase().startsWith(code.slice(0, 2)));
    const pool = same.length ? same : prefix;
    return pool.find((v) => /google/i.test(v.name)) || pool.find((v) => /natural|online/i.test(v.name)) || pool[0];
  }, [voices]);

  const hasBrowserVoice = useCallback((l: Lang) => Boolean(pickVoice(l)), [pickVoice]);
  const hasVoiceFor = useCallback((l: Lang) => Boolean(pickVoice(l)) || serverTts, [pickVoice, serverTts]);

  /**
   * Play server-generated speech (neural MMS voice, or eSpeak NG) sentence by sentence:
   * the next sentence is fetched while the current one plays, so speech starts in ~1 s.
   */
  const speakServer = useCallback(async (text: string, l: Lang): Promise<void> => {
    const sentences = splitSentences(text);
    if (!sentences.length) return;
    cancelled.current = false;
    setState("speaking");
    const fetchClip = (s: string) => fetch(ttsUrl(l, s)).then((r) => (r.ok ? r.blob() : null)).catch(() => null);
    let next = fetchClip(sentences[0]);
    for (let i = 0; i < sentences.length; i++) {
      const blob = await next;
      if (i + 1 < sentences.length) next = fetchClip(sentences[i + 1]);
      if (cancelled.current) break;
      if (!blob) continue;
      await new Promise<void>((resolve) => {
        const url = URL.createObjectURL(blob);
        const a = new Audio(url);
        audioRef.current = a;
        let done = false;
        const finish = () => { if (!done) { done = true; URL.revokeObjectURL(url); resolve(); } };
        a.onended = finish; a.onerror = finish; a.onpause = finish;
        a.play().catch(finish);
        setTimeout(finish, 30000);
      });
    }
    audioRef.current = null;
    setState("idle");
  }, []);

  /** Warm the server voice cache for lines we know will be spoken (questions etc.). */
  const prefetch = useCallback((lines: string[], l: Lang) => {
    if (!serverTts || pickVoice(l)) return;
    let i = 0;
    const work = () => {
      const s = lines[i++];
      if (!s) return;
      Promise.all(splitSentences(s).map((x) => fetch(ttsUrl(l, x)).catch(() => null))).finally(work);
    };
    work(); // one line at a time so it never competes hard with live speech
  }, [serverTts, pickVoice]);

  const speak = useCallback((text: string, l: Lang = lang): Promise<void> => new Promise((resolve) => {
    if (!text) return resolve();
    const voice = canSpeak ? pickVoice(l) : undefined;
    // never read Tamil with an English voice: use the server voice, or show text only
    if (!voice) { if (serverTts) speakServer(text, l).then(resolve); else resolve(); return; }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = l === "en" ? 1.0 : 0.95;
    let done = false;
    const finish = () => { if (!done) { done = true; setState("idle"); resolve(); } };
    u.onend = finish; u.onerror = finish;
    setState("speaking");
    window.speechSynthesis.speak(u);
    setTimeout(finish, Math.min(25000, 1500 + text.length * 85)); // some engines never fire onend
  }), [canSpeak, lang, pickVoice, serverTts, speakServer]);

  /** Resolves with the transcript; "" on silence; null if cancelled by stop(). */
  const listen = useCallback((l: Lang = lang): Promise<string | null> => new Promise((resolve) => {
    if (!SR) return resolve("");
    cancelled.current = false;
    const rec = new SR();
    recRef.current = rec;
    rec.lang = bcp47(l); rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    let finalText = "";
    rec.onresult = (e: any) => {
      let tmp = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalText += e.results[i][0].transcript; else tmp += e.results[i][0].transcript;
      }
      setInterim(finalText + tmp);
    };
    rec.onerror = () => {};
    rec.onend = () => {
      recRef.current = null; setState("idle"); setInterim("");
      resolve(cancelled.current ? null : finalText.trim());
    };
    setInterim(""); setState("listening");
    try { rec.start(); } catch { setState("idle"); resolve(""); }
  }), [SR, lang]);

  const stop = useCallback(() => {
    cancelled.current = true;
    if (canSpeak) window.speechSynthesis.cancel();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    try { recRef.current?.abort(); } catch { /* noop */ }
    setState("idle"); setInterim("");
  }, [canSpeak]);

  /** End listening now but keep what was heard. */
  const finish = useCallback(() => {
    try { recRef.current?.stop(); } catch { /* noop */ }
  }, []);

  useEffect(() => () => stop(), [stop]);

  return { state, interim, speak, listen, stop, finish, canListen, canSpeak, hasVoiceFor, hasBrowserVoice, prefetch };
}
