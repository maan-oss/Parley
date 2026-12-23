// The streak's plants, drawn from numbers (native/android ui/chats/Plants.kt has the same ones): flat shapes, each leaf and petal
// in two tones with its vein, on a 200 by 200 sheet with the ground at 100, 178. `day` is how old the plant is, 1 to 21, and may
// fall between two days while it grows.
export interface PlantShape {
  d: string;
  fill?: string;
  stroke?: string;
  w?: number;
}
export const PLANTS = ["tulip", "bell", "cactus", "lotus", "sunflower"] as const;
export type PlantKind = (typeof PLANTS)[number];
// Each plant's sky: its top and its glow.
export const SKIES: Record<PlantKind | "ice", [string, string]> = {
  tulip: ["#e8683a", "#ffd79a"],
  bell: ["#7a63c9", "#dccdf7"],
  cactus: ["#3f8f6b", "#cdeac0"],
  lotus: ["#d0577f", "#ffd3cf"],
  sunflower: ["#d9921e", "#ffe9a3"],
  ice: ["#5b95c9", "#d6ebf8"],
};

const clamp = (n: number) => Math.min(1, Math.max(0, n));
// How far something that begins on day `a` and is whole on day `b` has come.
const span = (day: number, a: number, b: number) => {
  const p = clamp((day - a) / (b - a));
  return p * p * (3 - 2 * p);
};
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const n = (v: number) => v.toFixed(2);

type Tones = [base: string, light: string, vein: string];
const LEAF: Tones = ["#5b9a4c", "#7fbc63", "#417a39"];
const DEEP: Tones = ["#4a8a45", "#6bab58", "#356b34"];

export function plantShapes(kind: PlantKind, day: number): PlantShape[] {
  const out: PlantShape[] = [];
  // A leaf (or a petal) from its foot at x, y, pointing `deg` up from the right, `len` long and `wide` across, its tip bent by `bend`.
  const blade = (x: number, y: number, deg: number, len: number, wide: number, [base, light, vein]: Tones, bend = 0, veined = true) => {
    if (len < 2.5) return;
    const a = (-deg * Math.PI) / 180;
    const at = (u: number, v: number) => `${n(x + u * Math.cos(a) - v * Math.sin(a))} ${n(y + u * Math.sin(a) + v * Math.cos(a))}`;
    const h = wide / 2;
    const tip = at(len, -bend);
    out.push({ d: `M${at(0, 0)}C${at(len * 0.18, -h * 1.25)} ${at(len * 0.72, -h * 1.35 - bend * 0.5)} ${tip}C${at(len * 0.78, h * 1.2 - bend * 0.5)} ${at(len * 0.22, h * 1.3)} ${at(0, 0)}Z`, fill: base });
    out.push({ d: `M${at(0, 0)}C${at(len * 0.18, -h * 1.25)} ${at(len * 0.72, -h * 1.35 - bend * 0.5)} ${tip}C${at(len * 0.66, -bend * 0.42)} ${at(len * 0.3, -h * 0.1)} ${at(0, 0)}Z`, fill: light });
    if (veined) out.push({ d: `M${at(len * 0.08, 0)}C${at(len * 0.3, -h * 0.1)} ${at(len * 0.6, -bend * 0.4)} ${at(len * 0.84, -bend * 0.72)}`, stroke: vein, w: Math.max(0.7, wide * 0.045) });
  };
  const line = (d: string, stroke: string, w: number) => out.push({ d, stroke, w });
  const oval = (x: number, y: number, rx: number, ry: number, fill: string) => out.push({ d: `M${n(x - rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 1 ${n(x + rx)} ${n(y)}A${n(rx)} ${n(ry)} 0 1 1 ${n(x - rx)} ${n(y)}Z`, fill });
  const G = 178;
  const young = mix(0.42, 1, span(day, 0, 9));

  if (kind === "cactus") {
    const tall = mix(26, 84, span(day, 0, 14));
    const wide = mix(24, 46, span(day, 0, 12));
    const pad = (x: number, foot: number, w: number, h: number, t: Tones) => {
      const r = Math.min(w, h) / 2;
      out.push({ d: `M${n(x - r)} ${n(foot)}L${n(x - r)} ${n(foot - h + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + r)} ${n(foot - h + r)}L${n(x + r)} ${n(foot)}Z`, fill: t[0] });
      out.push({ d: `M${n(x - r)} ${n(foot)}L${n(x - r)} ${n(foot - h + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(foot - h)}L${n(x - r * 0.18)} ${n(foot)}Z`, fill: t[1] });
      for (const k of [-0.45, 0, 0.45]) line(`M${n(x + r * k)} ${n(foot - 3)}L${n(x + r * k)} ${n(foot - h + r * (1.05 - 0.25 * (1 - Math.abs(k) * 2)))}`, t[2], 1.2);
    };
    const arm = (side: number, from: number, grown: number) => {
      if (grown < 0.03) return;
      const x = 100 + side * (wide / 2 - 3);
      const reach = 17 * grown;
      const up = 27 * grown;
      line(`M${n(x)} ${n(from)}L${n(x + side * reach)} ${n(from)}`, LEAF[0], 14 * mix(0.5, 1, grown));
      line(`M${n(x + side * reach)} ${n(from)}L${n(x + side * reach)} ${n(from - up)}`, LEAF[0], 14 * mix(0.5, 1, grown));
      line(`M${n(x + side * reach - 2.6)} ${n(from - 1)}L${n(x + side * reach - 2.6)} ${n(from - up)}`, LEAF[1], 4 * grown);
    };
    arm(-1, G - tall * 0.4, span(day, 7, 13));
    arm(1, G - tall * 0.56, span(day, 10, 16));
    pad(100, G, wide, tall, LEAF);
    const bloom = span(day, 11, 20);
    const pink: Tones = ["#e2557c", "#f58aa3", "#b93a60"];
    for (const deg of [150, 30, 120, 60, 90]) blade(100, G - tall + 3, deg, 25 * bloom, 15 * bloom, pink, 0, deg === 90);
    const side = span(day, 16, 21);
    for (const deg of [135, 45, 90]) blade(100 - wide / 2 + 3 - 17, G - tall * 0.4 - 32, deg, 13 * side, 9 * side, pink, 0, false);
    if (bloom > 0.5) oval(100, G - tall + 1, 4 * bloom, 2.6 * bloom, "#ffd66e");
    return out;
  }

  if (kind === "lotus") {
    const pad = mix(20, 52, span(day, 0, 8));
    oval(100, G - 4, pad, pad * 0.24, DEEP[0]);
    oval(100 - pad * 0.1, G - 6, pad * 0.82, pad * 0.17, DEEP[1]);
    const second = span(day, 4, 11);
    if (second > 0.03) oval(100 + pad * 0.78, G + 3, 22 * second, 6 * second, LEAF[0]);
    const h = mix(4, 16, span(day, 3, 9));
    const size = mix(0.12, 1, span(day, 3, 16));
    const open = span(day, 9, 21);
    const cy = G - 6 - h;
    const back: Tones = ["#d9587f", "#ec84a0", "#b23f66"];
    const front: Tones = ["#ee86a4", "#fbb6c4", "#cf5d82"];
    if (day > 3) {
      line(`M100 ${G - 6}L100 ${n(cy)}`, LEAF[0], 5);
      for (const [k, t, len, w] of [[1, back, 58, 22], [0.62, front, 50, 21], [0.24, back, 46, 20]] as const)
        for (const s of [-1, 1]) blade(100, cy + 3, 90 + s * 78 * k * mix(0.24, 1, open), len * size * (k === 1 ? mix(0.8, 1, open) : 1), w * size, t, s * 3 * k * size, k < 1);
      blade(100, cy + 3, 90, 48 * size, 22 * size, front);
      for (const s of [-1, 1]) blade(100, cy + 4, 90 + s * 34 * mix(0.4, 1, open), 33 * size, 18 * size, front, s * 2 * size);
    }
    return out;
  }

  // The rest stand on a stem with leaves at its foot.
  const tall = mix(20, kind === "sunflower" ? 96 : 66, span(day, 0, 13));
  const lean = kind === "bell" ? 5 : 0;
  const top = { x: 100 + lean, y: G - tall };
  const head = span(day, 4, 15);
  const open = span(day, 10, 21);
  const petals = () => {
    if (day <= 4) return;
    if (kind === "tulip") {
      const back: Tones = ["#cf4163", "#e2607c", "#a92f50"];
      const front: Tones = ["#e85f7f", "#f98ea1", "#c3436a"];
      const s = head;
      const small = span(day, 13, 19);
      for (const side of [-1, 1]) {
        if (small < 0.03) continue;
        const x = top.x + side * 23 * small;
        const y = top.y + 12;
        line(`M${n(top.x)} ${n(top.y + 26)}Q${n(top.x + side * 17 * small)} ${n(top.y + 25)} ${n(x)} ${n(y)}`, LEAF[0], 3.4);
        blade(x, y + 1, 90 - side * 16, 25 * small, 14 * small, back, 0, false);
        blade(x, y + 1, 90 + side * 6, 24 * small, 13 * small, front);
      }
      for (const k of [-1, 1]) blade(top.x, top.y + 4, 90 + k * mix(8, 25, open), 50 * s, 26 * s, back, k * 4 * s);
      blade(top.x, top.y + 4, 90, 55 * s, 25 * s, back, 0, false);
      for (const k of [-1, 1]) blade(top.x, top.y + 6, 90 + k * mix(4, 13, open), 46 * s, 25 * s, front, k * -4 * s);
      for (const k of [-1, 1]) blade(top.x, top.y + 8, 90 + k * 40, 19 * s, 11 * s, LEAF, k * 3, false);
    } else if (kind === "bell") {
      const lilac: Tones = ["#7f66cf", "#a68fe6", "#5e47ab"];
      const pale: Tones = ["#a893ea", "#cabcf7", "#7b64c8"];
      const s = head;
      for (const k of [-1, 1]) blade(top.x, top.y + 6, 90 + k * mix(5, 34, open), 50 * s * mix(0.7, 1, open), 20 * s, lilac, k * 7 * s * open);
      blade(top.x, top.y + 6, 90, 52 * s * mix(0.75, 1, open), 21 * s, pale);
      // The green sheath it comes out of, drawing back as it opens.
      for (const k of [-1, 1]) blade(top.x + k * 2, top.y + 12, 90 + k * mix(12, 38, open), 52 * s * mix(1, 0.72, open), 19 * s, k < 0 ? LEAF : DEEP, k * -8 * s);
    } else {
      const gold: Tones = ["#e9a01f", "#fcc648", "#c47e12"];
      const under: Tones = ["#d3871a", "#e9a834", "#b26f10"];
      const r = 17 * head;
      const len = 25 * head * mix(0.35, 1, open);
      const c = { x: top.x, y: top.y - 4 };
      for (let i = 0; i < 14; i++) blade(c.x, c.y, (i * 360) / 14 + 13, r + len * 0.94, 13 * head, under, 0, false);
      for (let i = 0; i < 14; i++) blade(c.x, c.y, (i * 360) / 14, r + len, 13.5 * head, gold, 0, false);
      oval(c.x, c.y, r, r, "#5a3a20");
      oval(c.x, c.y, r * 0.68, r * 0.68, "#744c29");
      for (let i = 0; i < 22; i++) {
        const q = r * 0.92 * Math.sqrt((i + 0.6) / 22);
        const w = i * 2.39996;
        oval(c.x + q * Math.cos(w), c.y + q * Math.sin(w), 1.15 * head, 1.15 * head, "#e0a34a");
      }
    }
  };
  line(`M100 ${G}Q${n(100 - lean)} ${n(G - tall * 0.5)} ${n(top.x)} ${n(top.y + 3)}`, LEAF[0], mix(4.5, 7.5, young));
  line(`M${n(100 - 1.4)} ${G - 2}Q${n(98.6 - lean)} ${n(G - tall * 0.5)} ${n(top.x - 1.4)} ${n(top.y + 6)}`, LEAF[1], mix(1.4, 2.4, young));
  // Its first two leaves open at its tip, and are the ones at its foot once it has grown past them.
  const low = span(day, 3, 10);
  const first = mix(0.7, 1.05, span(day, 0, 4));
  if (kind === "sunflower") {
    for (const [side, y, l] of [[-1, 0.3, 44], [1, 0.46, 42]] as const) {
      const len = mix(32 * first, l, low);
      blade(mix(top.x, 100, low), mix(top.y + 2, G - tall * y, low), side > 0 ? mix(34, 24, low) : mix(148, 156, low), len, mix(17 * first, 23, low), side > 0 ? LEAF : DEEP, side * mix(-3, -5, low));
    }
    for (const [side, y, l] of [[-1, 0.62, 28], [1, 0.74, 24]] as const) {
      const g = span(day, 3 + y * 6, 9 + y * 8);
      blade(100, G - tall * y, side > 0 ? 24 : 156, l * g, 23 * g * (l / 44), side > 0 ? LEAF : DEEP, side * -5 * g);
    }
  } else {
    for (const side of [-1, 1]) {
      const len = mix(32 * first, 58, low);
      blade(mix(top.x, 100, low), mix(top.y + 2, G - 3, low), side > 0 ? mix(34, 28, low) : mix(148, 152, low), len, mix(17 * first, 25, low), side > 0 ? LEAF : DEEP, side * mix(-3, -9, low));
    }
    if (kind === "bell") blade(100, G - 6, 118, 50 * span(day, 5, 12), 16 * span(day, 5, 12), LEAF, 8 * span(day, 5, 12));
  }
  petals();
  return out;
}
