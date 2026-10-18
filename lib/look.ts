import type { TargetAndTransition } from "motion/react";
import type { MotionName } from "./types";
// Shared looks: status backgrounds and chat wallpapers. Each is a single CSS background value.
export const STATUS_BACKGROUNDS: Record<string, string> = {
  dusk: "radial-gradient(120% 90% at 20% 0%, #5b5650 0%, #1f1d1a 60%, #12110f 100%)",
  ember: "radial-gradient(120% 90% at 80% 0%, #e1a36b 0%, #9b4f2a 45%, #2a1710 100%)",
  moss: "radial-gradient(120% 90% at 10% 10%, #a9c49a 0%, #4b6b45 50%, #1a2a18 100%)",
  ocean: "radial-gradient(120% 90% at 90% 0%, #8fd0e6 0%, #2f6f8f 50%, #0f2a3a 100%)",
  plum: "radial-gradient(120% 90% at 30% 0%, #c9a4d6 0%, #6b3f7a 50%, #241531 100%)",
  paper: "linear-gradient(180deg, #fbf8f2 0%, #ebe5d6 100%)",
  graphite: "linear-gradient(180deg, #4a4a4a 0%, #1c1c1c 100%)",
  sand: "radial-gradient(120% 90% at 50% 0%, #f2e3c6 0%, #d8b98b 60%, #8a6a40 100%)",
};

// Light status backgrounds need dark text; everything else takes white.
export function isLightStatus(bg: string | undefined) {
  return bg === "paper" || bg === "sand";
}

// The faces a text update can be set in. Each is a CSS variable from app/layout.tsx (loaded only when a page
// shows that face) holding the face alone; the Devanagari and Arabic faces follow it, so Hindi and Arabic
// words still have letters. The default is the app's own stack, which already has them.
// `scale` evens out how big each face looks at the same size; `weight` is the one it's drawn in.
export const STATUS_FONTS = {
  sans: { family: "var(--font-stack)", scale: 1, weight: 700 },
  serif: { family: "var(--font-status-serif)", scale: 1.04, weight: 600 },
  hand: { family: "var(--font-status-hand)", scale: 1.32, weight: 700 },
  condensed: { family: "var(--font-status-condensed)", scale: 1.12, weight: 600 },
  mono: { family: "var(--font-status-mono)", scale: 0.86, weight: 700 },
} as const;
export type StatusFont = keyof typeof STATUS_FONTS;
export const STATUS_FONT_IDS = Object.keys(STATUS_FONTS) as StatusFont[];

export function isStatusFont(value: unknown): value is StatusFont {
  return typeof value === "string" && Object.hasOwn(STATUS_FONTS, value);
}

// The font-family, size and weight for a text update's words. The size steps down as the words get longer, the
// same in the composer, the viewer and (scaled) the thumbnail, so an update looks as it was written.
export function statusTextStyle(text: string, font: string | undefined, base = 1) {
  const f = STATUS_FONTS[isStatusFont(font) ? font : "sans"];
  const n = [...text].length;
  const lines = text.split("\n").length;
  const weight = Math.max(n, lines * 18);
  const px = weight <= 24 ? 40 : weight <= 60 ? 33 : weight <= 120 ? 27 : weight <= 240 ? 22 : weight <= 420 ? 18.5 : 16;
  return {
    fontFamily: f === STATUS_FONTS.sans ? f.family : `${f.family}, var(--font-devanagari), var(--font-arabic), system-ui, sans-serif`,
    fontWeight: f.weight,
    fontSize: Math.round(px * f.scale * base * 10) / 10,
    lineHeight: px >= 27 ? 1.14 : 1.28,
  };
}

// ----- Chat themes -----
// Each theme is layers of colour and texture laid over the page's own background (so it works in the light and the
// dark theme alike): a fine grain so it reads as a surface rather than a flat fill, a light source, a deeper tone
// opposite it, and a wash that ties the two together. The chat draws `css` over its own background; a preview draws
// it over var(--background).

export interface Wallpaper {
  id: string;
  label: string;
  css: string;
}

// A fine, even grain: grey noise at a low alpha, so it shows on cream and on charcoal. One small tile, repeated.
function grain(alpha: number, size = 180) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 ${alpha}'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'")}") 0 0 / ${size}px ${size}px`;
}

const layers = (...parts: string[]) => parts.join(", ");

export const WALLPAPERS: Wallpaper[] = [
  { id: "default", label: "Default", css: "none" },
  {
    // Warm laid paper: a fine dot screen, daylight from the top and a slightly deeper tone at the foot.
    id: "paper",
    label: "Paper",
    css: layers(
      grain(0.07),
      "radial-gradient(circle at 1px 1px, color-mix(in oklab, var(--foreground) 9%, transparent) 0.85px, transparent 1.3px) 0 0 / 15px 15px",
      "radial-gradient(130% 62% at 50% -12%, rgb(255 240 206 / 0.42), transparent 70%)",
      "radial-gradient(120% 80% at 50% 118%, rgb(132 100 58 / 0.16), transparent 66%)",
      "linear-gradient(180deg, rgb(230 212 176 / 0.14), rgb(200 174 130 / 0.2))",
    ),
  },
  {
    // The sky after sunset: indigo overhead, a rose band, and the last amber low on the horizon.
    id: "dusk",
    label: "Dusk",
    css: layers(
      grain(0.06),
      "radial-gradient(115% 70% at 12% -6%, rgb(118 104 204 / 0.36), transparent 64%)",
      "radial-gradient(85% 55% at 104% 38%, rgb(222 128 158 / 0.22), transparent 62%)",
      "radial-gradient(125% 68% at 30% 112%, rgb(244 166 100 / 0.3), transparent 64%)",
      "linear-gradient(180deg, rgb(70 58 128 / 0.16), rgb(160 102 118 / 0.12))",
    ),
  },
  {
    // Clear water: light falling in from the top corner, a sheen across it, and the deep blue below.
    id: "ocean",
    label: "Ocean",
    css: layers(
      grain(0.06),
      "linear-gradient(118deg, transparent 30%, rgb(255 255 255 / 0.1) 44%, transparent 58%)",
      "radial-gradient(110% 68% at 100% -4%, rgb(128 208 228 / 0.38), transparent 62%)",
      "radial-gradient(125% 80% at -6% 106%, rgb(26 92 134 / 0.36), transparent 64%)",
      "linear-gradient(172deg, rgb(74 164 194 / 0.14), rgb(20 72 112 / 0.18))",
    ),
  },
  {
    // A banked fire: a low orange glow rising from the foot, a deep red edge, and soot at the top.
    id: "ember",
    label: "Ember",
    css: layers(
      grain(0.06),
      "radial-gradient(120% 70% at 22% 112%, rgb(246 152 82 / 0.42), transparent 64%)",
      "radial-gradient(90% 60% at 104% 96%, rgb(214 80 50 / 0.26), transparent 60%)",
      "radial-gradient(105% 62% at 88% -8%, rgb(118 40 28 / 0.24), transparent 62%)",
      "linear-gradient(180deg, rgb(122 54 32 / 0.1), rgb(234 142 82 / 0.16))",
    ),
  },
  {
    // A shaded forest floor: sage light through the canopy at the top, deep green moss at the foot.
    id: "moss",
    label: "Moss",
    css: layers(
      grain(0.07),
      "radial-gradient(112% 70% at -4% -6%, rgb(182 212 154 / 0.4), transparent 64%)",
      "radial-gradient(70% 48% at 88% 18%, rgb(218 226 164 / 0.2), transparent 62%)",
      "radial-gradient(110% 72% at 104% 106%, rgb(58 102 62 / 0.34), transparent 64%)",
      "linear-gradient(180deg, rgb(124 164 108 / 0.12), rgb(54 90 58 / 0.16))",
    ),
  },
];

// A photo of the person's own as a chat theme is saved as "photo:<media id>" (an upload from components/parley/upload.ts).
const PHOTO_WALLPAPER = /^photo:([A-Za-z0-9_-]{8,64})$/;

export function photoWallpaperId(mediaId: string): string {
  return `photo:${mediaId}`;
}

// The /media/ address of a photo theme, or null for a built-in one.
export function wallpaperPhoto(id: string | undefined): string | null {
  const m = id ? PHOTO_WALLPAPER.exec(id) : null;
  return m ? `/media/${m[1]}` : null;
}

// The theme a chat should draw, built-in or the person's own photo. A photo is softened toward the page's background a
// little, so messages stay easy to read on any picture.
export function findWallpaper(id: string | undefined): Wallpaper | undefined {
  const src = wallpaperPhoto(id);
  if (src && id) {
    const veil = "color-mix(in oklab, var(--background) 24%, transparent)";
    return { id, label: "Photo", css: `linear-gradient(${veil}, ${veil}), url("${src}") center / cover no-repeat` };
  }
  return WALLPAPERS.find((w) => w.id === id);
}

export const EMOJI_QUICK = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

// ----- Stickers -----
// A sticker is an emoji drawn large on its own colour (hueGradient). Each colour is picked to set its glyph off:
// a cool ground under a warm face, a warm one under something green or blue. Every glyph is from Emoji 12 or
// earlier, so it draws on older phones and on Windows 10 too: newer ones show there as an empty box.

export interface Sticker {
  glyph: string;
  hue: number;
}

export type StickerPackId = "moods" | "critters" | "treats";

export const STICKER_PACKS: { id: StickerPackId; stickers: Sticker[] }[] = [
  {
    id: "moods",
    stickers: [
      { glyph: "🥳", hue: 264 },
      { glyph: "😍", hue: 198 },
      { glyph: "😂", hue: 222 },
      { glyph: "🤩", hue: 278 },
      { glyph: "😎", hue: 172 },
      { glyph: "🥺", hue: 336 },
      { glyph: "🤯", hue: 186 },
      { glyph: "😴", hue: 250 },
      { glyph: "🤗", hue: 300 },
      { glyph: "🤔", hue: 160 },
      { glyph: "👍", hue: 210 },
      { glyph: "🙏", hue: 236 },
    ],
  },
  {
    id: "critters",
    stickers: [
      { glyph: "🦊", hue: 198 },
      { glyph: "🐸", hue: 18 },
      { glyph: "🐼", hue: 63 },
      { glyph: "🐱", hue: 243 },
      { glyph: "🐶", hue: 108 },
      { glyph: "🦄", hue: 153 },
      { glyph: "🐧", hue: 288 },
      { glyph: "🦋", hue: 333 },
    ],
  },
  {
    id: "treats",
    stickers: [
      { glyph: "🍕", hue: 180 },
      { glyph: "🍩", hue: 135 },
      { glyph: "🍉", hue: 45 },
      { glyph: "🍦", hue: 315 },
      { glyph: "☕", hue: 90 },
      { glyph: "🌈", hue: 225 },
      { glyph: "🚀", hue: 270 },
      { glyph: "🌵", hue: 0 },
    ],
  },
];

// Every still sticker's glyph, in the order the panel shows them.
export const STICKER_GLYPHS = STICKER_PACKS.flatMap((p) => p.stickers.map((s) => s.glyph));

// Motion stickers: the glyph moves in a loop. These stand in for GIFs. `id` names the sticker (media.sticker.*);
// `motion` is one of the eight loops below, which a message carries so every reader sees it move the same way.
export interface MotionSticker extends Sticker {
  id: string;
  motion: MotionName;
  label: string;
}

export const MOTION_STICKERS: MotionSticker[] = [
  { id: "hi", glyph: "👋", motion: "wave", label: "Hi", hue: 150 },
  { id: "love", glyph: "❤️", motion: "pulse", label: "Love", hue: 210 },
  { id: "lol", glyph: "🤣", motion: "shake", label: "LOL", hue: 330 },
  { id: "yay", glyph: "🎉", motion: "pop", label: "Yay", hue: 270 },
  { id: "lit", glyph: "🔥", motion: "flicker", label: "Lit", hue: 180 },
  { id: "woo", glyph: "🙌", motion: "bounce", label: "Woo", hue: 300 },
  { id: "aww", glyph: "🥰", motion: "pulse", label: "Aww", hue: 120 },
  { id: "boo", glyph: "👻", motion: "float", label: "Boo", hue: 0 },
  { id: "ball", glyph: "🏀", motion: "bounce", label: "Ball", hue: 90 },
  { id: "up", glyph: "🎈", motion: "float", label: "Up", hue: 60 },
  { id: "star", glyph: "⭐", motion: "spin", label: "Star", hue: 240 },
  { id: "waddle", glyph: "🐧", motion: "wave", label: "Waddle", hue: 30 },
];

// How each loop moves, for motion/react. Distances are fractions of the glyph's own size, so a loop looks the same
// at any size. The glyph takes about half its tile, which leaves a quarter of the tile (half a glyph) on every
// side: every loop stays inside that, so nothing is cut off by the tile's edge. `origin` is the point it turns about.
export interface StickerLoop {
  animate: TargetAndTransition;
  duration: number;
  times?: number[];
  ease?: "linear" | "easeInOut";
  origin: string;
}

export const STICKER_LOOPS: Record<MotionName, StickerLoop> = {
  wave: { animate: { rotate: [0, 16, -9, 16, -6, 10, 0, 0] }, times: [0, 0.12, 0.26, 0.4, 0.54, 0.68, 0.82, 1], duration: 1.7, origin: "70% 90%" },
  pop: { animate: { scale: [1, 0.66, 1.18, 0.96, 1, 1], rotate: [0, 0, -6, 3, 0, 0] }, times: [0, 0.2, 0.38, 0.46, 0.55, 1], duration: 2.2, origin: "50% 50%" },
  spin: { animate: { rotate: [0, 360] }, duration: 2.6, ease: "linear", origin: "50% 50%" },
  bounce: {
    animate: { y: ["0%", "0%", "-30%", "0%", "0%", "0%"], scaleY: [1, 0.86, 1.04, 0.9, 1.02, 1], scaleX: [1, 1.08, 0.97, 1.05, 0.99, 1] },
    times: [0, 0.14, 0.42, 0.7, 0.84, 1],
    duration: 1.3,
    origin: "50% 100%",
  },
  pulse: { animate: { scale: [1, 1.18, 0.95, 1.12, 1, 1] }, times: [0, 0.22, 0.36, 0.5, 0.66, 1], duration: 1.4, origin: "50% 55%" },
  shake: {
    animate: { x: ["0%", "-16%", "16%", "-13%", "13%", "-6%", "6%", "0%", "0%"], rotate: [0, -6, 6, -5, 5, -2, 2, 0, 0] },
    times: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 1],
    duration: 1.8,
    ease: "linear",
    origin: "50% 85%",
  },
  float: { animate: { y: ["0%", "-20%", "0%"], rotate: [-4, 4, -4] }, duration: 2.8, origin: "50% 50%" },
  flicker: {
    animate: { scaleX: [1, 0.97, 1.03, 0.98, 1], scaleY: [1, 1.05, 0.96, 1.04, 1], filter: ["brightness(1) saturate(1)", "brightness(1.18) saturate(1.3)", "brightness(0.94) saturate(1.1)", "brightness(1.14) saturate(1.25)", "brightness(1) saturate(1)"] },
    duration: 0.9,
    origin: "50% 85%",
  },
};

export const CHAT_HUES = [24, 200, 330, 150, 280, 15, 230, 60, 120, 300, 170];

export function hueGradient(hue: number) {
  return `linear-gradient(135deg, hsl(${hue} 70% 62%), hsl(${(hue + 40) % 360} 65% 42%))`;
}

// A stable colour for a new group or community, picked from its name (so nothing random happens during render).
export function hueFor(name: string): number {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CHAT_HUES[h % CHAT_HUES.length];
}
