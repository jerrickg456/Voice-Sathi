// server/tts.ts – keyless server voices for languages the citizen's browser cannot speak
// (e.g. Chrome on Windows has no Tamil/Telugu/Kannada/Bengali/Marathi voice).
//
//   1. Neural voice service (tts-service/, Meta MMS-TTS, free & offline) – natural sound.
//      Found at NEURAL_TTS_URL, default http://127.0.0.1:5050 (local) / http://tts:5050 (compose).
//   2. eSpeak NG (open source, in the Docker image) – robotic but always available.
// Edge and Android Chrome have natural voices built in, so the browser handles those first.

import { spawn, spawnSync } from "child_process";
import type { Express } from "express";
import { z } from "zod";
import { LANG_CODES, type Lang } from "@shared/i18n";

// ---------------- 1. neural voice service ----------------
const NEURAL_URL = (process.env.NEURAL_TTS_URL || "http://127.0.0.1:5050").replace(/\/$/, "");
let neuralLangs = new Set<string>();

async function probeNeural() {
  try {
    const r = await fetch(`${NEURAL_URL}/health`, { signal: AbortSignal.timeout(2000) });
    const d: any = await r.json();
    neuralLangs = new Set<string>(d?.langs ?? []);
  } catch {
    neuralLangs = new Set();
  }
}
probeNeural();
setInterval(probeNeural, 30_000).unref();

export const neuralAvailable = () => neuralLangs.size > 0;
export const neuralLanguages = () => Array.from(neuralLangs);

async function neural(text: string, lang: Lang): Promise<Buffer> {
  const r = await fetch(`${NEURAL_URL}/tts?lang=${lang}&text=${encodeURIComponent(text)}`, { signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`neural tts ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

// ---------------- 2. eSpeak NG ----------------
const ESPEAK_VOICE: Record<Lang, string> = { hi: "hi", en: "en-gb", bn: "bn", mr: "mr", ta: "ta", te: "te", kn: "kn" };
// Linux/Docker: on PATH. Windows: the winget / installer default location.
const CANDIDATES = [process.env.ESPEAK_BIN, "espeak-ng", "C:/Program Files/eSpeak NG/espeak-ng.exe", "C:/Program Files (x86)/eSpeak NG/espeak-ng.exe"].filter(Boolean) as string[];

function detect(): string | null {
  for (const bin of CANDIDATES) {
    try { if (spawnSync(bin, ["--version"], { timeout: 3000 }).status === 0) return bin; } catch { /* try next */ }
  }
  return null;
}
const FOUND = detect();
const BIN = FOUND ?? "espeak-ng";
export const espeakAvailable = FOUND !== null;

function espeak(text: string, lang: Lang): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    // text goes in on stdin, never as a shell argument
    const p = spawn(BIN, ["-v", ESPEAK_VOICE[lang], "-s", lang === "en" ? "160" : "140", "-p", "55", "--stdout"], { stdio: ["pipe", "pipe", "ignore"] });
    const out: Buffer[] = [];
    const timer = setTimeout(() => { p.kill(); reject(new Error("tts timeout")); }, 15000);
    p.stdout.on("data", (d: Buffer) => out.push(d));
    p.on("error", (e) => { clearTimeout(timer); reject(e); });
    p.on("close", (code) => { clearTimeout(timer); code === 0 ? resolve(Buffer.concat(out)) : reject(new Error(`espeak exit ${code}`)); });
    p.stdin.end(text);
  });
}

// Small LRU cache: questions repeat for every citizen, so most requests are cache hits.
const cache = new Map<string, Buffer>();
const MAX_CACHE = 600;
const remember = (k: string, b: Buffer) => {
  cache.set(k, b);
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value!);
};

export const serverVoiceAvailable = () => espeakAvailable || neuralAvailable();

export function registerTtsRoutes(app: Express) {
  app.get("/api/tts", async (req, res) => {
    const q = z.object({ lang: z.enum(LANG_CODES as [Lang, ...Lang[]]), text: z.string().min(1).max(1200) }).safeParse(req.query);
    if (!q.success) return res.status(400).json({ message: "Invalid request" });
    const { lang, text } = q.data;
    const useNeural = neuralLangs.has(lang);
    if (!useNeural && !espeakAvailable) return res.status(503).json({ message: "No server voice available. Text is shown on screen." });

    const key = `${useNeural ? "n" : "e"}|${lang}|${text}`;
    try {
      let wav = cache.get(key);
      if (!wav) {
        try {
          wav = useNeural ? await neural(text, lang) : await espeak(text, lang);
        } catch (e) {
          if (!useNeural || !espeakAvailable) throw e;
          wav = await espeak(text, lang);           // neural service hiccup → robotic but never silent
        }
        remember(key, wav);
      }
      res.set({ "Content-Type": "audio/wav", "Cache-Control": "public, max-age=86400", "X-Voice": useNeural ? "neural" : "espeak" }).send(wav);
    } catch {
      res.status(500).json({ message: "Speech failed" });
    }
  });
}
