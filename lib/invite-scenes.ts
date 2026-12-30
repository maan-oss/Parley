// The animated backgrounds a plan can wear (covers PLAN_SCENE_FIRST and on, lib/plan-rules.ts): a painting with something alive in
// front of it, sealed until it is opened. This file is only the drawing: what is where at a given moment, worked out from the time
// alone, so a page, a card and a test all see the same, and the Android app draws it from the same numbers
// (native/android ui/chats/InviteScene.kt, kept in step). components/parley/invite-scene.tsx runs it on a page.
import { PLAN_SCENE_FIRST } from "./plan-rules";

export const SCENES = ["palace", "haldi", "diwali", "garba", "eid", "party", "birthday"] as const;
export type Scene = (typeof SCENES)[number];
export const sceneOf = (cover: number): Scene | null => SCENES[cover - PLAN_SCENE_FIRST] ?? null;

// The small paintings each scene has in front of its large one (public/invites/<name>.webp).
export const SCENE_ART: Record<Scene, readonly string[]> = {
  palace: ["flower-o", "flower-y", "tassel", "rose"],
  haldi: ["flower-o", "flower-y", "tassel", "marigold"],
  diwali: ["diya"],
  garba: ["mandala"],
  eid: ["lantern1", "lantern2"],
  party: [],
  birthday: ["balloon1", "balloon2", "balloon3"],
};
// How long each takes to open, in seconds: the words come in towards the end of it.
export const SCENE_OPENS: Record<Scene, number> = { palace: 1.5, haldi: 1.5, diwali: 1.3, garba: 1.2, eid: 1.2, party: 1.3, birthday: 1.1 };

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
function petals(g: G, art: CanvasImageSource | undefined, w: number, h: number, u: number, t: number, o: number, many: number, wide: number) {
  const n = Math.round(many * clamp(w / 420, 1, 2.2));
  for (let i = 0; i < n; i++) {
    const near = mix(0.55, 1.25, chance(i, 1));
    const speed = mix(34, 62, chance(i, 2)) * near * u;
    const span = h + 80 * u;
    const y = ((t * speed + chance(i, 3) * span) % span) - 40 * u;
    const x = chance(i, 4) * (w + 60 * u) - 30 * u + Math.sin(t * mix(0.5, 1.1, chance(i, 5)) + i) * 22 * u * near;
    const s = mix(13, 21, chance(i, 6)) * near * u;
    put(g, art, x, y, s * wide, s, t * mix(-0.9, 0.9, chance(i, 7)) + i, Math.cos(t * mix(1.1, 2.3, chance(i, 8)) + i * 2), smooth(o / 1.6 - chance(i, 9) * 0.6) * mix(0.75, 1, near - 0.3));
  }
  const thrown = 54;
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

function palace(g: G, art: Art, w: number, h: number, u: number, t: number, o: number) {
  // Lamps along the terrace, in the painting's own windows.
  for (const [i, [x, y, r]] of ([[0.64, 0.475, 26], [0.73, 0.47, 20], [0.9, 0.51, 40], [0.13, 0.5, 26], [0.5, 0.505, 60]] as const).entries()) {
    const [px, py] = paintPoint(w, h, x, y);
    light(g, px, py, r * u, "255 170 84", 0.34 * flicker(t, i) * smooth(o / 2));
  }
  petals(g, art.rose, w, h, u, t, o, 20, 1.02);
  const size = 21 * u;
  const n = Math.max(7, Math.round(w / (52 * u)));
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    const side = Math.abs(i / n - 0.5) * 2;
    const long = mix(66, 232, side ** 2.2) * u + (i % 2) * 26 * u;
    strand(g, art, x, -size * 0.6 - (1 - spring(o - 0.35 - side * 0.12, 6, 3.4)) * long, long, size, t, i, 1);
  }
}

function haldi(g: G, art: Art, w: number, h: number, u: number, t: number, o: number) {
  petals(g, art.marigold, w, h, u, t, o, 22, 0.9);
  const size = 25 * u;
  const n = Math.max(12, Math.round(w / (23 * u)));
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    const side = Math.abs(i / n - 0.5) * 2;
    const rest = (i % 2 ? 0.55 : 1) * mix(84, 250, side ** 2) * u;
    // The curtain goes up from the middle outwards.
    const k = inOut((o - side * 0.32) / 1.15);
    strand(g, art, x, -size * 0.7, mix(h * 1.12, rest, k), size, t, i, mix(0.75, 1.1, k) + Math.sin(k * Math.PI) * 2.4);
  }
}

function diwali(g: G, art: Art, w: number, h: number, u: number, t: number, o: number) {
  // The town's windows come up with the lamps.
  for (const [i, [x, y, r]] of ([[0.12, 0.42, 60], [0.33, 0.46, 46], [0.52, 0.475, 36], [0.7, 0.49, 28]] as const).entries()) {
    const [px, py] = paintPoint(w, h, x, y);
    light(g, px, py, r * u, "255 158 66", 0.26 * flicker(t * 0.6, i) * smooth((o - 0.3 - i * 0.22) / 1.2));
  }
  // Lamps on the river, small and slow far off, larger near; the one lit to open it goes down to join them.
  const n = Math.round(15 * clamp(w / 420, 1, 2));
  for (let i = 0; i < n; i++) {
    const far = (i + 0.5) / n;
    const depth = far ** 1.5;
    const y = mix(0.535, 0.985, depth);
    const drift = ((chance(i, 1) + t * mix(0.002, 0.007, depth) + 2) % 1.16) - 0.08;
    const [, py] = paintPoint(w, h, 0, y);
    const px = drift * w;
    const s = mix(11, 50, depth) * u;
    const lit = smooth((o - 0.5 - (1 - far) * 1.5 - chance(i, 2) * 0.3) / 0.5);
    lamp(g, art, px, py + Math.sin(t * 1.1 + i * 2) * s * 0.05, s, t, i, lit, lit);
  }
  // The lamp held out before it opens.
  const k = inOut((o - 0.15) / 1.4);
  if (k < 1) {
    const [, end] = paintPoint(w, h, 0, 0.8);
    lamp(g, art, w / 2 + Math.sin(k * 3) * 18 * u, mix(h * 0.355, end, k), mix(116, 40, k) * u, t, 40, 1, 1 - smooth((k - 0.8) / 0.2), false);
  }
  // Paper lanterns let go over the river, the far ones first.
  for (let i = 0; i < 11; i++) {
    const near = mix(0.35, 1, ((i * 7) % 11) / 10);
    const life = mix(26, 38, chance(i, 31));
    const p = ((Math.max(0, o - 1.2 - (1 - near) * 1.4) + chance(i, 32) * life * 0.85) % life) / life;
    const s = 25 * near * u;
    const x = (0.06 + 0.88 * chance(i, 33)) * w + Math.sin(t * 0.35 + i * 2) * 16 * u * near;
    paper(g, x, h * mix(0.6, -0.08, p), s, Math.sin(t * 0.7 + i) * 0.07, smooth((o - 1.2 - (1 - near) * 1.4) / 1.2) * smooth(p / 0.08) * mix(0.62, 1, near), flicker(t * 0.7, i));
  }
  // Sparks going up.
  for (let i = 0; i < 26; i++) {
    const life = mix(5, 9, chance(i, 21));
    const p = ((t + chance(i, 22) * life) % life) / life;
    const x = chance(i, 23) * w + Math.sin(t * 0.8 + i) * 14 * u;
    light(g, x, h * mix(0.86, 0.12, p), mix(2.2, 5, chance(i, 24)) * u, "255 190 104", Math.sin(p * Math.PI) * 0.85 * smooth((o - 1) / 1.5) * flicker(t, i));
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

function garba(g: G, art: Art, w: number, h: number, u: number, t: number, o: number) {
  const beat = 60 / 132;
  const k = spring(o, 4.6, 3.6);
  const big = Math.min(w * 1.22, h * 0.72);
  const small = Math.min(w * 0.86, h * 0.44, 460 * u);
  // Turning slowly, whirled round as it opens, then going round with the music, a small push on every third beat.
  const step = o > 0 ? Math.max(0, 1 - ((o / beat) % 3) * 1.4) : 0;
  const s = mix(big, small, k) * (1 + step * 0.022);
  const x = w / 2;
  const y = mix(h * 0.47, Math.min(h * 0.235, 230 * u), k);
  const turn = t * 0.1 + (o > 0 ? 5.2 * (1 - Math.exp(-1.7 * o)) + o * 0.12 : 0);
  light(g, x, y, s * 0.86, "255 96 60", 0.3 + step * 0.12);
  put(g, art.mandala, x, y, s, s, turn);
  // Its mirrors catching the light.
  for (let i = 0; i < 16; i++) {
    const ring = [0.137, 0.262, 0.378][i % 3];
    const a = turn + (Math.round(chance(i, 1) * 28) / 28) * TAU;
    const p = (t * mix(0.4, 0.8, chance(i, 2)) + chance(i, 3)) % 1;
    glint(g, x + Math.cos(a) * ring * s, y + Math.sin(a) * ring * s, 11 * u, p < 0.3 ? Math.sin((p / 0.3) * Math.PI) : 0);
  }
  // Bits of coloured thread and mirror thrown up as it opens, and a few always in the air.
  const ink = ["255 77 141", "255 176 46", "64 150 255", "255 255 255"];
  for (let i = 0; i < 60; i++) {
    const c = o - chance(i, 11) * 0.2;
    if (c > 0 && c < 3.4) {
      const a = chance(i, 12) * TAU;
      const run = (1 - Math.exp(-2.2 * c)) / 2.2;
      const f = mix(220, 700, chance(i, 13)) * u;
      bit(g, w / 2 + Math.cos(a) * f * run, h * 0.45 + Math.sin(a) * f * run + 60 * u * c * c, mix(4, 8, chance(i, 14)) * u, c * mix(-7, 7, chance(i, 15)) + i, Math.cos(c * 7 + i), ink[i % 4], clamp((3.2 - c) / 1));
    }
  }
  for (let i = 0; i < 18; i++) {
    const life = mix(7, 12, chance(i, 31));
    const p = ((t + chance(i, 32) * life) % life) / life;
    bit(g, chance(i, 33) * w + Math.sin(t * 0.7 + i) * 18 * u, h * mix(-0.04, 1.04, p), mix(3, 6, chance(i, 34)) * u, t * mix(-1.4, 1.4, chance(i, 35)), Math.cos(t * 2 + i), ink[i % 4], 0.75 * smooth((o - 0.8) / 1.5));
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

function eid(g: G, art: Art, w: number, h: number, u: number, t: number, o: number) {
  const [mx, my] = paintPoint(w, h, 0.785, 0.12);
  light(g, mx, my, 120 * u, "244 226 160", 0.3 + 0.05 * Math.sin(t * 0.8));
  for (let i = 0; i < 26; i++) {
    const a = 0.5 + 0.5 * Math.sin(t * mix(0.7, 2, chance(i, 1)) + i * 3);
    glint(g, chance(i, 2) * w, chance(i, 3) * h * 0.4, mix(2.5, 6.5, chance(i, 4) ** 3) * u, a * 0.85);
  }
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
  for (let i = 0; i < 22; i++) {
    const life = mix(8, 13, chance(i, 21));
    const p = ((t + chance(i, 22) * life) % life) / life;
    light(g, chance(i, 23) * w + Math.sin(t * 0.5 + i) * 20 * u, h * mix(0.95, 0.3, p), mix(2, 4.5, chance(i, 24)) * u, "246 224 150", Math.sin(p * Math.PI) * 0.7 * smooth((o - 0.8) / 2));
  }
}

const FIRE = ["255 209 102", "255 111 145", "126 200 255", "255 244 224", "190 140 255", "120 240 190"];
function burst(g: G, x: number, y: number, r: number, k: number, i: number, u: number) {
  if (k < 0 || k > 2.2) return;
  const colour = FIRE[i % FIRE.length];
  const other = FIRE[(i * 5 + 2) % FIRE.length];
  const n = 58;
  light(g, x, y, r * 1.3, colour, 0.5 * Math.exp(-k * 5));
  g.lineCap = "round";
  for (let j = 0; j < n; j++) {
    const ring = j % 3 === 0 ? 0.55 : 1;
    const a = (j / n) * TAU + i;
    const f = r * ring * mix(0.86, 1.08, chance(i * 61 + j, 1));
    const at = (q: number): [number, number] => { const d = f * (1 - Math.exp(-3.1 * q)); return [x + Math.cos(a) * d, y + Math.sin(a) * d + 34 * u * q * q]; };
    const [x1, y1] = at(k);
    const [x0, y0] = at(Math.max(0, k - 0.09 - k * 0.05));
    const fade = clamp(1.25 - k / 1.7) * (k > 0.9 ? 0.55 + 0.45 * Math.sin(k * 40 + j * 9) : 1);
    if (fade <= 0.01) continue;
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = fade * 0.9;
    g.strokeStyle = `rgb(${ring < 1 ? other : colour})`;
    g.lineWidth = mix(2.1, 0.9, clamp(k / 1.8)) * u;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    g.globalCompositeOperation = "source-over";
    if (j % 2 === 0) light(g, x1, y1, 4.4 * u, ring < 1 ? other : colour, fade * 0.8);
  }
  g.globalAlpha = 1;
}
function party(g: G, _art: Art, w: number, h: number, u: number, t: number, o: number) {
  // Windows going on and off across the town.
  for (let i = 0; i < 34; i++) {
    const [x, y] = paintPoint(w, h, chance(i, 1), mix(0.5, 0.645, chance(i, 2)));
    const on = Math.sin(t * mix(0.2, 0.6, chance(i, 3)) + i * 4) > -0.2 ? 1 : 0.15;
    light(g, x, y, mix(4, 9, chance(i, 4)) * u, i % 4 ? "255 190 110" : "255 120 170", 0.42 * on);
  }
  if (o < 0) return;
  // The first goes up from the middle and opens it; three follow, then one every so often for as long as the page is open.
  const shots: [number, number, number, number][] = [[0, 0.5, 0.3, 190], [0.75, 0.2, 0.2, 120], [1.05, 0.8, 0.17, 130], [1.7, 0.46, 0.13, 110], [2.3, 0.74, 0.3, 120]];
  const turn = Math.floor((o - 2.9) / 1.15);
  for (let i = Math.max(0, turn - 3); i <= turn; i++) shots.push([2.9 + i * 1.15 + chance(i, 41) * 0.6, mix(0.12, 0.88, chance(i, 42)), mix(0.08, 0.27, chance(i, 43)), mix(70, 128, chance(i, 44))]);
  for (const [n, [at, fx, fy, r]] of shots.entries()) {
    const rise = 0.55;
    const k = o - at;
    const i = n < 5 ? n : Math.round(at * 7);
    if (k > 0 && k < rise) {
      const p = outCubic(k / rise);
      for (let j = 0; j < 7; j++) { const q = Math.max(0, p - j * 0.03); light(g, fx * w + Math.sin(q * 9 + i) * 4 * u, mix(h * 0.72, fy * h, q), (6 - j * 0.6) * u, "255 214 150", 0.9 - j * 0.12); }
    }
    burst(g, fx * w, fy * h, r * u, k - rise, i, u);
  }
}

function birthday(g: G, art: Art, w: number, h: number, u: number, t: number, o: number) {
  const names = ["balloon1", "balloon2", "balloon3"];
  // A few always going up, slowly, once it is open.
  const n = Math.round(9 * clamp(w / 420, 1, 2));
  for (let i = 0; i < n; i++) {
    const near = mix(0.6, 1.2, i / n);
    const s = 62 * near * u;
    const span = h + s * 4;
    const y = h + s * 1.6 - ((Math.max(0, o - 0.5) * mix(26, 44, chance(i, 1)) * near * u + chance(i, 2) * span * 0.9) % span);
    const x = chance(i * 3, 3) * w + Math.sin(t * mix(0.5, 0.9, chance(i, 4)) + i * 2) * 14 * u;
    put(g, art[names[i % 3]], x, y, s, s * 1.53, Math.sin(t * 0.9 + i) * 0.07, 1, smooth((o - 0.7) / 1.2) * 0.96);
  }
  // The bunch it is hidden behind, let go as it opens.
  if (o < 2.4) {
    const cols = Math.max(4, Math.round(w / (86 * u)));
    const rows = Math.ceil(h / (104 * u)) + 1;
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x0 = ((c + 0.5 + (r % 2) * 0.5 - 0.25) / cols) * w + (chance(i, 6) - 0.5) * 22 * u;
      const y0 = (r / (rows - 1)) * h * 1.06 - 0.02 * h + (chance(i, 7) - 0.5) * 22 * u;
      const k = Math.max(0, o - (r / rows) * 0.34 - chance(i, 8) * 0.14);
      const up = 260 * u * k + 1500 * u * k * k;
      const s = mix(118, 142, chance(i, 9)) * u;
      const away = (x0 / w - 0.5) * 240 * u * k;
      if (y0 - up > -s * 1.2) put(g, art[names[(i * 2 + r) % 3]], x0 + away + Math.sin(t * 1.1 + i) * 4 * u, y0 - up + Math.sin(t * 0.9 + i * 1.3) * 5 * u, s, s * 1.53, Math.sin(t * 0.8 + i) * 0.05 + (chance(i, 10) - 0.5) * 0.3);
    }
  }
  // Paper, falling after them.
  const ink = ["233 45 92", "255 247 224", "32 92 224", "255 196 61"];
  for (let i = 0; i < 90; i++) {
    const k = o - 0.45 - chance(i, 21) * 0.9;
    if (k <= 0 || k > 5) continue;
    const y = -20 * u + (70 + 190 * chance(i, 22)) * u * k + 26 * u * k * k;
    bit(g, chance(i, 23) * w + Math.sin(k * 2.4 + i) * 20 * u, y, mix(5, 9, chance(i, 24)) * u, k * mix(-4, 4, chance(i, 25)) + i, Math.cos(k * mix(4, 8, chance(i, 26)) + i), ink[i % 4], clamp((4.8 - k) / 1));
  }
}

const DRAW: Record<Scene, (g: G, art: Art, w: number, h: number, u: number, t: number, o: number) => void> = { palace, haldi, diwali, garba, eid, party, birthday };

// The scene at a moment: `t` seconds of it running, `o` seconds since it was opened (below 0 while it is sealed).
export function drawScene(g: G, scene: Scene, art: Art, w: number, h: number, t: number, o: number) {
  DRAW[scene](g, art, w, h, clamp(Math.min(w, h * 0.62) / 393, 0.2, 1.35), t, o);
}

// The large painting behind it: how dark it is held (0 as painted, 1 black) and how near it has come.
export function sceneBack(scene: Scene, t: number, o: number): { dark: number; near: number } {
  const sealed = { palace: 0, haldi: 0, diwali: 0.72, garba: 0.1, eid: 0.5, party: 0.42, birthday: 0 }[scene];
  const k = smooth((o - 0.1) / 1.8);
  return { dark: sealed * (1 - k), near: 1.14 - 0.07 * outCubic(o / 2.6) + 0.012 * Math.sin(t * 0.16) };
}
export { inOut, outCubic, smooth };
