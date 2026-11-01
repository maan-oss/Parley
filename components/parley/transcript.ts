// Written words for a voice message, made while it is recorded with the browser's speech recognition. Chrome and Edge do
// the recognition with their speech service (they send the audio there); other browsers don't offer it, and then no text
// is made. The text travels with the message, encrypted like the rest of it.
import type { Lang } from "@/lib/i18n";

// The language the recognizer listens for, from the account's language.
export const SPEECH_LANG: Record<Lang, string> = {
  en: "en-US",
  hi: "hi-IN",
  gu: "gu-IN",
  fr: "fr-FR",
  ar: "ar-SA",
  bn: "bn-IN",
  mr: "mr-IN",
  te: "te-IN",
  ta: "ta-IN",
  ur: "ur-PK",
  es: "es-ES",
  pt: "pt-BR",
  de: "de-DE",
  it: "it-IT",
  id: "id-ID",
  ru: "ru-RU",
  tr: "tr-TR",
  vi: "vi-VN",
  "zh-CN": "zh-CN",
  ja: "ja-JP",
  ko: "ko-KR",
  af: "af-ZA",
  az: "az-AZ",
  be: "be-BY",
  bg: "bg-BG",
  ca: "ca-ES",
  cs: "cs-CZ",
  da: "da-DK",
  el: "el-GR",
  et: "et-EE",
  fa: "fa-IR",
  fi: "fi-FI",
  fil: "fil-PH",
  ga: "ga-IE",
  ha: "ha-NG",
  he: "he-IL",
  hr: "hr-HR",
  hu: "hu-HU",
  ka: "ka-GE",
  kk: "kk-KZ",
  kn: "kn-IN",
  ky: "ky-KG",
  lo: "lo-LA",
  lt: "lt-LT",
  lv: "lv-LV",
  mk: "mk-MK",
  ml: "ml-IN",
  ms: "ms-MY",
  nb: "nb-NO",
  nl: "nl-NL",
  pa: "pa-IN",
  pl: "pl-PL",
  ps: "ps-AF",
  "pt-PT": "pt-PT",
  ro: "ro-RO",
  rw: "rw-RW",
  si: "si-LK",
  sk: "sk-SK",
  sl: "sl-SI",
  sq: "sq-AL",
  sr: "sr-RS",
  sv: "sv-SE",
  sw: "sw-KE",
  th: "th-TH",
  uk: "uk-UA",
  uz: "uz-UZ",
  "zh-TW": "zh-TW",
  zu: "zu-ZA",
};

export interface Transcript {
  // Stops listening and gives the words heard so far (at most a moment after the recording ends).
  finish: () => Promise<string>;
  cancel: () => void;
}

interface Result {
  isFinal: boolean;
  0: { transcript: string };
}
interface Recognizer {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<Result> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type RecognizerCtor = new () => Recognizer;

// How long to wait for the last words once listening has been stopped.
const LAST_WORDS_MS = 1500;
const MAX_CHARS = 1000;

export function startTranscript(lang: string): Transcript | null {
  const w = window as unknown as { SpeechRecognition?: RecognizerCtor; webkitSpeechRecognition?: RecognizerCtor };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  let text = "";
  let over = false;
  let markOver: () => void = () => {};
  const ended = new Promise<void>((resolve) => {
    markOver = resolve;
  });
  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = false;
  rec.onresult = (e) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) text += `${r[0].transcript} `;
    }
  };
  // No speech, or no service: no text, and the message is sent without one.
  rec.onerror = () => {};
  rec.onend = () => {
    over = true;
    markOver();
  };
  try {
    rec.start();
  } catch {
    return null;
  }
  return {
    finish: async () => {
      if (!over) {
        try {
          rec.stop();
        } catch {
          // Already stopped.
        }
        await Promise.race([ended, new Promise((resolve) => setTimeout(resolve, LAST_WORDS_MS))]);
      }
      return text.trim().slice(0, MAX_CHARS);
    },
    cancel: () => {
      over = true;
      try {
        rec.abort();
      } catch {
        // Already stopped.
      }
      markOver();
    },
  };
}
