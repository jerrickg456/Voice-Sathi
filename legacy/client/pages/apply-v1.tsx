// client/src/pages/apply.tsx
// "Bolo aur Bharo" – fill a government application form only by speaking.
// Flow: pick service by voice -> assistant asks each question aloud -> citizen answers
// (mic, Wispr Flow dictation or typing) -> live form fills -> spoken review -> submit ->
// reference number + eligibility + document checklist -> track status by voice.

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft, Mic, MicOff, Send, Square, CheckCircle2, XCircle, Printer, RotateCcw,
  Sparkles, Keyboard, FileCheck2, Search, Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { useVoiceLoop } from "@/hooks/use-voice-loop";
import { VOICE_FORMS, type Lang, type VoiceForm, type EligibilityResult } from "@shared/forms";

type Stage = "pick" | "filling" | "review" | "done";
type Answer = { value: string | number | boolean; display: string };
type Msg = { who: "bot" | "user"; text: string; via?: "voice" | "wispr" | "typed" };
type Channel = "voice" | "wispr" | "typed";

interface Submitted {
  ref: string;
  formTitle: string;
  eligibility: EligibilityResult;
  createdAt: string;
  status: string;
}

// ---------------- page copy (4 languages) ----------------
const UI: Record<Lang, Record<string, string>> = {
  en: {
    title: "Bolo aur Bharo", subtitle: "Fill government forms just by speaking",
    welcome: "Namaste! Which service do you need? Say PM Kisan, ration card, or Ayushman card. To check an old application, say status and your reference number.",
    pickAgain: "Sorry, I did not understand. Please say PM Kisan, ration card, or Ayushman card.",
    notCaught: "Sorry, I did not catch that.", wrongPhone: "I need a 10 digit mobile number starting with 6, 7, 8 or 9.",
    wrongAadhaar: "Aadhaar has exactly 12 digits. Please say it slowly.", outOfRange: "That number does not look right.",
    silence: "I did not hear anything. Tap the mic when you are ready.",
    review: "I have filled all the details. Please check them on the screen. Should I submit? Say yes to submit, or say what you want to change, for example, change age.",
    whichChange: "Which detail do you want to change?", submitting: "Submitting your application.",
    submitted: "Your application is submitted. Your reference number is", saveRef: "Please note it down.",
    restart: "Okay, let's start again.", tapMic: "Tap to speak", listening: "Listening…", speaking: "Speaking…",
    typeHere: "Dictate with Wispr Flow or type here, then press Enter", send: "Send",
    handsFree: "Hands-free", track: "Track application", trackPh: "Reference no. e.g. VS-2611-4F7A",
    notFound: "I could not find an application with that number.", statusIs: "Status of application",
    docs: "Documents to carry", print: "Print / Save PDF", newApp: "New application", ref: "Reference number",
    stepOf: "of", answers: "Application form", edit: "Tap any field to change it", noVoice: "No voice for this language on this device: questions are shown on screen.",
    noMic: "Voice input needs Chrome or Edge. You can still type or use Wispr Flow.", submit: "Submit", eligibility: "Eligibility check (indicative)",
    or: "or speak your need", under_review: "under review", submittedStatus: "submitted",
  },
  hi: {
    title: "बोलो और भरो", subtitle: "सरकारी फ़ॉर्म सिर्फ़ बोलकर भरिए",
    welcome: "नमस्ते! आपको कौन सी सेवा चाहिए? पीएम किसान, राशन कार्ड, या आयुष्मान कार्ड बोलिए। पुराना आवेदन देखने के लिए स्टेटस और अपना रेफ़रेंस नंबर बोलिए।",
    pickAgain: "माफ़ कीजिए, समझ नहीं आया। पीएम किसान, राशन कार्ड, या आयुष्मान कार्ड बोलिए।",
    notCaught: "माफ़ कीजिए, ठीक से सुनाई नहीं दिया।", wrongPhone: "मुझे 6, 7, 8 या 9 से शुरू होने वाला 10 अंकों का नंबर चाहिए।",
    wrongAadhaar: "आधार में पूरे 12 अंक होते हैं। कृपया धीरे-धीरे बोलिए।", outOfRange: "यह संख्या सही नहीं लग रही।",
    silence: "मुझे कुछ सुनाई नहीं दिया। तैयार हों तो माइक दबाइए।",
    review: "मैंने सारी जानकारी भर दी है। स्क्रीन पर देख लीजिए। क्या मैं जमा कर दूँ? जमा करने के लिए हाँ बोलिए, या जो बदलना है वो बोलिए, जैसे उम्र बदलो।",
    whichChange: "आप कौन सी जानकारी बदलना चाहते हैं?", submitting: "आपका आवेदन जमा हो रहा है।",
    submitted: "आपका आवेदन जमा हो गया है। आपका रेफ़रेंस नंबर है", saveRef: "कृपया इसे लिख लीजिए।",
    restart: "ठीक है, फिर से शुरू करते हैं।", tapMic: "बोलने के लिए दबाएँ", listening: "सुन रही हूँ…", speaking: "बोल रही हूँ…",
    typeHere: "Wispr Flow से बोलकर या टाइप करके Enter दबाएँ", send: "भेजें",
    handsFree: "हैंड्स-फ़्री", track: "आवेदन की स्थिति", trackPh: "रेफ़रेंस नंबर जैसे VS-2611-4F7A",
    notFound: "इस नंबर का कोई आवेदन नहीं मिला।", statusIs: "आवेदन की स्थिति",
    docs: "साथ ले जाने वाले दस्तावेज़", print: "प्रिंट / PDF सेव करें", newApp: "नया आवेदन", ref: "रेफ़रेंस नंबर",
    stepOf: "में से", answers: "आवेदन फ़ॉर्म", edit: "बदलने के लिए किसी भी जानकारी पर टैप करें", noVoice: "इस डिवाइस पर इस भाषा की आवाज़ नहीं है, सवाल स्क्रीन पर दिखेंगे।",
    noMic: "बोलकर भरने के लिए Chrome या Edge चाहिए। आप टाइप या Wispr Flow इस्तेमाल कर सकते हैं।", submit: "जमा करें", eligibility: "पात्रता जाँच (अनुमानित)",
    or: "या अपनी ज़रूरत बोलिए", under_review: "जाँच में है", submittedStatus: "जमा हो गया",
  },
  ta: {
    title: "பேசு நிரப்பு", subtitle: "அரசு படிவங்களை பேசியே நிரப்புங்கள்",
    welcome: "வணக்கம்! உங்களுக்கு எந்த சேவை வேண்டும்? பிஎம் கிசான், ரேஷன் கார்டு, அல்லது ஆயுஷ்மான் கார்டு என்று சொல்லுங்கள்.",
    pickAgain: "மன்னிக்கவும், புரியவில்லை. பிஎம் கிசான், ரேஷன் கார்டு, அல்லது ஆயுஷ்மான் என்று சொல்லுங்கள்.",
    notCaught: "மன்னிக்கவும், சரியாகக் கேட்கவில்லை.", wrongPhone: "6, 7, 8 அல்லது 9 இல் தொடங்கும் 10 இலக்க எண் தேவை.",
    wrongAadhaar: "ஆதாரில் 12 இலக்கங்கள் உள்ளன. மெதுவாகச் சொல்லுங்கள்.", outOfRange: "இந்த எண் சரியாகத் தெரியவில்லை.",
    silence: "எதுவும் கேட்கவில்லை. தயாரானதும் மைக்கைத் தட்டுங்கள்.",
    review: "எல்லா விவரங்களும் நிரப்பப்பட்டன. திரையில் சரிபார்க்கவும். சமர்ப்பிக்கலாமா? ஆம் என்று சொல்லுங்கள், அல்லது மாற்ற வேண்டியதைச் சொல்லுங்கள்.",
    whichChange: "எந்த விவரத்தை மாற்ற வேண்டும்?", submitting: "உங்கள் விண்ணப்பம் சமர்ப்பிக்கப்படுகிறது.",
    submitted: "உங்கள் விண்ணப்பம் சமர்ப்பிக்கப்பட்டது. உங்கள் குறிப்பு எண்", saveRef: "தயவுசெய்து குறித்துக்கொள்ளுங்கள்.",
    restart: "சரி, மீண்டும் தொடங்குவோம்.", tapMic: "பேச தட்டவும்", listening: "கேட்கிறேன்…", speaking: "பேசுகிறேன்…",
    typeHere: "Wispr Flow மூலம் பேசவும் அல்லது தட்டச்சு செய்து Enter அழுத்தவும்", send: "அனுப்பு",
    handsFree: "கைகள் இல்லாமல்", track: "விண்ணப்ப நிலை", trackPh: "குறிப்பு எண் எ.கா. VS-2611-4F7A",
    notFound: "அந்த எண்ணில் விண்ணப்பம் இல்லை.", statusIs: "விண்ணப்ப நிலை",
    docs: "கொண்டு செல்ல வேண்டிய ஆவணங்கள்", print: "அச்சிடு / PDF", newApp: "புதிய விண்ணப்பம்", ref: "குறிப்பு எண்",
    stepOf: "/", answers: "விண்ணப்பப் படிவம்", edit: "மாற்ற எந்த விவரத்தையும் தட்டவும்", noVoice: "இந்த சாதனத்தில் தமிழ் குரல் இல்லை: கேள்விகள் திரையில் காட்டப்படும்.",
    noMic: "குரல் உள்ளீட்டுக்கு Chrome அல்லது Edge தேவை.", submit: "சமர்ப்பி", eligibility: "தகுதி சோதனை (தோராயமானது)",
    or: "அல்லது உங்கள் தேவையைச் சொல்லுங்கள்", under_review: "பரிசீலனையில்", submittedStatus: "சமர்ப்பிக்கப்பட்டது",
  },
  te: {
    title: "చెప్పు నింపు", subtitle: "ప్రభుత్వ ఫారాలను మాట్లాడి నింపండి",
    welcome: "నమస్కారం! మీకు ఏ సేవ కావాలి? పిఎం కిసాన్, రేషన్ కార్డ్, లేదా ఆయుష్మాన్ కార్డ్ అని చెప్పండి.",
    pickAgain: "క్షమించండి, అర్థం కాలేదు. పిఎం కిసాన్, రేషన్ కార్డ్, లేదా ఆయుష్మాన్ అని చెప్పండి.",
    notCaught: "క్షమించండి, సరిగా వినపడలేదు.", wrongPhone: "6, 7, 8 లేదా 9 తో మొదలయ్యే 10 అంకెల నంబర్ కావాలి.",
    wrongAadhaar: "ఆధార్‌లో 12 అంకెలు ఉంటాయి. నెమ్మదిగా చెప్పండి.", outOfRange: "ఈ సంఖ్య సరిగా లేదు.",
    silence: "ఏమీ వినపడలేదు. సిద్ధమైనప్పుడు మైక్ నొక్కండి.",
    review: "అన్ని వివరాలు నింపాను. స్క్రీన్‌పై చూడండి. సమర్పించనా? అవును అనండి, లేదా మార్చాల్సింది చెప్పండి.",
    whichChange: "ఏ వివరం మార్చాలి?", submitting: "మీ దరఖాస్తు సమర్పిస్తున్నాను.",
    submitted: "మీ దరఖాస్తు సమర్పించబడింది. మీ రిఫరెన్స్ నంబర్", saveRef: "దయచేసి రాసుకోండి.",
    restart: "సరే, మళ్ళీ మొదలుపెడదాం.", tapMic: "మాట్లాడటానికి నొక్కండి", listening: "వింటున్నాను…", speaking: "మాట్లాడుతున్నాను…",
    typeHere: "Wispr Flow తో చెప్పండి లేదా టైప్ చేసి Enter నొక్కండి", send: "పంపు",
    handsFree: "హ్యాండ్స్-ఫ్రీ", track: "దరఖాస్తు స్థితి", trackPh: "రిఫరెన్స్ నంబర్ ఉదా. VS-2611-4F7A",
    notFound: "ఆ నంబర్‌తో దరఖాస్తు లేదు.", statusIs: "దరఖాస్తు స్థితి",
    docs: "తీసుకెళ్లాల్సిన పత్రాలు", print: "ప్రింట్ / PDF", newApp: "కొత్త దరఖాస్తు", ref: "రిఫరెన్స్ నంబర్",
    stepOf: "/", answers: "దరఖాస్తు ఫారం", edit: "మార్చడానికి ఏ వివరాన్నైనా నొక్కండి", noVoice: "ఈ పరికరంలో తెలుగు గొంతు లేదు: ప్రశ్నలు స్క్రీన్‌పై చూపబడతాయి.",
    noMic: "వాయిస్ ఇన్‌పుట్‌కు Chrome లేదా Edge కావాలి.", submit: "సమర్పించు", eligibility: "అర్హత తనిఖీ (సూచనాత్మకం)",
    or: "లేదా మీ అవసరం చెప్పండి", under_review: "పరిశీలనలో ఉంది", submittedStatus: "సమర్పించబడింది",
  },
};

const LANGS: { key: Lang; label: string }[] = [
  { key: "hi", label: "हिंदी" }, { key: "en", label: "English" }, { key: "ta", label: "தமிழ்" }, { key: "te", label: "తెలుగు" },
];

const FORM_ICONS: Record<string, string> = { "pm-kisan": "🌾", "ration-card": "🍚", ayushman: "🏥" };

const spellRef = (ref: string) => ref.replace(/-/g, " ").split("").join(" ").replace(/\s+/g, " ");
const REF_RE = /vs[\s-]*(\d{4})[\s-]*([0-9a-f]{4})/i;

async function api<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(url, body === undefined ? undefined : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data?.message || res.statusText), { status: res.status, data });
  return data as T;
}

export default function ApplyByVoice() {
  const [, setLocation] = useLocation();
  const { language, setLanguage } = useLanguage();
  const lang: Lang = language;
  const t = UI[lang];
  const { data: status } = useQuery<{ engine: string; message: string; stt: "browser" | "wispr" }>({
    queryKey: ["/api/voice/status"],
    queryFn: () => api("/api/voice/status"),
  });
  const voice = useVoiceLoop(lang, status?.stt ?? "browser");

  const [stage, setStage] = useState<Stage>("pick");
  const [form, setForm] = useState<VoiceForm | null>(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [handsFree, setHandsFree] = useState(true);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [trackRef, setTrackRef] = useState("");

  // Refs mirror state so async voice loops never read stale values.
  const S = useRef({ stage, form, idx, answers, handsFree, lang, returnToReview: false, fails: 0 });
  S.current.stage = stage; S.current.form = form; S.current.idx = idx;
  S.current.answers = answers; S.current.handsFree = handsFree; S.current.lang = lang;
  const chatEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, voice.interim]);

  const push = (m: Msg) => setMessages((prev) => [...prev, m]);

  /** Speak a bot line (if the device has a voice for the language) and optionally listen afterwards. */
  const say = useCallback(async (line: string, thenListen = true) => {
    push({ who: "bot", text: line });
    if (voice.hasVoiceFor(S.current.lang)) await voice.speak(line, S.current.lang);
    if (thenListen && S.current.handsFree && voice.canListen) {
      const heard = await voice.listen(S.current.lang);
      if (heard) await handle(heard, "voice");
      else if (heard === "") push({ who: "bot", text: UI[S.current.lang].silence });
    } else {
      inputRef.current?.focus();
    }
  }, [voice]);

  const nextUnanswered = (f: VoiceForm, a: Record<string, Answer>, from = 0) => {
    for (let i = from; i < f.fields.length; i++) if (!a[f.fields[i].id]) return i;
    for (let i = 0; i < from; i++) if (!a[f.fields[i].id]) return i;
    return -1;
  };

  const askField = async (f: VoiceForm, i: number, prefix = "") => {
    setIdx(i); S.current.idx = i;
    const q = f.fields[i].question[S.current.lang];
    await say(prefix ? `${prefix} ${q}` : q);
  };

  const goReview = async (prefix = "") => {
    setStage("review"); S.current.stage = "review"; S.current.returnToReview = false;
    await say(`${prefix} ${UI[S.current.lang].review}`.trim());
  };

  const startForm = async (f: VoiceForm) => {
    setForm(f); S.current.form = f;
    setAnswers({}); S.current.answers = {};
    setStage("filling"); S.current.stage = "filling";
    S.current.fails = 0;
    push({ who: "bot", text: f.intro[S.current.lang] });
    if (voice.hasVoiceFor(S.current.lang)) await voice.speak(f.intro[S.current.lang], S.current.lang);
    await askField(f, 0);
  };

  const track = async (ref: string) => {
    const L = UI[S.current.lang];
    try {
      const app = await api<Submitted>(`/api/applications/${encodeURIComponent(ref)}`);
      const st = app.status === "under_review" ? L.under_review : L.submittedStatus;
      await say(`${L.statusIs} ${spellRef(app.ref)}: ${app.formTitle}, ${st}. ${app.eligibility.label[S.current.lang]}.`, false);
    } catch {
      await say(L.notFound, false);
    }
  };

  const submit = async () => {
    const f = S.current.form!; const L = UI[S.current.lang];
    setBusy(true);
    push({ who: "bot", text: L.submitting });
    try {
      const raw: Record<string, string | number | boolean> = {};
      for (const [k, v] of Object.entries(S.current.answers)) raw[k] = v.value;
      const app = await api<Submitted>("/api/applications", { formId: f.id, lang: S.current.lang, answers: raw, channel: "voice" });
      setSubmitted(app); setStage("done"); S.current.stage = "done";
      const docs = f.documents.map((d) => d[S.current.lang]).join(", ");
      await say(`${L.submitted} ${spellRef(app.ref)}. ${L.saveRef} ${app.eligibility.label[S.current.lang]}. ${L.docs}: ${docs}.`, false);
    } catch (e: any) {
      const missing: string[] = e?.data?.missing ?? [];
      if (missing.length) {
        setStage("filling"); S.current.stage = "filling";
        await askField(f, f.fields.findIndex((x) => x.id === missing[0]));
      } else push({ who: "bot", text: String(e.message) });
    } finally { setBusy(false); }
  };

  /** Central brain: route one utterance according to the current stage. */
  const handle = async (utterance: string, via: Channel) => {
    const u = utterance.trim();
    if (!u) return;
    push({ who: "user", text: u, via });
    const L = UI[S.current.lang];
    const cur = S.current;
    setBusy(true);
    try {
      // Tracking works from any stage: "status VS-2611-4F7A"
      const refMatch = u.match(REF_RE);
      if (refMatch) { setBusy(false); return await track(`VS-${refMatch[1]}-${refMatch[2].toUpperCase()}`); }

      if (cur.stage === "pick" || cur.stage === "done") {
        const r = await api<any>("/api/voice/understand", { utterance: u, lang: cur.lang, mode: "pick" });
        const f = r.type === "form" ? VOICE_FORMS.find((x) => x.id === r.formId) : null;
        setBusy(false);
        return f ? await startForm(f) : await say(L.pickAgain);
      }

      const f = cur.form!;

      if (cur.stage === "review") {
        const r = await api<any>("/api/voice/understand", { utterance: u, lang: cur.lang, formId: f.id, mode: "review" });
        setBusy(false);
        if (r.type === "command" && r.command === "restart") return resetAll(true);
        if (r.type === "edit") {
          S.current.returnToReview = true; setStage("filling"); S.current.stage = "filling";
          return await askField(f, f.fields.findIndex((x) => x.id === r.fieldId));
        }
        if (r.type === "confirm" && r.value === true) return await submit();
        return await say(L.whichChange);
      }

      // filling
      const field = f.fields[cur.idx];
      const r = await api<any>("/api/voice/understand", { utterance: u, lang: cur.lang, formId: f.id, fieldId: field.id, mode: "field" });
      setBusy(false);

      if (r.type === "command") {
        if (r.command === "repeat") return await askField(f, cur.idx);
        if (r.command === "back") return await askField(f, Math.max(0, cur.idx - 1));
        if (r.command === "restart") return resetAll(true);
        if (r.command === "help") return await askField(f, cur.idx, field.hint ? `"${field.hint[cur.lang]}".` : "");
      }

      if (r.type === "values") {
        const next = { ...cur.answers };
        const confirmed: string[] = [];
        for (const [id, v] of Object.entries<any>(r.values)) {
          // the asked field is always (re)written; extras only fill empty fields
          if (id === field.id || !next[id]) { next[id] = v; confirmed.push(v.display); }
        }
        setAnswers(next); S.current.answers = next; S.current.fails = 0;
        const echo = confirmed.slice(0, 3).join(", ") + ".";
        if (!next[field.id]) return await askField(f, cur.idx, echo);
        if (S.current.returnToReview) return await goReview(echo);
        const n = nextUnanswered(f, next, cur.idx + 1);
        return n === -1 ? await goReview(echo) : await askField(f, n, echo);
      }

      // invalid
      S.current.fails += 1;
      const why = r.error === "wrong_length" ? (field.kind === "aadhaar" ? L.wrongAadhaar : L.wrongPhone)
        : r.error === "out_of_range" ? L.outOfRange : L.notCaught;
      const hint = S.current.fails >= 2 && field.hint ? ` "${field.hint[cur.lang]}".` : "";
      return await askField(f, cur.idx, `${why}${hint}`);
    } catch (e: any) {
      push({ who: "bot", text: String(e?.message || e) });
    } finally {
      setBusy(false);
    }
  };

  const resetAll = async (announce = false) => {
    voice.stop();
    setForm(null); setAnswers({}); setIdx(0); setSubmitted(null);
    setStage("pick"); S.current.stage = "pick"; S.current.returnToReview = false;
    if (announce) await say(`${UI[S.current.lang].restart} ${UI[S.current.lang].welcome}`);
  };

  const begin = async () => {
    if (messages.length === 0 || stage === "pick") await say(t.welcome);
  };

  const micClick = async () => {
    if (voice.state === "listening") return voice.finishListening();
    if (voice.state === "speaking") voice.stop();
    if (messages.length === 0) return begin();
    const heard = await voice.listen(lang);
    if (heard) await handle(heard, "voice");
  };

  const sendText = async () => {
    const v = text.trim();
    if (!v) return;
    setText("");
    voice.stop();
    // Long, fluent text arriving at once is almost always a Wispr Flow dictation.
    await handle(v, v.split(/\s+/).length >= 4 ? "wispr" : "typed");
  };

  const editField = (i: number) => {
    if (!form || stage === "done") return;
    voice.stop();
    S.current.returnToReview = stage === "review" || nextUnanswered(form, answers) === -1;
    setStage("filling"); S.current.stage = "filling";
    askField(form, i);
  };

  const filled = form ? form.fields.filter((f) => answers[f.id]).length : 0;
  const pct = form ? Math.round((filled / form.fields.length) * 100) : 0;
  const currentField = form && stage === "filling" ? form.fields[idx] : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-gov-blue text-white shadow-lg print:hidden">
        <div className="container mx-auto px-4 py-3 flex flex-wrap items-center gap-3 justify-between max-w-6xl">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" className="hover:bg-blue-600 text-white" onClick={() => { voice.stop(); setLocation("/"); }}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold leading-tight">🗣️ {t.title}</h1>
              <p className="text-blue-100 text-xs">{t.subtitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-white/10 rounded-full p-1">
            {LANGS.map((l) => (
              <button
                key={l.key}
                onClick={() => { voice.stop(); setLanguage(l.key); }}
                className={`px-3 py-1 rounded-full text-sm transition ${lang === l.key ? "bg-white text-gov-blue font-semibold" : "text-white hover:bg-white/20"}`}
              >{l.label}</button>
            ))}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-6xl">
        <div className="flex flex-wrap gap-2 mb-4 print:hidden">
          {status && (
            <Badge variant="outline" className="bg-white" title={status.message}>
              <Sparkles className="w-3 h-3 mr-1" /> {status.engine === "rules" ? "Offline parser · no API key needed" : "AI understanding on"}
            </Badge>
          )}
          {status && (
            <Badge variant="outline" className={status.stt === "wispr" ? "bg-purple-50 border-purple-300 text-purple-800" : "bg-white"}>
              🎙️ {status.stt === "wispr" ? "Speech: Wispr Flow API" : "Speech: browser (set WISPR_API_KEY for Wispr Flow)"}
            </Badge>
          )}
          {!voice.canListen && <Badge variant="destructive">{t.noMic}</Badge>}
          {voice.canSpeak && !voice.hasVoiceFor(lang) && <Badge variant="secondary">{t.noVoice}</Badge>}
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* ---------- Conversation ---------- */}
          <Card className="lg:col-span-3 p-0 overflow-hidden flex flex-col print:hidden" style={{ minHeight: 560 }}>
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-white" style={{ maxHeight: 420 }}>
              {messages.length === 0 && (
                <div className="text-center py-6">
                  <p className="text-gray-500 mb-5">{t.or}</p>
                  <div className="grid sm:grid-cols-3 gap-3">
                    {VOICE_FORMS.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => { push({ who: "user", text: f.title[lang], via: "typed" }); startForm(f); }}
                        className="rounded-xl border-2 border-gray-100 hover:border-gov-blue hover:shadow-md p-4 text-left transition bg-gradient-to-br from-white to-blue-50"
                      >
                        <div className="text-3xl mb-2">{FORM_ICONS[f.id]}</div>
                        <div className="font-semibold text-gray-800 text-sm">{f.title[lang]}</div>
                        <div className="text-xs text-gray-500 mt-1">{f.fields.length} questions · ~2 min</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.who === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-[15px] leading-relaxed ${
                    m.who === "user" ? "bg-gov-blue text-white rounded-br-sm" : "bg-gray-100 text-gray-800 rounded-bl-sm"}`}>
                    {m.text}
                    {m.via === "wispr" && <div className="text-[10px] opacity-75 mt-1">✨ dictated</div>}
                  </div>
                </div>
              ))}
              {voice.interim && (
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl px-4 py-2 bg-blue-100 text-blue-900 italic">{voice.interim}…</div>
                </div>
              )}
              {busy && <div className="text-xs text-gray-400">…</div>}
              <div ref={chatEnd} />
            </div>

            {/* current question helper */}
            {currentField && (
              <div className="px-5 py-2 bg-amber-50 border-t text-sm text-amber-900 flex items-center gap-2">
                <Volume2 className="w-4 h-4 shrink-0" />
                <span className="font-medium">{currentField.question[lang]}</span>
                {currentField.hint && <span className="text-amber-700/80">· “{currentField.hint[lang]}”</span>}
              </div>
            )}

            {/* Mic + Wispr / text input */}
            <div className="border-t bg-gray-50 p-4">
              <div className="flex items-center gap-4 mb-3">
                <button
                  onClick={micClick}
                  disabled={!voice.canListen && messages.length > 0}
                  aria-label={t.tapMic}
                  className={`relative shrink-0 w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg transition
                    ${voice.state === "listening" ? "bg-red-500 scale-110" : voice.state === "speaking" ? "bg-green-500" : "bg-gov-blue hover:scale-105"}`}
                >
                  {voice.state === "listening" && <span className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-60" />}
                  {voice.state === "listening" ? <Square className="w-8 h-8 relative" /> : voice.canListen ? <Mic className="w-9 h-9" /> : <MicOff className="w-9 h-9" />}
                </button>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800">
                    {voice.state === "listening" ? t.listening : voice.state === "speaking" ? t.speaking : t.tapMic}
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-600 mt-1 cursor-pointer select-none">
                    <input type="checkbox" checked={handsFree} onChange={(e) => setHandsFree(e.target.checked)} />
                    {t.handsFree}
                  </label>
                </div>
                {stage !== "pick" && (
                  <Button variant="outline" size="sm" onClick={() => resetAll(false)}><RotateCcw className="w-4 h-4" /></Button>
                )}
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Keyboard className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <Textarea
                    ref={inputRef}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendText(); } }}
                    placeholder={t.typeHere}
                    rows={2}
                    className="pl-9 resize-none bg-white"
                    data-testid="wispr-input"
                  />
                </div>
                <Button onClick={sendText} className="bg-gov-blue h-auto" disabled={!text.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>

          {/* ---------- Live form / receipt ---------- */}
          <div className="lg:col-span-2 space-y-4">
            {stage === "done" && submitted && form ? (
              <Card className="p-6 border-2 border-green-500" id="receipt">
                <div className="flex items-center gap-2 text-green-700 mb-1"><FileCheck2 className="w-6 h-6" /><span className="font-bold text-lg">{form.title[lang]}</span></div>
                <div className="text-sm text-gray-500 mb-4">{new Date(submitted.createdAt).toLocaleString("en-IN")}</div>
                <div className="bg-green-50 rounded-xl p-4 text-center mb-4">
                  <div className="text-xs uppercase tracking-wider text-green-700">{t.ref}</div>
                  <div className="text-3xl font-mono font-bold text-green-800 tracking-wider">{submitted.ref}</div>
                </div>
                <div className="mb-4">
                  <div className="text-sm font-semibold text-gray-700 mb-1">{t.eligibility}</div>
                  <div className={`flex items-center gap-2 font-semibold ${submitted.eligibility.eligible ? "text-green-700" : "text-red-600"}`}>
                    {submitted.eligibility.eligible ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                    {submitted.eligibility.label[lang]}
                  </div>
                  <ul className="text-sm text-gray-600 list-disc ml-6 mt-1">
                    {submitted.eligibility.reasons.map((r, i) => <li key={i}>{r[lang]}</li>)}
                  </ul>
                </div>
                <div className="mb-4">
                  <div className="text-sm font-semibold text-gray-700 mb-1">{t.docs}</div>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {form.documents.map((d, i) => <li key={i}>☐ {d[lang]}</li>)}
                  </ul>
                </div>
                <dl className="text-sm grid grid-cols-2 gap-x-3 gap-y-1 border-t pt-3">
                  {form.fields.map((f) => (
                    <div key={f.id} className="contents">
                      <dt className="text-gray-500">{f.label[lang]}</dt>
                      <dd className="font-medium text-gray-800">{answers[f.id]?.display}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex gap-2 mt-5 print:hidden">
                  <Button onClick={() => window.print()} variant="outline" className="flex-1"><Printer className="w-4 h-4 mr-1" />{t.print}</Button>
                  <Button onClick={() => resetAll(false)} className="flex-1 bg-gov-blue">{t.newApp}</Button>
                </div>
              </Card>
            ) : form ? (
              <Card className="p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-bold text-gray-800">{FORM_ICONS[form.id]} {form.title[lang]}</div>
                  <span className="text-sm text-gray-500">{filled} {t.stepOf} {form.fields.length}</span>
                </div>
                <Progress value={pct} className="mb-1" />
                <p className="text-xs text-gray-400 mb-3">{t.edit}</p>
                <div className="space-y-1.5">
                  {form.fields.map((f, i) => {
                    const a = answers[f.id];
                    const active = stage === "filling" && i === idx;
                    return (
                      <button
                        key={f.id}
                        onClick={() => editField(i)}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm border transition
                          ${active ? "border-gov-blue bg-blue-50 ring-2 ring-blue-200" : a ? "border-green-200 bg-green-50/60" : "border-gray-100 bg-white"}`}
                      >
                        <span className="text-gray-600">{f.label[lang]}</span>
                        <span className={`font-medium truncate max-w-[55%] ${a ? "text-gray-900" : "text-gray-300"}`}>
                          {a ? a.display : active ? "🎙️ …" : "—"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {stage === "review" && (
                  <Button onClick={submit} disabled={busy} className="w-full mt-4 bg-green-600 hover:bg-green-700">
                    <CheckCircle2 className="w-4 h-4 mr-1" /> {t.submit}
                  </Button>
                )}
              </Card>
            ) : (
              <Card className="p-5">
                <div className="font-semibold text-gray-800 mb-2 flex items-center gap-2"><Search className="w-4 h-4" />{t.track}</div>
                <div className="flex gap-2">
                  <input
                    value={trackRef}
                    onChange={(e) => setTrackRef(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && trackRef.trim()) track(trackRef.trim()); }}
                    placeholder={t.trackPh}
                    className="flex-1 border rounded-md px-3 py-2 text-sm"
                  />
                  <Button variant="outline" disabled={!trackRef.trim()} onClick={() => track(trackRef.trim())}>{t.send}</Button>
                </div>
              </Card>
            )}

            <Card className="p-5 bg-gradient-to-br from-purple-50 to-white print:hidden">
              <div className="font-semibold text-gray-800 mb-1">✨ Works with Wispr Flow</div>
              <p className="text-sm text-gray-600">
                Click the text box, hold your Wispr Flow key and say everything at once, e.g.
                <em> “Mera naam Sunita Devi hai, umar 52 saal, mobile 98765 43210, Sitapur, Uttar Pradesh, 3 acre zameen.”</em>
                {" "}VoiceSathi fills every field it hears and asks only what is missing.
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
