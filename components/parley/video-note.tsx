"use client";

import { AnimatePresence, useMotionValue, useTransform } from "motion/react";
import * as motion from "motion/react-m";
import { stopVoice } from "./voice-play";
import { useEffect, useEffectEvent, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Download, Pause, Play, VolumeX } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Message } from "@/lib/types";
import { useMediaGate, useMediaSize } from "./media-gate";
import { mediaIdsOf } from "@/lib/media-cache";
import { BlurThumb, DownloadPill } from "./media-preview";
import { useI18n } from "./i18n";
import { fadeFast, spring, useIsDesktop, useReduceMotion } from "./ui";

// A video message in the chat, as WhatsApp shows one: a round clip with no bubble around it. On screen it plays on a
// loop without sound. A tap makes it a little larger and plays it from the start with sound, with a ring around it that
// fills as it plays; another tap pauses it. A tap anywhere else, or on another video message, stops it and it goes back
// to its silent loop. With reduced motion it doesn't loop: it shows its still until tapped.

// One video message plays with sound at a time: starting one stops the one before.
let playing: { id: string; stop: () => void } | null = null;
function claim(id: string, stop: () => void) {
  if (playing && playing.id !== id) playing.stop();
  playing = { id, stop };
}
function letGo(id: string) {
  if (playing?.id === id) playing = null;
}

// The window's width, for sizes a phone has to fit. A phone's width until mounted.
function useWidth(): number {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("resize", cb);
      return () => window.removeEventListener("resize", cb);
    },
    () => window.innerWidth,
    () => 390,
  );
}

function clock(sec: number, number: (n: number) => string) {
  const s = Math.max(0, Math.round(sec));
  return `${number(Math.floor(s / 60))}:${number(Math.floor((s % 60) / 10))}${number(s % 10)}`;
}

type Mode = "loop" | "playing" | "paused";

// The speeds a note plays at, cycled by the button over it (as a voice message's are).
const SPEEDS = [1, 1.5, 2];

// A note that grows to play shouldn't grow under the composer: the chat scrolls just enough to show all of it.
function keepInView(el: HTMLElement, height: number) {
  let scroller = el.parentElement;
  while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
  if (!scroller) return;
  // The composer floats over the foot of the chat; thread.tsx gives its height as --dock-h.
  const dock = parseFloat(getComputedStyle(scroller).getPropertyValue("--dock-h")) || 0;
  const over = el.getBoundingClientRect().top + height - (scroller.getBoundingClientRect().bottom - dock - 12);
  if (over > 0.5) scroller.scrollTop += over;
}

export function VideoNoteBubble({ m, mine, header, stamp, veil }: { m: Message; mine: boolean; header: ReactNode; stamp: ReactNode; veil: ReactNode }) {
  const { t, format } = useI18n();
  const desktop = useIsDesktop();
  const width = useWidth();
  const still = useReduceMotion();
  const gate = useMediaGate(m, mine, "videos");
  const bytes = useMediaSize(gate.show ? [] : mediaIdsOf({ meta: { src: m.meta.src } }));
  const id = useId();
  const videoRef = useRef<HTMLVideoElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("loop");
  const [rate, setRate] = useState(1);
  const [inView, setInView] = useState(false);
  const [at, setAt] = useState(0);
  // The length the note was sent with. A copy whose details are still being opened (lib/e2e/flow.ts) has none yet, so it
  // follows the message rather than being kept from the first render; the file's own length stands in for older copies.
  const [measured, setMeasured] = useState(0);
  const length = m.meta.duration || measured;
  const share = useMotionValue(0);
  const offset = useTransform(share, (v) => 100 - v * 100);
  const pressedAt = useRef(0);
  // A finger on the ring takes it to a moment, going round with it; the click that ends it is not a tap.
  const turning = useRef<{ id: number; last: number } | null>(null);
  const turned = useRef(false);
  // While it grows to play, the chat follows it so it never grows under the composer.
  const growing = useRef(false);
  const big = mode !== "loop";
  // About 240px on a phone (never more than the screen allows), a little larger on a computer; larger again while it plays.
  const smallSize = desktop ? 256 : Math.min(240, Math.round(width * 0.62));
  const bigSize = desktop ? 320 : Math.min(296, Math.round(width * 0.76));
  const size = big ? bigSize : smallSize;
  // The ring is as thick as the rim (3px), in the 100-unit box the circle is drawn in.
  const ring = (3.2 / size) * 100;
  const src = m.meta.src;

  // Whether it is on screen, so only the ones in view loop (and one scrolled away stops playing).
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Back to the silent loop, from the start.
  const stopRef = useRef(() => {});
  useEffect(() => {
    stopRef.current = () => {
      const v = videoRef.current;
      letGo(id);
      share.set(0);
      setAt(0);
      setMode("loop");
      setRate(1);
      if (!v) return;
      v.pause();
      v.muted = true;
      v.loop = true;
      v.playbackRate = 1;
      try {
        v.currentTime = 0;
      } catch {
        // Not loaded yet: it starts at the start anyway.
      }
    };
  });

  // The silent loop: playing while it is in view, paused when it isn't. Never under reduced motion.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || mode !== "loop" || !gate.show) return;
    v.muted = true;
    v.loop = true;
    if (inView && !still) void v.play().catch(() => {});
    else v.pause();
  }, [inView, mode, still, gate.show, src]);

  // Playing with sound stops when it leaves the screen, as it does when another note starts.
  useEffect(() => {
    if (!inView && mode !== "loop") stopRef.current();
  }, [inView, mode]);

  // A tap anywhere else stops it.
  useEffect(() => {
    if (mode === "loop") return;
    const away = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) stopRef.current();
    };
    document.addEventListener("click", away, true);
    return () => document.removeEventListener("click", away, true);
  }, [mode]);

  // The ring and the time follow the clip while it plays.
  useEffect(() => {
    if (mode !== "playing") return;
    let raf = 0;
    const tick = () => {
      const v = videoRef.current;
      if (v) {
        const d = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : length || 1;
        share.set(Math.min(1, v.currentTime / d));
        setAt(Math.floor(v.currentTime));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode, length, share]);

  useEffect(() => () => letGo(id), [id]);

  const toggle = () => {
    const v = videoRef.current;
    if (!v || !src) return;
    if (mode === "playing") {
      v.pause();
      setMode("paused");
      return;
    }
    if (mode === "paused") {
      void v.play().catch(() => {});
      setMode("playing");
      return;
    }
    // From the start, with sound. Asked inside the tap, so the browser lets the sound play.
    claim(id, () => stopRef.current());
    stopVoice();
    v.pause();
    v.loop = false;
    v.muted = false;
    try {
      v.currentTime = 0;
    } catch {
      // Not loaded yet: it starts at the start anyway.
    }
    share.set(0);
    setAt(0);
    v.playbackRate = rate;
    setMode("playing");
    growing.current = true;
    void v.play().catch(() => {
      // Refused (no sound allowed yet, or the file isn't there): back to how it was.
      stopRef.current();
    });
  };

  const go = (f: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = f * (Number.isFinite(v.duration) && v.duration > 0 ? v.duration : length || 1);
    share.set(f);
    setAt(Math.floor(v.currentTime));
  };
  const turnOf = (e: { clientX: number; clientY: number }) => {
    const r = boxRef.current!.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    const a = Math.atan2(x, -y) / (2 * Math.PI);
    return { f: a < 0 ? a + 1 : a, far: Math.hypot(x, y) / (r.width / 2) };
  };
  // An answer to a moment of it, pressed (messages.tsx playMoment): it plays from there.
  const fromMoment = useEffectEvent((at: number) => {
    if (mode === "loop") toggle();
    if (videoRef.current) videoRef.current.currentTime = at;
  });
  useEffect(() => {
    const el = boxRef.current?.parentElement;
    const hear = (e: Event) => fromMoment((e as CustomEvent<number>).detail);
    el?.addEventListener("parley:moment", hear);
    return () => el?.removeEventListener("parley:moment", hear);
  }, []);

  // The speed: 1×, 1.5× or 2×, from the button over the note. Shown while it plays or is paused, not while it loops.
  const cycleRate = () => {
    const next = SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length];
    setRate(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
  };

  const name = mine ? t("thread.videoNote.yours") : t("thread.videoNote.theirs");
  const lengthText = clock(length, format.number);
  const label = mode === "playing" ? t("thread.videoNote.pause") : t("thread.videoNote.play");

  return (
    <div className={cn("flex flex-col", mine ? "items-end" : "items-start")} data-video-note={m.id} data-note-mode={mode}>
      {header && <div className="mb-1 max-w-[260px] px-1">{header}</div>}
      <motion.div
        ref={boxRef}
        className="relative max-w-full"
        initial={false}
        animate={{ width: size, height: size }}
        transition={still ? { duration: 0 } : spring}
        // Each step of the growth scrolls the chat by what it added below, so a note at the foot of the chat grows upwards.
        onUpdate={() => {
          if (growing.current && boxRef.current) keepInView(boxRef.current, boxRef.current.offsetHeight);
        }}
        onAnimationComplete={() => {
          if (growing.current && boxRef.current) keepInView(boxRef.current, boxRef.current.offsetHeight);
          growing.current = false;
        }}
      >
        {!gate.show ? (
          <button
            type="button"
            onClick={gate.load}
            aria-label={t("thread.videoNote.load")}
            data-media-placeholder
            data-media-size={bytes ?? undefined}
            className="group/load absolute inset-0 grid place-items-center overflow-hidden rounded-full bg-(--bubble-in) text-foreground shadow-[inset_0_0_0_1px_rgb(31_29_26/0.06),0_10px_30px_-18px_rgb(31_29_26/0.45)]"
          >
            {m.meta.thumb ? (
              <>
                <BlurThumb src={m.meta.thumb} round />
                <span aria-hidden className="absolute inset-0 rounded-full bg-black/[0.08]" />
                {gate.ready && <DownloadPill text={bytes ? format.bytes(bytes) : m.meta.duration ? lengthText : t("thread.preview.videoNote")} className="relative" />}
              </>
            ) : (
              <>
                <span aria-hidden className="absolute inset-0" style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent 0 11px, color-mix(in oklab, var(--foreground) 5%, transparent) 11px 22px)" }} />
                {gate.ready && (
                  <span className="relative flex flex-col items-center gap-2 px-6 text-center">
                    <span className="metal grid size-12 place-items-center rounded-full transition-transform duration-200 group-hover/load:scale-105 group-active/load:scale-95">
                      <Download size={20} strokeWidth={1.9} />
                    </span>
                    <span className="text-[13.5px] font-semibold">{m.meta.duration ? t("thread.videoNote.length", { length: lengthText }) : t("thread.preview.videoNote")}</span>
                    <span className="text-[11.5px] text-muted-foreground">{bytes ? t("media.tapToLoadSize", { size: format.bytes(bytes) }) : t("media.tapToLoad")}</span>
                  </span>
                )}
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            aria-label={label}
            aria-describedby={`${id}-about`}
            onPointerDown={(e) => {
              pressedAt.current = e.pointerType === "mouse" ? 0 : performance.now();
              turned.current = false;
              if (mode === "loop" || e.button !== 0) return;
              const { f, far } = turnOf(e);
              if (far < 0.78) return;
              e.stopPropagation();
              e.currentTarget.setPointerCapture?.(e.pointerId);
              turning.current = { id: e.pointerId, last: f };
              turned.current = true;
              go(f);
            }}
            onPointerMove={(e) => {
              const g = turning.current;
              if (!g || g.id !== e.pointerId) return;
              e.stopPropagation();
              const { f } = turnOf(e);
              // Not over the top: past the end it stays at the end.
              g.last = g.last > 0.8 && f < 0.3 ? 0.995 : g.last < 0.2 && f > 0.7 ? 0 : f;
              go(g.last);
            }}
            onPointerUp={() => (turning.current = null)}
            onPointerCancel={() => (turning.current = null)}
            style={mode === "loop" ? undefined : { touchAction: "none" }}
            onClick={(e) => {
              // A long press opens the message's menu; the click that ends it isn't a tap on the clip.
              if (turned.current) return void (turned.current = false);
              if (pressedAt.current && performance.now() - pressedAt.current > 420) return;
              e.stopPropagation();
              toggle();
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape" && mode !== "loop") {
                e.preventDefault();
                e.stopPropagation();
                stopRef.current();
              }
            }}
            data-note-play
            className={cn(
              "group/note absolute inset-0 rounded-full p-[3px] transition-shadow duration-300",
              mine ? "bg-(--bubble-out)" : "bg-(--bubble-in)",
              // A soft lift, wider while it plays. The outer hairline keeps a white rim crisp on the light chat.
              big ? "shadow-[0_0_0_1px_rgb(31_29_26/0.06),0_16px_40px_-18px_rgb(31_29_26/0.42)]" : "shadow-[0_0_0_1px_rgb(31_29_26/0.06),0_6px_18px_-10px_rgb(31_29_26/0.32)]",
            )}
          >
            <span className="relative block size-full overflow-hidden rounded-full bg-[#151412]">
              <video
                ref={videoRef}
                src={src}
                poster={m.meta.poster}
                muted
                loop
                playsInline
                preload="metadata"
                aria-hidden
                onLoadedMetadata={(e) => {
                  const d = e.currentTarget.duration;
                  if (Number.isFinite(d) && d > 0) setMeasured(d);
                }}
                onEnded={() => stopRef.current()}
                className="absolute inset-0 size-full object-cover"
              />
              {veil}
              {/* Paused, or a still under reduced motion: the play mark in the middle. */}
              <AnimatePresence initial={false}>
                {(mode === "paused" || (mode === "loop" && still)) && (
                  <motion.span
                    key="mark"
                    aria-hidden
                    initial={{ opacity: 0, transform: "scale(0.7)" }}
                    animate={{ opacity: 1, transform: "scale(1)" }}
                    exit={{ opacity: 0, transform: "scale(0.7)", transition: fadeFast }}
                    transition={spring}
                    className="absolute inset-0 grid place-items-center"
                  >
                    <span className="grid size-[52px] place-items-center rounded-full glass-clear text-white shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)] ring-1 ring-white/25">
                      <Play size={22} fill="currentColor" className="ms-0.5" />
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
              {/* Along the bottom, inside the circle: its length (or how far in it is while it plays, with a crossed speaker
                  while it loops without sound) at the start, the time and ticks at the end. */}
              <span className="pointer-events-none absolute inset-x-[17%] bottom-[12%] flex items-center justify-between gap-1.5">
                <span aria-hidden dir="ltr" data-note-length className="flex h-6 items-center gap-1 rounded-full glass-clear px-2 text-[11px] font-medium text-white tabular-nums">
                  {mode === "loop" ? <VolumeX size={12} strokeWidth={2.2} /> : mode === "paused" ? <Pause size={11} fill="currentColor" strokeWidth={0} /> : null}
                  {mode === "loop" ? lengthText : clock(at, format.number)}
                </span>
                {stamp}
              </span>
            </span>
            {/* The ring: over the rim, filling as it plays. Drawn in the circle's own units, so it stays on the rim as it grows. */}
            <svg viewBox="0 0 100 100" aria-hidden className={cn("pointer-events-none absolute inset-0 size-full -rotate-90 transition-opacity duration-200", big ? "opacity-100" : "opacity-0")}>
              <motion.circle
                cx="50"
                cy="50"
                r={50 - ring / 2}
                fill="none"
                stroke={mine ? "var(--bubble-out-text)" : "var(--foreground)"}
                strokeWidth={ring}
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100 100"
                style={{ strokeDashoffset: offset }}
              />
            </svg>
          </button>
        )}
        <span id={`${id}-about`} className="sr-only">
          {`${name}, ${lengthText}`}
          {mode === "loop" && gate.show && !still ? `. ${t("thread.videoNote.muted")}` : ""}
        </span>
        {!gate.show && <span className="pointer-events-none absolute bottom-[9%] left-1/2 -translate-x-1/2">{stamp}</span>}
        {/* The speed sits over the note, beside it rather than inside its button (so nothing is nested). */}
        <AnimatePresence initial={false}>
          {gate.show && mode !== "loop" && (
            <motion.div
              key="speed"
              className="pointer-events-none absolute inset-x-0 top-[6%] z-[1] flex justify-center"
              initial={{ opacity: 0, transform: "translateY(-4px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
              exit={{ opacity: 0, transform: "translateY(-4px)", transition: fadeFast }}
              transition={spring}
            >
              <button
                type="button"
                onClick={cycleRate}
                aria-label={t("thread.voice.speed", { speed: `${format.number(rate)}×` })}
                data-note-speed
                className="pointer-events-auto grid h-6 min-w-[42px] place-items-center rounded-full glass-clear px-2 text-[12px] leading-none font-semibold text-white tabular-nums shadow-[0_6px_16px_-8px_rgb(0_0_0/0.6)] transition-colors duration-150 hover:bg-black/60 active:scale-[0.96]"
              >
                <bdi dir="ltr">{format.number(rate)}×</bdi>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
