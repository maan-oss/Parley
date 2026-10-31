"use client";

import { cn } from "@/lib/cn";
import { fitStatusText, isLightStatus, statusTextStyle } from "@/lib/look";
import type { Status } from "@/lib/types";
import { MentionWords } from "./status-mentions";
import { useI18n } from "./i18n";

// The small parts the Updates list draws from the viewer and the voice composer: when an update was shared, a text update's
// words, and a voice update's waveform. Kept apart so the list loads without the viewer and the composers, which load when
// they are first opened (updates.tsx).

// "Just now", "5 minutes ago", "Today, 9:12 am", "Yesterday, 9:12 pm": when an update was shared.
export function useStatusTime() {
  const { t, format: f } = useI18n();
  return (ts: number, now: number | null) => {
    const ago = now === null ? Number.POSITIVE_INFINITY : now - ts;
    if (Math.abs(ago) < 60_000) return t("status.time.justNow");
    if (ago < 3_600_000) return f.relative(-Math.max(1, Math.floor(ago / 60_000)), "minute");
    return t("status.time.dayAt", { day: f.dayLabel(ts), time: f.clock(ts) });
  };
}

// A text update's words, in its face, at its size: fitted to the card's text area when `box` is given (the viewer), otherwise
// stepped by length and scaled (the small pictures in the list). Mentions are picked out.
export function StatusWords({ status, scale = 1, box, className }: { status: Pick<Status, "body" | "bg" | "meta">; scale?: number; box?: { w: number; h: number }; className?: string }) {
  const look = statusTextStyle(status.body, status.meta?.font, scale);
  const light = isLightStatus(status.bg);
  const size = box && box.w > 0 ? fitStatusText(status.body, status.meta?.font, box.w, box.h) : look.fontSize;
  return (
    <span
      dir="auto"
      className={cn("block text-center tracking-[-0.015em] whitespace-pre-wrap [overflow-wrap:anywhere]", light ? "text-[#1d1b18]" : "text-white", className)}
      style={{ fontFamily: look.fontFamily, fontWeight: look.fontWeight, fontStretch: look.fontStretch, fontSize: size, lineHeight: look.lineHeight }}
    >
      {status.meta?.mentions?.length ? <MentionWords text={status.body} mentions={status.meta.mentions} light={light} /> : status.body}
    </span>
  );
}

// The bars of a waveform, filled up to `progress` (0 to 1). Big on the card; small in the list.
export function WaveBars({ wave, progress = 0, light = false, className, live = false }: { wave: number[]; progress?: number; light?: boolean; className?: string; live?: boolean }) {
  return (
    <div aria-hidden className={cn("flex items-center justify-center gap-[3px]", className)} data-status-wave>
      {wave.map((v, i) => {
        const on = live || (i + 0.5) / wave.length <= progress;
        return (
          <span
            key={i}
            className={cn("w-[4px] shrink-0 rounded-full transition-[height,background-color] duration-150", light ? (on ? "bg-[#1d1b18]" : "bg-[#1d1b18]/30") : on ? "bg-white" : "bg-white/35")}
            style={{ height: `${Math.max(10, Math.min(100, v * 100))}%` }}
          />
        );
      })}
    </div>
  );
}
