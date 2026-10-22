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

// The person in `image`, as a canvas of the same size whose alpha is the person (opaque) and the rest (clear), with a
// soft edge. Null when there's no one in it.
export async function personMask(image: HTMLCanvasElement): Promise<HTMLCanvasElement | null> {
  const segmenter = await stillSegmenter();
  const result = segmenter.segment(image);
  try {
    const masks = result.confidenceMasks;
    const mask = masks?.[masks.length - 1];
    if (!mask) return null;
    const { width, height } = mask;
    const confidence = mask.getAsFloat32Array();
    // The model's confidence, as it came (often smaller than the photo), is scaled up to the photo first, smoothly; only then
    // is it turned into the cut. So the edge follows a smooth line instead of the model's coarse squares.
    const raw = new ImageData(width, height);
    for (let i = 0; i < confidence.length; i++) raw.data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, confidence[i])) * 255);
    const given = document.createElement("canvas");
    given.width = width;
    given.height = height;
    given.getContext("2d")?.putImageData(raw, 0, 0);
    // The model sees the photo at about 256 pixels, and a mask handed back at the photo's size is that grid blown up in
    // squares. Bringing it back down to the model's own size first averages the squares away.
    const k = Math.min(1, MODEL_SIDE / Math.max(width, height));
    const small = document.createElement("canvas");
    small.width = Math.max(1, Math.round(width * k));
    small.height = Math.max(1, Math.round(height * k));
    const sctx = small.getContext("2d");
    if (!sctx) return null;
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = "high";
    sctx.drawImage(given, 0, 0, small.width, small.height);
    const out = document.createElement("canvas");
    out.width = image.width;
    out.height = image.height;
    const ctx = out.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, out.width, out.height);
    const full = ctx.getImageData(0, 0, out.width, out.height);
    const px = full.data;
    let person = 0;
    for (let i = 3; i < px.length; i += 4) {
      // A short ramp around one half, so the edge is soft but the model's faint guesses far from the person drop out.
      const c = Math.min(1, Math.max(0, (px[i] / 255 - 0.4) / 0.2));
      const a = c * c * (3 - 2 * c);
      px[i] = Math.round(a * 255);
      person += a;
    }
    if (person / (px.length / 4) < MIN_SHARE) return null;
    ctx.putImageData(full, 0, 0);
    return out;
  } finally {
    result.close();
  }
}
