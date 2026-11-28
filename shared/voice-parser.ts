// shared/voice-parser.ts
// Offline, key-free understanding of spoken answers in Hindi, English, Bengali, Marathi,
// Tamil, Telugu and Kannada (plus Hinglish / code-mixed speech). Input is raw speech-to-text
// from the browser, Wispr Flow, or typed text.

import type { Lang } from "./i18n";
import { PROFILE_FIELDS, type ProfileField, type Profile } from "./profile";
import { SCHEMES } from "./catalog";

export type FieldValue = string | number | boolean;
export interface ParseResult {
  ok: boolean;
  value?: FieldValue;
  skipped?: boolean;
  error?: "empty" | "not_understood" | "out_of_range" | "wrong_length";
}
export type Command = "repeat" | "back" | "restart" | "help" | "skip" | null;

// ---------------- normalisation ----------------
const NATIVE_DIGIT_RANGES = ["०", "০", "௦", "౦", "೦"]; // Devanagari, Bengali, Tamil, Telugu, Kannada zero
export function normalise(input: string): string {
  let s = input;
  for (const zero of NATIVE_DIGIT_RANGES) {
    const base = zero.charCodeAt(0);
    s = s.replace(new RegExp(`[${zero}-${String.fromCharCode(base + 9)}]`, "g"), (d) => String(d.charCodeAt(0) - base));
  }
  return s
    .replace(/(\d),(?=\d)/g, "$1")
    .replace(/[।॥,!?;:"“”'‘’()]/g, " ")
    .replace(/\.(?!\d)/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

// ---------------- digits (phone) ----------------
const DIGIT_WORDS: Record<string, string> = {
  zero: "0", oh: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9",
  "शून्य": "0", "जीरो": "0", "ज़ीरो": "0", "एक": "1", "दो": "2", "तीन": "3", "चार": "4", "पांच": "5", "पाँच": "5", "छह": "6", "छः": "6", "सात": "7", "आठ": "8", "नौ": "9",
  "दोन": "2", "पाच": "5", "सहा": "6", "नऊ": "9",
  "শূন্য": "0", "এক": "1", "দুই": "2", "তিন": "3", "চার": "4", "পাঁচ": "5", "ছয়": "6", "সাত": "7", "আট": "8", "নয়": "9",
  "பூஜ்யம்": "0", "ஒன்று": "1", "இரண்டு": "2", "மூன்று": "3", "நான்கு": "4", "ஐந்து": "5", "ஆறு": "6", "ஏழு": "7", "எட்டு": "8", "ஒன்பது": "9",
  "సున్నా": "0", "ఒకటి": "1", "రెండు": "2", "మూడు": "3", "నాలుగు": "4", "ఐదు": "5", "ఆరు": "6", "ఏడు": "7", "ఎనిమిది": "8", "తొమ్మిది": "9",
  "ಸೊನ್ನೆ": "0", "ಒಂದು": "1", "ಎರಡು": "2", "ಮೂರು": "3", "ನಾಲ್ಕು": "4", "ಐದು": "5", "ಆರು": "6", "ಏಳು": "7", "ಎಂಟು": "8", "ಒಂಬತ್ತು": "9",
};

export function extractDigits(input: string): string {
  let out = "";
  let repeat = 1;
  for (const tok of normalise(input).split(" ")) {
    if (["double", "डबल", "ডাবল", "டபுள்", "డబుల్", "ಡಬಲ್"].includes(tok)) { repeat = 2; continue; }
    if (["triple", "ट्रिपल", "ট্রিপল", "ட்ரிபிள்", "ట్రిపుల్", "ಟ್ರಿಪಲ್"].includes(tok)) { repeat = 3; continue; }
    const t = tok.replace(/[-+]/g, "");
    const chunk = /^\d+$/.test(t) ? t : DIGIT_WORDS[t] ?? "";
    if (chunk) { out += chunk.length === 1 ? chunk.repeat(repeat) : chunk; repeat = 1; }
  }
  return out;
}

// ---------------- numbers / money ----------------
const SMALL: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30,
  forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, half: 0.5,
  "आधा": 0.5, "डेढ़": 1.5, "ढाई": 2.5, "एक": 1, "दो": 2, "तीन": 3, "चार": 4, "पांच": 5, "पाँच": 5, "छह": 6, "सात": 7, "आठ": 8, "नौ": 9, "दस": 10,
  "ग्यारह": 11, "बारह": 12, "पंद्रह": 15, "बीस": 20, "पच्चीस": 25, "तीस": 30, "पैंतीस": 35, "चालीस": 40, "पैंतालीस": 45, "पचास": 50,
  "पचपन": 55, "साठ": 60, "पैंसठ": 65, "सत्तर": 70, "पचहत्तर": 75, "अस्सी": 80, "नब्बे": 90,
  "दोन": 2, "पाच": 5, "सहा": 6, "नऊ": 9, "दहा": 10, "वीस": 20, "पन्नास": 50, "साठ ": 60, "दीड": 1.5, "अडीच": 2.5,
  "এক": 1, "দুই": 2, "তিন": 3, "চার": 4, "পাঁচ": 5, "ছয়": 6, "সাত": 7, "আট": 8, "নয়": 9, "দশ": 10, "কুড়ি": 20, "পঞ্চাশ": 50, "দেড়": 1.5, "আড়াই": 2.5,
  "ஒன்று": 1, "இரண்டு": 2, "மூன்று": 3, "நான்கு": 4, "ஐந்து": 5, "ஆறு": 6, "ஏழு": 7, "எட்டு": 8, "ஒன்பது": 9, "பத்து": 10, "ஒன்றரை": 1.5, "இரண்டரை": 2.5,
  "ఒకటి": 1, "రెండు": 2, "మూడు": 3, "నాలుగు": 4, "ఐదు": 5, "ఆరు": 6, "ఏడు": 7, "ఎనిమిది": 8, "తొమ్మిది": 9, "పది": 10, "ఒకటిన్నర": 1.5, "రెండున్నర": 2.5,
  "ಒಂದು": 1, "ಎರಡು": 2, "ಮೂರು": 3, "ನಾಲ್ಕು": 4, "ಐದು": 5, "ಆರು": 6, "ಏಳು": 7, "ಎಂಟು": 8, "ಒಂಬತ್ತು": 9, "ಹತ್ತು": 10, "ಒಂದೂವರೆ": 1.5, "ಎರಡೂವರೆ": 2.5,
};
const MULT: Record<string, number> = {
  hundred: 100, "सौ": 100, "शंभर": 100, "শো": 100, "নূর": 100, "நூறு": 100, "వంద": 100, "ನೂರು": 100,
  thousand: 1000, hazaar: 1000, hazar: 1000, hajar: 1000, "हज़ार": 1000, "हजार": 1000, "হাজার": 1000, "ஆயிரம்": 1000, "வயிரம்": 1000, "వేలు": 1000, "వెయ్యి": 1000, "ಸಾವಿರ": 1000,
  lakh: 100000, lakhs: 100000, lac: 100000, lacs: 100000, "लाख": 100000, "লাখ": 100000, "லட்சம்": 100000, "லட்சத்து": 100000, "లక్ష": 100000, "లక్షలు": 100000, "ಲಕ್ಷ": 100000,
  crore: 10000000, "करोड़": 10000000, "कोटी": 10000000, "কোটি": 10000000, "கோடி": 10000000, "కోట్లు": 10000000, "ಕೋಟಿ": 10000000,
};

/** "2.5 lakh", "80 thousand", "forty five", "1,20,000", "डेढ़ लाख", "৮০ হাজার" … */
export function parseNumber(input: string): number | null {
  const text = normalise(input).replace(/₹|rs\.?|rupees?|रुपये|रुपए|रुपया|টাকা|ரூபாய்|రూపాయలు|ರೂಪಾಯಿ/g, " ");
  let total = 0;
  let current: number | null = null;
  let seen = false;
  for (const raw of text.split(/\s+|-/).filter(Boolean)) {
    const kl = raw.match(/^(\d+(?:\.\d+)?)(k|l)$/);
    if (kl) { total += parseFloat(kl[1]) * (kl[2] === "k" ? 1000 : 100000); seen = true; continue; }
    if (/^\d+(\.\d+)?$/.test(raw)) { current = (current ?? 0) + parseFloat(raw); seen = true; }
    else if (SMALL[raw] !== undefined) { current = (current ?? 0) + SMALL[raw]; seen = true; }
    else if (MULT[raw] !== undefined) {
      if (MULT[raw] === 100) current = (current ?? 1) * 100;
      else { total += (current ?? 1) * MULT[raw]; current = null; }
      seen = true;
    } else if (seen && (raw === "and" || raw === "point")) continue;
    else if (seen && current !== null) break; // "45 years" – stop at the unit
  }
  if (!seen) return null;
  return Math.round((total + (current ?? 0)) * 100) / 100;
}

// ---------------- yes / no / skip ----------------
const YES = ["yes", "yeah", "yep", "ya", "yup", "sure", "correct", "right", "ok", "okay", "haan", "han", "ha", "haa", "ji", "bilkul", "hai", "hain",
  "हाँ", "हां", "हा", "जी", "बिल्कुल", "सही", "है", "हैं", "हो", "होय", "आहे", "আছে", "হ্যাঁ", "হ্যা", "হাঁ", "ঠিক", "আছে",
  "ஆம்", "ஆமா", "ஆமாம்", "சரி", "உண்டு", "இருக்கு", "இருக்கிறது", "అవును", "ఔను", "సరే", "ఉంది", "ఉన్నాయి", "ಹೌದು", "ಹೂಂ", "ಸರಿ", "ಇದೆ", "ಇವೆ"];
const NO = ["no", "nope", "nah", "not", "never", "nahi", "nahin", "na", "nai", "nako",
  "नहीं", "नही", "ना", "नाही", "नको", "না", "নেই", "নাই", "இல்லை", "இல்ல", "கிடையாது", "కాదు", "లేదు", "లేవు", "ಇಲ್ಲ", "ಇಲ್ಲಾ", "ಬೇಡ"];
const SKIP = ["skip", "pass", "next", "chhodo", "chodo", "chhod do", "rehne do", "छोड़ो", "छोड़ें", "छोड़ दो", "नहीं बताना", "मत पूछो", "वगळा", "सांगायचे नाही",
  "বাদ দিন", "বাদ", "বলব না", "தவிர்", "தவிர்க்கவும்", "சொல்ல மாட்டேன்", "వదిలేయండి", "వదిలేయి", "చెప్పను", "ಬಿಡಿ", "ಬಿಟ್ಟುಬಿಡಿ", "ಹೇಳುವುದಿಲ್ಲ", "prefer not"];

const hasWord = (text: string, list: string[]) => {
  const words = text.split(" ");
  return list.some((w) => (w.includes(" ") ? text.includes(w) : words.includes(w)));
};

export function parseYesNo(input: string): boolean | null {
  const text = normalise(input);
  if (hasWord(text, NO)) return false; // "haan, nahi hai" → the negation is the real answer
  if (hasWord(text, YES)) return true;
  return null;
}
export const isSkip = (input: string) => hasWord(normalise(input), SKIP);

// ---------------- names ----------------
const NAME_PREFIX = /^(hi|hello|namaste|namaskar|namaskara|vanakkam|my name is|my name's|name is|i am|i'm|this is|it's|call me|mera naam|mera nam|naam|मेरा नाम|मेरा नाम है|नाम|मैं|माझे नाव|माझं नाव|नाव|আমার নাম|নাম|আমি|என் பெயர்|எனது பெயர்|பெயர்|నా పేరు|పేరు|ನನ್ನ ಹೆಸರು|ಹೆಸರು|ನಾನು)\s+/;
const NAME_SUFFIX = /\s+(hai|he|hoon|hun|है|हूँ|हूं|आहे|আছে|ஆகும்|அண்டி|అండి|ji|जी|ಆಗಿದೆ)$/;
const titleCase = (s: string) => s.replace(/\b([a-z])/g, (c) => c.toUpperCase());

export function parseName(input: string): string | null {
  let text = normalise(input);
  for (let i = 0; i < 3; i++) text = text.replace(NAME_PREFIX, "").replace(NAME_SUFFIX, "");
  text = text.replace(/\d+/g, "").trim();
  if (text.length < 2) return null;
  return titleCase(text.split(" ").slice(0, 4).join(" "));
}

// ---------------- states ----------------
export const STATES: Record<string, string[]> = {
  "Andhra Pradesh": ["andhra", "आंध्र", "অন্ধ্র", "ஆந்திர", "ఆంధ్ర", "ಆಂಧ್ರ"],
  "Arunachal Pradesh": ["arunachal", "अरुणाचल"],
  "Assam": ["assam", "असम", "আসাম", "অসম"],
  "Bihar": ["bihar", "बिहार", "বিহার"],
  "Chhattisgarh": ["chhattisgarh", "chattisgarh", "छत्तीसगढ़"],
  "Delhi": ["delhi", "दिल्ली", "দিল্লি", "டெல்லி", "ఢిల్లీ", "ದೆಹಲಿ"],
  "Goa": ["goa", "गोवा"],
  "Gujarat": ["gujarat", "गुजरात", "গুজরাট", "குஜராத்", "గుజరాత్", "ಗುಜರಾತ್"],
  "Haryana": ["haryana", "हरियाणा"],
  "Himachal Pradesh": ["himachal", "हिमाचल"],
  "Jammu and Kashmir": ["jammu", "kashmir", "जम्मू", "कश्मीर"],
  "Jharkhand": ["jharkhand", "झारखंड", "ঝাড়খণ্ড"],
  "Karnataka": ["karnataka", "कर्नाटक", "কর্ণাটক", "கர்நாடக", "కర్ణాటక", "ಕರ್ನಾಟಕ", "bangalore", "bengaluru", "ಬೆಂಗಳೂರು", "mysore", "ಮೈಸೂರು"],
  "Kerala": ["kerala", "केरल", "কেরালা", "கேரள", "కేరళ", "ಕೇರಳ"],
  "Madhya Pradesh": ["madhya pradesh", "mp", "मध्य प्रदेश", "मध्यप्रदेश", "एमपी", "indore", "इंदौर", "bhopal", "भोपाल"],
  "Maharashtra": ["maharashtra", "महाराष्ट्र", "মহারাষ্ট্র", "மகாராஷ்டிர", "మహారాష్ట్ర", "ಮಹಾರಾಷ್ಟ್ರ", "mumbai", "मुंबई", "pune", "पुणे"],
  "Manipur": ["manipur", "मणिपुर"], "Meghalaya": ["meghalaya", "मेघालय"], "Mizoram": ["mizoram"], "Nagaland": ["nagaland"],
  "Odisha": ["odisha", "orissa", "ओडिशा", "उड़ीसा", "ওড়িশা"],
  "Punjab": ["punjab", "पंजाब", "পাঞ্জাব"],
  "Rajasthan": ["rajasthan", "राजस्थान", "রাজস্থান"],
  "Sikkim": ["sikkim", "सिक्किम"],
  "Tamil Nadu": ["tamil nadu", "tamilnadu", "तमिलनाडु", "তামিলনাড়ু", "தமிழ்நாடு", "தமிழ் நாடு", "తమిళనాడు", "ತಮಿಳುನಾಡು", "chennai", "சென்னை", "madurai", "மதுரை"],
  "Telangana": ["telangana", "तेलंगाना", "তেলেঙ্গানা", "தெலங்கானா", "తెలంగాణ", "ತೆಲಂಗಾಣ", "hyderabad", "హైదరాబాద్"],
  "Tripura": ["tripura", "त्रिपुरा", "ত্রিপুরা"],
  "Uttar Pradesh": ["uttar pradesh", "up", "उत्तर प्रदेश", "उत्तरप्रदेश", "यूपी", "উত্তর প্রদেশ", "lucknow", "लखनऊ"],
  "Uttarakhand": ["uttarakhand", "उत्तराखंड"],
  "West Bengal": ["west bengal", "bengal", "पश्चिम बंगाल", "बंगाल", "পশ্চিমবঙ্গ", "বাংলা", "kolkata", "কলকাতা"],
  "Puducherry": ["puducherry", "pondicherry", "புதுச்சேரி"], "Chandigarh": ["chandigarh"], "Ladakh": ["ladakh"],
};

export function matchState(input: string): string | null {
  const text = normalise(input);
  const compact = text.replace(/\s/g, "");
  for (const [state, aliases] of Object.entries(STATES)) {
    for (const a of aliases) {
      if (a.length <= 3) { if (new RegExp(`(^|\\s)${a}(\\s|$)`).test(text)) return state; }
      else if (text.includes(a) || compact.includes(a.replace(/\s/g, ""))) return state;
    }
  }
  return null;
}

// ---------------- choices ----------------
// Keywords that are prefixes of unrelated common words, so they only count as whole words.
const WHOLE_WORD_ONLY = new Set(["ஆண்", "మగ", "ఆడ", "और", "ಗಂಡು", "ಊರು", "ஊர்"]);
export function matchChoice(field: ProfileField, input: string): string | null {
  const text = ` ${normalise(input)} `;
  let best: { value: string; len: number; pos: number } | null = null;
  for (const o of field.options ?? []) {
    const words = [...o.synonyms, o.value, ...Object.values(o.label).map((x) => x.toLowerCase())];
    for (const raw of words) {
      const w = raw.toLowerCase();
      // very short keywords ("sc", "ஆண்", "మగ") must be whole words: "ஆண்டு" (year) is not "ஆண்" (man)
      const short = /^[a-z ]{1,3}$/.test(w) || WHOLE_WORD_ONLY.has(w);
      const pos = short ? text.indexOf(` ${w} `) : text.indexOf(w);
      // prefer the longest match ("no work" beats "work"), then the earliest
      if (pos >= 0 && (!best || w.length > best.len || (w.length === best.len && pos < best.pos))) best = { value: o.value, len: w.length, pos };
    }
  }
  return best?.value ?? null;
}

// ---------------- field parsing ----------------
export function parseField(field: ProfileField, input: string): ParseResult {
  if (!input?.trim()) return { ok: false, error: "empty" };
  if (field.optional && isSkip(input)) return { ok: true, value: "", skipped: true };
  const inRange = (n: number) => (field.min === undefined || n >= field.min) && (field.max === undefined || n <= field.max);

  switch (field.kind) {
    case "name": {
      const v = parseName(input);
      return v ? { ok: true, value: v } : { ok: false, error: "not_understood" };
    }
    case "state": {
      const s = matchState(input);
      if (s) return { ok: true, value: s };
      const v = normalise(input);
      return v.length >= 3 ? { ok: true, value: titleCase(v) } : { ok: false, error: "not_understood" };
    }
    case "number":
    case "money": {
      const n = parseNumber(input);
      if (n === null) {
        // "no land" / "koi nahi" for a number question means zero
        if (field.min === 0 && parseYesNo(input) === false) return { ok: true, value: 0 };
        return { ok: false, error: "not_understood" };
      }
      return inRange(n) ? { ok: true, value: n } : { ok: false, error: "out_of_range" };
    }
    case "phone": {
      let d = extractDigits(input);
      if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
      if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
      return d.length === 10 && /^[6-9]/.test(d) ? { ok: true, value: d } : { ok: false, error: "wrong_length" };
    }
    case "yesno": {
      const v = parseYesNo(input);
      return v === null ? { ok: false, error: "not_understood" } : { ok: true, value: v };
    }
    case "choice": {
      const v = matchChoice(field, input);
      return v ? { ok: true, value: v } : { ok: false, error: "not_understood" };
    }
  }
}

/**
 * Pull many answers out of one long dictation (typical with Wispr Flow), e.g.
 * "Mera naam Sunita Devi hai, umar 52 saal, gaon mein rehti hoon, UP, kheti karti hoon, 3 acre, 80 hazaar kamai, 5 log".
 * Only fields that are clearly present are returned; everything else is asked normally.
 */
export function extractMany(input: string): Partial<Record<keyof Profile, FieldValue>> {
  const text = normalise(input);
  const out: Partial<Record<keyof Profile, FieldValue>> = {};
  const f = (id: string) => PROFILE_FIELDS.find((x) => x.id === id)!;
  const put = (id: keyof Profile, raw: string | undefined | null) => {
    if (!raw || out[id] !== undefined) return;
    const r = parseField(f(id), raw);
    if (r.ok && !r.skipped) out[id] = r.value!;
  };

  const nm = text.match(/(?:my name is|name is|mera naam|मेरा नाम|माझे नाव|माझं नाव|আমার নাম|என் பெயர்|నా పేరు|ನನ್ನ ಹೆಸರು)\s+([^\d]+?)(?=\s+(?:hai|है|आहे|and|aur|और|i am|i'm|age|umar|उम्र|from|my|mobile|\d)|$)/);
  if (nm) put("name", nm[1]);

  const ph = text.match(/(?<!\d)[6-9]\d{4}\s?\d{5}(?!\d)/);
  if (ph) put("phone", ph[0]);

  const ag = text.match(/(\d{1,3})\s*(?:years?|yrs?|saal|sal|साल|वर्ष|वर्षे|বছর|வயது|ஆண்டு|సంవత్సరాలు|ఏళ్ళు|ಏಳು|ವರ್ಷ)/)
    ?? text.match(/(?:age|umar|umr|उम्र|आयु|वय|বয়স|வயது|వయస్సు|ವಯಸ್ಸು)\s*(?:is|hai|है|आहे)?\s*(\d{1,3})(?!\d)/)
    ?? text.match(/i am (\d{1,3})(?!\d)/);
  if (ag) put("age", ag[1]);

  const acre = text.match(/(\d+(?:\.\d+)?)\s*(?:acres?|ekad|ekar|एकड़|एकर|একর|ஏக்கர்|ఎకరాలు|ఎకరం|ಎಕರೆ)/);
  if (acre) put("landAcres", acre[1]);

  const fam = text.match(/(\d{1,2})\s*(?:members?|people|persons|log|लोग|सदस्य|जण|লোক|জন|সদস্য|பேர்|మంది|ಜನ)/);
  if (fam) put("familyMembers", fam[1]);

  const money = text.match(/([\d.]+\s*(?:lakh|lakhs|lac|thousand|hazaar|hazar|हज़ार|हजार|लाख|k|হাজার|লাখ|ஆயிரம்|லட்சம்|వేలు|లక్ష|ಸಾವಿರ|ಲಕ್ಷ))/);
  if (money) put("annualIncome", money[1]);

  const st = matchState(text);
  if (st) out.state = st;

  for (const id of ["gender", "area", "occupation", "houseType", "socialCategory"] as const) {
    const v = matchChoice(f(id), text);
    if (v) out[id] = v;
  }
  if (out.occupation !== "farmer") delete out.landAcres;
  return out;
}

// ---------------- commands & intents ----------------
const COMMANDS: Record<Exclude<Command, null>, string[]> = {
  repeat: ["repeat", "again", "say again", "pardon", "what", "dobara", "phir se", "फिर से", "दोबारा", "क्या", "पुन्हा", "আবার", "আবার বলুন", "மீண்டும்", "திரும்ப", "మళ్ళీ", "మళ్లీ", "ಮತ್ತೆ", "ಮತ್ತೊಮ್ಮೆ"],
  back: ["go back", "back", "previous", "peeche", "pichla", "पीछे", "पिछला", "वापस", "मागे", "পিছনে", "আগের", "பின்னால்", "முந்தைய", "వెనక్కి", "ಹಿಂದೆ"],
  restart: ["start over", "restart", "shuru se", "शुरू से", "नए सिरे से", "पुन्हा सुरू", "আবার শুরু", "மறுபடி தொடங்கு", "మళ్ళీ మొదలు", "ಮತ್ತೆ ಆರಂಭಿಸಿ"],
  help: ["help", "madad", "मदद", "सहायता", "मदत", "সাহায্য", "உதவி", "సహాయం", "ಸಹಾಯ"],
  skip: ["skip", "छोड़ो", "वगळा", "বাদ দিন", "தவிர்", "వదిలేయండి", "ಬಿಡಿ"],
};
export function detectCommand(input: string): Command {
  const t = normalise(input);
  for (const [cmd, words] of Object.entries(COMMANDS) as [Exclude<Command, null>, string[]][]) {
    // whole-utterance only, so "my name is Pichla Ram" is never "back"
    if (words.some((w) => t === w || t === `${w} please` || t === `please ${w}` || t === `${w} karo` || t === `${w} करो` || t === `${w} कीजिए`)) return cmd;
  }
  return null;
}

/** "PM Kisan ke baare mein batao" → "pm-kisan" (results stage). */
export function detectScheme(input: string): string | null {
  const t = normalise(input);
  let best: { id: string; len: number } | null = null;
  for (const s of SCHEMES) for (const k of s.keywords) {
    if (t.includes(k.toLowerCase()) && (!best || k.length > best.len)) best = { id: s.id, len: k.length };
  }
  return best?.id ?? null;
}

/** "umar badlo" / "change my income" → field id (review / results stage). */
export function detectFieldMention(input: string): string | null {
  const t = normalise(input);
  const extra: Record<string, string[]> = {
    name: ["name", "naam", "नाम", "नाव", "নাম", "பெயர்", "పేరు", "ಹೆಸರು"],
    age: ["age", "umar", "umr", "उम्र", "आयु", "वय", "বয়স", "வயது", "వయస్సు", "ವಯಸ್ಸು"],
    annualIncome: ["income", "salary", "kamai", "earning", "आय", "कमाई", "उत्पन्न", "আয়", "வருமானம்", "ఆదాయం", "ಆದಾಯ"],
    landAcres: ["land", "acre", "zameen", "ज़मीन", "जमीन", "জমি", "நிலம்", "భూమి", "ಜಮೀನು"],
    familyMembers: ["family", "members", "परिवार", "कुटुंब", "পরিবার", "குடும்ப", "కుటుంబ", "ಕುಟುಂಬ"],
    phone: ["mobile", "phone", "मोबाइल", "फोन", "মোবাইল", "கைபேசி", "మొబైల్", "ಮೊಬೈಲ್"],
    occupation: ["occupation", "work", "job", "kaam", "काम", "কাজ", "வேலை", "పని", "ಕೆಲಸ"],
    state: ["state", "rajya", "राज्य", "রাজ্য", "மாநிலம்", "రాష్ట్రం", "ರಾಜ್ಯ"],
    houseType: ["house", "ghar", "घर", "বাড়ি", "வீடு", "ఇల్లు", "ಮನೆ"],
    gender: ["gender", "लिंग", "লিঙ্গ", "பாலினம்", "లింగం", "ಲಿಂಗ"],
    area: ["village", "city", "gaon", "शहर", "गाँव", "গ্রাম", "கிராமம்", "గ్రామం", "ಹಳ್ಳಿ"],
    socialCategory: ["category", "caste", "वर्ग", "जाति", "প্রবর্গ", "শ্রেণি", "பிரிவு", "వర్గం", "ವರ್ಗ"],
  };
  for (const fld of PROFILE_FIELDS) {
    const labels = Object.values(fld.label).map((x) => x.toLowerCase().replace(/\(.*?\)/g, "").trim()).filter((x) => x.length > 2);
    if (labels.some((x) => t.includes(x))) return fld.id;
  }
  for (const [id, words] of Object.entries(extra)) if (words.some((w) => t.includes(w))) return id;
  return null;
}
