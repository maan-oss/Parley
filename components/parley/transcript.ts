// Written words for a voice message, made while it is recorded with the browser's speech recognition. Chrome and Edge do
// the recognition with their speech service (they send the audio there); other browsers don't offer it, and then no text
// is made. The text travels with the message, encrypted like the rest of it.
import type { Lang } from "@/lib/i18n";

// The language the recognizer listens for, from the account's language.
export const SPEECH_LANG: Record<Lang, string> = { en: "en-US", hi: "hi-IN", gu: "gu-IN", es: "es-ES", fr: "fr-FR", pt: "pt-BR", ar: "ar-SA", af: "af-ZA", sq: "sq-AL", az: "az-AZ", be: "be-BY", bn: "bn-IN", bg: "bg-BG", ca: "ca-ES", "zh-CN": "zh-CN", "zh-TW": "zh-TW", hr: "hr-HR", cs: "cs-CZ", da: "da-DK", nl: "nl-NL", et: "et-EE", fil: "fil-PH", fi: "fi-FI", ka: "ka-GE", de: "de-DE", el: "el-GR", ha: "ha-NG", he: "he-IL", hu: "hu-HU", id: "id-ID", ga: "ga-IE", it: "it-IT", ja: "ja-JP", kn: "kn-IN", kk: "kk-KZ", rw: "rw-RW", ko: "ko-KR", ky: "ky-KG", lo: "lo-LA", lv: "lv-LV", lt: "lt-LT", mk: "mk-MK", ms: "ms-MY", ml: "ml-IN", mr: "mr-IN", nb: "nb-NO", ps: "ps-AF", fa: "fa-IR", pl: "pl-PL", "pt-PT": "pt-PT", pa: "pa-IN", ro: "ro-RO", ru: "ru-RU", sr: "sr-RS", si: "si-LK", sk: "sk-SK", sl: "sl-SI", sw: "sw-KE", sv: "sv-SE", ta: "ta-IN", te: "te-IN", th: "th-TH", tr: "tr-TR", uk: "uk-UA", ur: "ur-PK", uz: "uz-UZ", vi: "vi-VN", zu: "zu-ZA" };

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
