"use client";

// The stretch of a clip to keep, picked on its filmstrip: Make a GIF (up to six seconds, gif-maker.tsx) and an animated
// sticker (up to three, sticker-maker.tsx). The kept stretch is framed in white between two handles; outside it the
// filmstrip dims. Drag a handle to change where it starts or ends, or the frame itself to move it along; it never grows
// past `max` nor shrinks under half a second. A thin line follows the preview's playback inside it. The handles are
// sliders for the keyboard: arrows move them a tenth of a second, Shift a whole second. Time runs left to right in every
// language, as a video's timeline does.

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";

export interface Stretch {
  start: number;
  end: number;
}

const MIN = 0.5;
const STEP = 0.1;
const round = (n: number) => Math.round(n * 100) / 100;

export function ClipTrimmer({
  duration,
  max,
  value,
  onChange,
  frames,
  playhead,
  dark = false,
  turn = 0,
  flip = false,
}: {
  duration: number;
  max: number;
  value: Stretch;
  onChange: (v: Stretch) => void;
  // The filmstrip's pictures, left to right (null while one is being made).
  frames: (string | null)[];
  // Where playback is now, in seconds, read on every frame; null hides the line.
  playhead?: () => number | null;
  // On a dark editor (the video editor): its words light on dark.
  dark?: boolean;
  // The filmstrip drawn turned and mirrored as the clip will be (the video editor's crop and turn).
  turn?: number;
  flip?: boolean;
}) {
  const { t } = useI18n();
  const track = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ part: "start" | "end" | "move"; x: number; from: Stretch } | null>(null);
  const [active, setActive] = useState<"start" | "end" | "move" | null>(null);
  const span = Math.max(MIN, Math.min(max, duration));

  // The playback line, moved straight on its element so the trimmer doesn't draw again sixty times a second.
  useEffect(() => {
    if (!playhead) return;
    let id = 0;
    const tick = () => {
      const el = line.current;
      const now = playhead();
      if (el) {
        if (now === null || !duration) el.style.opacity = "0";
        else {
          el.style.opacity = "1";
          el.style.insetInlineStart = `${(Math.min(duration, Math.max(0, now)) / duration) * 100}%`;
        }
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playhead, duration]);

  const clampStretch = (s: Stretch, part: "start" | "end" | "move"): Stretch => {
    let { start, end } = s;
    if (part === "move") {
      const len = end - start;
      start = Math.min(Math.max(0, start), duration - len);
      return { start: round(start), end: round(start + len) };
    }
    if (part === "start") {
      start = Math.min(Math.max(0, start, end - span), end - MIN);
    } else {
      end = Math.max(Math.min(duration, end, start + span), start + MIN);
    }
    return { start: round(Math.max(0, start)), end: round(Math.min(duration, end)) };
  };

  const secondsPerPixel = () => duration / Math.max(1, track.current?.getBoundingClientRect().width ?? 1);

  const onDown = (e: ReactPointerEvent<HTMLElement>, part: "start" | "end" | "move") => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { part, x: e.clientX, from: value };
    setActive(part);
  };
  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    const dt = (e.clientX - d.x) * secondsPerPixel();
    const next = d.part === "move" ? { start: d.from.start + dt, end: d.from.end + dt } : d.part === "start" ? { ...d.from, start: d.from.start + dt } : { ...d.from, end: d.from.end + dt };
    onChange(clampStretch(next, d.part));
  };
  const onUp = () => {
    drag.current = null;
    setActive(null);
  };
  // A tap on the filmstrip outside the frame moves the frame there, keeping its length.
  const onTrackDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const box = track.current?.getBoundingClientRect();
    if (!box) return;
    const at = ((e.clientX - box.left) / box.width) * duration;
    const len = value.end - value.start;
    onChange(clampStretch({ start: at - len / 2, end: at + len / 2 }, "move"));
  };
  const onKey = (e: ReactKeyboardEvent, part: "start" | "end") => {
    const step = (e.shiftKey ? 1 : STEP) * (e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0);
    if (!step) return;
    e.preventDefault();
    onChange(clampStretch(part === "start" ? { ...value, start: value.start + step } : { ...value, end: value.end + step }, part));
  };

  const pct = (s: number) => `${(s / Math.max(0.001, duration)) * 100}%`;
  const length = Math.round((value.end - value.start) * 10) / 10;
  return (
    <div className="flex flex-col gap-2" dir="ltr" data-clip-trimmer>
      <div className={cn("flex items-center justify-between px-0.5 text-[12px] font-medium tabular-nums", dark ? "text-white/60" : "text-muted-foreground")}>
        <span>{t("thread.trim.seconds", { seconds: Math.round(value.start * 10) / 10 })}</span>
        <span className={cn("rounded-full px-2 py-0.5 text-[12px] font-semibold", dark ? "bg-white/[0.12] text-white" : "bg-foreground/[0.07] text-foreground")} data-trim-length={length} aria-live="polite">
          {t("thread.trim.length", { seconds: length })}
        </span>
        <span>{t("thread.trim.seconds", { seconds: Math.round(duration * 10) / 10 })}</span>
      </div>
      <div ref={track} onPointerDown={onTrackDown} className={cn("relative h-14 touch-none overflow-hidden rounded-[14px] select-none", dark ? "bg-white/[0.08]" : "bg-foreground/[0.08]")}>
        <div className="absolute inset-0 flex">
          {frames.map((f, i) => (
            <span key={i} className={cn("relative h-full min-w-0 flex-1 overflow-hidden", dark ? "bg-white/[0.06]" : "bg-foreground/[0.06]")}>
              {f && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={f}
                  alt=""
                  draggable={false}
                  className="absolute inset-0 size-full object-cover transition-transform duration-300"
                  // Turned a quarter, a cell's picture is grown to still cover it.
                  style={turn || flip ? { transform: `${flip ? "scaleX(-1) " : ""}rotate(${turn}deg) scale(${turn % 180 ? 1.8 : 1})` } : undefined}
                />
              )}
            </span>
          ))}
        </div>
        {/* Outside the kept stretch, the filmstrip dims. */}
        <span aria-hidden className="absolute inset-y-0 start-0 bg-black/55" style={{ width: pct(value.start) }} />
        <span aria-hidden className="absolute inset-y-0 end-0 bg-black/55" style={{ width: `calc(100% - ${pct(value.end)})` }} />
        <span ref={line} aria-hidden className="pointer-events-none absolute inset-y-1 w-[2px] -translate-x-1/2 rounded-full bg-white opacity-0 shadow-[0_0_0_1px_rgb(0_0_0/0.25)]" />
        {/* The frame: its body moves the stretch, its two sides change its ends. */}
        <div
          className={cn("absolute inset-y-0 cursor-grab rounded-[14px]", active === "move" && "cursor-grabbing")}
          style={{ insetInlineStart: pct(value.start), width: `calc(${pct(value.end)} - ${pct(value.start)})` }}
          onPointerDown={(e) => onDown(e, "move")}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          {/* Its edge: one rounded white line all the way round, so its corners are as round as the strip's. */}
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_3px_white,0_0_0_1px_rgb(0_0_0/0.2)]" />
          {(["start", "end"] as const).map((part) => (
            <button
              key={part}
              type="button"
              role="slider"
              aria-label={part === "start" ? t("thread.trim.start") : t("thread.trim.end")}
              aria-valuemin={0}
              aria-valuemax={Math.round(duration * 10) / 10}
              aria-valuenow={Math.round((part === "start" ? value.start : value.end) * 10) / 10}
              aria-valuetext={t("thread.trim.secondsLong", { seconds: Math.round((part === "start" ? value.start : value.end) * 10) / 10 })}
              data-trim-handle={part}
              onPointerDown={(e) => onDown(e, part)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onKeyDown={(e) => onKey(e, part)}
              className={cn(
                // 44 px to touch, drawn as a 14 px grip.
                "absolute inset-y-0 grid w-[14px] cursor-ew-resize place-items-center bg-white transition-[background-color] after:absolute after:inset-y-0 after:-inset-x-[15px] after:content-[''] focus-visible:bg-[#ffe9a8] focus-visible:outline-none",
                part === "start" ? "start-0 rounded-s-[14px]" : "end-0 rounded-e-[14px]",
              )}
            >
              <span aria-hidden className="h-5 w-[3px] rounded-full bg-black/35" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
