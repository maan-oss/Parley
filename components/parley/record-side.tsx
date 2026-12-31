"use client";

// What comes out around the record button while it records (the app's Recording.kt, and learnt from how Telegram's behaves): the
// button's metal grown under the finger with two soft rings about it that swell with the voice, a lock over it whose shackle comes
// down as the finger goes up, and, once locked, Pause (then Keep recording) with "opens once" over it. TrimWave is what was
// recorded, in the message box: heard, cut at either end, and gone on with.

import { AnimatePresence, useTransform, type MotionValue } from "motion/react";
import { PauseMark, PlayMark } from "./play-marks";
import * as motion from "motion/react-m";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Mic } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { fadeFast, spring, useReduceMotion, VideoNoteIcon, ViewOnceIcon } from "./ui";
import { useI18n } from "./i18n";

const pop = { type: "spring", visualDuration: 0.32, bounce: 0.28 } as const;

// Two rings that are never quite round, drawn about the middle of the button this lies in. `level` is read each frame.
export function RecordRings({ level }: { level: () => number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const read = useRef(level);
  useEffect(() => {
    read.current = level;
  });
  const still = useReduceMotion();
  useEffect(() => {
    const el = ref.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const side = 240;
    el.width = side * ratio;
    el.height = side * ratio;
    ctx.scale(ratio, ratio);
    const ink = getComputedStyle(el).color;
    let raf = 0;
    let last = 0;
    let swell = 0;
    let time = 0;
    let grown = 0;
    const blob = (r: number, how: number, at: number, seed: number, alpha: number) => {
      const n = 60;
      const point = (i: number): [number, number] => {
        const a = (i * 2 * Math.PI) / n;
        const k = 1 + how * (Math.sin(3 * a + at * 1.3 + seed) + 0.7 * Math.sin(4 * a - at * 0.9 + seed * 2) + 0.5 * Math.cos(2 * a + at * 0.6));
        return [side / 2 + Math.cos(a) * r * k, side / 2 + Math.sin(a) * r * k];
      };
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      let [lx, ly] = point(n - 1);
      let [x, y] = point(0);
      ctx.moveTo((lx + x) / 2, (ly + y) / 2);
      for (let i = 0; i < n; i++) {
        const [nx, ny] = point((i + 1) % n);
        ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
        [lx, ly] = [x, y];
        [x, y] = [nx, ny];
      }
      ctx.fill();
    };
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      const want = read.current();
      // Up at once with the voice, down slowly after it.
      swell += (want - swell) * (1 - Math.exp(-dt * (want > swell ? 18 : 6)));
      grown += (1 - grown) * (1 - Math.exp(-dt * 11));
      if (!still) time += dt * (1 + swell * 2.2);
      ctx.clearRect(0, 0, side, side);
      ctx.fillStyle = ink;
      const r = 39 * grown;
      blob(r * (1.1 + 0.62 * swell), 0.024 + 0.026 * swell, time * 1.1, 0.7, 0.13);
      blob(r * (1.05 + 0.36 * swell), 0.02 + 0.022 * swell, -time * 1.5, 2.1, 0.22);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [still]);
  return (
    <motion.canvas
      ref={ref}
      aria-hidden
      data-record-rings
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: fadeFast }}
      className="pointer-events-none absolute top-1/2 left-1/2 size-[240px] -translate-x-1/2 -translate-y-1/2 text-foreground"
    />
  );
}

// Over the held button: an open padlock and an arrow. The finger going up brings its shackle down into it.
export function LockPill({ dragY }: { dragY: MotionValue<number> }) {
  const { t } = useI18n();
  const shut = useTransform(dragY, [-70, 0], [1, 0]);
  const lift = useTransform(dragY, [-90, 0], [-20, 0]);
  const shackleY = useTransform(shut, [0, 1], [-3.2, 0]);
  const turn = useTransform(shut, [0, 1], [-18, 0]);
  const body = useTransform(shut, [0, 1], [0, 8]);
  const arrow = useTransform(shut, [0, 0.62], [0.6, 0]);
  return (
    <motion.div
      initial={{ opacity: 0, transform: "translateY(40px) scale(0.6)" }}
      animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
      exit={{ opacity: 0, transform: "translateY(24px) scale(0.7)", transition: fadeFast }}
      transition={pop}
      aria-label={t("thread.voice.lockHint")}
      role="img"
      className="pointer-events-none absolute end-0 bottom-[calc(100%+40px)] z-20"
      data-lock-pill
    >
      <motion.div style={{ y: lift }} className="glass-strong flex h-[74px] w-[42px] flex-col items-center rounded-full shadow-[0_14px_30px_-14px_rgb(0_0_0/0.5)]">
        <motion.svg style={{ y: body }} width="24" height="28" viewBox="0 0 24 28" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="mt-3 overflow-visible">
          <motion.path d="M7.8 13V8.5a4.2 4.2 0 0 1 8.4 0V13" style={{ y: shackleY, rotate: turn, originX: "16.2px", originY: "13px", transformBox: "view-box" }} />
          <rect x="5" y="13" width="14" height="11" rx="3" className="fill-(--background)" />
        </motion.svg>
        <motion.svg style={{ opacity: arrow }} width="14" height="9" viewBox="0 0 14 9" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="mt-auto mb-3 animate-bounce">
          <path d="M2 7l5-5 5 5" />
        </motion.svg>
      </motion.div>
    </motion.div>
  );
}

// Once it goes on by itself: Pause, or, paused, going on; and over it whether it opens only once.
export function RecordSide({ paused, video, once, onOnce, onPause, onMore }: { paused: boolean; video?: boolean; once: boolean; onOnce?: () => void; onPause?: () => void; onMore?: () => void }) {
  const { t } = useI18n();
  const run = paused ? onMore : onPause;
  const key = "hit-area relative grid size-[42px] place-items-center rounded-full transition-transform duration-150 active:scale-[0.9]";
  return (
    <motion.div
      initial={{ opacity: 0, transform: "translateY(36px) scale(0.6)" }}
      animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
      exit={{ opacity: 0, transform: "translateY(24px) scale(0.7)", transition: fadeFast }}
      transition={pop}
      className="absolute end-0 bottom-[calc(100%+14px)] z-20 flex flex-col gap-2"
      data-record-side
    >
      {onOnce && (
        <button
          type="button"
          aria-pressed={once}
          aria-label={t("media.viewOnce.title")}
          title={t("media.viewOnce.title")}
          data-record-once
          onClick={() => {
            haptic("selection");
            onOnce();
          }}
          className={cn(key, once ? "metal" : "glass-strong shadow-[0_10px_24px_-14px_rgb(0_0_0/0.5)]")}
        >
          <ViewOnceIcon size={22} strokeWidth={1.8} />
        </button>
      )}
      {run && (
        <button
          type="button"
          aria-label={paused ? t("thread.voice.keepRecording") : video ? t("thread.voice.pauseRecording") : t("thread.voice.stop")}
          title={paused ? t("thread.voice.keepRecording") : t("thread.voice.pauseRecording")}
          onClick={run}
          className={cn(key, "glass-strong shadow-[0_10px_24px_-14px_rgb(0_0_0/0.5)]")}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={paused ? "more" : "pause"} initial={{ transform: "scale(0.4)", opacity: 0 }} animate={{ transform: "scale(1)", opacity: 1 }} exit={{ transform: "scale(0.4)", opacity: 0 }} transition={spring} className="grid place-items-center">
              {!paused ? <PauseMark size={18} /> : video ? <VideoNoteIcon size={20} strokeWidth={1.9} /> : <Mic size={20} strokeWidth={1.9} />}
            </motion.span>
          </AnimatePresence>
        </button>
      )}
    </motion.div>
  );
}

const clock = (sec: number, n: (v: number) => string) => `${n(Math.floor(sec / 60))}:${n(Math.floor((sec % 60) / 10))}${n(Math.floor(sec % 10))}`;

// What was recorded: play, and it drawn along (`children`) in a frame whose two ends come in to cut it. `cut` is 0 to 1 of it.
export function TrimWave({ seconds, cut, onCut, playing, at, onPlay, onSeek, pictures, children }: { pictures?: boolean; seconds: number; cut: [number, number]; onCut?: (cut: [number, number]) => void; playing: boolean; at: number; onPlay: () => void; onSeek: (at: number) => void; children: ReactNode }) {
  const { t, format } = useI18n();
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ part: 0 | 1 | 2; off: number } | null>(null);
  const [wide, setWide] = useState(240);
  useEffect(() => {
    const seen = new ResizeObserver(([e]) => setWide(e.contentRect.width));
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);
  const least = Math.min(1, 1 / Math.max(1, seconds));
  const GRIP = 14;
  const along = (x: number) => {
    const r = box.current!.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (x - r.left - GRIP) / Math.max(1, r.width - GRIP * 2)));
    return getComputedStyle(box.current!).direction === "rtl" ? 1 - f : f;
  };
  const move = (part: 0 | 1 | 2, v: number) => {
    if (part === 0) onCut?.([Math.max(0, Math.min(v, cut[1] - least)), cut[1]]);
    else if (part === 1) onCut?.([cut[0], Math.min(1, Math.max(v, cut[0] + least))]);
    else onSeek(Math.max(cut[0], Math.min(cut[1], v)));
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const v = along(e.clientX);
    const near = 22 / Math.max(1, box.current!.clientWidth - GRIP * 2);
    const a = Math.abs(v - cut[0]);
    const b = Math.abs(v - cut[1]);
    // The nearer end when a finger is on it; else the moment under it.
    const part = onCut && a < near && a <= b ? 0 : onCut && b < near ? 1 : 2;
    drag.current = { part, off: part === 0 ? cut[0] - v : part === 1 ? cut[1] - v : 0 };
    box.current!.setPointerCapture?.(e.pointerId);
    if (part === 2) move(2, v);
  };
  const keys = (part: 0 | 1) => (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    move(part, cut[part] + (step * 0.25) / Math.max(1, seconds));
  };
  const pos = (v: number) => `calc(${GRIP}px + (100% - ${GRIP * 2}px) * ${v})`;
  const inside = `(100% - ${GRIP * 2}px)`;
  const span = Math.max(0, wide - GRIP * 2) * (cut[1] - cut[0]);
  const full = span > 80;
  return (
    // One capsule holds all of it: the sound or the pictures, the two ends, and play with how long it is in its middle.
    <div
      ref={box}
      data-trim-wave
      onPointerDown={down}
      onPointerMove={(e) => drag.current && move(drag.current.part, along(e.clientX) + drag.current.off)}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      className="relative me-1 h-9 min-w-0 flex-1 cursor-pointer touch-none overflow-hidden rounded-full bg-foreground/[0.07] select-none"
    >
      {!pictures && <span aria-hidden className="absolute inset-y-0 rounded-full bg-(--metal-mid)" style={{ insetInlineStart: `calc(${inside} * ${cut[0]})`, insetInlineEnd: `calc(${inside} * ${1 - cut[1]})` }} />}
      <div className="absolute inset-y-0" style={{ insetInline: pictures ? 0 : GRIP + 2 }}>{children}</div>
      {pictures && <span aria-hidden className="pointer-events-none absolute inset-y-0 start-0 bg-background/70" style={{ width: `calc(${inside} * ${cut[0]})` }} />}
      {pictures && <span aria-hidden className="pointer-events-none absolute inset-y-0 end-0 bg-background/70" style={{ width: `calc(${inside} * ${1 - cut[1]})` }} />}
      {pictures && <span aria-hidden className="pointer-events-none absolute inset-y-0 rounded-full border-2 border-(--metal-mid)" style={{ insetInlineStart: `calc(${inside} * ${cut[0]})`, insetInlineEnd: `calc(${inside} * ${1 - cut[1]})` }} />}
      {(playing || at > cut[0]) && <span aria-hidden className="pointer-events-none absolute inset-y-1 w-[2px] -translate-x-1/2 rounded-full bg-(--metal-text) rtl:translate-x-1/2" style={{ insetInlineStart: pos(at) }} />}
      {onCut &&
        ([0, 1] as const).map((part) => (
          <span
            key={part}
            role="slider"
            tabIndex={0}
            aria-label={part === 0 ? t("thread.trim.start") : t("thread.trim.end")}
            aria-valuemin={0}
            aria-valuemax={Math.round(seconds)}
            aria-valuenow={Math.round(cut[part] * seconds)}
            aria-valuetext={clock(cut[part] * seconds, format.number)}
            data-trim-end={part === 0 ? "start" : "end"}
            onKeyDown={keys(part)}
            className={cn("absolute inset-y-0 grid w-[14px] place-items-center bg-(--metal-mid) outline-offset-[-3px]", part === 0 ? "rounded-s-full" : "rounded-e-full")}
            style={part === 0 ? { insetInlineStart: `calc(${inside} * ${cut[0]})` } : { insetInlineEnd: `calc(${inside} * ${1 - cut[1]})` }}
          >
            <span className="h-3 w-[2px] rounded-full bg-(--metal-text)" />
          </span>
        ))}
      {span > 34 && (
        <button
          type="button"
          aria-label={playing ? t("thread.voice.pauseRecording") : t("thread.voice.playRecording")}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onPlay}
          className="absolute top-1/2 flex h-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-[5px] rounded-full text-[13px] font-semibold tabular-nums text-(--metal-text) transition-[width] duration-200 active:scale-[0.94] rtl:translate-x-1/2"
          style={{ insetInlineStart: pos((cut[0] + cut[1]) / 2), width: full ? 66 : 30, background: "color-mix(in srgb, var(--metal-text) 22%, var(--metal-mid))" }}
        >
          {playing ? <PauseMark size={12} /> : <PlayMark size={12} />}
          {full && <span dir="ltr" data-trim-length>{clock((playing ? Math.max(0, at - cut[0]) : cut[1] - cut[0]) * seconds, format.number)}</span>}
        </button>
      )}
    </div>
  );
}

// An audio or video being looked at before it goes, kept between its two ends.
export function useTakePlayer(media: () => HTMLMediaElement | null, seconds: number, cut: [number, number]) {
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(cut[0]);
  const ends = useRef(cut);
  useEffect(() => {
    ends.current = cut;
  });
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const m = media();
      if (m) {
        const v = m.currentTime / Math.max(0.1, seconds);
        const [a, b] = ends.current;
        if (v >= b - 0.002 || m.ended) {
          m.pause();
          m.currentTime = a * seconds;
          setAt(a);
          setPlaying(false);
          return;
        }
        if (v < a - 0.01) m.currentTime = a * seconds;
        setAt(Math.min(1, Math.max(a, v)));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, seconds, media]);
  const seek = (v: number) => {
    const m = media();
    if (m) m.currentTime = v * seconds;
    setAt(v);
  };
  const toggle = () => {
    const m = media();
    if (!m) return;
    if (playing) {
      m.pause();
      return setPlaying(false);
    }
    const [a, b] = ends.current;
    if (at < a || at >= b - 0.01) seek(a);
    void m.play().then(() => setPlaying(true), () => setPlaying(false));
  };
  return { playing, at: Math.max(cut[0], Math.min(cut[1], at)), seek, toggle };
}
