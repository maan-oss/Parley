// How an envelope moves, sounds, and what flies out of it. Its place is numbers on its own element (letter.css), eased here frame by frame, so
// a finger can hold it anywhere on the way (gift-stage.tsx) as well as a clock.
export type Pose = Partial<Record<"turn" | "flap" | "card" | "crack" | "wax" | "mark", number>>;
export const ease = {
  io: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  out: (x: number) => 1 - (1 - x) ** 3,
  in: (x: number) => x * x * x,
  back: (x: number) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2,
};
export function setPose(el: HTMLElement | null, p: Pose) {
  if (!el) return;
  for (const [k, v] of Object.entries(p)) el.style.setProperty(`--${k}`, String(Math.round(v * 1e4) / 1e4));
  if (p.flap !== undefined) el.toggleAttribute("data-open", p.flap > 0.51);
}
export function readPose(el: HTMLElement, k: keyof Pose): number {
  return Number(getComputedStyle(el).getPropertyValue(`--${k}`)) || 0;
}
// Eased to a pose; done when it is there, or at once when motion is off.
export function moveTo(el: HTMLElement | null, to: Pose, ms: number, by: (x: number) => number = ease.io): Promise<void> {
  return new Promise((done) => {
    if (!el) return done();
    const from = Object.fromEntries(Object.keys(to).map((k) => [k, readPose(el, k as keyof Pose)]));
    if (ms <= 0) return setPose(el, to), done();
    const began = performance.now();
    const tick = (now: number) => {
      const x = Math.min(1, Math.max(0, (now - began) / ms));
      const e = by(x);
      setPose(el, Object.fromEntries(Object.entries(to).map(([k, v]) => [k, from[k] + (v - from[k]) * e])));
      if (x < 1 && el.isConnected) requestAnimationFrame(tick);
      else done();
    };
    requestAnimationFrame(tick);
  });
}
// Opened by how far it has been pulled, from 0 to 1: the wax goes first, then the flap, then the card.
export const pulled = (x: number): Pose => {
  const part = (a: number, b: number) => ease.io(Math.min(1, Math.max(0, (x - a) / (b - a))));
  return { crack: part(0.12, 0.42), flap: part(0.2, 0.58), card: part(0.5, 1) };
};

// ----- Sounds -----
type Sound = "turn" | "slide" | "crack" | "thump" | "pop";
let ctx: AudioContext | null = null;
const kept = new Map<Sound, Promise<AudioBuffer | null>>();
const load = (s: Sound) => {
  let hit = kept.get(s);
  if (!hit) kept.set(s, (hit = fetch(`/letters/s/${s}.m4a?v=1`).then((r) => r.arrayBuffer()).then((b) => ctx!.decodeAudioData(b)).catch(() => null)));
  return hit;
};
// Begun by a tap, as a browser asks: the first one makes them ready.
export function readySounds() {
  if (typeof AudioContext === "undefined") return;
  ctx ??= new AudioContext();
  void ctx.resume().catch(() => undefined);
  for (const s of ["turn", "slide", "crack", "thump", "pop"] as const) void load(s);
}
export function sound(s: Sound, loud = 0.5) {
  const c = ctx;
  if (!c || c.state !== "running") return;
  void load(s).then((b) => {
    if (!b) return;
    const n = c.createBufferSource();
    const g = c.createGain();
    g.gain.value = loud;
    n.buffer = b;
    n.connect(g).connect(c.destination);
    n.start();
  });
}

// ----- What flies out -----
export const BURST_COLOURS: Record<string, readonly string[]> = {
  confetti: ["#ef5b4c", "#f6c445", "#3f7ff0", "#37b679", "#e987b6", "#8a5ed6"],
  petals: ["#f4a9b8", "#f7c6cf", "#ee8aa0", "#fbdde2"],
  hearts: ["#d5304a", "#ef6d86", "#f7a8b8"],
  stars: ["#f2b632", "#f7d77a", "#fff0bd", "#e58f2a"],
  bubbles: ["#7cc3ee", "#b5dff7", "#9ad0c9", "#d9c6f3"],
  snow: ["#ffffff", "#e6f1fb", "#cfe3f5"],
  gold: ["#d9a441", "#f5d27a", "#fff1c2", "#b98529"],
  balloons: ["#ef5b4c", "#f6c445", "#3f7ff0", "#37b679", "#e987b6"],
};
const chance = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7 + 9.2) * 43758.5453; return x - Math.floor(x); };
export const BURST_SECONDS = 4.2;
// One moment of it, `t` seconds in, thrown from (ox, oy) on a screen w by h. The app draws the same (LetterArt.kt).
export function drawBurst(g: CanvasRenderingContext2D, kind: string, w: number, h: number, ox: number, oy: number, t: number) {
  const tones = BURST_COLOURS[kind] ?? BURST_COLOURS.confetti;
  const n = kind === "balloons" ? 16 : kind === "gold" ? 130 : kind === "bubbles" ? 46 : 84;
  const up = kind === "balloons" || kind === "bubbles";
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [chance(i, 1), chance(i, 2), chance(i, 3), chance(i, 4)];
    const s = Math.max(0, t - a * (up ? 0.7 : 0.12));
    if (s <= 0) continue;
    const air = (1 - Math.exp(-3 * s)) / 3;
    const dir = -Math.PI / 2 + (b - 0.5) * (up ? 1.7 : 2.5);
    const v = (up ? 260 : 640) + c * (up ? 260 : 820);
    const x = ox + Math.cos(dir) * v * air + Math.sin(s * (1.2 + 2 * e) + i) * (kind === "snow" || kind === "petals" || up ? 22 : 9) * Math.min(1, s);
    const y = oy + Math.sin(dir) * v * air + (up ? -(120 + 130 * e) * s : (kind === "snow" ? 60 : kind === "petals" ? 95 : 190) * (0.7 + 0.6 * e) * s * s * (kind === "snow" || kind === "petals" ? 0.55 : 0.62));
    const fade = Math.min(1, Math.max(0, (BURST_SECONDS - t) / 0.9)) * Math.min(1, s / 0.08);
    if (y > h + 60 || y < -160 || fade <= 0) continue;
    const size = (kind === "gold" ? 1.2 + 3 * e : kind === "balloons" ? 17 + 9 * e : kind === "bubbles" ? 6 + 15 * e : kind === "snow" ? 2.4 + 4 * e : 6 + 5 * e) * Math.min(1.25, Math.max(0.8, w / 420));
    g.save();
    g.globalAlpha = fade * (kind === "gold" ? 0.6 + 0.4 * Math.sin(i + s * 15) : 1);
    drawOne(g, kind, x, y, size, tones[i % tones.length], i, s, a, c);
    g.restore();
  }
}

// One piece, `s` seconds into its fall, at (x, y).
export function drawOne(g: CanvasRenderingContext2D, kind: string, x: number, y: number, size: number, tone: string, i: number, s: number, a = chance(i, 1), c = chance(i, 3)) {
  const fade = g.globalAlpha;
  g.save();
  g.translate(x, y);
  g.fillStyle = g.strokeStyle = tone;
  const spin = i + s * (2 + 5 * c) * (i % 2 ? 1 : -1);
  if (kind === "confetti") {
    g.rotate(spin);
    g.scale(1, Math.cos(s * (5 + 6 * a) + i));
    if (i % 3) g.fillRect(-size * 0.75, -size * 0.42, size * 1.5, size * 0.84);
    else { g.beginPath(); g.arc(0, 0, size * 0.58, 0, 7); g.fill(); }
  } else if (kind === "petals") {
    g.rotate(spin * 0.5);
    g.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(s * 2.4 + i)));
    g.beginPath(); g.moveTo(0, -size); g.bezierCurveTo(size, -size * 0.7, size * 0.8, size * 0.7, 0, size); g.bezierCurveTo(-size * 0.8, size * 0.7, -size, -size * 0.7, 0, -size); g.fill();
  } else if (kind === "hearts") {
    g.rotate(Math.sin(s * 2 + i) * 0.5); g.scale(size * 0.95, size * 0.95);
    g.beginPath(); g.moveTo(0, 0.95); g.bezierCurveTo(-1.5, -0.05, -1.05, -1.1, -0.42, -0.86); g.bezierCurveTo(-0.16, -0.76, 0, -0.5, 0, -0.42); g.bezierCurveTo(0, -0.5, 0.16, -0.76, 0.42, -0.86); g.bezierCurveTo(1.05, -1.1, 1.5, -0.05, 0, 0.95); g.fill();
  } else if (kind === "stars") {
    g.rotate(spin * 0.6); g.beginPath();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? size * 0.46 : size * 1.05; const q = (k * Math.PI) / 5 - Math.PI / 2; g[k ? "lineTo" : "moveTo"](Math.cos(q) * r, Math.sin(q) * r); }
    g.closePath(); g.fill();
  } else if (kind === "bubbles") {
    g.globalAlpha *= 0.28; g.beginPath(); g.arc(0, 0, size, 0, 7); g.fill();
    g.globalAlpha = fade * 0.9; g.lineWidth = 1.5; g.stroke();
    g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, size * 0.68, -2.6, -1.7); g.stroke();
  } else if (kind === "balloons") {
    g.rotate(Math.sin(s * 1.6 + i) * 0.12);
    g.globalAlpha = fade * 0.55; g.strokeStyle = "#6b5a4c"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, size * 1.3); g.quadraticCurveTo(size * 0.4, size * 2.2, 0, size * 3.1); g.stroke();
    g.globalAlpha = fade * 0.94; g.beginPath(); g.moveTo(0, size * 1.28); g.bezierCurveTo(-size * 1.5, size * 0.3, -size * 1.05, -size * 1.2, 0, -size * 1.2); g.bezierCurveTo(size * 1.05, -size * 1.2, size * 1.5, size * 0.3, 0, size * 1.28); g.fill();
    g.beginPath(); g.moveTo(0, size * 1.2); g.lineTo(-size * 0.16, size * 1.46); g.lineTo(size * 0.16, size * 1.46); g.fill();
    g.globalAlpha = fade * 0.5; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(-size * 0.42, -size * 0.55, size * 0.13, size * 0.3, 0.5, 0, 7); g.fill();
  } else { g.beginPath(); g.arc(0, 0, size, 0, 7); g.fill(); }
  g.restore();
}
