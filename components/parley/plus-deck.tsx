"use client";

// The top of the Plus page, as WhatsApp Plus opens its own: a stack of cards, one for each thing Plus gives, the front one
// playing and the next two fanned out behind it. Every few seconds the front card is dealt away to the side and the next one
// comes forward; a swipe deals them by hand, and a tap opens that thing's drawer. Each card is its own small moving picture
// made of the real thing: the sticker sets taking turns on their own grounds, a phone going from the portrait header to the
// bar to a chat, one bubble turning through the bubble styles, the icons, the colours, the ringtones' covers. Words are drawn
// as bars, so the cards read the same in every language. Under reduced motion nothing moves by itself.

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, type PanInfo } from "motion/react";
import { findWallpaper } from "@/lib/look";
import { PLUS_SETS, plusSetOf } from "@/lib/stickers";
import { THEME_DOTS } from "@/lib/plus-colours";
import { cn } from "@/lib/cn";
import { bubbleColourStyle } from "@/lib/bubbles";
import type { RingtoneName } from "@/lib/ringtones";
import { useT } from "./i18n";
import { usePrefersReducedMotion } from "./ui";
import { LOOKS, LookPhone, useCycle, useInView, type Look } from "./plus-showcase";
import { PERKS, iconSrc, type PerkKey } from "./plus-perks";
import { PlusStickerArt } from "./plus-sticker-art";
import { ArtSprite } from "./sticker-sprite";
import { PERK_ART } from "./plus-art";
import { CoverTile } from "./cover-tile";
import { livingSceneOf } from "./living-scene";

const LivingWallpaper = dynamic(() => import("./living-wallpaper").then((m) => m.LivingWallpaper), { ssr: false });

// The order of the stack: what Plus is best known for first.
export const DECK: PerkKey[] = ["stickers", "looks", "bubbles", "icon", "colours", "ringtones", "wallpapers", "lists", "pins"];

// How long the front card stays before the next is dealt.
const DEAL_MS = 4200;
const SPRING = { type: "spring", stiffness: 260, damping: 30, mass: 0.9 } as const;

// Where a card sits by its place in the stack: 0 in front, then fanned out behind, the last one just dealt away to the side.
function placeOf(rel: number, n: number, dealtLeft: boolean) {
  if (rel === 0) return { x: "0%", y: 0, rotate: 0, scale: 1, opacity: 1, zIndex: n + 2 };
  if (rel === 1) return { x: "7%", y: -10, rotate: 4.5, scale: 0.93, opacity: 1, zIndex: n + 1 };
  if (rel === 2) return { x: "-7%", y: -16, rotate: -4.5, scale: 0.87, opacity: 1, zIndex: n };
  if (rel === n - 1) return { x: dealtLeft ? "-118%" : "118%", y: 18, rotate: dealtLeft ? -12 : 12, scale: 0.94, opacity: 0, zIndex: n + 3 };
  return { x: "0%", y: -18, rotate: 0, scale: 0.8, opacity: 0, zIndex: 1 };
}

export function PlusDeck({ onOpen, keys = DECK, className }: { onOpen: (key: PerkKey) => void; keys?: PerkKey[]; className?: string }) {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  const n = keys.length;
  const [front, setFront] = useState(0);
  // Which way the last card went, so a card dealt by a swipe to the right leaves to the right.
  const [left, setLeft] = useState(true);
  const [held, setHeld] = useState(false);
  const dragged = useRef(false);
  const deal = (step: 1 | -1) => {
    setLeft(step === 1);
    setFront((f) => (f + step + n) % n);
  };
  // Dealt by itself while it can be seen, not while a finger or the pointer is on it.
  useEffect(() => {
    if (!seen || reduce || held) return;
    const id = window.setTimeout(() => deal(1), DEAL_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, reduce, held, front]);
  const key = keys[front];
  return (
    <div className={cn("flex flex-col items-center", className)} data-plus-deck>
      <div
        ref={ref}
        role="group"
        aria-roledescription="carousel"
        aria-label={t("settings.plus.title")}
        className="relative aspect-[5/6] w-[min(76vw,296px)] @[40rem]/plus:w-[340px]"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      >
        {keys.map((k, i) => {
          const rel = (i - front + n) % n;
          const top = rel === 0;
          const place = placeOf(rel, n, left);
          return (
            <motion.button
              key={k}
              type="button"
              tabIndex={top ? 0 : -1}
              aria-hidden={!top || undefined}
              aria-label={t(PERKS[k].row)}
              data-plus-deck-card={k}
              data-front={top ? "" : undefined}
              className="absolute inset-0 origin-[50%_85%] touch-pan-y overflow-hidden rounded-[34px] text-start shadow-[0_26px_50px_-26px_rgb(15_12_30/0.6),0_0_0_1px_rgb(255_255_255/0.07)_inset] outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              style={{ zIndex: place.zIndex, pointerEvents: top ? "auto" : "none" }}
              initial={false}
              animate={{ x: place.x, y: place.y, rotate: place.rotate, scale: place.scale, opacity: place.opacity }}
              transition={reduce ? { duration: 0 } : SPRING}
              drag={top && n > 1 ? "x" : false}
              dragSnapToOrigin
              dragElastic={0.55}
              onDragStart={() => {
                dragged.current = true;
                setHeld(true);
              }}
              onDragEnd={(_, info: PanInfo) => {
                setHeld(false);
                if (info.offset.x < -64 || info.velocity.x < -420) deal(1);
                else if (info.offset.x > 64 || info.velocity.x > 420) deal(-1);
                window.setTimeout(() => (dragged.current = false), 0);
              }}
              onClick={() => {
                if (!dragged.current) onOpen(k);
              }}
            >
              <DeckCard perk={k} on={top && seen && !reduce} near={rel <= 2} />
              {/* The cards behind sink back a little into the dark. */}
              <motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-black" initial={false} animate={{ opacity: rel === 0 ? 0 : rel === 1 ? 0.14 : 0.26 }} transition={reduce ? { duration: 0 } : SPRING} />
            </motion.button>
          );
        })}
      </div>
      {/* What the front card is, and where it is in the stack. */}
      <div className="mt-5 flex flex-col items-center gap-2.5" aria-live="polite">
        <p key={key} className="deck-caption text-[14px] font-semibold text-foreground/80">{t(PERKS[key].row)}</p>
        <div className="flex items-center gap-1.5" aria-hidden>
          {keys.map((k, i) => (
            <span key={k} className={cn("h-1.5 rounded-full bg-foreground transition-all duration-500 ease-out", i === front ? "w-5 opacity-80" : "w-1.5 opacity-20")} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ----- The cards -----
// `on`: in front and on screen, so it plays. `near`: in front or just behind, so it draws its picture (the rest are hidden).

function DeckCard({ perk, on, near }: { perk: PerkKey; on: boolean; near: boolean }) {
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
const STICKER_TURNS = ["plus-hi", "plus-bao-laughing", "plus-kiko-inLove", "plus-partyFace", "plus-bao-starStruck", "plus-kiko-cool"];
function StickersCard({ on }: { on: boolean }) {
  const at = useCycle(STICKER_TURNS.length, 1400, on);
  const id = STICKER_TURNS[at];
  const set = plusSetOf(id) ?? PLUS_SETS[0];
  return (
    <span className="absolute inset-0">
      {PLUS_SETS.map((s) => (
        <span key={s.id} className="absolute inset-0 transition-opacity duration-700" style={{ background: s.bg, opacity: s.id === set.id ? 1 : 0 }} />
      ))}
      <span className="absolute inset-x-0 top-[9%] flex justify-center gap-1.5">
        {PLUS_SETS.map((s) => (
          <span key={s.id} className={cn("rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-colors duration-500", s.id === set.id ? "bg-white/85 text-[#2b2140] shadow-[0_4px_12px_-6px_rgb(0_0_0/0.35)]" : "bg-white/30 text-[#2b2140]/60")}>
            {s.title}
          </span>
        ))}
      </span>
      <span key={id} className="deck-pop absolute inset-x-[12%] top-[22%] bottom-[6%]">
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
    <span className="absolute inset-0 overflow-hidden" data-plus-theme={look.colour}>
      <span className="absolute inset-0 bg-[linear-gradient(165deg,color-mix(in_oklab,var(--metal-top)_38%,var(--background)),color-mix(in_oklab,var(--metal-bottom)_58%,var(--background)))] transition-[background] duration-700" />
      <span className="absolute top-[7%] left-1/2 block origin-top -translate-x-1/2 scale-[0.78] @[40rem]/plus:scale-[0.9]">
        <LookPhone look={look} on={on} />
      </span>
    </span>
  );
}

// One bubble, large, turning through the bubble styles on a Plus wallpaper; the style's name under it.
const BUBBLE_TURNS = ["plain", "soft", "glass", "pill", "sticker", "pop"] as const;
function BubbleCard({ on }: { on: boolean }) {
  const at = useCycle(BUBBLE_TURNS.length, 1150, on);
  const style = BUBBLE_TURNS[at];
  const wall = findWallpaper("plus-dawn");
  return (
    <span className="absolute inset-0" style={{ background: wall?.css, ...bubbleColourStyle(`${style}@#6a5cf0`) }} data-chat-bubble={style}>
      <span className="absolute inset-x-[10%] top-[24%] flex flex-col gap-3">
        <span data-bubble-face className="deck-bubble h-11 w-[62%] self-start rounded-(--bubble-radius) rounded-es-(--bubble-corner) bg-(--bubble-in) [box-shadow:var(--bubble-in-shadow)] [backdrop-filter:var(--bubble-backdrop)]">
          <span className="ms-4 mt-[18px] block h-[7px] w-[64%] rounded-full bg-black/20" />
        </span>
        <span data-bubble-face data-mine className="deck-bubble h-[72px] w-[78%] self-end rounded-(--bubble-radius) rounded-ee-(--bubble-corner) bg-(--bubble-out) [box-shadow:var(--bubble-out-shadow)] [backdrop-filter:var(--bubble-backdrop)]">
          <span className="ms-4 mt-[20px] block h-[8px] w-[70%] rounded-full" style={{ background: "color-mix(in oklab, var(--bubble-out-text) 55%, transparent)" }} />
          <span className="ms-4 mt-2.5 block h-[8px] w-[44%] rounded-full" style={{ background: "color-mix(in oklab, var(--bubble-out-text) 40%, transparent)" }} />
        </span>
      </span>
      <span className="absolute inset-x-0 bottom-[9%] flex justify-center gap-1.5">
        {BUBBLE_TURNS.map((b, i) => (
          <span key={b} className={cn("size-2 rounded-full bg-white transition-all duration-500", i === at ? "w-6 opacity-95" : "opacity-45")} />
        ))}
      </span>
    </span>
  );
}

// The icons, one after another, large, on a dark ground lit by the one in front.
const ICON_TURNS = ["default", "gloss", "neon", "nebula", "candy", "clay", "sunset", "glitter", "velvet", "mono"];
function IconCard({ on }: { on: boolean }) {
  const at = useCycle(ICON_TURNS.length, 1100, on);
  return (
    <span className="absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_42%,#3a2f63,#15121f_72%)]">
      <span className="absolute inset-0 bg-[radial-gradient(40%_32%_at_50%_44%,rgb(255_255_255/0.16),transparent_70%)]" />
      {ICON_TURNS.map((id, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={id}
          src={iconSrc(id)}
          alt=""
          draggable={false}
          className={cn(
            "absolute top-[44%] left-1/2 size-[46%] -translate-x-1/2 -translate-y-1/2 rounded-[24%] shadow-[0_22px_40px_-18px_rgb(0_0_0/0.8)] transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            i === at ? "scale-100 opacity-100 blur-0" : "scale-[0.86] opacity-0 blur-[6px]",
          )}
        />
      ))}
      {/* The home screen's row the icon sits in. */}
      <span className="absolute inset-x-[16%] bottom-[11%] flex justify-between">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="size-[13%] rounded-[24%] bg-white/12" style={{ aspectRatio: "1" }} />
        ))}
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
      <span className="absolute inset-0 transition-[background] duration-700" style={{ background: `radial-gradient(70% 55% at 50% 45%, color-mix(in oklab, ${colour} 42%, transparent), transparent 75%)` }} />
      {COLOUR_TURNS.map((c, i) => {
        const a = (i / COLOUR_TURNS.length) * Math.PI * 2 - Math.PI / 2;
        const lift = i === at;
        return (
          <span
            key={c}
            className="absolute size-[17%] rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_-8px_14px_-8px_rgb(0_0_0/0.3),0_10px_18px_-10px_rgb(0_0_0/0.5)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)]"
            style={{ left: `${50 + Math.cos(a) * 32}%`, top: `${45 + Math.sin(a) * 27}%`, background: THEME_DOTS[c], transform: `translate(-50%, -50%) scale(${lift ? 1.32 : 1})`, boxShadow: lift ? `0 0 0 3px var(--surface), 0 0 0 5.5px ${THEME_DOTS[c]}` : undefined }}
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
        <span key={w} className="absolute inset-0 transition-opacity duration-700" style={{ background: findWallpaper(w)?.css, opacity: i === at ? 1 : 0 }} />
      ))}
      {scene && on && <LivingWallpaper key={id} scene={scene} still={false} className="deck-fade absolute inset-0" />}
      <span className="absolute inset-x-[12%] bottom-[14%] flex flex-col gap-2">
        <span className="h-9 w-[60%] self-start rounded-[16px] rounded-es-[6px] bg-white/90 shadow-[0_2px_8px_-4px_rgb(0_0_0/0.4)]" />
        <span className="h-9 w-[48%] self-end rounded-[16px] rounded-ee-[6px] bg-[#1f1d1a]/90 shadow-[0_2px_8px_-4px_rgb(0_0_0/0.4)]" />
      </span>
    </span>
  );
}

// A benefit drawn as a picture of its own (plus-art.ts), on a soft light of the app's colour.
function ArtCard({ perk, on }: { perk: PerkKey; on: boolean }) {
  const art = PERK_ART[perk as keyof typeof PERK_ART];
  return (
    <span className="absolute inset-0 bg-[linear-gradient(165deg,color-mix(in_oklab,var(--metal-top)_30%,var(--background)),color-mix(in_oklab,var(--metal-bottom)_45%,var(--background)))]">
      <span className="absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_48%,color-mix(in_oklab,var(--metal-mid)_26%,transparent),transparent_75%)]" />
      {art && <ArtSprite art={art} playing={on} className="absolute top-[46%] left-1/2 size-[74%] -translate-x-1/2 -translate-y-1/2" />}
    </span>
  );
}
