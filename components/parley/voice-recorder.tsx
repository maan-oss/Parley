"use client";
import { putKeysAway } from "@/lib/keyboard-viewport";

import { blockedBy, ensureDevice } from "./permission-store";
import { AnimatePresence, type MotionValue, useIsPresent, useTransform } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import { ChevronLeft, ChevronUp, Lock, Pause, Play, Square, Trash2 } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { failure, type Failure } from "@/lib/i18n/errors";
import { fadeFast, spring } from "./ui";
import { useI18n } from "./i18n";
import { startTranscript, type Transcript } from "./transcript";

// Recording a voice message, as in WhatsApp. On a phone: hold the microphone to record and let go to send; slide
// towards the start of the line to cancel, or up to lock, which frees the finger and leaves Delete, Stop and Send.
// With a mouse or the keyboard: one click starts a locked recording, one click on Send ends and sends it. Stop
// (on a locked recording) ends it for a listen first: play, delete or send. A recording stops by itself just
// under the 100 MB a file may be.

const VOICE_MAX_BYTES = 99.5 * 1024 * 1024;
// Voice messages are speech, so they go as mono Opus at 24 kbps where the browser records Opus (Chrome, Edge, Firefox,
// and the Android app): wideband speech stays clear at that rate, and a minute comes to about 130–180 KB, against about
// 860 KB at Chrome's own default (115 kbps). Safari records AAC in MP4 and takes the same rate as its target.
const VOICE_BPS = 24_000;
const VOICE_TYPES = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4;codecs=opus", "audio/mp4"];
function voiceRecorder(stream: MediaStream): MediaRecorder {
  const type = typeof MediaRecorder.isTypeSupported === "function" ? VOICE_TYPES.find((t) => MediaRecorder.isTypeSupported(t)) : undefined;
  try {
    return new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: VOICE_BPS });
  } catch {
    // A browser that refuses the options records at its own settings.
    return new MediaRecorder(stream);
  }
}
const BARS = 30;

type RecorderPhase =
  | { phase: "idle" }
  | { phase: "starting"; mode: "hold" | "locked" }
  | { phase: "recording"; mode: "hold" | "locked"; startedAt: number }
  | { phase: "review"; blob: Blob; url: string; duration: number; wave: number[]; transcript?: string };

export interface VoiceNote {
  blob: Blob;
  duration: number;
  wave: number[];
  // The words said in it, when the browser could write them down (transcript.ts).
  transcript?: string;
}

// The microphone's refusal in words: blocked, missing, or a browser (or plain http) that can't record.
function micProblem(err: unknown): Failure {
  const name = err instanceof DOMException || err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return failure("media.micDenied");
  if (name === "NotFoundError" || name === "OverconstrainedError" || name === "NotReadableError") return failure("media.micMissing");
  if (name === "Unsupported") return failure("media.micUnsupported");
  return failure("media.mic");
}

// The levels heard while recording, squeezed into the bars a voice message shows.
function toWave(levels: number[], bars = BARS): number[] {
  if (!levels.length) return Array.from({ length: bars }, () => 0.3);
  const out: number[] = [];
  for (let i = 0; i < bars; i++) {
    const from = Math.floor((i * levels.length) / bars);
    const to = Math.max(from + 1, Math.floor(((i + 1) * levels.length) / bars));
    const slice = levels.slice(from, to);
    out.push(slice.reduce((a, b) => Math.max(a, b), 0));
  }
  // Scaled to the loud parts rather than the single loudest moment, so one bang doesn't flatten the rest.
  const sorted = [...out].sort((a, b) => a - b);
  const peak = Math.max(sorted[Math.floor(sorted.length * 0.85)] ?? 0, 0.08);
  return out.map((v) => Math.round(Math.max(0.16, Math.min(1, v / peak)) * 100) / 100);
}

export function useVoiceRecorder({
  onSend,
  onProblem,
  onLimit,
  transcribe = null,
  bars = BARS,
}: {
  onSend: (note: VoiceNote) => void;
  onProblem: (problem: Failure) => void;
  onLimit: () => void;
  // The language to write the words down in, or null to make no text.
  transcribe?: string | null;
  // How many bars the finished recording's waveform has (a voice status shows more than a voice message).
  bars?: number;
}) {
  const barsRef = useRef(bars);
  useEffect(() => {
    barsRef.current = bars;
  });
  const [state, setState] = useState<RecorderPhase>({ phase: "idle" });
  const [levels, setLevels] = useState<number[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const rec = useRef<{
    recorder: MediaRecorder | null;
    stream: MediaStream | null;
    ctx: AudioContext | null;
    raf: number;
    timer: number;
    chunks: Blob[];
    bytes: number;
    levels: number[];
    startedAt: number;
    // What to do once the recorder has stopped.
    then: "send" | "review" | "cancel";
    // The finger came up before the microphone was ready.
    released: boolean;
    transcript: Transcript | null;
  } | null>(null);
  const live = useRef(state);
  useEffect(() => {
    live.current = state;
  }, [state]);
  const callbacks = useRef({ onSend, onProblem, onLimit, transcribe });
  useEffect(() => {
    callbacks.current = { onSend, onProblem, onLimit, transcribe };
  });

  const teardown = useCallback(() => {
    const r = rec.current;
    if (!r) return;
    cancelAnimationFrame(r.raf);
    window.clearInterval(r.timer);
    r.stream?.getTracks().forEach((tr) => tr.stop());
    void r.ctx?.close().catch(() => {});
    rec.current = null;
  }, []);

  useEffect(
    () => () => {
      const r = rec.current;
      r?.transcript?.cancel();
      if (r?.recorder && r.recorder.state !== "inactive") {
        r.then = "cancel";
        r.recorder.stop();
      }
      teardown();
    },
    [teardown],
  );

  const start = useCallback(
    async (mode: "hold" | "locked") => {
      if (live.current.phase !== "idle") return;
      // The keys go as the recording starts (WhatsApp's way): nothing is typed while it runs, and they'd cover its bar.
      putKeysAway();
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
        callbacks.current.onProblem(micProblem({ name: "Unsupported" }));
        return;
      }
      // Made now, inside the tap, so the browser lets it run.
      let ctx: AudioContext | null = null;
      try {
        ctx = new AudioContext();
      } catch {
        ctx = null;
      }
      // Held from here, before anything is awaited: a finger that lifts while the microphone is still being asked for (a
      // quick tap, which only switches the button) marks it released, and nothing is recorded. Taken only after the
      // question below, the lift found nothing to stop, and the recording started anyway and ran on with nobody holding it.
      const r = { recorder: null, stream: null, ctx, raf: 0, timer: 0, chunks: [] as Blob[], bytes: 0, levels: [] as number[], startedAt: 0, then: "send" as const, transcript: null as Transcript | null, released: false };
      rec.current = r as NonNullable<typeof rec.current>;
      // The first time, what the microphone is for, before the browser asks (permission-store.ts). A hold has to be made
      // again after that question, which took the hold away.
      const allowed = await ensureDevice("mic", { again: mode === "hold" });
      if (!allowed || rec.current !== r || r.released) {
        if (rec.current === r) teardown();
        else void ctx?.close().catch(() => {});
        return;
      }
      setState({ phase: "starting", mode });
      setLevels([]);
      setElapsed(0);
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: { ideal: 1 } } });
      } catch (err) {
        teardown();
        setState({ phase: "idle" });
        // Blocked: the sheet that says how to allow it, rather than a line of red.
        if (!blockedBy(err, "mic")) callbacks.current.onProblem(micProblem(err));
        return;
      }
      const current = rec.current;
      if (!current || current !== r || current.released) {
        stream.getTracks().forEach((tr) => tr.stop());
        if (rec.current === r) teardown();
        setState({ phase: "idle" });
        return;
      }
      current.stream = stream;
      // The words are written down while it records (transcript.ts); a browser without that makes no text.
      current.transcript = callbacks.current.transcribe ? startTranscript(callbacks.current.transcribe) : null;
      const recorder = voiceRecorder(stream);
      current.recorder = recorder;
      recorder.ondataavailable = (e) => {
        if (!e.data.size) return;
        current.chunks.push(e.data);
        current.bytes += e.data.size;
        if (current.bytes >= VOICE_MAX_BYTES && recorder.state === "recording") {
          current.then = "review";
          recorder.stop();
          callbacks.current.onLimit();
        }
      };
      recorder.onstop = () => {
        const duration = Math.max(1, Math.round((Date.now() - current.startedAt) / 1000));
        const blob = new Blob(current.chunks, { type: recorder.mimeType || "audio/webm" });
        const wave = toWave(current.levels, barsRef.current);
        const then = current.then;
        const transcript = current.transcript;
        current.transcript = null;
        teardown();
        if (then === "cancel" || current.chunks.length === 0) {
          transcript?.cancel();
          setState({ phase: "idle" });
          return;
        }
        // The last words come a moment after the recording stops, so the note waits for them (at most a second and a half).
        const words = transcript ? transcript.finish() : Promise.resolve("");
        if (then === "send") {
          setState({ phase: "idle" });
          void words.then((text) => callbacks.current.onSend({ blob, duration, wave, transcript: text || undefined }));
          return;
        }
        void words.then((text) => setState({ phase: "review", blob, url: URL.createObjectURL(blob), duration, wave, transcript: text || undefined }));
      };
      // The sound level, about twelve times a second, for the moving waveform.
      if (ctx) {
        try {
          void ctx.resume();
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 512;
          source.connect(analyser);
          const data = new Uint8Array(analyser.fftSize);
          let last = 0;
          const sample = (now: number) => {
            if (rec.current !== current) return;
            if (now - last > 80) {
              last = now;
              analyser.getByteTimeDomainData(data);
              let sum = 0;
              for (const v of data) sum += ((v - 128) / 128) ** 2;
              // Loudness on a gentle curve, so quiet speech still shows and a shout doesn't flatten the rest.
              const level = Math.min(1, Math.pow(Math.sqrt(sum / data.length) * 4, 0.7));
              current.levels.push(level);
              setLevels((l) => (l.length > 120 ? [...l.slice(-80), level] : [...l, level]));
            }
            current.raf = requestAnimationFrame(sample);
          };
          current.raf = requestAnimationFrame(sample);
        } catch {
          // No waveform, the recording still works.
        }
      }
      current.startedAt = Date.now();
      recorder.start(250);
      // A firm knock the moment the microphone is listening, and again as it stops (lib/haptics.ts).
      haptic("rigid");
      current.timer = window.setInterval(() => setElapsed(Math.floor((Date.now() - current.startedAt) / 1000)), 250);
      setState({ phase: "recording", mode, startedAt: current.startedAt });
    },
    [teardown],
  );

  // Ends a recording: "send" sends it, "review" keeps it to listen to first, "cancel" throws it away.
  const stop = useCallback(
    (then: "send" | "review" | "cancel") => {
      const r = rec.current;
      if (!r) return;
      r.then = then;
      if (!r.recorder) {
        // Still waiting for the microphone: drop it as soon as it answers.
        r.released = true;
        return;
      }
      // Thrown away, the caller says so its own way (a slide to cancel, the bin is a warning; a tap is a switch).
      if (r.recorder.state === "recording" && then !== "cancel") haptic("rigid");
      if (r.recorder.state !== "inactive") r.recorder.stop();
    },
    [],
  );

  const lock = useCallback(() => {
    setState((s) => (s.phase === "recording" || s.phase === "starting" ? { ...s, mode: "locked" } : s));
  }, []);

  const sendReview = useCallback(() => {
    const s = live.current;
    if (s.phase !== "review") return;
    // The composer makes its own preview of the note, so the review's copy is no longer needed.
    URL.revokeObjectURL(s.url);
    setState({ phase: "idle" });
    callbacks.current.onSend({ blob: s.blob, duration: s.duration, wave: s.wave, transcript: s.transcript });
  }, []);

  // Leaving the screen while a take is still being reviewed frees its sound.
  useEffect(
    () => () => {
      const s = live.current;
      if (s.phase === "review") URL.revokeObjectURL(s.url);
    },
    [],
  );

  const discardReview = useCallback(() => {
    const s = live.current;
    if (s.phase !== "review") return;
    URL.revokeObjectURL(s.url);
    setState({ phase: "idle" });
  }, []);

  return { state, levels, elapsed, start, stop, lock, sendReview, discardReview };
}

function clockOf(sec: number, number: (n: number) => string) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${number(m)}:${number(Math.floor(s / 10))}${number(s % 10)}`;
}

// The last few seconds of sound as bars that scroll in from the end, newest last.
function LiveWave({ levels, className }: { levels: number[]; className?: string }) {
  const { t } = useI18n();
  // Enough bars to fill the longest track (what doesn't fit is cut at the start, the oldest).
  const shown = levels.slice(-60);
  const pad = Array.from({ length: Math.max(0, 60 - shown.length) }, () => 0);
  return (
    <div aria-hidden title={t("thread.voice.level")} className={cn("flex h-7 min-w-0 flex-1 items-center justify-end gap-[2px] overflow-hidden", className)} data-live-wave>
      {[...pad, ...shown].map((v, i) => (
        <span key={i} className="w-[3px] shrink-0 rounded-full bg-current transition-[height] duration-100" style={{ height: `${Math.max(12, Math.min(100, v * 100))}%`, opacity: v ? 0.85 : 0.25 }} />
      ))}
    </div>
  );
}

function RedDot() {
  return (
    <span className="relative flex size-2.5 shrink-0">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-(--call-end) opacity-70" />
      <span className="relative inline-flex size-2.5 rounded-full bg-(--call-end)" />
    </span>
  );
}

// While the finger is down: the time, and "Slide to cancel" that follows the finger and fades as it nears the end.
export function HoldBar({ elapsed, dragX, starting }: { elapsed: number; dragX: MotionValue<number>; starting: boolean }) {
  const { t, format, dir } = useI18n();
  const sign = dir === "rtl" ? -1 : 1;
  const fade = useTransform(dragX, [-120, -20, 0], [0, 0.9, 1]);
  const shift = useTransform(dragX, (v) => v * 0.6 * sign);
  return (
    <div className="flex min-h-11 min-w-0 flex-1 items-center gap-3 ps-3 pe-1" role="status" aria-live="polite">
      <RedDot />
      <span className="w-11 shrink-0 text-[15px] font-medium tabular-nums" dir="ltr">{starting ? clockOf(0, format.number) : clockOf(elapsed, format.number)}</span>
      <motion.span style={{ opacity: fade, x: shift }} className="flex min-w-0 flex-1 items-center justify-center gap-1 text-[14px] text-muted-foreground">
        <ChevronLeft size={16} className="shrink-0 animate-pulse rtl:-scale-x-100" />
        <span className="truncate">{t("thread.voice.slideCancel")}</span>
      </motion.span>
    </div>
  );
}

// Above the held microphone: a lock that rises as the finger slides up.
export function LockPill({ dragY }: { dragY: MotionValue<number> }) {
  const { t } = useI18n();
  const lift = useTransform(dragY, [-90, 0], [-18, 0]);
  const glow = useTransform(dragY, [-90, -10], [1, 0.55]);
  return (
    <motion.div
      initial={{ opacity: 0, transform: "translateY(16px) scale(0.8)" }}
      animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
      exit={{ opacity: 0, transform: "translateY(10px) scale(0.85)", transition: fadeFast }}
      transition={spring}
      aria-label={t("thread.voice.lockHint")}
      role="img"
      className="glass-strong pointer-events-none absolute end-1.5 bottom-[calc(100%+14px)] flex h-[92px] w-11 flex-col items-center justify-start gap-1 rounded-full pt-3 shadow-[0_14px_30px_-14px_rgb(0_0_0/0.5)]"
      data-lock-pill
    >
      <motion.span style={{ y: lift, opacity: glow }} className="grid place-items-center">
        <Lock size={18} strokeWidth={2} />
      </motion.span>
      <ChevronUp size={16} className="mt-auto mb-3 animate-bounce text-muted-foreground" />
    </motion.div>
  );
}

// A locked recording (or one started with a click): Delete, the time and the live waveform, Stop to listen first.
// Send sits where the microphone was, outside this bar.
export function LockedBar({ elapsed, levels, onDelete, onStop }: { elapsed: number; levels: number[]; onDelete: () => void; onStop: () => void }) {
  const { t, format } = useI18n();
  return (
    // Delete close beside the recording, and the recording itself one long track (the time, then its sound filling the rest),
    // so the room goes to what is being recorded rather than to space between the buttons.
    <div className="flex min-h-11 min-w-0 flex-1 items-center gap-1 ps-0.5 pe-1">
      <button type="button" aria-label={t("thread.voice.cancel")} title={t("thread.voice.cancel")} onClick={onDelete} className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,transform] hover:bg-foreground/[0.07] hover:text-(--danger) active:scale-[0.92]">
        <Trash2 size={19} strokeWidth={1.8} />
      </button>
      <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-foreground/[0.055] ps-3 pe-1">
        <RedDot />
        <span className="w-10 shrink-0 text-[15px] font-medium tabular-nums" dir="ltr" role="timer" aria-label={t("thread.voice.recording")}>{clockOf(elapsed, format.number)}</span>
        <LiveWave levels={levels} className="h-8 text-foreground/70" />
        <span className="sr-only" role="status">{t("thread.voice.locked")}</span>
        <button type="button" aria-label={t("thread.voice.stop")} title={t("thread.voice.stop")} onClick={onStop} className="hit-area relative grid size-8 shrink-0 place-items-center rounded-full text-(--call-end) transition-[background-color,transform] hover:bg-(--call-end)/10 active:scale-[0.92]">
          <span className="grid size-[22px] place-items-center rounded-full ring-2 ring-current">
            <Square size={9} fill="currentColor" strokeWidth={0} />
          </span>
        </button>
      </div>
    </div>
  );
}

// After Stop: listen, then delete or send.
export function ReviewBar({ url, duration, wave, onDelete }: { url: string; duration: number; wave: number[]; onDelete: () => void }) {
  const { t, format } = useI18n();
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const raf = useRef(0);
  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      audio.current?.pause();
    },
    [],
  );
  const toggle = () => {
    if (!audio.current) {
      const a = new Audio(url);
      a.onended = () => {
        cancelAnimationFrame(raf.current);
        setPlaying(false);
        setProgress(0);
      };
      audio.current = a;
    }
    const a = audio.current;
    if (playing) {
      a.pause();
      cancelAnimationFrame(raf.current);
      setPlaying(false);
      return;
    }
    void a.play().then(
      () => {
        setPlaying(true);
        const frame = () => {
          const d = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : duration;
          setProgress(Math.min(1, a.currentTime / d));
          raf.current = requestAnimationFrame(frame);
        };
        raf.current = requestAnimationFrame(frame);
      },
      () => setPlaying(false),
    );
  };
  const shown = playing || progress > 0 ? Math.round(progress * duration) : duration;
  return (
    // As while recording: Delete close beside it, and the recording one long track to play it back from, its sound filling it.
    <div className="flex min-h-11 min-w-0 flex-1 items-center gap-1 ps-0.5 pe-1" data-voice-review>
      <button type="button" aria-label={t("thread.voice.delete")} title={t("thread.voice.delete")} onClick={onDelete} className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,transform] hover:bg-foreground/[0.07] hover:text-(--danger) active:scale-[0.92]">
        <Trash2 size={19} strokeWidth={1.8} />
      </button>
      <div className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-foreground/[0.055] ps-1 pe-3">
      <button type="button" aria-label={playing ? t("thread.voice.pauseRecording") : t("thread.voice.playRecording")} onClick={toggle} className="hit-area relative grid size-8 shrink-0 place-items-center rounded-full bg-foreground/[0.09] transition-[background-color,transform] hover:bg-foreground/[0.13] active:scale-[0.92]">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span key={playing ? "pause" : "play"} initial={{ transform: "scale(0.5)", opacity: 0 }} animate={{ transform: "scale(1)", opacity: 1 }} exit={{ transform: "scale(0.5)", opacity: 0 }} transition={spring} className="grid place-items-center">
            {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" className="ms-0.5" />}
          </motion.span>
        </AnimatePresence>
      </button>
      <div aria-hidden className="flex h-8 min-w-0 flex-1 items-center justify-between gap-[2px]">
        {wave.map((v, i) => (
          <span key={i} className={cn("w-[3px] shrink-0 rounded-full transition-colors duration-150", (i + 0.5) / wave.length <= progress ? "bg-foreground" : "bg-foreground/30")} style={{ height: `${Math.max(14, v * 100)}%` }} />
        ))}
      </div>
      <span className="w-9 shrink-0 text-end text-[13px] tabular-nums text-muted-foreground" dir="ltr">{clockOf(shown, format.number)}</span>
      </div>
    </div>
  );
}

// The send button for a recording, where the microphone was. It takes a ref, so AnimatePresence can lift it out
// of the row while it leaves. A video message names itself with `label`. With `autoFocus` it takes the focus as it
// appears, so Enter or Space sends a recording started from the keyboard.
export function SendVoiceButton({ onClick, ref, label, autoFocus }: { onClick: () => void; ref?: Ref<HTMLButtonElement>; label?: string; autoFocus?: boolean }) {
  const { t } = useI18n();
  const name = label ?? t("thread.voice.send");
  // Called back while it was still leaving (a new recording straight after one was cancelled), it's the same button
  // coming back, which autoFocus doesn't act on: it takes the focus here instead.
  const own = useRef<HTMLButtonElement | null>(null);
  const present = useIsPresent();
  useEffect(() => {
    if (autoFocus && present && own.current && document.activeElement !== own.current) own.current.focus({ preventScroll: true });
  }, [autoFocus, present]);
  const setRef = useCallback(
    (el: HTMLButtonElement | null) => {
      own.current = el;
      if (typeof ref === "function") ref(el);
      else if (ref) (ref as { current: HTMLButtonElement | null }).current = el;
    },
    [ref],
  );
  return (
    <motion.button
      ref={setRef}
      type="button"
      aria-label={name}
      title={name}
      autoFocus={autoFocus}
      onClick={onClick}
      initial={{ transform: "scale(0.6) rotate(-30deg)", opacity: 0 }}
      animate={{ transform: "scale(1) rotate(0deg)", opacity: 1 }}
      exit={{ transform: "scale(0.6) rotate(0deg)", opacity: 0, transition: fadeFast }}
      transition={spring}
      className="metal hit-area relative grid size-10 shrink-0 place-items-center rounded-full active:scale-[0.92]"
    >
      <Send size={18} strokeWidth={2} className="rtl:-scale-x-100" />
    </motion.button>
  );
}
