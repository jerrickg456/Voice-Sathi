// client/src/hooks/use-voice-loop.ts
// Promise-based speak() / listen() so a conversation reads like a script:
//   await speak(question); const answer = await listen();
// listen() uses Wispr Flow (server-side key) when configured, else the browser's Web Speech API.

import { useCallback, useEffect, useRef, useState } from "react";
import { bcp47, type Lang } from "@shared/i18n";
import { recordAnswer, type Recording } from "@/lib/wav-recorder";

export type VoiceState = "idle" | "speaking" | "listening" | "transcribing";
export type SttEngine = "browser" | "wispr";

/** serverTts: the server can speak (eSpeak NG) for languages the browser has no voice for. */
export function useVoiceLoop(lang: Lang, engine: SttEngine = "browser", serverTts = false) {
  const [state, setState] = useState<VoiceState>("idle");
  const [interim, setInterim] = useState("");
  const [level, setLevel] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [lastEngine, setLastEngine] = useState<SttEngine | null>(null);
  const recRef = useRef<any>(null);
  const wavRef = useRef<Recording | null>(null);
  const cancelled = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const SR = typeof window !== "undefined" ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : null;
  const canRecord = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);
  const canListen = Boolean(SR) || (engine === "wispr" && canRecord);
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

  /** Play server-generated speech (offline eSpeak NG) and resolve when it ends. */
  const speakServer = useCallback((text: string, l: Lang): Promise<void> => new Promise((resolve) => {
    const a = new Audio(`/api/tts?lang=${l}&text=${encodeURIComponent(text.slice(0, 1200))}`);
    audioRef.current = a;
    let done = false;
    const finish = () => { if (!done) { done = true; audioRef.current = null; setState("idle"); resolve(); } };
    a.onended = finish; a.onerror = finish;
    setState("speaking");
    a.play().catch(finish);
    setTimeout(finish, Math.min(40000, 3000 + text.length * 110));
  }), []);

  const speak = useCallback((text: string, l: Lang = lang): Promise<void> => new Promise((resolve) => {
    if (!text) return resolve();
    if (!canSpeak) { if (serverTts) speakServer(text, l).then(resolve); else resolve(); return; }
    const voice = pickVoice(l);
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

  const listenBrowser = useCallback((l: Lang): Promise<string | null> => new Promise((resolve) => {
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
    setInterim(""); setState("listening"); setLastEngine("browser");
    try { rec.start(); } catch { setState("idle"); resolve(""); }
  }), [SR]);

  const listenWispr = useCallback(async (l: Lang): Promise<string | null> => {
    cancelled.current = false;
    setState("listening"); setInterim(""); setLastEngine("wispr");
    const rec = recordAnswer({ onLevel: setLevel });
    wavRef.current = rec;
    const audio = await rec.promise;
    wavRef.current = null; setLevel(0);
    if (cancelled.current) { setState("idle"); return null; }
    if (!audio) { setState("idle"); return ""; }
    setState("transcribing");
    try {
      const r = await fetch("/api/transcribe", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ audio, lang: l }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data?.message);
      return String(data.text || "");
    } catch {
      setState("idle");
      return SR ? listenBrowser(l) : ""; // Wispr down → browser, never leave the citizen stuck
    } finally {
      setState((s) => (s === "transcribing" ? "idle" : s));
    }
  }, [SR, listenBrowser]);

  /** Resolves with the transcript; "" on silence; null if cancelled by stop(). */
  const listen = useCallback((l: Lang = lang) =>
    engine === "wispr" && canRecord ? listenWispr(l) : listenBrowser(l), [engine, canRecord, lang, listenWispr, listenBrowser]);

  const stop = useCallback(() => {
    cancelled.current = true;
    if (canSpeak) window.speechSynthesis.cancel();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    try { recRef.current?.abort(); } catch { /* noop */ }
    wavRef.current?.cancel();
    setState("idle"); setInterim("");
  }, [canSpeak]);

  /** End listening now but keep what was heard. */
  const finish = useCallback(() => {
    try { recRef.current?.stop(); } catch { /* noop */ }
    wavRef.current?.stop();
  }, []);

  useEffect(() => () => stop(), [stop]);

  return { state, interim, level, speak, listen, stop, finish, canListen, canSpeak, hasVoiceFor, hasBrowserVoice, engine, lastEngine };
}
