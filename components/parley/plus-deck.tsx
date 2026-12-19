"use client";

// The top of the Plus page: a stack of cards, one for each thing Plus gives, turned by a swipe or by itself every few seconds,
// a tap opening that thing's drawer (PlusDeck). Each card is its own small moving picture made of the real thing: the sticker
// sets taking turns on their own grounds, a phone going through the looks, a chat turning through the bubble styles (in the
// reader's language), the icons, the colours, the ringtones' covers. Under reduced motion nothing moves by itself.

import { useMemo, useEffect, useRef, useState } from "react";
import { lazyPart } from "./lazy";
import { CheckCheck } from "lucide-react";
import { findWallpaper } from "@/lib/look";
import { PLUS_SETS, plusSetOf } from "@/lib/stickers";
import { THEME_DOTS } from "@/lib/plus-colours";
import { cn } from "@/lib/cn";
import { bubbleColourStyle } from "@/lib/bubbles";
import type { RingtoneName } from "@/lib/ringtones";
import { useI18n, useT } from "./i18n";
import { usePrefersReducedMotion } from "./ui";
import { LOOKS, LookPhone, useCycle, useInView, type Look } from "./plus-showcase";
import { PERKS, iconSrc, type PerkKey } from "./plus-perks";
import { PlusStickerArt } from "./plus-sticker-art";
import { ArtSprite } from "./sticker-sprite";
import { PERK_ART } from "./plus-art";
import { CoverTile } from "./cover-tile";
import { livingSceneOf } from "./living-scene";

const LivingWallpaper = lazyPart(() => import("./living-wallpaper").then((m) => m.LivingWallpaper));

// The order of the stack: what Plus is best known for first. Only what can be shown working: the chat lists and the pins,
// which were only a still picture each, are in the rows under it.
export const DECK: PerkKey[] = ["stickers", "looks", "bubbles", "icon", "colours", "ringtones", "wallpapers"];

// How long a card stays in front before the next one comes by itself.
const DEAL_MS = 4200;
// After a finger or the pointer has been on it, it waits this long before turning by itself again.
const REST_MS = 6000;

// The top of the Plus page: one card, with two more under it showing at its foot, so the stack reads as one piece. The cards
// sit side by side inside it and turn by the browser's own scrolling (snapped one to a card), so a flick follows the finger
// and settles the way every list on the phone does, on the compositor, whatever else the page is doing. Every few seconds the
// next card comes by itself, never while a finger is on it, while one of its drawers is open (`paused`) or off the screen.
// A tap opens the card's drawer at once. Only the card in front plays; the ones beside it are drawn ready, still.
export function PlusDeck({ onOpen, keys = DECK, className, paused = false }: { onOpen: (key: PerkKey) => void; keys?: PerkKey[]; className?: string; paused?: boolean }) {
  const t = useT();
  const { dir } = useI18n();
  const rtl = dir === "rtl";
  const reduce = usePrefersReducedMotion();
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  const track = useRef<HTMLDivElement>(null);
  const n = keys.length;
  const [at, setAt] = useState(0);
  // How far along the stack has been: every card up to one past it stays drawn, so a flick back or a run along the dots
  // never passes a blank card whose picture is only then being built.
  const [reach, setReach] = useState(1);
  if (at + 1 > reach) setReach(at + 1);
  const touched = useRef(0);
  const [resting, setResting] = useState(false);
  // Which card is in front, read from where the strip has scrolled to (once a frame at most).
  const frame = useRef(0);
  // A card dealt by itself is moved by this page, frame by frame, with the strip's snapping off until it lands: the browser's
  // own smooth scroll, fighting the snap and the next card's picture being built as the front changed half way, stopped
  // part way and then jumped. The front only changes once it has landed.
  const deal = useRef(0);
  const dealing = useRef(false);
  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      cancelAnimationFrame(deal.current);
    },
    [],
  );
  const onScroll = () => {
    if (dealing.current || frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const el = track.current;
      if (!el || !el.clientWidth) return;
      const i = Math.round(Math.abs(el.scrollLeft) / el.clientWidth);
      setAt(Math.max(0, Math.min(n - 1, i)));
    });
  };
  const stopDeal = () => {
    if (!dealing.current) return;
    cancelAnimationFrame(deal.current);
    dealing.current = false;
    if (track.current) track.current.style.scrollSnapType = "";
  };
  const go = (i: number, smooth = true) => {
    const el = track.current;
    if (!el) return;
    stopDeal();
    const to = (rtl ? -1 : 1) * i * el.clientWidth;
    if (!smooth || reduce) {
      el.scrollTo({ left: to, behavior: "auto" });
      return;
    }
    const from = el.scrollLeft;
    const span = to - from;
    if (Math.abs(span) < 1) return;
    // A card's width in about half a second; back from the last to the first a little longer, never long.
    const ms = Math.min(900, 480 + (Math.abs(span) / el.clientWidth - 1) * 90);
    dealing.current = true;
    el.style.scrollSnapType = "none";
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / ms);
      // Ease in and out, the way a card is slid by hand and set down.
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      el.scrollLeft = from + span * e;
      if (p < 1) {
        deal.current = requestAnimationFrame(step);
        return;
      }
      dealing.current = false;
      el.style.scrollSnapType = "";
      setAt(i);
    };
    deal.current = requestAnimationFrame(step);
  };
  // A finger or the pointer on the stack holds it still, and for a while after it lets go.
  const hold = () => {
    touched.current = Date.now();
    stopDeal();
    setResting(true);
  };
  useEffect(() => {
    if (!resting) return;
    const id = window.setTimeout(() => setResting(false), REST_MS);
    return () => window.clearTimeout(id);
  }, [resting]);
  // By itself, while it can be seen and nothing else wants it still; from the last card it goes back to the first.
  useEffect(() => {
    if (!seen || reduce || paused || resting || n < 2) return;
    const id = window.setTimeout(() => go(at + 1 >= n ? 0 : at + 1), DEAL_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, reduce, paused, resting, at, n]);
  return (
    <div className={cn("flex flex-col items-center", className)} data-plus-deck>
      <div ref={ref} className="relative w-[min(78vw,300px)] pb-3 @[40rem]/plus:w-[340px]">
        {/* The two cards under the front one, showing a little at its foot: one stack, not loose cards. */}
        <span aria-hidden className="absolute inset-x-[9%] top-6 bottom-0 rounded-[30px] bg-[color-mix(in_oklab,var(--foreground)_7%,var(--surface))] shadow-[0_14px_28px_-22px_rgb(15_12_30/0.5)]" />
        <span aria-hidden className="absolute inset-x-[4.5%] top-3 bottom-1.5 rounded-[32px] bg-[color-mix(in_oklab,var(--foreground)_4%,var(--surface))] shadow-[0_14px_28px_-22px_rgb(15_12_30/0.5)]" />
        <div
          ref={track}
          role="group"
          aria-roledescription="carousel"
          aria-label={t("settings.plus.title")}
          onScroll={onScroll}
          onPointerDown={hold}
          onPointerEnter={(e) => e.pointerType === "mouse" && hold()}
          onWheel={hold}
          className="relative isolate flex aspect-[5/6] w-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain rounded-[34px] shadow-[0_26px_50px_-26px_rgb(15_12_30/0.6),0_0_0_1px_rgb(255_255_255/0.07)_inset] [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden"
          data-plus-deck-track
        >
          {keys.map((k, i) => {
            const front = i === at;
            return (
              <button
                key={k}
                type="button"
                tabIndex={front ? 0 : -1}
                aria-label={t(PERKS[k].row)}
                aria-current={front || undefined}
                data-plus-deck-card={k}
                data-front={front ? "" : undefined}
                onClick={() => onOpen(k)}
                onFocus={() => i !== at && go(i)}
                className="relative h-full w-full shrink-0 snap-center snap-always overflow-hidden text-start outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-inset"
              >
                <DeckCard perk={k} on={front && seen && !reduce && !paused} near={i <= reach || i === n - 1} />
              </button>
            );
          })}
        </div>
      </div>
      {/* Where it is in the stack; a dot takes it there. */}
      <div className="mt-3 flex items-center gap-1" role="tablist" aria-label={t("settings.plus.title")}>
        {keys.map((k, i) => (
          <button key={k} type="button" role="tab" aria-selected={i === at} aria-label={t(PERKS[k].row)} tabIndex={-1} onClick={() => { hold(); go(i); }} className="grid h-5 place-items-center px-[3px]">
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
  if (perk === "looks") return <LooksCard on={on} />;
  if (perk === "bubbles") return <BubbleCard on={on} />;
  if (perk === "icon") return <IconCard on={on} />;
  if (perk === "colours") return <ColoursCard on={on} />;
  if (perk === "ringtones") return <RingtonesCard on={on} />;
  if (perk === "wallpapers") return <WallpapersCard on={on} />;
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

// A phone going from one look to the next: the portrait header, the bar, the chat under it.
const LOOK_TURNS: Look[] = LOOKS.map((l, i) => ({ ...l, head: i % 2 === 0 ? "portrait" : "classic" }));
function LooksCard({ on }: { on: boolean }) {
  const at = useCycle(LOOK_TURNS.length, 1500, on);
  const look = LOOK_TURNS[at];
  return (
    <span className="absolute inset-0 isolate overflow-hidden" data-plus-theme={look.colour}>
      {/* The look's own wallpaper under the phone, softened; the next one fades in over the last, which stays solid under it. */}
      {LOOK_TURNS.map((l, i) => (
        <span key={l.id} className={cn("absolute inset-0 transition-opacity", i === at ? "z-0 opacity-100 duration-700" : "-z-10 opacity-0 delay-700 duration-0")} style={{ background: findWallpaper(l.wallpaper)?.css }} />
      ))}
      <span className="absolute inset-0 bg-[linear-gradient(180deg,rgb(255_255_255/0.18),rgb(0_0_0/0.18))]" />
      <span className="absolute top-[7%] left-1/2 block origin-top -translate-x-1/2 scale-[0.78] @[40rem]/plus:scale-[0.9]">
        <LookPhone look={look} on={on} />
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
      <span data-bubble-face className={cn("deck-bubble flex max-w-[88%] flex-wrap items-end gap-x-2 self-start rounded-(--bubble-radius) rounded-es-(--bubble-corner) bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)] [backdrop-filter:var(--bubble-backdrop)]", text)}>
        <span className="min-w-0">{plain(t("settings.appearance.previewIn"))}</span>
        <span suppressHydrationWarning className="ms-auto translate-y-[1px] text-[10.5px] leading-[1.6] text-muted-foreground tabular-nums">
          {format.clock(early)}
        </span>
      </span>
      <span data-bubble-face data-mine className={cn("deck-bubble flex max-w-[88%] flex-wrap items-end gap-x-2 self-end rounded-(--bubble-radius) rounded-ee-(--bubble-corner) bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)] [backdrop-filter:var(--bubble-backdrop)]", text)}>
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

// The living wallpapers, each moving in turn.
const WALL_TURNS = ["plus-moss", "plus-dawn", "plus-lagoon", "plus-nocturne"];
function WallpapersCard({ on }: { on: boolean }) {
  const at = useCycle(WALL_TURNS.length, 2600, on);
  const id = WALL_TURNS[at];
  const scene = livingSceneOf(id);
  return (
    <span className="absolute inset-0">
      {WALL_TURNS.map((w, i) => (
        <span key={w} className={cn("absolute inset-0 transition-opacity", i === at ? "z-[1] opacity-100 duration-700" : "z-0 opacity-0 delay-700 duration-0")} style={{ background: findWallpaper(w)?.css }} />
      ))}
      {scene && on && <LivingWallpaper key={id} scene={scene} still={false} className="deck-fade absolute inset-0 z-[2]" />}
      {/* A chat over it, in glass bubbles, so the wallpaper moves behind real words. */}
      <span data-chat-bubble="glass" className="absolute inset-x-[7%] bottom-[11%] z-[3] flex">
        <BubbleChat />
      </span>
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
