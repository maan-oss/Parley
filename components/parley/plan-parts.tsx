"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { openBytes } from "@/lib/plans";
import { PLAN_ART, PLAN_COVERS, PLAN_PHOTO_FIRST } from "@/lib/plan-rules";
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

// The colour backgrounds, after the pictures (cover PLAN_ART and on), each three colours from its head to its foot: the first
// is the one a new plan wears until its maker chooses (rose into violet into indigo, as Apple Invites starts an invitation),
// then blue, green, orange, pink, purple, red and yellow.
export const COVER_COLOURS: readonly (readonly [string, string, string])[] = [
  ["#f2385a", "#b12c9c", "#4338ca"],
  ["#4facf7", "#2f6fe4", "#1c2f8e"],
  ["#5cc97b", "#2a9d6a", "#11574a"],
  ["#ffb24a", "#f0742c", "#b5391b"],
  ["#ff86b8", "#e0477e", "#8c2a63"],
  ["#b796f7", "#7b4edc", "#3a2390"],
  ["#ff7163", "#d8352d", "#7c1721"],
  ["#ffd766", "#efa72c", "#b26713"],
];

// The colour a plan's page takes from each cover, as Apple Invites tints an invitation from its picture: the lower part of
// the picture averaged, a little richer, and dark enough for white words (the same sum the app does: PlanTint in Plans.kt).
const COVER_TINTS = ["#801e53", "#13606a", "#804217", "#4e804d", "#242d4d", "#802845", "#1b105a", "#4e2a0e", "#511780", "#173480", "#167a57", "#803517", "#801746", "#331780", "#801718", "#805417", "#80594d", "#4d3420", "#807e77", "#4b6880", "#80533e", "#2b134d", "#533921", "#4d2b13", "#735f49", "#4d3749", "#805a38", "#4d4b12"];
export const coverTint = (cover: number): string => COVER_TINTS[cover >= 0 && cover < COVER_TINTS.length ? cover : 0];
// Whether a cover is a picture kept with the site (an illustration or a photograph), not a colour.
export const coverIsPicture = (cover: number): boolean => (cover >= 0 && cover < PLAN_ART) || (cover >= PLAN_PHOTO_FIRST && cover < PLAN_COVERS);
// The photographs' own deep colours, shown while each loads (scripts/plan-photos.mjs prints them).
const PHOTO_GROUNDS: readonly string[] = ["#776158", "#1c1a19", "#625a50", "#515b64", "#6b5045", "#1c1328", "#322519", "#0f0d0e", "#4f473e", "#1a1618", "#5e4c3a", "#3a3420"];
const coverGround = (i: number): string => (i < PLAN_ART ? COVER_GROUNDS[i] : (PHOTO_GROUNDS[i - PLAN_PHOTO_FIRST] ?? "#2a2a30"));

// `photo`: the address of the plan's own photo, opened in this page (a blob: address), worn in place of the cover's picture.
export function coverStyle(cover: number, photo?: string | null, small = false): CSSProperties {
  const colours = photo ? undefined : COVER_COLOURS[cover - PLAN_ART];
  if (colours) return { backgroundColor: colours[1], backgroundImage: `linear-gradient(180deg, ${colours[0]}, ${colours[1]} 52%, ${colours[2]})` };
  const i = coverIsPicture(cover) ? cover : 0;
  // A shelf's small tile wears the small copy and no shade (there are no words on it).
  if (small) return { backgroundColor: coverGround(i), backgroundImage: `url(/plan-covers/${i >= PLAN_PHOTO_FIRST ? "t" : ""}${i}.webp)`, backgroundSize: "cover", backgroundPosition: "center" };
  return {
    backgroundColor: coverGround(i),
    backgroundImage: `linear-gradient(180deg, transparent 40%, rgb(0 0 0 / ${photo || i >= PLAN_PHOTO_FIRST ? 0.3 : 0.38}) 100%), url(${photo ?? `/plan-covers/${i}.webp`})`,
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
        "relative h-[132px] w-[88px] shrink-0 rounded-[14px] transition-[transform,box-shadow] duration-200 active:scale-[0.96]",
        on ? "shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground)]" : "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14)] hover:scale-[1.02]",
      )}
      style={coverStyle(cover, null, true)}
    />
  );
}

// The backgrounds as they are shelved in Add background: each kind by its name's key, and its covers in order.
export const COVER_SHELVES: readonly { name: "chats.plan.photographic" | "chats.plan.illustrated" | "chats.plan.colours"; covers: number[] }[] = [
  { name: "chats.plan.photographic", covers: Array.from({ length: PLAN_COVERS - PLAN_PHOTO_FIRST }, (_, i) => PLAN_PHOTO_FIRST + i) },
  { name: "chats.plan.illustrated", covers: Array.from({ length: PLAN_ART }, (_, i) => i) },
  { name: "chats.plan.colours", covers: [...Array.from({ length: COVER_COLOURS.length - 1 }, (_, i) => PLAN_ART + 1 + i), PLAN_ART] },
];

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

// The colour a page takes from a photo (COVER_TINTS' sum, for a photo of its maker's own): the lower part averaged, a little
// richer, and dark enough for white words.
function tintOf(r: number, g: number, b: number): string {
  const mx = Math.max(r, g, b) / 255;
  const mn = Math.min(r, g, b) / 255;
  const d = mx - mn;
  let h = 0;
  if (d) {
    if (mx === r / 255) h = (((g - b) / 255 / d) % 6) * 60;
    else if (mx === g / 255) h = ((b - r) / 255 / d + 2) * 60;
    else h = ((r - g) / 255 / d + 4) * 60;
    if (h < 0) h += 360;
  }
  let sat = mx ? d / mx : 0;
  if (sat > 0.07) sat = Math.min(0.82, sat * 1.2 + 0.1);
  const v = Math.min(0.5, Math.max(0.3, mx));
  // HSV to HSL, for a colour CSS can read.
  const l = v * (1 - sat / 2);
  const sl = l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l);
  return `hsl(${Math.round(h)} ${Math.round(sl * 100)}% ${Math.round(l * 100)}%)`;
}

async function tintFromImage(url: string): Promise<string | null> {
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 8;
    canvas.height = 8;
    const g = canvas.getContext("2d");
    if (!g) return null;
    g.drawImage(img, 0, 0, 8, 8);
    const px = g.getImageData(0, 3, 8, 5).data;
    let r = 0;
    let gg = 0;
    let b = 0;
    for (let i = 0; i < px.length; i += 4) {
      r += px[i];
      gg += px[i + 1];
      b += px[i + 2];
    }
    const n = px.length / 4;
    return tintOf(r / n, gg / n, b / n);
  } catch {
    return null;
  }
}

// A plan's own photo for its background, opened with its key: a blob: address while the page is open (null until then, or
// when there is none), and the colour the page takes from it. The small copy first, then the photo itself.
export function usePlanPhoto(planId: string, planKey: string | null | undefined, photoId: string | undefined): { url: string | null; tint: string | null } {
  const [url, setUrl] = useState<string | null>(null);
  const [tint, setTint] = useState<string | null>(null);
  useEffect(() => {
    setUrl(null);
    setTint(null);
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
      if (small) void tintFromImage(u).then((c) => !gone && c && setTint(c));
    };
    void load(true).then(() => load(false)).catch(() => {});
    return () => {
      gone = true;
      for (const u of made) URL.revokeObjectURL(u);
    };
  }, [planId, planKey, photoId]);
  return { url, tint };
}

// "Wed 16 Sept, 6:00 pm" (with its end, "6:00 – 9:00 pm"): a day and a time on one line, the cover's line under a plan's name.
export function whenWords(time: PlanTime, locale: string, format: Formatters): string {
  return `${shortDay(time.start, locale)}, ${hoursWords(time, format)}`;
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
