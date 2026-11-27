"use client";

import { createContext, useEffect, useState, type RefObject } from "react";

// Whether the picture under each side of a call's top row is light (a white wall, a bright window). The chips there turn
// dark on a frosted white over it, as iOS's do over a light photo, so they stay readable; over a dark picture they stay
// white on dark glass. Sampled a few times a second from a tiny copy of the frame right under each column of chips.

export type TopTone = { start: boolean; end: boolean };
export const DARK_TOP: TopTone = { start: false, end: false };
// What the chips in one column are over (CallHeader gives each column its own).
export const TopLight = createContext(false);

// Lighter than this, the chips go dark; they come back once it is darker than the lower mark (no flicker at the edge).
const LIGHT_ON = 0.6;
const LIGHT_OFF = 0.5;

// How light the part of the frame under `r` (a rectangle on the screen) is, from 0 to 1. The video is drawn as the page
// shows it: covering (cropped about 50% 30%, StreamView's object position) or contained, and mirrored for one's own camera.
function lightness(video: HTMLVideoElement, r: DOMRect, ctx: CanvasRenderingContext2D, cover: boolean, mirror: boolean): number | null {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh || video.readyState < 2) return null;
  const b = video.getBoundingClientRect();
  if (!b.width || !b.height) return null;
  const s = cover ? Math.max(b.width / vw, b.height / vh) : Math.min(b.width / vw, b.height / vh);
  const ox = b.left + (b.width - vw * s) * 0.5;
  const oy = b.top + (b.height - vh * s) * (cover ? 0.3 : 0.5);
  // A strip a little wider than the column, so a chip's own edge doesn't decide it.
  let x = (r.left - 8 - ox) / s;
  const w = (r.width + 16) / s;
  if (mirror) x = vw - x - w;
  const x0 = Math.max(0, x);
  const y0 = Math.max(0, (r.top - oy) / s);
  const x1 = Math.min(vw, x + w);
  const y1 = Math.min(vh, (r.bottom - oy) / s);
  // Off the picture (a contained one, with the dark stage around it).
  if (x1 - x0 < 2 || y1 - y0 < 2) return 0;
  try {
    ctx.drawImage(video, x0, y0, x1 - x0, y1 - y0, 0, 0, 6, 10);
    const px = ctx.getImageData(0, 0, 6, 10).data;
    let sum = 0;
    for (let i = 0; i < px.length; i += 4) sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
    return sum / (px.length / 4) / 255;
  } catch {
    return null;
  }
}

// `video` gives the element filling the stage (or null when none does); `stage` holds the CallHeader whose columns are read.
export function useTopTone(on: boolean, stage: RefObject<HTMLElement | null>, video: () => HTMLVideoElement | null, cover: boolean, mirror: boolean): TopTone {
  const [tone, setTone] = useState<TopTone>(DARK_TOP);
  useEffect(() => {
    if (!on) return;
    const canvas = document.createElement("canvas");
    canvas.width = 6;
    canvas.height = 10;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const read = () => {
      const v = video();
      const root = stage.current;
      if (!v || !root || document.hidden) return;
      setTone((was) => {
        const next = { ...was };
        for (const side of ["start", "end"] as const) {
          const col = root.querySelector<HTMLElement>(`[data-call-col="${side}"]`);
          const r = col?.getBoundingClientRect();
          if (!r || !r.height) {
            next[side] = false;
            continue;
          }
          const l = lightness(v, r, ctx, cover, mirror);
          if (l === null) continue;
          next[side] = was[side] ? l > LIGHT_OFF : l > LIGHT_ON;
        }
        return next.start === was.start && next.end === was.end ? was : next;
      });
    };
    read();
    const timer = window.setInterval(read, 450);
    return () => window.clearInterval(timer);
  }, [on, stage, video, cover, mirror]);
  return on ? tone : DARK_TOP;
}
