"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { wallpaperPhoto, type Wallpaper } from "@/lib/look";

// Small glass takes its tone from what is behind it, as an iPhone's does: over a dark part of a picture it is dark glass with
// light marks, over a light part the reverse, and a chat's top bar, its message box and the pills between them all take the one tone of the whole
// picture, so they always match. Read from a tiny copy of the picture, on this device, once for each; only in the light theme, since at night every
// picture is dimmed and all the glass is dark already.
export interface GlassTone {
  top: boolean;
  foot: boolean;
  // Under the name in the top bar, which stands on the picture itself with no glass: white words over a dark part, ink over a light
  // one. Null without a picture: the theme's own.
  name: "dark" | "light" | null;
}
const NONE: GlassTone = { top: false, foot: false, name: null };
const KEY = "parley:glass-tone-3:";
const found = new Map<string, GlassTone>();
const FILE = /url\("\/wallpapers\/([a-z0-9-]+)\.webp"\)/;
// Below this the glass turns dark. A little under the middle, so a picture of middling light keeps the theme's own glass.
const DARK = 0.36;
// Bare words change over where white starts to read better than ink.
const NAME_DARK = 0.5;

function kept(key: string): GlassTone | undefined {
  const known = found.get(key);
  if (known) return known;
  try {
    const raw = localStorage.getItem(KEY + key);
    if (!raw) return undefined;
    const tone: GlassTone = { top: raw[0] === "1", foot: raw[1] === "1", name: raw[2] === "1" ? "dark" : "light" };
    found.set(key, tone);
    return tone;
  } catch {
    return undefined;
  }
}

async function read(src: string, veil: number): Promise<GlassTone> {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 20;
  canvas.height = 40;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return NONE;
  // Cut to a phone's shape from the middle, as the chat draws it.
  const k = Math.max(20 / img.naturalWidth, 40 / img.naturalHeight);
  ctx.drawImage(img, (20 - img.naturalWidth * k) / 2, (40 - img.naturalHeight * k) / 2, img.naturalWidth * k, img.naturalHeight * k);
  const light = (from: number, rows: number, left = 0, across = 20) => {
    const px = ctx.getImageData(left, from, across, rows).data;
    let sum = 0;
    for (let i = 0; i < px.length; i += 4) sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    return (sum / (px.length / 4) / 255) * (1 - veil) + veil;
  };
  const dark = (light(0, 5) + light(35, 5)) / 2 < DARK;
  return { top: dark, foot: dark, name: light(0, 3, 5, 8) < NAME_DARK ? "dark" : "light" };
}

const onTheme = (changed: () => void) => {
  const watch = new MutationObserver(changed);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => watch.disconnect();
};
const isNight = () => document.documentElement.classList.contains("dark");

export function useGlassTone(wall: Wallpaper | undefined): GlassTone {
  const night = useSyncExternalStore(onTheme, isNight, () => false);
  const photo = wall ? wallpaperPhoto(wall.id) : null;
  const file = wall && !photo ? FILE.exec(wall.css)?.[1] : undefined;
  const key = night ? null : (photo ?? file ?? null);
  const [, setRead] = useState(0);
  useEffect(() => {
    if (!key || kept(key)) return;
    let alive = true;
    // Your own photo is drawn under a light veil (lib/look.ts), which lifts it.
    void read(photo ?? `/wallpapers/thumbs/${file}.webp`, photo ? 0.24 : 0)
      .then((tone) => {
        found.set(key, tone);
        try {
          localStorage.setItem(KEY + key, `${tone.top ? 1 : 0}${tone.foot ? 1 : 0}${tone.name === "dark" ? 1 : 0}`);
        } catch {
          // Without storage it is read again next time.
        }
        if (alive) setRead((n) => n + 1);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [key, photo, file]);
  return (key && kept(key)) || NONE;
}
