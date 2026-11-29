"use client";

import { useEffect, useState } from "react";
import * as motion from "motion/react-m";
import { ArrowDown, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { progressSpring } from "./ui";

// The pieces a photo, an album or a video shows while it isn't on screen yet: its tiny picture blurred in its place (sealed
// in the message, so it costs no download), the pill that says how big it is and loads it, and the ring of its download.

// The tiny picture, blurred and drawn a little larger than its box so the blur has no soft edge.
export function BlurThumb({ src, className, round = false }: { src: string; className?: string; round?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden
      draggable={false}
      data-blur-thumb
      className={cn("pointer-events-none absolute inset-0 size-full scale-[1.18] object-cover blur-[14px] saturate-[1.15]", round && "rounded-full", className)}
    />
  );
}

// "↓ 1.2 MB" on dark glass: the size of what a tap downloads, or the kind of media when its size isn't known.
export function DownloadPill({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn("glass-dark flex h-10 items-center gap-2 rounded-full ps-1.5 pe-3.5 text-white shadow-[0_8px_24px_-12px_rgb(0_0_0/0.6)] ring-1 ring-white/15", className)}>
      <span className="grid size-7 place-items-center rounded-full bg-white/[0.16] transition-transform duration-200 group-hover/load:scale-105 group-active/load:scale-95">
        <ArrowDown size={16} strokeWidth={2.2} />
      </span>
      <span dir="auto" className="text-[13px] font-semibold tabular-nums">{text}</span>
    </span>
  );
}

// A download's progress as its ring shows it: while it comes down, how far it has got; once it has come (`done`), the ring
// stays a moment longer, running on to full before it fades, so the download is seen to finish rather than vanishing at
// whatever it last showed. Null when there is no ring to show.
export type RingProgress = { value: number; leaving: boolean };
export function useFinishingRing(progress: { loaded: number; total: number } | null | undefined, done: boolean): RingProgress | null {
  const live = !!progress && progress.total > 0;
  const [had, setHad] = useState(live);
  const [ending, setEnding] = useState(false);
  if (had !== live) {
    setHad(live);
    setEnding(!live && done);
  }
  useEffect(() => {
    if (!ending) return;
    const id = window.setTimeout(() => setEnding(false), RING_FINISH_MS);
    return () => window.clearTimeout(id);
  }, [ending]);
  if (live) return { value: progress.loaded / progress.total, leaving: false };
  return ending ? { value: 1, leaving: true } : null;
}
const RING_FINISH_MS = 620;

// A download on its way: a ring that fills, with a cross when it can be stopped.
export function DownloadRing({ value, size = 44, onCancel, className, leaving = false }: { value: number; size?: number; onCancel?: () => void; className?: string; leaving?: boolean }) {
  const { t, locale } = useI18n();
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  const started = v > 0.015;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(v);
  const ring = (
    <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden className={cn("absolute inset-0 -rotate-90", !started && "animate-spin")}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.25} strokeWidth={2.5} />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeDasharray={c}
        initial={false}
        animate={{ strokeDashoffset: started ? c * (1 - v) : c * 0.75 }}
        transition={progressSpring}
      />
    </svg>
  );
  const base = cn("relative grid shrink-0 place-items-center rounded-full bg-black/45 text-white ring-1 ring-white/20 backdrop-blur-md transition-[opacity,scale] duration-200 ease-out", leaving && "scale-90 opacity-0 delay-[380ms]", className);
  if (!onCancel) {
    return (
      <span role="progressbar" aria-label={t("media.downloading", { percent })} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)} data-download-ring className={base} style={{ width: size, height: size }}>
        {ring}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onCancel();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={`${t("media.stopDownload")}. ${t("media.downloading", { percent })}`}
      data-download-ring
      className={cn(base, "transition-transform duration-150 active:scale-[0.92]")}
      style={{ width: size, height: size }}
    >
      {ring}
      <X size={Math.round(size * 0.36)} strokeWidth={2.2} className="relative" />
    </button>
  );
}
