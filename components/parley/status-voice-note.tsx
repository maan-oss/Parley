"use client";

// A voice note put on a text update as a sticker: up to fifteen seconds said into the microphone, recorded as a voice message is
// (voice-recorder.tsx). It sits on the card where it's put, as a white capsule with its waveform, and plays when the update
// is on screen, as music does: it goes up sealed as the update's sound (meta.music, with `voice` set), so an update has music
// or a voice note, not both.

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, Pause, Play, RotateCcw, Square } from "lucide-react";
import { cn } from "@/lib/cn";
import { useApp } from "./provider";
import { Button, spring } from "./ui";
import { PickerSheet } from "./pickers";
import { useVoiceRecorder, type VoiceNote } from "./voice-recorder";
import { useI18n } from "./i18n";

export const VOICE_NOTE_SECONDS = 15;
const BARS = 22;

export interface VoiceNotePick {
  blob: Blob;
  duration: number;
  wave: number[];
}

// The sticker: a round microphone in ink, the note's waveform, and how long it is. The bars fill as it plays.
export function VoiceNoteArt({ wave, duration, progress = 1, playing = false }: { wave: number[]; duration: number; progress?: number; playing?: boolean }) {
  const { format: f } = useI18n();
  const bars = wave.length ? wave : Array.from({ length: BARS }, (_, i) => 0.3 + 0.5 * Math.abs(Math.sin(i * 0.9)));
  return (
    <span className="flex w-[228px] items-center gap-2.5 rounded-full bg-white py-[7px] ps-[7px] pe-4 text-[#1d1b18] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.6),0_0_0_1px_rgb(0_0_0/0.04)]" data-voice-note>
      <span className={cn("metal-ink grid size-10 shrink-0 place-items-center rounded-full", playing && "voice-note-pulse")}>
        <Mic size={18} strokeWidth={2.1} />
      </span>
      <span aria-hidden className="flex h-7 min-w-0 flex-1 items-center gap-[2.5px]">
        {bars.slice(0, BARS).map((v, i, all) => (
          <span key={i} className={cn("w-[3px] shrink-0 rounded-full transition-colors duration-150", (i + 0.5) / all.length <= progress ? "bg-[#1d1b18]" : "bg-[#1d1b18]/25")} style={{ height: `${Math.max(14, Math.min(100, v * 100))}%` }} />
        ))}
      </span>
      <span className="shrink-0 text-[13px] font-semibold tabular-nums" dir="ltr">
        {f.callDuration(Math.max(1, Math.round(duration)))}
      </span>
    </span>
  );
}

// Recording the note: the microphone to start and the square to stop, then a listen back, another go, or Done.
export function VoiceNoteSheet({ open, onClose, initial, onDone }: { open: boolean; onClose: () => void; initial: VoiceNotePick | null; onDone: (pick: VoiceNotePick) => void }) {
  const { toast } = useApp();
  const { t, errorText, format: f } = useI18n();
  const [take, setTake] = useState<VoiceNotePick | null>(initial);
  const [seen, setSeen] = useState(false);
  if (open !== seen) {
    setSeen(open);
    if (open) setTake(initial);
  }
  const recorder = useVoiceRecorder({
    bars: BARS,
    onSend: (note: VoiceNote) => setTake({ blob: note.blob, duration: Math.min(VOICE_NOTE_SECONDS, note.duration), wave: note.wave }),
    onProblem: (p) => toast(errorText(p)),
    onLimit: () => {},
  });
  const recording = recorder.state.phase === "recording" || recorder.state.phase === "starting";
  // A note stops by itself at fifteen seconds; closing the sheet stops one being made, and nothing is kept.
  useEffect(() => {
    if (recorder.state.phase === "recording" && recorder.elapsed >= VOICE_NOTE_SECONDS) recorder.stop("send");
  }, [recorder, recorder.elapsed, recorder.state.phase]);
  useEffect(() => {
    if (!open && (recorder.state.phase === "recording" || recorder.state.phase === "starting")) recorder.stop("cancel");
  }, [open, recorder]);

  // Listening back.
  const blob = take?.blob;
  const url = useMemo(() => (blob ? URL.createObjectURL(blob) : null), [blob]);
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const a = audio.current;
    if (!a || !playing) return;
    let raf = 0;
    const tick = () => {
      setAt(a.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  useEffect(() => {
    if (!open) audio.current?.pause();
  }, [open]);
  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play().then(() => setPlaying(true), () => setPlaying(false));
    else a.pause();
  };
  const again = () => {
    audio.current?.pause();
    setPlaying(false);
    setAt(0);
    setTake(null);
  };

  const elapsed = Math.min(VOICE_NOTE_SECONDS, recorder.elapsed);
  const live = (() => {
    const shown = recorder.levels.slice(-BARS);
    return [...Array.from({ length: Math.max(0, BARS - shown.length) }, () => 0.08), ...shown];
  })();
  const ring = 2 * Math.PI * 46;
  return (
    <PickerSheet
      open={open}
      onClose={onClose}
      layer="z-[80]"
      title={t("status.compose.mode.voice")}
      footer={
        <Button className="w-full" disabled={!take || recording} onClick={() => take && onDone(take)}>
          {t("common.done")}
        </Button>
      }
    >
      <div className="flex flex-col items-center gap-5 pt-2 pb-1">
        <div className="flex h-12 w-full items-center justify-center">
          {take ? (
            <VoiceNoteArt wave={take.wave} duration={take.duration} progress={take.duration ? at / take.duration : 0} playing={playing} />
          ) : (
            <span aria-hidden className="flex h-10 items-center gap-[2.5px]">
              {live.map((v, i) => (
                <span key={i} className={cn("w-[3px] rounded-full transition-[height] duration-100", recording ? "bg-foreground" : "bg-foreground/25")} style={{ height: `${Math.max(12, Math.min(100, v * 100))}%` }} />
              ))}
            </span>
          )}
        </div>
        <p className="text-[14px] font-semibold text-muted-foreground tabular-nums" dir="ltr" aria-live="polite">
          {take ? f.callDuration(Math.max(1, Math.round(take.duration))) : `${f.callDuration(elapsed) || `${f.number(0)}:${f.number(0)}${f.number(0)}`} / ${f.callDuration(VOICE_NOTE_SECONDS)}`}
        </p>
        <div className="flex items-center gap-6">
          {take ? (
            <>
              <button type="button" onClick={again} aria-label={t("status.voice.again")} title={t("status.voice.again")} className="glass grid size-12 place-items-center rounded-full transition-transform active:scale-[0.94]">
                <RotateCcw size={19} strokeWidth={1.9} />
              </button>
              <button type="button" onClick={toggle} aria-label={playing ? t("status.voice.pause") : t("status.voice.play")} className="metal-ink grid size-[72px] place-items-center rounded-full transition-transform active:scale-[0.96]">
                {playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" className="ms-1 rtl:-scale-x-100" />}
              </button>
              <span className="size-12" aria-hidden />
            </>
          ) : (
            <button type="button" onClick={() => (recording ? recorder.stop("send") : void recorder.start("locked"))} aria-label={recording ? t("status.voice.stop") : t("status.voice.start")} className="relative grid size-[92px] place-items-center rounded-full">
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden>
                <circle cx="50" cy="50" r="46" fill="none" strokeWidth="4" className="stroke-foreground/12" />
                <motion.circle cx="50" cy="50" r="46" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-foreground" strokeDasharray={ring} initial={false} animate={{ strokeDashoffset: ring * (1 - (recording ? elapsed / VOICE_NOTE_SECONDS : 0)) }} transition={{ duration: 0.3, ease: "linear" }} />
              </svg>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={recording ? "stop" : "mic"}
                  initial={{ transform: "scale(0.6)", opacity: 0 }}
                  animate={{ transform: "scale(1)", opacity: 1 }}
                  exit={{ transform: "scale(0.6)", opacity: 0 }}
                  transition={spring}
                  className={cn("grid size-[70px] place-items-center rounded-full", recording ? "bg-(--call-end) text-white" : "metal-ink")}
                >
                  {recording ? <Square size={22} fill="currentColor" /> : <Mic size={28} strokeWidth={1.9} />}
                </motion.span>
              </AnimatePresence>
            </button>
          )}
        </div>
        <p className="h-5 text-center text-[13px] text-muted-foreground">{take ? t("status.voice.ready") : recording ? t("status.voice.recording") : t("status.voice.hint", { max: VOICE_NOTE_SECONDS })}</p>
        {url && <audio ref={audio} src={url} preload="auto" onEnded={() => (setPlaying(false), setAt(0))} onPause={() => setPlaying(false)} className="hidden" />}
      </div>
    </PickerSheet>
  );
}
