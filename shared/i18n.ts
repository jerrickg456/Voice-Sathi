// shared/i18n.ts – languages VoiceSathi speaks and listens in.

export type Lang = "hi" | "en" | "bn" | "mr" | "ta" | "te" | "kn";
export type L10n = Record<Lang, string>;

export const LANGS: { code: Lang; native: string; english: string; bcp47: string }[] = [
  { code: "hi", native: "हिंदी", english: "Hindi", bcp47: "hi-IN" },
  { code: "en", native: "English", english: "English", bcp47: "en-IN" },
  { code: "bn", native: "বাংলা", english: "Bengali", bcp47: "bn-IN" },
  { code: "mr", native: "मराठी", english: "Marathi", bcp47: "mr-IN" },
  { code: "ta", native: "தமிழ்", english: "Tamil", bcp47: "ta-IN" },
  { code: "te", native: "తెలుగు", english: "Telugu", bcp47: "te-IN" },
  { code: "kn", native: "ಕನ್ನಡ", english: "Kannada", bcp47: "kn-IN" },
];

export const LANG_CODES = LANGS.map((l) => l.code) as Lang[];

export function bcp47(lang: Lang): string {
  return LANGS.find((l) => l.code === lang)?.bcp47 ?? "en-IN";
}

export function isLang(x: unknown): x is Lang {
  return typeof x === "string" && (LANG_CODES as string[]).includes(x);
}

/** Build an L10n from positional strings in LANGS order: hi, en, bn, mr, ta, te, kn. */
export function l(hi: string, en: string, bn: string, mr: string, ta: string, te: string, kn: string): L10n {
  return { hi, en, bn, mr, ta, te, kn };
}

/** Fill {placeholders} in a translated template. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export function inr(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}
