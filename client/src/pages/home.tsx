// client/src/pages/home.tsx – VoiceSathi main screen.
// One voice conversation: welcome → adaptive interview → spoken review → entitlement report
// → voice Q&A about any scheme / documents → WhatsApp share, print, shareable link.

import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Mic, Square, Send, RotateCcw, Printer, Share2, Link2, ShieldCheck, Sparkles, Loader2, Keyboard, Volume2, ClipboardList,
  User, Users, CalendarDays, MapPin, Home, Briefcase, Sprout, Receipt, IndianRupee, Shield, Landmark, ShoppingBasket,
  Flame, Baby, Heart, HeartHandshake, Accessibility, Phone,
} from "lucide-react";
import logo from "../voice-sathi-logo.png";
import { LANGS, fmt, inr, type Lang } from "@shared/i18n";
import { activeFields, displayValue, getField, nextField, SKIPPED_LABEL, type Profile, type ProfileField } from "@shared/profile";
import { DOCS, WHERE, type EntitlementReport } from "@shared/schemes";
import { getScheme, SCHEMES } from "@shared/catalog";
import { useVoiceLoop } from "@/hooks/use-voice-loop";
import { COPY } from "@/lib/copy";
import { ResultsView, shareText, headline } from "@/components/results-view";

type Stage = "welcome" | "interview" | "review" | "results";
type Msg = { who: "bot" | "user"; text: string; via?: "voice" | "dictated" | "typed" };
type Status = { understanding: string; serverTts?: boolean; neuralVoices?: string[]; notes: string[] };
type CaseRes = { ref: string; report: EntitlementReport; createdAt: string };

const spell = (ref: string) => ref.replace(/-/g, " ").split("").join(" ").replace(/\s+/g, " ");

async function post<T>(url: string, body: unknown): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d?.message || r.statusText);
  return d as T;
}

function initialLang(): Lang {
  const saved = typeof localStorage !== "undefined" ? localStorage.getItem("vs-lang") : null;
  if (saved && LANGS.some((l) => l.code === saved)) return saved as Lang;
  const nav = typeof navigator !== "undefined" ? navigator.language.slice(0, 2) : "hi";
  return (LANGS.find((l) => l.code === nav)?.code ?? "hi") as Lang;
}

export default function HomePage() {
  const [lang, setLangState] = useState<Lang>(initialLang);
  const { data: status } = useQuery<Status>({ queryKey: ["/api/status"], queryFn: () => fetch("/api/status").then((r) => r.json()) });
  const voice = useVoiceLoop(lang, Boolean(status?.serverTts));

  const [stage, setStage] = useState<Stage>("welcome");
  const [profile, setProfile] = useState<Profile>({});
  const [answered, setAnswered] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState<ProfileField | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [handsFree, setHandsFree] = useState(true);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<CaseRes | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [splash, setSplash] = useState(() => typeof window !== "undefined" && !new URLSearchParams(window.location.search).get("case"));
  useEffect(() => { if (splash) { const t = setTimeout(() => setSplash(false), 1500); return () => clearTimeout(t); } }, [splash]);

  // Mirror of state for async voice loops (closures would otherwise see stale values).
  const S = useRef({ stage, profile, answered, current, lang, handsFree, result, returnToReview: false, fails: 0 });
  Object.assign(S.current, { stage, profile, answered, current, lang, handsFree, result });
  const chatEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const L = (k: keyof typeof COPY) => COPY[k][S.current.lang];

  // When this language will use the server voice, warm its cache with the fixed lines (welcome + questions).
  useEffect(() => {
    if (!status?.serverTts) return;
    const t = setTimeout(() => voice.prefetch([COPY.welcome[lang], ...activeFields({}).map((f) => f.question[lang]), COPY.review[lang], COPY.askMore[lang]], lang), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, status?.serverTts, voice.hasBrowserVoice(lang)]);

  // Scroll only the chat box, never the page (the page may be showing results).
  useEffect(() => {
    const box = chatEnd.current?.parentElement;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [messages, voice.interim]);

  const setLang = (l: Lang) => { voice.stop(); setLangState(l); S.current.lang = l; localStorage.setItem("vs-lang", l); };
  const push = (m: Msg) => setMessages((p) => [...p, m]);

  const say = async (line: string, thenListen = true) => {
    push({ who: "bot", text: line });
    await voice.speak(line, S.current.lang);
    if (thenListen && S.current.handsFree && voice.canListen) {
      const heard = await voice.listen(S.current.lang);
      if (heard) await handle(heard, "voice");
      else if (heard === "") push({ who: "bot", text: L("silence") });
    } else inputRef.current?.focus();
  };

  // ---------- flow ----------
  const ask = async (f: ProfileField, prefix = "") => {
    setCurrent(f); S.current.current = f;
    await say(prefix ? `${prefix} ${f.question[S.current.lang]}` : f.question[S.current.lang]);
  };

  const askNext = async (prefix = "") => {
    const f = nextField(S.current.profile, S.current.answered);
    if (!f) return goReview(prefix);
    await ask(f, prefix);
  };

  const goReview = async (prefix = "") => {
    S.current.returnToReview = false;
    setCurrent(null); S.current.current = null;
    setStage("review"); S.current.stage = "review";
    await say(`${prefix} ${L("review")}`.trim());
  };

  const begin = async () => {
    setStage("interview"); S.current.stage = "interview";
    push({ who: "bot", text: L("welcome") });
    await voice.speak(L("welcome"), S.current.lang);
    await askNext();
  };

  const evaluateNow = async () => {
    setBusy(true);
    push({ who: "bot", text: L("checking") });
    try {
      const c = await post<CaseRes>("/api/cases", { profile: S.current.profile, lang: S.current.lang, channel: "voice" });
      setResult(c); S.current.result = c;
      setStage("results"); S.current.stage = "results";
      window.history.replaceState(null, "", `/?case=${c.ref}`);
      setTimeout(() => document.getElementById("schemes")?.scrollIntoView({ behavior: "smooth", block: "start" }), 300);
      const lang = S.current.lang;
      const parts = [headline(c.report, lang, S.current.profile.name)];
      if (c.report.coverValue) parts.push(fmt(COPY.coverSay[lang], { cover: inr(c.report.coverValue) }));
      const top = c.report.results.filter((r) => r.verdict === "eligible").slice(0, 3).map((r) => getScheme(r.id)!.name[lang]);
      if (top.length) parts.push(fmt(COPY.topSay[lang], { list: top.join(", ") })); else parts.push(COPY.noneSay[lang]);
      parts.push(fmt(COPY.refSay[lang], { ref: spell(c.ref) }), COPY.askMore[lang]);
      setBusy(false);
      await say(parts.join(" "));
    } catch (e: any) {
      push({ who: "bot", text: String(e.message) });
    } finally { setBusy(false); }
  };

  const restart = async (announce: boolean) => {
    voice.stop();
    setProfile({}); setAnswered(new Set()); setResult(null); setHighlight(null); setCurrent(null);
    Object.assign(S.current, { profile: {}, answered: new Set(), result: null, current: null, returnToReview: false });
    window.history.replaceState(null, "", "/");
    if (announce) { push({ who: "bot", text: L("restartSay") }); setStage("interview"); S.current.stage = "interview"; await askNext(); }
    else { setMessages([]); setStage("welcome"); S.current.stage = "welcome"; }
  };

  const shareNow = () => {
    const c = S.current.result; if (!c) return;
    const url = `${window.location.origin}/case/${c.ref}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(shareText(c.report, S.current.lang, S.current.profile.name, c.ref, url))}`, "_blank");
  };

  const editField = async (id: string) => {
    const f = getField(id); if (!f) return;
    voice.stop();
    S.current.returnToReview = true;
    setStage("interview"); S.current.stage = "interview";
    await ask(f);
  };

  /** The brain: route one utterance by stage. */
  const handle = async (utterance: string, via: Msg["via"]) => {
    const u = utterance.trim(); if (!u) return;
    push({ who: "user", text: u, via });
    const cur = S.current;
    setBusy(true);
    try {
      if (cur.stage === "welcome") { setBusy(false); return await begin(); }

      if (cur.stage === "review" || cur.stage === "results") {
        const r = await post<any>("/api/understand", { utterance: u, lang: cur.lang, stage: cur.stage, profile: cur.profile });
        setBusy(false);
        if (r.type === "command" && r.command === "restart") return await restart(true);
        if (r.type === "command" && r.command === "repeat") return await say(cur.stage === "review" ? L("review") : L("askMore"));
        if (r.type === "edit") return await editField(r.fieldId);
        if (cur.stage === "review") return r.type === "confirm" && r.value ? await evaluateNow() : await say(L("whichChange"));
        // results stage
        const lang = cur.lang;
        if (r.type === "scheme") {
          const s = getScheme(r.schemeId)!;
          const res = cur.result?.report.results.find((x) => x.id === s.id);
          setHighlight(s.id);
          document.getElementById(`scheme-${s.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
          const reason = res ? res.reason[lang] : COPY.notEligible[lang];
          return await say(fmt(COPY.schemeSay[lang], {
            name: s.name[lang], benefit: s.benefit[lang], reason,
            where: s.where.map((w) => WHERE[w][lang]).join(", "), docs: s.docs.map((d) => DOCS[d][lang]).join(", "),
          }));
        }
        if (r.type === "documents") return await say(fmt(COPY.docsSay[lang], { docs: (cur.result?.report.documents ?? []).map((d) => DOCS[d][lang]).join(", ") }));
        if (r.type === "share") { push({ who: "bot", text: COPY.sharedSay[lang] }); return shareNow(); }
        if (r.type === "print") return window.print();
        return await say(COPY.askMore[lang]);
      }

      // ---- interview ----
      const field = cur.current ?? nextField(cur.profile, cur.answered);
      if (!field) { setBusy(false); return await goReview(); }
      const r = await post<any>("/api/understand", { utterance: u, lang: cur.lang, stage: "interview", fieldId: field.id, profile: cur.profile });
      setBusy(false);

      if (r.type === "command") {
        if (r.command === "repeat") return await ask(field);
        if (r.command === "restart") return await restart(true);
        if (r.command === "help") return await ask(field, field.hint ? `“${field.hint[cur.lang]}”.` : "");
        if (r.command === "back") {
          const order = activeFields(cur.profile).map((f) => f.id);
          const prev = order.slice(0, Math.max(0, order.indexOf(field.id))).reverse().find((id) => cur.answered.has(id));
          if (prev) { const a = new Set(cur.answered); a.delete(prev); setAnswered(a); S.current.answered = a; return await ask(getField(prev)!); }
          return await ask(field);
        }
      }

      if (r.type === "values") {
        const p: Profile = { ...cur.profile };
        const a = new Set(cur.answered);
        const echo: string[] = [];
        for (const [id, v] of Object.entries<any>(r.values)) {
          if (id !== field.id && a.has(id)) continue; // extras never overwrite earlier answers
          const f = getField(id); if (!f) continue;
          (p as any)[id] = v === "" ? undefined : v;
          a.add(id);
          echo.push(v === "" ? SKIPPED_LABEL[cur.lang] : displayValue(f, v, cur.lang));
        }
        setProfile(p); setAnswered(a); Object.assign(S.current, { profile: p, answered: a, fails: 0 });
        const prefix = echo.slice(0, 4).join(", ") + ".";
        if (!a.has(field.id)) return await ask(field, prefix);
        if (S.current.returnToReview) return await goReview(prefix);
        return await askNext(prefix);
      }

      // invalid answer
      S.current.fails += 1;
      const why = r.error === "wrong_length" ? L("wrongPhone") : r.error === "out_of_range" ? L("outOfRange") : r.error === "required" ? L("required") : L("notCaught");
      const hint = S.current.fails >= 2 && field.hint ? ` “${field.hint[cur.lang]}”.` : "";
      return await ask(field, why + hint);
    } catch (e: any) {
      push({ who: "bot", text: String(e?.message || e) });
    } finally { setBusy(false); }
  };

  // ---------- inputs ----------
  const micClick = async () => {
    if (voice.state === "listening") return voice.finish();
    if (voice.state === "speaking") voice.stop();
    if (stage === "welcome") return begin();
    const heard = await voice.listen(lang);
    if (heard) await handle(heard, "voice");
  };

  // Wispr Flow (and other dictation tools) insert a whole sentence into the focused box at once.
  // A burst like that is sent automatically after a short pause – no Enter key needed.
  const autoSendTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestText = useRef("");
  const onTextChange = (v: string) => {
    const burst = v.length - latestText.current.length >= 12;
    latestText.current = v; setText(v);
    if (autoSendTimer.current) clearTimeout(autoSendTimer.current);
    if (burst) autoSendTimer.current = setTimeout(() => { if (latestText.current.trim()) sendText(latestText.current, "dictated"); }, 1200);
  };

  const sendText = async (value = text, via?: Msg["via"]) => {
    const v = value.trim(); if (!v) return;
    if (autoSendTimer.current) clearTimeout(autoSendTimer.current);
    latestText.current = "";
    setText(""); voice.stop();
    if (S.current.stage === "welcome") { setStage("interview"); S.current.stage = "interview"; const f = nextField({}, new Set()); setCurrent(f); S.current.current = f; }
    // A long, fluent paragraph arriving at once is almost always a Wispr Flow dictation.
    await handle(v, via ?? (v.split(/\s+/).length >= 5 ? "dictated" : "typed"));
  };

  // ---------- open a shared case from ?case= ----------
  const loadCase = useCallback(async (ref: string) => {
    const r = await fetch(`/api/cases/${ref}`);
    if (!r.ok) return;
    const c = await r.json();
    setProfile(c.profile); setResult(c); setStage("results");
    const lg = S.current.lang;
    setMessages([{ who: "bot", text: `${headline(c.report, lg, c.profile.name)} ${fmt(COPY.refSay[lg], { ref: c.ref })}` }, { who: "bot", text: COPY.askMore[lg] }]);
    setAnswered(new Set(Object.keys(c.profile)));
    Object.assign(S.current, { profile: c.profile, result: c, stage: "results" });
  }, []);
  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("case");
    if (ref) loadCase(ref);
  }, [loadCase]);

  const fields = activeFields(profile);
  const done = fields.filter((f) => answered.has(f.id)).length;
  const pct = Math.round((done / Math.max(1, fields.length)) * 100);
  const micBusy = voice.state !== "idle";

  // ---------- UI (classic VoiceSathi look: blue gov header, stacked white cards, orange mic) ----------
  const usingServerVoice = voice.hasVoiceFor(lang) && !voice.hasBrowserVoice(lang);
  const isEdge = typeof navigator !== "undefined" && /Edg\//.test(navigator.userAgent);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 overflow-x-hidden">
      {splash && <Splash />}

      <header className="bg-blue-600 text-white shadow-lg print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button onClick={() => restart(false)} className="flex items-center gap-3 text-left">
            <div className="bg-white p-2 rounded-lg shadow"><Mic className="w-6 h-6 text-blue-600" /></div>
            <div>
              <div className="text-xl font-bold leading-tight">VoiceSathi</div>
              <div className="text-blue-100 text-xs md:text-sm">{COPY.govSubtitle[lang]}</div>
            </div>
          </button>
          <div className="hidden md:block text-right text-sm text-blue-100 max-w-xs">{COPY.tagline[lang]}</div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* ---------- language ---------- */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 md:p-6 print:hidden">
          <div className="text-center mb-4">
            <h2 className="text-lg md:text-xl font-semibold text-gray-900">{COPY.langTitle[lang]}</h2>
            <p className="text-sm text-gray-600">{COPY.langSub[lang]}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3" role="radiogroup" aria-label={COPY.chooseLang[lang]}>
            {LANGS.map((l) => (
              <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code}
                className={`rounded-lg border py-3 px-2 transition shadow-sm ${lang === l.code ? "bg-blue-600 text-white border-blue-600 shadow-md" : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-white hover:border-blue-300"}`}>
                <div className={`text-xs font-semibold tracking-wider ${lang === l.code ? "text-blue-100" : "text-gray-500"}`}>{l.code === "en" ? "GB" : "IN"}</div>
                <div className="font-bold text-base mt-1">{l.native}</div>
                <div className={`text-xs ${lang === l.code ? "text-blue-100" : "text-gray-500"}`}>{l.english}</div>
              </button>
            ))}
          </div>
        </section>

        {/* ---------- voice card ---------- */}
        <section className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-sm border border-gray-200 p-5 md:p-8 print:hidden">
          <div className="text-center">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">{COPY.voiceTitle[lang]}</h2>
            <p className="text-gray-600 mt-2">{COPY.voiceSub[lang]}</p>
            <div className="inline-flex items-center gap-1.5 text-xs bg-white border border-green-200 text-green-700 rounded-full px-3 py-1 mt-3">
              <ShieldCheck className="w-3.5 h-3.5" /> {COPY.privacy[lang]}
            </div>
            <div>
              <button onClick={stage === "welcome" ? begin : micClick} aria-label={COPY.tapMic[lang]} data-testid="start"
                disabled={stage !== "welcome" && !voice.canListen}
                className={`relative mx-auto mt-6 w-28 h-28 md:w-32 md:h-32 rounded-full grid place-items-center text-white shadow-xl transition disabled:opacity-40
                  ${voice.state === "listening" ? "bg-red-500 scale-110" : voice.state === "speaking" ? "bg-green-500" : "bg-orange-500 hover:bg-orange-600 hover:scale-105"}`}>
                {(voice.state === "listening" || stage === "welcome") && <span className={`absolute inset-0 rounded-full animate-ping opacity-40 ${voice.state === "listening" ? "bg-red-400" : "bg-orange-400"}`} />}
                {voice.state === "listening" ? <Square className="w-10 h-10 relative" /> : <Mic className="w-12 h-12 relative" />}
              </button>
            </div>
            <div className="mt-4 text-gray-700 font-medium">
              {stage === "welcome" ? COPY.start[lang] : voice.state === "listening" ? COPY.listening[lang] : voice.state === "speaking" ? COPY.speaking[lang] : COPY.tapMic[lang]}
            </div>
            {stage !== "welcome" && (
              <label className="text-xs text-gray-500 inline-flex items-center gap-1.5 mt-1 cursor-pointer select-none">
                <input type="checkbox" checked={handsFree} onChange={(e) => setHandsFree(e.target.checked)} /> {COPY.handsFree[lang]}
              </label>
            )}
          </div>

          {/* conversation */}
          {messages.length > 0 && (
            <div className="mt-6 bg-white rounded-lg border border-gray-200 p-4 space-y-2.5 max-h-80 overflow-y-auto text-left">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.who === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[15px] leading-relaxed ${m.who === "user" ? "bg-blue-600 text-white rounded-br-sm" : "bg-gray-100 text-gray-800 rounded-bl-sm"}`}>
                    {m.text}
                    {m.via === "dictated" && <div className="text-[10px] opacity-75 mt-0.5">✨ {COPY.dictated[lang]}</div>}
                  </div>
                </div>
              ))}
              {voice.interim && <div className="flex justify-end"><div className="max-w-[85%] rounded-2xl px-3.5 py-2 bg-blue-100 text-blue-900 italic">{voice.interim}…</div></div>}
              {busy && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
              <div ref={chatEnd} />
            </div>
          )}

          {current && stage === "interview" && (
            <div data-field={current.id} className="mt-3 px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900 flex gap-2 text-left">
              <Volume2 className="w-4 h-4 mt-0.5 shrink-0" />
              <div><b>{current.question[lang]}</b>{current.hint && <span className="text-amber-700/80"> · “{current.hint[lang]}”</span>}</div>
            </div>
          )}

          <div className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Keyboard className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea ref={inputRef} value={text} onChange={(e) => onTextChange(e.target.value)} rows={2}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendText(); } }}
                placeholder={COPY.typeHere[lang]} data-testid="wispr-input"
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 bg-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-300" />
            </div>
            <button onClick={() => sendText()} disabled={!text.trim()} className="px-4 rounded-lg bg-blue-600 text-white disabled:opacity-40 hover:bg-blue-700"><Send className="w-4 h-4" /></button>
            {stage !== "welcome" && <button onClick={() => restart(false)} title={COPY.newCheck[lang]} className="px-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-50"><RotateCcw className="w-4 h-4" /></button>}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-gray-500">
            {stage === "welcome" && <span>✨ {COPY.sayAll[lang]}</span>}
            {!voice.canListen && <span className="text-red-600">{COPY.noMic[lang]}</span>}
            {!voice.hasVoiceFor(lang) && <span className="text-amber-700">{COPY.noVoice[lang]}</span>}
            {usingServerVoice && <span>🔊 {status?.neuralVoices?.includes(lang) ? "natural offline voice (MMS)" : "offline voice"}{!isEdge && !status?.neuralVoices?.includes(lang) && <> · <a className="underline text-blue-700" href={`microsoft-edge:${typeof window !== "undefined" ? window.location.href : ""}`}>{COPY.edgeVoice[lang]}</a></>}</span>}
            {status && <span className="inline-flex items-center gap-1"><Sparkles className="w-3 h-3" />{status.understanding === "rules" ? "No API keys · offline parser" : "AI + offline parser"}</span>}
          </div>
        </section>

        {/* ---------- profile ---------- */}
        {stage !== "welcome" && (
          <ProfileCard profile={profile} answered={answered} lang={lang} current={current} onEdit={editField} pct={stage === "results" ? 100 : pct}
            footer={
              stage === "review" ? (
                <button onClick={() => { voice.stop(); evaluateNow(); }} disabled={busy}
                  className="w-full mt-4 py-3 rounded-lg bg-green-600 hover:bg-green-700 text-white font-bold text-lg shadow">
                  ✅ {COPY.findSchemes[lang]}
                </button>
              ) : stage === "results" ? (
                <div className="mt-4 bg-white border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">{COPY.basedOn[lang]}</div>
              ) : null
            } />
        )}

        {/* ---------- schemes for you ---------- */}
        {stage === "results" && result && (
          <section id="schemes" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-6 h-6 text-blue-600" />
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{COPY.schemesForYou[lang]}</h3>
                  <div className="text-xs text-gray-500">{profile.name ? `${profile.name} · ` : ""}{COPY.ref[lang]}: <span className="font-mono font-semibold text-gray-800">{result.ref}</span></div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <button onClick={shareNow} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700"><Share2 className="w-4 h-4" />{COPY.share[lang]}</button>
                <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm hover:bg-gray-50"><Printer className="w-4 h-4" />{COPY.print[lang]}</button>
                <button onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/case/${result.ref}`)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-300 bg-white text-sm hover:bg-gray-50"><Link2 className="w-4 h-4" />{COPY.copyLink[lang]}</button>
              </div>
            </div>
            <ResultsView report={result.report} lang={lang} highlight={highlight} />
          </section>
        )}

        {stage === "welcome" && (
          <section className="grid sm:grid-cols-3 gap-4">
            {[["🗣️", COPY.how1[lang], "bg-orange-500"], ["⚡", fmt(COPY.how2[lang], { n: SCHEMES.length }), "bg-blue-600"], ["📄", COPY.how3[lang], "bg-green-500"]].map(([icon, t, color], i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-lg ${color} grid place-items-center text-2xl shrink-0`}>{icon}</div>
                <div className="font-semibold text-gray-800">{t}</div>
              </div>
            ))}
          </section>
        )}
      </main>
      <footer className="text-center text-xs text-gray-400 pb-6 print:hidden">
        VoiceSathi · {COPY.helperMode[lang]} · <a className="underline" href="https://github.com/jerrickg456/Voice-Sathi" target="_blank" rel="noreferrer">GitHub</a>
      </footer>
    </div>
  );
}

function Splash() {
  return (
    <div className="fixed inset-0 z-50 bg-blue-600 flex flex-col items-center justify-center text-white" style={{ animation: "fadeout 0.4s ease-in 1.1s forwards" }}>
      <img src={logo} alt="VoiceSathi" className="h-24 w-24 mb-5 rounded-2xl" />
      <h1 className="text-5xl font-bold mb-3">VoiceSathi</h1>
      <p className="text-xl text-blue-100">Your Voice, Your Services</p>
      <div className="mt-8 animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-white" />
    </div>
  );
}

const FIELD_STYLE: Record<string, { Icon: typeof Mic; color: string }> = {
  name: { Icon: User, color: "bg-blue-500" }, age: { Icon: CalendarDays, color: "bg-purple-500" }, gender: { Icon: Users, color: "bg-pink-500" },
  state: { Icon: MapPin, color: "bg-orange-500" }, area: { Icon: Home, color: "bg-amber-500" }, occupation: { Icon: Briefcase, color: "bg-green-500" },
  landAcres: { Icon: Sprout, color: "bg-lime-600" }, incomeTaxPayer: { Icon: Receipt, color: "bg-slate-500" }, annualIncome: { Icon: IndianRupee, color: "bg-emerald-600" },
  familyMembers: { Icon: Users, color: "bg-orange-500" }, socialCategory: { Icon: Shield, color: "bg-indigo-500" }, houseType: { Icon: Home, color: "bg-yellow-600" },
  hasBankAccount: { Icon: Landmark, color: "bg-blue-700" }, hasRationCard: { Icon: ShoppingBasket, color: "bg-red-500" }, hasLpg: { Icon: Flame, color: "bg-orange-600" },
  pregnant: { Icon: Baby, color: "bg-rose-500" }, girlChildUnder10: { Icon: Heart, color: "bg-pink-600" }, widow: { Icon: HeartHandshake, color: "bg-violet-500" },
  disability: { Icon: Accessibility, color: "bg-cyan-600" }, phone: { Icon: Phone, color: "bg-teal-600" },
};

function ProfileCard({ profile, answered, lang, current, onEdit, pct, footer }: {
  profile: Profile; answered: Set<string>; lang: Lang; current: ProfileField | null;
  onEdit: (id: string) => void; pct: number; footer?: React.ReactNode;
}) {
  const fields = activeFields(profile);
  return (
    <section className="bg-blue-50 rounded-xl border border-blue-200 p-5 md:p-6 print:break-before-page">
      <div className="flex items-center justify-between mb-3">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900"><User className="w-5 h-5 text-blue-600" />{COPY.profile[lang]}</h3>
        <span className="text-xs text-gray-500 print:hidden">{COPY.editHint[lang]}</span>
      </div>
      <div className="h-2 rounded-full bg-blue-100 overflow-hidden mb-4 print:hidden"><div className="h-full bg-blue-600 transition-all" style={{ width: `${pct}%` }} /></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {fields.map((f) => {
          const has = answered.has(f.id);
          const active = current?.id === f.id;
          const v = (profile as any)[f.id];
          const st = FIELD_STYLE[f.id] ?? { Icon: User, color: "bg-gray-500" };
          return (
            <button key={f.id} onClick={() => onEdit(f.id)}
              className={`flex items-center gap-3 rounded-lg p-2 text-left transition border ${active ? "bg-white border-blue-400 ring-2 ring-blue-200" : "bg-white/60 border-transparent hover:bg-white hover:border-blue-200"}`}>
              <div className={`w-10 h-10 rounded-lg ${has ? st.color : "bg-gray-300"} grid place-items-center text-white shrink-0`}><st.Icon className="w-5 h-5" /></div>
              <div className="min-w-0">
                <div className="text-xs text-gray-500 truncate">{f.label[lang]}</div>
                <div className={`font-semibold truncate ${has ? "text-gray-900" : "text-gray-300"}`}>
                  {has ? (v === undefined ? SKIPPED_LABEL[lang] : displayValue(f, v, lang)) : active ? "🎙️ …" : "—"}
                </div>
              </div>
            </button>
          );
        })}
      </div>
      {footer}
    </section>
  );
}
