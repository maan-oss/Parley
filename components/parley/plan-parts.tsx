"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { openBytes } from "@/lib/plans";
import { cn } from "@/lib/cn";
import { CHAT_HUES } from "@/lib/hues";
import type { PlanBody, PlanTime } from "@/lib/plans";
import type { Formatters } from "@/lib/i18n/format";

// The pieces a plan shows wherever it is: its cover (the sheet that makes it, its page, its card in a chat), its time in words,
// and a colour for each person answering. Kept small: a plan's page loads this and little else.

// Eight illustrated covers (scripts/plan-covers.mjs draws them into public/plan-covers): dusk over hills, a lagoon under the
// moon, dunes at golden hour, pines in mist, a city at night, flowers, confetti and string lights. Each is darker at its foot,
// where the title sits in white, and a shade is laid over that foot as well so the words read on every one. While a picture
// loads, the cover shows its own deep colour.
const COVER_GROUNDS = ["#4a1d4a", "#0b3c46", "#8f3a13", "#1f4a30", "#141b2e", "#5e1a35", "#1d164f", "#2c1a10"];

// `photo`: the address of the plan's own photo, opened in this page (a blob: address), worn in place of the cover's picture.
export function coverStyle(cover: number, photo?: string | null): CSSProperties {
  const i = cover >= 0 && cover < COVER_GROUNDS.length ? cover : 0;
  return {
    backgroundColor: COVER_GROUNDS[i],
    backgroundImage: `linear-gradient(180deg, transparent 40%, rgb(0 0 0 / 0.38) 100%), url(${photo ?? `/plan-covers/${i}.webp`})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
}

// A cover with what goes on it (a title, a line about who made it), the words in white with a soft shade under them.
export function PlanCover({ cover, photo, className, children, style }: { cover: number; photo?: string | null; className?: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className={cn("relative isolate overflow-hidden text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.28)]", className)} style={{ ...coverStyle(cover, photo), ...style }}>
      {children}
    </div>
  );
}

// The little swatch a cover is picked by.
export function CoverSwatch({ cover, on, label, onPick }: { cover: number; on: boolean; label: string; onPick: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      aria-label={label}
      onClick={onPick}
      className={cn(
        "relative h-11 w-[68px] shrink-0 rounded-[12px] transition-[transform,box-shadow] duration-200 active:scale-[0.95]",
        on ? "scale-[1.04] shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground)]" : "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)] hover:scale-[1.03]",
      )}
      style={coverStyle(cover)}
    />
  );
}

// A colour for someone answering a plan, from who they are (an account or a guest's token), the same every time.
export function hueOf(who: string): number {
  let h = 0;
  for (const ch of who) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CHAT_HUES[h % CHAT_HUES.length];
}

// "Saturday 14 December", and "7:00 – 9:00 pm" (or "7:00 pm"), in the reader's language and time zone.
export function dayWords(at: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" }).format(at);
}

export function shortDay(at: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(at);
}

export function hoursWords(time: PlanTime, format: Formatters): string {
  if (time.end === undefined) return format.clock(time.start);
  const sameDay = new Date(time.start).toDateString() === new Date(time.end).toDateString();
  return sameDay ? `${format.clock(time.start)} – ${format.clock(time.end)}` : `${format.clock(time.start)} – ${format.date(time.end)} ${format.clock(time.end)}`;
}

// The plan's time where its maker is, when that reads differently from here ("7:00 pm in Brisbane, Maan's time").
export function theirTimeWords(plan: PlanBody, at: number, locale: string): { time: string; place: string } | null {
  if (!plan.tz) return null;
  let here: string | undefined;
  try {
    here = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    here = undefined;
  }
  if (!here || here === plan.tz) return null;
  try {
    const f = (zone: string) => new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "numeric", day: "numeric", hourCycle: "h23" }).format(at);
    if (f(here) === f(plan.tz)) return null;
    const time = new Intl.DateTimeFormat(locale, { timeZone: plan.tz, weekday: "short", hour: "numeric", minute: "2-digit" }).format(at);
    return { time, place: (plan.tz.split("/").pop() ?? plan.tz).replace(/_/g, " ") };
  } catch {
    return null;
  }
}

// A number between two others, told with − and + (how many spots, how many are coming). The number in the middle changes in
// place, sliding the way it went; held at an end, that end's key is dimmed.
export function Stepper({ value, min, max, onChange, fewer, more, children }: { value: number; min: number; max: number; onChange: (n: number) => void; fewer: string; more: string; children?: ReactNode }) {
  const key = "grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.07] transition-[background-color,opacity,scale] hover:bg-foreground/[0.11] active:scale-90 disabled:opacity-35 disabled:active:scale-100";
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" aria-label={fewer} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} className={key}>
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden>
          <path d="M5 12h14" />
        </svg>
      </button>
      <span aria-live="polite" className="min-w-10 text-center text-[16px] font-semibold tabular-nums">
        {children ?? value}
      </span>
      <button type="button" aria-label={more} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} className={key}>
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}

// A plan's own photo for its background, opened with its key: a blob: address while the page is open, null until then (or
// when there is none). The small copy first, then the photo itself.
export function usePlanPhoto(planId: string, planKey: string | null | undefined, photoId: string | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    setUrl(null);
    if (!photoId || !planKey) return;
    let gone = false;
    const made: string[] = [];
    const load = async (small: boolean) => {
      const res = await fetch(`/api/plans/${planId}/photos/${photoId}${small ? "?small" : ""}`, { credentials: "same-origin" });
      if (!res.ok) return;
      const open = await openBytes(planKey, new Uint8Array(await res.arrayBuffer()));
      if (!open || gone) return;
      const u = URL.createObjectURL(new Blob([new Uint8Array(open)], { type: "image/jpeg" }));
      made.push(u);
      setUrl(u);
    };
    void load(true).then(() => load(false)).catch(() => {});
    return () => {
      gone = true;
      for (const u of made) URL.revokeObjectURL(u);
    };
  }, [planId, planKey, photoId]);
  return url;
}

// The styles a plan's name can be set in on its cover (PlanBody.font), as Apple Invites offers a few: the app's own, an
// elegant serif, heavy, and a typewriter. Faces every device has, so a plan looks the same wherever it is opened.
export const PLAN_FONT_CLASS = [
  "font-bold tracking-[-0.025em]",
  "font-[ui-serif,'New_York','Iowan_Old_Style',Georgia,'Noto_Serif',serif] font-medium tracking-[-0.01em]",
  "font-black uppercase tracking-[-0.03em]",
  "font-mono font-semibold tracking-[-0.04em]",
] as const;
export const planFontClass = (font?: number): string => PLAN_FONT_CLASS[font && font > 0 && font < PLAN_FONT_CLASS.length ? font : 0];
