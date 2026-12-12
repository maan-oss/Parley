"use client";

// Parley Plus's stickers (lib/stickers.ts, PLUS_STICKERS): Ziggy, a baby dragon, drawn in three frames a sticker and moved
// as every built-in sticker is (sticker-sprite.tsx).
//
// PlusStickerEffect is what some of them play over the whole chat the first time they are seen (messages.tsx): hearts
// rising, confetti, balloons, rain, stars, or little ghosts drifting by. It covers the screen without taking a tap, and
// is gone in under three seconds.

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { plusSticker, type PlusEffect } from "@/lib/stickers";
import { cn } from "@/lib/cn";
import { useMounted } from "./ui";
import { StickerSprite } from "./sticker-sprite";

const BODY =
  "M60 150 C 56 112 56 60 104 46 C 150 34 172 76 168 116 L 168 150 C 163 160 154 160 149 150 C 144 140 136 140 131 150 C 126 160 117 160 112 150 C 107 140 99 140 94 150 C 89 160 80 160 75 150 C 70 141 63 142 60 150 Z";
const INK = "#26222e";
const EDGE = "rgb(40 34 60 / 0.26)";
const HEART = "M0 -3 C 0 -8 -7 -9 -8 -4 C -9 0 -4 4 0 8 C 4 4 9 0 8 -4 C 7 -9 0 -8 0 -3 Z";
const STAR = "M0 -10 L 2.9 -3.6 L 9.5 -3.1 L 4.5 1.4 L 5.9 8.1 L 0 4.6 L -5.9 8.1 L -4.5 1.4 L -9.5 -3.1 L -2.9 -3.6 Z";

// One sticker by id, playing or still as the caller says (the Plus pages show them as pictures, not as messages).
export function PlusStickerArt({ id, playing, alt = "", className }: { id: string; playing: boolean; alt?: string; className?: string }) {
  const sticker = plusSticker(id);
  return sticker ? <StickerSprite sticker={sticker} playing={playing} alt={alt} className={cn("size-full", className)} /> : null;
}

// ----- The effects over the whole chat -----

const FX_CSS = `
.pfx{position:fixed;inset:0;z-index:80;pointer-events:none;overflow:hidden;contain:strict}
.pfx i{position:absolute;display:block;will-change:transform,opacity}
@keyframes pfx-rise{0%{transform:translate3d(0,0,0) scale(var(--s0)) rotate(0);opacity:0}10%{opacity:1}85%{opacity:1}100%{transform:translate3d(var(--dx),-115vh,0) scale(var(--s1)) rotate(var(--r));opacity:0}}
@keyframes pfx-fall{0%{transform:translate3d(0,-10vh,0);opacity:0}10%{opacity:var(--o)}100%{transform:translate3d(var(--dx),115vh,0);opacity:var(--o)}}
@keyframes pfx-burst{0%{transform:translate3d(0,0,0) scale(.2) rotate(0);opacity:0}12%{opacity:1}70%{opacity:1}100%{transform:translate3d(var(--dx),var(--dy),0) scale(var(--s1)) rotate(var(--r));opacity:0}}
@keyframes pfx-pop{0%{transform:translate3d(0,0,0) rotate(0);opacity:1;animation-timing-function:cubic-bezier(.15,.75,.35,1)}38%{transform:translate3d(var(--dx),var(--dy),0) rotate(calc(var(--r) * .4));opacity:1;animation-timing-function:cubic-bezier(.45,0,.75,.5)}82%{opacity:1}100%{transform:translate3d(calc(var(--dx) * 1.25),calc(var(--dy) + 70vh),0) rotate(var(--r));opacity:0}}
@keyframes pfx-drift{0%{transform:translate3d(0,0,0);opacity:0}12%{opacity:var(--o)}88%{opacity:var(--o)}100%{transform:translate3d(var(--dx),var(--dy),0);opacity:0}}
@keyframes pfx-bob{0%,100%{translate:0 0}50%{translate:0 -14px}}
`;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
type Bit = { style: Record<string, string | number>; svg: React.ReactNode };

function heartSvg(c: string) {
  return (
    <svg viewBox="-10 -10 20 20" width="100%" height="100%" aria-hidden>
      <path d={HEART} fill={c} />
    </svg>
  );
}
function starSvg(c: string) {
  return (
    <svg viewBox="-11 -11 22 22" width="100%" height="100%" aria-hidden>
      <path d={STAR} fill={c} />
    </svg>
  );
}
function balloonSvg(c: string) {
  return (
    <svg viewBox="0 0 40 90" width="100%" height="100%" aria-hidden>
      <path d="M20 46 C 16 60 26 72 18 90" fill="none" stroke="rgb(120 116 135 / .7)" strokeWidth="1.2" />
      <ellipse cx="20" cy="22" rx="17" ry="21" fill={c} />
      <path d="M16 42 l4 5 l4 -5 Z" fill={c} />
      <ellipse cx="14" cy="14" rx="4.5" ry="7" fill="#fff" fillOpacity="0.45" />
    </svg>
  );
}
function ghostSvg() {
  return (
    <svg viewBox="52 30 124 134" width="100%" height="100%" aria-hidden>
      <path d={BODY} fill="#fff" fillOpacity="0.95" stroke={EDGE} strokeWidth="2" />
      <ellipse cx="97" cy="92" rx="7.2" ry="9.6" fill={INK} />
      <ellipse cx="133" cy="91" rx="7.2" ry="9.6" fill={INK} />
      <ellipse cx="115" cy="115" rx="6" ry="7" fill={INK} />
    </svg>
  );
}

const PALETTE = ["#ff5fa2", "#4fa3ff", "#ffc531", "#22c38e", "#7a5cff", "#ff7a45"];

function makeBits(effect: PlusEffect): { bits: Bit[]; ms: number } {
  const bits: Bit[] = [];
  if (effect === "hearts") {
    for (let i = 0; i < 26; i++) {
      const size = rand(22, 54);
      bits.push({
        style: { left: `${rand(4, 92)}%`, bottom: `-${size}px`, width: size, height: size, ["--dx"]: `${rand(-60, 60)}px`, ["--s0"]: rand(0.5, 0.8), ["--s1"]: rand(1, 1.4), ["--r"]: `${rand(-30, 30)}deg`, animation: `pfx-rise ${rand(1.8, 2.6)}s ${rand(0, 0.6)}s cubic-bezier(.3,.6,.4,1) both` },
        svg: heartSvg(["#ff3b5c", "#ff6f8a", "#ff8fb1", "#e8173f"][i % 4]),
      });
    }
    return { bits, ms: 3300 };
  }
  if (effect === "balloons") {
    for (let i = 0; i < 12; i++) {
      const w = rand(38, 58);
      bits.push({
        style: { left: `${rand(2, 88)}%`, bottom: `-${w * 2.3}px`, width: w, height: w * 2.25, ["--dx"]: `${rand(-40, 40)}px`, ["--s0"]: 1, ["--s1"]: 1, ["--r"]: `${rand(-12, 12)}deg`, animation: `pfx-rise ${rand(2.2, 2.9)}s ${rand(0, 0.5)}s cubic-bezier(.35,.4,.5,1) both` },
        svg: balloonSvg(PALETTE[i % PALETTE.length]),
      });
    }
    return { bits, ms: 3500 };
  }
  if (effect === "confetti") {
    for (let i = 0; i < 90; i++) {
      const left = i % 2 ? rand(-5, 25) : rand(75, 105);
      const angle = i % 2 ? rand(-80, -30) : rand(-150, -100);
      const dist = rand(45, 95);
      const w = rand(6, 11);
      bits.push({
        style: {
          left: `${left}%`,
          top: "100%",
          width: w,
          height: w * rand(1.4, 2.2),
          background: PALETTE[i % PALETTE.length],
          borderRadius: i % 3 ? 2 : 999,
          ["--dx"]: `${Math.cos((angle * Math.PI) / 180) * dist}vw`,
          ["--dy"]: `${Math.sin((angle * Math.PI) / 180) * dist}vh`,
          ["--r"]: `${rand(-540, 540)}deg`,
          animation: `pfx-pop ${rand(2.4, 3.1)}s ${rand(0, 0.25)}s linear both`,
        },
        svg: null,
      });
    }
    return { bits, ms: 3500 };
  }
  if (effect === "rain") {
    for (let i = 0; i < 70; i++) {
      const h = rand(16, 30);
      bits.push({
        style: { left: `${rand(-5, 100)}%`, top: 0, width: 3, height: h, borderRadius: 3, background: "linear-gradient(to bottom, rgb(96 170 245 / 0), rgb(96 170 245 / .95))", ["--dx"]: `${rand(-30, -10)}px`, ["--o"]: rand(0.6, 1), animation: `pfx-fall ${rand(0.7, 1.1)}s ${rand(0, 1.6)}s linear both` },
        svg: null,
      });
    }
    return { bits, ms: 3000 };
  }
  if (effect === "stars") {
    for (let i = 0; i < 34; i++) {
      const angle = rand(0, Math.PI * 2);
      const dist = rand(18, 60);
      const size = rand(14, 36);
      bits.push({
        style: { left: "50%", top: "48%", width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, ["--dx"]: `${Math.cos(angle) * dist}vmax`, ["--dy"]: `${Math.sin(angle) * dist}vmax`, ["--s1"]: rand(0.9, 1.5), ["--r"]: `${rand(-200, 200)}deg`, animation: `pfx-burst ${rand(1.4, 2.1)}s ${rand(0, 0.3)}s cubic-bezier(.2,.8,.3,1) both` },
        svg: starSvg(["#ffc531", "#ffe08a", "#ffb000", "#fff3c4"][i % 4]),
      });
    }
    return { bits, ms: 2700 };
  }
  // boo: a few little ghosts drifting across, bobbing.
  for (let i = 0; i < 7; i++) {
    const size = rand(54, 96);
    const fromLeft = i % 2 === 0;
    bits.push({
      style: {
        top: `${rand(8, 78)}%`,
        left: fromLeft ? `-${size}px` : "100%",
        width: size,
        height: size,
        ["--dx"]: `${(fromLeft ? 1 : -1) * rand(110, 130)}vw`,
        ["--dy"]: `${rand(-12, 12)}vh`,
        ["--o"]: rand(0.75, 0.95),
        animation: `pfx-drift ${rand(2.2, 2.8)}s ${rand(0, 0.6)}s ease-in-out both, pfx-bob .9s ease-in-out infinite`,
      },
      svg: ghostSvg(),
    });
  }
  return { bits, ms: 3500 };
}

// Plays one effect over the whole screen, then calls onDone. Nothing under reduced motion.
export function PlusStickerEffect({ effect, onDone }: { effect: PlusEffect; onDone: () => void }) {
  const [{ bits, ms }] = useState(() => makeBits(effect));
  const mounted = useMounted();
  useEffect(() => {
    const id = window.setTimeout(onDone, ms);
    return () => window.clearTimeout(id);
  }, [ms, onDone]);
  const nodes = useMemo(
    () =>
      bits.map((b, i) => (
        <i key={i} style={b.style as React.CSSProperties}>
          {b.svg}
        </i>
      )),
    [bits],
  );
  if (!mounted) return null;
  return createPortal(
    <div className="pfx" aria-hidden data-plus-effect={effect}>
      <style>{FX_CSS}</style>
      {nodes}
    </div>,
    document.body,
  );
}
