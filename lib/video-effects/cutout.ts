import type { ImageSegmenter } from "@mediapipe/tasks-vision";
import { ASSET_BASE } from "./catalogue";
import { loadModel, loadVision, WASM } from "./mediapipe";

// Finds the person in one still photo, for a sticker made from it (components/parley/sticker-maker.tsx). The same
// MediaPipe runtime and selfie segmenter as the call backgrounds (segmenter.ts), run once on the CPU: nothing of it
// loads until someone asks for a cut-out, and the photo never leaves the device.

let task: Promise<ImageSegmenter> | null = null;

function stillSegmenter(): Promise<ImageSegmenter> {
  task ??= (async () => {
    const [lib, model] = await Promise.all([loadVision(), loadModel(`${ASSET_BASE}/selfie_segmenter.tflite`, "segmentation model")]);
    return lib.ImageSegmenter.createFromOptions(WASM, {
      baseOptions: { modelAssetBuffer: model.slice(), delegate: "CPU" },
      runningMode: "IMAGE",
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    });
  })().catch((err: unknown) => {
    task = null;
    throw err;
  });
  return task;
}

// How much of the picture has to be the person for a cut-out to make sense.
const MIN_SHARE = 0.02;
// The square model's input side (selfie_segmenter.tflite is 256 by 256).
const MODEL_SIDE = 256;
// The cut is worked out at up to this size, then drawn at the photo's own.
const WORK_SIDE = 1024;

function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

// The model's confidence that each pixel of `source` is the person, at the source's size. The model sees about 256 pixels
// and hands back that grid (or that grid blown up in squares); it is brought down to the model's own size first, which
// averages the squares away, then scaled up smoothly, so the edge is a smooth line rather than steps.
function confidence(segmenter: ImageSegmenter, source: HTMLCanvasElement): Float32Array | null {
  const result = segmenter.segment(source);
  try {
    const masks = result.confidenceMasks;
    const mask = masks?.[masks.length - 1];
    if (!mask) return null;
    const { width, height } = mask;
    const raw = mask.getAsFloat32Array();
    const given = new ImageData(width, height);
    for (let i = 0; i < raw.length; i++) given.data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, raw[i])) * 255);
    const g = canvas(width, height);
    g.getContext("2d")?.putImageData(given, 0, 0);
    const k = Math.min(1, MODEL_SIDE / Math.max(width, height));
    const small = canvas(width * k, height * k);
    const sctx = small.getContext("2d");
    if (!sctx) return null;
    sctx.imageSmoothingQuality = "high";
    sctx.drawImage(g, 0, 0, small.width, small.height);
    const out = canvas(source.width, source.height);
    const octx = out.getContext("2d", { willReadFrequently: true });
    if (!octx) return null;
    octx.imageSmoothingQuality = "high";
    octx.drawImage(small, 0, 0, out.width, out.height);
    const px = octx.getImageData(0, 0, out.width, out.height).data;
    const c = new Float32Array(out.width * out.height);
    for (let i = 0; i < c.length; i++) c[i] = px[i * 4 + 3] / 255;
    return c;
  } finally {
    result.close();
  }
}

// The mean of `src` over the (2r+1)-square window around each pixel (fewer at the edges), in two running sums.
function boxMean(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let x = 0; x <= Math.min(r, w - 1); x++) sum += src[row + x];
    for (let x = 0; x < w; x++) {
      const lo = x - r - 1;
      const hi = x + r;
      if (x > 0) {
        if (hi < w) sum += src[row + hi];
        if (lo >= 0) sum -= src[row + lo];
      }
      tmp[row + x] = sum / (Math.min(w - 1, hi) - Math.max(0, x - r) + 1);
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = 0; y <= Math.min(r, h - 1); y++) sum += tmp[y * w + x];
    for (let y = 0; y < h; y++) {
      const lo = y - r - 1;
      const hi = y + r;
      if (y > 0) {
        if (hi < h) sum += tmp[hi * w + x];
        if (lo >= 0) sum -= tmp[lo * w + x];
      }
      out[y * w + x] = sum / (Math.min(h - 1, hi) - Math.max(0, y - r) + 1);
    }
  }
  return out;
}

// The model's soft outline, moved onto the photo's own edges with a guided filter (He, Sun and Tang), as the call
// backgrounds' edges are (renderer.ts): over each small window the cut is fitted as a straight function of the photo's
// brightness, so where the person and what is behind them differ, the edge lands on the photo's edge, to the pixel, and
// where they don't, it stays the smooth one the model gave.
function guided(guide: Float32Array, p: Float32Array, w: number, h: number, r: number, eps: number): Float32Array {
  const n = w * h;
  const ip = new Float32Array(n);
  const ii = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    ip[i] = guide[i] * p[i];
    ii[i] = guide[i] * guide[i];
  }
  const mI = boxMean(guide, w, h, r);
  const mP = boxMean(p, w, h, r);
  const mIP = boxMean(ip, w, h, r);
  const mII = boxMean(ii, w, h, r);
  const a = new Float32Array(n);
  const b = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const cov = mIP[i] - mI[i] * mP[i];
    const v = mII[i] - mI[i] * mI[i];
    a[i] = cov / (v + eps);
    b[i] = mP[i] - a[i] * mI[i];
  }
  const mA = boxMean(a, w, h, r);
  const mB = boxMean(b, w, h, r);
  const q = new Float32Array(n);
  for (let i = 0; i < n; i++) q[i] = Math.min(1, Math.max(0, mA[i] * guide[i] + mB[i]));
  return q;
}

// The person in `image`, as a canvas of the same size whose alpha is the person (opaque) and the rest (clear), with a
// clean edge. Null when there's no one in it.
// Two looks: the whole photo first, to find where the person is; then the square around them alone, so the model's 256
// pixels cover just the person (a full-length photo gets several times the detail along its outline). The cut is then
// put on the photo's own edges (guided) and given a short soft ramp, so it is crisp without a hard, jagged line.
export async function personMask(image: HTMLCanvasElement): Promise<HTMLCanvasElement | null> {
  const segmenter = await stillSegmenter();
  const k = Math.min(1, WORK_SIDE / Math.max(image.width, image.height));
  const work = canvas(image.width * k, image.height * k);
  const wctx = work.getContext("2d", { willReadFrequently: true });
  if (!wctx) return null;
  wctx.imageSmoothingQuality = "high";
  wctx.drawImage(image, 0, 0, work.width, work.height);
  const w = work.width;
  const h = work.height;
  const first = confidence(segmenter, work);
  if (!first) return null;

  // Where the person is, in the first look.
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  let share = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = first[y * w + x];
      share += c;
      if (c > 0.5) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (share / (w * h) < MIN_SHARE || maxX < 0) return null;

  // The second look, at the square around them (with room to spare), when that is a good deal smaller than the photo.
  let conf = first;
  const pad = 0.14 * Math.max(maxX - minX, maxY - minY);
  const side = Math.min(Math.max(w, h), Math.max(maxX - minX, maxY - minY) + 2 * pad);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const cropW = Math.min(w, side);
  const cropH = Math.min(h, side);
  const x0 = Math.round(Math.min(w - cropW, Math.max(0, cx - cropW / 2)));
  const y0 = Math.round(Math.min(h - cropH, Math.max(0, cy - cropH / 2)));
  if (cropW * cropH < w * h * 0.7) {
    const crop = canvas(cropW, cropH);
    const cctx = crop.getContext("2d");
    if (cctx) {
      cctx.drawImage(work, x0, y0, crop.width, crop.height, 0, 0, crop.width, crop.height);
      const second = confidence(segmenter, crop);
      if (second) {
        conf = new Float32Array(first);
        const cw = crop.width;
        // Blended in over a few pixels at the square's border, so its edge never shows as a line.
        const fade = Math.max(4, Math.round(Math.min(crop.width, crop.height) * 0.04));
        for (let y = 0; y < crop.height && y0 + y < h; y++) {
          for (let x = 0; x < cw && x0 + x < w; x++) {
            const edge = Math.min(x, y, cw - 1 - x, crop.height - 1 - y);
            const t = Math.min(1, edge / fade);
            const i = (y0 + y) * w + x0 + x;
            conf[i] = first[i] * (1 - t) + second[y * cw + x] * t;
          }
        }
      }
    }
  }

  // Onto the photo's edges.
  const px = wctx.getImageData(0, 0, w, h).data;
  const guide = new Float32Array(w * h);
  for (let i = 0; i < guide.length; i++) guide[i] = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
  const r = Math.max(2, Math.round(Math.max(w, h) / 200));
  const q = guided(guide, conf, w, h, r, 0.0025);

  const alpha = new ImageData(w, h);
  let person = 0;
  for (let i = 0; i < q.length; i++) {
    // A short ramp around one half: soft enough not to look cut with scissors, short enough that faint guesses far from
    // the person drop out.
    const c = Math.min(1, Math.max(0, (q[i] - 0.38) / 0.24));
    const a = c * c * (3 - 2 * c);
    alpha.data[i * 4 + 3] = Math.round(a * 255);
    person += a;
  }
  if (person / q.length < MIN_SHARE) return null;
  const small = canvas(w, h);
  small.getContext("2d")?.putImageData(alpha, 0, 0);
  if (k === 1) return small;
  const out = canvas(image.width, image.height);
  const octx = out.getContext("2d");
  if (!octx) return null;
  octx.imageSmoothingQuality = "high";
  octx.drawImage(small, 0, 0, out.width, out.height);
  return out;
}
