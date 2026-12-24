"use client";

// The top of the Plus page: a stack of cards, one for each thing Plus gives, turned by a swipe or by itself every few seconds,
// a tap opening that thing's drawer (PlusDeck). Each card is its own small moving picture made of the real thing: the sticker
// sets taking turns on their own grounds, a phone going through the looks, a chat turning through the bubble styles (in the
// reader's language), the icons, the colours, the ringtones' covers. Under reduced motion nothing moves by itself.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { animate } from "motion/react";
import { CheckCheck } from "lucide-react";
import { findWallpaper } from "@/lib/look";
import { PLUS_SETS, plusSetOf } from "@/lib/stickers";
import { THEME_DOTS } from "@/lib/plus-colours";
import { cn } from "@/lib/cn";
import { bubbleColourStyle } from "@/lib/bubbles";
import type { RingtoneName } from "@/lib/ringtones";
import { useI18n, useT } from "./i18n";
import { usePrefersReducedMotion } from "./ui";
import { Tail } from "./bubble-tail";
import { useCycle, useInView } from "./plus-showcase";
import { PERKS, iconSrc, type PerkKey } from "./plus-perks";
import { PlusStickerArt } from "./plus-sticker-art";
import { ArtSprite } from "./sticker-sprite";
import { PERK_ART } from "./plus-art";
import { CoverTile } from "./cover-tile";

// The order of the stack: what Plus is best known for first. Only what can be shown working: the chat lists and the pins,
// which were only a still picture each, are in the rows under it.
export const DECK: PerkKey[] = ["stickers", "moving", "bubbles", "icon", "colours", "portrait", "ringtones"];

// How long a card stays in front before the next one comes by itself.
const DEAL_MS = 4200;
// After a finger or the pointer has been on it, it waits this long before turning by itself again.
const REST_MS = 6000;

// The stack at the top of the Plus page: the front card one thing Plus gives, the next ones standing behind it, each a little
// smaller and its top showing over the one before. One number runs it all, how far along the stack it is: a finger moves it, and
// let go (or left alone) it goes on to the next whole card on one spring, painted straight onto the cards' transforms. The card in
// front goes off to the side, turning a little; the rest come forward as it does. A tap opens the card's drawer. Only the card in
// front plays; the ones behind it are drawn ready, still. The app's PlusDeck (PlusDeck.kt).
export function PlusDeck({ onOpen, keys = DECK, className, paused = false }: { onOpen: (key: PerkKey) => void; keys?: PerkKey[]; className?: string; paused?: boolean }) {
  const t = useT();
  const { dir } = useI18n();
  const sign = dir === "rtl" ? -1 : 1;
  const reduce = usePrefersReducedMotion();
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const n = keys.length;
  const [at, setAt] = useState(0);
  const p = useRef(0);
  const run = useRef<{ stop: () => void } | null>(null);
  const [resting, setResting] = useState(false);
  const mod = (x: number) => ((x % n) + n) % n;
  const paint = useCallback(
    (v: number) => {
      p.current = v;
      cards.current.forEach((el, i) => {
        if (!el) return;
        // How far behind the front this card stands: 0 in front, 1, 2 and 3 behind it, and under 0 as it goes off.
        let d = (((i - v) % n) + n) % n;
        if (d > n - 1) d -= n;
        el.style.zIndex = String(Math.round(100 - d * 10));
        const shade = el.lastElementChild as HTMLElement | null;
        if (d < 0) {
          const o = Math.min(1, -d);
          el.style.transform = `translate3d(${(-sign * o * 122).toFixed(2)}%, ${(o * 10).toFixed(2)}px, 0) rotate(${(-sign * o * 8).toFixed(2)}deg)`;
          el.style.opacity = o > 0.999 ? "0" : "1";
        } else {
          el.style.transform = `translate3d(0, ${(-13 * d).toFixed(2)}px, 0) scale(${(1 - 0.075 * d).toFixed(4)})`;
          el.style.opacity = Math.max(0, Math.min(1, 3 - d)).toFixed(3);
        }
        el.style.visibility = d > 3 ? "hidden" : "visible";
        if (shade) shade.style.opacity = Math.min(0.5, Math.max(0, d) * 0.2).toFixed(3);
      });
    },
    [n, sign],
  );
  useLayoutEffect(() => {
    paint(p.current);
    return () => run.current?.stop();
  }, [paint]);
  const go = useCallback(
    (to: number, velocity = 0) => {
      run.current?.stop();
      setAt((((Math.round(to) % n) + n) % n));
      if (reduce) return paint(to);
      run.current = animate(p.current, to, { type: "spring", stiffness: 190, damping: 25, velocity, restDelta: 0.0005, onUpdate: paint });
    },
    [n, paint, reduce],
  );
  // A finger or the pointer on the stack holds it still, and for a while after it lets go.
  const drag = useRef<{ id: number; x: number; from: number; w: number; moved: boolean; last: number; when: number; v: number } | null>(null);
  const swiped = useRef(false);
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    swiped.current = false;
    run.current?.stop();
    setResting(true);
    drag.current = { id: e.pointerId, x: e.clientX, from: p.current, w: e.currentTarget.clientWidth, moved: false, last: e.clientX, when: e.timeStamp, v: 0 };
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    if (!g.moved) {
      if (Math.abs(dx) < 6) return;
      g.moved = true;
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const dt = Math.max(1, e.timeStamp - g.when);
    g.v = 0.6 * g.v + 0.4 * ((-sign * (e.clientX - g.last)) / g.w / dt) * 1000;
    g.last = e.clientX;
    g.when = e.timeStamp;
    paint(g.from - (sign * dx) / g.w);
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    drag.current = null;
    const v = e.timeStamp - g.when > 90 ? 0 : g.v;
    go(g.moved && Math.abs(v) > 0.9 ? (v > 0 ? Math.floor(p.current) + 1 : Math.ceil(p.current) - 1) : Math.round(p.current), v);
  };
  useEffect(() => {
    if (!resting) return;
    const id = window.setTimeout(() => setResting(false), REST_MS);
    return () => window.clearTimeout(id);
  }, [resting, at]);
  // By itself, while it can be seen and nothing else wants it still.
  useEffect(() => {
    if (!seen || reduce || paused || resting || n < 2) return;
    const id = window.setTimeout(() => !drag.current && go(Math.round(p.current) + 1), DEAL_MS);
    return () => window.clearTimeout(id);
  }, [seen, reduce, paused, resting, at, n, go]);
  return (
    <div className={cn("flex w-full flex-col items-center", className)} data-plus-deck>
      <div
        ref={ref}
        role="group"
        aria-roledescription="carousel"
        aria-label={t("settings.plus.title")}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="relative isolate mt-[34px] aspect-[5/6] w-[min(74vw,300px)] touch-pan-y select-none @[40rem]/plus:w-[320px]"
        data-plus-deck-track
      >
        {keys.map((k, i) => {
          const front = i === at;
          const behind = mod(i - at);
          return (
            <button
              key={k}
              ref={(el) => {
                cards.current[i] = el;
              }}
              type="button"
              tabIndex={front ? 0 : -1}
              aria-label={t(PERKS[k].row)}
              aria-current={front || undefined}
              aria-hidden={!front || undefined}
              data-plus-deck-card={k}
              data-front={front ? "" : undefined}
              onClick={() => !swiped.current && front && onOpen(k)}
              className="absolute inset-0 origin-top overflow-hidden rounded-[34px] text-start shadow-[0_20px_40px_-20px_rgb(15_12_30/0.4)] outline-none will-change-transform focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-inset"
            >
              <DeckCard perk={k} on={front && seen && !reduce && !paused} near={behind <= 3 || behind === n - 1} />
              <span aria-hidden className="pointer-events-none absolute inset-0 z-[5] bg-(--background) opacity-0 dark:bg-black" />
            </button>
          );
        })}
      </div>
      {/* Where it is in the stack; a dot takes it there. */}
      <div className="mt-3.5 flex items-center gap-1" role="tablist" aria-label={t("settings.plus.title")}>
        {keys.map((k, i) => (
          <button key={k} type="button" role="tab" aria-selected={i === at} aria-label={t(PERKS[k].row)} tabIndex={-1} onClick={() => { setResting(true); go(Math.round(p.current) + (i - at)); }} className="grid h-5 place-items-center px-[3px]">
            <span className={cn("block h-[5px] rounded-full bg-foreground transition-[width,opacity] duration-300 ease-out", i === at ? "w-4 opacity-75" : "w-[5px] opacity-20")} />
          </button>
        ))}
      </div>
    </div>
  );
}

// ----- The cards -----
// `on`: in front and on screen, so it plays. `near`: in front or just behind, so it draws its picture (the rest are hidden).

export function DeckCard({ perk, on, near }: { perk: PerkKey; on: boolean; near: boolean }) {
  if (!near) return <span className="absolute inset-0 bg-(--surface)" />;
  if (perk === "stickers") return <StickersCard on={on} />;
  if (perk === "bubbles") return <BubbleCard on={on} />;
  if (perk === "icon") return <IconCard on={on} />;
  if (perk === "colours") return <ColoursCard on={on} />;
  if (perk === "ringtones") return <RingtonesCard on={on} />;
  if (perk === "moving") return <MovingCard on={on} />;
  if (perk === "portrait") return <PortraitCard on={on} />;
  return <ArtCard perk={perk} on={on} />;
}

// The three sets taking turns, each on its own ground: one face from each in turn, playing, the next popping in as one goes.
// Three turns fit inside the card's time in front (DEAL_MS) with room to spare, so a new face is never popping in just as
// the card is dealt away.
const STICKER_TURNS = ["plus-hi", "plus-bao-laughing", "plus-kiko-inLove", "plus-partyFace", "plus-bao-starStruck", "plus-kiko-cool"];
function StickersCard({ on }: { on: boolean }) {
  const at = useCycle(STICKER_TURNS.length, 1250, on);
  const id = STICKER_TURNS[at];
  const set = plusSetOf(id) ?? PLUS_SETS[0];
  return (
    <span className="absolute inset-0">
      {/* The next set's ground fades in over the last one, which stays solid under it until it is covered: two grounds
          crossfading were each half see-through midway, and the cards behind showed through the front one. Each ground is a
          painted wash (public/plus-art/ground), over its gradient while it loads. */}
      {PLUS_SETS.map((s) => (
        <span key={s.id} className={cn("absolute inset-0 transition-opacity", s.id === set.id ? "z-[1] opacity-100 duration-700" : "z-0 opacity-0 delay-700 duration-0")} style={{ background: `url(/plus-art/ground/${s.id}.webp) center / cover no-repeat, ${s.bg}` }} />
      ))}
      <span className="absolute inset-x-0 top-[9%] z-[2] flex justify-center gap-1.5">
        {PLUS_SETS.map((s) => (
          <span key={s.id} className={cn("rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-colors duration-500", s.id === set.id ? "bg-white/85 text-[#2b2140] shadow-[0_4px_12px_-6px_rgb(0_0_0/0.35)]" : "bg-white/30 text-[#2b2140]/60")}>
            {s.title}
          </span>
        ))}
      </span>
      <span key={id} className="deck-pop absolute inset-x-[12%] top-[22%] bottom-[6%] z-[2]">
        <PlusStickerArt id={id} playing={on} />
      </span>
    </span>
  );
}

// Two messages in a bubble style, as they look in a chat: one received, one sent, each with its time, the sent one with its
// ticks, on whatever ground is under them (the chat's style comes from the nearest data-chat-bubble). The words are the app's
// own sample lines (Appearance's), without their emoji. `big`: the deck's card, a little larger.
export function BubbleChat({ big = false }: { big?: boolean }) {
  const { t, format } = useI18n();
  const plain = (s: string) => s.replace(/\p{Extended_Pictographic}\uFE0F?/gu, "").trim();
  const [early, late] = useMemo(() => {
    const d = new Date();
    d.setHours(9, 41, 0, 0);
    return [d.getTime(), d.getTime() + 60_000];
  }, []);
  const text = big ? "text-[15px] leading-[1.32] px-3.5 pt-2 pb-[7px]" : "text-[14px] leading-[1.3] px-3 pt-[7px] pb-[6px]";
  return (
    <span className="flex w-full flex-col gap-2">
      {/* The time sits at the end of the words' last line, or under them at the far end when the line is full, as a chat's
          own bubbles keep it. */}
      <span data-bubble-face className={cn("deck-bubble relative flex max-w-[88%] flex-wrap items-end gap-x-2 self-start rounded-(--bubble-radius) rounded-ss-(--bubble-corner) bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)] [backdrop-filter:var(--bubble-backdrop)]", text)}>
        <Tail mine={false} />
        <span className="min-w-0">{plain(t("settings.appearance.previewIn"))}</span>
        <span suppressHydrationWarning className="ms-auto translate-y-[1px] text-[10.5px] leading-[1.6] text-muted-foreground tabular-nums">
          {format.clock(early)}
        </span>
      </span>
      <span data-bubble-face data-mine className={cn("deck-bubble relative flex max-w-[88%] flex-wrap items-end gap-x-2 self-end rounded-(--bubble-radius) rounded-se-(--bubble-corner) bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)] [backdrop-filter:var(--bubble-backdrop)]", text)}>
        <Tail mine />
        <span className="min-w-0">{plain(t("settings.appearance.previewOut"))}</span>
        <span className="ms-auto inline-flex translate-y-[1px] items-center gap-[3px] text-[10.5px] leading-[1.6] tabular-nums">
          <span suppressHydrationWarning className="opacity-65">{format.clock(late)}</span>
          <CheckCheck size={14} strokeWidth={2.2} aria-hidden className="text-(--read-on-out)" />
        </span>
      </span>
    </span>
  );
}

// A chat turning through the bubble styles on a Plus wallpaper, each style's shape and finish easing into the next.
const BUBBLE_TURNS = ["plain", "soft", "glass", "pill", "sticker", "pop"] as const;
function BubbleCard({ on }: { on: boolean }) {
  const at = useCycle(BUBBLE_TURNS.length, 1400, on);
  const style = BUBBLE_TURNS[at];
  const wall = findWallpaper("plus-dawn");
  return (
    <span className="absolute inset-0" style={{ background: wall?.css, ...bubbleColourStyle(`${style}@#6a5cf0`) }} data-chat-bubble={style}>
      <span className="absolute inset-x-[7%] top-[26%] flex">
        <BubbleChat big />
      </span>
      <span className="absolute inset-x-0 bottom-[9%] flex justify-center gap-1.5">
        {BUBBLE_TURNS.map((b, i) => (
          <span key={b} className={cn("size-2 rounded-full bg-white transition-all duration-500", i === at ? "w-6 opacity-95" : "opacity-45")} />
        ))}
      </span>
    </span>
  );
}

// The app icons as the picker shows them: the one in turn large in the middle, named under it, its neighbours either side
// peeking in from the edges, sliding along one place at a time. The card's light takes the colour of the one in front.
const ICON_TURNS = [
  ["gloss", "#478cdc"],
  ["nebula", "#7761b3"],
  ["candy", "#eaade1"],
  ["sunset", "#e08d80"],
  ["neon", "#2a52c9"],
  ["clay", "#abb092"],
  ["velvet", "#a04452"],
  ["glitter", "#8a5aa0"],
  ["outline", "#d8cbbb"],
  ["mono", "#bcbcbc"],
] as const;
function IconCard({ on }: { on: boolean }) {
  const t = useT();
  const at = useCycle(ICON_TURNS.length, 1500, on);
  const n = ICON_TURNS.length;
  const tint = ICON_TURNS[at][1];
  return (
    <span className="absolute inset-0 overflow-hidden bg-[#f4efe7] dark:bg-[#1a1816]">
      <span className="absolute inset-0 transition-[background] duration-700" style={{ background: `radial-gradient(75% 55% at 50% 44%, color-mix(in oklab, ${tint} 46%, transparent), transparent 78%)` }} />
      {ICON_TURNS.map(([id], i) => {
        // Where this icon sits relative to the one in front: -1 to the left, 1 to the right, further ones hidden off the card.
        let rel = (i - at + n) % n;
        if (rel > n / 2) rel -= n;
        const near = Math.abs(rel) <= 1;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={id}
            src={iconSrc(id)}
            alt=""
            draggable={false}
            className="absolute top-[44%] size-[44%] rounded-[24%] shadow-[0_24px_40px_-18px_rgb(0_0_0/0.55)] transition-[left,transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              left: `${50 + Math.max(-2, Math.min(2, rel)) * 46}%`,
              transform: `translate(-50%, -50%) scale(${rel === 0 ? 1 : 0.62})`,
              opacity: rel === 0 ? 1 : near ? 0.7 : 0,
              zIndex: rel === 0 ? 2 : 1,
            }}
          />
        );
      })}
      {/* The icon's name, as the picker labels it. */}
      <span className="absolute inset-x-0 bottom-[13%] flex justify-center">
        <span key={at} className="perk-name rounded-full bg-white/80 px-3.5 py-1 text-[13px] font-semibold text-neutral-900 shadow-[0_6px_16px_-8px_rgb(0_0_0/0.35)] dark:bg-white/14 dark:text-white">
          {t(`settings.plus.icon.${ICON_TURNS[at][0]}`)}
        </span>
      </span>
    </span>
  );
}

// The app's colour: a ring of the colours, the one in turn lifted, and the card's light taking it.
const COLOUR_TURNS = ["ocean", "lavender", "emerald", "lemon", "coral", "crimson", "rose", "tide"];
function ColoursCard({ on }: { on: boolean }) {
  const at = useCycle(COLOUR_TURNS.length, 1000, on);
  const colour = THEME_DOTS[COLOUR_TURNS[at]];
  return (
    <span className="absolute inset-0 bg-(--surface)">
      <span aria-hidden className="absolute inset-0 bg-[url(/plus-art/ground/pearl.webp)] bg-cover bg-center dark:bg-[url(/plus-art/ground/ink.webp)]" />
      <span className="absolute inset-0 transition-[background] duration-700" style={{ background: `radial-gradient(70% 55% at 50% 45%, color-mix(in oklab, ${colour} 42%, transparent), transparent 75%)` }} />
      {/* Round, whatever the card's shape (a width and a height both in % of a card taller than it is wide drew ovals), and
          clear of its edges even when lifted. */}
      {COLOUR_TURNS.map((c, i) => {
        const a = (i / COLOUR_TURNS.length) * Math.PI * 2 - Math.PI / 2;
        const lift = i === at;
        return (
          <span
            key={c}
            className="absolute aspect-square w-[14%] rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_-8px_14px_-8px_rgb(0_0_0/0.3),0_10px_18px_-10px_rgb(0_0_0/0.5)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)]"
            style={{ left: `${50 + Math.cos(a) * 30}%`, top: `${45 + Math.sin(a) * 25}%`, background: THEME_DOTS[c], transform: `translate(-50%, -50%) scale(${lift ? 1.28 : 1})`, boxShadow: lift ? `0 0 0 3px var(--surface), 0 0 0 5.5px ${THEME_DOTS[c]}` : undefined }}
          />
        );
      })}
      {/* The app's button in the middle, in the colour of the moment. */}
      <span className="absolute top-[45%] left-1/2 grid h-[15%] w-[40%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full shadow-[0_10px_22px_-12px_rgb(0_0_0/0.6)] transition-[background] duration-700" style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${colour} 75%, white), ${colour})` }}>
        <span className="h-[18%] w-[55%] rounded-full bg-white/80" />
      </span>
    </span>
  );
}

// Three covers to play, the middle one large and playing.
const COVERS: RingtoneName[] = ["marimba", "lantern", "kite"];
function RingtonesCard({ on }: { on: boolean }) {
  return (
    <span className="absolute inset-0 bg-[linear-gradient(170deg,#fff3e0,#ffd9c2_55%,#f4b3a1)] dark:bg-[linear-gradient(170deg,#3a2a25,#2a1d1a_55%,#1b1311)]">
      {COVERS.map((id, i) => {
        const k = i - 1;
        return (
          <span
            key={id}
            className="absolute top-[46%] left-1/2 block size-[44%] overflow-hidden rounded-[26%] shadow-[0_18px_30px_-16px_rgb(0_0_0/0.55)]"
            style={{ transform: `translate(-50%, -50%) translate(${k * 62}%, ${Math.abs(k) * 10}%) rotate(${k * 9}deg) scale(${k === 0 ? 1.12 : 0.86})`, zIndex: k === 0 ? 2 : 1 }}
          >
            <CoverTile id={id} playing={on && k === 0} />
          </span>
        );
      })}
      {/* A little of the sound, as bars. */}
      <span className={cn("deck-eq absolute inset-x-0 bottom-[11%] flex items-end justify-center gap-[5px]", on && "deck-eq-on")}>
        {[0.5, 0.9, 0.65, 1, 0.75, 0.45, 0.8].map((h, i) => (
          <span key={i} className="w-[6px] rounded-full bg-[#b0503a]/70 dark:bg-[#ffb59e]/70" style={{ height: `${h * 26}px`, animationDelay: `${i * 0.11}s` }} />
        ))}
      </span>
    </span>
  );
}

// A profile photo that moves: the picture alive in its ring, how far through its clip it is drawn round it.
export function MovingFace({ on, className }: { on: boolean; className?: string }) {
  return (
    <span className={cn("relative block overflow-hidden rounded-full", className)}>
      <span aria-hidden className={cn("moving-drift absolute -inset-[15%] bg-[url(/plus-art/ground/kiko.webp)] bg-cover bg-center", !on && "[animation-play-state:paused]")} />
      <span className="absolute inset-x-[7%] top-[14%] block aspect-square">
        <PlusStickerArt id="plus-kiko-cool" playing={on} />
      </span>
    </span>
  );
}
function MovingCard({ on }: { on: boolean }) {
  return (
    <span className="absolute inset-0 bg-[#ffc9a3] bg-[url(/plus-art/ground/bao.webp)] bg-cover bg-center">
      <span className="absolute top-[47%] left-1/2 block aspect-square w-[66%] -translate-x-1/2 -translate-y-1/2">
        <svg aria-hidden viewBox="0 0 100 100" className="absolute -inset-[5%] size-[110%] -rotate-90">
          <circle cx="50" cy="50" r="48.6" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.9" />
          <circle cx="50" cy="50" r="48.6" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" className={cn("moving-ring", !on && "opacity-0")} />
        </svg>
        <MovingFace on={on} className="size-full" />
      </span>
    </span>
  );
}

// The portrait header: three chats' own, stacked, each coming to the front in its turn.
const PORTRAITS = [
  { wall: "plus-lagoon", face: "plus-hi" },
  { wall: "plus-dawn", face: "plus-bao-laughing" },
  { wall: "plus-moss", face: "plus-kiko-inLove" },
] as const;
function PortraitCard({ on }: { on: boolean }) {
  const at = useCycle(PORTRAITS.length, 1400, on);
  return (
    <span className="absolute inset-0 bg-(--surface)">
      <span aria-hidden className="absolute inset-0 bg-[url(/plus-art/ground/pearl.webp)] bg-cover bg-center dark:bg-[url(/plus-art/ground/ink.webp)]" />
      {PORTRAITS.map(({ wall, face }, i) => {
        const back = (i - at + PORTRAITS.length) % PORTRAITS.length;
        const side = i % 2 === 0 ? 1 : -1;
        const set = plusSetOf(face) ?? PLUS_SETS[0];
        return (
          <span
            key={wall}
            className="absolute top-1/2 left-1/2 flex h-[72%] w-[66%] flex-col items-center overflow-hidden rounded-[28px] pt-[8%] shadow-[0_14px_26px_-12px_rgb(0_0_0/0.4)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ background: findWallpaper(wall)?.css, zIndex: 3 - back, transform: `translate(-50%, -50%) translate(${back * 8 * side}%, ${-back * 4.5}%) rotate(${back * 6 * side}deg) scale(${1 - 0.09 * back})` }}
          >
            <span className="relative block aspect-square w-[45%] overflow-hidden rounded-full" style={{ background: `url(/plus-art/ground/${set.id}.webp) center / cover, ${set.bg}` }}>
              <span className="absolute inset-[8%] block"><PlusStickerArt id={face} playing={on && back === 0} /></span>
            </span>
            <span className="mt-2 rounded-[14px] bg-white/85 px-3.5 py-1 text-[13.5px] font-semibold text-[#1f1d1a]">{set.title}</span>
            <span className="absolute start-3 bottom-[38px] h-5 w-[56%] rounded-[10px] bg-white/85" />
            <span className="absolute end-3 bottom-3 h-5 w-[46%] rounded-[10px] bg-[#1f1d1a]" />
          </span>
        );
      })}
    </span>
  );
}

// A benefit drawn as a picture of its own (plus-art.ts), on a soft light of the app's colour.
function ArtCard({ perk, on }: { perk: PerkKey; on: boolean }) {
  const art = PERK_ART[perk as keyof typeof PERK_ART];
  return (
    <span className="absolute inset-0 bg-[linear-gradient(165deg,color-mix(in_oklab,var(--metal-top)_30%,var(--background)),color-mix(in_oklab,var(--metal-bottom)_45%,var(--background)))]">
      {/* The painted ground (public/plus-art/ground), the night one in dark mode, over the gradient while it loads. */}
      <span aria-hidden className="absolute inset-0 bg-[url(/plus-art/ground/pearl.webp)] bg-cover bg-center dark:bg-[url(/plus-art/ground/ink.webp)]" />
      <span className="absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_48%,color-mix(in_oklab,var(--metal-mid)_26%,transparent),transparent_75%)]" />
      {art && <ArtSprite art={art} playing={on} className="absolute top-[46%] left-1/2 size-[74%] -translate-x-1/2 -translate-y-1/2" />}
    </span>
  );
}
