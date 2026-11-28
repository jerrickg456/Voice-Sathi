// client/src/pages/home.tsx – VoiceSathi main screen.
// One voice conversation: welcome → adaptive interview → spoken review → entitlement report
// → voice Q&A about any scheme / documents → WhatsApp share, print, shareable link.

import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Mic, Square, Send, RotateCcw, Printer, Share2, Link2, ShieldCheck, Sparkles, Loader2, Keyboard, Volume2 } from "lucide-react";
import { LANGS, fmt, inr, type Lang } from "@shared/i18n";
import { activeFields, displayValue, getField, nextField, SKIPPED_LABEL, type Profile, type ProfileField } from "@shared/profile";
import { DOCS, WHERE, type EntitlementReport } from "@shared/schemes";
import { getScheme, SCHEMES } from "@shared/catalog";
import { useVoiceLoop } from "@/hooks/use-voice-loop";
import { COPY } from "@/lib/copy";
import { ResultsView, shareText, headline } from "@/components/results-view";

type Stage = "welcome" | "interview" | "review" | "results";
type Msg = { who: "bot" | "user"; text: string; via?: "voice" | "dictated" | "typed" };
type Status = { understanding: string; serverTts?: boolean; notes: string[] };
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

export default function Home() {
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

  // Mirror of state for async voice loops (closures would otherwise see stale values).
  const S = useRef({ stage, profile, answered, current, lang, handsFree, result, returnToReview: false, fails: 0 });
  Object.assign(S.current, { stage, profile, answered, current, lang, handsFree, result });
  const chatEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const L = (k: keyof typeof COPY) => COPY[k][S.current.lang];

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

  // ---------- UI ----------
  return (
    <div className="min-h-screen overflow-x-hidden bg-[radial-gradient(ellipse_at_top,_#fff7ed,_#ffffff_45%,_#eef2ff)] text-slate-900">
      <header className="sticky top-0 z-20 backdrop-blur bg-white/80 border-b print:hidden">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3 justify-between">
          <button onClick={() => restart(false)} className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-indigo-600 grid place-items-center text-white shadow"><Mic className="w-5 h-5" /></div>
            <div className="text-left leading-tight">
              <div className="font-extrabold text-lg tracking-tight">Voice<span className="text-orange-600">Sathi</span></div>
              <div className="text-[11px] text-slate-500">{COPY.tagline[lang]}</div>
            </div>
          </button>
          <div className="flex gap-1 max-w-full overflow-x-auto no-scrollbar" role="radiogroup" aria-label={COPY.chooseLang[lang]}>
            {LANGS.map((l) => (
              <button key={l.code} onClick={() => setLang(l.code)} aria-pressed={lang === l.code}
                className={`shrink-0 px-2.5 py-1 rounded-full text-sm border transition ${lang === l.code ? "bg-indigo-600 text-white border-indigo-600" : "bg-white hover:border-indigo-300"}`}>
                {l.native}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {stage === "welcome" ? (
          <section className="text-center pt-6 md:pt-12 pb-10">
            <div className="inline-flex items-center gap-2 text-xs font-medium bg-white border rounded-full px-3 py-1 text-slate-600 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> {COPY.privacy[lang]}
            </div>
            <h1 className="mt-5 text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-orange-600 via-rose-600 to-indigo-700 bg-clip-text text-transparent">
              {COPY.tagline[lang]}
            </h1>
            <p className="mt-4 text-lg text-slate-600 max-w-2xl mx-auto">{COPY.sub[lang]}</p>

            <button onClick={begin} data-testid="start"
              className="group relative mt-10 mx-auto w-40 h-40 rounded-full bg-gradient-to-br from-orange-500 to-indigo-600 text-white shadow-2xl grid place-items-center hover:scale-105 transition">
              <span className="absolute inset-0 rounded-full bg-orange-400/40 animate-ping" />
              <Mic className="w-16 h-16 relative" />
            </button>
            <div className="mt-4 font-semibold text-slate-800">{COPY.start[lang]}</div>

            <div className="mt-10 grid sm:grid-cols-3 gap-3 max-w-3xl mx-auto text-left">
              {[["🗣️", COPY.how1[lang]], ["⚡", fmt(COPY.how2[lang], { n: SCHEMES.length })], ["📄", COPY.how3[lang]]].map(([icon, t], i) => (
                <div key={i} className="rounded-2xl bg-white border p-4 shadow-sm">
                  <div className="text-2xl">{icon as string}</div>
                  <div className="font-semibold mt-1 text-slate-800">{t}</div>
                </div>
              ))}
            </div>
            <div className="mt-8 max-w-2xl mx-auto">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Keyboard className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <textarea ref={inputRef} value={text} onChange={(e) => onTextChange(e.target.value)} rows={2}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendText(); } }}
                    placeholder={COPY.typeHere[lang]} data-testid="wispr-input"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border bg-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                </div>
                <button onClick={() => sendText()} disabled={!text.trim()} className="px-4 rounded-xl bg-indigo-600 text-white disabled:opacity-40"><Send className="w-4 h-4" /></button>
              </div>
              <p className="text-xs text-slate-500 mt-2">✨ {COPY.sayAll[lang]}</p>
            </div>
            <p className="mt-6 text-xs text-slate-400">{COPY.helperMode[lang]}</p>
          </section>
        ) : (
          <div className="grid lg:grid-cols-5 gap-6">
            {/* ---------- conversation ---------- */}
            <section className={`lg:col-span-2 min-w-0 print:hidden ${stage === "results" ? "order-2 lg:order-1" : ""}`}>
              <div className="rounded-3xl border bg-white shadow-sm overflow-hidden flex flex-col lg:sticky lg:top-20" style={{ maxHeight: "calc(100vh - 7rem)" }}>
                <div className={`flex-1 overflow-y-auto p-4 space-y-2.5 ${stage === "results" ? "min-h-[120px]" : "min-h-[260px]"}`}>
                  {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.who === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-[15px] leading-relaxed ${m.who === "user" ? "bg-indigo-600 text-white rounded-br-sm" : "bg-slate-100 text-slate-800 rounded-bl-sm"}`}>
                        {m.text}
                        {m.via === "dictated" && <div className="text-[10px] opacity-75 mt-0.5">✨ {COPY.dictated[lang]}</div>}
                      </div>
                    </div>
                  ))}
                  {voice.interim && <div className="flex justify-end"><div className="max-w-[88%] rounded-2xl px-3.5 py-2 bg-indigo-100 text-indigo-900 italic">{voice.interim}…</div></div>}
                  {busy && <Loader2 className="w-4 h-4 animate-spin text-slate-400" />}
                  <div ref={chatEnd} />
                </div>

                {current && stage === "interview" && (
                  <div data-field={current.id} className="px-4 py-2 bg-amber-50 border-t text-sm text-amber-900 flex gap-2">
                    <Volume2 className="w-4 h-4 mt-0.5 shrink-0" />
                    <div><b>{current.question[lang]}</b>{current.hint && <span className="text-amber-700/80"> · “{current.hint[lang]}”</span>}</div>
                  </div>
                )}

                <div className="border-t bg-slate-50 p-3">
                  <div className="flex items-center gap-3">
                    <button onClick={micClick} aria-label={COPY.tapMic[lang]} disabled={!voice.canListen}
                      className={`relative shrink-0 w-16 h-16 rounded-full grid place-items-center text-white shadow-lg transition disabled:opacity-40
                        ${voice.state === "listening" ? "bg-rose-500 scale-110" : voice.state === "speaking" ? "bg-emerald-500" : "bg-gradient-to-br from-orange-500 to-indigo-600 hover:scale-105"}`}>
                      {voice.state === "listening" && <span className="absolute inset-0 rounded-full bg-rose-400 animate-ping opacity-50" />}
                      {voice.state === "listening" ? <Square className="w-6 h-6 relative" /> : <Mic className="w-7 h-7" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm">
                        {voice.state === "listening" ? COPY.listening[lang] : voice.state === "speaking" ? COPY.speaking[lang] : COPY.tapMic[lang]}
                      </div>
                      <label className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 cursor-pointer select-none">
                        <input type="checkbox" checked={handsFree} onChange={(e) => setHandsFree(e.target.checked)} /> {COPY.handsFree[lang]}
                      </label>
                    </div>
                    <button onClick={() => restart(false)} title={COPY.newCheck[lang]} className="p-2 rounded-lg border bg-white hover:bg-slate-100"><RotateCcw className="w-4 h-4" /></button>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <textarea ref={inputRef} value={text} onChange={(e) => onTextChange(e.target.value)} rows={2}
                      onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendText(); } }}
                      placeholder={COPY.typeHere[lang]} data-testid="wispr-input"
                      className="flex-1 px-3 py-2 rounded-xl border bg-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-300" />
                    <button onClick={() => sendText()} disabled={!text.trim()} className="px-3 rounded-xl bg-indigo-600 text-white disabled:opacity-40"><Send className="w-4 h-4" /></button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mt-2 text-[10px] text-slate-500">
                    {!voice.canListen && <span className="text-rose-600">{COPY.noMic[lang]}</span>}
                    {!voice.hasVoiceFor(lang) && <span className="text-amber-700">{COPY.noVoice[lang]}</span>}
                    {voice.hasVoiceFor(lang) && !voice.hasBrowserVoice(lang) && <span>🔊 offline voice</span>}
                    {status && <span className="inline-flex items-center gap-1"><Sparkles className="w-3 h-3" />{status.understanding === "rules" ? "No API keys · offline parser" : "AI + offline parser"}</span>}
                  </div>
                </div>
              </div>
            </section>

            {/* ---------- profile / results ---------- */}
            <section className={`lg:col-span-3 min-w-0 space-y-5 ${stage === "results" ? "order-1 lg:order-2" : ""}`}>
              {stage === "results" && result ? (
                <>
                  <div className="rounded-3xl bg-white border shadow-sm p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <div>
                        <div className="text-xs uppercase tracking-wider text-slate-500">{COPY.caseTitle[lang]}</div>
                        <h2 className="text-2xl font-extrabold">{profile.name ?? "—"}</h2>
                        <div className="text-sm text-slate-500">{COPY.ref[lang]}: <span className="font-mono font-bold text-slate-800">{result.ref}</span></div>
                      </div>
                      <div className="flex flex-wrap gap-2 print:hidden">
                        <button onClick={shareNow} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"><Share2 className="w-4 h-4" />{COPY.share[lang]}</button>
                        <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border bg-white text-sm hover:bg-slate-50"><Printer className="w-4 h-4" />{COPY.print[lang]}</button>
                        <button onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/case/${result.ref}`)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border bg-white text-sm hover:bg-slate-50"><Link2 className="w-4 h-4" />{COPY.copyLink[lang]}</button>
                      </div>
                    </div>
                    <ResultsView report={result.report} lang={lang} highlight={highlight} />
                  </div>
                  <ProfileCard profile={profile} answered={answered} lang={lang} current={null} onEdit={editField} pct={100} compact />
                </>
              ) : (
                <ProfileCard profile={profile} answered={answered} lang={lang} current={current} onEdit={editField} pct={pct}
                  footer={stage === "review" ? (
                    <button onClick={() => { voice.stop(); evaluateNow(); }} disabled={busy}
                      className="w-full mt-4 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-lg shadow hover:opacity-95">
                      ✅ {COPY.findSchemes[lang]}
                    </button>
                  ) : null} />
              )}
            </section>
          </div>
        )}
      </main>
      <footer className="text-center text-xs text-slate-400 pb-6 print:hidden">
        VoiceSathi · Built for Bharat with Wispr Flow · <a className="underline" href="https://github.com/jerrickg456/Voice-Sathi" target="_blank" rel="noreferrer">GitHub</a>
      </footer>
    </div>
  );
}

function ProfileCard({ profile, answered, lang, current, onEdit, pct, footer, compact }: {
  profile: Profile; answered: Set<string>; lang: Lang; current: ProfileField | null;
  onEdit: (id: string) => void; pct: number; footer?: React.ReactNode; compact?: boolean;
}) {
  const fields = activeFields(profile);
  return (
    <div className={`rounded-3xl bg-white border shadow-sm p-5 ${compact ? "print:break-before-page" : ""}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="font-bold text-slate-800">{COPY.profile[lang]}</h3>
        <span className="text-xs text-slate-500 print:hidden">{COPY.editHint[lang]}</span>
      </div>
      {!compact && <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-4"><div className="h-full bg-gradient-to-r from-orange-500 to-indigo-600 transition-all" style={{ width: `${pct}%` }} /></div>}
      <div className="grid sm:grid-cols-2 gap-2">
        {fields.map((f) => {
          const has = answered.has(f.id);
          const active = current?.id === f.id;
          const v = (profile as any)[f.id];
          return (
            <button key={f.id} onClick={() => onEdit(f.id)}
              className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm border transition
                ${active ? "border-indigo-400 bg-indigo-50 ring-2 ring-indigo-200" : has ? "border-emerald-200 bg-emerald-50/50" : "border-slate-100 bg-slate-50/50"}`}>
              <span className="text-slate-500 truncate">{f.label[lang]}</span>
              <span className={`font-semibold truncate max-w-[55%] ${has ? "text-slate-900" : "text-slate-300"}`}>
                {has ? (v === undefined ? SKIPPED_LABEL[lang] : displayValue(f, v, lang)) : active ? "🎙️" : "—"}
              </span>
            </button>
          );
        })}
      </div>
      {footer}
    </div>
  );
}
