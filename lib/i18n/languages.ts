// The languages Parley's menus and labels come in. Messages are never translated.
//
// `locale` is used twice: as the page's <html lang> and as the Intl locale for dates, times and numbers.
// English stays on en-AU, which is what the app used before it had languages, so its output is unchanged.

export const LANGUAGES = [
  { code: "en", name: "English", native: "English", dir: "ltr", locale: "en-AU" },
  { code: "hi", name: "Hindi", native: "हिन्दी", dir: "ltr", locale: "hi" },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", dir: "ltr", locale: "gu" },
  { code: "fr", name: "French", native: "Français", dir: "ltr", locale: "fr" },
  { code: "ar", name: "Arabic", native: "العربية", dir: "rtl", locale: "ar" },
  { code: "bn", name: "Bengali", native: "বাংলা", dir: "ltr", locale: "bn" },
  { code: "mr", name: "Marathi", native: "मराठी", dir: "ltr", locale: "mr" },
  { code: "te", name: "Telugu", native: "తెలుగు", dir: "ltr", locale: "te" },
  { code: "ta", name: "Tamil", native: "தமிழ்", dir: "ltr", locale: "ta" },
  { code: "ur", name: "Urdu", native: "اردو", dir: "rtl", locale: "ur" },
  { code: "es", name: "Spanish", native: "Español", dir: "ltr", locale: "es" },
  { code: "pt", name: "Portuguese (Brazil)", native: "Português (Brasil)", dir: "ltr", locale: "pt-BR" },
  { code: "de", name: "German", native: "Deutsch", dir: "ltr", locale: "de" },
  { code: "it", name: "Italian", native: "Italiano", dir: "ltr", locale: "it" },
  { code: "id", name: "Indonesian", native: "Bahasa Indonesia", dir: "ltr", locale: "id" },
  { code: "ru", name: "Russian", native: "Русский", dir: "ltr", locale: "ru" },
  { code: "tr", name: "Turkish", native: "Türkçe", dir: "ltr", locale: "tr" },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt", dir: "ltr", locale: "vi" },
  { code: "zh-CN", name: "Chinese (Simplified)", native: "简体中文", dir: "ltr", locale: "zh-CN" },
  { code: "ja", name: "Japanese", native: "日本語", dir: "ltr", locale: "ja" },
  { code: "ko", name: "Korean", native: "한국어", dir: "ltr", locale: "ko" },
] as const satisfies readonly LanguageInfo[];

interface LanguageInfo {
  code: string;
  // The language's name in English, and in itself (what the pickers show).
  name: string;
  native: string;
  dir: Direction;
  locale: string;
}

export type Direction = "ltr" | "rtl";
export type Lang = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANG: Lang = "en";

// Before sign-in there is no account to hold the choice, so it lives in this cookie. The server reads it
// for the first paint; the browser writes it when the choice changes. Signed in, the account setting wins
// and is copied here, so a signed-out screen afterwards stays in the same language.
export const LANG_COOKIE = "parley_lang";
export const LANG_COOKIE_MAX_AGE = 365 * 86_400;

const BY_CODE = new Map<string, LanguageInfo & { code: Lang }>(LANGUAGES.map((l) => [l.code, l]));

export function isLang(value: unknown): value is Lang {
  return typeof value === "string" && BY_CODE.has(value);
}

// Anything that isn't a supported code (a stale cookie, an old saved setting) reads as English.
export function parseLang(value: unknown): Lang {
  return isLang(value) ? value : DEFAULT_LANG;
}

export function languageInfo(lang: Lang): LanguageInfo & { code: Lang } {
  return BY_CODE.get(lang) ?? BY_CODE.get(DEFAULT_LANG)!;
}
