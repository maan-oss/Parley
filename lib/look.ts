import type { TargetAndTransition } from "motion/react";
import type { MotionName } from "./types";
// Shared looks: status backgrounds and chat wallpapers. Each is a single CSS background value.

// ----- Status backgrounds -----
// A text update sits on one bold colour, as in WhatsApp: flat, with the gentlest light-to-deep wash so it doesn't look
// printed. Every colour but the last carries white words at 4.5:1 or better (the lightest point of its wash
// included); the last is light, for dark words. The order is the row of swatches in the composer.
const STATUS_COLORS = {
  teal: "#0b7a70",
  green: "#147d46",
  blue: "#1d68d6",
  indigo: "#4450d4",
  violet: "#7445d9",
  magenta: "#b5288a",
  rose: "#c2265f",
  coral: "#c33d2c",
  orange: "#b3520b",
  amber: "#a06000",
  slate: "#4a5a6e",
  midnight: "#1e2b47",
  cream: "#f4eee2",
} as const;
export type StatusBackground = keyof typeof STATUS_COLORS;

// The light colour deepens less, so it stays cream rather than turning grey at the foot.
const statusWash = (c: string, deepen = 14) => `linear-gradient(165deg, color-mix(in oklab, ${c} 96%, #fff) 0%, ${c} 45%, color-mix(in oklab, ${c} ${100 - deepen}%, #000) 100%)`;

export const STATUS_BACKGROUNDS = Object.fromEntries(Object.entries(STATUS_COLORS).map(([id, c]) => [id, statusWash(c, id === "cream" ? 6 : 14)])) as Record<StatusBackground, string>;
export const STATUS_BACKGROUND_IDS = Object.keys(STATUS_COLORS) as StatusBackground[];
// A new text update starts on this one.
export const DEFAULT_STATUS_BACKGROUND: StatusBackground = "teal";

// The backgrounds updates were shared on before (Dusk, Ember and the rest): no longer offered, still drawn, so an
// update shared on one looks as it did. "dusk" is also what a photo or video update carries.
const LEGACY_STATUS_BACKGROUNDS: Record<string, string> = {
  dusk: "radial-gradient(120% 90% at 20% 0%, #5b5650 0%, #1f1d1a 60%, #12110f 100%)",
  ember: "radial-gradient(120% 90% at 80% 0%, #e1a36b 0%, #9b4f2a 45%, #2a1710 100%)",
  moss: "radial-gradient(120% 90% at 10% 10%, #a9c49a 0%, #4b6b45 50%, #1a2a18 100%)",
  ocean: "radial-gradient(120% 90% at 90% 0%, #8fd0e6 0%, #2f6f8f 50%, #0f2a3a 100%)",
  plum: "radial-gradient(120% 90% at 30% 0%, #c9a4d6 0%, #6b3f7a 50%, #241531 100%)",
  paper: "linear-gradient(180deg, #fbf8f2 0%, #ebe5d6 100%)",
  graphite: "linear-gradient(180deg, #4a4a4a 0%, #1c1c1c 100%)",
  sand: "radial-gradient(120% 90% at 50% 0%, #f2e3c6 0%, #d8b98b 60%, #8a6a40 100%)",
};

export function isStatusBackground(value: unknown): value is StatusBackground {
  return typeof value === "string" && Object.hasOwn(STATUS_COLORS, value);
}

// The CSS background for an update's colour, current or legacy. One this version doesn't know draws as the default.
export function statusBackground(id: string | undefined): string {
  if (isStatusBackground(id)) return STATUS_BACKGROUNDS[id];
  return (id && Object.hasOwn(LEGACY_STATUS_BACKGROUNDS, id) ? LEGACY_STATUS_BACKGROUNDS[id] : undefined) ?? STATUS_BACKGROUNDS[DEFAULT_STATUS_BACKGROUND];
}

// Light status backgrounds need dark text; everything else takes white.
export function isLightStatus(bg: string | undefined) {
  return bg === "cream" || bg === "paper" || bg === "sand";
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
// What people pick for a chat in WhatsApp: the plain background, the doodle pattern, a solid colour, or a photo of
// their own. Each theme is a CSS background laid over the page's own background. The chat draws `css` over its own
// background; a preview draws it over var(--background). Colours come from theme tokens (app/globals.css), so each
// has its light and its dark shade.

export interface Wallpaper {
  id: string;
  label: string;
  css: string;
  // How a small tile in the theme sheet draws it, when that differs from `css` (a pattern, drawn smaller there).
  preview?: string;
}

// ----- Doodles -----
// The classic messenger pattern, drawn for Parley: everyday things in a thin line (a chat bubble, a paper plane, coffee,
// pizza, a camera, a palm tree and the rest) on a staggered grid, each turned a little, with small sparks between.
// Drawn in a warm grey at a low opacity, so the lines sit just darker than a light background and just lighter than a
// dark one. Each shape is drawn once on a 24-unit grid (round caps and joins) and placed by reference; a shape that
// crosses the tile's edge is drawn again on the far side, so the tile repeats without a seam.

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const DOODLE_SHAPES = [
  // A chat bubble with three dots.
  "M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4.5 3.5v-3.5H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z M8.5 11.5h.01 M12 11.5h.01 M15.5 11.5h.01",
  // A paper plane.
  "M21.5 3 2.5 10.5l7 3 3 7.5z M9.5 13.5 21.5 3",
  // Coffee, steaming.
  "M4.5 9.5h12v4.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z M16.5 11h1.5a2.5 2.5 0 0 1 0 5h-1.8 M8.5 3.5c-1 1.2 1 2.2 0 3.6 M12.5 3.5c-1 1.2 1 2.2 0 3.6",
  // A slice of pizza.
  `M3.5 6.5C9 3.8 15 3.8 20.5 6.5L12 21.5z M5.4 9.8c4.3-1.9 8.9-1.9 13.2 0 ${circle(10, 12.8, 1.1)} ${circle(13.8, 14.4, 1)} ${circle(12.1, 17.4, 0.8)}`,
  // A heart.
  "M12 20.5S3.5 15.6 3.5 9.6A4.6 4.6 0 0 1 12 7.1a4.6 4.6 0 0 1 8.5 2.5c0 6-8.5 10.9-8.5 10.9z",
  // A camera.
  `M3.5 8.5a2 2 0 0 1 2-2H8l1.6-2.2h4.8L16 6.5h2.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z ${circle(12, 12.8, 3.6)}`,
  // Two notes.
  `M9 17.5V5.5l11-2v12 ${circle(6.7, 17.5, 2.3)} ${circle(17.7, 15.5, 2.3)}`,
  // The sun.
  `${circle(12, 12, 4)} M12 2.5V5 M12 19v2.5 M2.5 12H5 M19 12h2.5 M5.3 5.3l1.8 1.8 M16.9 16.9l1.8 1.8 M5.3 18.7l1.8-1.8 M16.9 7.1l1.8-1.8`,
  // A palm tree on the beach.
  "M11.5 21.5c.3-4.5 1.2-8.5 2.6-11.5 M14.1 10C12.3 7 8.4 6.4 5.6 8.3 M14.1 10c.8-3.3 4.2-5 7-3.6 M14.1 10c-.3-3.2 1.3-5.7 3.6-6.6 M14.1 10c2.7.4 5 2.4 5.5 5 M7 21.5h10",
  // An ice cream cone.
  "M8 10.5l4 11 4-11 M7 10.5a5 5 0 0 1 10 0z",
  // A letter.
  "M3.5 6.5h17v11h-17z M3.5 7l8.5 6.5L20.5 7",
  // A map pin.
  `M12 21.5s-6.5-6-6.5-11.5a6.5 6.5 0 0 1 13 0c0 5.5-6.5 11.5-6.5 11.5z ${circle(12, 10, 2.4)}`,
  // A star.
  "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z",
  // A leaf.
  "M5 19C5 10.5 10.5 5 19.5 4.5 19 13.5 13.5 19 5 19z M5 19l8-8",
  // A doughnut with sprinkles.
  `${circle(12, 12, 8)} ${circle(12, 12, 2.6)} M8.5 7.8l1.2.6 M15 7.5l.8 1 M16.6 13.4l1-.7 M7.4 14.6l.6 1.1 M12.5 17.3h1.2`,
  // A balloon on its string.
  "M12 15.2c-3.4 0-5.8-3-5.8-6.2a5.8 5.8 0 0 1 11.6 0c0 3.2-2.4 6.2-5.8 6.2z M11 16.8h2l-1-1.6z M12 16.8c-.4 1.7 1.4 2.6.6 4.7",
  // The moon.
  "M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1z",
  // Headphones.
  "M4 16v-4a8 8 0 0 1 16 0v4 M4 15.5h3v5H5.5A1.5 1.5 0 0 1 4 19z M20 15.5h-3v5h1.5A1.5 1.5 0 0 0 20 19z",
  // A bicycle.
  `${circle(6, 16, 3.6)} ${circle(18, 16, 3.6)} M6 16l3.2-7h6.3L18 16 M9.2 9l3.3 7H18 M8 6.5h3`,
  // A cloud.
  "M7 18.5h10.5a4 4 0 0 0 .6-7.95A5.6 5.6 0 0 0 7.3 11.6 3.5 3.5 0 0 0 7 18.5z",
  // A smile.
  `${circle(12, 12, 8.5)} M8.8 14.2a4 4 0 0 0 6.4 0 M9.3 9.8h.01 M14.7 9.8h.01`,
  // An open book.
  "M3.5 5.5c3-1.2 5.8-1 8.5 1 2.7-2 5.5-2.2 8.5-1v13c-3-1.2-5.8-1-8.5 1-2.7-2-5.5-2.2-8.5-1z M12 6.5v13",
  // A present.
  "M4 10h16v3H4z M5 13h14v7.5H5z M12 10v10.5 M12 10c-1.5-3.5-5.5-4.5-5.5-2S10 10 12 10z M12 10c1.5-3.5 5.5-4.5 5.5-2S14 10 12 10z",
  // A phone.
  "M7.5 3h9A1.5 1.5 0 0 1 18 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7.5 3z M10.5 18h3",
  // A suitcase.
  "M4 8h16v11H4z M9 8V5.5h6V8 M9 8v11 M15 8v11",
];
// The little marks between them: a plus, a dot and a four-point spark.
const DOODLE_SPARKS = ["M12 8.5v7 M8.5 12h7", circle(12, 12, 1.6), "M12 7.5l1.2 3.3 3.3 1.2-3.3 1.2L12 16.5l-1.2-3.3L7.5 12l3.3-1.2z"];

// The tile's side in CSS pixels, its grid (an even number of rows, so the staggered rows meet across the seam), and the
// size a shape is drawn at.
const DOODLE_TILE = 384;
const DOODLE_GRID = 8;
const DOODLE_SIZE = 25;

// The tile as a CSS background, drawn `shown` pixels wide. Smaller than the tile, the lines are drawn thicker in
// proportion, so a preview has the same weight of line as the chat.
function doodleTile(shown = DOODLE_TILE): string {
  // A fixed seed, so the pattern is the same on every device and in every build.
  let seed = 7;
  const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const cell = DOODLE_TILE / DOODLE_GRID;
  const marks: string[] = [];
  const place = (shape: number, x: number, y: number, size: number, turn: number) => {
    const reach = size * 0.8;
    for (const dx of [-DOODLE_TILE, 0, DOODLE_TILE]) {
      for (const dy of [-DOODLE_TILE, 0, DOODLE_TILE]) {
        const px = x + dx;
        const py = y + dy;
        if (px + reach < 0 || px - reach > DOODLE_TILE || py + reach < 0 || py - reach > DOODLE_TILE) continue;
        marks.push(`<use href='#d${shape}' transform='translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${turn.toFixed(0)}) scale(${(size / 24).toFixed(3)})'/>`);
      }
    }
  };
  const order = DOODLE_SHAPES.map((_, i) => i);
  for (let row = 0; row < DOODLE_GRID; row++) {
    // Each row draws from a fresh shuffle, so neighbours differ.
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (let col = 0; col < DOODLE_GRID; col++) {
      const x = (col + 0.5 + (row % 2 ? 0.5 : 0)) * cell + (random() - 0.5) * cell * 0.22;
      const y = (row + 0.5) * cell + (random() - 0.5) * cell * 0.22;
      place(order[col], x, y, DOODLE_SIZE * (0.92 + random() * 0.16), (random() - 0.5) * 50);
      const sx = x + cell * 0.5 + (random() - 0.5) * 6;
      const sy = y + cell * 0.5 + (random() - 0.5) * 6;
      if (random() < 0.7) place(DOODLE_SHAPES.length + Math.floor(random() * DOODLE_SPARKS.length), sx, sy, 10 + random() * 3, random() * 90);
    }
  }
  const defs = [...DOODLE_SHAPES, ...DOODLE_SPARKS].map((d, i) => `<path id='d${i}' transform='translate(-12 -12)' d='${d}'/>`).join("");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${DOODLE_TILE}' height='${DOODLE_TILE}' viewBox='0 0 ${DOODLE_TILE} ${DOODLE_TILE}'><g fill='none' stroke='rgb(122,112,98)' stroke-opacity='0.3' stroke-width='${((1.35 * DOODLE_TILE) / shown).toFixed(2)}' stroke-linecap='round' stroke-linejoin='round'><defs>${defs}</defs>${marks.join("")}</g></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E")}") 0 0 / ${shown}px ${shown}px`;
}

// ----- Solid colours -----
// Eight quiet colours, each a token with a light shade and a dark one (app/globals.css: --wp-<id>), so a chat in either
// theme keeps its bubbles easy to read.
const WALLPAPER_COLORS = ["sage", "mint", "sky", "iris", "lavender", "blush", "peach", "butter"] as const;
const solid = (id: string) => `linear-gradient(var(--wp-${id}), var(--wp-${id}))`;

export const WALLPAPERS: Wallpaper[] = [
  { id: "default", label: "Default", css: "none" },
  // In the sheet's small tiles the pattern is drawn at about half size, so a tile shows the pattern rather than two shapes.
  { id: "doodles", label: "Doodles", css: doodleTile(), preview: doodleTile(176) },
  ...WALLPAPER_COLORS.map((id) => ({ id, label: id, css: solid(id) })),
];

// A fine, even grain: grey noise at a low alpha, so it shows on cream and on charcoal. One small tile, repeated.
function grain(alpha: number, size = 180) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 ${alpha}'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'")}") 0 0 / ${size}px ${size}px`;
}

const layers = (...parts: string[]) => parts.join(", ");

// The washes chats could be given before (Paper, Dusk, Ocean, Ember, Moss): no longer offered, still drawn, so a chat
// set to one looks as it did.
const LEGACY_WALLPAPERS: Wallpaper[] = [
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

// The theme a chat should draw: built-in, one from before, or the person's own photo. A photo is softened toward the
// page's background a little, so messages stay easy to read on any picture, and dimmed in the dark theme
// (--wp-photo-dim, app/globals.css), as WhatsApp dims a wallpaper at night.
export function findWallpaper(id: string | undefined): Wallpaper | undefined {
  const src = wallpaperPhoto(id);
  if (src && id) {
    const veil = "color-mix(in oklab, var(--background) 24%, transparent)";
    return { id, label: "Photo", css: `linear-gradient(var(--wp-photo-dim), var(--wp-photo-dim)), linear-gradient(${veil}, ${veil}), url("${src}") center / cover no-repeat` };
  }
  return WALLPAPERS.find((w) => w.id === id) ?? LEGACY_WALLPAPERS.find((w) => w.id === id);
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
