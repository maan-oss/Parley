// A Plus sticker's moment: the sticker lifts out of its message, grows to fill the middle of the
// screen and plays there, over the whole chat, with something of its own around it (hearts bursting out of it, confetti from
// both corners, a night sky with its Z's rising), then flies back into its place. About three seconds; it never takes a tap,
// so the chat goes on under it.
//
// Plain DOM and two canvases, no React: it is loaded only when a moment plays (messages.tsx), and drawing a few hundred
// particles a frame is canvas work. The canvas under the sticker holds what is behind it (a glow, rays, the sky); the one over
// it holds what flies in front.

import { plusSetOf, plusSticker, stickerSrc } from "@/lib/stickers";

// Each Plus sticker's moment (lib/stickers.ts, PLUS_STICKERS), by its face: the same face in each of the three sets has the
// same moment ("plus-hi", "plus-bao-hi" and "plus-kiko-hi" all wave).
type PlusMoment = "wave" | "laugh" | "hearts" | "hug" | "confetti" | "balloons" | "rain" | "night" | "thumbs" | "stars" | "boo" | "cool";
const MOMENTS: Record<string, PlusMoment> = {
  hi: "wave",
  laughing: "laugh",
  inLove: "hearts",
  hug: "hug",
  partyFace: "confetti",
  balloon: "balloons",
  crying: "rain",
  sleeping: "night",
  thumbsUp: "thumbs",
  starStruck: "stars",
  shocked: "boo",
  cool: "cool",
};
const momentOf = (id: string): PlusMoment | undefined => {
  const face = plusSticker(id)?.name;
  return face && plusSetOf(id) ? MOMENTS[face] : undefined;
};

// A Plus sticker's frames drawn large (448 px a frame where the chat's are 320), for its moment in the middle of the screen.
const bigStickerSrc = (id: string) => stickerSrc(id, false, true);

const TAU = Math.PI * 2;
const LIFT = 0.48;
const BACK = 2.42;
const RETURN = 0.52;
const END = BACK + RETURN + 0.12;
// Each sticker is sixteen frames drawn as one loop (design/stickers/README.md), twelve a second, as in the chat.
const FRAMES = 16;
const FRAME = 1 / 12;
// The rhythm the effects keep (a wave's sparkles, a laugh's kicks): every third frame, a quarter second as before.
const BEAT = FRAME * 3;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - clamp01(t)) ** 3;
const easeInOut = (t: number) => {
  const u = clamp01(t);
  return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
};
const easeOutBack = (t: number, s = 1.7) => {
  const u = clamp01(t) - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};
// 0 before a, up to 1 by b, held to c, down to 0 by d.
const env = (t: number, a: number, b: number, c: number, d: number) => (t <= a || t >= d ? 0 : t < b ? easeOut((t - a) / (b - a)) : t <= c ? 1 : 1 - easeInOut((t - c) / (d - c)));

const PINKS = ["#ff3b6b", "#ff6f91", "#ff9ab5", "#f0245a", "#ff5fa2"];
const GOLDS = ["#ffc531", "#ffd86b", "#ffb000", "#ffe9a0"];
const PARTY = ["#ff5fa2", "#4fa3ff", "#ffc531", "#22c38e", "#7a5cff", "#ff7a45", "#00c2d1"];
const LAVENDER = ["#b79cff", "#d4c2ff", "#ff9ad5", "#ffe17a", "#9fd8ff"];

let paths: Record<"heart" | "star" | "spark" | "drop" | "z" | "ghost", Path2D> | null = null;
function shapes() {
  paths ??= {
    heart: new Path2D("M0 -3 C 0 -8 -7 -9 -8 -4 C -9 0 -4 4 0 8 C 4 4 9 0 8 -4 C 7 -9 0 -8 0 -3 Z"),
    star: new Path2D("M0 -10 L 2.9 -3.6 L 9.5 -3.1 L 4.5 1.4 L 5.9 8.1 L 0 4.6 L -5.9 8.1 L -4.5 1.4 L -9.5 -3.1 L -2.9 -3.6 Z"),
    spark: new Path2D("M0 -10 C 0.9 -2.4 2.4 -0.9 10 0 C 2.4 0.9 0.9 2.4 0 10 C -0.9 2.4 -2.4 0.9 -10 0 C -2.4 -0.9 -0.9 -2.4 0 -10 Z"),
    drop: new Path2D("M0 -10 C 2.5 -5 6 -1 6 3 A 6 6 0 0 1 -6 3 C -6 -1 -2.5 -5 0 -10 Z"),
    z: new Path2D("M-6 -7 L 6 -7 L -6 7 L 6 7"),
    ghost: new Path2D("M-54 53 C -58 15 -58 -37 -10 -51 C 36 -63 58 -21 54 19 L 54 53 C 49 63 40 63 35 53 C 30 43 22 43 17 53 C 12 63 3 63 -2 53 C -7 43 -15 43 -20 53 C -25 63 -34 63 -39 53 C -44 44 -51 45 -54 53 Z"),
  };
  return paths;
}

type Kind = "heart" | "star" | "spark" | "dot" | "conf" | "drop" | "z" | "ghost" | "balloon" | "ring" | "bokeh" | "streak" | "bubble";
type Part = {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  drag: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  born: number;
  life: number;
  fadeIn: number;
  fadeOut: number;
  under?: boolean;
  sway?: number;
  swayFreq?: number;
  phase: number;
  twinkle?: number;
  grow?: number;
  alpha?: number;
  aspect?: number;
  spin?: number;
  toVel?: boolean;
  trail?: number[];
  popAt?: number;
  lineTo?: number;
  floor?: number;
  stroke?: boolean;
  // A ring's line, at its start (it thins to a fifth as it widens), and how flat it is (a splash on the ground).
  width?: number;
  flat?: number;
};

type Scene = {
  t: number;
  dt: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  size: number;
  frameChanged: boolean;
  frame: number;
};

type Look = {
  glow: string;
  dim?: number;
  start?: (m: Moment) => void;
  tick?: (m: Moment, s: Scene) => void;
  under?: (m: Moment, ctx: CanvasRenderingContext2D, s: Scene) => void;
  over?: (m: Moment, ctx: CanvasRenderingContext2D, s: Scene) => void;
  // How the sticker itself moves while it holds the middle: an offset, a turn and a stretch.
  idle?: (s: Scene) => { x?: number; y?: number; r?: number; sx?: number; sy?: number };
};

function part(p: Partial<Part> & Pick<Part, "kind" | "x" | "y" | "size" | "color" | "born" | "life">): Part {
  return { vx: 0, vy: 0, ax: 0, ay: 0, drag: 0, rot: 0, vr: 0, fadeIn: 0.08, fadeOut: 0.35, phase: Math.random() * TAU, ...p };
}

class Moment {
  root: HTMLDivElement;
  under: HTMLCanvasElement;
  over: HTMLCanvasElement;
  uctx: CanvasRenderingContext2D;
  octx: CanvasRenderingContext2D;
  sticker: HTMLDivElement;
  img: HTMLImageElement;
  parts: Part[] = [];
  look: Look;
  w = 0;
  h = 0;
  dpr = 1;
  size = 0;
  t0 = 0;
  last = 0;
  frame = 0;
  step = -1;
  raf = 0;
  from: { x: number; y: number; k: number };
  back: { x: number; y: number; k: number } | null = null;
  done = false;
  shown = true;
  extra: Record<string, unknown> = {};
  id: string;
  el: HTMLElement;
  onDone: () => void;
  // Hides the message's own sticker while this one is out of it: by the message's id, so a message drawn again meanwhile
  // (sent, then confirmed) stays hidden too.
  hide: HTMLStyleElement;
  message: string;
  constructor(id: string, kind: PlusMoment, message: string, el: HTMLElement, onDone: () => void) {
    this.id = id;
    this.el = el;
    this.message = message;
    this.onDone = onDone;
    this.look = LOOKS[kind];
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.size = Math.round(Math.min(this.w * 0.78, this.h * 0.45, 420));
    this.from = { x: 0, y: 0, k: 1 };

    this.root = document.createElement("div");
    this.root.setAttribute("aria-hidden", "true");
    this.root.dataset.plusMoment = kind;
    Object.assign(this.root.style, { position: "fixed", inset: "0", zIndex: "80", pointerEvents: "none", overflow: "hidden", contain: "strict" });
    const canvas = () => {
      const c = document.createElement("canvas");
      c.width = Math.round(this.w * this.dpr);
      c.height = Math.round(this.h * this.dpr);
      Object.assign(c.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
      return c;
    };
    this.under = canvas();
    this.over = canvas();
    this.uctx = this.under.getContext("2d") as CanvasRenderingContext2D;
    this.octx = this.over.getContext("2d") as CanvasRenderingContext2D;
    this.sticker = document.createElement("div");
    Object.assign(this.sticker.style, {
      position: "absolute",
      left: "0",
      top: "0",
      width: `${this.size}px`,
      height: `${this.size}px`,
      overflow: "hidden",
      willChange: "transform",
      transformOrigin: "50% 50%",
      filter: "drop-shadow(0 18px 28px rgb(40 20 70 / 0.28))",
    });
    this.img = document.createElement("img");
    this.img.alt = "";
    this.img.decoding = "async";
    // The chat's own frames first (already loaded), the large ones as soon as they are decoded: both are the frames side by
    // side. Each is swapped in only once it can be drawn, so the sticker is never a blank box for a frame.
    this.img.src = stickerSrc(id);
    const strip = (img: HTMLImageElement) =>
      Object.assign(img.style, { position: "absolute", left: "0", top: "0", height: "100%", width: `${FRAMES * 100}%`, maxWidth: "none", userSelect: "none" });
    strip(this.img);
    const big = new Image();
    big.alt = "";
    big.src = bigStickerSrc(id);
    void big
      .decode()
      .then(() => {
        if (this.done) return;
        strip(big);
        big.style.transform = this.img.style.transform;
        this.img.replaceWith(big);
        this.img = big;
      })
      .catch(() => {});
    this.sticker.append(this.img);
    this.root.append(this.under, this.sticker, this.over);
    this.hide = document.createElement("style");
    // Nothing shows, and the message's own sticker stays, until this one can be drawn: hiding it first left the chat with an
    // empty space and a lone time for a moment.
    void this.img
      .decode()
      .catch(() => {})
      .then(() => this.begin());
  }

  begin() {
    if (this.done) return;
    // Your own sticker may still be flying in from the panel (lib/send-flight.ts): the moment takes it from wherever it is
    // in the air, and the flying copy goes, so there is only ever one.
    const flight = document.querySelector<HTMLElement>(`[data-flight="${CSS.escape(this.message)}"]`);
    const bubble = this.el.closest<HTMLElement>("[data-bubble]");
    let r: { left: number; top: number; width: number; height: number } = this.el.getBoundingClientRect();
    if (flight && bubble) {
      const g = flight.getBoundingClientRect();
      const b = bubble.getBoundingClientRect();
      const k = b.width ? g.width / b.width : 1;
      r = { left: g.left + (r.left - b.left) * k, top: g.top + (r.top - b.top) * k, width: r.width * k, height: r.height * k };
    }
    this.from = { x: r.left + r.width / 2, y: r.top + r.height / 2, k: Math.max(0.2, r.width / this.size) };
    document.body.append(this.root);
    this.hide.textContent = `[data-message="${CSS.escape(this.message)}"] [data-sticker-message]{visibility:hidden}[data-flight="${CSS.escape(this.message)}"]{display:none}`;
    document.head.append(this.hide);
    this.look.start?.(this);
    this.t0 = performance.now();
    this.last = this.t0;
    this.raf = requestAnimationFrame(this.tick);
  }

  add(p: Part) {
    if (this.parts.length < 520) this.parts.push(p);
  }

  get center() {
    return { x: this.w / 2, y: this.h * 0.46 };
  }

  tick = (now: number) => {
    if (this.done) return;
    const t = (now - this.t0) / 1000;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (t >= END || document.visibilityState !== "visible") {
      this.finish();
      return;
    }
    const step = Math.floor(t / FRAME);
    const frame = step % FRAMES;
    const frameChanged = step !== this.step;
    this.step = step;
    this.frame = frame;
    const c = this.center;
    const s: Scene = { t, dt, w: this.w, h: this.h, cx: c.x, cy: c.y, size: this.size, frame, frameChanged };
    this.look.tick?.(this, s);
    this.place(s);
    this.draw(s);
    // Whatever is still flying fades out with the sticker's return, so nothing is cut off when the moment ends.
    const fade = String(1 - clamp01((t - (END - 0.5)) / 0.42));
    if (this.under.style.opacity !== fade) this.under.style.opacity = this.over.style.opacity = fade;
    this.raf = requestAnimationFrame(this.tick);
  };

  // Where the sticker is: lifting out of its message, held in the middle, or going back to wherever its message is now.
  place(s: Scene) {
    const { t } = s;
    let x: number;
    let y: number;
    let k: number;
    let r = 0;
    if (t < LIFT) {
      const u = t / LIFT;
      x = lerp(this.from.x, s.cx, easeOut(u));
      y = lerp(this.from.y, s.cy, easeOut(u)) - Math.sin(clamp01(u) * Math.PI) * s.size * 0.12;
      k = lerp(this.from.k, 1, easeOutBack(u, 1.9));
      r = Math.sin(clamp01(u) * Math.PI) * -6;
    } else if (t < BACK) {
      x = s.cx;
      y = s.cy;
      k = 1;
    } else {
      if (!this.back) {
        const now = document.querySelector<HTMLElement>(`[data-message="${CSS.escape(this.message)}"] [data-sticker-message]`) ?? (this.el.isConnected ? this.el : null);
        const rect = now?.getBoundingClientRect() ?? null;
        const visible = rect && rect.bottom > 0 && rect.top < this.h && rect.width > 0;
        this.back = visible ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, k: Math.max(0.2, rect.width / this.size) } : { x: s.cx, y: s.cy, k: 0.0001 };
      }
      const u = (t - BACK) / RETURN;
      const e = easeInOut(u);
      x = lerp(s.cx, this.back.x, e);
      y = lerp(s.cy, this.back.y, e) - Math.sin(clamp01(u) * Math.PI) * s.size * 0.08;
      k = lerp(1, this.back.k, e);
      r = Math.sin(clamp01(u) * Math.PI) * 5;
      // The message's own sticker shows again under this one for its last steps, so the hand-over doesn't blink.
      if (u > 0.82 && this.hide.isConnected) this.hide.remove();
      this.sticker.style.opacity = String(1 - clamp01((u - 0.86) / 0.14));
    }
    const hold = env(t, LIFT * 0.6, LIFT, BACK - 0.05, BACK + 0.2);
    const idle = this.look.idle?.(s) ?? {};
    const sx = idle.sx ?? 1;
    const sy = idle.sy ?? 1;
    x += (idle.x ?? 0) * hold;
    y += (idle.y ?? 0) * hold;
    r += (idle.r ?? 0) * hold;
    const half = this.size / 2;
    this.sticker.style.transform = `translate3d(${(x - half).toFixed(2)}px, ${(y - half).toFixed(2)}px, 0) rotate(${r.toFixed(2)}deg) scale(${(k * sx).toFixed(4)}, ${(k * sy).toFixed(4)})`;
    this.img.style.transform = `translateX(${(-this.frame * 100) / FRAMES}%)`;
  }

  draw(s: Scene) {
    const { uctx: u, octx: o, dpr } = this;
    for (const ctx of [u, o]) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, s.w, s.h);
    }
    // The glow behind: the sticker's colour round it, the chat a little dimmer further out.
    const a = env(s.t, 0, 0.42, BACK - 0.1, END - 0.1);
    if (a > 0) {
      const R = Math.hypot(s.w, s.h) * 0.62;
      const g = u.createRadialGradient(s.cx, s.cy, s.size * 0.1, s.cx, s.cy, R);
      g.addColorStop(0, withAlpha(this.look.glow, 0.5 * a));
      g.addColorStop(0.45, withAlpha(this.look.glow, 0.18 * a));
      g.addColorStop(1, `rgba(12, 10, 24, ${(this.look.dim ?? 0.16) * a})`);
      u.fillStyle = g;
      u.fillRect(0, 0, s.w, s.h);
    }
    this.look.under?.(this, u, s);
    this.stepParts(s);
    this.look.over?.(this, o, s);
  }

  stepParts(s: Scene) {
    const { t, dt } = s;
    const keep: Part[] = [];
    for (const p of this.parts) {
      const age = t - p.born;
      if (age < 0) {
        keep.push(p);
        continue;
      }
      if (age > p.life) continue;
      p.vx += p.ax * dt;
      p.vy += p.ay * dt;
      if (p.drag) {
        const d = Math.exp(-p.drag * dt);
        p.vx *= d;
        p.vy *= d;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      if (p.floor !== undefined && p.y > p.floor) {
        splash(this, p.x, p.floor, s.t, p.color);
        continue;
      }
      if (p.popAt !== undefined && age > p.popAt) {
        popBalloon(this, p, s.t);
        continue;
      }
      if (p.trail) {
        p.trail.push(p.x, p.y);
        if (p.trail.length > 16) p.trail.splice(0, 2);
      }
      keep.push(p);
      drawPart(p.under ? this.uctx : this.octx, p, age);
    }
    this.parts = keep;
  }

  finish() {
    if (this.done) return;
    this.done = true;
    cancelAnimationFrame(this.raf);
    this.hide.remove();
    this.root.remove();
    this.onDone();
  }

  // Cut short (the chat closed): fades out where it is.
  cancel() {
    if (this.done) return;
    if (!this.root.isConnected) return this.finish();
    this.root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-out" }).onfinish = () => this.finish();
  }
}

function withAlpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

function alphaOf(p: Part, age: number): number {
  const fin = p.fadeIn ? clamp01(age / p.fadeIn) : 1;
  const fout = p.fadeOut ? clamp01((p.life - age) / p.fadeOut) : 1;
  let a = fin * fout * (p.alpha ?? 1);
  if (p.twinkle) a *= 0.55 + 0.45 * Math.sin(p.phase + age * p.twinkle);
  return a;
}

function drawPart(ctx: CanvasRenderingContext2D, p: Part, age: number) {
  const a = alphaOf(p, age);
  if (a <= 0.004) return;
  if (p.stroke) {
    // A raindrop: a short line along its fall, clear at its tail.
    const len = p.aspect ?? 20;
    const g = ctx.createLinearGradient(p.x, p.y - len, p.x, p.y);
    g.addColorStop(0, withAlpha(p.color, 0));
    g.addColorStop(1, withAlpha(p.color, 0.95 * a));
    ctx.strokeStyle = g;
    ctx.lineWidth = 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.x - (p.vx / p.vy) * len, p.y - len);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    return;
  }
  const sh = shapes();
  const size = p.size * (p.grow ? 1 + (p.grow - 1) * clamp01(age / p.life) : 1);
  const swayX = p.sway ? Math.sin(p.phase + age * (p.swayFreq ?? 2)) * p.sway : 0;
  const x = p.x + swayX;
  ctx.save();
  ctx.globalAlpha = a;
  if (p.kind === "ring") {
    // A ring that widens from where it was let go and thins as it goes.
    const u = clamp01(age / p.life);
    const R = lerp(p.size, p.lineTo ?? p.size * 6, easeOut(u));
    ctx.globalAlpha = a * (1 - u);
    ctx.strokeStyle = p.color;
    const lw = p.width ?? 10;
    ctx.lineWidth = lerp(lw, lw / 5, u);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, R, R * (p.flat ?? 1), 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (p.kind === "streak" && p.trail && p.trail.length >= 4) {
    // A star's tail: where it was the last few frames, thinning out behind it.
    const tr = p.trail;
    for (let i = 2; i < tr.length; i += 2) {
      ctx.globalAlpha = a * (i / tr.length) * 0.6;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = (size / 10) * (i / tr.length) * 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tr[i - 2], tr[i - 1]);
      ctx.lineTo(tr[i], tr[i + 1]);
      ctx.stroke();
    }
    ctx.globalAlpha = a;
  }
  ctx.translate(x, p.y);
  let rot = p.rot;
  if (p.toVel) rot = Math.atan2(p.vy, p.vx) + Math.PI / 2;
  if (p.kind === "balloon") rot = (swayX / (p.sway || 1)) * 0.12;
  ctx.rotate(rot);
  if (p.kind === "conf") {
    // Paper turning over as it falls: its height follows the turn, a little darker on the back.
    const flip = Math.cos(p.phase + age * (p.spin ?? 9));
    ctx.scale(1, Math.abs(flip) < 0.08 ? 0.08 : flip);
    ctx.fillStyle = p.color;
    if (p.aspect === 1) {
      ctx.beginPath();
      ctx.arc(0, 0, size / 2, 0, TAU);
      ctx.fill();
    } else ctx.fillRect(-size / 2, (-size * (p.aspect ?? 1.6)) / 2, size, size * (p.aspect ?? 1.6));
    if (flip < 0) {
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      ctx.fillRect(-size / 2, (-size * (p.aspect ?? 1.6)) / 2, size, size * (p.aspect ?? 1.6));
    }
    ctx.restore();
    return;
  }
  if (p.kind === "dot" || p.kind === "bokeh") {
    if (p.kind === "bokeh") {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
      g.addColorStop(0, withAlpha(p.color, 0.9));
      g.addColorStop(0.6, withAlpha(p.color, 0.35));
      g.addColorStop(1, withAlpha(p.color, 0));
      ctx.fillStyle = g;
    } else ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.kind === "bokeh" ? size : size / 2, 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (p.kind === "bubble") {
    // A soap bubble: a thin rim in its colour, a sheen across it and a bright spot top left.
    const g = ctx.createRadialGradient(-size * 0.3, -size * 0.3, size * 0.1, 0, 0, size);
    g.addColorStop(0, "rgba(255,255,255,0.35)");
    g.addColorStop(0.7, withAlpha(p.color, 0.12));
    g.addColorStop(1, withAlpha(p.color, 0.45));
    ctx.fillStyle = g;
    ctx.strokeStyle = withAlpha(p.color, 0.85);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.ellipse(-size * 0.38, -size * 0.4, size * 0.16, size * 0.1, -0.7, 0, TAU);
    ctx.fill();
    ctx.restore();
    return;
  }
  if (p.kind === "balloon") {
    drawBalloon(ctx, size, p.color, age, p.phase);
    ctx.restore();
    return;
  }
  if (p.kind === "ghost") {
    const k = size / 116;
    ctx.translate(0, Math.sin(p.phase + age * 7) * 6);
    ctx.scale(k, k);
    ctx.fillStyle = "rgba(255,255,255,0.96)";
    ctx.shadowColor = "rgba(90, 70, 160, 0.35)";
    ctx.shadowBlur = 18;
    ctx.fill(sh.ghost);
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#26222e";
    for (const [ex, ey, rx, ry] of [[-17, -5, 7.2, 9.6], [19, -6, 7.2, 9.6], [1, 18, 6, 7]] as const) {
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (p.kind === "z") {
    const k = size / 14;
    ctx.scale(k, k);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 3.2;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 10;
    ctx.stroke(sh.z);
    ctx.restore();
    return;
  }
  const path = p.kind === "heart" ? sh.heart : p.kind === "star" || p.kind === "streak" ? sh.star : p.kind === "drop" ? sh.drop : sh.spark;
  const k = size / 20;
  ctx.scale(k, k);
  // Drawn as the stickers are: a white die-cut edge round it, then the shape shaded from light at its upper left to deep at
  // its foot, so what flies round a sticker looks cut from the same sheet.
  if (size >= 11) {
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(255,255,255,0.96)";
    ctx.lineWidth = p.kind === "spark" ? 3.4 : 4;
    ctx.stroke(path);
  }
  const fill = ctx.createLinearGradient(-8, -10, 6, 10);
  fill.addColorStop(0, p.kind === "drop" ? "#d8f1ff" : shade(p.color, 0.32));
  fill.addColorStop(0.45, p.color);
  fill.addColorStop(1, shade(p.color, -0.22));
  ctx.fillStyle = fill;
  ctx.fill(path);
  if (p.kind === "heart" || p.kind === "drop" || p.kind === "star" || p.kind === "streak") {
    // A highlight on its upper left, so it reads as a shiny thing rather than a flat cut-out.
    ctx.globalAlpha = a * 0.75;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(p.kind === "drop" ? -2.2 : -4, p.kind === "drop" ? 1.5 : -3.4, 1.5, 2.6, -0.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBalloon(ctx: CanvasRenderingContext2D, w: number, color: string, age: number, phase: number) {
  const h = w * 1.18;
  // The string first, waving as the balloon rises.
  ctx.strokeStyle = "rgba(120, 116, 135, 0.7)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, h / 2 + 4);
  const wave = Math.sin(phase + age * 5) * w * 0.25;
  ctx.bezierCurveTo(wave, h / 2 + w * 0.6, -wave, h / 2 + w * 1.2, wave * 0.5, h / 2 + w * 1.9);
  ctx.stroke();
  const g = ctx.createRadialGradient(-w * 0.18, -h * 0.2, w * 0.05, 0, 0, w * 0.75);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.18, color);
  g.addColorStop(1, shade(color, -0.28));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = shade(color, -0.2);
  ctx.beginPath();
  ctx.moveTo(-w * 0.08, h / 2 - 1);
  ctx.lineTo(w * 0.08, h / 2 - 1);
  ctx.lineTo(0, h / 2 + 6);
  ctx.closePath();
  ctx.fill();
}

// A rain cloud as the stickers draw things: puffs over a flat foot, a white die-cut edge and a soft slate line round it,
// lit from above with a highlight on each puff and the shade of rain gathering under it, and a soft shadow below. Drawn
// once into a canvas of its own (at the screen's density) and then only placed, so a moment with three of them stays light.
const CLOUD_PUFFS: readonly (readonly [number, number, number])[] = [[-78, 4, 40], [-36, -22, 50], [14, -40, 60], [64, -16, 48], [104, 8, 36], [-112, 16, 30]];
const cloudSprites = new Map<string, HTMLCanvasElement>();
function cloudSprite(k: number, dpr: number, storm: number): HTMLCanvasElement {
  const key = `${k.toFixed(2)}:${dpr}:${storm}`;
  const kept = cloudSprites.get(key);
  if (kept) return kept;
  const W = 300;
  const H = 190;
  const c = document.createElement("canvas");
  c.width = Math.ceil(W * k * dpr);
  c.height = Math.ceil(H * k * dpr);
  const x = c.getContext("2d") as CanvasRenderingContext2D;
  x.scale(k * dpr, k * dpr);
  x.translate(W / 2, 112);
  const body = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    for (const [dx, dy, r] of CLOUD_PUFFS) {
      ctx.moveTo(dx + r, dy);
      ctx.arc(dx, dy, r, 0, TAU);
    }
    ctx.roundRect(-128, -4, 252, 46, 23);
    ctx.fill();
  };
  // The shadow under it.
  x.save();
  x.filter = "blur(9px)";
  x.fillStyle = `rgba(28, 36, 64, ${0.26 + storm * 0.1})`;
  x.translate(0, 16);
  body(x);
  x.restore();
  // The die-cut edge, then the line, each the body drawn all round at a distance.
  for (const [r, color] of [[10, "#ffffff"], [3.6, storm ? "#4a5470" : "#64708c"]] as const) {
    x.fillStyle = color;
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      x.save();
      x.translate(Math.cos(a) * r, Math.sin(a) * r);
      body(x);
      x.restore();
    }
  }
  // The body, lit from above.
  const g = x.createLinearGradient(0, -100, 0, 44);
  g.addColorStop(0, storm ? "#e6eaf3" : "#ffffff");
  g.addColorStop(0.55, storm ? "#c4cddd" : "#eef2f8");
  g.addColorStop(1, storm ? "#97a3bb" : "#c9d3e4");
  x.fillStyle = g;
  body(x);
  // Each puff catches the light on its upper left; the rain's shade gathers along the foot.
  x.globalCompositeOperation = "source-atop";
  for (const [dx, dy, r] of CLOUD_PUFFS) {
    const h = x.createRadialGradient(dx - r * 0.32, dy - r * 0.38, r * 0.05, dx - r * 0.2, dy - r * 0.25, r * 0.95);
    h.addColorStop(0, "rgba(255,255,255,0.9)");
    h.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = h;
    x.beginPath();
    x.arc(dx, dy, r, 0, TAU);
    x.fill();
  }
  const foot = x.createLinearGradient(0, 4, 0, 44);
  foot.addColorStop(0, "rgba(70, 84, 120, 0)");
  foot.addColorStop(1, `rgba(70, 84, 120, ${0.3 + storm * 0.12})`);
  x.fillStyle = foot;
  x.fillRect(-140, 0, 280, 50);
  cloudSprites.set(key, c);
  return c;
}
// Where the rain's clouds are at a moment: one dropping in behind over the middle, two in from the sides (the right one the
// other way round), each bobbing a little. Sized to the screen, so a phone sees whole clouds and not their feet.
function rainClouds(s: Scene) {
  const slide = easeOut((s.t - 0.1) / 0.7);
  const k = Math.max(0.62, Math.min(1.2, s.w / 520));
  return [
    { x: s.w * 0.54, y: lerp(-160, s.h * 0.075, slide) + Math.sin(s.t * 1.9 + 2) * 3, k: k * 0.82, storm: 1, flip: false },
    { x: lerp(-260, s.w * 0.24, slide), y: s.h * 0.125 + Math.sin(s.t * 1.7) * 4, k, storm: 1, flip: false },
    { x: lerp(s.w + 260, s.w * 0.8, slide), y: s.h * 0.105 + Math.sin(s.t * 1.5 + 1) * 4, k: k * 1.1, storm: 0, flip: true },
  ];
}

// A crescent moon, cut once into a canvas of its own: the full disc less a disc moved up and over.
let moonCut: { r: number; c: HTMLCanvasElement } | null = null;
function moon(R: number): HTMLCanvasElement {
  const r = Math.ceil(R * 2);
  if (moonCut && moonCut.r === r) return moonCut.c;
  const c = document.createElement("canvas");
  c.width = c.height = r * 2;
  const x = c.getContext("2d") as CanvasRenderingContext2D;
  const g = x.createRadialGradient(r * 0.8, r * 0.8, r * 0.1, r, r, r);
  g.addColorStop(0, "#fffbe6");
  g.addColorStop(1, "#ffe9a8");
  x.fillStyle = g;
  x.beginPath();
  x.arc(r, r, r, 0, TAU);
  x.fill();
  x.globalCompositeOperation = "destination-out";
  x.beginPath();
  x.arc(r + r * 0.46, r - r * 0.3, r * 0.86, 0, TAU);
  x.fill();
  moonCut = { r, c };
  return c;
}

function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  return `rgb(${f((n >> 16) & 255)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
}

function splash(m: Moment, x: number, y: number, t: number, color: string) {
  m.add(part({ kind: "ring", x, y, size: 2, lineTo: rand(10, 18), width: 2, flat: 0.3, color, born: t, life: 0.35, fadeIn: 0, fadeOut: 0 }));
  for (let i = 0; i < 2; i++) m.add(part({ kind: "dot", x, y: y - 2, vx: rand(-90, 90), vy: rand(-220, -120), ay: 900, size: rand(2.5, 4), color, born: t, life: 0.4, fadeIn: 0, fadeOut: 0.2 }));
}

function popBalloon(m: Moment, p: Part, t: number) {
  m.add(part({ kind: "ring", x: p.x, y: p.y, size: p.size * 0.3, lineTo: p.size * 1.4, width: 3, color: p.color, born: t, life: 0.4, fadeIn: 0, fadeOut: 0 }));
  for (let i = 0; i < 18; i++) {
    const a = rand(0, TAU);
    const v = rand(160, 420);
    m.add(part({ kind: "conf", x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: 520, drag: 2.2, size: rand(5, 8), aspect: pick([1, 1.6, 2]), color: pick(PARTY), born: t, life: rand(1, 1.5), fadeIn: 0, spin: rand(6, 12) }));
  }
}

// Short-lived sparkles thrown out of a point.
function sparkle(m: Moment, x: number, y: number, t: number, n: number, colors: readonly string[], speed: readonly [number, number] = [140, 380], life: readonly [number, number] = [0.6, 1.1]) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU);
    const v = rand(speed[0], speed[1]);
    m.add(part({ kind: pick(["spark", "spark", "dot"] as const), x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 3, ay: 60, vr: rand(-4, 4), size: rand(8, 18), color: pick(colors), born: t, life: rand(life[0], life[1]), fadeIn: 0.02 }));
  }
}

function rings(m: Moment, s: { cx: number; cy: number; size: number; w: number; h: number }, times: number[], colors: readonly string[], width = 14) {
  const far = Math.hypot(s.w, s.h) * 0.6;
  times.forEach((at, i) => m.add(part({ kind: "ring", x: s.cx, y: s.cy, size: s.size * 0.42, lineTo: far, width, color: colors[i % colors.length], born: at, life: 1.1, fadeIn: 0, fadeOut: 0, under: true })));
}

function rays(ctx: CanvasRenderingContext2D, s: Scene, n: number, color: string, alpha: number, turn: number) {
  if (alpha <= 0) return;
  const R = Math.hypot(s.w, s.h) * 0.7;
  const g = ctx.createRadialGradient(s.cx, s.cy, s.size * 0.2, s.cx, s.cy, R);
  g.addColorStop(0, withAlpha(color, 0.55 * alpha));
  g.addColorStop(0.5, withAlpha(color, 0.16 * alpha));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * TAU + turn;
    const a1 = a0 + (TAU / n) * 0.42;
    ctx.moveTo(s.cx, s.cy);
    ctx.arc(s.cx, s.cy, R, a0, a1);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

function scene0(m: Moment) {
  const c = m.center;
  return { cx: c.x, cy: c.y, size: m.size, w: m.w, h: m.h };
}

// ----- Each sticker's moment -----

const LOOKS: Record<PlusMoment, Look> = {
  // Hi: rings of colour roll out of the wave, sparkles fly off the waving hand each time it moves, and soft pastel swishes
  // follow the hand back and forth.
  wave: {
    glow: "#c8b2ff",
    start(m) {
      const s = scene0(m);
      rings(m, s, [0.34, 0.62, 0.9], ["#b99cff", "#ff9ccf", "#ffd65c"], 18);
      // Soap bubbles drifting up past it, catching the light.
      for (let i = 0; i < 16; i++) m.add(part({ kind: "bubble", x: rand(0, s.w), y: s.h + rand(20, 160), vy: -rand(0.22, 0.4) * s.h, size: rand(14, 34), color: pick(LAVENDER), born: rand(0.3, 1.1), life: 2.4, fadeIn: 0.2, fadeOut: 0.4, sway: rand(8, 18), swayFreq: rand(2, 3.5) }));
    },
    tick(m, s) {
      if (s.frameChanged && s.frame % 4 === 0 && s.t > 0.3 && s.t < 2.1) sparkle(m, s.cx + s.size * 0.3, s.cy - s.size * 0.26, s.t, 10, ["#ffd24a", "#ff9ad5", "#ffffff", "#b79cff", "#7fd8ff"], [220, 520], [0.7, 1.2]);
    },
    over(m, ctx, s) {
      const a = env(s.t, 0.35, 0.55, 2.05, 2.3);
      if (a <= 0) return;
      // Three arcs beside the hand, swinging with it: a white edge and a pastel line each, fading at their tails.
      const hx = s.cx + s.size * 0.36;
      const hy = s.cy - s.size * 0.2;
      const swing = Math.sin(s.t * 7);
      ctx.save();
      ctx.lineCap = "round";
      ["#b99cff", "#ff9ccf", "#7fd8ff"].forEach((color, i) => {
        const R = s.size * (0.2 + i * 0.09);
        const mid = -0.9 + swing * 0.45;
        const span = 0.5 - i * 0.06;
        for (const [width, stroke] of [[11, "rgba(255,255,255,0.95)"], [5.5, color]] as const) {
          ctx.globalAlpha = a * (1 - i * 0.18);
          ctx.strokeStyle = stroke;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.arc(hx, hy, R, mid - span, mid + span);
          ctx.stroke();
        }
      });
      ctx.restore();
    },
    idle: (s) => ({ r: Math.sin(s.t * 7) * 4, y: Math.sin(s.t * 14) * 3 }),
  },
  // Laughing: tears squirting out of both eyes in arcs, and the comic lines round the face kick with each laugh.
  laugh: {
    glow: "#ffd76a",
    tick(m, s) {
      if (s.t < 0.42 || s.t > 2.15) return;
      // A pair of tears from each eye on every laugh, in arcs, the second smaller and a moment behind.
      if (!s.frameChanged || s.frame % 4 !== 0) return;
      for (const side of [-1, 1]) {
        for (const [k, late] of [[1, 0], [0.7, 0.05]] as const) {
          m.add(part({ kind: "drop", x: s.cx + side * s.size * 0.22, y: s.cy - s.size * 0.08, vx: side * rand(260, 520), vy: rand(-680, -420), ay: 1600, size: rand(22, 30) * k, color: pick(["#5cbcff", "#79c8ff", "#45a8f2"]), born: s.t + late, life: 1.4, fadeIn: 0.02, toVel: true, floor: s.h + 30 }));
        }
      }
    },
    over(m, ctx, s) {
      const a = env(s.t, 0.4, 0.55, 2.1, 2.35);
      if (a <= 0) return;
      const kick = Math.exp(-((s.t % BEAT) / BEAT) * 5);
      ctx.save();
      ctx.lineCap = "round";
      // Each line twice: a white edge, then the gold, as the stickers draw them.
      for (const [width, color] of [[11, `rgba(255,255,255,${0.95 * a})`], [5.5, withAlpha("#ffb000", a)]] as const) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        for (let i = 0; i < 10; i++) {
          const ang = (i / 10) * TAU + 0.3;
          if (Math.abs(Math.sin(ang)) > 0.86) continue;
          const r0 = s.size * (0.56 + 0.06 * kick);
          const r1 = r0 + s.size * (0.1 + 0.06 * kick);
          ctx.beginPath();
          ctx.moveTo(s.cx + Math.cos(ang) * r0, s.cy + Math.sin(ang) * r0);
          ctx.lineTo(s.cx + Math.cos(ang) * r1, s.cy + Math.sin(ang) * r1);
          ctx.stroke();
        }
      }
      ctx.restore();
    },
    idle: (s) => ({ y: -Math.abs(Math.sin(s.t * 13)) * 12, r: Math.sin(s.t * 6.5) * 3 }),
  },
  // In love: a burst of hearts out of it as it lands, its heart beating twice and twice again, more hearts drifting up.
  hearts: {
    glow: "#ff8fb4",
    start(m) {
      const s = scene0(m);
      // Most burst out from behind it; the few that fly in front leave from its edge, so none land on its face.
      for (let i = 0; i < 30; i++) {
        const a = rand(0, TAU);
        const v = rand(380, 980);
        const front = i % 3 === 0;
        const r = s.size * (front ? 0.46 : 0.18);
        m.add(part({ kind: "heart", x: s.cx + Math.cos(a) * r, y: s.cy + Math.sin(a) * r, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2.2, ay: -120, vr: rand(-1.2, 1.2), size: rand(24, 54), color: pick(PINKS), born: 0.38 + rand(0, 0.12), life: rand(2, 2.5), fadeIn: 0.06, sway: rand(6, 14), swayFreq: rand(1.6, 3), under: !front }));
      }
    },
    tick(m, s) {
      if (s.t > 0.6 && s.t < 2.2 && Math.random() < s.dt * 10) m.add(part({ kind: "heart", x: rand(0, s.w), y: s.h + 30, vy: rand(-300, -190), size: rand(20, 42), color: pick(PINKS), born: s.t, life: 2.6, sway: rand(10, 22), swayFreq: rand(1.2, 2.4), fadeIn: 0.1, fadeOut: 0.7 }));
    },
    idle: (s) => {
      const beat = (at: number) => Math.exp(-(((s.t - at) * 7.5) ** 2));
      const b = beat(0.62) + beat(0.86) * 0.7 + beat(1.42) + beat(1.66) * 0.7;
      return { sx: 1 + b * 0.09, sy: 1 + b * 0.09 };
    },
  },
  // Hug: a big soft heart opens behind it, little hearts circle in close (the hug), then let go and float away.
  hug: {
    glow: "#ffa3c4",
    under(m, ctx, s) {
      const a = env(s.t, 0.3, 0.7, 2.2, 2.6);
      if (a <= 0) return;
      const k = (s.size * 1.6 * (0.5 + 0.5 * easeOutBack((s.t - 0.3) / 0.5, 2.2)) * (1 + 0.04 * Math.sin(s.t * 9))) / 20;
      ctx.save();
      ctx.translate(s.cx, s.cy + s.size * 0.02);
      ctx.scale(k, k);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 11);
      g.addColorStop(0, withAlpha("#ff7aa6", 0.75 * a));
      g.addColorStop(1, withAlpha("#ffc1d6", 0.25 * a));
      ctx.fillStyle = g;
      ctx.fill(shapes().heart);
      ctx.restore();
    },
    over(m, ctx, s) {
      const n = 10;
      const holding = s.t > 0.35 && s.t < 1.75;
      if (s.t >= 1.75 && !m.extra.let) {
        m.extra.let = true;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + s.t * 1.8;
          const r = s.size * 0.62;
          m.add(part({ kind: "heart", x: s.cx + Math.cos(a) * r, y: s.cy + Math.sin(a) * r, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 - 140, drag: 1.2, ay: -160, size: 30, color: PINKS[i % PINKS.length], born: s.t, life: 1.3, fadeIn: 0, sway: 8 }));
        }
      }
      if (!holding) return;
      const close = easeInOut((s.t - 0.5) / 1.1);
      const r = lerp(s.size * 1.05, s.size * 0.62, close);
      const a = env(s.t, 0.35, 0.55, 2, 2.1);
      const sh = shapes();
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * TAU + s.t * 1.8;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(s.cx + Math.cos(ang) * r, s.cy + Math.sin(ang) * r);
        ctx.rotate(ang + Math.PI / 2);
        ctx.scale(1.5, 1.5);
        ctx.fillStyle = PINKS[i % PINKS.length];
        ctx.fill(sh.heart);
        ctx.restore();
      }
    },
    idle: (s) => {
      const sq = env(s.t, 0.9, 1.3, 1.6, 1.9);
      return { sx: 1 + sq * 0.06, sy: 1 - sq * 0.05 };
    },
  },
  // Party: confetti fired from both bottom corners, twice, tumbling down over everything.
  confetti: {
    glow: "#ffc76b",
    start(m) {
      const s = scene0(m);
      const v = Math.max(s.h, 640);
      for (const at of [0.34, 0.9]) {
        for (const side of [0, 1]) {
          for (let i = 0; i < 70; i++) {
            const ang = side === 0 ? rand(-82, -52) : rand(-128, -98);
            const sp = rand(0.95, 1.75) * v;
            m.add(part({ kind: "conf", x: side === 0 ? -10 : s.w + 10, y: s.h + 10, vx: Math.cos((ang * Math.PI) / 180) * sp, vy: Math.sin((ang * Math.PI) / 180) * sp, ay: 980, drag: 1.7, vr: rand(-8, 8), size: rand(7, 12), aspect: pick([1, 1.6, 2.2, 2.2]), color: pick(PARTY), born: at + rand(0, 0.12), life: rand(2.1, 2.6), fadeIn: 0, fadeOut: 0.4, spin: rand(7, 14), sway: rand(4, 14), swayFreq: rand(3, 6) }));
          }
        }
      }
      sparkle(m, s.cx, s.cy, 0.4, 16, GOLDS, [260, 620], [0.6, 1]);
    },
    idle: (s) => ({ y: -Math.abs(Math.sin(s.t * 7)) * 18, r: Math.sin(s.t * 7) * 5 }),
  },
  // Balloon: a sky full of balloons rising past it, a few popping into confetti near the top.
  balloons: {
    glow: "#9fd8ff",
    dim: 0.1,
    start(m) {
      const s = scene0(m);
      const n = s.w > 700 ? 18 : 13;
      for (let i = 0; i < n; i++) {
        const w = rand(46, 74);
        const speed = rand(0.42, 0.62) * s.h;
        const born = rand(0, 1.1);
        const pops = i % 4 === 1;
        m.add(part({ kind: "balloon", x: ((i + rand(0.15, 0.85)) / n) * s.w, y: s.h + w * 1.4, vy: -speed, size: w, color: pick(PARTY), born, life: 3.2, fadeIn: 0, fadeOut: 0.3, sway: rand(10, 22), swayFreq: rand(1.6, 2.6), under: i % 3 === 0, popAt: pops ? (s.h * rand(0.75, 0.95)) / speed : undefined }));
      }
    },
    idle: (s) => ({ y: Math.sin(s.t * 3.2) * 10 - 8, r: Math.sin(s.t * 2.2) * 4 }),
  },
  // Crying: rain clouds roll in over the top, rain falls from under them and splashes at the bottom, and tears stream out
  // of both eyes.
  rain: {
    glow: "#8fb3d9",
    dim: 0.34,
    tick(m, s) {
      if (s.t > 0.5 && s.t < 2.3) {
        const clouds = rainClouds(s);
        const n = Math.floor(s.dt * 150 + Math.random());
        for (let i = 0; i < n; i++) {
          const c = pick(clouds);
          const len = rand(26, 44);
          m.add(part({ kind: "dot", x: c.x + rand(-118, 118) * c.k, y: c.y + 46 * c.k, vx: -90, vy: rand(1250, 1650), size: 0, aspect: len, color: pick(["#4f9fe8", "#6fb4f2", "#3f8fdc"]), born: s.t, life: 1.4, fadeIn: 0.04, fadeOut: 0, floor: s.h - rand(4, 40), stroke: true }));
        }
      }
      if (s.t > 0.45 && s.t < 2.2 && Math.random() < s.dt * 16) {
        for (const side of [-1, 1]) m.add(part({ kind: "drop", x: s.cx + side * s.size * 0.18, y: s.cy - s.size * 0.04, vx: side * rand(60, 200), vy: rand(-260, -120), ay: 1300, size: rand(16, 24), color: "#5eb6f7", born: s.t, life: 1.3, fadeIn: 0, toVel: true, floor: s.h + 20 }));
      }
    },
    over(m, ctx, s) {
      const a = env(s.t, 0.1, 0.5, 2.3, 2.75);
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha = a;
      for (const c of rainClouds(s)) {
        const sprite = cloudSprite(c.k, m.dpr, c.storm);
        const w = sprite.width / m.dpr;
        const h = sprite.height / m.dpr;
        ctx.save();
        ctx.translate(c.x, c.y);
        if (c.flip) ctx.scale(-1, 1);
        ctx.drawImage(sprite, -w / 2, -(112 / 190) * h, w, h);
        ctx.restore();
      }
      ctx.restore();
    },
    idle: (s) => ({ x: Math.sin(s.t * 40) * 2.2 * env(s.t, 0.5, 0.6, 2, 2.2), y: 4 }),
  },
  // Sleeping: night falls over the chat, a moon comes up, the stars twinkle, a shooting star, and Z's rise from it.
  night: {
    glow: "#3b3f8f",
    dim: 0.2,
    start(m) {
      const s = scene0(m);
      for (let i = 0; i < 46; i++) m.add(part({ kind: i % 3 ? "dot" : "spark", x: rand(0, s.w), y: rand(0, s.h * 0.78), size: i % 3 ? rand(2, 4) : rand(9, 16), color: pick(["#ffffff", "#fff6c9", "#cfd8ff"]), born: rand(0.25, 0.8), life: 2.6, fadeIn: 0.4, fadeOut: 0.4, twinkle: rand(4, 9), under: true }));
      m.add(part({ kind: "streak", x: s.w * 0.15, y: s.h * 0.12, vx: s.w * 0.9, vy: s.h * 0.18, size: 14, color: "#fff6c9", born: 1.25, life: 0.75, fadeIn: 0.05, fadeOut: 0.3, trail: [], under: true }));
    },
    under(m, ctx, s) {
      const a = env(s.t, 0.1, 0.65, 2.35, 2.85);
      if (a <= 0) return;
      const g = ctx.createLinearGradient(0, 0, 0, s.h);
      g.addColorStop(0, `rgba(8, 14, 48, ${0.9 * a})`);
      g.addColorStop(1, `rgba(32, 26, 78, ${0.82 * a})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s.w, s.h);
      // The moon, rising into the top corner with a halo.
      const mx = s.w * 0.8;
      const my = lerp(s.h * 0.24, s.h * 0.13, easeOut((s.t - 0.2) / 0.9));
      const R = Math.min(s.w, s.h) * 0.075;
      const halo = ctx.createRadialGradient(mx, my, R * 0.6, mx, my, R * 3.2);
      halo.addColorStop(0, `rgba(255, 244, 200, ${0.4 * a})`);
      halo.addColorStop(1, "rgba(255, 244, 200, 0)");
      ctx.fillStyle = halo;
      ctx.fillRect(mx - R * 3.2, my - R * 3.2, R * 6.4, R * 6.4);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.drawImage(moon(R), mx - R, my - R, R * 2, R * 2);
      ctx.restore();
    },
    tick(m, s) {
      if (s.t > 0.5 && s.t < 2.1 && Math.floor((s.t - s.dt) / 0.34) !== Math.floor(s.t / 0.34)) {
        m.add(part({ kind: "z", x: s.cx + s.size * 0.26, y: s.cy - s.size * 0.32, vx: rand(50, 90), vy: rand(-150, -110), size: 14, grow: 3, color: "#a9b4ff", born: s.t, life: 1.5, fadeIn: 0.1, fadeOut: 0.5, sway: 14, swayFreq: 3, rot: rand(-0.2, 0.2) }));
      }
    },
    idle: (s) => {
      const b = Math.sin(s.t * 3.4);
      return { sx: 1 + b * 0.025, sy: 1 - b * 0.03, y: b * 3 };
    },
  },
  // Thumbs up: golden rays turn behind it, a shock ring goes out as it lands, sparkles everywhere.
  thumbs: {
    glow: "#ffcf5a",
    start(m) {
      const s = scene0(m);
      rings(m, s, [0.4, 0.56], ["#ffc531", "#ffe7a0"]);
      sparkle(m, s.cx, s.cy, 0.42, 26, ["#ffc531", "#ffe08a", "#ffffff", "#ffb000"], [300, 760], [0.8, 1.4]);
    },
    tick(m, s) {
      if (s.t > 0.7 && s.t < 2.1 && Math.random() < s.dt * 10) m.add(part({ kind: "spark", x: s.cx + rand(-0.6, 0.6) * s.size, y: s.cy + rand(-0.6, 0.5) * s.size, size: rand(10, 22), color: pick(GOLDS), born: s.t, life: 0.7, fadeIn: 0.15, fadeOut: 0.4, vr: 2 }));
    },
    under(m, ctx, s) {
      rays(ctx, s, 14, "#ffc531", env(s.t, 0.3, 0.6, 2.2, 2.6), s.t * 0.5);
    },
    idle: (s) => {
      const punch = Math.exp(-(((s.t - 0.5) * 7) ** 2));
      return { sx: 1 + punch * 0.12, sy: 1 + punch * 0.12, r: Math.sin(s.t * 8) * 3 * env(s.t, 0.6, 0.8, 2, 2.2) };
    },
  },
  // Star-struck: stars burst out of it with tails, then glitter falls over the whole screen.
  stars: {
    glow: "#ffd86b",
    start(m) {
      const s = scene0(m);
      for (let i = 0; i < 34; i++) {
        const a = rand(0, TAU);
        const v = rand(420, 1100);
        m.add(part({ kind: "streak", x: s.cx, y: s.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2.2, ay: 120, vr: rand(-5, 5), size: rand(18, 40), color: pick(GOLDS), born: 0.4 + rand(0, 0.06), life: rand(1.4, 2), fadeIn: 0, trail: [] }));
      }
    },
    tick(m, s) {
      if (s.t > 0.9 && s.t < 2.4 && Math.random() < s.dt * 40) m.add(part({ kind: pick(["spark", "dot"] as const), x: rand(0, s.w), y: -10, vy: rand(80, 200), vx: rand(-20, 20), size: rand(6, 14), color: pick(["#ffe08a", "#ffffff", "#ffc531"]), born: s.t, life: 2, twinkle: rand(8, 14), vr: 3 }));
    },
    under(m, ctx, s) {
      rays(ctx, s, 10, "#ffe08a", 0.6 * env(s.t, 0.35, 0.6, 2.1, 2.5), -s.t * 0.4);
    },
    idle: (s) => ({ r: Math.sin(s.t * 5) * 4, y: Math.sin(s.t * 10) * 3 }),
  },
  // Shocked: a white flash, the chat jolts, speed lines close in, and little ghosts float past.
  boo: {
    glow: "#c9c3ff",
    dim: 0.24,
    start(m) {
      const s = scene0(m);
      for (let i = 0; i < 5; i++) {
        const left = i % 2 === 0;
        const size = rand(64, 104);
        m.add(part({ kind: "ghost", x: left ? -size : s.w + size, y: rand(s.h * 0.12, s.h * 0.85), vx: (left ? 1 : -1) * rand(0.42, 0.62) * s.w, vy: rand(-30, 30), size, color: "#ffffff", born: 0.5 + i * 0.22, life: 2.4, fadeIn: 0.2, fadeOut: 0.5, alpha: rand(0.75, 0.95) }));
      }
      for (let i = 0; i < 6; i++) m.add(part({ kind: "drop", x: s.cx + rand(-0.3, 0.3) * s.size, y: s.cy - s.size * 0.3, vx: rand(-260, 260), vy: rand(-520, -300), ay: 1400, size: rand(12, 18), color: "#7cc7ff", born: 0.42, life: 1.2, fadeIn: 0, toVel: true }));
    },
    under(m, ctx, s) {
      const a = env(s.t, 0.36, 0.42, 1.1, 1.5);
      if (a <= 0) return;
      // Speed lines closing in on it, drawn again every few frames so they flicker.
      const seed = Math.floor(s.t * 14);
      const R = Math.hypot(s.w, s.h);
      ctx.save();
      ctx.fillStyle = `rgba(30, 24, 52, ${0.22 * a})`;
      ctx.beginPath();
      for (let i = 0; i < 48; i++) {
        const r = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
        const f = r - Math.floor(r);
        const ang = (i / 48) * TAU + f * 0.12;
        const inner = s.size * (0.62 + f * 0.35);
        const wdt = 0.012 + f * 0.014;
        ctx.moveTo(s.cx + Math.cos(ang) * inner, s.cy + Math.sin(ang) * inner);
        ctx.lineTo(s.cx + Math.cos(ang - wdt) * R, s.cy + Math.sin(ang - wdt) * R);
        ctx.lineTo(s.cx + Math.cos(ang + wdt) * R, s.cy + Math.sin(ang + wdt) * R);
        ctx.closePath();
      }
      ctx.fill();
      ctx.restore();
    },
    over(m, ctx, s) {
      const f = env(s.t, 0.36, 0.4, 0.42, 0.66);
      if (f > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.75 * f})`;
        ctx.fillRect(0, 0, s.w, s.h);
      }
    },
    idle: (s) => {
      const j = env(s.t, 0.38, 0.42, 0.9, 1.2);
      return { x: Math.sin(s.t * 60) * 7 * j, y: Math.cos(s.t * 47) * 4 * j, r: Math.sin(s.t * 33) * 3 * j, sx: 1 + j * 0.06, sy: 1 + j * 0.06 };
    },
  },
  // Cool: a sheen sweeps across the whole screen, the glasses flash, cool lights drift behind it.
  cool: {
    glow: "#7fe3ff",
    start(m) {
      const s = scene0(m);
      for (let i = 0; i < 22; i++) m.add(part({ kind: "bokeh", x: rand(0, s.w), y: rand(0, s.h), vx: rand(-14, 14), vy: rand(-30, -8), size: rand(14, 46), color: pick(["#7fe3ff", "#9fb7ff", "#c7a8ff", "#ffffff"]), born: rand(0.2, 0.7), life: 2.4, fadeIn: 0.5, fadeOut: 0.6, alpha: rand(0.25, 0.55), under: true }));
    },
    over(m, ctx, s) {
      // The sheen: a band of light crossing the screen on a slant.
      const u = (s.t - 0.55) / 0.75;
      if (u > 0 && u < 1) {
        ctx.save();
        ctx.translate(s.w / 2, s.h / 2);
        ctx.rotate(-0.42);
        const span = Math.hypot(s.w, s.h);
        const x = lerp(-span * 0.8, span * 0.8, easeInOut(u));
        const band = Math.max(120, s.w * 0.32);
        const g = ctx.createLinearGradient(x - band, 0, x + band, 0);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(0.5, "rgba(255,255,255,0.55)");
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - band, -span, band * 2, span * 2);
        ctx.restore();
      }
      // The glint on the glasses, twice, with a lens flare thrown down the screen.
      const gx = s.cx - s.size * 0.12;
      const gy = s.cy - s.size * 0.14;
      for (const at of [0.95, 1.75]) {
        const g = Math.exp(-(((s.t - at) * 6) ** 2));
        if (g < 0.02) continue;
        ctx.save();
        ctx.globalAlpha = g;
        ctx.translate(gx, gy);
        ctx.rotate(s.t * 2);
        ctx.scale((s.size / 180) * (0.6 + g), (s.size / 180) * (0.6 + g));
        ctx.shadowColor = "#bff4ff";
        ctx.shadowBlur = 20;
        ctx.fillStyle = "#ffffff";
        ctx.fill(shapes().spark);
        ctx.restore();
        ctx.save();
        for (const [d, r, c] of [[90, 14, "#7fe3ff"], [170, 30, "#c7a8ff"], [260, 9, "#ffffff"], [380, 48, "#7fb6ff"]] as const) {
          ctx.globalAlpha = g * 0.22;
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(gx - d * 0.55, gy + d, r, 0, TAU);
          ctx.fill();
        }
        ctx.restore();
      }
    },
    idle: (s) => ({ r: Math.sin(s.t * 2.6) * 3, y: Math.sin(s.t * 5.2) * 3, sx: 1, sy: 1 }),
  },
};

// Plays a Plus sticker's moment from the element it is drawn in (in the message whose id is `message`). Returns a stop that fades it out early. Calls onDone when it
// is over (played out, stopped, or the page went to the background).
export function playPlusMoment(id: string, message: string, el: HTMLElement, onDone: () => void): () => void {
  const kind = momentOf(id);
  if (!kind) {
    onDone();
    return () => {};
  }
  const m = new Moment(id, kind, message, el, onDone);
  return () => m.cancel();
}

// Starts the large frames loading, so the moment opens on them.
export function warmPlusMoment(id: string): void {
  const img = new Image();
  img.decoding = "async";
  img.src = bigStickerSrc(id);
}

