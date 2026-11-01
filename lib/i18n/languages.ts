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
  // Added on 2 November 2026, taking Parley to 68 languages (WhatsApp offers about 60 on Android and 39 on iPhone).
  { code: "af", name: "Afrikaans", native: "Afrikaans", dir: "ltr", locale: "af" },
  { code: "az", name: "Azerbaijani", native: "Azərbaycan dili", dir: "ltr", locale: "az" },
  { code: "be", name: "Belarusian", native: "Беларуская", dir: "ltr", locale: "be" },
  { code: "bg", name: "Bulgarian", native: "Български", dir: "ltr", locale: "bg" },
  { code: "ca", name: "Catalan", native: "Català", dir: "ltr", locale: "ca" },
  { code: "cs", name: "Czech", native: "Čeština", dir: "ltr", locale: "cs" },
  { code: "da", name: "Danish", native: "Dansk", dir: "ltr", locale: "da" },
  { code: "el", name: "Greek", native: "Ελληνικά", dir: "ltr", locale: "el" },
  { code: "et", name: "Estonian", native: "Eesti", dir: "ltr", locale: "et" },
  { code: "fa", name: "Persian", native: "فارسی", dir: "rtl", locale: "fa" },
  { code: "fi", name: "Finnish", native: "Suomi", dir: "ltr", locale: "fi" },
  { code: "fil", name: "Filipino", native: "Filipino", dir: "ltr", locale: "fil" },
  { code: "ga", name: "Irish", native: "Gaeilge", dir: "ltr", locale: "ga" },
  { code: "ha", name: "Hausa", native: "Hausa", dir: "ltr", locale: "ha" },
  { code: "he", name: "Hebrew", native: "עברית", dir: "rtl", locale: "he" },
  { code: "hr", name: "Croatian", native: "Hrvatski", dir: "ltr", locale: "hr" },
  { code: "hu", name: "Hungarian", native: "Magyar", dir: "ltr", locale: "hu" },
  { code: "ka", name: "Georgian", native: "ქართული", dir: "ltr", locale: "ka" },
  { code: "kk", name: "Kazakh", native: "Қазақ тілі", dir: "ltr", locale: "kk" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", dir: "ltr", locale: "kn" },
  { code: "ky", name: "Kyrgyz", native: "Кыргызча", dir: "ltr", locale: "ky" },
  { code: "lo", name: "Lao", native: "ລາວ", dir: "ltr", locale: "lo" },
  { code: "lt", name: "Lithuanian", native: "Lietuvių", dir: "ltr", locale: "lt" },
  { code: "lv", name: "Latvian", native: "Latviešu", dir: "ltr", locale: "lv" },
  { code: "mk", name: "Macedonian", native: "Македонски", dir: "ltr", locale: "mk" },
  { code: "ml", name: "Malayalam", native: "മലയാളം", dir: "ltr", locale: "ml" },
  { code: "ms", name: "Malay", native: "Bahasa Melayu", dir: "ltr", locale: "ms" },
  { code: "nb", name: "Norwegian Bokmål", native: "Norsk bokmål", dir: "ltr", locale: "nb" },
  { code: "nl", name: "Dutch", native: "Nederlands", dir: "ltr", locale: "nl" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", dir: "ltr", locale: "pa" },
  { code: "pl", name: "Polish", native: "Polski", dir: "ltr", locale: "pl" },
  { code: "ps", name: "Pashto", native: "پښتو", dir: "rtl", locale: "ps" },
  { code: "pt-PT", name: "Portuguese (Portugal)", native: "Português (Portugal)", dir: "ltr", locale: "pt-PT" },
  { code: "ro", name: "Romanian", native: "Română", dir: "ltr", locale: "ro" },
  { code: "rw", name: "Kinyarwanda", native: "Ikinyarwanda", dir: "ltr", locale: "rw" },
  { code: "si", name: "Sinhala", native: "සිංහල", dir: "ltr", locale: "si" },
  { code: "sk", name: "Slovak", native: "Slovenčina", dir: "ltr", locale: "sk" },
  { code: "sl", name: "Slovenian", native: "Slovenščina", dir: "ltr", locale: "sl" },
  { code: "sq", name: "Albanian", native: "Shqip", dir: "ltr", locale: "sq" },
  { code: "sr", name: "Serbian", native: "Srpski", dir: "ltr", locale: "sr-Latn" },
  { code: "sv", name: "Swedish", native: "Svenska", dir: "ltr", locale: "sv" },
  { code: "sw", name: "Swahili", native: "Kiswahili", dir: "ltr", locale: "sw" },
  { code: "th", name: "Thai", native: "ไทย", dir: "ltr", locale: "th" },
  { code: "uk", name: "Ukrainian", native: "Українська", dir: "ltr", locale: "uk" },
  { code: "uz", name: "Uzbek", native: "Oʻzbekcha", dir: "ltr", locale: "uz-Latn" },
  { code: "zh-TW", name: "Chinese (Traditional)", native: "繁體中文", dir: "ltr", locale: "zh-TW" },
  { code: "zu", name: "Zulu", native: "isiZulu", dir: "ltr", locale: "zu" },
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
