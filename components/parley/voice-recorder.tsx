"use client";
import { putKeysAway } from "@/lib/keyboard-viewport";

import { blockedBy, ensureDevice } from "./permission-store";
import { type MotionValue, useIsPresent, useTransform } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import { ChevronLeft, Trash2 } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { failure, type Failure } from "@/lib/i18n/errors";
import { fadeFast, spring } from "./ui";
import { useI18n } from "./i18n";
import { startTranscript, type Transcript } from "./transcript";
import { RecordRings, TrimWave, useTakePlayer } from "./record-side";
import { dropTake, keepTake, keptTake } from "@/lib/takes";
import type { Id } from "@/lib/types";

// Recording a voice message, as in WhatsApp. On a phone: hold the microphone to record and let go to send; slide
// towards the start of the line to cancel, or up to lock, which frees the finger and leaves Delete, Stop and Send.
// With a mouse or the keyboard: one click starts a locked recording, one click on Send ends and sends it. Stop
// (on a locked recording) pauses it: heard, cut at either end, gone on with, deleted or sent (record-side.tsx). A recording
// stops by itself just under the 100 MB a file may be. One left unsent waits in its chat, on this device (lib/takes.ts).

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

type Piece = { blob: Blob; duration: number; levels: number[]; transcript?: string };

type RecorderPhase =
  | { phase: "idle" }
  | { phase: "starting"; mode: "hold" | "locked" }
  | { phase: "recording"; mode: "hold" | "locked"; startedAt: number }
  | { phase: "review"; blob: Blob; url: string; duration: number; levels: number[]; wave: number[]; transcript?: string };

export interface VoiceNote {
  blob: Blob;
  duration: number;
  wave: number[];
  // The words said in it, when the browser could write them down (transcript.ts).
  transcript?: string;
  // Opens once for each person, then goes.
  once?: boolean;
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
  chatId,
}: {
  onSend: (note: VoiceNote) => void;
  onProblem: (problem: Failure) => void;
  onLimit: () => void;
  // The language to write the words down in, or null to make no text.
  transcribe?: string | null;
  // How many bars the finished recording's waveform has (a voice status shows more than a voice message).
  bars?: number;
  // The chat it is for: what is left unsent waits there. A status has none.
  chatId?: Id;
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
    // What was recorded before a pause, which this goes on from.
    before: Piece | null;
  } | null>(null);
  const level = useRef(0);
  const live = useRef(state);
  useEffect(() => {
    live.current = state;
  }, [state]);
  const callbacks = useRef({ onSend, onProblem, onLimit, transcribe });
  useEffect(() => {
    callbacks.current = { onSend, onProblem, onLimit, transcribe };
  });

  const gone = useRef(false);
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
    () => {
      // Come back to a page kept as it was: what waited here has its sound again.
      if (gone.current) {
        const s = live.current;
        if (s.phase === "review") queueMicrotask(() => setState((now) => (now.phase === "review" ? { ...now, url: URL.createObjectURL(now.blob) } : now)));
      }
      gone.current = false;
      return () => {
      gone.current = true;
      const r = rec.current;
      // Left while it recorded: what there is so far waits in the chat (onstop keeps it).
      if (r?.recorder && r.recorder.state !== "inactive") {
        if (r.then !== "cancel") r.then = "review";
        r.recorder.stop();
        return;
      }
      r?.transcript?.cancel();
      teardown();
      };
    },
    [teardown],
  );

  // One left here before, paused.
  useEffect(() => {
    if (!chatId) return;
    let here = true;
    void (async () => {
      let k = await keptTake(chatId);
      if (k?.tail) {
        // Cut short by a closed tab: whatever of it was written is one recording again.
        const { joinSound } = await import("@/lib/media/cut-sound");
        const one = await joinSound([k.blob, k.tail].filter((b) => b.size).map((blob) => ({ blob }))).catch(() => null);
        k = one ? { blob: one.blob, duration: one.seconds, levels: k.levels, transcript: k.transcript } : k.blob.size ? { ...k, tail: undefined } : null;
        if (k) void keepTake(chatId, k);
        else void dropTake(chatId);
      }
      if (here && k && live.current.phase === "idle" && !rec.current) setState({ phase: "review", blob: k.blob, url: URL.createObjectURL(k.blob), duration: k.duration, levels: k.levels, wave: toWave(k.levels, 56), transcript: k.transcript });
    })();
    return () => {
      here = false;
    };
  }, [chatId]);

  // Another app in front, or the tab hidden on a phone, can have the browser stop the microphone: paused, nothing is lost.
  useEffect(() => {
    const hide = () => {
      const r = rec.current;
      if (document.visibilityState === "hidden" && r?.recorder?.state === "recording" && window.matchMedia("(pointer: coarse)").matches) {
        r.then = "review";
        r.recorder.stop();
      }
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, []);

  const showPiece = useCallback((p: Piece) => {
    setState({ phase: "review", blob: p.blob, url: URL.createObjectURL(p.blob), duration: p.duration, levels: p.levels, wave: toWave(p.levels, 56), transcript: p.transcript });
  }, []);

  // What is between the two ends of it: cut there, with its levels. The words may tell of what was cut away, so they go.
  const cutPiece = useCallback(async (p: Piece, [from, to]: [number, number]): Promise<Piece> => {
    if (from <= 0.001 && to >= 0.999) return p;
    const { joinSound } = await import("@/lib/media/cut-sound");
    const cut = await joinSound([{ blob: p.blob, from: from * p.duration, to: to * p.duration }]).catch(() => null);
    if (!cut) return p;
    const n = p.levels.length;
    return { blob: cut.blob, duration: cut.seconds, levels: p.levels.slice(Math.floor(from * n), Math.ceil(to * n)) };
  }, []);

  const give = useCallback(
    async (p: Piece, cut: [number, number], once: boolean) => {
      const piece = await cutPiece(p, cut);
      if (chatId) void dropTake(chatId);
      callbacks.current.onSend({ blob: piece.blob, duration: Math.max(1, Math.round(piece.duration)), wave: toWave(piece.levels, barsRef.current), transcript: piece.transcript, ...(once ? { once } : {}) });
    },
    [chatId, cutPiece],
  );

  const start = useCallback(
    async (mode: "hold" | "locked", before: Piece | null = null) => {
      if (live.current.phase !== "idle" && !before) return;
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
      const r = { recorder: null, stream: null, ctx, raf: 0, timer: 0, chunks: [] as Blob[], bytes: 0, levels: [] as number[], startedAt: 0, then: "send" as const, transcript: null as Transcript | null, released: false, before };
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
      setElapsed(before ? Math.floor(before.duration) : 0);
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: { ideal: 1 } } });
      } catch (err) {
        teardown();
        if (before) showPiece(before);
        else setState({ phase: "idle" });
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
      let kept = 0;
      recorder.ondataavailable = (e) => {
        if (!e.data.size) return;
        current.chunks.push(e.data);
        current.bytes += e.data.size;
        // Written down every couple of seconds as it goes, so a closed tab or a flat battery loses no more than that.
        if (chatId && Date.now() - kept > (current.bytes > 1e6 ? 8000 : 1500)) {
          kept = Date.now();
          const secs = (before?.duration ?? 0) + (kept - current.startedAt) / 1000;
          void keepTake(chatId, { blob: before?.blob ?? new Blob([]), tail: new Blob(current.chunks, { type: recorder.mimeType || "audio/webm" }), duration: secs, levels: [...(before?.levels ?? []), ...current.levels], transcript: before?.transcript });
        }
        if (current.bytes >= VOICE_MAX_BYTES && recorder.state === "recording") {
          current.then = "review";
          recorder.stop();
          callbacks.current.onLimit();
        }
      };
      recorder.onstop = () => {
        const seconds = Math.max(0.2, (Date.now() - current.startedAt) / 1000);
        const blob = new Blob(current.chunks, { type: recorder.mimeType || "audio/webm" });
        const { then, transcript, before: earlier } = current;
        current.transcript = null;
        teardown();
        if (then === "cancel" || current.chunks.length === 0) {
          transcript?.cancel();
          if (chatId) void dropTake(chatId);
          setState({ phase: "idle" });
          return;
        }
        // The last words come a moment after the recording stops, so the note waits for them (at most a second and a half).
        const words = transcript ? transcript.finish() : Promise.resolve("");
        if (then === "send") {
          setState({ phase: "idle" });
          if (chatId) void dropTake(chatId);
        }
        void (async () => {
          const said = [earlier?.transcript, await words].filter(Boolean).join(" ");
          let piece: Piece = { blob, duration: seconds, levels: current.levels, transcript: said || undefined };
          if (earlier) {
            // One recording out of the two. Should this browser not manage it, what was there before is not lost.
            const { joinSound } = await import("@/lib/media/cut-sound");
            const one = await joinSound([{ blob: earlier.blob }, { blob }]).catch(() => null);
            piece = one ? { blob: one.blob, duration: one.seconds, levels: [...earlier.levels, ...current.levels], transcript: said || undefined } : earlier;
          }
          if (then === "send") return give(piece, [0, 1], false);
          if (chatId) void keepTake(chatId, piece);
          // A page left can be kept as it was, and come back to: it is there, paused.
          showPiece(piece);
        })();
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
              const loud = Math.min(1, Math.pow(Math.sqrt(sum / data.length) * 4, 0.7));
              current.levels.push(loud);
              level.current = loud;
              setLevels((l) => (l.length > 120 ? [...l.slice(-80), loud] : [...l, loud]));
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
      current.timer = window.setInterval(() => setElapsed(Math.floor((before?.duration ?? 0) + (Date.now() - current.startedAt) / 1000)), 250);
      setState({ phase: "recording", mode, startedAt: current.startedAt });
    },
    [teardown, chatId, give, showPiece],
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

  const sendReview = useCallback(
    (cut: [number, number] = [0, 1], once = false) => {
      const s = live.current;
      if (s.phase !== "review") return;
      // The composer makes its own preview of the note, so the review's copy is no longer needed.
      URL.revokeObjectURL(s.url);
      setState({ phase: "idle" });
      void give(s, cut, once);
    },
    [give],
  );

  // On from where it was paused, less what was cut away.
  const more = useCallback(
    async (cut: [number, number] = [0, 1]) => {
      const s = live.current;
      if (s.phase !== "review") return;
      const piece = await cutPiece(s, cut);
      URL.revokeObjectURL(s.url);
      await start("locked", piece);
      // Not allowed the microphone after all: it is there as it was.
      if (!rec.current && live.current.phase === "review") showPiece(piece);
    },
    [cutPiece, start, showPiece],
  );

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
    if (chatId) void dropTake(chatId);
    setState({ phase: "idle" });
  }, [chatId]);

  return { state, levels, level, elapsed, start, stop, lock, sendReview, discardReview, more };
}

function clockOf(sec: number, number: (n: number) => string) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${number(m)}:${number(Math.floor(s / 10))}${number(s % 10)}`;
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
    <div className="voice-in flex min-h-10 min-w-0 flex-1 items-center gap-3 ps-3 pe-1" role="status" aria-live="polite">
      <RedDot />
      {starting ? <span className="shrink-0 text-[16px] tabular-nums" dir="ltr">{clockOf(0, format.number)}</span> : <RecordTime elapsed={elapsed} />}
      <motion.span style={{ opacity: fade, x: shift }} className="flex min-w-0 flex-1 items-center justify-center gap-1 text-[14px] text-muted-foreground">
        <ChevronLeft size={16} className="shrink-0 animate-pulse rtl:-scale-x-100" />
        <span className="truncate">{t("thread.voice.slideCancel")}</span>
      </motion.span>
    </div>
  );
}

// The time so far, to the hundredth: it is what shows that it is recording. From whole seconds, which is all the recorder tells.
export function RecordTime({ elapsed }: { elapsed: number }) {
  const { t, format } = useI18n();
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useRef({ elapsed, at: 0 });
  useEffect(() => {
    seen.current = { elapsed, at: performance.now() };
  }, [elapsed]);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const part = Math.min(99, Math.floor((performance.now() - seen.current.at) / 10));
      if (ref.current) ref.current.textContent = `,${format.number(Math.floor(part / 10))}${format.number(part % 10)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [format]);
  return (
    <span className="shrink-0 text-[16px] tabular-nums" dir="ltr" role="timer" aria-label={t("thread.voice.recording")}>
      {clockOf(elapsed, format.number)}
      <span ref={ref} aria-hidden />
    </span>
  );
}

// A locked recording (or one started with a click): the time, and Cancel in the middle. Pause stands over Send (record-side.tsx
// RecordSide), and Send where the microphone was, both outside this bar.
export function LockedBar({ elapsed, onDelete }: { elapsed: number; onDelete: () => void }) {
  const { t } = useI18n();
  return (
    <div className="voice-in relative flex min-h-10 min-w-0 flex-1 items-center gap-2 ps-3">
      <RedDot />
      <RecordTime elapsed={elapsed} />
      <CancelTake onClick={onDelete} />
      <span className="sr-only" role="status">{t("thread.voice.locked")}</span>
    </div>
  );
}

export function CancelTake({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  return (
    <span className="pointer-events-none absolute inset-0 grid place-items-center">
      <motion.button type="button" aria-label={t("thread.voice.cancel")} onClick={onClick} initial={{ opacity: 0, transform: "translateY(18px) scale(0.4)" }} animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.2 }} className="pointer-events-auto rounded-full px-4 py-1.5 text-[17px] font-medium active:opacity-60">
        {t("common.cancel")}
      </motion.button>
    </span>
  );
}

// Paused: heard, cut at either end, deleted or sent.
export function ReviewBar({ url, duration, wave, onDelete, cut, onCut }: { url: string; duration: number; wave: number[]; onDelete: () => void; cut: [number, number]; onCut: (cut: [number, number]) => void }) {
  const { t } = useI18n();
  const audio = useRef<{ url: string; el: HTMLAudioElement } | null>(null);
  const media = useCallback(() => {
    if (audio.current?.url !== url) {
      audio.current?.el.pause();
      audio.current = { url, el: new Audio(url) };
    }
    return audio.current!.el;
  }, [url]);
  useEffect(() => () => audio.current?.el.pause(), []);
  const play = useTakePlayer(media, duration, cut);
  const outside = (i: number) => (i + 0.5) / wave.length < cut[0] || (i + 0.5) / wave.length > cut[1];
  return (
    <div className="voice-in flex min-h-10 min-w-0 flex-1 items-center gap-1 ps-0.5" data-voice-review>
      <button type="button" aria-label={t("thread.voice.delete")} title={t("thread.voice.delete")} onClick={onDelete} className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,transform] hover:bg-foreground/[0.07] hover:text-(--danger) active:scale-[0.92]">
        <Trash2 size={19} strokeWidth={1.8} />
      </button>
      <TrimWave seconds={duration} cut={cut} onCut={duration > 1.3 ? onCut : undefined} playing={play.playing} at={play.at} onPlay={play.toggle} onSeek={play.seek}>
        <div aria-hidden className="flex h-full items-center justify-between gap-[2px]">
          {wave.map((v, i) => (
            <span key={i} className={cn("w-[2px] shrink-0 rounded-full transition-colors duration-150", outside(i) ? "bg-foreground/30" : (i + 0.5) / wave.length <= play.at ? "bg-(--metal-text)" : "bg-(--metal-text)/50")} style={{ height: Math.max(2, v * 18) }} />
          ))}
        </div>
      </TrimWave>
    </div>
  );
}

// The send button for a recording, where the microphone was. It takes a ref, so AnimatePresence can lift it out
// of the row while it leaves. A video message names itself with `label`. With `autoFocus` it takes the focus as it
// appears, so Enter or Space sends a recording started from the keyboard.
// `rings`: it is still recording; they swell about it with the voice.
export function SendVoiceButton({ onClick, ref, label, autoFocus, rings }: { onClick: () => void; ref?: Ref<HTMLButtonElement>; label?: string; autoFocus?: boolean; rings?: () => number }) {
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
      {rings && (
        <span className="absolute inset-0 -z-10 scale-[0.72]">
          <RecordRings level={rings} />
        </span>
      )}
      <Send size={18} strokeWidth={2} className="rtl:-scale-x-100" />
    </motion.button>
  );
}
