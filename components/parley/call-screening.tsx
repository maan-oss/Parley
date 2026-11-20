"use client";

import * as motion from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, Mic, ShieldQuestionMark, Square } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Failure } from "@/lib/i18n/errors";
import { MAX_REASON_CHARS } from "./call-controller";
import { useI18n, useT } from "./i18n";
import { SPEECH_LANG } from "./transcript";
import { spring } from "./ui";

// Call screening. Someone who isn't in the person's contacts calls a person whose Calls from unknown people is "Ask why
// they're calling": before anything rings, the caller is asked to say who they are and why. They say it (the browser's
// speech recognition writes it down as they speak, where it can) or type it, and send it. It reaches the person sealed
// end-to-end, on the ring, so they decide whether to answer.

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

function recognizer(): RecognizerCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognizerCtor; webkitSpeechRecognition?: RecognizerCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

// Speech written down while it's spoken: what's settled, and what's still being heard, added to the end of `base`.
function stopListening(r: Recognizer | null) {
  try {
    r?.stop();
  } catch {
    // Already stopped.
  }
}

function useDictation(lang: string, onText: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const rec = useRef<Recognizer | null>(null);
  const [supported] = useState(() => recognizer() !== null);
  const latest = useRef(onText);
  useEffect(() => {
    latest.current = onText;
  });
  useEffect(() => () => rec.current?.abort(), []);
  const stop = () => stopListening(rec.current);
  const start = (base: string) => {
    const Ctor = recognizer();
    if (!Ctor || rec.current) return;
    const r = new Ctor();
    r.lang = lang;
    r.continuous = true;
    r.interimResults = true;
    let settled = "";
    r.onresult = (e) => {
      let hearing = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const piece = e.results[i];
        if (piece.isFinal) settled += piece[0].transcript;
        else hearing += piece[0].transcript;
      }
      const spoken = `${settled}${hearing}`.replace(/\s+/g, " ").trim();
      const joined = base.trim() ? `${base.trim()} ${spoken}` : spoken;
      latest.current(joined.slice(0, MAX_REASON_CHARS));
    };
    // No speech or no speech service: the box is still there to type in.
    r.onerror = () => {};
    r.onend = () => {
      rec.current = null;
      setListening(false);
    };
    try {
      r.start();
      rec.current = r;
      setListening(true);
    } catch {
      rec.current = null;
    }
  };
  return { supported, listening, start, stop };
}

// The caller's panel, under the person's picture while the call is screened.
export function ScreeningPanel({ name, onSend }: { name: string; onSend: (text: string) => Promise<{ ok: true } | Failure> }) {
  const { t, lang, errorText } = useI18n();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Failure | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const dictation = useDictation(SPEECH_LANG[lang] ?? "en-US", setText);
  const words = text.trim();
  const left = MAX_REASON_CHARS - text.length;

  const send = async () => {
    if (!words || busy) return;
    dictation.stop();
    setBusy(true);
    setError(null);
    const res = await onSend(words);
    if (!res.ok) {
      setError(res);
      setBusy(false);
    }
  };

  return (
    <motion.section
      aria-labelledby="screening-title"
      initial={{ opacity: 0, transform: "translateY(12px)" }}
      animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
      transition={spring}
      className="w-full max-w-[400px] rounded-[24px] bg-(--call-island) p-4 text-start shadow-[0_18px_44px_-18px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.06]"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-white/[0.1]" aria-hidden>
          <ShieldQuestionMark size={18} strokeWidth={2.1} />
        </span>
        <div className="min-w-0">
          <h2 id="screening-title" className="text-[15.5px] leading-snug font-semibold text-white">
            {t("calls.screening.title", { name })}
          </h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-(--call-dim)">{t("calls.screening.text", { name })}</p>
        </div>
      </div>

      <form
        className="mt-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <div className={cn("rounded-[18px] bg-black/25 ring-1 transition-shadow", dictation.listening ? "ring-(--call-accept)/70" : "ring-white/[0.08] focus-within:ring-white/30")}>
          <textarea
            ref={box}
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX_REASON_CHARS))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send();
              }
            }}
            rows={3}
            dir="auto"
            maxLength={MAX_REASON_CHARS}
            aria-label={t("calls.screening.label")}
            placeholder={dictation.listening ? t("calls.screening.listening") : t("calls.screening.placeholder")}
            className="block max-h-[132px] min-h-[76px] w-full resize-none bg-transparent px-3.5 pt-3 text-[15.5px] leading-snug text-white outline-none placeholder:text-white/40"
          />
          <div className="flex items-center gap-2 px-2 pt-1 pb-2">
            {dictation.supported && (
              <button
                type="button"
                onClick={() => (dictation.listening ? dictation.stop() : dictation.start(text))}
                aria-pressed={dictation.listening}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium transition-colors focus-light",
                  dictation.listening ? "bg-(--call-accept) text-white" : "bg-white/[0.1] text-(--call-ink) hover:bg-white/[0.16]",
                )}
              >
                {dictation.listening ? <Square size={12} fill="currentColor" aria-hidden /> : <Mic size={16} aria-hidden />}
                {dictation.listening ? t("calls.screening.stopSpeaking") : t("calls.screening.speak")}
                {dictation.listening && <Listening />}
              </button>
            )}
            <span className="ms-auto text-[12.5px] text-(--call-dim) tabular-nums" aria-live="polite">
              {left <= 60 ? t("calls.screening.left", { count: left }) : ""}
            </span>
            <button
              type="submit"
              disabled={!words || busy}
              aria-label={busy ? t("calls.screening.sending") : t("calls.screening.send")}
              className="grid size-9 place-items-center rounded-full bg-white text-(--call-stage) transition-[transform,opacity] active:scale-[0.92] disabled:opacity-35 focus-light"
            >
              <ArrowUp size={18} strokeWidth={2.6} aria-hidden />
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-2 px-1 text-[13px] text-[#ffb4ab]">
            {errorText(error)}
          </p>
        )}
      </form>
    </motion.section>
  );
}

// Three bars that move while speech is being heard.
function Listening() {
  return (
    <span className="ms-0.5 flex h-3 items-center gap-[2px]" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className="screening-bar w-[2.5px] rounded-full bg-current" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </span>
  );
}

// What the caller sent, after it's sent: their words as a message bubble, and that the person has them.
export function ScreeningSent({ name, text }: { name: string; text: string }) {
  return (
    <motion.div initial={{ opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring} className="flex w-full max-w-[360px] flex-col items-end gap-1.5">
      <p dir="auto" className="max-w-full rounded-[20px] rounded-ee-[6px] bg-white/[0.12] px-4 py-2.5 text-start text-[15px] leading-snug break-words text-white">
        {text}
      </p>
      <SentLine name={name} />
    </motion.div>
  );
}

function SentLine({ name }: { name: string }) {
  const t = useT();
  return (
    <span className="inline-flex items-center gap-1 px-1 text-[12.5px] text-(--call-dim)">
      <Check size={13} strokeWidth={2.6} aria-hidden />
      {t("calls.screening.sent", { name })}
    </span>
  );
}

// On the ring of a screened call: what the caller said, as a bubble from them.
export function ScreenedWords({ text, className }: { text: string; className?: string }) {
  const t = useT();
  return (
    <motion.figure initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring} className={cn("flex flex-col items-start gap-1.5", className)}>
      <figcaption className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-(--call-dim)">
        <ShieldQuestionMark size={13} strokeWidth={2.3} aria-hidden />
        {t("calls.screening.ring")}
      </figcaption>
      <blockquote dir="auto" className="line-clamp-5 max-w-full rounded-[18px] rounded-ss-[6px] bg-white/[0.1] px-3.5 py-2.5 text-start text-[15px] leading-snug break-words text-white">
        {text}
      </blockquote>
    </motion.figure>
  );
}
