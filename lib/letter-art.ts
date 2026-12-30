// What a gift's envelope is made of (components/parley/letter.tsx draws it; the app has the same from assets/letters/art.json, written from
// here by scripts/letter-art.mjs). Everything but the stamps is drawn: a pattern is one tile of paths, printed in any colour on paper of
// any colour, so it is as sharp at any size.

export const PAPERS = ["#f4ead6", "#f2c84b", "#ee6c4d", "#c8293a", "#f2b5b9", "#b7a3e0", "#5a2b60", "#2b4ec2", "#8cc4ea", "#0f7d79", "#1e5b3e", "#a8dabf", "#c89b69", "#20242f"] as const;

// A tile: how wide and tall it is, and its shapes. `k`: how strongly each is printed (1: the print colour as it is). A shape is a filled path,
// or a line when it has a width (`w`).
export interface Tile {
  w: number;
  h: number;
  shapes: { d: string; k?: number; w?: number }[];
}
const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const n1 = (v: number) => +v.toFixed(2);
// A star or a flower's outline round a point: `n` points, out to `r` and in to `q`.
const star = (x: number, y: number, r: number, q: number, n: number, turn = -90) =>
  Array.from({ length: n * 2 }, (_, i) => { const a = ((turn + (i * 180) / n) * Math.PI) / 180, k = i % 2 ? q : r; return `${i ? "L" : "M"}${n1(x + Math.cos(a) * k)} ${n1(y + Math.sin(a) * k)}`; }).join("") + "Z";
const heart = (x: number, y: number, s: number, t = 0) => {
  const p = (a: number, b: number) => { const c = Math.cos(t), z = Math.sin(t); return `${n1(x + (a * c - b * z) * s)} ${n1(y + (a * z + b * c) * s)}`; };
  return `M${p(0, 0.95)}C${p(-1.5, -0.05)} ${p(-1.05, -1.1)} ${p(-0.42, -0.86)}C${p(-0.16, -0.76)} ${p(0, -0.5)} ${p(0, -0.42)}C${p(0, -0.5)} ${p(0.16, -0.76)} ${p(0.42, -0.86)}C${p(1.05, -1.1)} ${p(1.5, -0.05)} ${p(0, 0.95)}Z`;
};
const bar = (x: number, y: number, l: number, t: number, deg: number) => { const a = (deg * Math.PI) / 180, [cx, cy, sx, sy] = [(Math.cos(a) * l) / 2, (Math.sin(a) * l) / 2, (-Math.sin(a) * t) / 2, (Math.cos(a) * t) / 2]; return `M${n1(x - cx + sx)} ${n1(y - cy + sy)}L${n1(x + cx + sx)} ${n1(y + cy + sy)}L${n1(x + cx - sx)} ${n1(y + cy - sy)}L${n1(x - cx - sx)} ${n1(y - cy - sy)}Z`; };
const daisy = (x: number, y: number, r: number) => Array.from({ length: 7 }, (_, i) => { const a = (i * 360) / 7; const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return dot(n1(x + c * r * 0.62), n1(y + s * r * 0.62), n1(r * 0.36)); }).join("");
const fan = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0`;

export const PATTERNS: Record<string, Tile | null> = {
  plain: null,
  dots: { w: 28, h: 28, shapes: [{ d: dot(7, 7, 4.2) + dot(21, 21, 4.2) }] },
  stripes: { w: 26, h: 26, shapes: [{ d: "M0 0H13V26H0Z" }] },
  gingham: { w: 32, h: 32, shapes: [{ d: "M0 0H16V32H0Z", k: 0.45 }, { d: "M0 0H32V16H0Z", k: 0.45 }] },
  checks: { w: 36, h: 36, shapes: [{ d: "M0 0H18V18H0ZM18 18H36V36H18Z" }] },
  confetti: { w: 90, h: 80, shapes: [{ d: bar(14, 12, 13, 4.6, 35) + bar(62, 9, 13, 4.6, -50) + bar(38, 42, 13, 4.6, 80) + bar(80, 50, 13, 4.6, 15) + bar(16, 66, 13, 4.6, -25) + dot(40, 16, 3.4) + dot(66, 34, 3.4) + dot(54, 68, 3.4) }, { d: bar(84, 24, 11, 4, 70) + bar(12, 38, 11, 4, 5) + bar(76, 72, 11, 4, -65) + dot(28, 28, 2.6) + dot(36, 72, 2.6), k: 0.5 }] },
  waves: { w: 40, h: 20, shapes: [{ d: fan(0, 20, 20) + fan(40, 20, 20) + fan(20, 10, 20) + fan(20, 30, 20), w: 2.6 }, { d: fan(0, 20, 12) + fan(40, 20, 12) + fan(20, 10, 12) + fan(20, 30, 12), w: 2.6, k: 0.6 }] },
  stars: { w: 60, h: 60, shapes: [{ d: star(15, 15, 10.5, 4.4, 5) + star(45, 45, 10.5, 4.4, 5) }, { d: dot(45, 14, 2) + dot(15, 45, 2) + dot(30, 30, 1.5), k: 0.7 }] },
  hearts: { w: 48, h: 46, shapes: [{ d: heart(12, 12, 7, -0.18) + heart(36, 35, 7, 0.18) }] },
  daisies: { w: 64, h: 64, shapes: [{ d: daisy(16, 16, 12) + daisy(48, 48, 12) }, { d: dot(48, 14, 2.4) + dot(16, 48, 2.4), k: 0.6 }] },
  squiggles: { w: 72, h: 48, shapes: [{ d: "M6 12q5 -9 10 0t10 0t10 0M42 36q5 -9 10 0t10 0t10 0M-30 36q5 -9 10 0t10 0t10 0", w: 4.2 }] },
  terrazzo: { w: 96, h: 84, shapes: [{ d: "M8 10l12 -5l8 9l-9 8l-10 -2ZM54 6l10 3l2 9l-11 4l-7 -8ZM74 40l13 -3l3 11l-10 6l-7 -6ZM30 58l9 -6l9 7l-6 10l-10 -2Z" }, { d: "M34 26l8 -4l5 7l-6 5l-7 -2ZM6 48l9 -2l3 9l-9 4l-5 -5ZM62 66l10 -3l4 8l-8 6l-7 -4ZM82 12l7 2l-1 8l-8 -1Z", k: 0.55 }, { d: "M20 34l4 1l-1 4l-4 -1ZM64 28l4 -1l1 4l-4 1ZM52 44l4 2l-2 4l-4 -2ZM18 74l5 -1l1 4l-5 2Z", k: 0.8 }] },
  petals: { w: 56, h: 56, shapes: [{ d: "M28 0C40 12 40 16 28 28C16 16 16 12 28 0ZM28 56C16 44 16 40 28 28C40 40 40 44 28 56ZM0 28C12 16 16 16 28 28C16 40 12 40 0 28ZM56 28C44 40 40 40 28 28C40 16 44 16 56 28Z", k: 0.85 }] },
  bows: { w: 66, h: 60, shapes: [{ d: "M16 16C8 6 2 8 3 16C2 24 8 26 16 16C24 6 30 8 29 16C30 24 24 26 16 16ZM14 17L8 29L12 27L14 30L17 18ZM18 17L24 29L20 27L18 30L15 18ZM49 46C41 36 35 38 36 46C35 54 41 56 49 46C57 36 63 38 62 46C63 54 57 56 49 46ZM47 47L41 59L45 57L47 60L50 48ZM51 47L57 59L53 57L51 60L48 48Z" }] },
};
export const PATTERN_IDS = Object.keys(PATTERNS);

export const STAMPS = ["cake", "toast", "bouquet", "rings", "balloons", "house", "pram", "cap", "suitcase", "tree", "moon", "lamp", "blossom", "cat", "sea", "disco"] as const;

// What is pressed in the wax, in a square 24 across; "initial" is the giver's own letter.
export const SEALS: Record<string, string> = {
  initial: "",
  heart: heart(12, 12.2, 8.2),
  star: star(12, 12.8, 9.4, 4, 5),
  flower: daisy(12, 12, 10.6) + dot(12, 12, 2.6),
  bow: "M12 11C6 3.5 1.5 5 2.2 11C1.5 17 6 18.5 12 11C18 3.5 22.5 5 21.8 11C22.5 17 18 18.5 12 11ZM10.6 12L6 21L9 19.6L10.6 22L13 13ZM13.4 12L18 21L15 19.6L13.4 22L11 13Z",
  crown: "M3 18.5L2 7L7.6 11.4L12 4.4L16.4 11.4L22 7L21 18.5ZM3.4 20H20.6V22H3.4Z",
  leaf: "M4 20C3 9 9 3 20 4C21 15 15 21 4 20ZM5.2 18.8L15.6 8.4L14.6 7.4L4.2 17.8Z",
  paw: dot(12, 15.8, 4.8) + dot(5.2, 10.8, 2.3) + dot(9.4, 6.4, 2.5) + dot(14.6, 6.4, 2.5) + dot(18.8, 10.8, 2.3),
};
export const WAXES = ["#b3202c", "#c9973a", "#1f5a45", "#26418f", "#e08aa0", "#6a3a78", "#3a3533", "#e9dfcf"] as const;

// What flies out as it opens (letter-burst.ts).
export const BURSTS = ["confetti", "petals", "hearts", "stars", "bubbles", "snow", "gold", "balloons"] as const;
export const LETTERINGS = [0, 1, 4, 3, 6, 5, 10, 11] as const;

export interface LetterLook {
  paper: string;
  print: string;
  pattern: string;
  lining: string;
  inside: string;
  stamp: string;
  seal: string;
  wax: string;
  burst: string;
  font: number;
  air?: true;
}

export const READY_LETTERS: readonly (LetterLook & { id: string })[] = [
  { id: "party", paper: "#f2c84b", print: "#ee6c4d", pattern: "confetti", lining: "stripes", inside: "#ee6c4d", stamp: "balloons", seal: "star", wax: "#26418f", burst: "confetti", font: 0 },
  { id: "love", paper: "#f2b5b9", print: "#c8293a", pattern: "hearts", lining: "gingham", inside: "#c8293a", stamp: "rings", seal: "heart", wax: "#b3202c", burst: "hearts", font: 6 },
  { id: "post", paper: "#f4ead6", print: "#c8293a", pattern: "plain", lining: "checks", inside: "#2b4ec2", stamp: "suitcase", seal: "initial", wax: "#b3202c", burst: "stars", font: 3, air: true },
  { id: "night", paper: "#20242f", print: "#c89b69", pattern: "stars", lining: "waves", inside: "#c89b69", stamp: "moon", seal: "initial", wax: "#c9973a", burst: "gold", font: 1 },
  { id: "garden", paper: "#a8dabf", print: "#f4ead6", pattern: "daisies", lining: "petals", inside: "#1e5b3e", stamp: "bouquet", seal: "flower", wax: "#1f5a45", burst: "petals", font: 6 },
  { id: "disco", paper: "#5a2b60", print: "#b7a3e0", pattern: "terrazzo", lining: "dots", inside: "#f2b5b9", stamp: "disco", seal: "star", wax: "#e08aa0", burst: "confetti", font: 10 },
  { id: "sea", paper: "#8cc4ea", print: "#f4ead6", pattern: "waves", lining: "stripes", inside: "#2b4ec2", stamp: "sea", seal: "leaf", wax: "#e9dfcf", burst: "bubbles", font: 0 },
  { id: "luck", paper: "#c8293a", print: "#e8b95a", pattern: "petals", lining: "waves", inside: "#e8b95a", stamp: "blossom", seal: "flower", wax: "#c9973a", burst: "gold", font: 1 },
  { id: "winter", paper: "#1e5b3e", print: "#f4ead6", pattern: "stars", lining: "gingham", inside: "#c8293a", stamp: "tree", seal: "bow", wax: "#b3202c", burst: "snow", font: 6 },
  { id: "baby", paper: "#f4ead6", print: "#8cc4ea", pattern: "bows", lining: "dots", inside: "#8cc4ea", stamp: "pram", seal: "bow", wax: "#e08aa0", burst: "balloons", font: 11 },
  { id: "home", paper: "#c89b69", print: "#f4ead6", pattern: "gingham", lining: "daisies", inside: "#ee6c4d", stamp: "house", seal: "leaf", wax: "#1f5a45", burst: "petals", font: 5 },
  { id: "light", paper: "#0f7d79", print: "#f2c84b", pattern: "petals", lining: "checks", inside: "#f2c84b", stamp: "lamp", seal: "star", wax: "#c9973a", burst: "gold", font: 1 },
];

export const lightOf = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };

// What tints the desk an envelope lies on: its paper, or its print when the paper is so dark that it would only make the desk grey.
export const deskOf = (l: LetterLook): string => (lightOf(l.paper) < 0.3 && lightOf(l.print) > 0.3 ? l.print : l.paper);

// A pattern as a picture for a stylesheet, in one colour, its shapes as strong as they are printed.
export function tileUrl(id: string, colour: string, scale = 1): string | null {
  const t = PATTERNS[id];
  if (!t) return null;
  const body = t.shapes.map((s) => (s.w ? `<path d='${s.d}' fill='none' stroke='${colour}' stroke-width='${s.w}' stroke-linecap='round' opacity='${s.k ?? 1}'/>` : `<path d='${s.d}' fill='${colour}' opacity='${s.k ?? 1}'/>`)).join("");
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${n1(t.w * scale)}' height='${n1(t.h * scale)}' viewBox='0 0 ${t.w} ${t.h}'>${body}</svg>`)}")`;
}
