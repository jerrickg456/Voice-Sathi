// server/voice-routes.ts – VoiceSathi API
//
//   GET  /api/health                 liveness for Docker / Render
//   GET  /api/status                 which speech + understanding engines are active
//   POST /api/understand             one utterance -> field values / command / intent
//   POST /api/cases                  save a profile, get a reference no. + entitlement report
//   GET  /api/cases/:ref             open a saved case (shareable link / voice "status")
//
// Everything works with ZERO keys: the offline parser handles understanding and the
// browser handles speech. LLM_API_KEY only makes understanding better.

import type { Express, Request, Response } from "express";
import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";
import { z } from "zod";
import { LANG_CODES, type Lang } from "@shared/i18n";
import { PROFILE_FIELDS, type Profile } from "@shared/profile";
import { type EntitlementReport } from "@shared/schemes";
import { evaluate, SCHEMES } from "@shared/catalog";
import { serverVoiceAvailable, neuralLanguages } from "./tts";
import {
  parseField, extractMany, detectCommand, detectScheme, detectFieldMention, parseYesNo, normalise,
  type FieldValue,
} from "@shared/voice-parser";

// ---------------- config ----------------
const env = (k: string, d = "") => (process.env[k] || "").trim() || d;   // empty value = use the default
// Optional AI understanding. GROQ_API_KEY alone is enough (fast, free tier); any other OpenAI-compatible
// provider works via LLM_API_KEY + LLM_BASE_URL + LLM_MODEL. Without a key the offline parser does everything.
const GROQ_API_KEY = env("GROQ_API_KEY");
const LLM_API_KEY = env("LLM_API_KEY") || GROQ_API_KEY;
const LLM_BASE_URL = env("LLM_BASE_URL", GROQ_API_KEY ? "https://api.groq.com/openai/v1" : "https://integrate.api.nvidia.com/v1").replace(/\/$/, "");
const LLM_MODEL = env("LLM_MODEL", GROQ_API_KEY ? "openai/gpt-oss-120b" : "meta/llama-3.1-8b-instruct");
const LLM_PROVIDER = LLM_BASE_URL.includes("groq.com") ? "Groq" : LLM_BASE_URL.includes("nvidia") ? "NVIDIA" : "OpenAI-compatible";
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
/** One JSON-mode chat call; null on any error/timeout so the offline parser takes over. */
async function llmJson(system: string, user: string, maxTokens = 300): Promise<Record<string, unknown> | null> {
  if (!LLM_API_KEY) return null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  const reasoning = /gpt-oss|qwen3|deepseek-r1/i.test(LLM_MODEL);   // reasoning models: keep thinking short
  const call = (jsonMode: boolean) => fetch(`${LLM_BASE_URL}/chat/completions`, {
    method: "POST", signal: ctrl.signal,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${LLM_API_KEY}` },
    body: JSON.stringify({
      model: LLM_MODEL, temperature: 0, max_tokens: reasoning ? maxTokens + 700 : maxTokens,
      ...(reasoning ? { reasoning_effort: "low" } : {}),
      ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
      messages: [{ role: "system", content: system }, { role: "user", content: user }],
    }),
  });
  try {
    let r = await call(true);
    if (r.status === 400) r = await call(false);          // provider without JSON mode
    if (!r.ok) return null;
    const data: any = await r.json();
    const json = String(data?.choices?.[0]?.message?.content ?? "").match(/\{[\s\S]*\}/)?.[0];
    return json ? JSON.parse(json) : null;
  } catch { return null; } finally { clearTimeout(timer); }
}

const LANG_HINT = "Indian citizens' speech (Hindi, English, Hinglish, Bengali, Marathi, Tamil, Telugu, Kannada, often code-mixed and transcribed by speech recognition, so expect spelling mistakes)";

async function llmExtract(fieldIds: string[], utterance: string, lang: Lang): Promise<Record<string, unknown> | null> {
  const spec = PROFILE_FIELDS.filter((f) => fieldIds.includes(f.id)).map((f) => {
    const opts = f.options ? ` one of [${f.options.map((o) => o.value).join(", ")}]` : "";
    return `- ${f.id} (${f.kind}${opts}): ${f.label.en}`;
  }).join("\n");
  return llmJson(
    `You extract welfare-application answers from ${LANG_HINT}. Return ONLY a JSON object with the requested keys that are clearly stated or clearly implied (e.g. "I grow wheat" means occupation farmer; "my wife and 3 kids" means familyMembers 5). Names in their original script. Money as a plain rupee number (2 lakh = 200000; monthly income x12 for yearly). yesno as true/false. Choice fields must use exactly one of the listed values. Omit anything not stated.`,
    `Fields:\n${spec}\n\nLanguage: ${lang}\nSpeech: """${utterance}"""`,
  );
}

const SCHEME_LIST = SCHEMES.map((s) => `${s.id}: ${s.name.en}`).join("\n");
type Intent = { type: "scheme"; schemeId: string } | { type: "edit"; fieldId: string } | { type: "confirm"; value: boolean } | { type: "share" | "print" | "documents" | "unknown" };

/** Free-form follow-ups on the review/results screens ("is there anything for my daughter's studies?"). */
async function llmIntent(utterance: string, lang: Lang, stage: "review" | "results", eligibleIds: string[]): Promise<Intent | null> {
  const fields = PROFILE_FIELDS.map((f) => `${f.id}: ${f.label.en}`).join("\n");
  const out = await llmJson(
    `You route what a citizen says to a welfare-scheme assistant. Input is ${LANG_HINT}. Reply with ONLY JSON, one of:
{"type":"scheme","schemeId":"<id>"}  - they ask about a scheme or a need a scheme covers (pick the best id from the list; prefer ids they are eligible for)
{"type":"edit","fieldId":"<id>"}     - they want to change one of their answers
{"type":"confirm","value":true|false} - plain yes/no (yes = go ahead / correct)
{"type":"share"} | {"type":"print"} | {"type":"documents"} - share on WhatsApp / print / which documents to bring
{"type":"unknown"} - anything else`,
    `Stage: ${stage}\nEligible scheme ids: ${eligibleIds.join(", ") || "(none yet)"}\n\nSchemes:\n${SCHEME_LIST}\n\nAnswer fields:\n${fields}\n\nLanguage: ${lang}\nSpeech: """${utterance}"""`,
    80,
  );
  if (!out || typeof out.type !== "string") return null;
  if (out.type === "scheme" && stage === "results" && SCHEMES.some((s) => s.id === out.schemeId)) return { type: "scheme", schemeId: String(out.schemeId) };
  if (out.type === "edit" && PROFILE_FIELDS.some((f) => f.id === out.fieldId)) return { type: "edit", fieldId: String(out.fieldId) };
  if (out.type === "confirm" && typeof out.value === "boolean") return { type: "confirm", value: out.value };
  if (out.type === "share" || out.type === "print" || out.type === "documents") return { type: out.type };
  return null;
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
      serverTts: serverVoiceAvailable(),
      neuralVoices: neuralLanguages(),
      llmModel: LLM_API_KEY ? LLM_MODEL : null,
      llmProvider: LLM_API_KEY ? LLM_PROVIDER : null,
      notes: [
        LLM_API_KEY ? `AI understanding: ${LLM_PROVIDER} ${LLM_MODEL} (offline parser as fallback)` : "AI key not set – built-in offline parser in use",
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
      // rules found nothing: let the AI interpret free-form questions
      if (LLM_API_KEY) {
        const eligible = stage === "results" ? evaluate(profile).results.filter((r) => r.verdict !== "no").map((r) => r.id) : [];
        const intent = await llmIntent(utterance, lang, stage, eligible);
        if (intent) return res.json({ ...intent, engine: "llm" });
      }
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
      const wanted = words >= 6 ? PROFILE_FIELDS.map((f) => f.id) : [field.id];   // long answers can mention anything
      const llm = await llmExtract(Array.from(new Set(wanted)), utterance, lang);
      if (llm) { values = validate(llm); if (Object.keys(values).length) engine = "llm"; }
    }
    if (words >= 6) {
      for (const [k, v] of Object.entries(extractMany(utterance))) if (values[k] === undefined) values[k] = v as FieldValue;
    }
    // the AI read a long sentence and found no name: don't let the rules guess one from random words
    const aiSkippedName = engine === "llm" && words >= 6 && field.id === "name";
    if (values[field.id] === undefined && !aiSkippedName) {
      const r = parseField(field, utterance);
      if (r.ok) values[field.id] = r.value!;
      else if (!Object.keys(values).length) {
        // short answer the rules could not read (e.g. "chhota sa kheti ka kaam"): one AI attempt before re-asking
        if (LLM_API_KEY && words < 3) {
          const llm = await llmExtract([field.id], utterance, lang);
          const v = llm ? validate(llm) : {};
          if (v[field.id] !== undefined) return res.json({ type: "values", values: v, engine: "llm" });
        }
        return res.json({ type: "invalid", error: r.error, engine });
      }
    }
    res.json({ type: "values", values, engine });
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
