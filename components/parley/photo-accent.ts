"use client";

import { useEffect, useState } from "react";
import { tintOf, wallpaperPhoto, type Wallpaper } from "@/lib/look";

// A chat theme made from the person's own photo has no tint of its own, so "Match theme" used to leave its bubbles in the
// classic colours. Here the photo's main colour is picked from the picture itself (on this device, from a 40-pixel copy), and
// its hue becomes the theme's tint, so the bubbles match the photo as they match the built-in themes. A photo with no real
// colour in it (black and white, grey sky) keeps the classic colours. Each photo's hue is worked out once and kept here.
const KEY = "parley:photo-hue:";
const found = new Map<string, number | null>();

function kept(id: string): number | null | undefined {
  if (found.has(id)) return found.get(id);
  try {
    const raw = localStorage.getItem(KEY + id);
    if (raw === null) return undefined;
    const hue = raw === "none" ? null : Number(raw);
    found.set(id, Number.isFinite(hue) ? hue : null);
    return found.get(id);
  } catch {
    return undefined;
  }
}

function keep(id: string, hue: number | null) {
  found.set(id, hue);
  try {
    localStorage.setItem(KEY + id, hue === null ? "none" : String(Math.round(hue)));
  } catch {
    // Without storage it is worked out again next time.
  }
}

// The hue the picture is mostly in, weighting each pixel by how colourful and how well lit it is, in 10° bins smoothed with
// their neighbours. Null when too little of the picture has colour.
function dominantHue(pixels: Uint8ClampedArray): number | null {
  const bins = new Float64Array(36);
  const sums = new Float64Array(36);
  let total = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i] / 255, g = pixels[i + 1] / 255, b = pixels[i + 2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const chroma = max - min;
    if (chroma < 0.08 || max < 0.12) continue;
    let h = max === r ? ((g - b) / chroma) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
    h = (h * 60 + 360) % 360;
    const s = chroma / max;
    const weight = s * s * (1 - Math.abs(max - 0.65));
    const bin = Math.floor(h / 10) % 36;
    bins[bin] += weight;
    sums[bin] += weight * h;
    total += weight;
  }
  if (total < pixels.length / 4 * 0.02) return null;
  let best = 0, bestScore = -1;
  for (let i = 0; i < 36; i++) {
    const score = bins[(i + 35) % 36] * 0.5 + bins[i] + bins[(i + 1) % 36] * 0.5;
    if (score > bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return bins[best] > 0 ? sums[best] / bins[best] : best * 10 + 5;
}

async function hueOf(src: string): Promise<number | null> {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 40;
  canvas.height = 40;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, 40, 40);
  return dominantHue(ctx.getImageData(0, 0, 40, 40).data);
}

// A picture's own colour, for what stands behind it (a group's band): null until it is known, or where it has none.
const hues = new Map<string, number | null>();
export function usePictureHue(src: string | undefined): number | null {
  const [, seen] = useState(0);
  useEffect(() => {
    if (!src || hues.has(src)) return;
    let alive = true;
    void hueOf(src)
      .then((h) => {
        hues.set(src, h);
        if (alive) seen((n) => n + 1);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [src]);
  return src ? (hues.get(src) ?? null) : null;
}

// The theme as a chat draws it: a photo theme gets the tint picked from its picture once it has been worked out.
export function usePhotoAccent(wall: Wallpaper | undefined): Wallpaper | undefined {
  const id = wall && !wall.accent && wallpaperPhoto(wall.id) ? wall.id : null;
  const [hue, setHue] = useState<{ id: string; hue: number | null } | null>(null);
  useEffect(() => {
    if (!id || kept(id) !== undefined) return;
    let alive = true;
    void hueOf(wallpaperPhoto(id)!)
      .then((h) => {
        keep(id, h);
        if (alive) setHue({ id, hue: h });
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [id]);
  if (!wall || !id) return wall;
  const known = hue?.id === id ? hue.hue : kept(id);
  return known === undefined || known === null ? wall : { ...wall, accent: tintOf(known) };
}
