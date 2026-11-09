// Written words for a voice message, with the browser's speech recognition.
// - Made by the sender while the note is recorded (startTranscript). Where the browser can recognize speech on the
//   device (Chrome's on-device recognition, with the language downloaded), it does, and the recording stays here.
//   Otherwise it uses its speech service, which hears the recording (Chrome sends it to Google, Edge to Microsoft);
//   other browsers make no text. The text travels with the message, encrypted like the rest of it.
// - Made by someone who received a note without words (hearInBrowser, for voice-transcribe.tsx): only on the device,
//   never with a speech service, since the note is end-to-end encrypted. The note is played silently into the
//   recognizer, so it takes as long as the note.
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
  // Chrome's on-device recognition: true keeps the audio on the device (and fails rather than fall back to the service).
  processLocally?: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<Result> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  // With a track, it listens to that instead of the microphone.
  start: (track?: MediaStreamTrack) => void;
  stop: () => void;
  abort: () => void;
}
type LocalState = "unavailable" | "downloadable" | "downloading" | "available";
type LocalOptions = { langs: string[]; processLocally: boolean };
type RecognizerCtor = (new () => Recognizer) & {
  available?: (options: LocalOptions) => Promise<LocalState>;
  install?: (options: LocalOptions) => Promise<boolean>;
};

// How long to wait for the last words once listening has been stopped.
const LAST_WORDS_MS = 1500;
const MAX_CHARS = 1000;

function recognizerCtor(): RecognizerCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognizerCtor; webkitSpeechRecognition?: RecognizerCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// Asking a browser's own on-device recognition (available()) ends the whole page when the browser has the class but not the
// speech service behind it: headless Chromium does, and the renderer is killed for the call. So a native class in a headless
// build or an Android WebView never takes the on-device path; it uses the speech service path. Other browsers, and test
// doubles (not native), are asked as before.
function canAskOnDevice(Ctor: RecognizerCtor): boolean {
  const native = typeof Ctor.available === "function" && /\[native code\]/.test(Function.prototype.toString.call(Ctor.available));
  if (!native || typeof navigator === "undefined") return true;
  return !/HeadlessChrome|; wv\)/.test(navigator.userAgent);
}

// Chrome's on-device recognition: the static available() and install(), and processLocally on each recognizer. A browser
// that has these also takes a MediaStreamTrack in start(), which writing down a received note needs.
function localCtor(): (RecognizerCtor & Required<Pick<RecognizerCtor, "available" | "install">>) | null {
  const Ctor = recognizerCtor();
  if (Ctor && !canAskOnDevice(Ctor)) return null;
  if (!Ctor || typeof Ctor.available !== "function" || typeof Ctor.install !== "function" || !("processLocally" in Ctor.prototype)) return null;
  return Ctor as RecognizerCtor & Required<Pick<RecognizerCtor, "available" | "install">>;
}

// What this browser can do with `lang`: write it down on the device ("local"), after a download ("soon"), only with its
// speech service ("service"), or not at all ("none"). Settings says which, in plain words.
export async function speechHere(lang: string): Promise<"local" | "soon" | "service" | "none"> {
  const Ctor = recognizerCtor();
  if (!Ctor) return "none";
  const local = localCtor();
  if (!local) return "service";
  const state = await local.available({ langs: [lang], processLocally: true }).catch((): LocalState => "unavailable");
  return state === "available" ? "local" : state === "unavailable" ? "service" : "soon";
}

// Languages asked for in this visit, so a download is started once.
const installing = new Set<string>();

// Whether this note can be written down on the device. When the language could be but isn't downloaded yet, the download
// starts now, for the next note; this one goes as before.
async function localNow(lang: string): Promise<boolean> {
  const Ctor = localCtor();
  if (!Ctor) return false;
  const state = await Ctor.available({ langs: [lang], processLocally: true }).catch((): LocalState => "unavailable");
  if (state === "available") return true;
  if (state === "downloadable" && !installing.has(lang)) {
    installing.add(lang);
    void Ctor.install({ langs: [lang], processLocally: true }).catch(() => installing.delete(lang));
  }
  return false;
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function startTranscript(lang: string): Transcript | null {
  const Ctor = recognizerCtor();
  if (!Ctor) return null;
  let text = "";
  let over = false;
  // Set once the recording has ended or been thrown away, so a recognizer that was still being set up never starts.
  let stopped = false;
  let rec: Recognizer | null = null;
  let markOver: () => void = () => {};
  const ended = new Promise<void>((resolve) => {
    markOver = resolve;
  });
  const begin = (local: boolean) => {
    if (stopped) {
      over = true;
      markOver();
      return;
    }
    const r = new Ctor();
    rec = r;
    r.lang = lang;
    r.continuous = true;
    r.interimResults = false;
    if (local) r.processLocally = true;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const piece = e.results[i];
        if (piece.isFinal) text += `${piece[0].transcript} `;
      }
    };
    // No speech, or no service: no text, and the message is sent without one.
    r.onerror = () => {};
    r.onend = () => {
      over = true;
      markOver();
    };
    try {
      r.start();
    } catch {
      over = true;
      markOver();
    }
  };
  // The browser says first whether it can do this on the device, which takes a moment; listening starts once it has.
  const ready = localNow(lang).then(begin, () => begin(false));
  return {
    finish: async () => {
      stopped = true;
      await Promise.race([ready, wait(LAST_WORDS_MS)]);
      if (!over && rec) {
        try {
          rec.stop();
        } catch {
          // Already stopped.
        }
        await Promise.race([ended, wait(LAST_WORDS_MS)]);
      }
      return text.trim().slice(0, MAX_CHARS);
    },
    cancel: () => {
      stopped = true;
      over = true;
      try {
        rec?.abort();
      } catch {
        // Already stopped.
      }
      markOver();
    },
  };
}

// ----- Writing down a note that arrived without words -----

// A received note's words stay on this device, so they aren't held to a message's size; this only stops a runaway.
export const HEARD_MAX_CHARS = 20_000;

export type HeardFail ="phone" | "browser" | "language" | "later" | "noWords" | "tooLong" | "microphone" | "failed";
export type HeardOutcome = { ok: true; text: string } | { ok: false; reason: HeardFail };
// Getting the language ready, then listening (progress 0 to 1 through the note, or null when it isn't known).
export type HearStage = { kind: "preparing" } | { kind: "listening"; progress: number | null };

// Whether this browser can write a received note down on the device.
export function canHearHere(): boolean {
  return localCtor() !== null;
}

// ----- Live captions (voice-captions.ts) -----

export type { Recognizer as SpeechRecognizer };

// Chrome's on-device recognizer, which listens to a track it is given and keeps the audio on the device. Null where the browser
// has none: live captions are only offered where it is.
export function onDeviceRecognizer() {
  return localCtor();
}

// Whether captions in `lang` can be written on this device now ("ready"), after a download Parley can start ("download"), or not
// at all ("no"): the browser would need its speech service, which hears the audio, and a call's audio stays on the device.
export async function onDeviceSpeech(lang: string): Promise<"ready" | "download" | "no"> {
  const Ctor = localCtor();
  if (!Ctor) return "no";
  const state = await Ctor.available({ langs: [lang], processLocally: true }).catch((): LocalState => "unavailable");
  return state === "available" ? "ready" : state === "unavailable" ? "no" : "download";
}

// Downloads `lang` for on-device recognition. False when the browser won't.
export async function getOnDeviceSpeech(lang: string): Promise<boolean> {
  const Ctor = localCtor();
  if (!Ctor) return false;
  return await Ctor.install({ langs: [lang], processLocally: true }).catch(() => false);
}

// The words in a note, heard on the device only: the note plays through `ctx` into the recognizer, never to the
// speakers. `ctx` is made inside the reader's tap, so the browser lets it run.
export async function hearInBrowser(bytes: () => Promise<ArrayBuffer>, lang: string, ctx: AudioContext, stage: (s: HearStage) => void): Promise<HeardOutcome> {
  const Ctor = localCtor();
  if (!Ctor) return { ok: false, reason: "browser" };
  const state = await Ctor.available({ langs: [lang], processLocally: true }).catch((): LocalState => "unavailable");
  if (state === "unavailable") return { ok: false, reason: "language" };
  if (state !== "available") {
    stage({ kind: "preparing" });
    const installed = await Ctor.install({ langs: [lang], processLocally: true }).catch(() => false);
    if (!installed) return { ok: false, reason: "language" };
  }
  const audio = await ctx.decodeAudioData(await bytes());
  await ctx.resume().catch(() => {});
  const source = ctx.createBufferSource();
  source.buffer = audio;
  const out = ctx.createMediaStreamDestination();
  source.connect(out);
  const track = out.stream.getAudioTracks()[0];
  if (!track) return { ok: false, reason: "failed" };

  // Set from the recognizer's callbacks, so typed in full here: the checks below read them after each await.
  let text = "";
  let error = null as string | null;
  let playing = true as boolean;
  let listening: Recognizer | null = null;
  const listenOnce = () =>
    new Promise<void>((resolve) => {
      const r = new Ctor();
      listening = r;
      r.lang = lang;
      r.processLocally = true;
      r.continuous = true;
      r.interimResults = false;
      r.onresult = (e) => {
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const piece = e.results[i];
          if (piece.isFinal) text += `${piece[0].transcript} `;
        }
      };
      r.onerror = (e) => {
        error = e.error ?? "failed";
      };
      r.onend = () => resolve();
      try {
        r.start(track);
      } catch {
        error = "failed";
        resolve();
      }
    });
  const stopListening = () => {
    try {
      listening?.stop();
    } catch {
      // Already stopped.
    }
  };
  // A moment after the note ends, for its last words. And a recognizer that never ends is stopped after twice the note.
  source.onended = () => {
    playing = false;
    setTimeout(stopListening, 800);
  };
  const giveUp = setTimeout(() => {
    playing = false;
    stopListening();
  }, audio.duration * 2000 + 20_000);
  const started = ctx.currentTime;
  const tick = setInterval(() => stage({ kind: "listening", progress: Math.min(1, (ctx.currentTime - started) / Math.max(0.1, audio.duration)) }), 250);
  stage({ kind: "listening", progress: 0 });
  source.start();
  try {
    // The recognizer can end by itself after a long silence: while the note is still playing, it listens again.
    for (;;) {
      await listenOnce();
      if (!playing || (error !== null && error !== "no-speech")) break;
      error = null;
    }
  } finally {
    clearTimeout(giveUp);
    clearInterval(tick);
    try {
      source.stop();
    } catch {
      // Already over.
    }
    source.disconnect();
    track.stop();
  }
  const words = text.trim().slice(0, HEARD_MAX_CHARS);
  if (words) return { ok: true, text: words };
  if (error === "language-not-supported") return { ok: false, reason: "language" };
  if (error && error !== "no-speech" && error !== "aborted") return { ok: false, reason: "failed" };
  return { ok: false, reason: "noWords" };
}
