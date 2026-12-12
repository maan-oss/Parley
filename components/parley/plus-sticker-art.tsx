"use client";

// Parley Plus's stickers (lib/stickers.ts, PLUS_STICKERS): Boo, the ghost of a called-off plan (plan-off-art.tsx), in twelve
// moods. Each is drawn here as an SVG and moves with CSS while `playing` (on screen, and not under reduced motion): it
// floats, and does its own thing (waves, laughs, its heart beats, its balloons sway, its tears fall). A sticker in a chat
// has no bubble, so the ghost carries a fine edge and a soft shadow that hold it on a light wallpaper and a dark one.
//
// PlusStickerEffect is what some of them play over the whole chat the first time they are seen (messages.tsx): hearts
// rising, confetti, balloons, rain, stars, or little ghosts drifting by. It covers the screen without taking a tap, and
// is gone in under three seconds.

import { useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { PlusEffect } from "@/lib/stickers";
import { cn } from "@/lib/cn";
import { useMounted } from "./ui";

const BODY =
  "M60 150 C 56 112 56 60 104 46 C 150 34 172 76 168 116 L 168 150 C 163 160 154 160 149 150 C 144 140 136 140 131 150 C 126 160 117 160 112 150 C 107 140 99 140 94 150 C 89 160 80 160 75 150 C 70 141 63 142 60 150 Z";
const INK = "#26222e";
const EDGE = "rgb(40 34 60 / 0.26)";
const HEART = "M0 -3 C 0 -8 -7 -9 -8 -4 C -9 0 -4 4 0 8 C 4 4 9 0 8 -4 C 7 -9 0 -8 0 -3 Z";
const STAR = "M0 -10 L 2.9 -3.6 L 9.5 -3.1 L 4.5 1.4 L 5.9 8.1 L 0 4.6 L -5.9 8.1 L -4.5 1.4 L -9.5 -3.1 L -2.9 -3.6 Z";
const SPARK = "M0 -7 C 1 -2 2 -1 7 0 C 2 1 1 2 0 7 C -1 2 -2 1 -7 0 C -2 -1 -1 -2 0 -7 Z";

const CSS = `
.pst [class^="pst-"]{transform-box:fill-box;transform-origin:50% 50%}
.pst[data-play] .pst-float{animation:pst-float 2.6s ease-in-out infinite}
.pst[data-play] .pst-blink{animation:pst-blink 4.4s 1.2s ease-in-out infinite}
.pst[data-play] .pst-wave{transform-origin:10% 85%;animation:pst-wave .9s ease-in-out infinite}
.pst[data-play] .pst-shake{animation:pst-shake .5s ease-in-out infinite}
.pst[data-play] .pst-beat{animation:pst-beat 1s ease-in-out infinite}
.pst[data-play] .pst-sway{transform-origin:50% 100%;animation:pst-sway 2.4s ease-in-out infinite}
.pst[data-play] .pst-rise{animation:pst-rise 2.6s ease-in-out infinite}
.pst[data-play] .pst-drip{animation:pst-drip 1.3s ease-in infinite}
.pst[data-play] .pst-z{animation:pst-z 2.7s ease-out infinite}
.pst[data-play] .pst-twinkle{animation:pst-twinkle 1.4s ease-in-out infinite}
.pst[data-play] .pst-tremble{animation:pst-tremble .16s linear infinite}
.pst[data-play] .pst-nod{transform-origin:50% 100%;animation:pst-nod 1.6s ease-in-out infinite}
.pst[data-play] .pst-pop{animation:pst-pop 1.8s ease-out infinite}
.pst[data-play] .pst-thumb{transform-origin:0% 100%;animation:pst-thumb 1.4s ease-in-out infinite}
@keyframes pst-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes pst-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes pst-wave{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(22deg)}}
@keyframes pst-shake{0%,100%{transform:rotate(-3deg) translateY(0)}50%{transform:rotate(3deg) translateY(-2px)}}
@keyframes pst-beat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.18)}28%{transform:scale(1.06)}}
@keyframes pst-sway{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes pst-rise{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes pst-drip{0%{transform:translateY(0) scale(.6);opacity:0}15%{opacity:1;transform:translateY(2px) scale(1)}100%{transform:translateY(26px) scale(.9);opacity:0}}
@keyframes pst-z{0%{transform:translate(0,0) scale(.5);opacity:0}20%{opacity:1}100%{transform:translate(14px,-30px) scale(1.15);opacity:0}}
@keyframes pst-twinkle{0%,100%{transform:scale(.55) rotate(0);opacity:.5}50%{transform:scale(1.15) rotate(25deg);opacity:1}}
@keyframes pst-tremble{0%,100%{transform:translateX(0)}25%{transform:translateX(-1.4px)}75%{transform:translateX(1.4px)}}
@keyframes pst-nod{0%,60%,100%{transform:rotate(0)}30%{transform:rotate(-6deg) translateY(1px)}}
@keyframes pst-pop{0%{transform:translate(0,0) scale(.4);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(1) rotate(160deg);opacity:0}}
@keyframes pst-thumb{0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg) translateY(-2px)}}
html[data-reduce-motion="true"] .pst *{animation:none!important}
@media (prefers-reduced-motion: reduce){.pst *{animation:none!important}}
`;

type Eyes = "open" | "happy" | "closed" | "hearts" | "stars" | "wide" | "shades" | "wink" | "teary";
type Mouth = "smile" | "laugh" | "o" | "grin" | "frown" | "smirk";
type Arms = "rest" | "wave" | "up" | "thumb" | "cheeks" | "hug";
type Extra = "party" | "balloons" | "zzz" | "sparkles" | "joy" | "floatHearts";
type Mood = { eyes: Eyes; mouth: Mouth; arms: Arms; extras?: Extra[]; body?: "shake" | "tremble" | "nod" | "rise" };

const MOODS: Record<string, Mood> = {
  "plus-hi": { eyes: "open", mouth: "smile", arms: "wave" },
  "plus-laughing": { eyes: "happy", mouth: "laugh", arms: "rest", extras: ["joy"], body: "shake" },
  "plus-inLove": { eyes: "hearts", mouth: "smile", arms: "cheeks", extras: ["floatHearts"] },
  "plus-hug": { eyes: "happy", mouth: "smile", arms: "hug" },
  "plus-partyFace": { eyes: "happy", mouth: "laugh", arms: "up", extras: ["party"] },
  "plus-balloon": { eyes: "open", mouth: "smile", arms: "rest", extras: ["balloons"], body: "rise" },
  "plus-crying": { eyes: "teary", mouth: "frown", arms: "rest" },
  "plus-sleeping": { eyes: "closed", mouth: "o", arms: "rest", extras: ["zzz"] },
  "plus-thumbsUp": { eyes: "wink", mouth: "grin", arms: "thumb" },
  "plus-starStruck": { eyes: "stars", mouth: "laugh", arms: "up", extras: ["sparkles"] },
  "plus-shocked": { eyes: "wide", mouth: "o", arms: "cheeks", body: "tremble" },
  "plus-cool": { eyes: "shades", mouth: "smirk", arms: "rest", body: "nod" },
};

export function PlusStickerArt({ id, playing, alt = "", className }: { id: string; playing: boolean; alt?: string; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const mood = MOODS[id] ?? MOODS["plus-hi"];
  const fill = `pst-b-${uid}`;
  const light = `pst-l-${uid}`;
  const shadow = `pst-s-${uid}`;
  const body = mood.body === "shake" ? "pst-shake" : mood.body === "tremble" ? "pst-tremble" : mood.body === "nod" ? "pst-nod" : mood.body === "rise" ? "pst-rise" : "pst-float";
  const extras = new Set(mood.extras ?? []);
  const sheet = { fill: `url(#${fill})`, stroke: EDGE, strokeWidth: 2.2, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="12 -8 204 204" role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={cn("pst block size-full select-none", className)} data-play={playing ? "" : undefined} data-plus-sticker={id}>
      <style>{CSS}</style>
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.62" stopColor="#f6f4fb" />
          <stop offset="1" stopColor="#e2dfec" />
        </linearGradient>
        <radialGradient id={light} cx="0.36" cy="0.22" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <filter id={shadow} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#1d1830" floodOpacity="0.28" />
        </filter>
      </defs>

      {extras.has("balloons") && <Balloons />}

      <g className={body}>
        <g filter={`url(#${shadow})`}>
          <ArmsBack arms={mood.arms} sheet={sheet} />
          <path d={BODY} {...sheet} />
          <path d={BODY} fill={`url(#${light})`} />
          <Face eyes={mood.eyes} mouth={mood.mouth} />
          <ArmsFront arms={mood.arms} sheet={sheet} />
        </g>
        {extras.has("party") && <PartyHat />}
        {extras.has("zzz") && <Nightcap />}
      </g>

      {extras.has("zzz") && <Zzz />}
      {extras.has("sparkles") && <Sparkles />}
      {extras.has("joy") && <JoyTears />}
      {extras.has("floatHearts") && <FloatHearts />}
      {extras.has("party") && <Confetti />}
    </svg>
  );
}

function Face({ eyes, mouth }: { eyes: Eyes; mouth: Mouth }) {
  const arc = { fill: "none", stroke: INK, strokeWidth: 4.6, strokeLinecap: "round" as const };
  return (
    <g>
      {/* Cheeks. */}
      <ellipse cx="85" cy="109" rx="7.5" ry="4.2" fill="#ff8fa6" fillOpacity={eyes === "hearts" || eyes === "happy" ? 0.75 : 0.5} />
      <ellipse cx="146" cy="108" rx="7.5" ry="4.2" fill="#ff8fa6" fillOpacity={eyes === "hearts" || eyes === "happy" ? 0.75 : 0.5} />
      {eyes === "open" && (
        <g className="pst-blink">
          <ellipse cx="97" cy="92" rx="7.2" ry="9.6" fill={INK} />
          <ellipse cx="133" cy="91" rx="7.2" ry="9.6" fill={INK} />
          <circle cx="99.6" cy="88" r="2.6" fill="#fff" />
          <circle cx="135.6" cy="87" r="2.6" fill="#fff" />
        </g>
      )}
      {eyes === "happy" && (
        <g>
          <path d="M88 95 Q97 83 106 95" {...arc} />
          <path d="M124 94 Q133 82 142 94" {...arc} />
        </g>
      )}
      {eyes === "closed" && (
        <g>
          <path d="M88 91 Q97 99 106 91" {...arc} />
          <path d="M124 90 Q133 98 142 90" {...arc} />
        </g>
      )}
      {eyes === "wink" && (
        <g>
          <ellipse cx="97" cy="92" rx="7.2" ry="9.6" fill={INK} />
          <circle cx="99.6" cy="88" r="2.6" fill="#fff" />
          <path d="M124 93 Q133 85 142 93" {...arc} />
        </g>
      )}
      {eyes === "hearts" && (
        <g>
          <g transform="translate(97 92) scale(1.45)"><path className="pst-beat" d={HEART} fill="#ff3b5c" /></g>
          <g transform="translate(133 91) scale(1.45)"><path className="pst-beat" d={HEART} fill="#ff3b5c" /></g>
        </g>
      )}
      {eyes === "stars" && (
        <g>
          <g transform="translate(97 92) scale(1.15)"><path className="pst-twinkle" d={STAR} fill="#ffc531" stroke="#e59400" strokeWidth="1.4" strokeLinejoin="round" /></g>
          <g transform="translate(133 91) scale(1.15)"><path className="pst-twinkle" d={STAR} fill="#ffc531" stroke="#e59400" strokeWidth="1.4" strokeLinejoin="round" style={{ animationDelay: ".25s" }} /></g>
        </g>
      )}
      {eyes === "wide" && (
        <g>
          <circle cx="97" cy="90" r="11" fill="#fff" stroke={INK} strokeWidth="2.6" />
          <circle cx="133" cy="89" r="11" fill="#fff" stroke={INK} strokeWidth="2.6" />
          <circle cx="97" cy="91" r="4.2" fill={INK} />
          <circle cx="133" cy="90" r="4.2" fill={INK} />
        </g>
      )}
      {eyes === "teary" && (
        <g>
          <ellipse cx="97" cy="92" rx="7.6" ry="9.8" fill={INK} />
          <ellipse cx="133" cy="91" rx="7.6" ry="9.8" fill={INK} />
          <circle cx="100" cy="87.5" r="3.2" fill="#fff" />
          <circle cx="136" cy="86.5" r="3.2" fill="#fff" />
          <circle cx="94.5" cy="96" r="1.6" fill="#fff" />
          <circle cx="130.5" cy="95" r="1.6" fill="#fff" />
          <path d="M90 101 C 88 108 87 116 88 124" fill="none" stroke="#7cc4ff" strokeWidth="4.5" strokeLinecap="round" strokeOpacity="0.85" />
          <path d="M140 100 C 142 107 143 115 142 123" fill="none" stroke="#7cc4ff" strokeWidth="4.5" strokeLinecap="round" strokeOpacity="0.85" />
          <path className="pst-drip" d="M88 124 c -3 4 -3 7 0 8 c 3 -1 3 -4 0 -8 Z" fill="#7cc4ff" />
          <path className="pst-drip" d="M142 123 c -3 4 -3 7 0 8 c 3 -1 3 -4 0 -8 Z" fill="#7cc4ff" style={{ animationDelay: ".6s" }} />
        </g>
      )}
      {eyes === "shades" && (
        <g>
          <path d="M84 84 h26 a4 4 0 0 1 4 4 v6 a11 11 0 0 1 -11 11 h-8 a11 11 0 0 1 -11 -11 v-6 a4 4 0 0 1 4 -4 Z" fill="#1c1a24" />
          <path d="M120 83 h26 a4 4 0 0 1 4 4 v6 a11 11 0 0 1 -11 11 h-8 a11 11 0 0 1 -11 -11 v-6 a4 4 0 0 1 4 -4 Z" fill="#1c1a24" />
          <path d="M114 88 Q117 85 120 88" fill="none" stroke="#1c1a24" strokeWidth="3" />
          <path d="M88 89 l8 -3" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M124 88 l8 -3" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )}

      {mouth === "smile" && <path d="M105 112 Q115 123 125 112" {...arc} strokeWidth={4.2} />}
      {mouth === "smirk" && <path d="M106 115 Q117 120 127 110" {...arc} strokeWidth={4.2} />}
      {mouth === "frown" && <path d="M106 121 Q115 112 124 121" {...arc} strokeWidth={4.2} />}
      {mouth === "o" && (
        <g>
          <ellipse cx="115" cy="116" rx="6.2" ry="7.4" fill={INK} />
          <ellipse cx="115" cy="119.5" rx="3.4" ry="2.2" fill="#ff6f8a" fillOpacity="0.85" />
        </g>
      )}
      {mouth === "laugh" && (
        <g>
          <path d="M101 109 Q115 133 129 109 Q115 113 101 109 Z" fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M107 122 Q115 128 123 122 Q115 118 107 122 Z" fill="#ff6f8a" />
        </g>
      )}
      {mouth === "grin" && (
        <g>
          <path d="M100 110 Q115 128 130 110 Q115 115 100 110 Z" fill={INK} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M104 112 Q115 116 126 112 L 125 115 Q115 118 105 115 Z" fill="#fff" />
        </g>
      )}
    </g>
  );
}

type Sheet = { fill: string; stroke: string; strokeWidth: number; strokeLinejoin: "round" };

// The arms that sit behind the sheet (resting, waving, raised).
function ArmsBack({ arms, sheet }: { arms: Arms; sheet: Sheet }) {
  if (arms === "rest" || arms === "cheeks")
    return (
      <g>
        <path d="M66 112 C 50 108 42 116 44 124 C 46 131 56 128 64 122 Z" {...sheet} />
        <path d="M162 106 C 178 98 188 104 187 113 C 186 121 175 120 166 116 Z" {...sheet} />
      </g>
    );
  if (arms === "wave")
    return (
      <g>
        <path d="M66 112 C 50 108 42 116 44 124 C 46 131 56 128 64 122 Z" {...sheet} />
        <path className="pst-wave" d="M164 108 C 174 90 184 74 192 77 C 200 81 192 98 172 118 Z" {...sheet} />
      </g>
    );
  if (arms === "up")
    return (
      <g>
        <path className="pst-sway" d="M66 110 C 54 92 44 74 36 78 C 28 83 40 104 62 120 Z" {...sheet} />
        <path className="pst-sway" d="M164 104 C 176 86 186 68 194 72 C 202 77 190 98 168 116 Z" {...sheet} style={{ animationDelay: ".3s" }} />
      </g>
    );
  if (arms === "thumb")
    return <path d="M66 112 C 50 108 42 116 44 124 C 46 131 56 128 64 122 Z" {...sheet} />;
  return null;
}

// The arms in front of it (a thumb up, hands on its cheeks, a heart held close).
function ArmsFront({ arms, sheet }: { arms: Arms; sheet: Sheet }) {
  if (arms === "thumb")
    return (
      <g className="pst-thumb">
        <path d="M152 120 C 160 116 168 114 174 116 L 172 128 C 164 130 158 130 152 128 Z" {...sheet} />
        <rect x="176" y="87" width="11" height="24" rx="5.5" {...sheet} />
        <rect x="169" y="106" width="25" height="22" rx="8" {...sheet} />
        <path d="M171 113.5 h 10 M171 120.5 h 10" stroke={EDGE} strokeWidth="1.8" strokeLinecap="round" />
      </g>
    );
  if (arms === "cheeks")
    return (
      <g>
        <ellipse cx="76" cy="114" rx="9" ry="11" {...sheet} />
        <ellipse cx="155" cy="112" rx="9" ry="11" {...sheet} />
      </g>
    );
  if (arms === "hug")
    return (
      <g>
        <g transform="translate(115 136) scale(2.6)"><path className="pst-beat" d={HEART} fill="#ff3b5c" stroke="#d81e44" strokeWidth="0.7" /></g>
        <path d="M74 124 C 84 140 100 146 108 140 C 112 134 100 128 90 122 Z" {...sheet} />
        <path d="M156 120 C 148 138 132 146 124 140 C 120 134 132 128 142 120 Z" {...sheet} />
      </g>
    );
  return null;
}

function PartyHat() {
  return (
    <g transform="rotate(14 118 40)">
      <path d="M100 52 L 120 6 L 138 50 Q 119 57 100 52 Z" fill="#7a5cff" stroke="#4e33c9" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M106 38 L 132 36 M 110 26 L 129 24 M 114 15 L 125 14" stroke="#ffd34d" strokeWidth="4" strokeLinecap="round" />
      <circle cx="120" cy="6" r="6.5" fill="#ff5fa2" />
    </g>
  );
}

function Nightcap() {
  return (
    <g>
      <path d="M78 64 C 84 36 120 28 150 46 C 170 58 178 76 186 92 C 172 88 162 78 152 64 C 128 56 100 56 78 64 Z" fill="#4f6fe8" stroke="#3450b8" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M76 66 C 100 54 132 54 156 64" fill="none" stroke="#e9edff" strokeWidth="9" strokeLinecap="round" />
      <circle cx="188" cy="94" r="7" fill="#e9edff" />
    </g>
  );
}

function Zzz() {
  const z = (x: number, y: number, s: number, delay: number) => (
    <path key={delay} className="pst-z" d={`M${x} ${y} h${s} l${-s} ${s} h${s}`} fill="none" stroke="#7d8cff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" style={{ animationDelay: `${delay}s` }} />
  );
  return <g>{[z(168, 50, 12, 0), z(184, 34, 9, 0.9), z(194, 20, 7, 1.8)]}</g>;
}

function Balloons() {
  const balloon = (cx: number, cy: number, c: string, d: number) => (
    <g key={c} className="pst-sway" style={{ animationDelay: `${d}s` }}>
      <path d={`M${cx} ${cy + 20} C ${cx - 4} ${cy + 46}, ${cx + 10} ${cy + 64}, 186 112`} fill="none" stroke="#8a8598" strokeWidth="1.6" />
      <ellipse cx={cx} cy={cy} rx="15" ry="18" fill={c} />
      <path d={`M${cx - 4} ${cy + 17} l4 5 l4 -5 Z`} fill={c} />
      <ellipse cx={cx - 5} cy={cy - 6} rx="4" ry="6" fill="#fff" fillOpacity="0.45" />
    </g>
  );
  return <g>{[balloon(168, 30, "#ff4d6d", 0), balloon(194, 46, "#4fa3ff", 0.4), balloon(150, 16, "#ffc531", 0.8)]}</g>;
}

function Sparkles() {
  return (
    <g fill="#ffc531">
      <g transform="translate(56 50)"><path className="pst-twinkle" d={SPARK} /></g>
      <g transform="translate(178 40) scale(.8)"><path className="pst-twinkle" d={SPARK} style={{ animationDelay: ".4s" }} /></g>
      <g transform="translate(190 128) scale(.7)"><path className="pst-twinkle" d={SPARK} style={{ animationDelay: ".8s" }} /></g>
      <g transform="translate(40 120) scale(.6)"><path className="pst-twinkle" d={SPARK} style={{ animationDelay: "1.1s" }} /></g>
    </g>
  );
}

function JoyTears() {
  return (
    <g fill="#7cc4ff">
      <path className="pst-pop" d="M84 96 c -4 4 -4 8 0 9 c 4 -1 4 -5 0 -9 Z" style={{ ["--dx" as string]: "-16px", ["--dy" as string]: "-10px" }} />
      <path className="pst-pop" d="M146 95 c -4 4 -4 8 0 9 c 4 -1 4 -5 0 -9 Z" style={{ ["--dx" as string]: "16px", ["--dy" as string]: "-12px", animationDelay: ".5s" }} />
    </g>
  );
}

function FloatHearts() {
  return (
    <g fill="#ff3b5c">
      <g transform="translate(160 56) scale(1.1)"><path className="pst-z" d={HEART} /></g>
      <g transform="translate(176 40) scale(.8)"><path className="pst-z" d={HEART} style={{ animationDelay: ".9s" }} fill="#ff7a93" /></g>
      <g transform="translate(60 52) scale(.9)"><path className="pst-z" d={HEART} style={{ animationDelay: "1.6s" }} /></g>
    </g>
  );
}

function Confetti() {
  const bits = [
    [52, 40, "#ff5fa2", "-14px", "-18px"],
    [180, 30, "#4fa3ff", "14px", "-16px"],
    [44, 92, "#ffc531", "-18px", "-6px"],
    [196, 86, "#22c38e", "16px", "-8px"],
    [70, 20, "#7a5cff", "-8px", "-14px"],
  ] as const;
  return (
    <g>
      {bits.map(([x, y, c, dx, dy], i) => (
        <rect key={i} className="pst-pop" x={x} y={y} width="6" height="10" rx="1.5" fill={c} style={{ ["--dx" as string]: dx, ["--dy" as string]: dy, animationDelay: `${i * 0.3}s` }} />
      ))}
    </g>
  );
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
