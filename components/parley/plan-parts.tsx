"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CHAT_HUES } from "@/lib/hues";
import type { PlanBody, PlanTime } from "@/lib/plans";
import type { Formatters } from "@/lib/i18n/format";

// The pieces a plan shows wherever it is: its cover (the sheet that makes it, its page, its card in a chat), its time in words,
// and a colour for each person answering. Kept small: a plan's page loads this and little else.

// Six covers, each a few soft pools of light over a deep ground, dark enough under the title for white words to read on any
// of them. Drawn by the browser from gradients alone: nothing to download.
const COVERS: { ground: string; light: string[] }[] = [
  // Dusk: plum, with a coral sky low on one side.
  { ground: "linear-gradient(160deg, #6d2c5a, #2a1736)", light: ["#ff9f7a", "#d0558a", "#ffd2a8"] },
  // Lagoon: deep teal water lit from above.
  { ground: "linear-gradient(160deg, #135a66, #0b2731)", light: ["#6fe0cf", "#2c94a6", "#c9fff3"] },
  // Marigold: rust and gold.
  { ground: "linear-gradient(160deg, #a3401a, #47190b)", light: ["#ffc95e", "#ef7a2d", "#ffe9b0"] },
  // Fern: greens of a garden after rain.
  { ground: "linear-gradient(160deg, #2b5c36, #102417)", light: ["#c4e58f", "#4ea25d", "#f1ffd2"] },
  // Ink: night blue with a cool sheen.
  { ground: "linear-gradient(160deg, #283244, #0d1016)", light: ["#8fb0d6", "#4c5f86", "#e1ecff"] },
  // Rose: wine and petal.
  { ground: "linear-gradient(160deg, #862a44, #350d1d)", light: ["#ffb3bd", "#d4536b", "#ffe1e4"] },
];

export function coverStyle(cover: number): CSSProperties {
  const c = COVERS[cover] ?? COVERS[0];
  const [a, b, glint] = c.light;
  return {
    backgroundColor: "#1a1a1a",
    backgroundImage: [
      `radial-gradient(90% 70% at 12% 0%, ${a}cc 0%, transparent 62%)`,
      `radial-gradient(70% 80% at 100% 30%, ${b}b3 0%, transparent 60%)`,
      `radial-gradient(40% 30% at 70% 8%, ${glint}66 0%, transparent 70%)`,
      `linear-gradient(180deg, transparent 45%, rgb(0 0 0 / 0.28) 100%)`,
      c.ground,
    ].join(", "),
  };
}

// A cover with what goes on it (a title, a line about who made it), the words in white with a soft shade under them.
export function PlanCover({ cover, className, children, style }: { cover: number; className?: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className={cn("relative isolate overflow-hidden text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.28)]", className)} style={{ ...coverStyle(cover), ...style }}>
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
        "relative size-9 shrink-0 rounded-full transition-[transform,box-shadow] duration-200 active:scale-[0.92]",
        on ? "scale-105 shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground)]" : "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.18)] hover:scale-105",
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
