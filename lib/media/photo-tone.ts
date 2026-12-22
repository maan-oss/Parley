// The photo editor's filters: each a small set of adjustments made to the picture's own pixels, so what is seen is exactly what
// is sent, in every browser (a canvas's own `filter` isn't in all of them). `amount` is how much of it, 0 to 1.
export const TONES = ["bright", "vivid", "warm", "cool", "soft", "matte", "mono"] as const;
export type Tone = (typeof TONES)[number];

interface Mix {
  // Contrast and colour (1 leaves them), light (added, in 0-255), warmth (red up and blue down), how far black is lifted.
  contrast: number;
  colour: number;
  light: number;
  warmth: number;
  lift: number;
  // Stretches the picture's own darkest and lightest to the full range first, as an automatic fix does.
  levels?: boolean;
}
const MIX: Record<Tone, Mix> = {
  bright: { contrast: 1.04, colour: 1.1, light: 8, warmth: 0, lift: 0, levels: true },
  vivid: { contrast: 1.14, colour: 1.42, light: 2, warmth: 2, lift: 0 },
  warm: { contrast: 1.04, colour: 1.12, light: 4, warmth: 17, lift: 0 },
  cool: { contrast: 1.05, colour: 1.02, light: 3, warmth: -17, lift: 0 },
  soft: { contrast: 0.86, colour: 0.94, light: 12, warmth: 5, lift: 6 },
  matte: { contrast: 0.9, colour: 0.8, light: 0, warmth: 3, lift: 26 },
  mono: { contrast: 1.16, colour: 0, light: 2, warmth: 0, lift: 0 },
};

// The picture's darkest and lightest, leaving out half a percent at each end.
function levelsOf(d: Uint8ClampedArray): [number, number] {
  const counts = new Uint32Array(256);
  let n = 0;
  for (let i = 0; i < d.length; i += 64) {
    counts[(d[i] * 54 + d[i + 1] * 183 + d[i + 2] * 19) >> 8]++;
    n++;
  }
  const cut = n * 0.005;
  let lo = 0;
  let hi = 255;
  for (let sum = 0; lo < 90 && (sum += counts[lo]) < cut; ) lo++;
  for (let sum = 0; hi > 165 && (sum += counts[hi]) < cut; ) hi--;
  return [lo, hi];
}

function toneInto(ctx: CanvasRenderingContext2D, w: number, h: number, tone: Tone, amount: number): void {
  const m = MIX[tone];
  const image = ctx.getImageData(0, 0, w, h);
  const d = image.data;
  const [lo, hi] = m.levels ? levelsOf(d) : [0, 255];
  // One curve for each channel, looked up rather than worked out for every pixel.
  const curve = (warm: number) => {
    const t = new Float32Array(256);
    for (let v = 0; v < 256; v++) {
      const x = ((v - lo) * 255) / (hi - lo);
      const y = (x - 128) * m.contrast + 128 + m.light + warm;
      t[v] = m.lift + Math.max(0, Math.min(255, y)) * (1 - m.lift / 255);
    }
    return t;
  };
  const R = curve(m.warmth);
  const G = curve(m.warmth * 0.15);
  const B = curve(-m.warmth);
  for (let i = 0; i < d.length; i += 4) {
    const r = R[d[i]];
    const g = G[d[i + 1]];
    const b = B[d[i + 2]];
    const grey = r * 0.213 + g * 0.715 + b * 0.072;
    d[i] += (grey + (r - grey) * m.colour - d[i]) * amount;
    d[i + 1] += (grey + (g - grey) * m.colour - d[i + 1]) * amount;
    d[i + 2] += (grey + (b - grey) * m.colour - d[i + 2]) * amount;
  }
  ctx.putImageData(image, 0, 0);
}

function canvasOf(source: ImageBitmap, side: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } | null {
  const k = Math.min(1, side / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(source.width * k));
  canvas.height = Math.max(1, Math.round(source.height * k));
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return { canvas, ctx };
}

// The whole picture through a filter, the size it was.
export async function tonedPhoto(source: ImageBitmap, tone: Tone, amount: number): Promise<ImageBitmap | null> {
  const c = canvasOf(source, Infinity);
  if (!c) return null;
  toneInto(c.ctx, c.canvas.width, c.canvas.height, tone, amount);
  return createImageBitmap(c.canvas);
}

// Small pictures for the row of filters, the first with none.
export function toneSwatches(source: ImageBitmap, side: number): { tone: Tone | null; url: string }[] {
  return [null, ...TONES].flatMap((tone) => {
    const c = canvasOf(source, side);
    if (!c) return [];
    if (tone) toneInto(c.ctx, c.canvas.width, c.canvas.height, tone, 1);
    return [{ tone, url: c.canvas.toDataURL("image/jpeg", 0.8) }];
  });
}
