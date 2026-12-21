"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { openBytes } from "@/lib/plans";
import { PLAN_ART, PLAN_COVERS, PLAN_COVER_COLOURS, PLAN_PHOTO_FIRST } from "@/lib/plan-rules";
import { initials } from "@/lib/format";
import { cn } from "@/lib/cn";
import { UserRound, type LucideIcon } from "lucide-react";
import { Avatar } from "./ui";
import { CHAT_HUES } from "@/lib/hues";
import type { PlanBody, PlanTime } from "@/lib/plans";
import type { Formatters } from "@/lib/i18n/format";

// The pieces a plan shows wherever it is: its cover (the sheet that makes it, its page, its card in a chat), its time in words,
// and a colour for each person answering. Kept small: a plan's page loads this and little else.

// A plan's backgrounds: colours (cover PLAN_ART and on) and photographs (PLAN_PHOTO_FIRST and on). The first eight numbers
// were drawn scenes, since taken out: a plan (or a board) that still names one wears the photograph or colour nearest it.
const WAS_DRAWN = [20, 25, 11, 10, 9, 24, 16, 17];
export const coverShown = (cover: number): number => (cover >= 0 && cover < PLAN_ART ? WAS_DRAWN[cover] : cover >= PLAN_ART && cover < PLAN_COVERS ? cover : PLAN_ART);

// The colour backgrounds, after the pictures (cover PLAN_ART and on), each three colours from its head to its foot: the first
// is the one a new plan wears until its maker chooses (rose into violet into indigo, as Apple Invites starts an invitation),
// then blue, green, orange, pink, purple, red and yellow.
export const COVER_COLOURS = PLAN_COVER_COLOURS;

// The colour a plan's page takes from each cover, as Apple Invites tints an invitation from its picture: the lower part of
// the picture averaged, a little richer, and dark enough for white words (the same sum the app does: PlanTint in Plans.kt).
const COVER_TINTS = ["#511780", "#173480", "#167a57", "#803517", "#801746", "#331780", "#801718", "#805417", "#80594d", "#4d3420", "#807e77", "#4b6880", "#80533e", "#2b134d", "#533921", "#4d2b13", "#735f49", "#4d3749", "#805a38", "#4d4b12", "#4d4322", "#4d3a2a", "#4d2b1d", "#163457", "#50551d", "#53471c", "#336661", "#5e3918", "#35194d", "#4d3f34", "#5b4935", "#4d2e25", "#4d301a", "#1e4156", "#4d3628", "#4d3644", "#571676", "#801730", "#172680", "#471780", "#701e14", "#115f49", "#181367", "#27364d"];
export const coverTint = (cover: number): string => COVER_TINTS[coverShown(cover) - PLAN_ART];
// Whether a cover is a picture kept with the site (an illustration or a photograph), not a colour.
export const coverIsPicture = (cover: number): boolean => coverShown(cover) >= PLAN_PHOTO_FIRST;
// The photographs' own deep colours, shown while each loads (scripts/plan-photos.mjs prints them).
const PHOTO_GROUNDS: readonly string[] = ["#776158", "#1c1a19", "#625a50", "#515b64", "#6b5045", "#1c1328", "#322519", "#0f0d0e", "#4f473e", "#1a1618", "#5e4c3a", "#3a3420", "#2e2c26", "#1e1a16", "#32261e", "#172534", "#32341d", "#383320", "#3a4741", "#2f2115", "#1f142c", "#413831", "#3a352e", "#1d1815", "#1a1716", "#283743", "#46352e", "#141317", "#432657", "#7b2e36", "#183376", "#4c2475", "#58140d", "#104c37", "#2a1f58", "#2f3740"];
const coverGround = (i: number): string => PHOTO_GROUNDS[i - PLAN_PHOTO_FIRST] ?? "#2a2a30";

// `photo`: the address of the plan's own photo, opened in this page (a blob: address), worn in place of the cover's picture.
export function coverStyle(cover: number, photo?: string | null, small = false): CSSProperties {
  const i = coverShown(cover);
  const colours = photo ? undefined : COVER_COLOURS[i - PLAN_ART];
  if (colours) return { backgroundColor: colours[1], backgroundImage: `linear-gradient(180deg, ${colours[0]}, ${colours[1]} 52%, ${colours[2]})` };
  // A shelf's small tile wears the small copy and no shade (there are no words on it).
  if (small) return { backgroundColor: coverGround(i), backgroundImage: `url(/plan-covers/t${i}.webp)`, backgroundSize: "cover", backgroundPosition: "center" };
  return {
    backgroundColor: coverGround(i),
    backgroundImage: `linear-gradient(180deg, transparent 40%, rgb(0 0 0 / 0.3) 100%), url(${photo ?? `/plan-covers/${i}.webp`})`,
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

// The backgrounds as they are shelved in Add background: each kind by its name's key, and its covers in order. The
// photographs are shelved by the sort of plan they suit (their numbers are the order they were added in, not this one).
export const COVER_SHELVES: readonly { name: "chats.plan.shelfParty" | "chats.plan.shelfFood" | "chats.plan.shelfOutdoors" | "chats.plan.shelfFun" | "chats.plan.shelfGradients" | "chats.plan.colours"; covers: number[] }[] = [
  { name: "chats.plan.shelfParty", covers: [16, 19, 18, 30, 25, 22, 21, 33, 41, 43] },
  { name: "chats.plan.shelfFood", covers: [17, 26, 38, 39, 32] },
  { name: "chats.plan.shelfOutdoors", covers: [20, 28, 23, 34, 24, 37, 31] },
  { name: "chats.plan.shelfFun", covers: [29, 35, 36, 40, 27, 42] },
  // Soft lights of colour run together (work/covers/grad.mjs draws them; kept as pictures, like the photographs).
  { name: "chats.plan.shelfGradients", covers: [44, 45, 46, 47, 48, 49, 50, 51] },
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

export async function tintFromImage(url: string): Promise<string | null> {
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
export function usePlanPhoto(planId: string, planKey: string | null | undefined, photoId: string | undefined, smallOnly = false): { url: string | null; tint: string | null } {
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
    void load(true).then(() => (smallOnly ? undefined : load(false))).catch(() => {});
    return () => {
      gone = true;
      for (const u of made) URL.revokeObjectURL(u);
    };
  }, [planId, planKey, photoId, smallOnly]);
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

// A person's face on a plan: their photo when the plan carries one, their initials on their colour, and for a name with no
// letters to take, a plain figure rather than an empty circle.
export function PlanFace({ name, hue, photo, size }: { name: string; hue: number; photo?: string | null; size: number }) {
  if (photo) {
    return (
      <span className="relative block shrink-0 overflow-hidden rounded-full bg-white/10" style={{ width: size, height: size }} data-plan-face="photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" draggable={false} className="size-full object-cover" />
      </span>
    );
  }
  if (!initials(name).trim()) {
    return (
      <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-white/16 text-white" style={{ width: size, height: size }} data-plan-face="figure">
        <UserRound size={Math.round(size * 0.56)} strokeWidth={1.8} />
      </span>
    );
  }
  return <Avatar name={name} hue={hue} size={size} />;
}

// Where each face sits when several are gathered, as an iPhone gathers a group's faces at the top of its conversation: two
// on a slant, three in a triangle, four in a square, five in a ring, and from six one in the middle with the rest round it.
// Each is [x, y, width], in parts of the gathering's own width, from its middle. (Plans.kt faceCluster has the same.)
export function clusterLayout(n: number): readonly (readonly [number, number, number])[] {
  const ring = (count: number, radius: number, d: number, from = -90) => Array.from({ length: count }, (_, k) => [radius * Math.cos(((from + (360 / count) * k) * Math.PI) / 180), radius * Math.sin(((from + (360 / count) * k) * Math.PI) / 180), d] as const);
  if (n <= 1) return [[0, 0, 0.6]];
  if (n === 2) return [[-0.17, -0.13, 0.5], [0.2, 0.17, 0.42]];
  if (n === 3) return [[0, -0.2, 0.44], [-0.24, 0.2, 0.4], [0.24, 0.2, 0.4]];
  if (n === 4) return [[-0.21, -0.21, 0.39], [0.21, -0.21, 0.39], [-0.21, 0.21, 0.39], [0.21, 0.21, 0.39]];
  if (n === 5) return ring(5, 0.3, 0.33);
  if (n === 6) return [[0, 0, 0.36], ...ring(5, 0.355, 0.27)];
  return [[0, 0, 0.34], ...ring(6, 0.355, 0.26)];
}
export const CLUSTER_MAX = 7;

// A tile's heading, the same on every tile that holds things (times, the place, things to bring, questions, photos, costs):
// the kind's mark in a small round and its name, at the start; the tiles about people (the host, who's coming) are centred.
export function TileHead({ id, icon: Icon, children, end, className }: { id?: string; icon: LucideIcon; children: ReactNode; end?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-white/14">
        <Icon size={15} strokeWidth={2.1} />
      </span>
      <h2 id={id} className="min-w-0 flex-1 truncate text-[15px] font-semibold text-(--plan-accent)">
        {children}
      </h2>
      {end}
    </div>
  );
}
