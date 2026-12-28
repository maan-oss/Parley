// Shared looks: status backgrounds and chat wallpapers. Each is a single CSS background value.

// ----- Status backgrounds -----
// A text update sits on one bold colour, as in WhatsApp: flat, with the gentlest light-to-deep wash so it doesn't look
// printed. Every colour but the last carries white words at 4.5:1 or better (the lightest point of its wash
// included); the last is light, for dark words. The order is the row of swatches in the composer.
import type { CSSProperties } from "react";
// A chat's colour (CHAT_HUES, hueFor, hueGradient) is in lib/hues.ts, apart from everything here, so the app's first load
// doesn't carry the wallpapers and the status looks. This file imports nothing at run time: e2e/looks.mjs reads it in Node.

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
// The colour a new text update starts on: a quiet one, so opening it never lights up the room.
export const START_STATUS_BACKGROUND: StatusBackground = "midnight";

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

function isStatusBackground(value: unknown): value is StatusBackground {
  return typeof value === "string" && Object.hasOwn(STATUS_COLORS, value);
}

// A colour of the person's own, mixed in the composer's colour picker: its hex is the update's colour.
const OWN_COLOUR = /^#[0-9a-f]{6}$/i;
export const isOwnStatusColour = (id: string | undefined): id is string => !!id && OWN_COLOUR.test(id);
// The words' own colour on a text update (meta.ink), when the poster picked one: a hex, see-through when it has a fourth pair.
// Without one the words are white, or dark on a light background.
export const isStatusInk = (v: unknown): v is string => typeof v === "string" && /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v);
// How light a colour reads (0 black, 1 white), for whether its words go dark.
function lightness(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}

// An update's colour as a plain hex: the colour picker starts from it, and the ready colours are offered as these.
export function statusColourHex(id: string | undefined): string {
  if (isOwnStatusColour(id)) return id;
  return isStatusBackground(id) ? STATUS_COLORS[id] : STATUS_COLORS[DEFAULT_STATUS_BACKGROUND];
}
export const STATUS_COLOUR_HEXES: string[] = Object.values(STATUS_COLORS);

// The CSS background for an update's colour, current or legacy. One this version doesn't know draws as the default.
export function statusBackground(id: string | undefined): string {
  if (isStatusBackground(id)) return STATUS_BACKGROUNDS[id];
  if (isOwnStatusColour(id)) return statusWash(id, lightness(id) > 0.45 ? 6 : 14);
  return (id && Object.hasOwn(LEGACY_STATUS_BACKGROUNDS, id) ? LEGACY_STATUS_BACKGROUNDS[id] : undefined) ?? STATUS_BACKGROUNDS[DEFAULT_STATUS_BACKGROUND];
}

// The colours at the top and foot of an update's wash, for what sits over its edges (the composer's bars fade into them).
export function statusEdges(id: string | undefined): { top: string; bottom: string } {
  const c = statusColourHex(id);
  const deepen = id === "cream" || (isOwnStatusColour(id) && lightness(id) > 0.45) ? 6 : 14;
  return { top: `color-mix(in oklab, ${c} 96%, #fff)`, bottom: `color-mix(in oklab, ${c} ${100 - deepen}%, #000)` };
}

// Light status backgrounds need dark text; everything else takes white.
export function isLightStatus(bg: string | undefined) {
  if (isOwnStatusColour(bg)) return lightness(bg) > 0.45;
  return bg === "cream" || bg === "paper" || bg === "sand";
}

// The faces a text update can be set in. Each is a whole stack from app/layout.tsx (each face loaded only when a page shows
// it): the face for Latin letters, a face of the same kind for each Indian script (a serif, a hand, a condensed), then the
// app's own stack for every other script. The default is the app's own stack.
// `scale` evens out how big each Latin face looks at the same size; `weight` is the one it's drawn in; `stretch` draws a face
// with a width axis narrow (the condensed face's Indian companions).
export const STATUS_FONTS = {
  sans: { family: "var(--font-stack)", scale: 1, weight: 700, stretch: undefined },
  serif: { family: "var(--font-status-serif-stack, var(--font-status-serif))", scale: 1.04, weight: 600, stretch: undefined },
  hand: { family: "var(--font-status-hand-stack, var(--font-status-hand))", scale: 1.32, weight: 700, stretch: undefined },
  condensed: { family: "var(--font-status-condensed-stack, var(--font-status-condensed))", scale: 1.12, weight: 600, stretch: "78%" },
  mono: { family: "var(--font-status-mono-stack, var(--font-status-mono))", scale: 0.86, weight: 700, stretch: undefined },
} as const;
export type StatusFont = keyof typeof STATUS_FONTS;
export const STATUS_FONT_IDS = Object.keys(STATUS_FONTS) as StatusFont[];

export function isStatusFont(value: unknown): value is StatusFont {
  return typeof value === "string" && Object.hasOwn(STATUS_FONTS, value);
}

// Letters of the Indian scripts Parley has faces for (Devanagari to Malayalam), and of the scripts whose letters stack or join
// tall (those, Arabic, Thai, Lao, Sinhala, Tibetan): lines of them need more room.
const INDIC = /[ऀ-ൿ]/;
const TALL = /[؀-ۿऀ-෿฀-໿ༀ-࿿]/;

function hasIndic(text: string): boolean {
  return INDIC.test(text);
}

// The faces worth offering for these words. The typewriter face has no Indian letters (they would show in the plain sans), so
// words in an Indian script cycle through the other four.
export function statusFontsFor(text: string): StatusFont[] {
  return hasIndic(text) ? STATUS_FONT_IDS.filter((f) => f !== "mono") : STATUS_FONT_IDS;
}

// The most and least a text update's words are drawn at, before the face's scale. The words are fitted between the two
// (fitStatusText); statusTextStyle's size, which steps down as the words get longer, is where the fitting starts.
const STATUS_TEXT_MAX_PX = 44;
const STATUS_TEXT_MIN_PX = 16;

// The font-family, size and weight for a text update's words. The size steps down as the words get longer, the
// same in the composer, the viewer and (scaled) the thumbnail, so an update looks as it was written. A Latin face's scale
// isn't used for words in an Indian script, which are drawn in that script's own face at its own size.
export function statusTextStyle(text: string, font: string | undefined, base = 1) {
  const f = STATUS_FONTS[isStatusFont(font) ? font : "sans"];
  const n = [...text].length;
  const lines = text.split("\n").length;
  const weight = Math.max(n, lines * 18);
  const px = weight <= 24 ? 40 : weight <= 60 ? 33 : weight <= 120 ? 27 : weight <= 240 ? 22 : weight <= 420 ? 18.5 : 16;
  const indic = hasIndic(text);
  const tall = TALL.test(text);
  const scale = indic ? Math.min(f.scale, 1.04) : f.scale;
  return {
    fontFamily: f.family,
    fontWeight: f.weight,
    fontStretch: f.stretch,
    fontSize: Math.round(px * scale * base * 10) / 10,
    lineHeight: tall ? (px >= 27 ? 1.36 : 1.45) : px >= 27 ? 1.14 : 1.28,
  };
}

// The size that fits these words into a box `width` wide and `height` high (the text area of the status card), as large as it
// goes up to STATUS_TEXT_MAX_PX and no smaller than STATUS_TEXT_MIN_PX (longer words than that scroll). Measured in a hidden
// element set in the same face, so it holds for every script. Remembered for each text, face and box, since the composer asks
// on every key and the viewer on every frame it is drawn.
const fitted = new Map<string, number>();
let ruler: HTMLDivElement | null = null;
// `oneLine`: as big as fits without breaking (the composer's hint, which reads as one line, never "Type an / update").
export function fitStatusText(text: string, font: string | undefined, width: number, height: number, oneLine = false): number {
  const look = statusTextStyle(text, font);
  if (typeof document === "undefined" || width <= 0 || height <= 0 || !text) return look.fontSize;
  const id = `${font ?? ""}|${Math.round(width)}|${Math.round(height)}|${oneLine ? 1 : 0}|${text}`;
  const known = fitted.get(id);
  if (known !== undefined) return known;
  if (!ruler) {
    ruler = document.createElement("div");
    ruler.setAttribute("aria-hidden", "true");
    // Words are kept whole while fitting: a size at which a word would have to break across lines doesn't fit, so a narrow
    // box makes the words smaller rather than splitting "stretch" into "stre" and "tch". Only a word too long for the box
    // even at the smallest size breaks (the box itself breaks anywhere).
    ruler.style.cssText = "position:fixed;left:-10000px;top:0;visibility:hidden;pointer-events:none;white-space:pre-wrap;overflow-wrap:normal;letter-spacing:-0.015em;text-align:center;contain:layout style";
    document.body.appendChild(ruler);
  }
  const el = ruler;
  el.style.width = `${width}px`;
  el.style.fontFamily = look.fontFamily;
  el.style.fontWeight = String(look.fontWeight);
  el.style.fontStretch = look.fontStretch ?? "";
  el.style.lineHeight = String(look.lineHeight);
  el.style.whiteSpace = oneLine ? "pre" : "pre-wrap";
  // A trailing newline still takes a line, as it does in the textarea.
  el.textContent = text.endsWith("\n") ? `${text} ` : text;
  const f = STATUS_FONTS[isStatusFont(font) ? font : "sans"];
  const scale = hasIndic(text) ? Math.min(f.scale, 1.04) : f.scale;
  const fits = (px: number) => {
    el.style.fontSize = `${px}px`;
    return el.scrollHeight <= height && el.scrollWidth <= width + 1;
  };
  let lo = STATUS_TEXT_MIN_PX * scale;
  let hi = STATUS_TEXT_MAX_PX * scale;
  let best = lo;
  if (fits(hi)) best = hi;
  else {
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) {
        best = mid;
        lo = mid;
      } else hi = mid;
    }
  }
  const out = Math.floor(best * 2) / 2;
  if (fitted.size > 400) fitted.clear();
  fitted.set(id, out);
  return out;
}

// Forgets the sizes worked out so far: a face has finished loading, so the words measure differently now.
export function refitStatusText() {
  fitted.clear();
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
  // The colour of the outgoing bubbles when the chat's bubbles match its theme (bubbleAccentStyle). Absent: the classic colours.
  accent?: string;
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
// Sixteen quiet colours, each a token with a light shade and a dark one (app/globals.css: --wp-<id>), so a chat in either
// theme keeps its bubbles easy to read.
const WALLPAPER_COLOR_IDS = ["sage", "mint", "sky", "iris", "lavender", "blush", "peach", "butter", "cream", "stone", "coral", "teal", "rose", "fog", "sand", "pearl"] as const;
const COLOUR_HUE: Record<(typeof WALLPAPER_COLOR_IDS)[number], number> = {
  sage: 135, mint: 170, sky: 235, iris: 275, lavender: 305, blush: 15, peach: 55, butter: 95,
  cream: 80, stone: 85, coral: 35, teal: 185, rose: 355, fog: 225, sand: 70, pearl: 265,
};
const solid = (id: string) => `linear-gradient(var(--wp-${id}), var(--wp-${id}))`;
// A light tint of a hue, with dark text on it: the outgoing bubble that matches a pale theme, as WhatsApp's pale green does.
// At night it is a deep shade of the hue with ivory words instead (--tint-*, app/globals.css), as WhatsApp's deep green is.
const tint = (hue: number) => `oklch(var(--tint-l) var(--tint-c) ${hue})`;
// A theme's tint for a hue: the pale colour "Match theme" gives sent bubbles (a photo of the person's own gets one picked from
// the picture, components/parley/photo-accent.ts).
export const tintOf = tint;

// ----- Artwork -----
// Real illustrations and pictures, shipped in public/wallpapers, drawn as they are so their colours show. No veil: the bars and
// the composer carry their own white surfaces, and the messages keep theirs (a photo of the person's own is still veiled, findWallpaper).
// Each picture is a WebP at most 1440 px wide (enough for a phone's screen at full sharpness), and has a 240 px copy in
// public/wallpapers/thumbs for the theme sheet's small tiles, so opening the sheet fetches a few kilobytes a tile rather
// than every full picture. The full-size originals are in design/wallpapers.
// At night a picture takes the same dimming as a photo of the person's own (--wp-photo-dim, transparent in the light theme).
const artwork = (file: string) => `linear-gradient(var(--wp-photo-dim), var(--wp-photo-dim)), url("/wallpapers/${file}.webp") center / cover no-repeat`;
const PICTURE = /url\("\/wallpapers\/([a-z0-9-]+)\.webp"\)/;

// How a theme draws in a small tile: its own preview, the small copy of its picture, or else the theme itself.
export function wallpaperTile(w: Wallpaper): string {
  if (w.preview) return w.preview;
  const picture = PICTURE.exec(w.css);
  return picture ? `url("/wallpapers/thumbs/${picture[1]}.webp") center / cover no-repeat` : w.css;
}

// The small copy of a theme's picture, as a file: its own night one where it has one. None for a drawn theme.
export function wallpaperThumb(w: Wallpaper, dark: boolean): string | undefined {
  const own = PICTURE.exec(w.css)?.[1];
  if (own) return `/wallpapers/thumbs/${own}.webp`;
  return /^glass-[a-z]+$/.test(w.id) ? `/wallpapers/thumbs/${w.id}${dark ? "-night" : ""}.webp` : undefined;
}

// The artwork: the pictures made for the chat backgrounds, each one scene (public/wallpapers). Default is the plain page.
// Each picture sets the tint its outgoing bubbles take when they match the theme. The pictures offered before these are in
// LEGACY_WALLPAPERS, still drawn for a chat set to one of them.
export const ARTWORK_WALLPAPERS: Wallpaper[] = [
  { id: "default", label: "Default", css: "none" },
  // The newest pictures, the best of the set, first.
  { id: "misty-pines", label: "Misty pines", css: artwork("misty-pines"), accent: tint(145) },
  { id: "open-ocean", label: "Open ocean", css: artwork("open-ocean"), accent: tint(205) },
  { id: "cream-marble", label: "Cream marble", css: artwork("cream-marble"), accent: tint(90) },
  { id: "linen-paper", label: "Linen paper", css: artwork("linen-paper"), accent: tint(80) },
  { id: "rainy-night", label: "Rainy night", css: artwork("rainy-night"), accent: tint(240) },
  { id: "desert-dunes", label: "Desert dunes", css: artwork("desert-dunes"), accent: tint(50) },
  { id: "ink-mountains", label: "Ink mountains", css: artwork("ink-mountains"), accent: tint(95) },
  { id: "plum-silk", label: "Plum silk", css: artwork("plum-silk"), accent: tint(330) },
  { id: "watercolour-wash", label: "Watercolour wash", css: artwork("watercolour-wash"), accent: tint(150) },
  { id: "milky-way-lake", label: "Milky Way lake", css: artwork("milky-way-lake"), accent: tint(265) },
  { id: "northern-lights", label: "Northern lights", css: artwork("northern-lights"), accent: tint(160) },
  { id: "autumn-birches", label: "Autumn birches", css: artwork("autumn-birches"), accent: tint(70) },
  { id: "pastel-terrazzo", label: "Pastel terrazzo", css: artwork("pastel-terrazzo"), accent: tint(35) },
  { id: "monstera-shadow", label: "Monstera shadow", css: artwork("monstera-shadow"), accent: tint(120) },
  { id: "sleepy-otter", label: "Sleepy otter", css: artwork("sleepy-otter"), accent: tint(45) },
  { id: "paper-boats", label: "Paper boats", css: artwork("paper-boats"), accent: tint(235) },
  { id: "moss-hillside", label: "Moss hillside", css: artwork("moss-hillside"), accent: tint(140) },
  { id: "tangerine-dunes", label: "Tangerine dunes", css: artwork("tangerine-dunes"), accent: tint(50) },
  { id: "blue-tiles", label: "Blue tiles", css: artwork("blue-tiles"), accent: tint(250) },
  { id: "cherry-blossom", label: "Cherry blossom", css: artwork("cherry-blossom"), accent: tint(10) },
  { id: "night-harbour", label: "Night harbour", css: artwork("night-harbour"), accent: tint(80) },
  { id: "lavender-clouds", label: "Lavender clouds", css: artwork("lavender-clouds"), accent: tint(295) },
];
// Pictures of the kind a new phone comes with: folds of colour, soft light, a few quiet skies. From Unsplash, whose licence
// lets an app use them with no credit (which is which: design/wallpapers/photos.txt).
export const PHOTO_WALLPAPERS: Wallpaper[] = "ribbon:241 silk:339 amber:13 coral:50 sun:42 iris:297 candy:304 sand:54 poppy:3 ocean:309 rings:27 orbit:309 indigo:309 magenta:315 teal:270 slate:317 green:204 gold:41 dusk:350 moon:267 peaks:261"
  .split(" ")
  .map((s) => s.split(":"))
  .map(([name, hue]) => ({ id: `photo-${name}`, label: name, css: artwork(`photo-${name}`), accent: tint(Number(hue)) }));
// Glass, to go with the glass the app is drawn in: ribbed glass, clear sheets one over another, folds of light and overlapping
// rounds over soft colour, eight light and four deep (drawn by design/wallpapers/glass).
// A light one changes to its own night picture with the theme (app/globals.css, --wp-glass-…).
const glass = (id: string) => ({ css: `linear-gradient(var(--wp-photo-dim), var(--wp-photo-dim)), var(--wp-${id}) center / cover no-repeat`, preview: `linear-gradient(var(--wp-photo-dim), var(--wp-photo-dim)), var(--wp-${id}-small) center / cover no-repeat` });
export const GLASS_WALLPAPERS: Wallpaper[] = [
  { id: "glass-mist", label: "mist", ...glass("glass-mist"), accent: tint(225) },
  { id: "glass-peach", label: "peach", ...glass("glass-peach"), accent: tint(50) },
  { id: "glass-lilac", label: "lilac", ...glass("glass-lilac"), accent: tint(300) },
  { id: "glass-sky", label: "sky", ...glass("glass-sky"), accent: tint(250) },
  { id: "glass-rose", label: "rose", ...glass("glass-rose"), accent: tint(5) },
  { id: "glass-pearl", label: "pearl", ...glass("glass-pearl"), accent: tint(80) },
  { id: "glass-lagoon", label: "lagoon", ...glass("glass-lagoon"), accent: tint(205) },
  { id: "glass-citrus", label: "citrus", ...glass("glass-citrus"), accent: tint(95) },
  { id: "glass-midnight", label: "midnight", css: artwork("glass-midnight"), accent: tint(265) },
  { id: "glass-violet", label: "violet", css: artwork("glass-violet"), accent: tint(290) },
  { id: "glass-ember", label: "ember", css: artwork("glass-ember"), accent: tint(45) },
  { id: "glass-forest", label: "forest", css: artwork("glass-forest"), accent: tint(160) },
];
// A background over a colour under it. One that ends in a colour of its own (the doodles' wash) is whole already: a second
// colour after it would make the browser throw the whole background away.
export const onPage = (css: string, under = "var(--background)"): string => (/(^|, )oklch\((?!.*, ).*$/.test(css) ? css : `${css}, ${under}`);

// ----- Doodle wallpapers -----
// Telegram's best-loved backgrounds: a pattern of small line drawings over a soft three-colour wash. Each set's tile is a
// file (public/wallpapers/doodles, drawn by scripts/doodle-wallpapers.py from the sheets in design/doodles), so no pattern weighs on
// the app's code; the wash is CSS from the theme's doodle tokens (app/globals.css: --doodle-l, --doodle-c), and it comes
// through strongly by day and glows out of the dark at night.
export const DOODLE_SETS = ["travel", "food", "music", "space", "nature", "pets", "love", "games", "sport", "school", "tech", "weather", "party", "sea", "cosy", "city"] as const;
export const DOODLE_HUES: Record<(typeof DOODLE_SETS)[number], [number, number, number]> = {
  travel: [215, 165, 95], food: [75, 25, 340], music: [345, 290, 230], space: [240, 300, 0], nature: [185, 120, 85], pets: [95, 45, 5],
  love: [45, 10, 310], games: [235, 300, 350], sport: [95, 45, 5], school: [145, 75, 30], tech: [195, 235, 310], weather: [180, 215, 290],
  party: [5, 290, 60], sea: [155, 200, 265], cosy: [95, 35, 350], city: [205, 265, 335],
};
// Telegram's four-point wash, laid on heavily: deep pools of the set's three far-apart colours in the corners, one light and one dark,
// over the middle one.
export const doodleWash = ([a, b, c]: [number, number, number], l: string | number = "var(--doodle-l)", c0: string | number = "var(--doodle-c)") => {
  const pool = (x: number, y: number, dl: number, dc: number, h: number, far: number) => `radial-gradient(at ${x}% ${y}%, oklch(calc(${l} + ${dl}) calc(${c0} + ${dc}) ${h}) 0, transparent ${far}%)`;
  return `${pool(8, 6, 0.09, 0.01, a, 62)}, ${pool(94, 34, -0.03, 0.04, b, 50)}, ${pool(10, 94, -0.11, 0.04, c, 64)}, ${pool(96, 98, 0.03, 0.02, (b + a) / 2 + (Math.abs(b - a) > 180 ? 180 : 0), 50)}, oklch(${l} ${c0} ${b})`;
};
const doodles = (set: string, size: string, px: number) =>
  `url("/wallpapers/doodles/${set}${size}.webp?v=5") 0 0 / calc(var(--doodle-day) * ${px}px) calc(var(--doodle-day) * ${px}px), url("/wallpapers/doodles/${set}${size}-night.webp?v=5") 0 0 / calc(var(--doodle-night) * ${px}px) calc(var(--doodle-night) * ${px}px)`;
export const DOODLE_WALLPAPERS: Wallpaper[] = DOODLE_SETS.map((set) => ({
  id: `doodle-${set}`,
  label: set,
  css: `${doodles(set, "", 420)}, ${doodleWash(DOODLE_HUES[set])}`,
  preview: `${doodles(set, "-small", 176)}, ${doodleWash(DOODLE_HUES[set])}`,
  accent: tint(DOODLE_HUES[set][1]),
}));

export const WALLPAPERS: Wallpaper[] = [
  ...ARTWORK_WALLPAPERS.slice(0, 1),
  ...PHOTO_WALLPAPERS,
  ...GLASS_WALLPAPERS,
  // Doodles first after the plain page, as Telegram lists its patterns first.
  ...DOODLE_WALLPAPERS,
  ...ARTWORK_WALLPAPERS.slice(1),
  ...WALLPAPER_COLOR_IDS.map((id) => ({ id, label: id, css: solid(id), accent: tint(COLOUR_HUE[id]) })),
];

// Parley Plus wallpapers (lib/billing-rules.ts): six scenes, not plain fades. Each is its two tones (theme tokens,
// globals.css, so it reads in light and dark) with a third glowing through, a drawn motif of its own in light (Dawn's rays,
// Lagoon's ripples, Ember's sparks, Moss's leaves, Nocturne's stars, Blossom's petals) and a fine grain; in a chat a slow,
// scene moves, drawn live by the graphics chip (components/parley/living-wallpaper.tsx) over this still picture. They are not in WALLPAPERS above: the picker lists them under
// Plus, and only an account with Plus may choose one (lib/server/engine.ts). A look already chosen keeps drawing.
const PLUS_LOOKS = [
  { id: "dawn", hue: 40 },
  { id: "lagoon", hue: 190 },
  { id: "ember", hue: 55 },
  { id: "moss", hue: 130 },
  { id: "nocturne", hue: 280 },
  { id: "blossom", hue: 350 },
] as const;
type PlusLookId = (typeof PLUS_LOOKS)[number]["id"];

// A steady scatter for a motif's tile: the same picture every time (a sine hash, no randomness between visits).
function scatter(n: number, seed: number): { x: number; y: number; a: number; b: number }[] {
  const r = (i: number, k: number) => Math.abs(Math.sin((i + 1) * (12.9898 + k * 7.31) + seed) * 43758.5453) % 1;
  return Array.from({ length: n }, (_, i) => ({ x: r(i, 1), y: r(i, 2), a: r(i, 3), b: r(i, 4) }));
}
const svgUrl = (svg: string) => `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/#/g, "%23").replace(/"/g, "'")}")`;

// The drawn motifs the looks wore before their painted pictures (kept for the scripts that render wallpapers).
export const MOTIFS: Record<PlusLookId, string> = {
  // Light coming over the horizon from the top corner: long soft rays that fade as they reach across.
  dawn: (() => {
    const rays = Array.from({ length: 11 }, (_, i) => {
      const from = 196 + i * 6.2;
      const w = 1.6 + (i % 3) * 0.9;
      const p = (deg: number) => `${(900 + Math.cos((deg * Math.PI) / 180) * 1400).toFixed(0)},${(-60 - Math.sin((deg * Math.PI) / 180) * 1400).toFixed(0)}`;
      return `<polygon points='900,-60 ${p(from)} ${p(from + w)}' fill='white'/>`;
    }).join("");
    return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='900' height='1400' viewBox='0 0 900 1400'><defs><radialGradient id='f' cx='1' cy='0' r='1.15'><stop offset='0' stop-color='white' stop-opacity='.42'/><stop offset='.55' stop-color='white' stop-opacity='.12'/><stop offset='1' stop-color='white' stop-opacity='0'/></radialGradient><mask id='m'><rect width='900' height='1400' fill='url(#f)'/></mask></defs><g mask='url(#m)' opacity='.5'>${rays}</g><circle cx='880' cy='-20' r='150' fill='url(#f)' opacity='.6'/></svg>`)} right top / cover no-repeat`;
  })(),
  // Ripples of light on shallow water: thin wandering lines, a few crossing.
  lagoon: (() => {
    const lines = scatter(9, 3)
      .map(({ x, y, a, b }) => {
        const y0 = Math.round(y * 240);
        const amp = 6 + a * 10;
        return `<path d='M-20 ${y0} C 40 ${y0 - amp} 80 ${y0 + amp} 130 ${y0} S 220 ${y0 - amp * 0.6} 260 ${y0 + b * 6}' fill='none' stroke='white' stroke-width='${(0.8 + a * 1.1).toFixed(2)}' stroke-linecap='round' opacity='${(0.28 + b * 0.3).toFixed(2)}' transform='translate(${Math.round(x * 30 - 15)} 0)'/>`;
      })
      .join("");
    return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>${lines}</svg>`)} 0 0 / 240px 240px`;
  })(),
  // Sparks rising from a fire: small warm points, a few brighter.
  ember: (() => {
    const dots = scatter(26, 7)
      .map(({ x, y, a, b }) => `<circle cx='${(x * 220).toFixed(1)}' cy='${(y * 220).toFixed(1)}' r='${(0.6 + a * a * 1.9).toFixed(2)}' fill='#fff7e8' opacity='${(0.25 + b * 0.55).toFixed(2)}'/>`)
      .join("");
    return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'>${dots}</svg>`)} 0 0 / 220px 220px`;
  })(),
  // Leaves in a breeze: a few drawn in a single line, turned every way.
  moss: (() => {
    const leaves = scatter(7, 11)
      .map(({ x, y, a, b }) => {
        const s = 0.7 + a * 0.7;
        return `<g transform='translate(${(x * 260).toFixed(0)} ${(y * 260).toFixed(0)}) rotate(${(b * 360).toFixed(0)}) scale(${s.toFixed(2)})'><path d='M0 -16 C 10 -10 10 8 0 16 C -10 8 -10 -10 0 -16 Z M0 -14 L0 14' fill='none' stroke='white' stroke-width='1.1' stroke-linejoin='round' opacity='.42'/></g>`;
      })
      .join("");
    return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'>${leaves}</svg>`)} 0 0 / 260px 260px`;
  })(),
  // A night sky: many faint stars, a few bright ones with four points.
  nocturne: (() => {
    const stars = scatter(46, 5)
      .map(({ x, y, a, b }) => `<circle cx='${(x * 240).toFixed(1)}' cy='${(y * 240).toFixed(1)}' r='${(0.35 + a * a * 1.1).toFixed(2)}' fill='white' opacity='${(0.25 + b * 0.6).toFixed(2)}'/>`)
      .join("");
    const sparks = scatter(3, 9)
      .map(({ x, y, a }) => {
        const r = 3 + a * 3;
        return `<path d='M${(x * 240).toFixed(1)} ${(y * 240 - r).toFixed(1)} l${(r * 0.22).toFixed(2)} ${(r * 0.78).toFixed(2)} l${(r * 0.78).toFixed(2)} ${(r * 0.22).toFixed(2)} l${(-r * 0.78).toFixed(2)} ${(r * 0.22).toFixed(2)} l${(-r * 0.22).toFixed(2)} ${(r * 0.78).toFixed(2)} l${(-r * 0.22).toFixed(2)} ${(-r * 0.78).toFixed(2)} l${(-r * 0.78).toFixed(2)} ${(-r * 0.22).toFixed(2)} l${(r * 0.78).toFixed(2)} ${(-r * 0.22).toFixed(2)}z' fill='white' opacity='.85'/>`;
      })
      .join("");
    return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'>${stars}${sparks}</svg>`)} 0 0 / 240px 240px`;
  })(),
  // Petals drifting down: soft shapes at every angle, some nearer (larger, fainter).
  blossom: (() => {
    const petals = scatter(9, 13)
      .map(({ x, y, a, b }) => {
        const s = 0.6 + a * 0.9;
        return `<g transform='translate(${(x * 260).toFixed(0)} ${(y * 260).toFixed(0)}) rotate(${(b * 360).toFixed(0)}) scale(${s.toFixed(2)})'><path d='M0 -11 C 7 -9 9 2 0 11 C -9 2 -7 -9 0 -11 Z' fill='white' opacity='${(0.5 - a * 0.25).toFixed(2)}'/></g>`;
      })
      .join("");
    return `${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'>${petals}</svg>`)} 0 0 / 260px 260px`;
  })(),
};

export const PLUS_WALLPAPERS: Wallpaper[] = PLUS_LOOKS.map(({ id, hue }) => {
  const v = (k: string) => `var(--wp-plus-${id}-${k})`;
  const base = [
    // The third tone glowing through from one side, a deeper pool from the other, over the two tones' own sweep.
    `radial-gradient(70% 55% at 18% 12%, ${v("c")} 0%, transparent 70%)`,
    `radial-gradient(80% 60% at 92% 88%, color-mix(in oklab, ${v("b")}, black 10%) 0%, transparent 72%)`,
    `linear-gradient(165deg, ${v("a")} 0%, color-mix(in oklab, ${v("a")}, ${v("b")} 55%) 55%, ${v("b")} 100%)`,
  ];
  return {
    id: `plus-${id}`,
    label: id,
    // The look's own painted picture (public/wallpapers/plus-<id>.webp), deepened at night; the drawn tones stay under it
    // for the moment before it has loaded.
    css: [`linear-gradient(var(--wp-plus-shade), var(--wp-plus-shade))`, `url("/wallpapers/plus-${id}.webp") center / cover no-repeat`, ...base].join(", "),
    preview: [`linear-gradient(var(--wp-plus-shade), var(--wp-plus-shade))`, `url("/wallpapers/thumbs/plus-${id}.webp") center / cover no-repeat`, ...base].join(", "),
    accent: tint(hue),
  };
});

// A fine, even grain: grey noise at a low alpha, so it shows on cream and on charcoal. One small tile, repeated.
function grain(alpha: number, size = 180) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 0 0 ${alpha}'/></filter><rect width='100%' height='100%' filter='url(%23g)'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'")}") 0 0 / ${size}px ${size}px`;
}

const layers = (...parts: string[]) => parts.join(", ");

// ----- Custom colour -----
// Wallpapers saved as custom:<hue>:<light> (light a percentage) still read back here. Nothing in this build makes new ones.
const CUSTOM_LIGHT = { min: 84, max: 98, default: 93 } as const;
const CUSTOM_WALLPAPER = /^custom:(\d{1,3}):(\d{2,3})$/;

export function customParts(id: string | undefined): { hue: number; light: number } | null {
  const m = id ? CUSTOM_WALLPAPER.exec(id) : null;
  if (!m) return null;
  const hue = Number(m[1]);
  const light = Number(m[2]);
  if (hue > 359 || light < CUSTOM_LIGHT.min || light > CUSTOM_LIGHT.max) return null;
  return { hue, light };
}

// At night the wash keeps its hue and its order of brightness, deep enough to sit under the dark theme's bubbles
// (--wash-*, app/globals.css: the light theme's values leave it as it is).
function customWallpaper(id: string, hue: number, light: number): Wallpaper {
  const wash = `oklch(calc(${light}% * var(--wash-k) + var(--wash-b)) var(--wash-c) ${hue})`;
  return { id, label: "Custom", css: `linear-gradient(${wash}, ${wash})`, accent: tint(hue) };
}

// The washes chats could be given before (Paper, Dusk, Ocean, Ember, Moss): no longer offered, still drawn, so a chat
// set to one looks as it did.
const LEGACY_WALLPAPERS: Wallpaper[] = [
  // The plain patterns (Dots, Grid, Waves, Rings) and the shapes (Bands, Arches, Blocks, Circles, Triangles, Diamonds): no
  // longer offered, still drawn for a chat set to one.
  { id: "dots", label: "Dots", css: artwork("dots") },
  { id: "grid", label: "Grid", css: artwork("grid") },
  { id: "waves", label: "Waves", css: artwork("waves") },
  { id: "rings", label: "Rings", css: artwork("rings") },
  { id: "bands", label: "Bands", css: artwork("bands"), accent: tint(60) },
  { id: "arches", label: "Arches", css: artwork("arches"), accent: tint(25) },
  { id: "blocks", label: "Blocks", css: artwork("blocks") },
  { id: "circles", label: "Circles", css: artwork("circles"), accent: tint(30) },
  { id: "triangles", label: "Triangles", css: artwork("triangles"), accent: tint(200) },
  { id: "diamonds", label: "Diamonds", css: artwork("diamonds"), accent: tint(55) },
  // The artwork offered before the pictures above: still drawn for a chat set to one of them. The line drawings (Leaves,
  // Fern, Olive) and the layered scenes (Dusk, Tide). "sunset" is the paper-cut hills (the name "dusk" is a gradient from
  // before, kept for chats that still use it).
  { id: "leaves", label: "Leaves", css: artwork("leaves"), accent: tint(140) },
  { id: "fern", label: "Fern", css: artwork("fern"), accent: tint(150) },
  { id: "olive", label: "Olive", css: artwork("olive"), accent: tint(120) },
  { id: "sunset", label: "Dusk", css: artwork("dusk"), accent: tint(45) },
  { id: "tide", label: "Tide", css: artwork("tide"), accent: tint(200) },
  { id: "poppy", label: "Poppy", css: artwork("poppy"), accent: tint(25) },
  { id: "reeds", label: "Reeds", css: artwork("reeds"), accent: tint(110) },
  { id: "wheat", label: "Wheat", css: artwork("wheat"), accent: tint(80) },
  { id: "monstera", label: "Monstera", css: artwork("monstera"), accent: tint(150) },
  { id: "garden", label: "Garden", css: artwork("garden") },
  { id: "bars", label: "Bars", css: artwork("bars"), accent: tint(300) },
  { id: "scribbles", label: "Sketch", css: artwork("scribbles") },
  // The doodle pattern, offered before the artwork: still drawn for a chat set to it. In the sheet's small tiles the pattern
  // is drawn at about half size, so a tile shows the pattern rather than two shapes.
  { id: "doodles", label: "Doodles", css: doodleTile(), preview: doodleTile(176) },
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

// A photo of the person's own as a chat theme is saved as "photo:<media id>" (an upload from components/parley/upload.ts). The
// same check is in lib/hues.ts for the first load (lib/defaults.ts); this one is for the wallpapers here and the server.
const PHOTO_WALLPAPER = /^photo:([A-Za-z0-9_-]{8,64})$/;

export function isPhotoWallpaper(id: unknown): id is string {
  return typeof id === "string" && PHOTO_WALLPAPER.test(id);
}

export function photoWallpaperId(mediaId: string): string {
  return `photo:${mediaId}`;
}

// The /media/ address of a photo theme, or null for a built-in one.
export function wallpaperPhoto(id: string | undefined): string | null {
  const m = id ? PHOTO_WALLPAPER.exec(id) : null;
  return m ? `/media/${m[1]}` : null;
}


// The person's photos as chat themes, in the order they were added: the saved list, then any photo a chat or Settings
// already uses (a photo from before the list existed), so none is lost.
export function photoWallpapers(saved: string[] | undefined, used: (string | undefined)[]): string[] {
  const out: string[] = [];
  for (const id of [...(saved ?? []), ...used]) if (isPhotoWallpaper(id) && !out.includes(id)) out.push(id);
  return out;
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
  const custom = customParts(id);
  if (custom && id) return customWallpaper(id, custom.hue, custom.light);
  return WALLPAPERS.find((w) => w.id === id) ?? PLUS_WALLPAPERS.find((w) => w.id === id) ?? LEGACY_WALLPAPERS.find((w) => w.id === id);
}

// The bubble variables a chat's bubbles take when they match its theme: outgoing in the theme's tint, with dark text on it.
// Undefined when the theme has no tint (the plain background, Doodles, a photo), so the classic colours stay.
export function bubbleAccentStyle(wall: Wallpaper | undefined): CSSProperties | undefined {
  if (!wall?.accent) return undefined;
  // Read ticks are drawn in a deep blue on the pale tint (the soft and outline styles do the same).
  return { "--bubble-out": wall.accent, "--bubble-out-text": "var(--tint-text)", "--read-on-out": "var(--tint-read)" } as CSSProperties;
}

export const EMOJI_QUICK = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
