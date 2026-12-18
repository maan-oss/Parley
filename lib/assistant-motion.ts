// How Parley AI's bird moves (components/parley/assistant-face.tsx; the app's AssistantMotion.kt is a line-for-line copy, so
// both move it the same). Each painted pose is cut into layers (scripts/assistant-rig.py): the body, the scarf's tail, the head
// with its eyes, the crest of feathers on top, and in some poses the wing that taps or waves and the sparkle of a letter.
// `motion` says where each one is at a moment: plain sums of slow waves and short bumps, the same on every screen and device.
//
// Idle: it breathes, blinks (now and then twice), tilts its head one way and the other, its scarf flutters in a breeze, its
// crest bobs a beat behind its head, and every so often it gives a little hop. Thinking: it sways, its eyes look up and blink,
// its wing taps its chin in bursts and three thought dots rise beside its head. Happy: it hops again and again, waving its
// letter, the sparkle beside the letter pulsing.

export type Mood = "idle" | "thinking" | "happy";
export type LayerName = "base" | "tail" | "head" | "crest" | "arm" | "sparkle";

export type Eye = { cx: number; cy: number; rx: number; ry: number; lid: string };
export type Rig = { w: number; h: number; layers: LayerName[]; pivots: Partial<Record<LayerName, [number, number]>>; eyes: Eye[]; plate: [number, number, number, number] };

// Sizes in the painting's own pixels (each pose is a picture of w × h); written by scripts/assistant-rig.py.
export const RIGS: Record<Mood, Rig> = {
  idle: { w: 444, h: 480, layers: ["base", "tail", "head", "crest"], pivots: { head: [262, 244], crest: [240, 50], tail: [136, 212] }, eyes: [{ cx: 216, cy: 142.5, rx: 12.5, ry: 15, lid: "#fddcb5" }, { cx: 336.5, cy: 133, rx: 11.5, ry: 13.5, lid: "#fcd8ad" }], plate: [118, -8, 410, 284] },
  thinking: { w: 432, h: 480, layers: ["base", "tail", "head", "crest", "arm"], pivots: { head: [255, 248], crest: [225, 50], tail: [138, 228], arm: [396, 302] }, eyes: [{ cx: 229, cy: 143, rx: 19, ry: 21, lid: "#fddab2" }, { cx: 332, cy: 107, rx: 15, ry: 17, lid: "#fbd7ad" }], plate: [110, 0, 412, 302] },
  happy: { w: 480, h: 470, layers: ["base", "tail", "head", "crest", "arm", "sparkle"], pivots: { head: [240, 248], crest: [210, 50], tail: [130, 222], arm: [384, 276], sparkle: [398, 104] }, eyes: [], plate: [100, -4, 404, 300] },
};

// Where the thinking pose's three thought dots sit, smallest first, in its own pixels.
export const DOTS: [number, number, number][] = [
  [372, 76, 9],
  [398, 44, 13],
  [432, 6, 18],
];
export const DOT_FILL = "#FBF3E4";
export const DOT_LINE = "#8C6A4F";
export const LASH = "#3A2A22";

// rot in degrees (clockwise), tx/ty in the painting's pixels, sx/sy as scales; about the layer's pivot (the body's is its feet).
export type Move = { rot: number; tx: number; ty: number; sx: number; sy: number; o: number };
export type Pose = { body: Move; head: Move; crest: Move; tail: Move; arm: Move; sparkle: Move; lids: number[]; dots: { s: number; o: number; dy: number }[] };

const still = (): Move => ({ rot: 0, tx: 0, ty: 0, sx: 1, sy: 1, o: 1 });
const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const wave = (t: number, period: number, phase = 0) => Math.sin((2 * Math.PI * t) / period + phase);
// Up and back down once, from `at` for `d` seconds.
const bump = (u: number, at: number, d: number) => (u < at || u > at + d ? 0 : Math.sin((Math.PI * (u - at)) / d));
// On from `a` to `b`, easing in and out over `e` seconds.
const hold = (u: number, a: number, b: number, e = 0.45) => smooth((u - a) / e) * (1 - smooth((u - b) / e));
// An eye shutting fast and opening a little slower, starting at `at`.
const blink = (u: number, at: number) => (u < at ? 0 : u < at + 0.06 ? (u - at) / 0.06 : u < at + 0.16 ? 1 - (u - at - 0.06) / 0.1 : 0);
const blinks = (u: number, ats: number[]) => Math.max(0, ...ats.map((at) => blink(u, at)));

export function motion(mood: Mood, t: number): Pose {
  const p: Pose = { body: still(), head: still(), crest: still(), tail: still(), arm: still(), sparkle: still(), lids: [0, 0], dots: [] };
  const h = RIGS[mood].h;
  if (mood === "idle") {
    const u = t % 12;
    const b = wave(t, 3.2);
    const pre = bump(u, 9.9, 0.26), air = bump(u, 10.16, 0.5), land = bump(u, 10.66, 0.24);
    p.body.ty = -0.075 * h * air;
    p.body.sy = 1 + 0.016 * b - 0.07 * pre + 0.04 * air - 0.06 * land;
    p.body.sx = 1 - 0.01 * b + 0.06 * pre - 0.03 * air + 0.05 * land;
    p.body.rot = 0.8 * wave(t, 5.3);
    p.head.rot = -5 * hold(u, 1.2, 3.6) + 4 * hold(u, 6.2, 8.2) + 0.8 * wave(t, 3.2, -0.6);
    p.head.ty = h * (-0.006 * wave(t, 3.2, -0.5) + 0.014 * land - 0.01 * pre);
    p.crest.rot = 2.4 * wave(t, 1.6) - 14 * bump(u, 10.2, 0.45) + 8 * bump(u, 10.65, 0.35) + 6 * (bump(u, 1.2, 0.6) - bump(u, 3.6, 0.6)) - 5 * (bump(u, 6.2, 0.6) - bump(u, 8.2, 0.6));
    p.tail.rot = 6 * wave(t, 1.25) + 3 * wave(t, 0.47, 1.3) + 14 * air;
    p.tail.sx = 1 + 0.04 * wave(t, 0.9);
    const shut = blinks(u, [2.4, 5.5, 5.74, 8.9, 11.6]);
    p.lids = [shut, shut];
  } else if (mood === "thinking") {
    const u = t % 8;
    const b = wave(t, 3.6);
    p.body.rot = 1.6 * wave(t, 4);
    p.body.sy = 1 + 0.012 * b;
    p.body.sx = 1 - 0.008 * b;
    p.head.rot = -1.5 + 2 * wave(t, 4, 0.6);
    p.head.ty = -0.005 * h * b;
    p.crest.rot = 5 * wave(t, 2.2) + 3 * wave(t, 0.9, 1);
    p.tail.rot = 3.5 * wave(t, 1.6) + 1.5 * wave(t, 0.6, 0.7);
    const tapping = hold(u, 0.8, 3.0, 0.2) + hold(u, 4.6, 6.4, 0.2);
    p.arm.rot = 4 * tapping * Math.max(0, wave(t, 0.38)) ** 1.5;
    const shut = blinks(u, [1.9, 4.3, 6.9]);
    p.lids = [shut, shut];
    p.dots = DOTS.map((_, i) => {
      const q = (((t / 1.5 - i * 0.18) % 1) + 1) % 1;
      return { s: 0.6 + 0.4 * smooth(q / 0.35), o: smooth(q / 0.25) * (1 - smooth((q - 0.7) / 0.3)), dy: -0.012 * h * q };
    });
  } else {
    const u = t % 2.4;
    const pre = bump(u, 0, 0.18), air = bump(u, 0.18, 0.46), land = bump(u, 0.64, 0.2);
    p.body.ty = -0.09 * h * air;
    p.body.sy = 1 - 0.07 * pre + 0.05 * air - 0.07 * land;
    p.body.sx = 1 + 0.06 * pre - 0.03 * air + 0.06 * land;
    p.head.rot = 4 * wave(t, 1.2);
    p.head.ty = h * (0.012 * land - 0.01 * pre);
    p.crest.rot = -16 * air + 10 * land + 3 * wave(t, 0.6);
    p.tail.rot = 8 * wave(t, 0.7) + 16 * air;
    p.arm.rot = 4.5 * wave(t, 0.6) - 3 * air;
    const pulse = Math.abs(wave(t, 0.6));
    p.sparkle.sx = p.sparkle.sy = 0.85 + 0.3 * smooth(pulse);
    p.sparkle.o = 0.7 + 0.3 * pulse;
  }
  return p;
}
