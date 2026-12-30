// What a gift's envelope is made of: cotton paper, a liner, an engraved stamp, wax and lettering. The pictures are cut from photographs by
// scripts/letter-art.py (public/letters); a paper is dyed any colour by letter-paint.ts. components/parley/letter.tsx puts one together; the
// app has the same from assets/letters/art.json, written from here by scripts/letter-art.mjs.

export const PAPERS = ["#1f3d30", "#f3ead8", "#1d2a44", "#6a2230", "#d9b3a8", "#a9b39a", "#2a2829", "#c9b596", "#5b3a57", "#7f9bb0", "#b5553c", "#fbf8f1"] as const;
export const LINERS = ["marble", "peonies", "heavens", "block", "nonpareil", "gold"] as const;
export const STAMPS = ["swallow", "peony", "rings", "toast", "cake", "cat", "cottage", "balloon", "lotus", "crane", "lantern", "ship", "moon", "owl", "pram", "tree"] as const;
export const WAXES = ["#7c1f29", "#b08a4a", "#1f4636", "#22335e", "#b98a86", "#2b2826", "#e6dcc8"] as const;

const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const n1 = (v: number) => +v.toFixed(2);
// A star or a flower's outline round a point: `n` points, out to `r` and in to `q`.
const star = (x: number, y: number, r: number, q: number, n: number, turn = -90) =>
  Array.from({ length: n * 2 }, (_, i) => { const a = ((turn + (i * 180) / n) * Math.PI) / 180, k = i % 2 ? q : r; return `${i ? "L" : "M"}${n1(x + Math.cos(a) * k)} ${n1(y + Math.sin(a) * k)}`; }).join("") + "Z";
const heart = (x: number, y: number, s: number, t = 0) => {
  const p = (a: number, b: number) => { const c = Math.cos(t), z = Math.sin(t); return `${n1(x + (a * c - b * z) * s)} ${n1(y + (a * z + b * c) * s)}`; };
  return `M${p(0, 0.95)}C${p(-1.5, -0.05)} ${p(-1.05, -1.1)} ${p(-0.42, -0.86)}C${p(-0.16, -0.76)} ${p(0, -0.5)} ${p(0, -0.42)}C${p(0, -0.5)} ${p(0.16, -0.76)} ${p(0.42, -0.86)}C${p(1.05, -1.1)} ${p(1.5, -0.05)} ${p(0, 0.95)}Z`;
};
const daisy = (x: number, y: number, r: number) => Array.from({ length: 7 }, (_, i) => { const a = (i * 360) / 7; const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); return dot(n1(x + c * r * 0.62), n1(y + s * r * 0.62), n1(r * 0.36)); }).join("");

// What is pressed in the wax, in a square 24 across; "initial" is the sender's own letter.
export const SEALS: Record<string, string> = {
  initial: "",
  heart: heart(12, 12.2, 8.2),
  star: star(12, 12.8, 9.4, 4, 5),
  flower: daisy(12, 12, 10.6) + dot(12, 12, 2.6),
  crown: "M3 18.5L2 7L7.6 11.4L12 4.4L16.4 11.4L22 7L21 18.5ZM3.4 20H20.6V22H3.4Z",
  leaf: "M4 20C3 9 9 3 20 4C21 15 15 21 4 20ZM5.2 18.8L15.6 8.4L14.6 7.4L4.2 17.8Z",
  paw: dot(12, 15.8, 4.8) + dot(5.2, 10.8, 2.3) + dot(9.4, 6.4, 2.5) + dot(14.6, 6.4, 2.5) + dot(18.8, 10.8, 2.3),
};

// What a name is written with. Gold and silver are foil; the rest are inks. Which can be read depends on the paper.
export const LETTER_INKS: Record<string, string> = { gold: "#b98d46", silver: "#a9adb2", ivory: "#f6eedd", ink: "#2b2621", burgundy: "#6a1f2b", navy: "#22305a" };
// The hands to write in: script, book, italic, typewriter, plain (letterFont in letter.tsx).
export const LETTERINGS = [12, 13, 6, 3, 0] as const;

export interface LetterLook {
  paper: string;
  liner: string;
  stamp: string;
  seal: string;
  wax: string;
  font: number;
  ink: string;
}

export const lightOf = (hex: string): number => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
export const inksFor = (paper: string): string[] => (lightOf(paper) < 0.5 ? ["gold", "silver", "ivory"] : ["ink", "burgundy", "navy", "gold"]);
export const inkOf = (l: LetterLook): string => { const all = inksFor(l.paper); return all.includes(l.ink) ? l.ink : all[0]; };

// Put together by eye: the first is where everyone starts, and "Surprise me" goes round the rest.
const set = (paper: string, liner: string, stamp: string, seal: string, wax: string, font: number, ink: string): LetterLook => ({ paper, liner, stamp, seal, wax, font, ink });
export const LETTER_SETS: readonly LetterLook[] = [
  set("#1f3d30", "marble", "swallow", "initial", "#7c1f29", 12, "gold"),
  set("#f3ead8", "peonies", "peony", "initial", "#b98a86", 12, "burgundy"),
  set("#1d2a44", "heavens", "moon", "star", "#b08a4a", 13, "gold"),
  set("#d9b3a8", "block", "rings", "heart", "#7c1f29", 12, "burgundy"),
  set("#6a2230", "gold", "toast", "initial", "#b08a4a", 6, "gold"),
  set("#7f9bb0", "nonpareil", "ship", "initial", "#22335e", 13, "navy"),
  set("#a9b39a", "peonies", "cottage", "leaf", "#1f4636", 12, "ink"),
  set("#fbf8f1", "nonpareil", "balloon", "heart", "#22335e", 3, "navy"),
  set("#2a2829", "gold", "lantern", "crown", "#b08a4a", 12, "gold"),
  set("#c9b596", "marble", "owl", "initial", "#1f4636", 3, "ink"),
  set("#b5553c", "gold", "crane", "flower", "#e6dcc8", 13, "ivory"),
  set("#5b3a57", "block", "lotus", "flower", "#b08a4a", 12, "gold"),
  set("#f3ead8", "gold", "cat", "paw", "#2b2826", 13, "ink"),
  set("#1f3d30", "gold", "tree", "star", "#b08a4a", 6, "gold"),
];

// What drifts out as it opens, by its stamp: petals for a flower, snow for the winter tree, else gold dust.
export const dustOf = (l: LetterLook): "petals" | "snow" | "gold" => (["peony", "lotus", "rings", "cottage", "crane"].includes(l.stamp) ? "petals" : l.stamp === "tree" ? "snow" : "gold");
