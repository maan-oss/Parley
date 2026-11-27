import { sceneUrl, type SceneId } from "./catalogue";

// The pictures put behind the person: the rooms, fetched and decoded when first picked (the last few stay decoded, so
// flicking between them in the picker doesn't fetch again), and the person's own photos, prepared here from a file.

export interface Scene {
  picture: ImageBitmap;
  // Average brightness (0 to 1), to sit the picture in the room's light.
  mean: number;
}

const KEEP = 3;
const loaded = new Map<SceneId, Promise<Scene>>();

export function loadScene(id: SceneId): Promise<Scene> {
  let scene = loaded.get(id);
  if (scene) {
    // Most recently used goes to the back of the line.
    loaded.delete(id);
    loaded.set(id, scene);
    return scene;
  }
  scene = fetchScene(id);
  void scene.catch(() => loaded.delete(id));
  loaded.set(id, scene);
  while (loaded.size > KEEP) {
    const oldest = loaded.keys().next().value;
    if (oldest === undefined) break;
    const old = loaded.get(oldest);
    loaded.delete(oldest);
    void old?.then((s) => s.picture.close(), () => undefined);
  }
  return scene;
}

async function fetchScene(id: SceneId): Promise<Scene> {
  const res = await fetch(sceneUrl(id));
  if (!res.ok) throw new Error(`video effects: background ${id} ${res.status}`);
  const picture = await createImageBitmap(await res.blob());
  return { picture, mean: averageBrightness(picture) };
}

function context2d(width: number, height: number): OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D {
  let ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null = null;
  if (typeof OffscreenCanvas !== "undefined") ctx = new OffscreenCanvas(width, height).getContext("2d");
  if (!ctx) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    ctx = canvas.getContext("2d");
  }
  if (!ctx) throw new Error("video effects: no 2D canvas");
  return ctx;
}

// The average brightness of a picture (0 to 1).
export function averageBrightness(picture: ImageBitmap): number {
  const w = 32;
  const h = 18;
  const ctx = context2d(w, h);
  ctx.drawImage(picture, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  return sum / (w * h) / 255;
}

async function toJpeg(ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D, quality: number): Promise<Blob> {
  const canvas = ctx.canvas;
  if ("convertToBlob" in canvas) return canvas.convertToBlob({ type: "image/jpeg", quality });
  return new Promise((resolve, reject) => (canvas as HTMLCanvasElement).toBlob((b) => (b ? resolve(b) : reject(new Error("video effects: couldn't encode the picture"))), "image/jpeg", quality));
}

// Makes a background of the person's own photo from an image file: the whole photo at up to 2048 on its long side (the
// call covers its frame with it, cropping as it needs), plus a small square for the picker. Throws if the file isn't a
// picture the browser can read.
export async function preparePicture(file: Blob): Promise<{ picture: Blob; thumb: Blob }> {
  const source = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    // The whole photo, in its own shape, at up to 2048 on its long side: an upright phone's call crops a wide photo to
    // its middle (and a computer's crops a tall one), so a photo cut to 16:9 and 1280 wide came out magnified and soft
    // behind the person. Kept whole and sharp, the crop the call makes still has detail to show.
    const scale = Math.min(1, 2048 / Math.max(source.width, source.height));
    const w = Math.max(16, Math.round(source.width * scale));
    const h = Math.max(16, Math.round(source.height * scale));
    const ctx = context2d(w, h);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, source.width, source.height, 0, 0, w, h);
    const t = context2d(160, 160);
    t.imageSmoothingQuality = "high";
    const side = Math.min(source.width, source.height);
    t.drawImage(source, (source.width - side) / 2, (source.height - side) / 2, side, side, 0, 0, 160, 160);
    return { picture: await toJpeg(ctx, 0.9), thumb: await toJpeg(t, 0.8) };
  } finally {
    source.close();
  }
}
