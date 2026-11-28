// server/voice-routes.ts – VoiceSathi API
//
//   GET  /api/health                 liveness for Docker / Render
//   GET  /api/status                 which speech + understanding engines are active
//   POST /api/understand             one utterance -> field values / command / intent
//   POST /api/transcribe             16 kHz WAV (base64) -> text via Wispr Flow (optional)
//   POST /api/cases                  save a profile, get a reference no. + entitlement report
//   GET  /api/cases/:ref             open a saved case (shareable link / voice "status")
//
// Everything works with ZERO keys: the offline parser handles understanding and the
// browser handles speech. LLM_API_KEY and WISPR_API_KEY only make it better.

import type { Express, Request, Response } from "express";
import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { LANG_CODES, type Lang } from "@shared/i18n";
import { PROFILE_FIELDS, activeFields, type Profile } from "@shared/profile";
import { type EntitlementReport } from "@shared/schemes";
import { evaluate } from "@shared/catalog";
import { espeakAvailable } from "./tts";
import {
  parseField, extractMany, detectCommand, detectScheme, detectFieldMention, parseYesNo, normalise,
  type FieldValue,
} from "@shared/voice-parser";

// ---------------- config ----------------
const env = (k: string, d = "") => (process.env[k] ?? d).trim();
const LLM_API_KEY = env("LLM_API_KEY");
const LLM_BASE_URL = env("LLM_BASE_URL", "https://integrate.api.nvidia.com/v1").replace(/\/$/, "");
const LLM_MODEL = env("LLM_MODEL", "meta/llama-3.1-8b-instruct");
const WISPR_API_KEY = env("WISPR_API_KEY");
const WISPR_API_URL = env("WISPR_API_URL", "https://platform-api.wisprflow.ai/api/v1/dash/api");
const DATA_DIR = env("DATA_DIR", path.resolve(process.cwd(), "data"));

const langSchema = z.enum(LANG_CODES as [Lang, ...Lang[]]);
const profileSchema = z.record(z.union([z.string(), z.number(), z.boolean()]));

// ---------------- case store (memory + JSON file) ----------------
interface StoredCase {
  ref: string;
  lang: Lang;
  profile: Profile;
  report: EntitlementReport;
  channel: string;
  createdAt: string;
}
const cases = new Map<string, StoredCase>();
const CASES_FILE = path.join(DATA_DIR, "cases.json");

function loadCases() {
  try {
    const rows: StoredCase[] = JSON.parse(fs.readFileSync(CASES_FILE, "utf8"));
    rows.forEach((c) => cases.set(c.ref, c));
  } catch { /* first run or read-only fs – memory only */ }
}
let saveTimer: NodeJS.Timeout | null = null;
function saveCases() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(CASES_FILE, JSON.stringify(Array.from(cases.values()).slice(-5000)));
    } catch { /* ignore – still in memory */ }
  }, 500);
}
loadCases();

function newRef(): string {
  // VS-2611-4F7A: short enough to read out over a phone call
  const d = new Date();
  const yymm = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}`;
  let ref = "";
  do ref = `VS-${yymm}-${randomBytes(2).toString("hex").toUpperCase()}`; while (cases.has(ref));
  return ref;
}

// ---------------- tiny rate limiter (per IP, per minute) ----------------
const hits = new Map<string, { n: number; t: number }>();
function limited(req: Request, res: Response, max: number): boolean {
  const key = `${req.ip}:${req.path}`;
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.t > 60_000) { hits.set(key, { n: 1, t: now }); return false; }
  if (++h.n > max) { res.status(429).json({ message: "Too many requests, please slow down." }); return true; }
  return false;
}

// ---------------- optional LLM understanding ----------------
async function llmExtract(fieldIds: string[], utterance: string, lang: Lang): Promise<Record<string, unknown> | null> {
  if (!LLM_API_KEY) return null;
  const spec = PROFILE_FIELDS.filter((f) => fieldIds.includes(f.id)).map((f) => {
    const opts = f.options ? ` one of [${f.options.map((o) => o.value).join(", ")}]` : "";
    return `- ${f.id} (${f.kind}${opts}): ${f.label.en}`;
  }).join("\n");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 6000);
  try {
    const r = await fetch(`${LLM_BASE_URL}/chat/completions`, {
      method: "POST", signal: ctrl.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${LLM_API_KEY}` },
      body: JSON.stringify({
        model: LLM_MODEL, temperature: 0, max_tokens: 300,
        messages: [
          { role: "system", content: "You extract welfare-application answers from Indian citizens' speech (Hindi, English, Hinglish, Bengali, Marathi, Tamil, Telugu, Kannada, code-mixed). Return ONLY a JSON object with the requested keys that are clearly stated. Names in their original script. Money as a plain rupee number (2 lakh = 200000, monthly income x12 for yearly). yesno as true/false. Omit anything not stated." },
          { role: "user", content: `Fields:\n${spec}\n\nLanguage: ${lang}\nSpeech: """${utterance}"""` },
        ],
      }),
    });
    if (!r.ok) return null;
    const data: any = await r.json();
    const json = String(data?.choices?.[0]?.message?.content ?? "").match(/\{[\s\S]*\}/)?.[0];
    return json ? JSON.parse(json) : null;
  } catch { return null; } finally { clearTimeout(timer); }
}

/** LLM output goes back through the same strict parser, so validation is identical either way. */
function validate(raw: Record<string, unknown>): Record<string, FieldValue> {
  const out: Record<string, FieldValue> = {};
  for (const [id, v] of Object.entries(raw)) {
    const f = PROFILE_FIELDS.find((x) => x.id === id);
    if (!f || v === null || v === undefined || v === "") continue;
    const r = parseField(f, typeof v === "boolean" ? (v ? "yes" : "no") : String(v));
    if (r.ok && !r.skipped) out[id] = r.value!;
  }
  return out;
}

const SHARE_WORDS = ["share", "whatsapp", "send", "भेजो", "भेजें", "शेयर", "व्हाट्सएप", "पाठवा", "পাঠান", "শেয়ার", "அனுப்பு", "பகிர்", "పంపు", "షేర్", "ಕಳುಹಿಸಿ", "ಹಂಚಿ"];
const PRINT_WORDS = ["print", "pdf", "download", "प्रिंट", "डाउनलोड", "প্রিন্ট", "அச்சிடு", "ప్రింట్", "ಮುದ್ರಿಸಿ"];
const DOCS_WORDS = ["document", "documents", "papers", "kagaz", "kaagaz", "दस्तावेज़", "दस्तावेज", "कागज़", "कागज", "कागदपत्रे", "কাগজ", "নথি", "ஆவணம்", "ஆவணங்கள்", "పత్రాలు", "ದಾಖಲೆ"];

// ---------------- routes ----------------
export function registerVoiceRoutes(app: Express) {
  app.get("/api/health", (_req, res) => res.json({ ok: true, cases: cases.size, uptime: Math.round(process.uptime()) }));

  app.get("/api/status", (_req, res) => {
    res.json({
      understanding: LLM_API_KEY ? "llm+rules" : "rules",
      stt: WISPR_API_KEY ? "wispr" : "browser",
      serverTts: espeakAvailable,
      llmModel: LLM_API_KEY ? LLM_MODEL : null,
      notes: [
        LLM_API_KEY ? `AI understanding: ${LLM_MODEL} (offline parser as fallback)` : "AI key not set – built-in offline parser in use",
        WISPR_API_KEY ? "Speech-to-text: Wispr Flow API (browser as fallback)" : "Wispr Flow key not set – browser speech recognition in use",
      ],
    });
  });

  app.post("/api/understand", async (req, res) => {
    if (limited(req, res, 120)) return;
    const parsed = z.object({
      utterance: z.string().min(1).max(3000),
      lang: langSchema.default("hi"),
      stage: z.enum(["interview", "review", "results"]).default("interview"),
      fieldId: z.string().optional(),
      profile: profileSchema.default({}),
    }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid request" });
    const { utterance, lang, stage, fieldId } = parsed.data;
    const profile = parsed.data.profile as Profile;
    const t = normalise(utterance);

    const command = detectCommand(utterance);
    if (command && command !== "skip") return res.json({ type: "command", command });

    if (stage === "review" || stage === "results") {
      if (SHARE_WORDS.some((w) => t.includes(w))) return res.json({ type: "share" });
      if (PRINT_WORDS.some((w) => t.includes(w))) return res.json({ type: "print" });
      if (DOCS_WORDS.some((w) => t.includes(w)) && !detectScheme(utterance)) return res.json({ type: "documents" });
      const scheme = stage === "results" ? detectScheme(utterance) : null;
      if (scheme) return res.json({ type: "scheme", schemeId: scheme });
      const field = detectFieldMention(utterance);
      if (field) return res.json({ type: "edit", fieldId: field });
      const yn = parseYesNo(utterance);
      if (yn !== null) return res.json({ type: "confirm", value: yn });
      return res.json({ type: "unknown" });
    }

    // ---- interview ----
    const field = PROFILE_FIELDS.find((f) => f.id === fieldId);
    if (!field) return res.status(400).json({ message: "Unknown field" });
    if (command === "skip") {
      return field.optional ? res.json({ type: "values", values: { [field.id]: "" }, engine: "rules" }) : res.json({ type: "invalid", error: "required" });
    }

    let values: Record<string, FieldValue> = {};
    let engine: "rules" | "llm" = "rules";
    const words = t.split(" ").length;

    if (LLM_API_KEY && words >= 3) {
      const wanted = words >= 6 ? activeFields(profile).map((f) => f.id).concat(["landAcres", "incomeTaxPayer"]) : [field.id];
      const llm = await llmExtract(Array.from(new Set(wanted)), utterance, lang);
      if (llm) { values = validate(llm); if (Object.keys(values).length) engine = "llm"; }
    }
    if (words >= 6) {
      for (const [k, v] of Object.entries(extractMany(utterance))) if (values[k] === undefined) values[k] = v as FieldValue;
    }
    if (values[field.id] === undefined) {
      const r = parseField(field, utterance);
      if (r.ok) values[field.id] = r.value!;
      else if (!Object.keys(values).length) return res.json({ type: "invalid", error: r.error, engine });
    }
    res.json({ type: "values", values, engine });
  });

  app.post("/api/transcribe", async (req, res) => {
    if (!WISPR_API_KEY) return res.status(503).json({ message: "Wispr Flow key not set – using browser speech recognition." });
    if (limited(req, res, 40)) return;
    const body = z.object({ audio: z.string().min(100).max(34_000_000), lang: langSchema.default("hi"), autodetect: z.boolean().default(false) }).safeParse(req.body);
    if (!body.success) return res.status(400).json({ message: "Invalid audio" });
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const r = await fetch(WISPR_API_URL, {
        method: "POST", signal: ctrl.signal,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${WISPR_API_KEY}` },
        body: JSON.stringify({
          audio: body.data.audio,
          // Hinglish & code-mixing are normal here: allow English alongside the chosen language
          language: body.data.autodetect ? [] : Array.from(new Set([body.data.lang, "en"])),
          context: {
            app: { name: "VoiceSathi", type: "other" },
            dictionary_context: ["VoiceSathi", "PM-KISAN", "Ayushman", "Aadhaar", "Ujjwala", "MGNREGA", "SVANidhi", "Mudra", "Sukanya", "Jan Dhan", "lakh", "hazaar", "kutcha", "pucca", "OBC", "SC", "ST"],
            textbox_contents: { before_text: "", selected_text: "", after_text: "" },
          },
        }),
      });
      const data: any = await r.json().catch(() => ({}));
      if (!r.ok) return res.status(502).json({ message: data?.detail || `Wispr error ${r.status}` });
      res.json({ text: String(data.text ?? "").trim(), detectedLanguage: data.detected_language ?? null, ms: data.total_time ?? null });
    } catch {
      res.status(502).json({ message: "Could not reach Wispr Flow" });
    } finally { clearTimeout(timer); }
  });

  app.post("/api/cases", (req, res) => {
    if (limited(req, res, 20)) return;
    const parsed = z.object({ profile: profileSchema, lang: langSchema.default("hi"), channel: z.string().max(20).default("voice") }).safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: "Invalid case" });
    const profile = parsed.data.profile as Profile;
    if (!profile.age || !profile.occupation) return res.status(400).json({ message: "Profile incomplete" });
    const c: StoredCase = {
      ref: newRef(), lang: parsed.data.lang, profile, report: evaluate(profile),
      channel: parsed.data.channel, createdAt: new Date().toISOString(),
    };
    cases.set(c.ref, c);
    saveCases();
    res.status(201).json(c);
  });

  app.get("/api/cases/:ref", (req, res) => {
    const ref = req.params.ref.toUpperCase().replace(/\s+/g, "");
    const c = cases.get(ref);
    if (!c) return res.status(404).json({ message: "Case not found" });
    res.json(c);
  });
}
