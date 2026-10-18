"use client";

// The other person's contact poster. The poster is painted once. On the reveal it breaks into a mosaic of small square
// tiles that grow into place one after another, from the top of the phone down, and settle into the whole picture.
// The wave is drawn on a canvas the size of the stage, which is cheap to redraw every frame; when it has settled, the
// whole poster is drawn once at the screen's density and cross-fades in, so the end is sharp on any screen.
import { useLayoutEffect, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@/lib/types";

// A tile, in CSS pixels. It grows for GROW seconds. The wave starts at the top and slants a little, so it reads as one
// motion rather than as rows.
const TILE = 32;
const GROW = 0.6;
const ROW_STEP = 0.024;
const COL_STEP = 0.004;
// The most pixels per CSS pixel the poster is painted at. Beyond two, a phone pays a lot to paint it for little gain.
const MAX_SCALE = 2;

// A small overshoot as each tile settles, so it lands with a little life.
const C1 = 0.9;
const C3 = C1 + 1;
function easeOutBack(x: number) {
  return 1 + C3 * (x - 1) ** 3 + C1 * (x - 1) ** 2;
}

// The screen's pixel density, capped. Read once: a window moved to another screen keeps its first density.
function usePixelScale(): number {
  const [scale] = useState(() => (typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio || 1, MAX_SCALE)));
  return scale;
}

// The banner's image, once it has loaded.
function usePhoto(src: string | undefined): HTMLImageElement | null {
  const [loaded, setLoaded] = useState<{ src: string; img: HTMLImageElement } | null>(null);
  useEffect(() => {
    if (!src) return;
    let live = true;
    const img = new Image();
    img.onload = () => {
      if (live) setLoaded({ src, img });
    };
    img.src = src;
    return () => {
      live = false;
    };
  }, [src]);
  return src && loaded?.src === src ? loaded.img : null;
}

// Paints the poster into a canvas the size of the phone: the banner cropped to fill, or the colour gradient, then the
// scrim. The gradients are the same as the CSS the poster used before, so the look does not change.
function paintPoster(canvas: HTMLCanvasElement, person: User, photo: HTMLImageElement | null) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  if (photo) {
    const s = Math.max(W / photo.naturalWidth, H / photo.naturalHeight);
    const w = photo.naturalWidth * s;
    const h = photo.naturalHeight * s;
    ctx.drawImage(photo, (W - w) / 2, (H - h) / 2, w, h);
  } else {
    // linear-gradient(170deg, …): the angle runs clockwise from "to top".
    const rad = (170 * Math.PI) / 180;
    const dx = Math.sin(rad);
    const dy = -Math.cos(rad);
    const half = (Math.abs(W * dx) + Math.abs(H * dy)) / 2;
    const base = ctx.createLinearGradient(W / 2 - dx * half, H / 2 - dy * half, W / 2 + dx * half, H / 2 + dy * half);
    base.addColorStop(0, `hsl(${person.hue} 58% 36%)`);
    base.addColorStop(1, `hsl(${(person.hue + 40) % 360} 62% 16%)`);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    // radial-gradient(95% 62% at 50% 40%, …, transparent 72%): an ellipse drawn in unit space and then scaled.
    ctx.save();
    ctx.translate(W * 0.5, H * 0.4);
    ctx.scale(W * 0.95, H * 0.62);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, `hsla(${person.hue}, 72%, 60%, 0.85)`);
    glow.addColorStop(0.72, `hsla(${person.hue}, 72%, 60%, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(-2, -2, 4, 4);
    ctx.restore();
  }
  // The scrim: a little darker at the top, lighter in the middle, darkest at the bottom where the type sits.
  const scrim = ctx.createLinearGradient(0, 0, 0, H);
  scrim.addColorStop(0, "rgba(0,0,0,0.22)");
  scrim.addColorStop(0.32, "rgba(0,0,0,0)");
  scrim.addColorStop(0.52, "rgba(0,0,0,0.12)");
  scrim.addColorStop(1, "rgba(0,0,0,0.72)");
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);
}

// Draws the wave at time t, in seconds from the start of the reveal, on a canvas the size of the stage. Each tile shows
// its own square of the poster. Returns true once every tile has settled.
function paintWave(ctx: CanvasRenderingContext2D, poster: HTMLCanvasElement, w: number, h: number, t: number): boolean {
  const cols = Math.ceil(w / TILE);
  const rows = Math.ceil(h / TILE);
  if (t >= (rows - 1) * ROW_STEP + (cols - 1) * COL_STEP + GROW) return true;
  // The poster is painted at the screen's density; the wave is drawn at the stage's size, so each square is sampled from it.
  const k = poster.width / w;
  ctx.clearRect(0, 0, w, h);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const local = (t - (r * ROW_STEP + c * COL_STEP)) / GROW;
      if (local <= 0) continue;
      const x = c * TILE;
      const y = r * TILE;
      const sx = x * k;
      const sy = y * k;
      const sz = TILE * k;
      if (local >= 1) {
        ctx.drawImage(poster, sx, sy, sz, sz, x, y, TILE, TILE);
        continue;
      }
      const s = easeOutBack(local) * TILE;
      if (s < 0.5) continue;
      ctx.drawImage(poster, sx, sy, sz, sz, x + (TILE - s) / 2, y + (TILE - s) / 2, s, s);
    }
  }
  return false;
}

// The poster, revealed when `open` turns on. `instant` (or reduced motion) shows the whole poster at once.
//
// Two canvases. The wave runs on one the size of the stage, which is cheap to redraw every frame. When it has settled,
// the whole poster is drawn once at the screen's density on the other, and cross-fades in, so the end is sharp.
export function PosterReveal({
  person,
  w,
  h,
  open,
  instant,
  reduce,
}: {
  person: User;
  w: number;
  h: number;
  open: boolean;
  instant?: boolean;
  reduce: boolean | null;
}) {
  const photo = usePhoto(person.banner);
  const scale = usePixelScale();
  const waveRef = useRef<HTMLCanvasElement>(null);
  const wholeRef = useRef<HTMLCanvasElement>(null);
  const startedAt = useRef<number | null>(null);
  const pw = Math.round(w * scale);
  const ph = Math.round(h * scale);

  // Painted once for this size and person. Until the banner has loaded there is nothing to draw yet.
  const poster = useMemo(() => {
    if (typeof document === "undefined" || w < 1 || h < 1 || (person.banner && !photo)) return null;
    const canvas = document.createElement("canvas");
    canvas.width = pw;
    canvas.height = ph;
    paintPoster(canvas, person, photo);
    return canvas;
  }, [w, h, pw, ph, person, photo]);

  useLayoutEffect(() => {
    const wave = waveRef.current;
    const whole = wholeRef.current;
    const wctx = wave?.getContext("2d");
    const wholeCtx = whole?.getContext("2d");
    if (!wave || !whole || !wctx || !wholeCtx) return;

    const showWhole = () => {
      if (!poster) return;
      wholeCtx.clearRect(0, 0, whole.width, whole.height);
      wholeCtx.drawImage(poster, 0, 0);
      whole.style.opacity = "1";
      wave.style.opacity = "0";
    };

    if (!open || !poster) {
      if (!open) startedAt.current = null;
      wctx.clearRect(0, 0, wave.width, wave.height);
      wholeCtx.clearRect(0, 0, whole.width, whole.height);
      whole.style.opacity = "0";
      wave.style.opacity = "1";
      return;
    }
    if (instant || reduce) {
      showWhole();
      return;
    }
    // The clock starts once, when the reveal begins, so a resize or a late banner carries on from where the wave is.
    if (startedAt.current === null) startedAt.current = performance.now();
    const t0 = startedAt.current;
    let raf = 0;
    const frame = (now: number) => {
      if (paintWave(wctx, poster, w, h, (now - t0) / 1000)) {
        showWhole();
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    frame(performance.now());
    return () => cancelAnimationFrame(raf);
  }, [open, poster, w, h, instant, reduce]);

  const fade = { transition: "opacity 180ms ease-out" };
  return (
    <>
      <canvas ref={waveRef} aria-hidden width={w} height={h} className="pointer-events-none absolute inset-0 size-full" style={fade} />
      <canvas ref={wholeRef} aria-hidden width={pw} height={ph} className="pointer-events-none absolute inset-0 size-full" style={{ ...fade, opacity: 0 }} />
    </>
  );
}
