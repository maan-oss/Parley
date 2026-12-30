// How an envelope moves, sounds, and what flies out of it. Its place is a handful of numbers, eased here frame by frame, so
// a finger can hold it anywhere on the way (gift-stage.tsx) as well as a clock.
export type Pose = Partial<Record<"turn" | "flap" | "card" | "crack" | "wax" | "mark" | "lift", number>>;
export const ease = {
  io: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  out: (x: number) => 1 - (1 - x) ** 3,
  in: (x: number) => x * x * x,
  back: (x: number) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2,
};
// Where each envelope is now. Kept here and not read back from the page, and each number is set on the one part it moves: set on the envelope
// itself, every frame would have the browser work out the whole of it and its card again.
const poses = new WeakMap<HTMLElement, Record<keyof Pose, number>>();
const REST: Record<keyof Pose, number> = { turn: 0, flap: 0, card: 0, crack: 0, wax: 1, mark: 0, lift: 0 };
const parts = (el: HTMLElement, name: string, set: (s: CSSStyleDeclaration) => void) => { for (const x of el.getElementsByClassName(name)) set((x as HTMLElement).style); };
const r = (v: number) => Math.round(v * 1e4) / 1e4;
export function setPose(el: HTMLElement | null, p: Pose) {
  if (!el) return;
  const at = { ...(poses.get(el) ?? REST), ...p };
  poses.set(el, at);
  if (p.turn !== undefined) parts(el, "letter-turn", (s) => { s.transform = `rotateY(${r(at.turn * 180)}deg)`; });
  if (p.flap !== undefined) {
    parts(el, "letter-flap", (s) => { s.transform = `perspective(calc(var(--w) * 3.4)) rotateX(${r(at.flap * 180)}deg)`; });
    parts(el, "letter-shade", (s) => { s.opacity = String(r(Math.max(0, 1 - at.flap * 2.4))); });
    if (el.hasAttribute("data-open") !== at.flap > 0.5) el.toggleAttribute("data-open", at.flap > 0.5);
  }
  if (p.card !== undefined) parts(el, "letter-card", (s) => { s.transform = `translateY(calc(var(--w) * ${r(at.card * -1.06)}))`; });
  if (p.crack !== undefined) {
    parts(el, "letter-wax-down", (s) => { s.translate = `0 ${r(at.crack * 5)}%`; s.rotate = `${r(at.crack * 2.5)}deg`; });
    if (el.hasAttribute("data-broken") !== at.crack > 0) el.toggleAttribute("data-broken", at.crack > 0);
  }
  if (p.wax !== undefined) parts(el, "letter-wax", (s) => { s.opacity = String(r(Math.min(1, at.wax * 2.5))); s.transform = `scale(${r(1.7 - 0.7 * at.wax)}) rotate(${r((1 - at.wax) * -14)}deg)`; });
  if (p.mark !== undefined) parts(el, "letter-mark", (s) => { s.opacity = String(r(at.mark * 0.68)); s.transform = `rotate(-8deg) scale(${r(1.5 - 0.5 * at.mark)})`; });
  if (p.lift !== undefined) parts(el, "letter-shadow", (s) => { s.opacity = String(r(1 - at.lift * 0.45)); s.transform = `translateY(calc(var(--w) * ${r(at.lift * 0.05)})) scale(${r(1 + at.lift * 0.05)})`; });
}
export const readPose = (el: HTMLElement, k: keyof Pose): number => (poses.get(el) ?? REST)[k];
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
// Opened by how far it has been pulled, from 0 to 1: the wax breaks across, the flap lifts with its half of it, then the card comes up.
export const pulled = (x: number): Pose => {
  const part = (a: number, b: number) => ease.io(Math.min(1, Math.max(0, (x - a) / (b - a))));
  return { crack: part(0.06, 0.2), flap: part(0.12, 0.62), card: part(0.5, 1) };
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

// ----- What drifts out -----
const TONES: Record<string, readonly string[]> = { petals: ["#e9bdb9", "#f3d8d2", "#d99a9a", "#faeae4"], snow: ["#ffffff", "#f3f6f8", "#e4ebf0"], gold: ["#d9a441", "#f0d48a", "#fff0c4", "#a9803c"] };
const chance = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7 + 9.2) * 43758.5453; return x - Math.floor(x); };
export const DUST_SECONDS = 4.6;
// One moment of it, `t` seconds in, let go from (ox, oy) on a screen w by h. The app draws the same (LetterArt.kt).
export function drawDust(g: CanvasRenderingContext2D, kind: string, w: number, h: number, ox: number, oy: number, t: number) {
  const tones = TONES[kind] ?? TONES.gold;
  const n = kind === "gold" ? 110 : kind === "snow" ? 60 : 34;
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [chance(i, 1), chance(i, 2), chance(i, 3), chance(i, 4)];
    const s = t - a * 0.35;
    if (s <= 0) continue;
    const air = (1 - Math.exp(-2.6 * s)) / 2.6;
    const dir = -Math.PI / 2 + (b - 0.5) * 2.3;
    const v = 260 + c * 620;
    const x = ox + (a - 0.5) * w * 0.4 + Math.cos(dir) * v * air + Math.sin(s * (1 + 1.4 * e) + i) * (kind === "gold" ? 7 : 20) * Math.min(1, s);
    const y = oy + Math.sin(dir) * v * air + (kind === "gold" ? 46 : 58) * (0.6 + 0.7 * e) * s * s * 0.6;
    const fade = Math.min(1, Math.max(0, (DUST_SECONDS - t) / 1.4)) * Math.min(1, s / 0.15);
    if (y > h + 30 || y < -60 || fade <= 0) continue;
    g.globalAlpha = fade * (kind === "gold" ? 0.45 + 0.45 * Math.sin(i + s * 9) : 0.92);
    if (g.globalAlpha <= 0.02) continue;
    g.fillStyle = tones[i % tones.length];
    if (kind === "petals") {
      const r = 6 + 5 * e;
      g.save();
      g.translate(x, y);
      g.rotate(i + s * (0.7 + 1.6 * c) * (i % 2 ? 1 : -1));
      g.scale(r, r * (0.35 + 0.65 * Math.abs(Math.cos(s * 1.9 + i))));
      g.beginPath(); g.moveTo(0, -1); g.bezierCurveTo(1, -0.7, 0.8, 0.7, 0, 1); g.bezierCurveTo(-0.8, 0.7, -1, -0.7, 0, -1); g.fill();
      g.restore();
    } else { g.beginPath(); g.arc(x, y, kind === "gold" ? 0.7 + 1.5 * e * e : 1.5 + 2.6 * e, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
}
