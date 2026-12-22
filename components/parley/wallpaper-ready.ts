"use client";
// A chat background's picture, ready before it is shown. The first time a picture is picked it isn't on the device yet, and
// drawn straight away it came up a moment after the change, from blank. So until the full picture has loaded and been
// decoded, the background is drawn from its small copy (the one the picker's tile already showed, so it is on the device),
// and the full picture takes over the moment it is ready. A picture pressed in the picker starts loading on the press.
import { useEffect, useState } from "react";

const PICTURE = /url\("(\/wallpapers\/([a-z0-9-]+)\.webp)"\)/;
// A glass one is drawn from a variable, a day picture or a night one (app/globals.css, --wp-glass-…).
const GLASS = /var\(--wp-(glass-[a-z]+)\)/;
function pictureOf(css: string): { url: string; from: string; to: string } | null {
  const m = PICTURE.exec(css);
  if (m) return { url: m[1], from: m[1], to: `/wallpapers/thumbs/${m[2]}.webp` };
  const g = GLASS.exec(css);
  if (!g || typeof document === "undefined") return null;
  return { url: `/wallpapers/${g[1]}${document.documentElement.classList.contains("dark") ? "-night" : ""}.webp`, from: g[0], to: `var(--wp-${g[1]}-small)` };
}
const ready = new Set<string>();
const loading = new Map<string, Promise<void>>();

export function warmPicture(url: string): Promise<void> {
  if (ready.has(url)) return Promise.resolve();
  let p = loading.get(url);
  if (!p) {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    p = img
      .decode()
      .catch(() => undefined)
      .then(() => {
        ready.add(url);
        loading.delete(url);
      });
    loading.set(url, p);
  }
  return p;
}

// Starts loading the full picture of a background, given how it is drawn (its CSS).
export function warmWallpaper(css: string | undefined): void {
  const m = css ? pictureOf(css) : null;
  if (m && typeof window !== "undefined") void warmPicture(m.url);
}

// How to draw a background now: as it is once its picture is ready, and from the picture's small copy until then. Only for a
// background changed while on screen: one that was there from the start is drawn as it is (the page loads it with the rest).
export function useReadyWallpaper(css: string): { css: string; full: boolean } {
  const [first] = useState(css);
  const m = css === first ? null : pictureOf(css);
  const url = m?.url ?? null;
  const [, bump] = useState(0);
  const isReady = !url || ready.has(url);
  useEffect(() => {
    if (!url || ready.has(url)) return;
    let alive = true;
    void warmPicture(url).then(() => {
      if (alive) bump((n) => n + 1);
    });
    return () => {
      alive = false;
    };
  }, [url]);
  if (isReady || !m) return { css, full: true };
  return { css: css.replace(m.from, m.to), full: false };
}
