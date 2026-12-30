// The animated backgrounds a plan can wear (covers PLAN_SCENE_FIRST and on, lib/plan-rules.ts): a painting with something alive in
// front of it, sealed until it is opened. This file is only the drawing: what is where at a given moment, worked out from the time
// alone, so a page, a card and a test all see the same, and the Android app draws it from the same numbers
// (native/android ui/chats/InviteScene.kt, kept in step). components/parley/invite-scene.tsx runs it on a page.
import { PLAN_SCENE_FIRST } from "./plan-rules";

export const SCENES = ["palace", "haldi", "diwali", "garba", "eid", "party", "birthday"] as const;
export type Scene = (typeof SCENES)[number];
export const sceneOf = (cover: number): Scene | null => SCENES[cover - PLAN_SCENE_FIRST] ?? null;

// What moves in front of a background, and how an invite is closed until it is tapped. A scene has its own of each, and its maker can
// put any of them with any background, a photo of their own included.
export const EFFECTS = ["wedding", "petals", "garlands", "lamps", "sky", "mandala", "lanterns", "fireworks", "balloons", "confetti", "hearts", "snow", "stars", "none"] as const;
export type Effect = (typeof EFFECTS)[number];
export const OPENINGS = ["envelope", "doors", "curtain", "lamp", "spin", "balloons", "dusk", "none"] as const;
export type Opening = (typeof OPENINGS)[number];
export const TUNES = SCENES;
export type Tune = Scene;
const OWN: Record<Scene, { fx: Effect; open: Opening }> = {
  palace: { fx: "wedding", open: "doors" },
  haldi: { fx: "garlands", open: "curtain" },
  diwali: { fx: "lamps", open: "lamp" },
  garba: { fx: "mandala", open: "spin" },
  eid: { fx: "lanterns", open: "dusk" },
  party: { fx: "fireworks", open: "dusk" },
  birthday: { fx: "balloons", open: "balloons" },
};
export interface InviteStyle {
  // The painting it is over, when that is one of the scenes' own (its windows are lit, its moon has its glow).
  scene: Scene | null;
  fx: Effect;
  open: Opening;
  // The colour of what moves (petals, balloons, paper) and of the envelope; each thing's own when left out.
  shade?: string;
  // How much of it: 0 a little, 1, 2 a lot.
  much: number;
}
// What a plan says of its look, and the look that makes. Null for a plain one: a picture that nothing moves over, and no seal.
export function inviteStyle(plan: { cover: number; photo?: string; fx?: string; open?: string; shade?: string; much?: number }, ownPhoto = !!plan.photo): InviteStyle | null {
  const scene = ownPhoto ? null : sceneOf(plan.cover);
  const own = scene ? OWN[scene] : null;
  const fx = (EFFECTS as readonly string[]).includes(plan.fx ?? "") ? (plan.fx as Effect) : (own?.fx ?? "none");
  const open = (OPENINGS as readonly string[]).includes(plan.open ?? "") ? (plan.open as Opening) : (own?.open ?? "none");
  if (fx === "none" && open === "none") return null;
  return { scene, fx, open, much: plan.much ?? 1, ...(plan.shade ? { shade: plan.shade } : {}) };
}
// What it plays: a tune's name, "own" and which song, or null for nothing.
export function tuneOf(plan: { cover: number; photo?: string; tune?: string; song?: { id: string } }): string | null {
  if (plan.tune === "own") return plan.song ? `own:${plan.song.id}` : null;
  if (plan.tune === "none") return null;
  return (TUNES as readonly string[]).includes(plan.tune ?? "") ? (plan.tune as string) : plan.photo ? null : sceneOf(plan.cover);
}
export const sceneStyle = (scene: Scene): { fx: Effect; open: Opening } => OWN[scene];

// Whole designs to start from, each a background with everything that suits it: one tap, and then as much changed as wanted.
export interface ReadyLook { cover: number; fx: Effect; open: Opening; shade?: string; font: number; ink: number; tune: Tune }
export const READY: readonly ReadyLook[] = [
  { cover: 52, fx: "wedding", open: "envelope", shade: "#8c2440", font: 4, ink: 1, tune: "palace" },
  { cover: 24, fx: "petals", open: "envelope", shade: "#eab3c2", font: 6, ink: 3, tune: "palace" },
  { cover: 47, fx: "stars", open: "envelope", shade: "#23232a", font: 5, ink: 1, tune: "eid" },
  { cover: 53, fx: "garlands", open: "curtain", font: 8, ink: 0, tune: "haldi" },
  { cover: 20, fx: "sky", open: "lamp", font: 11, ink: 3, tune: "diwali" },
  { cover: 44, fx: "confetti", open: "balloons", font: 2, ink: 0, tune: "party" },
  { cover: 25, fx: "fireworks", open: "dusk", font: 10, ink: 1, tune: "party" },
  { cover: 17, fx: "hearts", open: "doors", font: 6, ink: 2, tune: "palace" },
  { cover: 30, fx: "snow", open: "envelope", shade: "#2f5d48", font: 11, ink: 1, tune: "birthday" },
  { cover: 58, fx: "balloons", open: "balloons", shade: "#2f6fe0", font: 9, ink: 0, tune: "birthday" },
];

// The small paintings each needs in front of the large one (public/invites/<name>.webp).
const FX_ART: Partial<Record<Effect, readonly string[]>> = {
  wedding: ["flower-o", "flower-y", "tassel", "rose"],
  petals: ["rose"],
  garlands: ["flower-o", "flower-y", "tassel", "marigold"],
  lamps: ["diya"],
  mandala: ["mandala"],
  lanterns: ["lantern1", "lantern2"],
  balloons: ["balloon1", "balloon2", "balloon3"],
};
const OPEN_ART: Partial<Record<Opening, readonly string[]>> = { curtain: ["flower-o", "flower-y", "tassel"], lamp: ["diya"], spin: ["mandala"], balloons: ["balloon1", "balloon2", "balloon3"], envelope: ["paper", "liner"] };
export const styleArt = (s: InviteStyle): string[] => [...new Set([...(FX_ART[s.fx] ?? []), ...(OPEN_ART[s.open] ?? [])])];
// The ones that take the chosen colour, and how light each is of it beside the others.
export const TINTED: Record<string, number> = { "flower-o": 0, "flower-y": 0.34, tassel: 0.1, rose: 0, marigold: 0.12, balloon1: 0, balloon2: 0.72, balloon3: -0.3 };
// How long each takes to open, in seconds: the words come in towards the end of it.
export const OPENS: Record<Opening, number> = { envelope: 2.7, doors: 1.5, curtain: 1.5, lamp: 1.3, spin: 1.2, dusk: 1.2, balloons: 1.1, none: 0 };
// A tap on the picture: a handful thrown from there (`at`: when, on the scene's clock).
export interface Toss {
  x: number;
  y: number;
  at: number;
}

// A colour as three numbers, and nearer white (k above 0) or black (below).
export function rgbOf(hex: string, k = 0): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k))) as [number, number, number];
}
// How light a colour is, of 255.
export const lightOf = (hex: string) => {
  const [r, g, b] = rgbOf(hex);
  return 0.3 * r + 0.59 * g + 0.11 * b;
};
// A small painting's own light and dark kept, and its colour changed (`px`: rgba, changed in place).
export function recolour(px: Uint8ClampedArray, to: readonly [number, number, number]) {
  let sum = 0;
  let n = 0;
  for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) { sum += 0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]; n++; }
  const mean = n ? sum / n : 128;
  for (let i = 0; i < px.length; i += 4) {
    const k = (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / mean;
    for (let c = 0; c < 3; c++) px[i + c] = k < 1 ? to[c] * mixDown(k) : to[c] + (255 - to[c]) * Math.min(1, (k - 1) * 0.55);
  }
}
const mixDown = (k: number) => 0.18 + 0.82 * k;

export type Art = Record<string, CanvasImageSource | undefined>;
type G = CanvasRenderingContext2D;

const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const outCubic = (x: number) => 1 - (1 - clamp(x)) ** 3;
const inOut = (x: number) => { const k = clamp(x); return k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2; };
// A spring let go at 0 and settling on 1.
const spring = (t: number, speed: number, soft: number) => (t <= 0 ? 0 : 1 - Math.exp(-soft * t) * Math.cos(speed * t));
// A number from 0 to 1 that is always the same for the same thing.
export const chance = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };

// Where a point of the painting (in parts of its width and height) is on the screen, the painting cut to cover it.
const PAINT = 9 / 16;
export const paintPoint = (w: number, h: number, x: number, y: number): [number, number] => {
  const wide = Math.max(w, h * PAINT);
  const tall = wide / PAINT;
  return [(w - wide) / 2 + x * wide, (h - tall) / 2 + y * tall];
};

function put(g: G, art: CanvasImageSource | undefined, x: number, y: number, w: number, h: number, turn = 0, flip = 1, alpha = 1) {
  if (!art || alpha <= 0.003) return;
  g.globalAlpha = alpha;
  g.save();
  g.translate(x, y);
  if (turn) g.rotate(turn);
  if (flip !== 1) g.scale(1, flip);
  g.drawImage(art, -w / 2, -h / 2, w, h);
  g.restore();
  g.globalAlpha = 1;
}

// A soft light: one painted once for each colour and drawn at any size.
const lights = new Map<string, HTMLCanvasElement>();
function light(g: G, x: number, y: number, r: number, colour: string, alpha: number) {
  if (alpha <= 0.003 || r <= 0) return;
  let c = lights.get(colour);
  if (!c) {
    c = document.createElement("canvas");
    c.width = c.height = 128;
    const k = c.getContext("2d");
    if (!k) return;
    const f = k.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, a] of [[0, 1], [0.12, 0.72], [0.3, 0.32], [0.58, 0.09], [1, 0]] as const) f.addColorStop(at, `rgb(${colour} / ${a})`);
    k.fillStyle = f;
    k.fillRect(0, 0, 128, 128);
    lights.set(colour, c);
  }
  g.globalAlpha = Math.min(1, alpha);
  g.globalCompositeOperation = "lighter";
  g.drawImage(c, x - r, y - r, r * 2, r * 2);
  g.globalCompositeOperation = "source-over";
  g.globalAlpha = 1;
}
const flicker = (t: number, i: number) => 0.84 + 0.1 * Math.sin(t * 9.1 + i * 2.4) * Math.sin(t * 5.3 + i) + 0.06 * Math.sin(t * 17 + i * 5);

// A string of marigolds hanging from `y`: each flower a little later in the swing than the one above it.
function strand(g: G, art: Art, x: number, y: number, long: number, size: number, t: number, i: number, sway: number) {
  const step = size * 0.6;
  const n = Math.floor((long - size * 1.7) / step);
  if (n < 1) return;
  const at = (d: number) => x + sway * (d / 260) * (Math.sin(t * 1.15 + i * 0.55 - d * 0.0035) + 0.3 * Math.sin(t * 2.1 + i * 0.9 - d * 0.007)) * 6.5;
  for (let k = n; k >= 0; k--) {
    const d = k * step;
    const lean = (at(d + step) - at(d)) / step;
    if (k === n) put(g, art.tassel, at(d + size), y + d + size * 1.35, size * 0.86, size * 1.45, -lean);
    put(g, art[(k + i) % 2 ? "flower-y" : "flower-o"], at(d), y + d, size, size, -lean + (chance(i, k) - 0.5) * 0.3);
  }
}

// Petals on their way down, turning as they fall; and a handful thrown up from the middle as it opens.
function petals(g: G, art: CanvasImageSource | undefined, w: number, h: number, u: number, t: number, o: number, many: number, wide: number, much: number) {
  const n = Math.round(many * clamp(w / 420, 1, 2.2) * much);
  for (let i = 0; i < n; i++) {
    const near = mix(0.55, 1.25, chance(i, 1));
    const speed = mix(34, 62, chance(i, 2)) * near * u;
    const span = h + 80 * u;
    const y = ((t * speed + chance(i, 3) * span) % span) - 40 * u;
    const x = chance(i, 4) * (w + 60 * u) - 30 * u + Math.sin(t * mix(0.5, 1.1, chance(i, 5)) + i) * 22 * u * near;
    const s = mix(13, 21, chance(i, 6)) * near * u;
    put(g, art, x, y, s * wide, s, t * mix(-0.9, 0.9, chance(i, 7)) + i, Math.cos(t * mix(1.1, 2.3, chance(i, 8)) + i * 2), smooth(o / 1.6 - chance(i, 9) * 0.6) * mix(0.75, 1, near - 0.3));
  }
  const thrown = Math.round(54 * clamp(much, 0.6, 1.6));
  if (o < 0 || o > 4.2) return;
  for (let i = 0; i < thrown; i++) {
    const k = o - 0.25 - chance(i, 11) * 0.22;
    if (k <= 0) continue;
    const a = -Math.PI / 2 + (chance(i, 12) - 0.5) * 2.7;
    const f = mix(260, 760, chance(i, 13)) * u;
    const run = (1 - Math.exp(-2.4 * k)) / 2.4;
    const x = w / 2 + Math.cos(a) * f * run + Math.sin(k * 3 + i) * 10 * u;
    const y = h * 0.46 + Math.sin(a) * f * run + 74 * u * k * k * 0.9;
    const s = mix(13, 25, chance(i, 14)) * u;
    put(g, art, x, y, s * wide, s, k * mix(-4, 4, chance(i, 15)) + i, Math.cos(k * mix(3, 6, chance(i, 16)) + i), clamp((3.9 - k) / 1.2));
  }
}

// ----- What moves -----

interface Frame {
  g: G;
  art: Art;
  w: number;
  h: number;
  u: number;
  t: number;
  o: number;
  // How much of it, as a part of the usual.
  m: number;
  shade?: string;
}
const rgb = (c: readonly number[]) => `${c[0]} ${c[1]} ${c[2]}`;

// Strings of marigolds along the top; `deep`: how far the ones at the sides hang.
function garlands({ g, art, w, u, t, o, m }: Frame, deep: number, every: number) {
  const size = 21 * u;
  const n = Math.max(6, Math.round((w / (every * u)) * clamp(m, 0.7, 1.35)));
  for (let i = 0; i <= n; i++) {
    const side = Math.abs(i / n - 0.5) * 2;
    const long = mix(66, deep, side ** 2.2) * u + (i % 2) * 26 * u;
    strand(g, art, (i / n) * w, -size * 0.6 - (1 - spring(o - 0.35 - side * 0.12, 6, 3.4)) * long, long, size, t, i, 1);
  }
}

// Lamps floating off over water (the lower part of the picture), and paper lanterns let go above it.
function lamps({ g, art, w, h, u, t, o, m }: Frame) {
  const n = Math.round(15 * clamp(w / 420, 1, 2) * m);
  for (let i = 0; i < n; i++) {
    const far = (i + 0.5) / n;
    const depth = far ** 1.5;
    const drift = ((chance(i, 1) + t * mix(0.002, 0.007, depth) + 2) % 1.16) - 0.08;
    const [, py] = paintPoint(w, h, 0, mix(0.535, 0.985, depth));
    const s = mix(11, 50, depth) * u;
    const lit = smooth((o - 0.5 - (1 - far) * 1.5 - chance(i, 2) * 0.3) / 0.5);
    lamp(g, art, drift * w, py + Math.sin(t * 1.1 + i * 2) * s * 0.05, s, t, i, lit, lit);
  }
}
function skyLanterns({ g, w, h, u, t, o, m }: Frame, many: number) {
  const n = Math.round(many * m * clamp(w / 420, 1, 1.8));
  for (let i = 0; i < n; i++) {
    const near = mix(0.35, 1, ((i * 7) % 11) / 10);
    const life = mix(26, 38, chance(i, 31));
    const late = 1.2 + (1 - near) * 1.4;
    const p = ((Math.max(0, o - late) + chance(i, 32) * life * 0.85) % life) / life;
    paper(g, (0.06 + 0.88 * chance(i, 33)) * w + Math.sin(t * 0.35 + i * 2) * 16 * u * near, h * mix(0.6, -0.08, p), 25 * near * u, Math.sin(t * 0.7 + i) * 0.07, smooth((o - late) / 1.2) * smooth(p / 0.08) * mix(0.62, 1, near), flicker(t * 0.7, i));
  }
  for (let i = 0; i < Math.round(26 * m); i++) {
    const life = mix(5, 9, chance(i, 21));
    const p = ((t + chance(i, 22) * life) % life) / life;
    light(g, chance(i, 23) * w + Math.sin(t * 0.8 + i) * 14 * u, h * mix(0.86, 0.12, p), mix(2.2, 5, chance(i, 24)) * u, "255 190 104", Math.sin(p * Math.PI) * 0.85 * smooth((o - 1) / 1.5) * flicker(t, i));
  }
}
// A paper lantern: a warm bag of light, brightest at its mouth.
function paper(g: G, x: number, y: number, s: number, turn: number, shown: number, f: number) {
  if (shown <= 0.003) return;
  light(g, x, y + s * 0.2, s * 2.3, "255 150 66", 0.34 * shown * f);
  g.save();
  g.globalAlpha = shown;
  g.translate(x, y);
  g.rotate(turn);
  const fill = g.createLinearGradient(0, -s * 0.72, 0, s * 0.66);
  fill.addColorStop(0, "#c4551d");
  fill.addColorStop(0.55, "#f39a3d");
  fill.addColorStop(1, "#ffe3a1");
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(-s * 0.36, s * 0.62);
  g.quadraticCurveTo(-s * 0.62, -s * 0.1, -s * 0.46, -s * 0.5);
  g.quadraticCurveTo(-s * 0.36, -s * 0.74, 0, -s * 0.74);
  g.quadraticCurveTo(s * 0.36, -s * 0.74, s * 0.46, -s * 0.5);
  g.quadraticCurveTo(s * 0.62, -s * 0.1, s * 0.36, s * 0.62);
  g.closePath();
  g.fill();
  g.restore();
  light(g, x, y + s * 0.44, s * 0.62 * f, "255 236 180", 0.7 * shown);
}
function lamp(g: G, art: Art, x: number, y: number, s: number, t: number, i: number, lit: number, shown: number, water = true) {
  if (shown <= 0) return;
  const f = flicker(t, i);
  if (water) {
    // Its light, broken up in the water under it.
    for (let k = 0; k < 4; k++) light(g, x + Math.sin(t * 1.7 + k * 1.9 + i) * s * 0.1, y + s * (0.5 + k * 0.34), s * (0.42 - k * 0.07), "255 150 60", 0.42 * lit * f * (1 - k * 0.22));
  }
  put(g, art.diya, x, y, s, s * 0.954, 0, 1, shown);
  light(g, x + s * 0.01, y - s * 0.24, s * 1.5 * f, "255 164 70", 0.55 * lit * shown);
  light(g, x + s * 0.01, y - s * 0.22, s * 0.42 * f, "255 226 160", 0.6 * lit * shown);
}

const THREADS = ["255 77 141", "255 176 46", "64 150 255", "255 255 255"];
const inks = (f: Frame, own: readonly string[]) => (f.shade ? [rgb(rgbOf(f.shade)), rgb(rgbOf(f.shade, 0.45)), rgb(rgbOf(f.shade, -0.25)), "255 255 255"] : own);
function mandala(f: Frame, spins: boolean) {
  const { g, art, w, h, u, t, o, m } = f;
  const beat = 60 / 132;
  const k = spins ? spring(o, 4.6, 3.6) : 1;
  const big = Math.min(w * 1.22, h * 0.72);
  const small = Math.min(w * 0.7, h * 0.31, 380 * u);
  // Turning slowly, whirled round as it opens, then going round with the music, a small push on every third beat.
  const step = o > 0 ? Math.max(0, 1 - ((o / beat) % 3) * 1.4) : 0;
  const s = mix(big, small, k) * (1 + step * 0.022);
  const x = w / 2;
  const y = mix(h * 0.47, Math.min(h * 0.2, 180 * u), k);
  const turn = t * 0.1 + (o > 0 ? (spins ? 5.2 * (1 - Math.exp(-1.7 * o)) : 0) + o * 0.12 : 0);
  const there = spins ? 1 : smooth((o - 0.4) / 1.1);
  light(g, x, y, s * 0.86, "255 96 60", (0.3 + step * 0.12) * there);
  put(g, art.mandala, x, y, s * mix(0.86, 1, there), s * mix(0.86, 1, there), turn, 1, there);
  // Its mirrors catching the light.
  for (let i = 0; i < 16; i++) {
    const ring = [0.137, 0.262, 0.378][i % 3];
    const a = turn + (Math.round(chance(i, 1) * 28) / 28) * TAU;
    const p = (t * mix(0.4, 0.8, chance(i, 2)) + chance(i, 3)) % 1;
    glint(g, x + Math.cos(a) * ring * s, y + Math.sin(a) * ring * s, 11 * u, (p < 0.3 ? Math.sin((p / 0.3) * Math.PI) : 0) * there);
  }
  // Bits of coloured thread and mirror thrown up as it opens, and a few always in the air.
  const ink = inks(f, THREADS);
  for (let i = 0; i < 60; i++) {
    const c = o - chance(i, 11) * 0.2;
    if (c > 0 && c < 3.4) {
      const a = chance(i, 12) * TAU;
      const run = (1 - Math.exp(-2.2 * c)) / 2.2;
      const q = mix(220, 700, chance(i, 13)) * u;
      bit(g, w / 2 + Math.cos(a) * q * run, h * 0.45 + Math.sin(a) * q * run + 60 * u * c * c, mix(4, 8, chance(i, 14)) * u, c * mix(-7, 7, chance(i, 15)) + i, Math.cos(c * 7 + i), ink[i % 4], clamp(3.2 - c));
    }
  }
  drifting(f, ink, Math.round(18 * m));
}
function drifting({ g, w, h, u, t, o }: Frame, ink: readonly string[], n: number) {
  for (let i = 0; i < n; i++) {
    const life = mix(7, 12, chance(i, 31));
    const p = ((t + chance(i, 32) * life) % life) / life;
    bit(g, chance(i, 33) * w + Math.sin(t * 0.7 + i) * 18 * u, h * mix(-0.04, 1.04, p), mix(3, 6, chance(i, 34)) * u, t * mix(-1.4, 1.4, chance(i, 35)), Math.cos(t * 2 + i), ink[i % ink.length], 0.75 * smooth((o - 0.8) / 1.5));
  }
}
function bit(g: G, x: number, y: number, s: number, turn: number, flip: number, colour: string, alpha: number) {
  if (alpha <= 0.003) return;
  g.save();
  g.globalAlpha = alpha;
  g.translate(x, y);
  g.rotate(turn);
  g.scale(1, flip);
  g.fillStyle = `rgb(${colour})`;
  g.fillRect(-s * 0.62, -s / 2, s * 1.24, s);
  g.restore();
}
function glint(g: G, x: number, y: number, r: number, a: number) {
  if (a <= 0.01) return;
  light(g, x, y, r * 0.9, "255 240 214", a * 0.8);
  g.save();
  g.globalAlpha = a;
  g.fillStyle = "#fff";
  g.beginPath();
  for (let k = 0; k < 8; k++) {
    const q = (k / 8) * TAU;
    const d = k % 2 ? r * 0.1 : r * a;
    g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d);
  }
  g.fill();
  g.restore();
}

function twinkle({ g, w, h, u, t, m }: Frame, many: number, low: number) {
  for (let i = 0; i < Math.round(many * m); i++) {
    const a = 0.5 + 0.5 * Math.sin(t * mix(0.7, 2, chance(i, 1)) + i * 3);
    glint(g, chance(i, 2) * w, chance(i, 3) * h * low, mix(2.5, 6.5, chance(i, 4) ** 3) * u, a * 0.85);
  }
}
function motes({ g, w, h, u, t, o, m }: Frame) {
  for (let i = 0; i < Math.round(22 * m); i++) {
    const life = mix(8, 13, chance(i, 21));
    const p = ((t + chance(i, 22) * life) % life) / life;
    light(g, chance(i, 23) * w + Math.sin(t * 0.5 + i) * 20 * u, h * mix(0.95, 0.3, p), mix(2, 4.5, chance(i, 24)) * u, "246 224 150", Math.sin(p * Math.PI) * 0.7 * smooth((o - 0.8) / 2));
  }
}
function lanterns(f: Frame) {
  const { g, art, w, u, t, o } = f;
  twinkle(f, 26, 0.4);
  const hung = [[0.15, 178, 62, 0], [0.38, 88, 44, 1], [0.86, 236, 70, 1], [0.64, 40, 38, 0]] as const;
  const n = w > 640 ? 2 : 1;
  for (let c = 0; c < n; c++)
    for (const [i, [fx, long, wide, kind]] of hung.entries()) {
      const x = (n === 1 ? fx : (fx + c) / 2) * w;
      const drop = spring(o - 0.1 - i * 0.16, 4.2, 2.6);
      const top = -20 * u - (1 - drop) * (long + 190) * u;
      const swing = Math.sin(t * (1.25 - long / 900) + i * 1.8 + c) * 0.045 + (o > 0 ? Math.sin(o * 4) * 0.12 * Math.exp(-o * 0.8) : 0);
      const s = wide * u;
      const tall = s * (kind ? 514 / 234 : 516 / 206);
      const len = long * u;
      const lit = smooth((o - 0.9 - i * 0.2) / 0.7) * flicker(t * 0.7, i + c * 4);
      g.save();
      g.translate(x, top);
      g.rotate(swing);
      g.strokeStyle = "#b98c3c";
      g.lineWidth = 1.3 * u;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, len);
      g.stroke();
      light(g, 0, len + tall * 0.62, s * 1.9, "255 186 92", 0.42 * lit);
      put(g, art[kind ? "lantern2" : "lantern1"], 0, len + tall / 2, s, tall);
      light(g, 0, len + tall * 0.62, s * 0.62, "255 214 140", 0.55 * lit);
      g.restore();
    }
  motes(f);
}

const FIRE = ["255 209 102", "255 111 145", "126 200 255", "255 244 224", "190 140 255", "120 240 190"];
// A shell opening: every spark is a bright head with a tail that thins and cools behind it, slowing in the air and falling; at the end they
// crackle. A flash where it broke lights the sky for a moment.
function burst(g: G, x: number, y: number, r: number, k: number, i: number, u: number, fire: readonly string[]) {
  if (k < 0 || k > 2.4) return;
  const colour = fire[i % fire.length];
  const other = fire[(i * 5 + 2) % fire.length];
  const n = 88;
  light(g, x, y, r * 2.1, colour, 0.5 * Math.exp(-k * 4.2));
  light(g, x, y, r * 0.5, "255 250 240", 0.95 * Math.exp(-k * 9));
  g.lineCap = "round";
  for (let j = 0; j < n; j++) {
    const ring = j % 4 === 0 ? 0.5 : 1;
    const c = ring < 1 ? other : colour;
    const a = (j / n) * TAU + i + (chance(i * 61 + j, 2) - 0.5) * 0.1;
    const f = r * (ring < 1 ? mix(0.2, 0.62, chance(i * 61 + j, 1)) : mix(0.55, 1.12, Math.sqrt(chance(i * 61 + j, 1))));
    const at = (q: number): [number, number] => { const d = f * (1 - Math.exp(-3.1 * q)); return [x + Math.cos(a) * d, y + Math.sin(a) * d + 38 * u * q * q]; };
    const fade = clamp(1.3 - k / 1.65) * (k > 1 ? 0.45 + 0.55 * Math.max(0, Math.sin(k * 46 + j * 9)) : 1);
    if (fade <= 0.01) continue;
    g.globalCompositeOperation = "lighter";
    g.strokeStyle = `rgb(${c})`;
    // Its tail in three lengths, each fainter and finer than the one before it.
    const long = 0.1 + k * 0.13;
    let [px, py] = at(k);
    const [hx, hy] = [px, py];
    for (let q = 1; q <= 3; q++) {
      const [nx, ny] = at(Math.max(0, k - (long * q) / 3));
      g.globalAlpha = fade * [0.95, 0.5, 0.2][q - 1];
      g.lineWidth = mix(2.3, 1, clamp(k / 1.8)) * [1, 0.75, 0.5][q - 1] * u;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(nx, ny);
      g.stroke();
      [px, py] = [nx, ny];
    }
    g.globalCompositeOperation = "source-over";
    if (j % 2 === 0) light(g, hx, hy, mix(7, 4.5, clamp(k)) * u, c, fade * 0.85);
  }
  g.globalAlpha = 1;
}
function windows({ g, w, h, u, t }: Frame) {
  // Windows going on and off across the town.
  for (let i = 0; i < 34; i++) {
    const [x, y] = paintPoint(w, h, chance(i, 1), mix(0.5, 0.645, chance(i, 2)));
    const on = Math.sin(t * mix(0.2, 0.6, chance(i, 3)) + i * 4) > -0.2 ? 1 : 0.15;
    light(g, x, y, mix(4, 9, chance(i, 4)) * u, i % 4 ? "255 190 110" : "255 120 170", 0.42 * on);
  }
}
function fireworks(f: Frame) {
  const { g, w, h, u, o, m } = f;
  if (o < 0) return;
  const fire = f.shade ? [rgb(rgbOf(f.shade, 0.25)), "255 244 224", rgb(rgbOf(f.shade, 0.6))] : FIRE;
  const wait = 0.7 / m;
  // The first goes up from the middle and opens it; three follow, then one every so often for as long as the page is open.
  const shots: [number, number, number, number][] = [[0, 0.5, 0.3, 190], [0.75, 0.2, 0.2, 120], [1.05, 0.8, 0.17, 130], [1.7, 0.46, 0.13, 110], [2.3, 0.74, 0.3, 120]];
  const turn = Math.floor((o - 2.9) / wait);
  for (let i = Math.max(0, turn - 6); i <= turn; i++) shots.push([2.9 + i * wait + chance(i, 41) * 0.6, mix(0.12, 0.88, chance(i, 42)), mix(0.08, 0.27, chance(i, 43)), mix(84, 156, chance(i, 44))]);
  for (const [n, [at, fx, fy, r]] of shots.entries()) {
    const rise = 0.55;
    const k = o - at;
    const i = n < 5 ? n : Math.round(at * 7);
    if (k > 0 && k < rise) {
      const p = outCubic(k / rise);
      for (let j = 0; j < 7; j++) { const q = Math.max(0, p - j * 0.03); light(g, fx * w + Math.sin(q * 9 + i) * 4 * u, mix(h * 0.72, fy * h, q), (6 - j * 0.6) * u, "255 214 150", 0.9 - j * 0.12); }
    }
    burst(g, fx * w, fy * h, r * u, k - rise, i, u, fire);
  }
}

const BALLOONS = ["balloon1", "balloon2", "balloon3"];
function balloons({ g, art, w, h, u, t, o, m }: Frame) {
  const n = Math.round(9 * clamp(w / 420, 1, 2) * m);
  for (let i = 0; i < n; i++) {
    const near = mix(0.6, 1.2, i / n);
    const s = 62 * near * u;
    const span = h + s * 4;
    const y = h + s * 1.6 - ((Math.max(0, o - 0.5) * mix(26, 44, chance(i, 1)) * near * u + chance(i, 2) * span * 0.9) % span);
    put(g, art[BALLOONS[i % 3]], chance(i * 3, 3) * w + Math.sin(t * mix(0.5, 0.9, chance(i, 4)) + i * 2) * 14 * u, y, s, s * 1.53, Math.sin(t * 0.9 + i) * 0.07, 1, smooth((o - 0.7) / 1.2) * 0.96);
  }
}
const PAPERS = ["233 45 92", "255 247 224", "32 92 224", "255 196 61"];
// Paper let go from the top as it opens, and (for confetti chosen as what moves) a little always coming down.
function paperFall({ g, w, u, o, m }: Frame, ink: readonly string[]) {
  for (let i = 0; i < Math.round(90 * m); i++) {
    const k = o - 0.45 - chance(i, 21) * 0.9;
    if (k <= 0 || k > 5) continue;
    bit(g, chance(i, 23) * w + Math.sin(k * 2.4 + i) * 20 * u, -20 * u + (70 + 190 * chance(i, 22)) * u * k + 26 * u * k * k, mix(5, 9, chance(i, 24)) * u, k * mix(-4, 4, chance(i, 25)) + i, Math.cos(k * mix(4, 8, chance(i, 26)) + i), ink[i % ink.length], clamp(4.8 - k));
  }
}
const heartOf = new Map<string, HTMLCanvasElement>();
function heart(g: G, x: number, y: number, s: number, turn: number, colour: string, alpha: number) {
  if (alpha <= 0.003) return;
  // Each colour painted once: lit from its upper left, deep at its foot, with a soft shine, so it is a thing and not a sign.
  let c = heartOf.get(colour);
  if (!c) {
    c = document.createElement("canvas");
    c.width = c.height = 144;
    const k = c.getContext("2d");
    if (!k) return;
    const at = (q: number) => colour.split(" ").map((v) => Math.round(q > 0 ? Number(v) + (255 - Number(v)) * q : Number(v) * (1 + q))).join(" ");
    k.translate(72, 74);
    k.scale(116, 116);
    k.beginPath();
    k.moveTo(0, 0.46);
    k.bezierCurveTo(-0.16, 0.3, -0.56, 0.06, -0.56, -0.2);
    k.bezierCurveTo(-0.56, -0.52, -0.16, -0.58, 0, -0.26);
    k.bezierCurveTo(0.16, -0.58, 0.56, -0.52, 0.56, -0.2);
    k.bezierCurveTo(0.56, 0.06, 0.16, 0.3, 0, 0.46);
    const body = k.createRadialGradient(-0.22, -0.26, 0.02, 0, 0, 0.78);
    body.addColorStop(0, `rgb(${at(0.5)})`);
    body.addColorStop(0.34, `rgb(${at(0.06)})`);
    body.addColorStop(1, `rgb(${at(-0.42)})`);
    k.fillStyle = body;
    k.fill();
    k.clip();
    const shine = k.createRadialGradient(-0.3, -0.3, 0, -0.3, -0.3, 0.2);
    shine.addColorStop(0, "rgb(255 255 255 / 0.8)");
    shine.addColorStop(1, "rgb(255 255 255 / 0)");
    k.fillStyle = shine;
    k.fillRect(-1, -1, 2, 2);
    heartOf.set(colour, c);
  }
  const wide = (s * 144) / 116;
  put(g, c, x, y, wide, wide, turn, 1, alpha);
}
const HEARTS = ["255 92 130", "255 150 176", "224 40 92", "255 226 232"];
function hearts(f: Frame) {
  const { g, w, h, u, t, o, m } = f;
  const ink = inks(f, HEARTS);
  for (let i = 0; i < Math.round(26 * m * clamp(w / 420, 1, 2)); i++) {
    const near = mix(0.45, 1.5, chance(i, 1) ** 1.6);
    const life = mix(8, 14, chance(i, 2)) / near;
    const p = ((t + chance(i, 3) * life) % life) / life;
    const beat = 1 + 0.09 * Math.max(0, Math.sin(t * 5 + i));
    heart(g, chance(i, 4) * w + Math.sin(t * mix(0.6, 1.2, chance(i, 5)) + i) * 20 * u * near, h * mix(1.04, -0.06, p), 23 * near * u * beat, Math.sin(t * 0.9 + i) * 0.22, ink[i % ink.length], Math.sin(p * Math.PI) ** 0.6 * 0.9 * smooth((o - chance(i, 6)) / 1.2));
  }
}
function snow({ g, w, h, u, t, o, m }: Frame) {
  const n = Math.round(150 * m * clamp(w / 420, 1, 2.2));
  g.fillStyle = "#fff";
  for (let i = 0; i < n; i++) {
    const near = chance(i, 1) ** 1.6;
    const span = h + 40 * u;
    const y = ((t * mix(22, 74, near) * u + chance(i, 2) * span) % span) - 20 * u;
    const x = (((chance(i, 3) * (w + 60 * u) + Math.sin(t * mix(0.4, 0.9, chance(i, 4)) + i) * mix(8, 26, near) * u + t * 5 * u * near) % (w + 60 * u)) + (w + 60 * u)) % (w + 60 * u) - 30 * u;
    const a = mix(0.45, 0.95, near) * smooth(o / 1.5);
    // The nearest are soft, as out of focus; the rest are points.
    if (near > 0.72) light(g, x, y, mix(8, 15, near) * u, "255 255 255", a * 0.55);
    else {
      g.globalAlpha = a;
      g.beginPath();
      g.arc(x, y, mix(1, 3.1, near) * u, 0, TAU);
      g.fill();
    }
  }
  g.globalAlpha = 1;
}
function stars(f: Frame) {
  const { g, w, h, u, t, o } = f;
  twinkle(f, 120 * clamp(w / 420, 1, 2), 0.8);
  // One going across every few seconds.
  const every = 4.6;
  const i = Math.floor(t / every);
  const k = (t % every) / 0.95;
  if (o > 0.6 && k < 1) {
    const x = mix(0.1, 0.7, chance(i, 51)) * w;
    const y = mix(0.05, 0.3, chance(i, 52)) * h;
    const long = 190 * u;
    for (let j = 0; j < 16; j++) {
      const q = outCubic(k) - j * 0.022;
      if (q > 0) light(g, x + long * q, y + long * 0.46 * q, (4.6 - j * 0.24) * u, "255 246 226", Math.sin(k * Math.PI) * (1 - j / 16) * 0.95);
    }
  }
  motes(f);
}

const FX: Record<Effect, (f: Frame, s: InviteStyle) => void> = {
  wedding: (f) => {
    petals(f.g, f.art.rose, f.w, f.h, f.u, f.t, f.o, 20, 1.02, f.m);
    garlands(f, 232, 52);
  },
  petals: (f) => petals(f.g, f.art.rose, f.w, f.h, f.u, f.t, f.o, 30, 1.02, f.m),
  garlands: (f, s) => {
    petals(f.g, f.art.marigold, f.w, f.h, f.u, f.t, f.o, 22, 0.9, f.m);
    // Behind a curtain of them, it is the curtain that stays, gathered up.
    if (s.open !== "curtain") garlands(f, 250, 34);
  },
  lamps: (f) => {
    lamps(f);
    skyLanterns(f, 11);
  },
  sky: (f) => skyLanterns(f, 18),
  mandala: (f, s) => mandala(f, s.open === "spin"),
  lanterns,
  fireworks,
  balloons: (f) => {
    balloons(f);
    paperFall(f, inks(f, PAPERS));
  },
  confetti: (f) => {
    paperFall({ ...f, m: f.m * 1.3 }, inks(f, PAPERS));
    drifting(f, inks(f, PAPERS), Math.round(34 * f.m * clamp(f.w / 420, 1, 2)));
  },
  hearts,
  snow,
  stars,
  none: () => {},
};

// What the scenes' own paintings have in them: windows that light, a moon with its glow.
const PLACES: Partial<Record<Scene, (f: Frame) => void>> = {
  palace: ({ g, w, h, u, t, o }) => {
    for (const [i, [x, y, r]] of ([[0.64, 0.475, 26], [0.73, 0.47, 20], [0.9, 0.51, 40], [0.13, 0.5, 26], [0.5, 0.505, 60]] as const).entries()) {
      const [px, py] = paintPoint(w, h, x, y);
      light(g, px, py, r * u, "255 170 84", 0.34 * flicker(t, i) * smooth(o / 2));
    }
  },
  diwali: ({ g, w, h, u, t, o }) => {
    for (const [i, [x, y, r]] of ([[0.12, 0.42, 60], [0.33, 0.46, 46], [0.52, 0.475, 36], [0.7, 0.49, 28]] as const).entries()) {
      const [px, py] = paintPoint(w, h, x, y);
      light(g, px, py, r * u, "255 158 66", 0.26 * flicker(t * 0.6, i) * smooth((o - 0.3 - i * 0.22) / 1.2));
    }
  },
  eid: ({ g, w, h, u, t }) => {
    const [mx, my] = paintPoint(w, h, 0.785, 0.12);
    light(g, mx, my, 120 * u, "244 226 160", 0.3 + 0.05 * Math.sin(t * 0.8));
  },
  party: windows,
};

// ----- How it is closed -----

// The back of an envelope filling the screen: its flaps folded to the middle, where the wax is (invite-scene.tsx has that). Opened, the
// top flap turns up, showing its lining, and the rest slides away down. Each part is still, so a page draws it once into a picture of its
// own (`art["env-body"]`, "env-front", "env-lining": envelopePart) and only moves those.
export type EnvelopePart = "body" | "front" | "lining";
export const ENVELOPE_PARTS: readonly EnvelopePart[] = ["body", "front", "lining"];
// How far down the screen the wax is, as a part of its height, and how far down the flap's own picture goes.
export const WAX_AT = 0.487;
const FLAP = 0.503;
export const envelopeTall = (part: EnvelopePart, h: number) => (part === "body" ? h * 1.02 : h * (FLAP + 0.06));
export const PAPER = "#f1e7d4";
// A small picture over and over, as one fill: laid side by side, two that met by a hair showed as a line.
function tiled(g: G, picture: CanvasImageSource, side: number, w: number, h: number) {
  const p = g.createPattern(picture, "repeat");
  if (!p) return;
  p.setTransform(new DOMMatrix().scale(side / Number((picture as HTMLImageElement).naturalWidth || (picture as HTMLCanvasElement).width)));
  g.fillStyle = p;
  g.fillRect(0, 0, w, h);
}
export function envelopePart(g: G, art: Art, w: number, h: number, part: EnvelopePart, shade?: string) {
  const u = clamp(Math.min(w, h * 0.62) / 393, 0.2, 1.35);
  const paper = rgbOf(shade ?? PAPER);
  const fold = (k: number) => `rgb(${paper.map((c) => Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k))).join(" ")})`;
  const mid = h * WAX_AT;
  const face = (path: () => void, base: number, from: readonly [number, number], to: readonly [number, number], cast: number) => {
    g.save();
    g.shadowColor = `rgb(30 16 6 / ${cast})`;
    g.shadowBlur = 24 * u;
    g.shadowOffsetY = 2 * u;
    g.beginPath();
    path();
    const l = g.createLinearGradient(from[0], from[1], to[0], to[1]);
    l.addColorStop(0, fold(base));
    l.addColorStop(1, fold(base - 0.07));
    g.fillStyle = l;
    g.fill();
    g.shadowColor = "transparent";
    // A fine light along the fold, and the paper's own grain.
    g.clip();
    g.lineWidth = 2 * u;
    g.strokeStyle = "rgb(255 255 255 / 0.34)";
    g.stroke();
    if (art.paper) {
      g.globalCompositeOperation = "multiply";
      tiled(g, art.paper, 420 * u, w, h * 1.02);
    }
    g.restore();
  };
  if (part === "body") {
    face(() => g.rect(0, 0, w, h * 1.02), -0.2, [0, 0], [0, h], 0);
    face(() => { g.moveTo(-2, -2); g.lineTo(w * 0.53, mid); g.lineTo(-2, h * 1.03); g.closePath(); }, -0.03, [0, 0], [w * 0.5, 0], 0.26);
    face(() => { g.moveTo(w + 2, -2); g.lineTo(w * 0.47, mid); g.lineTo(w + 2, h * 1.03); g.closePath(); }, -0.03, [w, 0], [w * 0.5, 0], 0.26);
    face(() => { g.moveTo(-2, h * 1.03); g.lineTo(w * 0.455, mid * 1.045); g.quadraticCurveTo(w * 0.5, mid * 0.985, w * 0.545, mid * 1.045); g.lineTo(w + 2, h * 1.03); g.closePath(); }, 0.01, [0, h], [0, mid], 0.3);
    return;
  }
  const tip = h * FLAP;
  const flap = () => { g.moveTo(-2, -2); g.lineTo(w * 0.445, tip * 0.935); g.quadraticCurveTo(w * 0.5, tip * 1.04, w * 0.555, tip * 0.935); g.lineTo(w + 2, -2); g.closePath(); };
  face(flap, part === "front" ? 0.05 : -0.02, [0, 0], [0, tip], 0.38);
  if (part === "lining" && art.liner) {
    g.save();
    g.beginPath();
    // Its lining stops short of the edge, as glued paper does.
    g.moveTo(w * 0.045, -2); g.lineTo(w * 0.455, tip * 0.885); g.quadraticCurveTo(w * 0.5, tip * 0.965, w * 0.545, tip * 0.885); g.lineTo(w * 0.955, -2); g.closePath();
    g.clip();
    g.fillStyle = `rgb(${(lightOf(shade ?? PAPER) > 170 ? rgbOf("#8a2a42") : rgbOf(shade as string, -0.38)).join(" ")})`;
    g.fillRect(0, 0, w, tip);
    g.globalCompositeOperation = "soft-light";
    tiled(g, art.liner, 300 * u, w, tip);
    g.restore();
  }
}
function envelope({ g, art, w, h, u, t, o }: Frame) {
  if (o > 2.45) return;
  // The flap turns up on its fold while the envelope comes down the screen to make room for it; then all of it goes.
  const lift = inOut((o - 0.3) / 1.0);
  const top = inOut((o - 0.36) / 1.05) * h * 0.36 + Math.max(0, (o - 1.25) / 1.1) ** 2.4 * h * 1.2;
  if (top > h * 1.15) return;
  const turn = lift * Math.PI;
  const flap = envelopeTall("front", h);
  // In slices from the fold to the tip, each as near as it has come: the tip swings out towards whoever is looking, as a real one does.
  const leaf = (picture: CanvasImageSource | undefined, dim: number) => {
    if (!picture) return;
    const n = 44;
    const tall = Number((picture as HTMLCanvasElement).height);
    const wide = Number((picture as HTMLCanvasElement).width);
    const far = h * 1.5;
    const at = (d: number): [number, number] => { const near = far / (far - Math.sin(turn) * d * flap); return [Math.cos(turn) * d * flap * near, near]; };
    for (let q = 0; q < n; q++) {
      const [y0] = at(q / n);
      const [y1, near] = at((q + 1) / n);
      const ww = w * near;
      // (Standing up, a slice is upside down too: its own top is nearer the fold.)
      const up = y1 < y0;
      g.save();
      g.translate((w - ww) / 2, top + y0 + (up ? 0.3 : -0.3));
      if (up) g.scale(1, -1);
      g.drawImage(picture, 0, (q / n) * tall, wide, tall / n, 0, 0, ww, Math.abs(y1 - y0) + 0.6);
      g.restore();
    }
    // Its shade as it turns from the light, as one shape: down one side to the tip and up the other.
    if (dim <= 0.01) return;
    g.fillStyle = `rgb(24 10 4 / ${dim.toFixed(3)})`;
    g.beginPath();
    for (let q = 0; q <= 40; q++) {
      const d = (1 - Math.abs(q - 20) / 20) * (FLAP / (FLAP + 0.06));
      const [y, near] = at(d);
      const half = w * near * 0.5 * (1 - Math.abs(1 - Math.abs(q - 20) / 20) * 0.985);
      const x = w / 2 + (q < 20 ? -half : half);
      if (q) g.lineTo(x, top + y); else g.moveTo(x, top + y);
    }
    g.fill();
  };
  const out = smooth((o - 0.62) / 0.4) * (1 - smooth((o - 1.5) / 0.7));
  if (turn > Math.PI / 2) leaf(art["env-lining"], 0.34 * Math.sin(turn));
  // What is inside lights the lining, and gets out as the mouth opens.
  if (out > 0) { light(g, w / 2, top, w * 1.15, "255 204 140", 0.5 * out); light(g, w / 2, top - 10 * u, w * 0.62, "255 226 180", 0.22 * out); }
  if (art["env-body"]) g.drawImage(art["env-body"], 0, top, w, envelopeTall("body", h));
  if (out > 0) light(g, w / 2, top + 12 * u, w * 0.6, "255 214 150", 0.3 * out);
  if (turn <= Math.PI / 2) leaf(art["env-front"], 0.4 * Math.sin(turn));
  for (let i = 0; i < 34; i++) {
    const k = o - 0.7 - chance(i, 71) * 0.65;
    if (k <= 0 || k > 1.5) continue;
    const x = w / 2 + (chance(i, 72) - 0.5) * w * 0.62 * (0.5 + k) + Math.sin(k * 4 + i) * 8 * u;
    glint(g, x, top - (120 + 330 * chance(i, 73)) * u * (1 - Math.exp(-1.7 * k)), mix(3, 9, chance(i, 74)) * u, Math.sin(clamp(k / 1.5) * Math.PI) * (0.6 + 0.4 * Math.sin(t * 9 + i * 2)));
  }
}
function curtain({ g, art, w, h, u, t, o }: Frame, stays: boolean) {
  const size = 25 * u;
  const n = Math.max(12, Math.round(w / (23 * u)));
  for (let i = 0; i <= n; i++) {
    const side = Math.abs(i / n - 0.5) * 2;
    const rest = stays ? (i % 2 ? 0.55 : 1) * mix(84, 250, side ** 2) * u : 0;
    // It goes up from the middle outwards.
    const k = inOut((o - side * 0.32) / 1.15);
    if (stays || k < 1) strand(g, art, (i / n) * w, -size * 0.7 - (stays ? 0 : k * size * 2), mix(h * 1.12, rest, k), size, t, i, mix(0.75, 1.1, k) + Math.sin(k * Math.PI) * 2.4);
  }
}
function heldLamp({ g, art, w, h, u, t, o }: Frame) {
  const k = inOut((o - 0.15) / 1.4);
  if (k >= 1) return;
  const [, end] = paintPoint(w, h, 0, 0.8);
  lamp(g, art, w / 2 + Math.sin(k * 3) * 18 * u, mix(h * 0.355, end, k), mix(116, 40, k) * u, t, 40, 1, 1 - smooth((k - 0.8) / 0.2), false);
}
function bunch({ g, art, w, h, u, t, o }: Frame) {
  if (o >= 2.4) return;
  const cols = Math.max(4, Math.round(w / (86 * u)));
  const rows = Math.ceil(h / (104 * u)) + 1;
  for (let i = 0; i < cols * rows; i++) {
    const r = Math.floor(i / cols);
    const x0 = (((i % cols) + 0.5 + (r % 2) * 0.5 - 0.25) / cols) * w + (chance(i, 6) - 0.5) * 22 * u;
    const y0 = (r / (rows - 1)) * h * 1.06 - 0.02 * h + (chance(i, 7) - 0.5) * 22 * u;
    const k = Math.max(0, o - (r / rows) * 0.34 - chance(i, 8) * 0.14);
    const up = 260 * u * k + 1500 * u * k * k;
    const s = mix(118, 142, chance(i, 9)) * u;
    if (y0 - up > -s * 1.2) put(g, art[BALLOONS[(i * 2 + r) % 3]], x0 + (x0 / w - 0.5) * 240 * u * k + Math.sin(t * 1.1 + i) * 4 * u, y0 - up + Math.sin(t * 0.9 + i * 1.3) * 5 * u, s, s * 1.53, Math.sin(t * 0.8 + i) * 0.05 + (chance(i, 10) - 0.5) * 0.3);
  }
}

// ----- A tap -----

function tossed(f: Frame, fx: Effect, tosses: readonly Toss[]) {
  const { g, art, u, t } = f;
  const piece = art.rose ?? art.marigold;
  const ink = inks(f, fx === "hearts" ? HEARTS : fx === "mandala" ? THREADS : PAPERS);
  for (const [n, { x, y, at }] of tosses.entries()) {
    const k = t - at;
    if (k < 0 || k > 2.6) continue;
    const seed = Math.floor(at * 60) % 997;
    if (fx === "fireworks") {
      burst(g, x, y, 78 * u, k, seed + n, u, f.shade ? [rgb(rgbOf(f.shade, 0.25)), "255 244 224"] : FIRE);
      continue;
    }
    for (let i = 0; i < 16; i++) {
      const j = seed + i * 7;
      const a = -Math.PI / 2 + (chance(j, 61) - 0.5) * 4.4;
      const q = mix(90, 300, chance(j, 62)) * u;
      const run = (1 - Math.exp(-2.9 * k)) / 2.9;
      const px = x + Math.cos(a) * q * run + Math.sin(k * 3 + i) * 6 * u;
      const py = y + Math.sin(a) * q * run + 62 * u * k * k;
      const fade = clamp((2.4 - k) / 0.9);
      const s = mix(10, 19, chance(j, 63)) * u * smooth(k / 0.12);
      if (piece) put(g, piece, px, py, s * 1.02, s, k * mix(-4, 4, chance(j, 64)) + i, Math.cos(k * mix(3, 6, chance(j, 65)) + i), fade);
      else if (fx === "hearts") heart(g, px, py, s * 1.1, Math.sin(k * 3 + i) * 0.5, ink[i % ink.length], fade);
      else if (fx === "confetti" || fx === "balloons" || fx === "mandala") bit(g, px, py, s * 0.5, k * mix(-7, 7, chance(j, 64)) + i, Math.cos(k * 7 + i), ink[i % ink.length], fade);
      else glint(g, px, py, s * 0.55, fade * (0.6 + 0.4 * Math.sin(k * 14 + i)));
    }
  }
}

// An invite at a moment: `t` seconds of it running, `o` seconds since it was opened (below 0 while it is sealed). `tilt`: how far the phone
// (or the pointer) leans, from -1 to 1 each way; what is near moves with it. `large`: everything that many times its size (a link's card).
export function drawInvite(g: G, s: InviteStyle, art: Art, w: number, h: number, t: number, o: number, tosses: readonly Toss[] = [], tilt: readonly [number, number] = [0, 0], large = 1) {
  const u = clamp(Math.min(w, h * 0.62) / 393, 0.2, 1.35) * large;
  const f: Frame = { g, art, w, h, u, t, o, m: [0.5, 1, 1.8][s.much] ?? 1, shade: s.shade };
  if (s.scene) PLACES[s.scene]?.(f);
  g.save();
  g.translate(tilt[0] * 9 * u, tilt[1] * 6 * u);
  FX[s.fx](f, s);
  if (tosses.length) tossed(f, s.fx, tosses);
  g.restore();
  if (s.open === "curtain") curtain(f, s.fx === "garlands" || s.fx === "wedding");
  else if (s.open === "lamp") heldLamp(f);
  else if (s.open === "balloons") bunch(f);
  else if (s.open === "envelope") envelope(f);
  else if (s.open === "spin" && s.fx !== "mandala" && o < 1) {
    // The wheel alone, whirled away to nothing.
    const k = inOut(Math.max(0, o));
    const d = Math.min(w * 1.22, h * 0.72) * (1 + k * 1.1);
    put(g, art.mandala, w / 2, h * 0.47, d, d, t * 0.1 + k * 4, 1, 1 - smooth((k - 0.35) / 0.65));
  }
}

// The large picture behind it: how dark it is held (0 as it is, 1 black) and how near it has come.
export function inviteBack(s: InviteStyle, t: number, o: number): { dark: number; near: number } {
  const sealed = { doors: 0, curtain: 0, envelope: 0, balloons: 0, lamp: 0.72, spin: 0.1, dusk: 0.5, none: 0 }[s.open];
  return { dark: sealed * (1 - smooth((o - 0.1) / 1.8)), near: 1.14 - 0.07 * outCubic(o / 2.6) + 0.012 * Math.sin(t * 0.16) };
}
export { inOut, outCubic, smooth };
