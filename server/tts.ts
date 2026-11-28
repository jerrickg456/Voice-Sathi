// server/tts.ts – keyless, offline text-to-speech fallback using eSpeak NG (open source, GPL-3).
// Used only when the citizen's browser has no voice for their language (e.g. desktop Chrome has
// no Tamil/Telugu/Kannada/Bengali/Marathi voice). Edge and Android Chrome speak natively.

import { spawn, spawnSync } from "child_process";
import type { Express } from "express";
import { z } from "zod";
import { LANG_CODES, type Lang } from "@shared/i18n";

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

// Small LRU cache: questions repeat for every citizen, so most requests are cache hits.
const cache = new Map<string, Buffer>();
const MAX_CACHE = 300;
const remember = (k: string, b: Buffer) => {
  cache.set(k, b);
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value!);
};

function synth(text: string, lang: Lang): Promise<Buffer> {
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

export function registerTtsRoutes(app: Express) {
  app.get("/api/tts", async (req, res) => {
    if (!espeakAvailable) return res.status(503).json({ message: "Server voice not installed (espeak-ng). Text is shown on screen." });
    const q = z.object({ lang: z.enum(LANG_CODES as [Lang, ...Lang[]]), text: z.string().min(1).max(1200) }).safeParse(req.query);
    if (!q.success) return res.status(400).json({ message: "Invalid request" });
    const key = `${q.data.lang}|${q.data.text}`;
    try {
      let wav = cache.get(key);
      if (!wav) { wav = await synth(q.data.text, q.data.lang); remember(key, wav); }
      res.set({ "Content-Type": "audio/wav", "Cache-Control": "public, max-age=86400" }).send(wav);
    } catch {
      res.status(500).json({ message: "Speech failed" });
    }
  });
}
