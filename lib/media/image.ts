import type { MediaQuality } from "@/lib/types";

// Photos as they are sent. Standard is at most 1280 pixels on the longer side, HD at most 2560, as WhatsApp's two
// choices. Both are WebP where the browser can write it, which every browser Parley runs in can show: measured on six
// camera photos at 1280 pixels, WebP at 0.86 came out 1–40% smaller than the JPEG at 0.86 sent before (12% over the six),
// with a closer likeness (SSIM) on five of them and a slightly lower one on a smooth sky. A browser that can't write WebP
// (Safari) sends JPEG as before.

export const PHOTO_SIDE: Record<MediaQuality, number> = { standard: 1280, hd: 2560 };
const WEBP_QUALITY: Record<MediaQuality, number> = { standard: 0.86, hd: 0.9 };
const JPEG_QUALITY: Record<MediaQuality, number> = { standard: 0.86, hd: 0.9 };

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

let webp: boolean | null = null;
// Whether this browser writes WebP: one that can't hands back a PNG instead.
async function writesWebp(): Promise<boolean> {
  if (webp !== null) return webp;
  try {
    const c = document.createElement("canvas");
    c.width = 2;
    c.height = 2;
    webp = (await toBlob(c, "image/webp", 0.8))?.type === "image/webp";
  } catch {
    webp = false;
  }
  return webp;
}

// The picture on a canvas as the file that is sent.
export async function encodePhoto(canvas: HTMLCanvasElement, quality: MediaQuality): Promise<Blob> {
  if (await writesWebp()) {
    const out = await toBlob(canvas, "image/webp", WEBP_QUALITY[quality]);
    if (out && out.type === "image/webp") return out;
  }
  const jpeg = await toBlob(canvas, "image/jpeg", JPEG_QUALITY[quality]);
  if (!jpeg) throw new Error("canvas");
  return jpeg;
}

// A picture drawn at most `maxSide` on its longer side.
export function drawScaled(source: CanvasImageSource & { width: number; height: number }, maxSide: number, width = source.width, height = source.height) {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (g) {
    g.imageSmoothingQuality = "high";
    g.drawImage(source, 0, 0, w, h);
  }
  return { canvas, w, h };
}

// A tiny picture of a photo or a video's still frame, about 28 pixels across, as a data: URL of a few hundred bytes. It
// travels sealed inside the message, so a photo that waits for a tap (auto-download) shows blurred in its place, with no
// download at all. Undefined if it can't be made small enough.
const THUMB_SIDE = 28;
const THUMB_MAX_CHARS = 1400;
export function tinyThumb(source: CanvasImageSource, width: number, height: number): string | undefined {
  if (!width || !height) return undefined;
  try {
    for (const side of [THUMB_SIDE, 20]) {
      const scale = side / Math.max(width, height);
      const w = Math.max(1, Math.round(width * scale));
      const h = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const g = canvas.getContext("2d");
      if (!g) return undefined;
      g.imageSmoothingQuality = "high";
      g.drawImage(source, 0, 0, w, h);
      const url = webp ? canvas.toDataURL("image/webp", 0.5) : canvas.toDataURL("image/jpeg", 0.5);
      const ok = url.startsWith("data:image/webp") || url.startsWith("data:image/jpeg");
      if (ok && url.length <= THUMB_MAX_CHARS) return url;
    }
  } catch {
    // A picture the canvas can't read (a cross-origin one): no thumbnail.
  }
  return undefined;
}

// The same, from a file or blob (a still frame that is already a JPEG).
export async function tinyThumbOf(blob: Blob): Promise<string | undefined> {
  try {
    await writesWebp();
    const bmp = await createImageBitmap(blob);
    const out = tinyThumb(bmp, bmp.width, bmp.height);
    bmp.close();
    return out;
  } catch {
    return undefined;
  }
}

// Makes sure the WebP check has run, so tinyThumb picks the smaller format.
export function primeImageFormats(): Promise<boolean> {
  return writesWebp();
}
