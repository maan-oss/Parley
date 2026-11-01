"use client";

import { languageInfo, type Lang } from "@/lib/i18n";
import { inPhoneApp } from "@/lib/native/plugin";
import { hasPhoneSpeech, installPhoneSpeech, phoneSpeechStatus, transcribeOnPhone } from "@/lib/native/speech";
import { Spinner } from "./ui";
import { useI18n } from "./i18n";
import { HEARD_MAX_CHARS, SPEECH_LANG, canHearHere, hearInBrowser, type HearStage, type HeardOutcome } from "./transcript";
import { heardOf, setHeard, useHeard } from "./voice-words";

// Writing down a voice message that came without words, for the person who received it (or a sender whose browser
// couldn't). It is done on this device only, since the note is end-to-end encrypted: Android's on-device recognizer in the
// Android app (lib/native/speech.ts), Chrome's on-device recognition in a browser (transcript.ts). Nothing goes to a
// speech service. The words stay on this device (voice-words.ts) and are never sent: the note shows them like a sender's
// transcript, and search finds them.

// One note at a time: each is played or handed over in full, and a recognizer listens to one thing at once.
let queue: Promise<void> = Promise.resolve();

// Writes down a note, from its menu. Called inside the tap, so the browser's audio for it is made now and may run.
export function transcribeNote(messageId: string, src: string, lang: Lang) {
  const now = heardOf(messageId);
  if (now && now.phase !== "failed") return;
  const speech = SPEECH_LANG[lang];
  const phone = hasPhoneSpeech();
  let ctx: AudioContext | null = null;
  if (!phone && canHearHere()) {
    try {
      ctx = new AudioContext();
    } catch {
      ctx = null;
    }
  }
  setHeard(messageId, { phase: "waiting" });
  queue = queue.then(() => work(messageId, src, speech, ctx, phone));
}

// The note's audio as this browser has it (the service worker opens an encrypted one, as it does for playing).
const bytesOf = (src: string) => () => fetch(src).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("no audio"))));

async function work(id: string, src: string, lang: string, ctx: AudioContext | null, phone: boolean): Promise<void> {
  const stage = (s: HearStage) => setHeard(id, s.kind === "preparing" ? { phase: "preparing" } : { phase: "listening", progress: s.progress });
  let out: HeardOutcome;
  try {
    if (phone) out = await onPhone(bytesOf(src), lang, stage);
    else if (ctx) out = await hearInBrowser(bytesOf(src), lang, ctx, stage);
    else out = { ok: false, reason: inPhoneApp() ? "phone" : "browser" };
  } catch {
    out = { ok: false, reason: "failed" };
  } finally {
    void ctx?.close().catch(() => {});
  }
  setHeard(id, out.ok ? { phase: "done", text: out.text } : { phase: "failed", reason: out.reason });
}

async function onPhone(bytes: () => Promise<ArrayBuffer>, lang: string, stage: (s: HearStage) => void): Promise<HeardOutcome> {
  const { status, lang: tag } = await phoneSpeechStatus(lang);
  if (status === "unsupported") return { ok: false, reason: "phone" };
  if (status === "unavailable") return { ok: false, reason: "language" };
  if (status === "downloadable") {
    stage({ kind: "preparing" });
    const state = await installPhoneSpeech(tag);
    if (state === "scheduled") return { ok: false, reason: "later" };
    if (state === "failed") return { ok: false, reason: "language" };
  }
  stage({ kind: "listening", progress: null });
  try {
    const text = await transcribeOnPhone(await bytes(), tag);
    if (text === null) return { ok: false, reason: "tooLong" };
    const words = text.trim().slice(0, HEARD_MAX_CHARS);
    return words ? { ok: true, text: words } : { ok: false, reason: "noWords" };
  } catch (err) {
    const code = (err as { code?: string } | null)?.code;
    if (code === "unsupported") return { ok: false, reason: "phone" };
    if (code === "language") return { ok: false, reason: "language" };
    if (code === "permission") return { ok: false, reason: "microphone" };
    return { ok: false, reason: "failed" };
  }
}

const LINE = "mt-1 ps-[50px] leading-snug";

// Under a voice note that came without words: the words written down here, or how that is going.
export function HeardWords({ messageId, lang }: { messageId: string; lang: Lang }) {
  const { t, locale } = useI18n();
  const h = useHeard(messageId);
  if (!h) return null;
  const phone = inPhoneApp();
  const language = languageInfo(lang).native;

  if (h.phase === "done") {
    return (
      <p dir="auto" className={`${LINE} text-[13.5px] opacity-85`}>
        <span className="sr-only">{t("thread.voice.transcriptHere")}: </span>
        {h.text}
      </p>
    );
  }

  if (h.phase === "failed") {
    const text =
      h.reason === "phone"
        ? t("thread.voice.cantPhone")
        : h.reason === "browser"
          ? t("thread.voice.cantBrowser")
          : h.reason === "language"
            ? t(phone ? "thread.voice.cantLanguagePhone" : "thread.voice.cantLanguage", { language })
            : h.reason === "later"
              ? t("thread.voice.readyLater", { language })
              : h.reason === "noWords"
                ? t("thread.voice.noWords")
                : h.reason === "tooLong"
                  ? t("thread.voice.tooLong")
                  : h.reason === "microphone"
                    ? t("thread.voice.needsMicrophone")
                    : t("thread.voice.transcribeFailed");
    return <p className={`${LINE} text-[12.5px] opacity-75`}>{text}</p>;
  }

  const percent = h.phase === "listening" && typeof h.progress === "number" ? new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(h.progress) : null;
  return (
    <p role="status" className={`${LINE} flex items-center gap-2 text-[12.5px] opacity-75`}>
      <Spinner size={12} />
      {h.phase === "preparing"
        ? t(phone ? "thread.voice.gettingReadyPhone" : "thread.voice.gettingReady", { language })
        : percent
          ? t("thread.voice.transcribingPercent", { percent })
          : t("thread.voice.transcribing")}
    </p>
  );
}
