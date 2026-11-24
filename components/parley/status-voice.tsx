"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Mic, Pause, Play, RotateCcw, Square, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { DEFAULT_STATUS_BACKGROUND, STATUS_COLOUR_HEXES, isLightStatus, statusBackground, statusColourHex } from "@/lib/look";
import { STATUS_VOICE_BARS, STATUS_VOICE_MAX_SECONDS } from "@/lib/status";
import type { Status, StatusMeta } from "@/lib/types";
import { useApp } from "./provider";
import { spring, useIsDesktop } from "./ui";
import { ColourButtonFace, ColourPanel } from "./colour-popover";
import { StatusPicker } from "./pickers";
import { useVoiceRecorder, type VoiceNote } from "./voice-recorder";
import { uploadBlob } from "./upload";
import { AudienceChip, ModeBar, ReshareLine, ShareButton, Stage, StageButton, shareInBackground, useShareStatus } from "./status-composer";
import { WaveBars } from "./status-bits";
import { useI18n } from "./i18n";

// A voice update: up to 30 seconds of sound, recorded as a voice message is (mono Opus at 24 kbps, components/parley/
// voice-recorder.tsx), shared on a colour with its waveform. Tap the microphone to start and the square to stop; listen
// back, record again, or share. In the viewer the waveform fills as it plays (VoiceStory).

export { WaveBars } from "./status-bits";

// A take ready to share, or the update being reshared.
export interface VoiceTake {
  blob: Blob;
  duration: number;
  wave: number[];
}

export function VoiceComposer({ onClose, initialBg, take: startTake, reshare, modes }: { onClose: () => void; initialBg?: string; take?: VoiceTake; reshare?: StatusMeta["reshare"]; modes?: { onText: () => void; onPhoto: () => void; onCollage: () => void } }) {
  const { state, uid, toast } = useApp();
  const share = useShareStatus();
  const { t, errorText, format: f } = useI18n();
  const [bg, setBg] = useState(initialBg ?? DEFAULT_STATUS_BACKGROUND);
  const [colourOpen, setColourOpen] = useState(false);
  const desktop = useIsDesktop();
  const [take, setTake] = useState<(VoiceTake & { url: string }) | null>(() => (startTake ? { ...startTake, url: URL.createObjectURL(startTake.blob) } : null));
  const light = isLightStatus(bg);
  const ink = light ? "text-[#1d1b18]" : "text-white";
  const recorder = useVoiceRecorder({
    bars: STATUS_VOICE_BARS,
    onSend: (note: VoiceNote) => setTake({ blob: note.blob, duration: Math.min(STATUS_VOICE_MAX_SECONDS, note.duration), wave: note.wave, url: URL.createObjectURL(note.blob) }),
    onProblem: (p) => toast(errorText(p)),
    onLimit: () => {},
  });
  const recording = recorder.state.phase === "recording" || recorder.state.phase === "starting";
  // A take stops by itself at 30 seconds.
  useEffect(() => {
    if (recorder.state.phase === "recording" && recorder.elapsed >= STATUS_VOICE_MAX_SECONDS) recorder.stop("send");
  }, [recorder, recorder.elapsed, recorder.state.phase]);
  // The take's sound is let go once it's replaced or the composer closes.
  useEffect(() => {
    const url = take?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [take?.url]);

  // Listening back.
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !playing) return;
    let raf = 0;
    const tick = () => {
      setAt(a.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) void a.play().then(() => setPlaying(true), () => setPlaying(false));
    else a.pause();
  };

  const again = () => {
    audioRef.current?.pause();
    setPlaying(false);
    setAt(0);
    setTake(null);
  };

  const send = () => {
    if (!take) return;
    audioRef.current?.pause();
    const t0 = take;
    const background = bg;
    onClose();
    shareInBackground(
      { key: uid(), kind: "voice", preview: "", bg: background },
      async (report) => {
        const id = uid();
        // Encrypted before it goes up (lib/e2e/media.ts), as a photo update's picture is.
        const res = await uploadBlob(id, t0.blob, { onProgress: report, encrypt: true });
        if (!res.ok) return res;
        const meta: StatusMeta = { duration: t0.duration, wave: t0.wave };
        if (reshare) meta.reshare = reshare;
        const status: Status = { id: uid(), userId: state.me.id, kind: "voice", body: `/media/${id}`, bg: background, createdAt: Date.now(), viewed: true, meta };
        return { ok: true, status };
      },
      share,
    );
  };

  const elapsed = Math.min(STATUS_VOICE_MAX_SECONDS, recorder.elapsed);
  const liveWave = (() => {
    const shown = recorder.levels.slice(-STATUS_VOICE_BARS);
    return [...Array.from({ length: Math.max(0, STATUS_VOICE_BARS - shown.length) }, () => 0.06), ...shown];
  })();
  const ring = 2 * Math.PI * 46;

  return (
    <Stage label={t("status.voice.title")} background={statusBackground(bg)} onClose={onClose}>
      <div className={cn("relative z-10 flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2", ink)}>
        <StageButton label={t("status.compose.close")} onClick={onClose} light={light}>
          <X size={20} />
        </StageButton>
        <span className="flex-1" />
        {reshare && <ReshareLine name={reshare.name} light={light} />}
        <span data-colour-toggle className="contents">
          <StageButton label={t("status.compose.backgrounds")} pressed={colourOpen} onClick={() => setColourOpen((v) => !v)} light={light}>
            <ColourButtonFace colour={statusColourHex(bg)} all={STATUS_COLOUR_HEXES} light={light} />
          </StageButton>
        </span>
      </div>
      <ColourPanel open={colourOpen} onClose={() => setColourOpen(false)} title={t("media.editor.colour")} light={light}>
        <StatusPicker value={bg} onChange={setBg} light={light} />
      </ColourPanel>

      <div className={cn("relative flex min-h-0 flex-1 flex-col items-center justify-center gap-7 px-7", ink)}>
        <div className="flex h-[132px] w-full max-w-[340px] items-center justify-center">
          {take ? (
            <WaveBars wave={take.wave} progress={take.duration ? at / take.duration : 0} light={light} className="h-full w-full" />
          ) : recording ? (
            <WaveBars wave={liveWave} light={light} live className="h-full w-full" />
          ) : (
            <motion.p initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring} className="text-center text-[22px] leading-snug font-bold tracking-[-0.01em]">
              {t("status.voice.prompt")}
            </motion.p>
          )}
        </div>

        <p className="text-[15px] font-semibold tabular-nums opacity-90" dir="ltr" aria-live="polite">
          {take ? f.callDuration(Math.round(take.duration - (playing ? at : 0)) || take.duration) : `${f.callDuration(elapsed) || `${f.number(0)}:${f.number(0)}${f.number(0)}`} / ${f.callDuration(STATUS_VOICE_MAX_SECONDS)}`}
        </p>

        <div className="relative flex items-center gap-6">
          {take ? (
            <>
              <StageButton label={t("status.voice.again")} onClick={again} light={light} className="size-12">
                <RotateCcw size={20} strokeWidth={1.9} />
              </StageButton>
              <button type="button" onClick={toggle} aria-label={playing ? t("status.voice.pause") : t("status.voice.play")} className={cn("grid size-[84px] place-items-center rounded-full transition-transform active:scale-[0.96]", light ? "metal-ink" : "metal-bright")}>
                {playing ? <Pause size={30} fill="currentColor" /> : <Play size={30} fill="currentColor" className="ms-1 rtl:-scale-x-100" />}
              </button>
              <span className="size-12" aria-hidden />
            </>
          ) : (
            <button
              type="button"
              onClick={() => (recording ? recorder.stop("send") : void recorder.start("locked"))}
              aria-label={recording ? t("status.voice.stop") : t("status.voice.start")}
              className="relative grid size-[104px] place-items-center rounded-full"
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden>
                <circle cx="50" cy="50" r="46" fill="none" strokeWidth="4" className={light ? "stroke-[#1d1b18]/15" : "stroke-white/25"} />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className={light ? "stroke-[#1d1b18]" : "stroke-white"}
                  strokeDasharray={ring}
                  initial={false}
                  animate={{ strokeDashoffset: ring * (1 - (recording ? elapsed / STATUS_VOICE_MAX_SECONDS : 0)) }}
                  transition={{ duration: 0.3, ease: "linear" }}
                />
              </svg>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={recording ? "stop" : "mic"}
                  initial={{ transform: "scale(0.6)", opacity: 0 }}
                  animate={{ transform: "scale(1)", opacity: 1 }}
                  exit={{ transform: "scale(0.6)", opacity: 0 }}
                  transition={spring}
                  className={cn("grid size-[80px] place-items-center rounded-full", recording ? "bg-(--call-end) text-white" : light ? "metal-ink" : "metal-bright")}
                >
                  {recording ? <Square size={26} fill="currentColor" /> : <Mic size={32} strokeWidth={1.9} />}
                </motion.span>
              </AnimatePresence>
            </button>
          )}
        </div>
        <p className="h-5 text-center text-[13px] opacity-70">{take ? t("status.voice.ready") : recording ? t("status.voice.recording") : t("status.voice.hint", { max: STATUS_VOICE_MAX_SECONDS })}</p>
        {take && <audio ref={audioRef} src={take.url} preload="auto" onEnded={() => (setPlaying(false), setAt(0))} onPause={() => setPlaying(false)} className="hidden" />}
      </div>

      <motion.div
        animate={{ opacity: colourOpen && !desktop ? 0 : 1 }}
        transition={{ duration: 0.18 }}
        inert={(colourOpen && !desktop) || undefined}
        className={cn("relative z-10 flex flex-col gap-3 px-3 pb-[max(12px,env(safe-area-inset-bottom))]", ink)}
      >
        <div className="flex items-center gap-2">
          <AudienceChip light={light} />
          <span className="flex-1" />
          <ShareButton label={t("status.voice.share")} disabled={!take} onClick={send} light={light} />
        </div>
        {/* The other kinds of update, until something has been recorded (switching then would throw the take away). */}
        {modes && !take && !recording && <ModeBar mode="voice" light={light} onText={modes.onText} onPhoto={modes.onPhoto} onCollage={modes.onCollage} />}
      </motion.div>
    </Stage>
  );
}

// A voice update in the viewer: its waveform on its colour, filling as it plays, with the time left. It plays as soon as it
// is on screen, unless the browser wants a tap first (then a play button shows). `holding` pauses it with the story.
export function VoiceStory({ status, holding, muted, onProgress, onEnded }: { status: Status; holding: boolean; muted: boolean; onProgress: (q: number) => void; onEnded: () => void }) {
  const { t, format: f } = useI18n();
  const ref = useRef<HTMLAudioElement>(null);
  const [blocked, setBlocked] = useState(false);
  const [at, setAt] = useState(0);
  const [tapped, setTapped] = useState(false);
  const light = isLightStatus(status.bg);
  const wave = status.meta?.wave?.length ? status.meta.wave : Array.from({ length: STATUS_VOICE_BARS }, () => 0.3);
  const duration = status.meta?.duration ?? 0;
  const progress = useRef(onProgress);
  useEffect(() => {
    progress.current = onProgress;
  });

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    a.muted = muted;
    if (holding) {
      a.pause();
      return;
    }
    void a.play().then(
      () => setBlocked(false),
      () => setBlocked(true),
    );
    let raf = 0;
    const tick = () => {
      const total = a.duration > 0 && Number.isFinite(a.duration) ? a.duration : duration;
      setAt(a.currentTime);
      if (total > 0) progress.current(Math.min(1, a.currentTime / total));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [holding, muted, duration, tapped]);

  const left = Math.max(0, Math.round(duration - at));
  return (
    <div className={cn("absolute inset-0 flex flex-col items-center justify-center gap-6 px-8", light ? "text-[#1d1b18]" : "text-white")}>
      <audio ref={ref} src={status.body} preload="auto" onEnded={onEnded} data-status-audio data-duration={duration} className="hidden" />
      <span className={cn("grid size-16 place-items-center rounded-full", light ? "bg-[#1d1b18]/[0.08]" : "bg-white/15")} aria-hidden>
        <Mic size={28} strokeWidth={1.8} />
      </span>
      <WaveBars wave={wave} progress={duration ? at / duration : 0} light={light} className="h-[120px] w-full max-w-[340px]" />
      <p className="text-[15px] font-semibold tabular-nums opacity-90" dir="ltr">
        {f.callDuration(left || Math.round(duration))}
      </p>
      {blocked && (
        <button
          type="button"
          data-no-hold
          aria-label={t("status.voice.play")}
          onClick={(e) => {
            e.stopPropagation();
            setTapped((v) => !v);
          }}
          className={cn("absolute top-1/2 left-1/2 z-[8] grid size-[68px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full", light ? "metal-ink" : "metal-bright")}
        >
          <Play size={28} fill="currentColor" className="ms-1 rtl:-scale-x-100" />
        </button>
      )}
    </div>
  );
}
