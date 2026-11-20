"use client";

import * as motion from "motion/react-m";
import { useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { MotionGlyph } from "./motion-glyph";
import { useI18n } from "./i18n";
import { spring } from "./ui";

// Under a motion photo in the send preview (photo-editor.tsx): whether its clip goes with it, and which moment of the clip
// is the photo. The strip is the clip's frames side by side; the frame in the raised box is the photo, and a dot marks the
// moment the camera took it. A finger along the strip shows each moment on the photo above as it goes, ticking as it crosses
// from one frame to the next, and lifting picks it; lifting near the dot goes back to the camera's own photo. The chosen
// moment goes sealed with the message (meta.motionCover), and the photo sent is that frame.
//
// `at` is the chosen moment in seconds, null for the camera's own photo. `stillAt` is where that is in the clip, when the
// camera says (Google's do); when it doesn't, the camera's photo sits in the middle of the strip, where the knob starts, and
// going back there brings it back. `photo` is a small copy of the camera's photo, shown in the knob while it is the one.
//
// Every control in the row is the same height as the caption and the send button under it, so the row sits on one line.

export function MotionStrip({
  frames,
  duration,
  stillAt,
  photo,
  at,
  on,
  onToggle,
  onScrub,
  onPick,
}: {
  frames: string[];
  duration: number;
  stillAt: number | null;
  photo: string | null;
  at: number | null;
  on: boolean;
  onToggle: () => void;
  onScrub: (t: number | null) => void;
  onPick: (t: number | null) => void;
}) {
  const { t, dir, locale } = useI18n();
  const rtl = dir === "rtl";
  const trackRef = useRef<HTMLDivElement>(null);
  const hintId = useId();
  const drag = useRef<{ id: number; frame: number } | null>(null);
  const [dragAt, setDragAt] = useState<number | null>(null);
  const step = duration / Math.max(1, frames.length);
  const camera = stillAt ?? duration / 2;
  const shown = dragAt ?? at ?? camera;
  const share = duration ? Math.max(0, Math.min(1, shown / duration)) : 0;
  const frameOf = (time: number) => Math.max(0, Math.min(frames.length - 1, Math.floor(time / step)));
  const seconds = (time: number) => new Intl.NumberFormat(locale, { style: "unit", unit: "second", unitDisplay: "short", maximumFractionDigits: 1 }).format(time);

  const timeAt = (clientX: number) => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r || !r.width) return 0;
    const f = rtl ? (r.right - clientX) / r.width : (clientX - r.left) / r.width;
    return Math.max(0, Math.min(1, f)) * duration;
  };
  // Close to the camera's own moment counts as it, so the photo it took is easy to go back to.
  const settle = (time: number) => (Math.abs(time - camera) < Math.max(step * 0.6, duration * 0.04) ? null : time);

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const time = timeAt(e.clientX);
    drag.current = { id: e.pointerId, frame: frameOf(time) };
    setDragAt(time);
    onScrub(time);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const time = timeAt(e.clientX);
    const f = frameOf(time);
    if (f !== d.frame) {
      d.frame = f;
      haptic("selection");
    }
    setDragAt(time);
    onScrub(time);
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const time = timeAt(e.clientX);
    setDragAt(null);
    // The editor keeps showing this moment until the frame picked has taken its place.
    onPick(settle(time));
  };
  const cancel = () => {
    drag.current = null;
    setDragAt(null);
    onScrub(null);
  };
  // The arrow keys step a frame at a time, in reading direction; Home is the camera's own photo.
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const now = at ?? camera;
    let next: number | null | undefined;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = now + (rtl && e.key === "ArrowRight" ? -step : step);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = now - (rtl && e.key === "ArrowLeft" ? -step : step);
    else if (e.key === "Home") next = null;
    else if (e.key === "End") next = duration - step / 2;
    if (next === undefined) return;
    e.preventDefault();
    haptic("selection");
    onPick(next === null ? null : settle(Math.max(0, Math.min(duration - 0.01, next))));
  };

  const knob = at === null && dragAt === null && photo ? photo : frames[frameOf(shown)];
  const hint = on ? t("media.editor.motionOnHint") : t("media.editor.motionOffHint");
  return (
    <div data-motion-strip className="mb-3 flex h-12 items-center gap-2">
      {/* The switch: labelled, and on while the clip goes with the photo. Its hint is in the tooltip and read out, not shown. */}
      <button
        type="button"
        aria-pressed={on}
        aria-label={t("media.editor.motionLabel")}
        aria-describedby={hintId}
        title={hint}
        onClick={onToggle}
        data-haptic="selection"
        data-motion-toggle={on ? "on" : "off"}
        className={cn(
          "hit-area relative flex h-12 shrink-0 items-center gap-2.5 rounded-full ps-3.5 pe-2 text-[14px] font-semibold transition-[background-color,color] duration-200 focus-light",
          on ? "metal-bright" : "bg-white/10 text-white/80 hover:bg-white/[0.14] hover:text-white",
        )}
      >
        <MotionGlyph size={18} />
        <span className="leading-none">{t("media.editor.motionOn")}</span>
        <span aria-hidden className={cn("relative inline-flex h-6 w-10 shrink-0 items-center rounded-full transition-colors duration-200", on ? "bg-[#1f1d1a]" : "bg-white/25")}>
          <motion.span
            className="absolute start-[3px] top-[3px] size-[18px] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.35)]"
            initial={false}
            animate={{ transform: `translateX(${on ? (rtl ? -16 : 16) : 0}px)` }}
            transition={spring}
          />
        </span>
      </button>
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={t("media.editor.coverFrame")}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration * 10) / 10}
        aria-valuenow={Math.round(shown * 10) / 10}
        aria-valuetext={at === null && dragAt === null ? t("media.editor.coverCamera") : seconds(shown)}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        onKeyDown={onKey}
        data-motion-frames={frames.length}
        className="relative h-12 min-w-0 flex-1 cursor-pointer touch-none rounded-full outline-none select-none focus-light"
      >
        <div className="flex size-full overflow-hidden rounded-full ring-1 ring-white/15">
          {frames.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={src} alt="" draggable={false} className="block h-full min-w-0 flex-1 object-cover" />
          ))}
        </div>
        {/* The camera's own moment. */}
        {duration > 0 && (
          <span
            aria-hidden
            data-motion-still
            className="pointer-events-none absolute -bottom-2 size-1.5 rounded-full bg-white/85"
            style={{ insetInlineStart: `calc(${(camera / duration) * 100}% - 3px)` }}
          />
        )}
        {/* The frame that is the photo, raised out of the strip; it follows the finger exactly and springs when picked. */}
        {knob && (
          <motion.span
            aria-hidden
            data-motion-knob
            className="pointer-events-none absolute -top-1.5 -bottom-1.5 -ms-4 w-8 overflow-hidden rounded-[9px] bg-black shadow-[0_6px_18px_-4px_rgb(0_0_0/0.6)] ring-2 ring-white"
            initial={false}
            animate={rtl ? { right: `${share * 100}%` } : { left: `${share * 100}%` }}
            transition={dragAt !== null ? { duration: 0 } : spring}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={knob} alt="" draggable={false} className="block size-full object-cover" />
          </motion.span>
        )}
      </div>
      <span id={hintId} className="sr-only">
        {hint}
      </span>
    </div>
  );
}
