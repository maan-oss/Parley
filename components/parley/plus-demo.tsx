"use client";

// What each Plus benefit does, shown by using it: a phone with Parley on it, a finger on the phone, and a camera that goes in to
// what is being tapped and back out to what it changed. One timeline each (SCENES), drawn by the page at the screen's own rate
// and only while it can be seen. Under reduced motion it stands at the moment that shows the benefit (`rest`).
// The phone is always close, running off one edge of its panel; each benefit has its own colours behind it, with slow sparkles, and
// what happens on the phone bursts out past its edge (STAGE). The app has the same scenes: ui/settings/PlusDemo.kt.

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { BellOff, ChevronLeft, Ellipsis, Mic, Phone, PhoneOff, Pin, Plus, Search, Smile, Users, Video } from "lucide-react";
import { findWallpaper } from "@/lib/look";
import { stickerSrc } from "@/lib/stickers";
import { cn } from "@/lib/cn";
import type { PerkKey } from "./plus-perks";
import { useT } from "./i18n";
import { Avatar, usePrefersReducedMotion } from "./ui";
import { useInView } from "./plus-showcase";
import { MovingFace } from "./plus-deck";
import { CoverTile } from "./cover-tile";

// The phone's own size; the camera's numbers are in it.
const W = 300;
const H = 612;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => { const x = clamp(v); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };
const out = (v: number) => 1 - (1 - clamp(v)) ** 3;
const spring = (v: number) => (v <= 0 ? 0 : 1 - Math.exp(-6.5 * v) * Math.cos(8.5 * v));
/** From 0 to 1 over `d` seconds from `a`, and back to 0 from `b` when there is one. */
const during = (t: number, a: number, b = Infinity, d = 0.4, f = ease) => f((t - a) / d) * (1 - ease((t - b) / 0.35));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type Cam = [at: number, x: number, y: number, zoom: number];
type Touch = [at: number, x: number, y: number, hold?: number];
type Find = (name: string) => HTMLElement | null;
type Scene = { len: number; rest: number; cam: Cam[]; touch: Touch[]; view: (p: { t: ReturnType<typeof useT> }) => ReactNode; draw: (t: number, $: Find) => void };

const put = (el: HTMLElement | null, { o, x = 0, y = 0, s = 1, r = 0 }: { o?: number; x?: number; y?: number; s?: number; r?: number }) => {
  if (!el) return;
  if (o !== undefined) el.style.opacity = o.toFixed(3);
  el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})${r ? ` rotate(${r.toFixed(2)}deg)` : ""}`;
};

// ----- Around the phone -----

type Burst = [at: number, x: number, y: number, kind: "paper" | "star" | "note" | string, many?: number];
/** Behind each: two colours, corner to corner, and what bursts out of the phone. */
const STAGE: Partial<Record<PerkKey, { from: string; to: string; bursts?: Burst[] }>> = {
  stickers: { from: "#6f6bf2", to: "#e36fc9", bursts: [[2.75, 214, 476, "paper", 26]] },
  moving: { from: "#2f8fe8", to: "#7fdde0", bursts: [[2.15, 150, 104, "star", 16]] },
  colours: { from: "#f08a4b", to: "#e5528f", bursts: [[1.32, 105, 548, "#2A7A84", 12], [3.42, 150, 548, "#B04A26", 12], [4.62, 240, 548, "#A43D78", 12]] },
  ringtones: { from: "#4f56e8", to: "#b070f0", bursts: [[2.95, 150, 150, "note", 8], [4.05, 150, 150, "note", 8], [5.15, 150, 150, "note", 8]] },
  lists: { from: "#14a394", to: "#4c9bf0" },
  pins: { from: "#f2a33a", to: "#ee6459", bursts: [[2.2, 284, 196, "star", 12], [4.3, 284, 196, "star", 12]] },
  portrait: { from: "#f07fb0", to: "#9078f2", bursts: [[1.4, 150, 88, "star", 16]] },
  focus: { from: "#3f62e6", to: "#43b9e6" },
  reactions: { from: "#388eea", to: "#5fd0dc", bursts: [[3.55, 44, 328, "💯", 14]] },
  tags: { from: "#2fa56e", to: "#94cf58" },
  // A browser tab's, so only the website has it.
  icon: { from: "#8a63ee", to: "#43a6ee", bursts: [[1.3, 150, 306, "star", 12]] },
};
const CLOSE = 0.86;
const NEAR = 0.81;
const PAPER = ["#ffd54a", "#ff6b6b", "#4dd0a5", "#5aa9ff", "#ffffff", "#c58bff"];
const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

function star(g: CanvasRenderingContext2D, r: number) {
  g.beginPath();
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); g.quadraticCurveTo(0, 0, Math.cos(a + Math.PI / 2) * r, Math.sin(a + Math.PI / 2) * r); }
  g.fill();
}
/** The sparkles behind the phone: each leaves the middle slowly, and twinkles. */
function dust(g: CanvasRenderingContext2D, w: number, h: number, time: number) {
  g.fillStyle = "#fff";
  for (let i = 0; i < 34; i++) {
    const life = 5 + rnd(i, 1) * 5, k = (time / life + rnd(i, 2)) % 1, a = rnd(i, 3) * Math.PI * 2, far = (0.28 + k * 0.5) * Math.max(w, h);
    g.save(); g.globalAlpha = Math.sin(k * Math.PI) * (0.3 + 0.5 * rnd(i, 4)); g.translate(w / 2 + Math.cos(a) * far, h / 2 + Math.sin(a) * far * 0.8); g.rotate(rnd(i, 5) * 0.6);
    star(g, 2 + rnd(i, 6) * 4.5); g.restore();
  }
}
/** What bursts out of the phone, in the phone's own measure. */
function burst(g: CanvasRenderingContext2D, [at, x, y, kind, many = 14]: Burst, time: number) {
  const n = time - at;
  if (n < 0 || n > 1.7) return;
  for (let i = 0; i < many; i++) {
    const a = -Math.PI / 2 + (rnd(i, 7) - 0.5) * (kind === "note" ? 2.6 : Math.PI * 2), v = (kind === "note" ? 90 : 130) + rnd(i, 8) * 190, go = (1 - Math.exp(-2.6 * n)) / 2.6, size = 0.7 + rnd(i, 9) * 0.7;
    g.save();
    g.globalAlpha = clamp(n / 0.08) * (1 - ease((n - 0.95 - rnd(i, 10) * 0.35) / 0.4));
    g.translate(x + Math.cos(a) * v * go, y + Math.sin(a) * v * go + (kind === "note" ? 0 : 60 * n * n));
    if (kind === "paper") { g.rotate(rnd(i, 11) * 6 + n * 5); g.scale(1, Math.cos(n * 9 + i)); g.fillStyle = PAPER[i % PAPER.length]; g.fillRect(-5 * size, -3 * size, 10 * size, 6 * size); }
    else if (kind === "star") { g.rotate(rnd(i, 11) + n); g.fillStyle = "#fff"; star(g, 9 * size * (1 - 0.4 * clamp(n))); }
    else if (kind[0] === "#") { g.fillStyle = kind; g.strokeStyle = "#fff"; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 6 * size, 0, 7); g.fill(); g.stroke(); }
    else { g.rotate((rnd(i, 11) - 0.5) * 0.9); g.font = `${Math.round((kind === "note" ? 20 : 22) * size)}px "Apple Color Emoji","Noto Color Emoji",sans-serif`; g.textAlign = "center"; g.fillStyle = "#fff"; g.fillText(kind === "note" ? (i % 2 ? "\u266A" : "\u266B") : kind, 0, 8); }
    g.restore();
  }
}

// ----- The parts of the phone's screen -----

const plain = (s: string) => s.replace(/\p{Extended_Pictographic}️?/gu, "").trim();

function Status() {
  return (
    <span className="absolute inset-x-0 top-0 z-[5] flex h-9 items-center justify-between px-6 text-[11.5px] font-semibold tabular-nums">
      9:41
      <span className="absolute top-[9px] left-1/2 h-[20px] w-[72px] -translate-x-1/2 rounded-full bg-black" />
      <span className="relative h-[9px] w-[18px] rounded-[3px] border border-current p-[1.5px]"><span className="block h-full w-3/4 rounded-[1px] bg-current" /></span>
    </span>
  );
}

function Wall({ id, name, className }: { id: string; name?: string; className?: string }) {
  return <span data-p={name} className={cn("absolute inset-0", className)} style={{ background: findWallpaper(id)?.preview ?? findWallpaper(id)?.css }} />;
}

function Head({ who, hue, children, name }: { who: string; hue: number; children?: ReactNode; name?: string }) {
  return (
    <span data-p={name} className="absolute inset-x-3 top-10 z-[4] flex h-11 items-center gap-2">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--surface) shadow-[0_2px_8px_-5px_rgb(0_0_0/0.5)]"><ChevronLeft size={19} /></span>
      <span className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-(--surface) ps-1 pe-3 shadow-[0_2px_8px_-5px_rgb(0_0_0/0.5)]">
        {children ?? <Avatar name={who} hue={hue} size={32} />}
        <span className="truncate text-[13.5px] font-semibold">{who}</span>
      </span>
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--surface) shadow-[0_2px_8px_-5px_rgb(0_0_0/0.5)]"><Video size={18} strokeWidth={1.9} /></span>
    </span>
  );
}

function Said({ mine, children, name, style }: { mine?: boolean; children: ReactNode; name?: string; style?: CSSProperties }) {
  return (
    <span data-p={name} className={cn("relative block max-w-[78%] rounded-[18px] px-3 py-[7px] text-[13px] leading-[1.3]", mine ? "self-end rounded-ee-[5px] bg-(--bubble-out) text-(--bubble-out-text)" : "self-start rounded-es-[5px] bg-(--bubble-in)")} style={style}>
      {children}
    </span>
  );
}

function Composer({ mark }: { mark?: ReactNode }) {
  const t = useT();
  return (
    <span className="absolute inset-x-3 bottom-5 z-[4] flex items-center gap-2">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--surface)"><Plus size={18} /></span>
      <span className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full bg-(--surface) px-3 text-[13px] text-muted-foreground">
        <Smile size={18} strokeWidth={1.8} className="shrink-0" />
        <span className="truncate">{mark ?? t("thread.composer.placeholder")}</span>
      </span>
      <span className="metal grid size-10 shrink-0 place-items-center rounded-full"><Mic size={17} strokeWidth={2} /></span>
    </span>
  );
}

// The people on the phone. Names, not words to translate.
const PEOPLE: [string, number][] = [["Maya Chen", 312], ["Design team", 208], ["Jonas Weber", 28], ["Mum", 352], ["Priya Nair", 158], ["Football", 96], ["Leo Martin", 262]];
const ROW = 60;
const LIST_TOP = 166;

function Line({ i, name, children, end }: { i: number; name?: string; children?: ReactNode; end?: ReactNode }) {
  const t = useT();
  const [who, hue] = PEOPLE[i];
  const said = [t("settings.appearance.previewIn"), t("settings.plus.previewIn"), t("settings.plus.previewOut"), t("settings.appearance.previewOut"), t("settings.plus.previewIn"), t("settings.appearance.previewIn"), t("settings.plus.previewOut")];
  return (
    <span data-p={name ?? `row${i}`} className="absolute inset-x-0 flex h-[60px] items-center gap-3 bg-background px-4" style={{ top: LIST_TOP + i * ROW }}>
      <Avatar name={who} hue={hue} size={42} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5"><span className="truncate text-[14px] font-semibold">{who}</span>{children}</span>
        <span className="block truncate text-[12.5px] text-muted-foreground">{plain(said[i])}</span>
      </span>
      {end}
    </span>
  );
}

function ListTop({ under }: { under?: ReactNode }) {
  const t = useT();
  return (
    <span className="absolute inset-x-0 top-0 z-[3] block h-[166px] bg-background">
      <span className="absolute start-4 top-11 text-[25px] font-bold tracking-[-0.02em]">{t("chats.nav.chats")}</span>
      <span className="absolute end-4 top-11 grid size-9 place-items-center rounded-full bg-(--surface)"><Ellipsis size={17} /></span>
      <span className="absolute inset-x-4 top-[88px] flex h-9 items-center gap-2 rounded-full bg-(--surface) px-3 text-muted-foreground"><Search size={14} /></span>
      <span className="absolute inset-x-4 top-[133px] flex h-7 items-center gap-1.5">{under}</span>
    </span>
  );
}

const Chip = ({ on, children, name }: { on?: boolean; children: ReactNode; name?: string }) => (
  <span data-p={name} className={cn("grid h-7 place-items-center rounded-full px-3 text-[12px] font-medium whitespace-nowrap", on ? "metal" : "bg-(--surface)")}>{children}</span>
);

const Tag = ({ name, hue, children }: { name?: string; hue: number; children: ReactNode }) => (
  <span data-p={name} className="shrink-0 rounded-full px-1.5 py-px text-[10px] leading-[15px] font-semibold" style={{ background: `hsl(${hue} 70% 50% / 0.16)`, color: `hsl(${hue} 60% 38%)` }}>{children}</span>
);

function Tray({ name, children, className }: { name: string; children: ReactNode; className?: string }) {
  return <span data-p={name} className={cn("absolute inset-x-0 bottom-0 z-[6] block rounded-t-[28px] bg-background shadow-[0_-12px_30px_-20px_rgb(0_0_0/0.5)]", className)}>{children}</span>;
}

// ----- The scenes -----

const STICKERS = ["plus-hi", "plus-laughing", "plus-partyFace", "plus-inLove", "plus-cool", "plus-starStruck", "plus-bao-hi", "plus-bao-laughing", "plus-kiko-hi", "plus-kiko-cool", "plus-kiko-balloon", "plus-kiko-hug"];
const sticker = (id: string) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src={stickerSrc(id, true)} alt="" draggable={false} className="size-full object-contain" />
);

const COLOUR_TURNS = ["ink", "tide", "ember", "fern", "rose"] as const;
const DOT: Record<string, string> = { ink: "#2b2925", tide: "#2a7a84", ember: "#b04a26", fern: "#4d7337", rose: "#a43d78" };
const WALLS = ["plus-dawn", "plus-lagoon", "plus-blossom"];
const MINE = ["🔥", "👏", "🥹", "💯", "🫶", "👀"];
const THEIRS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

const SCENES: Partial<Record<PerkKey, Scene>> = {
  // The smiley, the tray, one sticker, and it lands big in the chat.
  stickers: {
    len: 6.4, rest: 4.4,
    cam: [[0, 150, 306, 0], [0.6, 150, 484, 1.15], [3, 150, 452, 1.15], [5.3, 150, 306, 0]],
    touch: [[1.0, 76, 572], [2.3, 186, 408]],
    view: ({ t }) => (
      <>
        <Wall id="plus-dawn" /><Status /><Head who="Maya Chen" hue={312} />
        <span data-p="chat" className="absolute inset-x-3 bottom-[76px] flex flex-col gap-1.5">
          <Said>{plain(t("settings.appearance.previewIn"))}</Said>
          <span data-p="sent" className="block size-[128px] self-end">{sticker("plus-partyFace")}</span>
        </span>
        <Composer />
        <Tray name="tray" className="h-[256px] p-3 pt-4"><span className="grid grid-cols-4 gap-2">{STICKERS.map((id, i) => <span key={id} data-p={i === 2 ? "pick" : undefined} className="block aspect-square p-1">{sticker(id)}</span>)}</span></Tray>
      </>
    ),
    draw: (t, $) => {
      const open = during(t, 1.15, 2.55, 0.5, out);
      put($("tray"), { y: (1 - open) * 262 });
      put($("chat"), { y: mix(136, 0, out((t - 2.6) / 0.45)) - open * 184 });
      put($("pick"), { s: 1 - 0.14 * during(t, 2.3, 2.45, 0.1) });
      put($("sent"), { o: clamp((t - 2.65) / 0.1), s: spring((t - 2.65) / 0.8), r: Math.sin(Math.max(0, t - 3.2) * 5) * 5 * during(t, 3.2, 5.2) });
    },
  },
  // A picture that moves: the row in the list, then the chat it opens, its picture alive at the top.
  moving: {
    len: 6, rest: 3.4,
    cam: [[0, 150, 306, 0], [0.6, 150, 262, 1.15], [2.1, 150, 146, 1.3], [4.3, 150, 306, 0]],
    touch: [[1.7, 150, 196]],
    view: ({ t }) => (
      <>
        <span className="absolute inset-0 bg-background" /><ListTop under={<><Chip on>{t("chats.filter.all")}</Chip><Chip>{t("chats.filter.unread")}</Chip></>} />
        {[1, 2, 3, 4, 5, 6].map((i) => <Line key={i} i={i} />)}
        <span className="absolute inset-x-0 flex h-[60px] items-center gap-3 bg-background px-4" style={{ top: LIST_TOP }}>
          <MovingFace on className="size-[42px] shrink-0" />
          <span className="min-w-0"><span className="block text-[14px] font-semibold">Maya Chen</span><span className="block truncate text-[12.5px] text-muted-foreground">{plain(t("settings.appearance.previewIn"))}</span></span>
        </span>
        <span data-p="chat" className="absolute inset-0 z-[4] block overflow-hidden">
          <Wall id="plus-moss" />
          <span className="absolute inset-x-0 top-12 flex flex-col items-center">
            <span data-p="face" className="block rounded-full shadow-[0_0_0_3px_var(--surface)]"><MovingFace on className="size-[104px]" /></span>
            <span className="mt-2 rounded-full bg-(--surface) px-3.5 py-1 text-[13.5px] font-semibold">Maya Chen</span>
          </span>
          <span className="absolute inset-x-3 bottom-[76px] flex flex-col gap-1.5"><Said>{plain(t("settings.appearance.previewIn"))}</Said><Said mine>{plain(t("settings.appearance.previewOut"))}</Said></span>
          <Composer />
        </span>
        <Status />
      </>
    ),
    draw: (t, $) => {
      const k = during(t, 1.85, 5.1, 0.5);
      put($("chat"), { x: (1 - k) * (W + 10) });
      put($("face"), { s: 0.5 + 0.5 * spring((t - 2) / 0.8) });
    },
  },
  // The home screen: the same app, in another icon at each tap.
  icon: {
    len: 6.6, rest: 3,
    cam: [[0, 150, 306, 0], [0.5, 150, 233, 1.6], [5, 150, 306, 0]],
    touch: [[1.2, 156, 236], [2.4, 156, 236], [3.6, 156, 236]],
    view: () => (
      <>
        <Wall id="plus-lagoon" /><Status />
        <span className="absolute inset-x-6 top-[88px] grid grid-cols-3 gap-x-7 gap-y-8">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="flex flex-col items-center gap-2">
              {i === 4 ? (
                <span data-p="icon" className="relative block size-[62px]">
                  {["default", "neon", "clay", "velvet"].map((id, k) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={id} data-p={`icon${k}`} src={id === "default" ? "/icon-192.png" : `/plus-icons/${id}-192.png`} alt="" className="absolute inset-0 size-full rounded-[16px]" />
                  ))}
                </span>
              ) : <span className="block size-[62px] rounded-[16px] bg-white/35 dark:bg-white/15" />}
              <span className={cn("h-3 rounded-full text-[10.5px] leading-3 font-medium", i !== 4 && "w-9 bg-white/35 dark:bg-white/15")}>{i === 4 ? "Parley" : ""}</span>
            </span>
          ))}
        </span>
      </>
    ),
    draw: (t, $) => {
      const at = [1.3, 2.5, 3.7];
      let n = 0;
      for (const a of at) if (t > a) n++;
      if (t > 5.6) n = 0;
      for (let k = 0; k < 4; k++) put($(`icon${k}`), { o: k === n ? 1 : 0 });
      const since = n ? t - at[n - 1] : 9;
      put($("icon"), { s: 1 + 0.16 * Math.exp(-since * 5) * Math.sin(since * 14) });
    },
  },
  // A colour tapped, and the whole chat takes it; then another.
  colours: {
    len: 7.2, rest: 2.6,
    cam: [[0, 150, 306, 0], [0.5, 150, 476, 1.15], [2, 150, 440, 1.22], [2.9, 150, 476, 1.15], [4.9, 150, 440, 1.22], [5.9, 150, 306, 0]],
    touch: [[1.2, 105, 548], [3.3, 150, 548], [4.5, 240, 548]],
    view: ({ t }) => (
      <span data-p="tint" className="absolute inset-0 block"><span data-chat-bubble="plain" className="absolute inset-0 block">
        <span className="absolute inset-0 bg-background" /><Status /><Head who="Maya Chen" hue={312} />
        <span className="absolute inset-x-3 bottom-[152px] flex flex-col gap-1.5">
          <Said>{plain(t("settings.appearance.previewIn"))}</Said><Said mine>{plain(t("settings.appearance.previewOut"))}</Said><Said>{plain(t("settings.plus.previewIn"))}</Said><Said mine>{plain(t("settings.plus.previewOut"))}</Said>
        </span>
        <Tray name="tray" className="h-[136px] pt-4">
          <span className="block text-center text-[13px] font-semibold">{t("settings.section.plusColour")}</span>
          <span className="mt-4 flex justify-center gap-[9px]">{COLOUR_TURNS.map((c, i) => <span key={c} className="relative grid size-[36px] place-items-center rounded-full" style={{ background: DOT[c] }}><span data-p={`ring${i}`} className="absolute -inset-[4px] rounded-full border-2 border-foreground" /></span>)}</span>
        </Tray>
      </span></span>
    ),
    draw: (t, $) => {
      const n = t > 7.05 ? 0 : t > 4.6 ? 4 : t > 3.4 ? 2 : t > 1.3 ? 1 : 0;
      const el = $("tint");
      if (el) {
        const c = COLOUR_TURNS[n];
        if (c === "ink") delete el.dataset.plusTheme;
        else if (el.dataset.plusTheme !== c) el.dataset.plusTheme = c;
      }
      for (let i = 0; i < 5; i++) put($(`ring${i}`), { o: i === n ? 1 : 0, s: i === n ? 1 : 0.8 });
    },
  },
  // A ringtone chosen from its cover, then the call that rings with it.
  ringtones: {
    len: 6.8, rest: 4.2,
    cam: [[0, 150, 306, 0], [0.6, 150, 236, 1.2], [2.5, 150, 188, 1.2], [4.3, 150, 306, 0]],
    touch: [[1.3, 150, 250]],
    view: ({ t }) => (
      <>
        <span className="absolute inset-0 bg-background" /><Status />
        <span className="absolute inset-x-4 top-12 text-[22px] font-bold tracking-[-0.02em]">{t("settings.ringtone.title")}</span>
        <span className="absolute inset-x-4 top-[98px] grid grid-cols-3 gap-2.5">
          {(["marimba", "orbit", "kite", "harbour", "lantern", "pebbles", "parade", "carnival", "murmur"] as const).map((id, i) => (
            <span key={id} data-p={i === 4 ? "cover" : undefined} className="relative block aspect-square overflow-hidden rounded-[20px]"><CoverTile id={id} playing={i === 4} /></span>
          ))}
        </span>
        <span data-p="call" className="absolute inset-0 z-[5] block bg-[#12110f] text-white">
          <span className="absolute inset-x-0 top-[92px] flex flex-col items-center">
            <span className="relative grid size-[112px] place-items-center">
              {[0, 1, 2].map((i) => <span key={i} data-p={`wave${i}`} className="absolute inset-0 rounded-full border-2 border-white/60" />)}
              <span data-p="caller" className="block"><Avatar name="Maya Chen" hue={312} size={104} /></span>
            </span>
            <span className="mt-6 text-[22px] font-bold">Maya Chen</span>
          </span>
          <span className="absolute inset-x-12 bottom-14 flex justify-between">
            <span className="grid size-[60px] place-items-center rounded-full bg-[#e5372e]"><PhoneOff size={24} /></span>
            <span data-p="answer" className="grid size-[60px] place-items-center rounded-full bg-[#1fa35a]"><Phone size={24} /></span>
          </span>
        </span>
      </>
    ),
    draw: (t, $) => {
      put($("cover"), { s: 1 - 0.07 * during(t, 1.3, 1.45, 0.1) + 0.08 * during(t, 1.5, 2.6, 0.3) });
      const k = during(t, 2.55, 6.1, 0.45);
      put($("call"), { o: clamp(k * 2), y: (1 - k) * 60 });
      for (let i = 0; i < 3; i++) { const q = ((Math.max(0, t - 2.8) + i * 0.5) % 1.5) / 1.5; put($(`wave${i}`), { o: (1 - q) * 0.8 * k, s: 1 + q * 0.75 }); }
      const buzz = t > 2.9 && t < 6 && (t * 1) % 1.1 < 0.55 ? Math.sin(t * 70) : 0;
      put($("caller"), { x: buzz * 1.6 }); put($("answer"), { r: buzz * 9 });
    },
  },
  // A folder's background chosen once, and every chat in it opens with it.
  lists: {
    len: 7, rest: 4.6,
    cam: [[0, 150, 306, 0], [0.6, 150, 226, 1.15], [2.4, 150, 146, 1.15], [5, 150, 306, 0]],
    touch: [[1.3, 150, 262]],
    view: ({ t }) => (
      <>
        <span className="absolute inset-0 bg-background" /><Status />
        <span className="absolute inset-x-4 top-12 text-[22px] font-bold tracking-[-0.02em]">{t("chats.folders.edit")}</span>
        <span className="absolute inset-x-4 top-[92px] flex h-14 items-center gap-2 rounded-[20px] bg-(--surface) px-4 text-[15px] font-semibold"><Users size={18} />{t("chats.filter.favorites")}</span>
        <span className="absolute inset-x-4 top-[164px] text-[13px] font-semibold text-muted-foreground">{t("settings.plus.listTheme")}</span>
        <span className="absolute inset-x-4 top-[190px] grid grid-cols-3 gap-2.5">{WALLS.map((id, i) => <span key={id} className="relative block h-[136px] overflow-hidden rounded-[18px]"><Wall id={id} /><span data-p={`pick${i}`} className="absolute inset-0 rounded-[18px] border-[3px] border-foreground" /></span>)}</span>
        {[3, 0, 2].map((p, i) => (
          <span key={p} data-p={`chat${i}`} className="absolute inset-0 z-[5] block overflow-hidden rounded-[30px]">
            <Wall id="plus-lagoon" /><Status /><Head who={PEOPLE[p][0]} hue={PEOPLE[p][1]} />
            <span className="absolute inset-x-3 top-[100px] flex flex-col gap-1.5"><Said>{plain(t(i === 1 ? "settings.plus.previewIn" : "settings.appearance.previewIn"))}</Said><Said mine>{plain(t(i === 1 ? "settings.plus.previewOut" : "settings.appearance.previewOut"))}</Said></span>
            <Composer />
          </span>
        ))}
      </>
    ),
    draw: (t, $) => {
      for (let i = 0; i < 3; i++) put($(`pick${i}`), { o: i === 1 ? during(t, 1.35, 6.4, 0.15) : 0 });
      const on = [2.4, 3.5, 4.6];
      for (let i = 0; i < 3; i++) { const k = during(t, on[i], 6.2, 0.5); const back = i < 2 ? during(t, on[i + 1], Infinity, 0.5) : 0; put($(`chat${i}`), { o: k > 0 ? 1 : 0, x: (1 - k) * (W + 8) - back * 70, s: 1 - back * 0.05 }); }
    },
  },
  // Held, pinned, and up it goes; again, and the top of the list fills.
  pins: {
    len: 7.4, rest: 5.2,
    cam: [[0, 150, 306, 0], [0.5, 150, 392, 1.15], [1.9, 150, 264, 1.15], [2.9, 150, 404, 1.15], [4, 150, 264, 1.15], [5.6, 150, 306, 0]],
    touch: [[1.1, 120, 376, 0.5], [3.3, 120, 436, 0.4]],
    view: ({ t }) => (
      <>
        <span className="absolute inset-0 bg-background" /><Status /><ListTop under={<><Chip on>{t("chats.filter.all")}</Chip><Chip>{t("chats.filter.unread")}</Chip></>} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Line key={i} i={i} end={<span data-p={`pin${i}`} className="text-muted-foreground"><Pin size={15} className="rotate-45" /></span>} />)}
      </>
    ),
    draw: (t, $) => {
      // Where each row stands: three pinned already, then the fourth and the fifth come up over them.
      const a = during(t, 1.75, 6.7, 0.55), b = during(t, 3.85, 6.7, 0.55);
      const order = (i: number) => (i === 3 ? mix(3, 0, a) + b * (a > 0.5 ? 1 : 0) : i === 4 ? mix(4, 0, b) : i < 3 ? i + a + b : i);
      for (let i = 0; i < 7; i++) {
        const lift = i === 3 ? during(t, 1.2, 2.2, 0.3) : i === 4 ? during(t, 3.4, 4.3, 0.3) : 0;
        const el = $(`row${i}`);
        put(el, { y: (order(i) - i) * ROW, s: 1 + lift * 0.035 });
        if (el) { el.style.zIndex = lift > 0.02 ? "2" : "1"; el.style.boxShadow = lift > 0.02 ? `0 14px 30px -16px rgb(0 0 0 / ${(lift * 0.5).toFixed(2)})` : "none"; }
        put($(`pin${i}`), { o: i < 3 ? 1 : i === 3 ? during(t, 1.65, 6.7, 0.2) : i === 4 ? during(t, 3.75, 6.7, 0.2) : 0 });
      }
    },
  },
  // The bar at the top of a chat becomes their picture, large; its call key opens into voice and video.
  portrait: {
    len: 6.4, rest: 3,
    cam: [[0, 150, 306, 0], [0.5, 150, 142, 1.15], [2.5, 188, 112, 1.4], [3.9, 150, 142, 1.15], [4.8, 150, 306, 0]],
    touch: [[1.1, 130, 62], [2.9, 232, 62]],
    view: ({ t }) => (
      <>
        <Wall id="plus-blossom" /><Status />
        <Head who="Maya Chen" hue={312} name="bar" />
        <span data-p="big" className="absolute inset-x-3 top-10 z-[4] block">
          <span className="absolute start-0 top-0 grid size-10 place-items-center rounded-full bg-(--surface)"><ChevronLeft size={19} /></span>
          <span className="flex flex-col items-center"><span data-p="face" className="block rounded-full shadow-[0_0_0_3px_var(--surface)]"><Avatar name="Maya Chen" hue={312} size={92} /></span><span className="mt-2 rounded-full bg-(--surface) px-3.5 py-1 text-[13.5px] font-semibold">Maya Chen</span></span>
          <span data-p="keys" className="absolute end-[44px] top-0 block w-10 overflow-hidden rounded-[20px] bg-(--surface)"><span className="grid size-10 place-items-center"><Phone size={17} strokeWidth={1.9} /></span><span className="grid size-10 place-items-center"><Video size={18} strokeWidth={1.9} /></span></span>
          <span className="absolute end-0 top-0 grid size-10 place-items-center rounded-full bg-(--surface)"><Ellipsis size={17} /></span>
        </span>
        <span className="absolute inset-x-3 top-[196px] flex flex-col gap-1.5"><Said>{plain(t("settings.appearance.previewIn"))}</Said><Said mine>{plain(t("settings.appearance.previewOut"))}</Said></span>
        <Composer />
      </>
    ),
    draw: (t, $) => {
      const k = during(t, 1.2, 5.6, 0.4);
      put($("bar"), { o: 1 - k, y: -k * 8 }); put($("big"), { o: k });
      put($("face"), { s: 0.4 + 0.6 * (t < 5.6 ? spring((t - 1.2) / 0.8) : 1) });
      const el = $("keys"); if (el) el.style.height = `${40 + 42 * during(t, 3.0, 4.6, 0.4)}px`;
    },
  },
  // Work hours begin: a message from the folder alerts, another arrives without a sound.
  focus: {
    len: 8, rest: 3.2,
    cam: [[0, 150, 306, 0], [0.6, 150, 214, 1.15], [1.9, 150, 122, 1.18], [4, 150, 336, 1.15], [6.2, 150, 306, 0]],
    touch: [[3.2, 150, 62]],
    view: ({ t }) => (
      <>
        <span className="absolute inset-0 bg-background" /><Status />
        <ListTop under={<><Chip name="chip" on>{t("settings.mode.focus")} · 9:00–17:00</Chip><Chip>{t("chats.filter.all")}</Chip></>} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Line key={i} i={i} end={i === 3 ? <span data-p="quiet" className="flex items-center gap-1.5 text-muted-foreground"><BellOff size={15} /><span className="grid size-5 place-items-center rounded-full bg-foreground/15 text-[11px] font-semibold text-foreground">1</span></span> : undefined} />)}
        <span data-p="alert" className="absolute inset-x-3 top-10 z-[6] flex items-center gap-3 rounded-[22px] bg-background p-3 shadow-[0_18px_36px_-16px_rgb(0_0_0/0.45)]">
          <Avatar name="Design team" hue={208} size={38} />
          <span className="min-w-0"><span className="block text-[13.5px] font-semibold">Design team</span><span className="block truncate text-[12.5px] text-muted-foreground">{plain(t("settings.appearance.previewIn"))}</span></span>
        </span>
      </>
    ),
    draw: (t, $) => {
      put($("chip"), { o: 0.35 + 0.65 * during(t, 0.9, 7.4, 0.3), s: 0.92 + 0.08 * (t < 7 ? spring((t - 0.9) / 0.7) : 1) });
      const a = t < 3.4 ? spring((t - 2.1) / 0.8) : 1 - ease((t - 3.4) / 0.35);
      put($("alert"), { o: clamp(a * 2), y: (1 - a) * -90 });
      put($("quiet"), { o: during(t, 4.7, 7.3, 0.3), s: 0.6 + 0.4 * spring((t - 4.7) / 0.7) });
      const row = $("row3"); if (row) row.style.background = `color-mix(in oklab, var(--foreground) ${(6 * during(t, 4.6, 5.7, 0.25)).toFixed(2)}%, var(--background))`;
    },
  },
  // A message tapped twice: one's own six, and one of them lands on it.
  reactions: {
    len: 6.8, rest: 3.4,
    cam: [[0, 150, 306, 0], [0.5, 150, 284, 1.15], [1.6, 150, 262, 1.2], [3.6, 150, 300, 1.2], [5.3, 150, 306, 0]],
    touch: [[1.0, 110, 306, -0.3], [3.2, 207, 246]],
    view: ({ t }) => (
      <>
        <Wall id="plus-dawn" /><Status /><Head who="Maya Chen" hue={312} />
        <span data-p="dim" className="absolute inset-0 z-[4] bg-black/25" />
        <span data-p="held" className="absolute start-3 top-[286px] z-[5] flex w-[276px] flex-col">
          <Said name="word">{plain(t("settings.appearance.previewIn"))}</Said>
          <span data-p="mark" className="absolute start-3 top-[30px] grid h-6 min-w-9 place-items-center rounded-full bg-background px-1.5 text-[13px] shadow-[0_2px_6px_-3px_rgb(0_0_0/0.5)]">{MINE[3]}</span>
        </span>
        <span data-p="bar" className="absolute start-3 top-[224px] z-[6] flex h-[46px] items-center rounded-full bg-background px-1.5 shadow-[0_16px_34px_-16px_rgb(0_0_0/0.5)]">
          {MINE.map((e, i) => <span key={e} className="relative grid size-[42px] place-items-center text-[24px]"><span data-p={`old${i}`} className="absolute">{THEIRS[i]}</span><span data-p={`new${i}`} className="absolute">{e}</span></span>)}
        </span>
        <Composer />
      </>
    ),
    draw: (t, $) => {
      const open = during(t, 1.35, 3.6, 0.3);
      put($("dim"), { o: open }); put($("bar"), { o: clamp(open * 2), y: (1 - open) * 16, s: 0.8 + 0.2 * (t < 3.6 ? spring((t - 1.35) / 0.7) : open) });
      put($("word"), { s: 1 - 0.03 * during(t, 1.0, 1.4, 0.3) });
      for (let i = 0; i < 6; i++) {
        const k = spring((t - 2.0 - i * 0.09) / 0.6);
        put($(`old${i}`), { o: 1 - clamp(k * 1.4), y: -k * 14, s: 1 - clamp(k) * 0.4 });
        put($(`new${i}`), { o: clamp(k * 1.4), y: (1 - k) * 16, s: 0.5 + 0.5 * k + (i === 3 ? 0.35 * during(t, 3.15, 3.6, 0.12) : 0) });
      }
      put($("mark"), { o: clamp((t - 3.5) / 0.1) * (1 - ease((t - 6.2) / 0.3)), s: spring((t - 3.5) / 0.7) });
    },
  },
  // Each chat's folders come up beside its name.
  tags: {
    len: 6, rest: 3.4,
    cam: [[0, 150, 306, 0], [0.5, 150, 264, 1.15], [2.1, 150, 410, 1.15], [3.5, 150, 264, 1.15], [4.7, 150, 306, 0]],
    touch: [],
    view: ({ t }) => (
      <>
        <span className="absolute inset-0 bg-background" /><Status /><ListTop under={<><Chip on>{t("chats.filter.all")}</Chip><Chip>{t("chats.filter.favorites")}</Chip><Chip>{t("chats.filter.groups")}</Chip></>} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Line key={i} i={i}><Tag name={`tag${i}`} hue={[340, 215, 340, 340, 215, 130, 215][i]}>{[t("chats.filter.favorites"), t("chats.filter.groups"), t("chats.filter.favorites"), t("chats.filter.favorites"), t("chats.filter.personal"), t("chats.filter.groups"), t("chats.filter.personal")][i]}</Tag></Line>
        ))}
      </>
    ),
    draw: (t, $) => { for (let i = 0; i < 7; i++) put($(`tag${i}`), { o: clamp((t - 1.0 - i * 0.28) / 0.1) * (1 - ease((t - 5.5) / 0.3)), s: spring((t - 1.0 - i * 0.28) / 0.7) }); },
  },
};

export const hasDemo = (perk: PerkKey): boolean => !!SCENES[perk];

/** Where the camera stands at `t`: each stop is reached over 0.8 s, and the last one leads back to the first. A stop with no zoom is where
 *  it rests: the phone most of the panel wide, its top or its foot (whichever the benefit is at) just inside. */
function camera(cams: Cam[], t: number, height: number): [number, number, number] {
  const half = height / 2 / CLOSE;
  const home = (cams[1]?.[2] ?? 0) > H / 2 ? H + 24 - half : half - 24;
  const stop = ([, x, y, z]: Cam): [number, number, number] => (z ? [x, y, z * NEAR] : [W / 2, home, CLOSE]);
  let at = stop(cams[0]);
  for (const c of cams.slice(1)) { const k = ease((t - c[0]) / 0.8), to = stop(c); if (k > 0) at = [mix(at[0], to[0], k), mix(at[1], to[1], k), mix(at[2], to[2], k)]; }
  return at;
}

export function PlusDemo({ perk, height = 320, className }: { perk: PerkKey; height?: number; className?: string }) {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const shot = useRef<HTMLDivElement>(null);
  const finger = useRef<HTMLSpanElement>(null);
  const behind = useRef<HTMLCanvasElement>(null);
  const before = useRef<HTMLCanvasElement>(null);
  const scene = SCENES[perk];
  useEffect(() => {
    const root = shot.current;
    const box = ref.current;
    if (!root || !box || !scene) return;
    const kept = new Map<string, HTMLElement | null>();
    const $: Find = (n) => { if (!kept.has(n)) kept.set(n, root.querySelector<HTMLElement>(`[data-p="${n}"]`)); return kept.get(n) ?? null; };
    const bursts = STAGE[perk]?.bursts ?? [];
    const canvas = (c: HTMLCanvasElement | null) => {
      const g = c?.getContext("2d");
      if (!c || !g) return null;
      const d = Math.min(3, window.devicePixelRatio || 1), w = Math.round(box.clientWidth * d), h = Math.round(height * d);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.scale(d, d);
      return g;
    };
    // `all`: the sparkles' own clock, which never starts again.
    const frame = (time: number, all = time) => {
      const [x, y, z] = camera(scene.cam, time, height);
      const g = canvas(behind.current);
      if (g) dust(g, box.clientWidth, height, all);
      const f = bursts.length ? canvas(before.current) : null;
      if (f) { f.translate(box.clientWidth / 2 - x * z, height / 2 - y * z); f.scale(z, z); for (const b of bursts) burst(f, b, time); }
      root.style.transform = `translate(${(box.clientWidth / 2 - x * z).toFixed(2)}px, ${(height / 2 - y * z).toFixed(2)}px) scale(${z.toFixed(4)})`;
      scene.draw(time, $);
      // The finger: in a little before each tap, pressing, and away.
      let o = 0, fx = 0, fy = 0, press = 0;
      for (const [a, tx, ty, held = 0.12] of scene.touch) {
        // Under nothing: tapped twice, in that long.
        const hold = Math.abs(held);
        if (time < a - 0.45 || time > a + hold + 0.4) continue;
        o = clamp((time - a + 0.45) / 0.25) * (1 - clamp((time - a - hold - 0.1) / 0.25));
        const near = ease((time - a + 0.45) / 0.4);
        fx = tx + (1 - near) * 26; fy = ty + (1 - near) * 34;
        press = held < 0 ? Math.max(0, Math.sin(clamp((time - a + 0.06) / 0.16) * Math.PI), Math.sin(clamp((time - a - hold + 0.08) / 0.16) * Math.PI)) : clamp((time - a + 0.06) / 0.1) * (1 - clamp((time - a - hold) / 0.12));
      }
      put(finger.current, { o: o * 0.92, x: fx - 17, y: fy - 17, s: 1 - press * 0.24 });
    };
    if (reduce) { frame(scene.rest); return; }
    frame(0);
    if (!on) return;
    let id = 0;
    const began = performance.now();
    const step = (now: number) => { frame(((now - began) / 1000) % scene.len, (now - began) / 1000); id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [scene, perk, on, reduce, height, ref]);
  if (!scene) return null;
  const stage = STAGE[perk];
  return (
    <div ref={ref} dir="ltr" aria-hidden data-plus-demo={perk} data-keep-motion className={cn("relative w-full overflow-hidden rounded-[28px]", className)} style={{ height, background: `linear-gradient(135deg, ${stage?.from}, ${stage?.to})` }}>
      <canvas ref={behind} className="absolute inset-0 h-full w-full" />
      <div ref={shot} className="absolute top-0 left-0 origin-top-left will-change-transform" style={{ width: W, height: H }}>
        <div className="absolute -inset-[7px] rounded-[49px] bg-[#111] shadow-[0_18px_50px_-8px_rgb(0_0_0/0.45)]" />
        <div className="absolute inset-0 overflow-hidden rounded-[42px] bg-background text-start text-foreground" data-chat-bubble="plain">
          {scene.view({ t })}
          <span className="absolute bottom-[7px] left-1/2 z-[7] h-1 w-[104px] -translate-x-1/2 rounded-full bg-current opacity-60" />
          <span ref={finger} className="pointer-events-none absolute top-0 left-0 z-[9] block size-[34px] rounded-full border-2 border-white/90 bg-black/30 opacity-0 shadow-[0_3px_12px_rgb(0_0_0/0.35)]" />
        </div>
      </div>
      <canvas ref={before} className="pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}
