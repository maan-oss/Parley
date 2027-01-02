// Parley's stickers, drawn live. Each is one sharp picture (public/stickers/live/<id>.webp, 1024 px) and a few numbers saying how it
// moves (public/stickers/live/rigs.json, from design/stickers/rig/specs.py). There are no frames: the picture is laid on a fine mesh,
// the mesh is moved to wherever it should be at this very moment, and what flies round it (tears, hearts, confetti) is drawn as
// shapes. So it is as smooth as the screen it is on, 120 pictures a second on one that shows that many, and sharp at any size.
// Everything is a function of the loop's phase p (0 to 1), at rest at 0. The Android app's StickerRig.kt is this file again: keep
// the two in step. Plain maths and a 2D canvas here; the mesh itself is painted by sticker-live.ts.

export const SIDE = 1024;
export const LOOP_MS = 1500;
/** The mesh: this many squares along each side. */
export const GRID = 32;
const TAU = Math.PI * 2;
const INK = "#2b1a2b";
const FXS = 1.75;

type P2 = [number, number];
type P4 = [number, number, number, number];
// A spec's own numbers, by name: each motion and effect reads the ones it knows.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Args = Record<string, any>;
type Part = [string, Args];
export interface Rig {
  foot: P2;
  body: Part[];
  parts: Part[];
  fx: Part[];
  back: Part[];
  glint?: { box: P4; at?: number; cycles?: number }[];
  /** The dark of a pair of sunglasses, as outlines: the shine runs across only that. */
  lens?: number[][];
}

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const mod1 = (x: number) => ((x % 1) + 1) % 1;
const step = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3;
const easeInOut = (t0: number) => {
  const t = clamp(t0);
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
};
const outBack = (t0: number) => {
  const t = clamp(t0) - 1;
  return 1 + 2.7 * t ** 3 + 1.7 * t ** 2;
};
const hold = (t: number, a: number, b: number, c: number, d: number) => (t <= a || t >= d ? 0 : t < b ? easeInOut((t - a) / (b - a)) : t <= c ? 1 : 1 - easeInOut((t - c) / (d - c)));
const bump = (p: number, at: number, width: number) => {
  const d = mod1(p - at + 0.5) - 0.5;
  return Math.exp(-((d / (width / 2.5)) ** 2));
};
const osc = (p: number, cycles = 1, phase = 0) => Math.sin(TAU * (p * cycles + phase));
const wob = (p: number, cycles = 1, phase = 0) => 0.5 - 0.5 * Math.cos(TAU * (p * cycles + phase));
const half = (q: number, sharp = 1) => Math.sin(Math.PI * q) ** sharp;
const swell = (q: number) => bump(q, 0.16, 0.16) + 0.65 * bump(q, 0.38, 0.16);

// ----- where each part of the picture goes -----

type Weight = (x: number, y: number) => number;
const ellipse = ([cx, cy, rx, ry]: P4, feather: number, rot = 0): Weight => {
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const k = feather / Math.max(rx, ry);
  return (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    return clamp((1 + k - Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry)) / (2 * k)) ** 1.5;
  };
};
const farFrom = (px: number, py: number, r0: number, r1: number): Weight => (x, y) => clamp((Math.hypot(x - px, y - py) - r0) / (r1 - r0));
const both = (a: Weight, b: Weight): Weight => (x, y) => a(x, y) * b(x, y);

// One local move: which points it takes hold of (w), and how far at p: a turn about (x, y), or a swelling from it.
interface Warp {
  w: Weight;
  x: number;
  y: number;
  turn?: (p: number) => number;
  grow?: (p: number) => P2;
}
const rad = (deg: number) => (deg * Math.PI) / 180;

function warpsOf(rig: Rig): Warp[] {
  const out: Warp[] = [];
  for (const [kind, a] of rig.parts) {
    const amt = (cycles: number) => (p: number) => (a.beats ? half(mod1(p * a.beats), a.sharp ?? 1) : osc(p, a.cycles ?? cycles, a.phase ?? 0));
    if (kind === "limb" || kind === "prop") {
      const [x, y] = a.pivot as P2;
      const at = amt(2);
      out.push({ w: both(ellipse(a.region, a.feather ?? 46, a.rot ?? 0), farFrom(x, y, a.r0 ?? 26, a.r1 ?? 120)), x, y, turn: (p) => rad((a.deg ?? 12) * at(p)) });
    } else if (kind === "head") {
      const [x, y] = a.neck as P2;
      const f = a.feather ?? 90;
      const at = amt(1);
      out.push({ w: (_, v) => 1 - step(-0.5, 0.5, (v - y) / (f * 1.5)), x, y, turn: (p) => rad((a.deg ?? 4) * at(p)) });
    } else if (kind === "mouth") {
      const [x, y, rx, ry] = a.at as P4;
      out.push({ w: ellipse([x, y, rx * 1.15, ry * 1.2], 44), x, y, grow: (p) => [1 + (a.wide ?? 0.04) * wob(p, a.cycles ?? 4), 1 + (a.amount ?? 0.15) * wob(p, a.cycles ?? 4)] });
    } else if (kind === "pop") {
      const [x, y] = a.at as P4;
      const k = (p: number) => 1 + (a.amount ?? 0.14) * (a.beats ? swell(mod1(p * a.beats)) : wob(p, a.cycles ?? 2));
      out.push({ w: ellipse(a.at, a.feather ?? 30), x, y, grow: (p) => [k(p), k(p)] });
    } else if (kind === "stretch") {
      const [x, y] = (a.anchor ?? a.at) as P2;
      out.push({ w: ellipse(a.at, a.feather ?? 30), x, y, grow: (p) => [1 + (a.amount ?? 0.3) * half(mod1(p * (a.beats ?? 2)), 2), 1] });
    } else if (kind === "squeeze") {
      for (const arm of a.arms as { pivot: P2; region: P4; deg: number }[])
        out.push({ w: both(ellipse(arm.region, a.feather ?? 50), farFrom(arm.pivot[0], arm.pivot[1], 24, 110)), x: arm.pivot[0], y: arm.pivot[1], turn: (p) => rad(arm.deg * half(mod1(p * (a.beats ?? 2)), 2)) });
    }
  }
  return out;
}

interface Pose {
  dx: number;
  dy: number;
  rot: number;
  sx: number;
  sy: number;
}
function poseAt(rig: Rig, p: number): Pose {
  const o: Pose = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
  for (const [kind, a] of rig.body) {
    if (kind === "bounce") {
      const q = mod1(p * (a.beats ?? 2));
      const up = half(q, 1.6);
      const sq = (bump(q, 0.08, 0.13) + bump(q, 0.93, 0.13)) * (a.squash ?? 0.06);
      const st = up * (a.stretch ?? 0.03);
      o.dy -= (a.amp ?? 24) * up;
      o.sy *= 1 - sq + st;
      o.sx *= 1 + sq * 0.9 - st * 0.5;
    } else if (kind === "sway") o.rot += (a.deg ?? 3) * osc(p, a.cycles ?? 1, a.phase ?? 0);
    else if (kind === "slide") o.dx += (a.px ?? 10) * osc(p, a.cycles ?? 1, a.phase ?? 0);
    else if (kind === "breathe") {
      const s = wob(p, a.cycles ?? 1) * (a.amount ?? 0.03);
      o.sy *= 1 + s;
      o.sx *= 1 - 0.45 * s;
    } else if (kind === "float") o.dy -= (a.amp ?? 16) * osc(p, a.cycles ?? 1);
    else if (kind === "shake") {
      const k = a.env ? hold(p, a.env[0], a.env[1], a.env[2], a.env[3]) : 1;
      o.dx += (a.px ?? 6) * osc(p, a.freq ?? 8) * k;
      o.rot += (a.deg ?? 0) * osc(p, a.freq ?? 8) * k;
    } else if (kind === "pulse") {
      const k = 1 + (a.amount ?? 0.05) * swell(mod1(p * (a.beats ?? 2)));
      o.sx *= k;
      o.sy *= k;
    } else if (kind === "jolt") {
      const s = bump(p, a.at ?? 0.12, a.width ?? 0.2);
      o.dy -= (a.amp ?? 30) * s;
      o.sy *= 1 + 0.05 * s;
      o.sx *= 1 - 0.03 * s;
    } else if (kind === "bow") {
      const s = hold(p, a.a ?? 0.1, a.b ?? 0.35, a.c ?? 0.6, a.d ?? 0.85);
      o.rot += (a.deg ?? 8) * s;
      o.dy += (a.drop ?? 6) * s;
    } else if (kind === "lean") o.rot += (a.deg ?? 4) * wob(p, a.cycles ?? 1);
  }
  return o;
}

// ----- shapes, each drawn once at a size of 1 and kept -----

type Shape = Path2D;
const made = new Map<string, Shape>();
function shape(name: string, draw: (c: Path2D) => void): Shape {
  let s = made.get(name);
  if (!s) {
    s = new Path2D();
    draw(s);
    made.set(name, s);
  }
  return s;
}
const HEART = () =>
  shape("heart", (c) => {
    c.moveTo(0, 0.95);
    c.bezierCurveTo(-0.15, 0.8, -1.05, 0.25, -1.05, -0.3);
    c.bezierCurveTo(-1.05, -0.78, -0.62, -1.02, -0.32, -1);
    c.bezierCurveTo(-0.12, -0.98, 0, -0.8, 0, -0.62);
    c.bezierCurveTo(0, -0.8, 0.12, -0.98, 0.32, -1);
    c.bezierCurveTo(0.62, -1.02, 1.05, -0.78, 1.05, -0.3);
    c.bezierCurveTo(1.05, 0.25, 0.15, 0.8, 0, 0.95);
    c.closePath();
  });
const DROP = () =>
  shape("drop", (c) => {
    c.moveTo(0, -1.55);
    c.bezierCurveTo(0.45, -0.85, 1, -0.25, 1, 0.25);
    c.arc(0, 0.25, 1, 0, Math.PI);
    c.bezierCurveTo(-1, -0.25, -0.45, -0.85, 0, -1.55);
    c.closePath();
  });
const STAR = () =>
  shape("star", (c) => {
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.5 : 1;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      c.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    c.closePath();
  });
const SPARK = () =>
  shape("spark", (c) => {
    const k = 0.22;
    c.moveTo(0, -1);
    c.bezierCurveTo(k, -k, k, -k, 1, 0);
    c.bezierCurveTo(k, k, k, k, 0, 1);
    c.bezierCurveTo(-k, k, -k, k, -1, 0);
    c.bezierCurveTo(-k, -k, -k, -k, 0, -1);
    c.closePath();
  });
const CIRCLE = () => shape("circle", (c) => c.arc(0, 0, 1, 0, TAU));
const ZED = () =>
  shape("zed", (c) => {
    for (const [x, y] of [[-0.55, -0.6], [0.6, -0.6], [0.6, -0.38], [-0.18, 0.38], [0.62, 0.38], [0.62, 0.6], [-0.62, 0.6], [-0.62, 0.38], [0.16, -0.38], [-0.55, -0.38]]) c.lineTo(x, y);
    c.closePath();
  });
const NOTE = (two: boolean) =>
  shape(two ? "notes" : "note", (c) => {
    c.ellipse(-0.35, 0.55, 0.42, 0.3, -0.4, 0, TAU);
    c.closePath();
    c.rect(-0.02, -0.75, 0.14, 1.32);
    if (two) {
      c.moveTo(1.24, 0.19);
      c.ellipse(0.85, 0.35, 0.42, 0.3, -0.4, 0, TAU);
      c.closePath();
      c.rect(1.06, -0.95, 0.14, 1.32);
      c.moveTo(-0.02, -0.75);
      c.lineTo(1.2, -0.95);
      c.lineTo(1.2, -0.7);
      c.lineTo(-0.02, -0.5);
    } else {
      c.moveTo(0.1, -0.75);
      c.bezierCurveTo(0.5, -0.5, 0.75, -0.3, 0.55, 0.15);
      c.bezierCurveTo(0.55, -0.2, 0.35, -0.35, 0.1, -0.4);
    }
    c.closePath();
  });
const VEIN = () =>
  shape("vein", (c) => {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const co = Math.cos(a);
      const si = Math.sin(a);
      const t = (x: number, y: number): P2 => [x * co - y * si, x * si + y * co];
      c.moveTo(...t(0.18, -0.95));
      c.bezierCurveTo(...t(0.18, -0.4), ...t(0.4, -0.18), ...t(0.95, -0.18));
      c.lineTo(...t(0.95, 0.12));
      c.bezierCurveTo(...t(0.3, 0.12), ...t(-0.12, -0.3), ...t(-0.12, -0.95));
      c.closePath();
    }
  });
const MOON = () =>
  shape("moon", (c) => {
    c.arc(0, 0, 1, 0.3815, 4.88);
    c.arc(0.5, -0.28, 0.78, 4.272, 0.99, true);
    c.closePath();
  });
const CORN = () =>
  shape("corn", (c) => {
    for (const q of [0, 2.1, 4.2]) {
      const x = 0.6 * Math.cos(q);
      const y = 0.6 * Math.sin(q);
      c.moveTo(x + 0.72, y);
      c.arc(x, y, 0.72, 0, TAU);
    }
  });
const bar = (w: number, h: number) =>
  shape(`bar${w}`, (c) => c.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.35));

type Ctx = CanvasRenderingContext2D;
type Rgb = [number, number, number];
const css = (c: Rgb, a = 1) => `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
const glows = new Map<string, CanvasGradient>();
function glow(c: Ctx, inner: Rgb, outer: Rgb): CanvasGradient {
  const key = `${inner}|${outer}`;
  let g = glows.get(key);
  if (!g) {
    g = c.createRadialGradient(-0.3, -0.35, 0.1, -0.3, -0.35, 1.5);
    g.addColorStop(0, css(inner));
    g.addColorStop(1, css(outer));
    glows.set(key, g);
  }
  return g;
}

// A shape in the stickers' own style: its white edge, its colour, its dark line, and a shine. It comes and goes by growing and
// shrinking (`show`), never by fading: nothing is ever half there.
function put(c: Ctx, s: Shape, x: number, y: number, r0: number, o: { fill: Rgb; light?: Rgb; line: number; border: number; rot?: number; show?: number; shine?: P2; flat?: number }) {
  const show = o.show ?? 1;
  if (show < 0.02 || r0 <= 0) return;
  const k = Math.sqrt(show);
  const r = r0 * k;
  c.save();
  c.translate(x, y);
  if (o.rot) c.rotate(o.rot);
  c.scale(r, r * (o.flat ?? 1));
  c.lineJoin = "round";
  c.lineWidth = ((o.line + 2 * o.border) * k) / r;
  c.strokeStyle = "#fff";
  c.stroke(s);
  c.fillStyle = o.light ? glow(c, o.light, o.fill) : css(o.fill);
  c.fill(s);
  c.lineWidth = (o.line * k) / r;
  c.strokeStyle = INK;
  c.stroke(s);
  if (o.shine) {
    c.fillStyle = "rgba(255,255,255,0.9)";
    c.beginPath();
    c.ellipse(o.shine[0], o.shine[1], 0.28, 0.16, -0.6, 0, TAU);
    c.fill();
  }
  c.restore();
}
const heart = (c: Ctx, x: number, y: number, r0: number, rot = 0, show = 1, col: Rgb = [1, 0.27, 0.42]) => {
  const r = r0 * FXS;
  put(c, HEART(), x, y, r, { fill: col, light: [Math.min(1, col[0] + 0.25), col[1] + 0.25, col[2] + 0.25], line: Math.max(4, r * 0.11), border: Math.max(6, r * 0.2), rot, show, shine: [-0.45, -0.45] });
};
const tear = (c: Ctx, x: number, y: number, r0: number, rot = 0, show = 1) => {
  const r = r0 * FXS * 0.85;
  put(c, DROP(), x, y, r, { fill: [0.32, 0.68, 0.96], light: [0.78, 0.95, 1], line: Math.max(3.5, r * 0.16), border: Math.max(5, r * 0.3), rot, show, shine: [-0.35, -0.2] });
};
const sparkle = (c: Ctx, x: number, y: number, r0: number, rot = 0, show = 1, col: Rgb = [1, 0.82, 0.2]) => {
  const r = r0 * FXS;
  put(c, SPARK(), x, y, r, { fill: col, line: Math.max(3, r * 0.1), border: Math.max(5, r * 0.2), rot, show });
};
const paper = (c: Ctx, x: number, y: number, w: number, h: number, rot: number, col: Rgb, show = 1) => put(c, bar(1, 0.5), x, y, w * FXS, { fill: col, line: 4.5, border: 6.5, rot, show, flat: (h / w) * 2 });
const dot = (c: Ctx, x: number, y: number, r: number, col: Rgb, show = 1, line = 4, border = 6, light?: Rgb) => put(c, CIRCLE(), x, y, r, { fill: col, light, line, border, show });

// Lines that flash: a white edge, then the colour. They come and go by their thickness.
function strokes(c: Ctx, segs: [number, number, number, number][], col: Rgb, width: number, border: number, show = 1) {
  if (show < 0.03) return;
  c.save();
  c.lineCap = "round";
  for (const pass of [0, 1]) {
    c.strokeStyle = pass ? css(col) : "#fff";
    c.lineWidth = (pass ? width * 1.45 : width * 1.45 + 2.4 * border) * Math.sqrt(show);
    c.beginPath();
    for (const [x0, y0, x1, y1] of segs) {
      c.moveTo(x0, y0);
      c.lineTo(x1, y1);
    }
    c.stroke();
  }
  c.restore();
}

// ----- one sticker -----

export class StickerRig {
  private warps: Warp[];
  private weights: Float32Array[];
  private pose: Pose = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
  private p = 0;
  private springs = new Map<string, P2>();
  /** Where each corner of the mesh is now, x then y, from 0 to SIDE. */
  readonly mesh = new Float32Array((GRID + 1) * (GRID + 1) * 2);

  constructor(readonly rig: Rig) {
    this.warps = warpsOf(rig);
    const n = GRID + 1;
    this.weights = this.warps.map(({ w }) => {
      const a = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) a[j * n + i] = w((i * SIDE) / GRID, (j * SIDE) / GRID);
      return a;
    });
  }

  /** Moves it to a moment of its loop. */
  at(p: number): void {
    this.p = p;
    this.pose = poseAt(this.rig, p);
    const n = GRID + 1;
    const m = this.mesh;
    for (let j = 0, k = 0; j < n; j++)
      for (let i = 0; i < n; i++, k += 2) {
        m[k] = (i * SIDE) / GRID;
        m[k + 1] = (j * SIDE) / GRID;
      }
    this.warps.forEach((wp, a) => {
      const w = this.weights[a];
      const turn = wp.turn?.(p) ?? 0;
      const [gx, gy] = wp.grow?.(p) ?? [1, 1];
      for (let v = 0, k = 0; v < w.length; v++, k += 2) {
        const u = w[v];
        if (u === 0) continue;
        const dx = m[k] - wp.x;
        const dy = m[k + 1] - wp.y;
        if (wp.turn) {
          const c = Math.cos(turn * u);
          const s = Math.sin(turn * u);
          m[k] = wp.x + dx * c - dy * s;
          m[k + 1] = wp.y + dx * s + dy * c;
        } else {
          m[k] = wp.x + dx * (1 + (gx - 1) * u);
          m[k + 1] = wp.y + dy * (1 + (gy - 1) * u);
        }
      }
    });
    const o = this.pose;
    const [fx, fy] = this.rig.foot;
    const c = Math.cos(rad(o.rot));
    const s = Math.sin(rad(o.rot));
    for (let k = 0; k < m.length; k += 2) {
      const x = (m[k] - fx) * o.sx;
      const y = (m[k + 1] - fy) * o.sy;
      m[k] = x * c - y * s + fx + o.dx;
      m[k + 1] = x * s + y * c + fy + o.dy;
    }
  }

  /** Where a point of the picture is now. */
  private on(x: number, y: number, p = this.p, o = this.pose): P2 {
    const x0 = x;
    const y0 = y;
    for (const wp of this.warps) {
      const u = wp.w(x0, y0);
      if (u === 0) continue;
      const dx = x - wp.x;
      const dy = y - wp.y;
      if (wp.turn) {
        const a = wp.turn(p) * u;
        x = wp.x + dx * Math.cos(a) - dy * Math.sin(a);
        y = wp.y + dx * Math.sin(a) + dy * Math.cos(a);
      } else if (wp.grow) {
        const [gx, gy] = wp.grow(p);
        x = wp.x + dx * (1 + (gx - 1) * u);
        y = wp.y + dy * (1 + (gy - 1) * u);
      }
    }
    const [fx, fy] = this.rig.foot;
    const c = Math.cos(rad(o.rot));
    const s = Math.sin(rad(o.rot));
    const X = (x - fx) * o.sx;
    const Y = (y - fy) * o.sy;
    return [X * c - Y * s + fx + o.dx, X * s + Y * c + fy + o.dy];
  }

  /** What is behind the picture, and what is in front. The canvas is scaled so that it is SIDE across. */
  back(c: Ctx): void {
    for (const [kind, a] of this.rig.back) this.effect(c, kind, a, true);
    for (const [kind, a] of this.rig.fx) if (kind === "orbit") this.effect(c, kind, a, true);
  }
  front(c: Ctx): void {
    this.glint(c);
    for (const [kind, a] of this.rig.fx) this.effect(c, kind, a, false);
  }

  private glint(c: Ctx): void {
    const { glint, lens } = this.rig;
    if (!glint || !lens?.length) return;
    for (const g of glint) {
      const t = mod1(this.p * (g.cycles ?? 1) - (g.at ?? 0.3)) / 0.4;
      if (t >= 1) continue;
      const [x0, y0, x1, y1] = g.box;
      const x = x0 - 120 + (x1 - x0 + 260) * easeInOut(t);
      c.save();
      c.beginPath();
      for (const l of lens) {
        for (let i = 0; i < l.length; i += 2) {
          const q = this.on(l[i], l[i + 1]);
          if (i) c.lineTo(q[0], q[1]);
          else c.moveTo(q[0], q[1]);
        }
        c.closePath();
      }
      c.clip();
      for (const [off, w, al] of [[0, 34, 0.85], [52, 13, 0.6]]) {
        c.fillStyle = `rgba(255,255,255,${al})`;
        c.beginPath();
        c.moveTo(x + off + 60, y0 - 40);
        c.lineTo(x + off + 60 + w, y0 - 40);
        c.lineTo(x + off - 60 + w, y1 + 60);
        c.lineTo(x + off - 60, y1 + 60);
        c.fill();
      }
      c.restore();
    }
  }

  // Something that lives `life` of a loop from its birth, however that falls over the loop's join.
  private live(birth: number, life: number, draw: (age: number) => void): void {
    const age = mod1(this.p - birth) / life;
    if (age <= 1) draw(age);
  }

  private effect(c: Ctx, kind: string, a: Args, behind: boolean): void {
    const p = this.p;
    const on = (q: P2) => this.on(q[0], q[1]);
    switch (kind) {
      case "tears_spray": {
        const life = 0.42;
        (a.c as [number, number, number, number][]).forEach(([b, side, sp, sz], i) =>
          this.live(b, life, (age) => {
            const t = age * life;
            const dir = side ? 1 : -1;
            const key = `t${i}`;
            let from = this.springs.get(key);
            if (!from) {
              const q = mod1(b);
              const e = a.eyes[side] as P2;
              from = this.on(e[0], e[1], q, poseAt(this.rig, q));
              this.springs.set(key, from);
            }
            const vx = dir * 520 * sp;
            const vy = -400 * sp;
            tear(c, from[0] + vx * t, from[1] + vy * t + 1350 * t * t, ((a.size ?? 22) - 5 * age) * sz, Math.atan2(-vx, vy + 2700 * t) * (age > 0.25 ? 1 : age * 4), Math.min(1, age * 9) * (1 - step(0.72, 1, age)));
          }),
        );
        break;
      }
      case "tears_well":
        (a.eyes as P2[]).forEach((e, i) => {
          const [x, y] = on(e);
          tear(c, x + (a.dx?.[i] ?? (i ? 6 : -6)), y + 8, (a.size ?? 15) * (1 + 0.25 * wob(p, a.cycles ?? 4)));
        });
        break;
      case "tear_streams":
        (a.eyes as P2[]).forEach((e, i) => {
          const d = i ? 1 : -1;
          const [ex, ey] = on(e);
          const L = a.length ?? 210;
          const at = (t: number): P2 => [ex + d * (10 + 60 * t + 40 * t * t), ey + 10 + L * t];
          c.save();
          c.lineCap = "round";
          c.lineJoin = "round";
          c.beginPath();
          for (let k = 0; k <= 12; k++) c.lineTo(...at(k / 12));
          for (const [w, col] of [[58, "#fff"], [44, INK], [34, css([0.55, 0.84, 1])]] as const) {
            c.lineWidth = w;
            c.strokeStyle = col;
            c.stroke();
          }
          // The light running down it.
          c.strokeStyle = "rgba(255,255,255,0.9)";
          c.lineWidth = 9;
          for (let k = 0; k < 3; k++) {
            const t = mod1(p * 3 + k / 3 + i * 0.17);
            const [x0, y0] = at(Math.max(0.02, t - 0.07));
            const [x1, y1] = at(Math.min(0.98, t + 0.03));
            c.beginPath();
            c.moveTo(x0 - d * 6, y0);
            c.lineTo(x1 - d * 6, y1);
            c.stroke();
          }
          c.restore();
          const end = at(1);
          const rate = Math.round((a.rate ?? 8) * 0.75);
          for (let k = 0; k < rate; k++)
            this.live(k / rate + i * 0.06, 0.34, (age) => {
              const t = age * 0.3;
              tear(c, end[0] + d * 160 * t, end[1] + 600 * t + 1500 * t * t, 18 - 3 * age, 0.15 * -d, 1 - step(0.55, 1, age));
            });
          tear(c, ex + d * 4, ey + 4, 18 + 2.5 * wob(p, 6));
        });
        break;
      case "lines": {
        const k = a.beats ? half(mod1(p * a.beats), 2) : 0.6 + 0.4 * wob(p, a.cycles ?? 2);
        const [cx, cy] = on([a.head[0], a.head[1]]);
        const r = a.head[2];
        const segs: P4[] = [];
        for (const side of [-1, 1])
          for (const deg of [38, 58, 78]) {
            const ux = Math.sin(rad(deg)) * side;
            const uy = -Math.cos(rad(deg));
            segs.push([cx + ux * (r + 22 + 6 * k), cy + uy * (r + 22 + 6 * k), cx + ux * (r + 48 + 30 * k), cy + uy * (r + 48 + 30 * k)]);
          }
        strokes(c, segs, a.colour ?? [1, 0.74, 0.16], 10, 7, step(0.05, 0.45, k));
        break;
      }
      case "hearts_rise": {
        const [, y0, , y1] = a.box as P4;
        for (const [b, x, sz, rot, col] of a.c)
          this.live(b, a.life ?? 0.8, (age) =>
            heart(c, x + 14 * Math.sin(age * TAU * 1.2 + x), y1 - (y1 - y0) * easeOut(age) ** 0.9, (a.size ?? 34) * sz * outBack(age / 0.25), rot * (1 - age) + 0.15 * Math.sin(age * TAU), 1 - step(0.72, 1, age), col),
          );
        break;
      }
      case "heart_pop": {
        const [ox, oy] = on(a.at);
        for (const [b, dir, sz] of a.c)
          this.live(b, a.life ?? 0.45, (age) => {
            const g = -Math.PI / 2 + dir * (a.spread ?? 1);
            const d = (a.dist ?? 170) * easeOut(age);
            heart(c, ox + Math.cos(g) * d, oy + Math.sin(g) * d - 40 * age, (a.size ?? 30) * sz * outBack(age / 0.3), dir * 0.3, 1 - step(0.65, 1, age));
          });
        break;
      }
      case "kiss": {
        const [ox, oy] = on(a.at);
        const d = a.dir ?? 1;
        this.live(a.at_phase ?? 0.2, a.life ?? 0.6, (age) => {
          for (const k of [2, 1]) {
            const t = age - 0.12 * k;
            if (t > 0) heart(c, ox + d * 300 * easeOut(t), oy - 120 * easeOut(t), 10, 0, 1 - step(0.4, 0.9, age));
          }
          heart(c, ox + d * 300 * easeOut(age), oy - 120 * easeOut(age) + 40 * Math.sin(age * TAU), 44 * outBack(age / 0.4), d * 0.2 * Math.sin(age * 6), 1 - step(0.75, 1, age));
        });
        break;
      }
      case "sparkles":
        (a.points as [number, number, number][]).forEach(([x, y, r], k) => {
          const s = wob(p, a.cycles ?? 2, a.phases?.[k] ?? k / a.points.length);
          sparkle(c, x, y, r * (0.35 + 0.65 * s), 0.4 * s, step(0, 0.25, s), a.colour);
        });
        break;
      case "zees": {
        const [ox, oy] = on(a.at);
        const n = a.n ?? 3;
        for (let k = 0; k < n; k++)
          this.live(k / n, 0.95, (age) => {
            const s = ((a.size ?? 30) + 34 * age) * FXS;
            put(c, ZED(), ox + (a.dx ?? 160) * age + 18 * Math.sin(age * TAU), oy - (a.rise ?? 260) * age, s, { fill: [0.38, 0.47, 0.95], line: Math.max(3.5, s * 0.08), border: Math.max(6, s * 0.14), rot: -0.15 + 0.1 * Math.sin(age * TAU), show: Math.min(1, age / 0.15) * (1 - step(0.7, 1, age)) });
          });
        break;
      }
      case "bubble": {
        const r = (a.r ?? 30) * FXS * (0.45 + 0.75 * wob(p, a.cycles ?? 1));
        const [x0, y0] = on(a.at);
        const x = x0 + Math.cos(0.6) * r * 0.75;
        const y = y0 + Math.sin(0.6) * r * 0.75;
        c.save();
        c.beginPath();
        c.arc(x, y, r + 2, 0, TAU);
        c.lineWidth = 12;
        c.strokeStyle = "#fff";
        c.stroke();
        c.fillStyle = css([0.72, 0.9, 1], 0.6);
        c.fill();
        c.lineWidth = 4.5;
        c.strokeStyle = INK;
        c.stroke();
        c.fillStyle = "rgba(255,255,255,0.9)";
        c.beginPath();
        c.arc(x - r * 0.3, y - r * 0.35, r * 0.22, 0, TAU);
        c.fill();
        c.restore();
        break;
      }
      case "confetti": {
        const [, y0, , y1] = a.box as P4;
        for (const [b, x, col, r0, spin, round] of a.c)
          this.live(b, a.life ?? 0.9, (age) => {
            const y = y0 + (y1 - y0) * age;
            const X = x + 26 * Math.sin(age * TAU * 1.5 + r0);
            const rot = r0 + spin * age * 9;
            const show = Math.min(1, age * 12) * (1 - step(0.85, 1, age));
            if (round) dot(c, X, y, 9 * FXS, col, show, 4.5, 6.5);
            else paper(c, X, y, 26, 12 * Math.abs(Math.cos(rot * 1.3)) + 5, rot, col, show);
          });
        break;
      }
      case "burst": {
        const [ox, oy] = on(a.at);
        for (const [b, dir, sp, col, r0] of a.c)
          this.live(b, 0.5, (age) => {
            const g = (a.angle ?? -0.6) + dir * (a.spread ?? 0.9);
            const t = age * 0.5;
            paper(c, ox + Math.cos(g) * 700 * sp * t, oy + Math.sin(g) * 700 * sp * t + 1300 * t * t, 22, 10 + 6 * Math.abs(Math.sin(r0 + age * 12)), r0 + age * 10, col, Math.min(1, age * 8) * (1 - step(0.7, 1, age)));
          });
        break;
      }
      case "steam":
        (a.points as P2[]).forEach((q, k) => {
          const [X, Y] = on(q);
          const h = a.height ?? 150;
          const ph = p * (a.speed ?? 1) + k * 0.37;
          c.save();
          c.lineCap = "round";
          // A wisp that thins to nothing at its top, a short piece at a time.
          const at = (t: number): P2 => [X + 22 * Math.sin(TAU * (t * 1.3 - ph) + k) * (0.4 + t), Y - h * t];
          for (const [extra, col] of [[8, "rgb(199,204,219)"], [0, "#fff"]] as const) {
            c.strokeStyle = col;
            for (let i = 0; i < 18; i++) {
              const t = i / 18;
              const w = 15 * Math.sin(Math.PI * Math.min(1, 0.22 + t * 0.78)) ** 0.8;
              if (w < 1.5) continue;
              c.lineWidth = w + extra * (w / 15);
              c.beginPath();
              c.moveTo(...at(t));
              c.lineTo(...at((i + 1) / 18));
              c.stroke();
            }
          }
          c.restore();
        });
        break;
      case "flames":
        (a.points as P2[]).forEach((q, k) => {
          const [X, Y] = on(q);
          const f = 1 + 0.16 * osc(p, 5, k * 0.3) + 0.07 * osc(p, 8, k * 0.2);
          const r = (a.size ?? 16) * 0.95;
          put(c, DROP(), X, Y - r * f, r, { fill: [1, 0.5, 0.1], light: [1, 0.95, 0.55], line: 3.5, border: 6, rot: 0.16 * osc(p, 3, k * 0.5), flat: f });
        });
        break;
      case "rings": {
        const [x, y] = on(a.at);
        c.save();
        c.lineCap = "round";
        for (const side of [0, Math.PI])
          for (let k = 0; k < 3; k++) {
            const ph = mod1(p * (a.speed ?? 3) + k / 3);
            const s = Math.sqrt((1 - ph) * step(0, 0.15, ph));
            if (s < 0.05) continue;
            for (const [w, col] of [[22, "#fff"], [9, css(a.colour ?? [0.25, 0.72, 0.45])]] as const) {
              c.lineWidth = w * s;
              c.strokeStyle = col;
              c.beginPath();
              c.arc(x, y, 30 + 70 * ph, side - 0.6, side + 0.6);
              c.stroke();
            }
          }
        c.restore();
        break;
      }
      case "notes": {
        const [ox, oy] = on(a.at);
        const n = a.n ?? 3;
        const cols: Rgb[] = [[0.42, 0.45, 1], [1, 0.36, 0.6], [0.2, 0.75, 0.85]];
        for (let k = 0; k < n; k++)
          this.live(k / n, 0.9, (age) =>
            put(c, NOTE(k % 2 === 1), ox + (a.dx ?? 120) * age * (k % 2 ? -0.6 : 1) + 20 * Math.sin(age * TAU), oy - (a.rise ?? 200) * age, (34 + 8 * age) * FXS, { fill: cols[k % 3], line: 4, border: 7, rot: 0.2 * Math.sin(age * TAU), show: Math.min(1, age / 0.15) * (1 - step(0.7, 1, age)) }),
          );
        break;
      }
      case "sweat": {
        const [x, y] = on(a.at);
        const t = mod1(p * (a.cycles ?? 1));
        tear(c, x + 4 * t, y + (a.slide ?? 60) * easeInOut(t), a.size ?? 20, 0, step(0, 0.12, t) * (1 - step(0.8, 1, t)));
        break;
      }
      case "shock": {
        const [cx, cy] = on([a.head[0], a.head[1]]);
        const r0 = a.head[2] + 20;
        const r1 = a.head[2] + 40 + 42 * (0.55 + 0.45 * Math.abs(osc(p, (a.cycles ?? 4) / 2)));
        const segs: P4[] = [];
        for (const side of [-1, 1])
          for (const deg of [30, 55, 80]) {
            const ux = Math.sin(rad(deg)) * side;
            const uy = -Math.cos(rad(deg));
            const mx = cx + (ux * (r0 + r1)) / 2 + uy * 12 * side;
            const my = cy + (uy * (r0 + r1)) / 2 - ux * 12 * side;
            segs.push([cx + ux * r0, cy + uy * r0, mx, my], [mx, my, cx + ux * r1, cy + uy * r1]);
          }
        strokes(c, segs, a.colour ?? [1, 0.76, 0.15], 10, 7);
        break;
      }
      case "orbit": {
        const [cx, cy] = on(a.center);
        const n = a.n ?? 4;
        for (let k = 0; k < n; k++) {
          const g = TAU * (p * (a.cycles ?? 1) + k / n);
          const z = Math.sin(g);
          if (z < 0 !== behind) continue;
          const r = (a.size ?? 26) * (0.75 + 0.3 * z) * FXS;
          put(c, STAR(), cx + (a.rx ?? 220) * Math.cos(g), cy + (a.ry ?? 60) * z, r, { fill: [1, 0.8, 0.15], light: [1, 0.95, 0.6], line: Math.max(3.5, r * 0.1), border: Math.max(5, r * 0.2), rot: TAU * p });
        }
        break;
      }
      case "bubbles": {
        const [ox, oy] = on(a.at);
        for (const [b, dx, r] of a.c) this.live(b, 0.7, (age) => dot(c, ox + dx + 8 * Math.sin(age * TAU * 2), oy - (a.rise ?? 160) * age, r * FXS * 0.8, [1, 0.92, 0.55], Math.min(1, age * 8) * (1 - step(0.7, 1, age))));
        break;
      }
      case "dust":
        for (let k = 0; k < 3; k++) {
          const ph = mod1(p * (a.speed ?? 2) + k / 3);
          dot(c, a.at[0] + (a.dir ?? -1) * 160 * ph, a.at[1] - 30 * ph, 16 + 30 * easeOut(ph), [0.93, 0.92, 0.9], (1 - ph) * step(0, 0.1, ph));
        }
        break;
      case "speed": {
        const [x0, y0, x1, y1] = a.box as P4;
        const n = a.n ?? 4;
        for (let k = 0; k < n; k++) {
          const ph = mod1(p * (a.speed ?? 3) + k * 0.29);
          const y = y0 + ((y1 - y0) * (k + 0.5)) / n;
          const x = x1 - (x1 - x0) * ph;
          strokes(c, [[x, y, x + 70 + 40 * (k % 2), y]], [0.72, 0.75, 0.82], 8, 6, Math.sin(Math.PI * ph));
        }
        break;
      }
      case "anger": {
        const [x, y] = on(a.at);
        put(c, VEIN(), x, y, (a.size ?? 34) * (1 + 0.25 * half(mod1(p * (a.beats ?? 3)), 2)) * FXS, { fill: [0.95, 0.15, 0.2], line: 4, border: 7, rot: 0.2 });
        (a.puffs as [number, number, number][] | undefined)?.forEach(([px, py, d], k) => {
          const [X, Y] = on([px, py]);
          for (let j = 2; j >= 0; j--) {
            const t = mod1(p * 2 + k * 0.5 - j * 0.14);
            dot(c, X + d * 120 * t, Y - 80 * t, (14 + 22 * t) * FXS, [0.95, 0.95, 0.97], (1 - t) * step(0, 0.1, t));
          }
        });
        break;
      }
      case "blush":
        for (const [x, y, rx, ry] of a.cheeks as P4[]) {
          const [X, Y] = on([x, y]);
          const al = (a.alpha ?? 0.5) * (0.4 + 0.6 * wob(p, a.cycles ?? 2));
          c.save();
          c.translate(X, Y);
          c.scale(rx, ry);
          const key = "blush";
          let g = glows.get(key);
          if (!g) {
            g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
            g.addColorStop(0, css([1, 0.45, 0.6], 1));
            g.addColorStop(1, css([1, 0.45, 0.6], 0));
            glows.set(key, g);
          }
          c.globalAlpha *= al;
          c.fillStyle = g;
          c.fill(CIRCLE());
          c.restore();
        }
        break;
      case "thought": {
        const [x, y] = on(a.at);
        const d = a.dir ?? 1;
        const S = a.scale ?? 1.6;
        const gone = 1 - step(0.86, 0.97, p);
        ([[0, 0, 9], [d * 26, -34, 14]] as const).forEach(([dx, dy, r], k) => dot(c, x + dx * S, y + dy * S, r * S, [1, 1, 1], outBack((p - k * 0.1) / 0.12) * (p > k * 0.1 ? gone : 0), 4, 7));
        const k = p > 0.22 ? outBack((p - 0.22) / 0.16) * Math.sqrt(gone) : 0;
        if (k <= 0.02) break;
        c.save();
        c.translate(x + d * 110 * S, y - 140 * S);
        c.scale(S * k, S * k);
        const cloud = shape("cloud", (q) => {
          for (const [ox, oy, r] of [[-60, 10, 34], [-25, -18, 42], [22, -20, 40], [60, 6, 34], [0, 22, 38]]) {
            q.moveTo(ox + r, oy);
            q.arc(ox, oy, r, 0, TAU);
          }
        });
        for (const [w, col] of [[15, "#fff"], [6.5, INK]] as const) {
          c.lineWidth = w;
          c.strokeStyle = col;
          c.stroke(cloud);
        }
        c.fillStyle = "#fff";
        c.fill(cloud);
        c.fillStyle = INK;
        for (let i = 0; i < 3; i++) {
          const s = step(0.36 + i * 0.09, 0.43 + i * 0.09, p);
          c.beginPath();
          c.arc(-34 + i * 34, 3 - 7 * Math.max(0, osc(p, 3, -i * 0.12)) * s, 9 * s, 0, TAU);
          c.fill();
        }
        c.restore();
        break;
      }
      case "rays": {
        const [x, y] = a.attached === false ? (a.at as P2) : on(a.at);
        const n = a.n ?? 12;
        const r0 = a.r0 ?? 200;
        const r1 = a.r1 ?? 420;
        c.save();
        c.translate(x, y);
        c.rotate((TAU * p) / n);
        const key = `rays${r0},${r1},${a.alpha}`;
        let g = glows.get(key);
        if (!g) {
          g = c.createRadialGradient(0, 0, r0, 0, 0, r1);
          g.addColorStop(0, css([1, 0.85, 0.35], a.alpha ?? 0.55));
          g.addColorStop(1, css([1, 0.85, 0.35], 0));
          glows.set(key, g);
        }
        c.fillStyle = g;
        c.beginPath();
        for (let k = 0; k < n; k++) {
          const t = (TAU * k) / n;
          for (const [w, r] of [[-0.12, r0], [-0.19, r1], [0.19, r1], [0.12, r0]]) {
            const px = Math.cos(t + w) * r;
            const py = Math.sin(t + w) * r;
            if (w === -0.12) c.moveTo(px, py);
            else c.lineTo(px, py);
          }
          c.closePath();
        }
        c.fill();
        c.restore();
        break;
      }
      case "sun": {
        const [x, y] = a.at as P2;
        const r = a.r ?? 70;
        for (let k = 0; k < 8; k++) {
          const g = (TAU * (k + p)) / 8;
          const L = r + 36 + 8 * wob(p, 2, k / 8);
          put(c, bar(1, 0.5), x + Math.cos(g) * L, y + Math.sin(g) * L, 40, { fill: [1, 0.72, 0.15], line: 4, border: 7, rot: g, flat: 0.85 });
        }
        dot(c, x, y, r, [1, 0.7, 0.12], 1, 5, 9, [1, 0.95, 0.55]);
        break;
      }
      case "moon": {
        const [x, y] = a.at as P2;
        put(c, MOON(), x, y + 6 * osc(p), a.r ?? 66, { fill: [1, 0.8, 0.25], light: [1, 0.96, 0.7], line: 5, border: 9, rot: 0.06 * osc(p, 1, 0.2) });
        break;
      }
      case "clap": {
        const q = mod1(p * (a.beats ?? 4)) / 0.5;
        if (q > 1) break;
        const [x, y] = on(a.at);
        const r0 = (a.r ?? 70) + 40 * easeOut(q);
        const r1 = r0 + 34 + 26 * (1 - q);
        const segs: P4[] = [];
        for (const side of [0, Math.PI])
          for (const deg of [-35, 0, 35]) {
            const ux = Math.cos(rad(deg) + side);
            const uy = Math.sin(rad(deg) + side) - 0.2;
            segs.push([x + ux * r0, y + uy * r0, x + ux * r1, y + uy * r1]);
          }
        strokes(c, segs, [1, 0.76, 0.16], 12, 8, Math.min(1, q * 8) * (1 - step(0.55, 1, q)));
        break;
      }
      case "rain":
      case "snow":
      case "embers": {
        const [, y0, , y1] = a.box as P4;
        const [life, wave] = kind === "rain" ? [0.5, 0] : kind === "snow" ? [0.9, 22] : [0.6, 16];
        for (const [b, x, sz] of a.c)
          this.live(b, a.life ?? life, (age) => {
            const X = x + wave * Math.sin(age * TAU);
            const show = step(0, 0.12, age) * (1 - step(0.85, 1, age));
            if (kind === "rain") tear(c, X, y0 + (y1 - y0) * age, (a.size ?? 20) * sz, 0, show);
            else if (kind === "snow") dot(c, X, y0 + (y1 - y0) * age, 13 * sz * FXS, [0.86, 0.94, 1], show);
            else dot(c, X, y1 + (y0 - y1) * age, 13 * sz * (1 - 0.5 * age) * FXS, [1, 0.62 - 0.25 * age, 0.1], show);
          });
        break;
      }
      case "popcorn":
        for (const [b, dx, h, r] of a.c)
          this.live(b, 0.45, (age) => put(c, CORN(), a.at[0] + dx * age, a.at[1] - h * 4 * age * (1 - age) + 40 * age, r, { fill: [1, 0.95, 0.72], line: 4, border: 7, rot: age * 5, show: step(0, 0.1, age) * (1 - step(0.86, 1, age)) }));
        break;
    }
  }
}
