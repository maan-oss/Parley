"use client";

// Makes a sticker, as WhatsApp's sticker maker does, from a photo, a short video or a GIF. The frame shows the sticker
// exactly as it will be sent: drag the picture to place it, pinch, scroll or slide to zoom. "Rounded" keeps it on a
// rounded square; "Cut out" (photos) keeps only the person (MediaPipe's selfie segmenter, lib/video-effects/cutout.ts, run
// on this device) and frames them. A white outline with a soft shadow goes round either, the cut-out's following the
// person's shape, so it reads on any chat. Add text sets a line of words on it, in one of five faces and eight colours, with
// a white outline of its own (a dark one round white words), as stickers have; drag the words to place them.
//
// A video or a GIF makes a sticker that moves: up to three seconds of it, picked on its filmstrip (clip-trimmer.tsx),
// cropped and rounded the same way. It goes as an animated WebP, put together here from frames the browser's own encoder
// writes (lib/media/animated-webp.ts). A browser that can't write WebP (Safari) records a short silent clip that loops
// instead, which the chat shows cut to the same rounded square (CLIP_STICKER_SHAPE).
//
// A still sticker is a 512 by 512 WebP (a PNG where the browser can't write WebP). Either kind is kept under Your stickers
// (lib/sticker-store.ts) and sent. Loaded only when it opens (composer.tsx).

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject, type WheelEvent as ReactWheelEvent } from "react";
import { Type, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/cn";
import { ANIMATED_STICKER_FPS, ANIMATED_STICKER_SECONDS } from "@/lib/gifs";
import { STICKER_SIDE } from "@/lib/stickers";
import type { ClipSource } from "@/lib/media/clip-frames";
import { useI18n } from "./i18n";
import { PickerSheet } from "./pickers";
import { AnimatePresence } from "motion/react";
import { Button, Reveal, Segmented, Spinner, Switch } from "./ui";
import { ClipTrimmer, type Stretch } from "./clip-trimmer";

export interface MadeSticker {
  blob: Blob;
  // An animated WebP, or (where the browser can't write one) a looping clip.
  anim?: boolean;
  clip?: boolean;
}

// Room round the sticker for its outline's shadow, the outline's width, and the rounded square's corner.
const MARGIN = 22;
const OUTLINE = 14;
const CORNER = 0.22;
const MAX_SOURCE_SIDE = 1280;
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 5;
// An animated sticker goes at about this size or less; each try after the first writes its frames at a lower quality.
const ANIM_TARGET_BYTES = 700 * 1024;
const ANIM_QUALITIES = [0.72, 0.52, 0.34];
const FILM_FRAMES = 8;

type Shape = "rounded" | "cutout";

interface Source {
  image: HTMLCanvasElement;
  // The person, once found: alpha 1 on them, 0 elsewhere, at the image's size. Null when not looked for or not found.
  mask: HTMLCanvasElement | null;
}

// Where the photo sits: its zoom (1 fills the frame) and how far its centre is from the frame's, in sticker pixels.
interface View {
  zoom: number;
  x: number;
  y: number;
}

// ----- Words on the sticker -----

type TextFont = "sans" | "rounded" | "impact" | "serif" | "hand";
const TEXT_FONTS: { key: TextFont; stack: string; weight: number }[] = [
  { key: "sans", stack: "", weight: 800 },
  { key: "rounded", stack: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Nunito", system-ui, sans-serif', weight: 800 },
  { key: "impact", stack: 'Impact, "Haettenschweiler", "Arial Narrow Bold", sans-serif', weight: 400 },
  { key: "serif", stack: 'Georgia, "Times New Roman", Times, serif', weight: 700 },
  { key: "hand", stack: '"Brush Script MT", "Segoe Script", "Comic Sans MS", cursive', weight: 700 },
];
const SWATCHES = [
  { key: "white", value: "#ffffff" },
  { key: "black", value: "#161514" },
  { key: "red", value: "#f03e3e" },
  { key: "orange", value: "#ff8a1c" },
  { key: "yellow", value: "#ffd43b" },
  { key: "green", value: "#2fb36d" },
  { key: "blue", value: "#2f74f0" },
  { key: "purple", value: "#9452f0" },
] as const;
const TEXT_MAX = 40;
const TEXT_MIN_PX = 34;
const TEXT_MAX_PX = 120;
const RTL_TEXT = /[֐-ࣿיִ-﷿ﹰ-﻿]/;

interface StickerText {
  value: string;
  font: TextFont;
  color: string;
  size: number;
  // The middle of the words, in sticker pixels.
  x: number;
  y: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function canvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

// The photo upright and at most MAX_SOURCE_SIDE on its longer side. Null when the browser can't read it.
async function readPhoto(file: File): Promise<HTMLCanvasElement | null> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SOURCE_SIDE / Math.max(bmp.width, bmp.height));
    const c = canvas(Math.max(1, Math.round(bmp.width * scale)), Math.max(1, Math.round(bmp.height * scale)));
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return c;
  } catch {
    return null;
  }
}

// The photo's scale at zoom 1: it just covers the inside of the frame.
function coverScale(image: HTMLCanvasElement) {
  return (STICKER_SIDE - MARGIN * 2) / Math.min(image.width, image.height);
}

function place(ctx: CanvasRenderingContext2D, image: HTMLCanvasElement, v: View) {
  const s = coverScale(image) * v.zoom;
  const w = image.width * s;
  const h = image.height * s;
  ctx.drawImage(image, STICKER_SIDE / 2 + v.x - w / 2, STICKER_SIDE / 2 + v.y - h / 2, w, h);
}

function roundedRect(ctx: CanvasRenderingContext2D, inset: number, radius: number) {
  const side = STICKER_SIDE - inset * 2;
  ctx.beginPath();
  ctx.roundRect(inset, inset, side, side, Math.max(0, radius));
}

const scratch: { a: HTMLCanvasElement | null; b: HTMLCanvasElement | null } = { a: null, b: null };
// A clear scratch canvas. Setting its width resets everything drawn and every setting, a clip included.
function pad(which: "a" | "b"): CanvasRenderingContext2D {
  const c = (scratch[which] ??= canvas(STICKER_SIDE, STICKER_SIDE));
  c.width = STICKER_SIDE;
  const ctx = c.getContext("2d") as CanvasRenderingContext2D;
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

function withShadow(ctx: CanvasRenderingContext2D, draw: () => void, blur = 10) {
  ctx.save();
  ctx.shadowColor = "rgba(20, 16, 10, 0.24)";
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = 3;
  draw();
  ctx.restore();
}

function familyOf(font: TextFont, page: string): string {
  return TEXT_FONTS.find((f) => f.key === font)?.stack || page || "system-ui, sans-serif";
}
function fontOf(text: StickerText, page: string, size = text.size): string {
  return `${TEXT_FONTS.find((f) => f.key === text.font)?.weight ?? 800} ${size}px ${familyOf(text.font, page)}`;
}

// The words' size once fitted to the sticker's width, and the box they take, in sticker pixels.
function textBox(ctx: CanvasRenderingContext2D, text: StickerText, page: string): { size: number; w: number; h: number } {
  const room = STICKER_SIDE - (MARGIN + OUTLINE) * 2;
  let size = text.size;
  ctx.font = fontOf(text, page, size);
  let w = ctx.measureText(text.value).width;
  if (w > room) {
    size = Math.max(16, Math.floor((size * room) / w));
    ctx.font = fontOf(text, page, size);
    w = ctx.measureText(text.value).width;
  }
  return { size, w: w + size * 0.4, h: size * 1.3 };
}

// The words, outlined in white (dark round white words) under a soft shadow, as a sticker's words are.
function drawText(ctx: CanvasRenderingContext2D, text: StickerText, page: string) {
  if (!text.value.trim()) return;
  const { size } = textBox(ctx, text, page);
  ctx.save();
  ctx.font = fontOf(text, page, size);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = RTL_TEXT.test(text.value) ? "rtl" : "ltr";
  ctx.lineJoin = "round";
  ctx.miterLimit = 2;
  ctx.lineWidth = Math.max(6, size * 0.3);
  ctx.strokeStyle = text.color === "#ffffff" ? "#161514" : "#ffffff";
  withShadow(ctx, () => ctx.strokeText(text.value, text.x, text.y), 8);
  ctx.fillStyle = text.color;
  ctx.fillText(text.value, text.x, text.y);
  ctx.restore();
}

// Draws the sticker into `out` (STICKER_SIDE square). `flat` is for a looping clip, which can't be see-through: the
// rounded square fills to the frame's edge with no shadow, and the chat cuts it to shape.
// `outline` is how much of the white outline shows, 0 to 1: it grows in and shrinks away rather than snapping.
function render(out: HTMLCanvasElement, src: Source, v: View, shape: Shape, outline: number, text: StickerText | null, page: string, flat = false) {
  const ctx = out.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, STICKER_SIDE, STICKER_SIDE);
  const o = OUTLINE * outline;
  if (flat) {
    ctx.fillStyle = outline >= 0.5 ? "#ffffff" : "#000000";
    ctx.fillRect(0, 0, STICKER_SIDE, STICKER_SIDE);
  }
  const photo = pad("a");
  if (shape === "cutout" && src.mask) {
    // The person alone.
    place(photo, src.image, v);
    photo.globalCompositeOperation = "destination-in";
    place(photo, src.mask, v);
    photo.globalCompositeOperation = "source-over";
    if (outline > 0.01) {
      // The outline: the person's shape spread by OUTLINE in every direction, filled white.
      const ring = pad("b");
      for (const r of [o, o * 0.55]) {
        const n = r === o ? 28 : 14;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          ring.drawImage(photo.canvas, Math.cos(a) * r, Math.sin(a) * r);
        }
      }
      ring.globalCompositeOperation = "source-in";
      ring.fillStyle = "#fff";
      ring.fillRect(0, 0, STICKER_SIDE, STICKER_SIDE);
      ctx.save();
      ctx.globalAlpha = Math.min(1, outline * 1.5);
      withShadow(ctx, () => ctx.drawImage(ring.canvas, 0, 0));
      ctx.restore();
      ctx.drawImage(photo.canvas, 0, 0);
    } else {
      withShadow(ctx, () => ctx.drawImage(photo.canvas, 0, 0));
    }
  } else {
    // A rounded square of the photo, inside the outline when there is one.
    const radius = (STICKER_SIDE - MARGIN * 2) * CORNER;
    roundedRect(photo, MARGIN + o, radius - o * 0.7);
    photo.clip();
    place(photo, src.image, v);
    if (outline > 0.01 && !flat) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, outline * 1.5);
      withShadow(ctx, () => {
        roundedRect(ctx, MARGIN, radius);
        ctx.fillStyle = "#fff";
        ctx.fill();
      });
      ctx.restore();
      ctx.drawImage(photo.canvas, 0, 0);
    } else if (flat) {
      ctx.drawImage(photo.canvas, 0, 0);
    } else {
      withShadow(ctx, () => ctx.drawImage(photo.canvas, 0, 0));
    }
  }
  if (text) drawText(ctx, text, page);
}

// Where the person is in the mask, in image pixels; null when there's nothing there.
function personBox(mask: HTMLCanvasElement): { x: number; y: number; w: number; h: number } | null {
  const step = Math.max(1, Math.floor(Math.max(mask.width, mask.height) / 256));
  const ctx = mask.getContext("2d");
  if (!ctx) return null;
  const { data } = ctx.getImageData(0, 0, mask.width, mask.height);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < mask.height; y += step) {
    for (let x = 0; x < mask.width; x += step) {
      if (data[(y * mask.width + x) * 4 + 3] > 128) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
    }
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + step, h: y1 - y0 + step };
}

// Zoom and place so the person fills the frame with room for the outline.
function fitPerson(image: HTMLCanvasElement, mask: HTMLCanvasElement): View | null {
  const box = personBox(mask);
  if (!box) return null;
  const room = STICKER_SIDE - (MARGIN + OUTLINE + 8) * 2;
  const s = room / Math.max(box.w, box.h);
  const zoom = clamp(s / coverScale(image), MIN_ZOOM, MAX_ZOOM);
  const scale = coverScale(image) * zoom;
  return { zoom, x: (image.width / 2 - (box.x + box.w / 2)) * scale, y: (image.height / 2 - (box.y + box.h / 2)) * scale };
}

// Keeps the photo where it can be seen: a rounded square stays covered; a cut-out person stays at least partly inside.
function settle(image: HTMLCanvasElement, v: View, shape: Shape): View {
  const zoom = clamp(v.zoom, shape === "rounded" ? 1 : MIN_ZOOM, MAX_ZOOM);
  const s = coverScale(image) * zoom;
  const w = image.width * s;
  const h = image.height * s;
  const inner = STICKER_SIDE - MARGIN * 2;
  if (shape === "rounded") {
    const mx = Math.max(0, (w - inner) / 2);
    const my = Math.max(0, (h - inner) / 2);
    return { zoom, x: clamp(v.x, -mx, mx), y: clamp(v.y, -my, my) };
  }
  const mx = (w + inner) / 2 - 48;
  const my = (h + inner) / 2 - 48;
  return { zoom, x: clamp(v.x, -mx, mx), y: clamp(v.y, -my, my) };
}

function toBlob(out: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => out.toBlob(resolve, type, quality));
}

function exportSticker(out: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    out.toBlob(
      (webp) => {
        if (webp && webp.type === "image/webp") return resolve(webp);
        out.toBlob((png) => resolve(png), "image/png");
      },
      "image/webp",
      0.9,
    );
  });
}

// The frame times of an animated sticker: every 1/FPS second across the stretch.
function frameTimes(s: Stretch): number[] {
  const n = Math.max(2, Math.round((s.end - s.start) * ANIMATED_STICKER_FPS));
  return Array.from({ length: n }, (_, i) => s.start + i / ANIMATED_STICKER_FPS);
}

// Draws a clip's frame into the maker's frame canvas, at most MAX_SOURCE_SIDE on its longer side.
function intoFrame(frame: HTMLCanvasElement, from: CanvasImageSource, clip: ClipSource) {
  const ctx = frame.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(from, 0, 0, clip.width, clip.height, 0, 0, frame.width, frame.height);
}

export function StickerMaker({ file, onClose, onDone }: { file: File | null; onClose: () => void; onDone: (made: MadeSticker) => void }) {
  const { t } = useI18n();
  return (
    <PickerSheet open={!!file} onClose={onClose} title={t("thread.stickerMaker.title")}>
      {file && <MakerBody key={`${file.name}-${file.size}-${file.lastModified}`} file={file} onClose={onClose} onDone={onDone} />}
    </PickerSheet>
  );
}

function MakerBody({ file, onClose, onDone }: { file: File; onClose: () => void; onDone: (made: MadeSticker) => void }) {
  const { t } = useI18n();
  const [source, setSource] = useState<Source | null>(null);
  // A video or a GIF that moves: what reads its frames, and the stretch kept.
  const [clip, setClip] = useState<ClipSource | null>(null);
  const [stretch, setStretch] = useState<Stretch>({ start: 0, end: ANIMATED_STICKER_SECONDS });
  const [frames, setFrames] = useState<(string | null)[]>(() => new Array(FILM_FRAMES).fill(null));
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<View>({ zoom: 1, x: 0, y: 0 });
  const [shape, setShape] = useState<Shape>("rounded");
  const [outline, setOutline] = useState(true);
  // How much of the outline the preview shows: it eases to the switch's side over a quarter of a second.
  const [outlineShown, setOutlineShown] = useState(1);
  const outlineNow = useRef(1);
  useEffect(() => {
    const to = outline ? 1 : 0;
    const from = outlineNow.current;
    if (from === to) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const began = performance.now();
    const ms = reduce ? 0 : 260;
    let id = 0;
    const step = (now: number) => {
      const k = ms ? Math.min(1, (now - began) / ms) : 1;
      const eased = 1 - Math.pow(1 - k, 3);
      outlineNow.current = from + (to - from) * eased;
      setOutlineShown(outlineNow.current);
      if (k < 1) id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [outline]);
  const [text, setText] = useState<StickerText | null>(null);
  const [cutting, setCutting] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [page, setPage] = useState("");
  const out = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const textField = useRef<HTMLInputElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ view: View; dist: number; cx: number; cy: number; text: { x: number; y: number } | null } | null>(null);
  const live = useRef<{ time: () => number; stop: () => void } | null>(null);
  // While a moving sticker is written, its frames are drawn by the writer alone.
  const encoding = useRef(false);
  // What the moving preview draws with, read on every frame, so a drag or a new word doesn't restart its playback.
  const look = useRef({ view, outline: outlineShown, text, page });
  useEffect(() => {
    look.current = { view, outline: outlineShown, text, page };
  });
  const moving = !!clip;

  // The page's own font, for words in the Sans face, once it has loaded.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const fam = getComputedStyle(el).fontFamily;
    let alive = true;
    void document.fonts
      .load(`800 40px ${fam}`)
      .catch(() => [])
      .then(() => {
        if (alive) setPage(fam);
      });
    return () => {
      alive = false;
    };
  }, []);

  // A photo is read once; a video or a GIF that moves opens as a clip (lib/media/clip-frames.ts), with its frame canvas.
  useEffect(() => {
    let alive = true;
    let opened: ClipSource | null = null;
    let strip: ClipSource | null = null;
    const still = async () => {
      const image = await readPhoto(file);
      if (!alive) return;
      if (image) setSource({ image, mask: null });
      else setFailed(true);
    };
    const moves = file.type.startsWith("video/") || file.type === "image/gif" || file.type === "image/webp";
    if (!moves) {
      void still();
    } else {
      void import("@/lib/media/clip-frames").then(async ({ openClip, filmstrip }) => {
        const c = await openClip(file);
        if (!alive) return c?.dispose();
        // A picture that doesn't move after all (a still GIF or WebP, or no decoder for it) is a photo.
        if (!c) return file.type.startsWith("video/") ? setFailed(true) : void still();
        opened = c;
        const scale = Math.min(1, MAX_SOURCE_SIDE / Math.max(c.width, c.height));
        const image = canvas(Math.max(1, Math.round(c.width * scale)), Math.max(1, Math.round(c.height * scale)));
        intoFrame(image, await c.frameAt(0), c);
        if (!alive) return;
        setClip(c);
        setStretch({ start: 0, end: Math.min(c.duration, ANIMATED_STICKER_SECONDS) });
        setSource({ image, mask: null });
        // The filmstrip from a reader of its own, so it doesn't stop the preview.
        const reader = c.kind === "video" ? await openClip(file) : c;
        if (!alive) {
          if (reader !== c) reader?.dispose();
          return;
        }
        strip = reader;
        if (!strip) return;
        await filmstrip(strip, FILM_FRAMES, 112, (i, url) => {
          if (alive) setFrames((f) => f.map((x, j) => (j === i ? url : x)));
        });
      });
    }
    return () => {
      alive = false;
      if (strip && strip !== opened) strip.dispose();
      opened?.dispose();
    };
  }, [file]);

  // Rounded and Cut out cross over: the sticker as it was is copied over the frame and fades as the new shape is drawn under
  // it, so a switch (and the person framed afresh) is seen to happen rather than jumping.
  const ghost = useRef<HTMLCanvasElement>(null);
  const drawnAs = `${shape}|${!!source?.mask}`;
  const lastDrawnAs = useRef(drawnAs);
  useLayoutEffect(() => {
    if (lastDrawnAs.current === drawnAs) return;
    lastDrawnAs.current = drawnAs;
    const g = ghost.current;
    const c = out.current;
    const gx = g?.getContext("2d");
    if (!g || !c || !gx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gx.clearRect(0, 0, g.width, g.height);
    gx.drawImage(c, 0, 0);
    g.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.03)" }], { duration: 340, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" });
  }, [drawnAs]);

  // A still sticker is drawn again whenever anything changes, at most once a frame. One that moves is drawn on every
  // frame from its clip, the stretch playing on a loop, until it is sent.
  useLayoutEffect(() => {
    const c = out.current;
    if (!c || !source || clip) return;
    const id = requestAnimationFrame(() => render(c, source, view, shape, outlineShown, text, page));
    return () => cancelAnimationFrame(id);
  }, [source, view, shape, outlineShown, text, page, clip]);
  const sending = busy !== null;
  useEffect(() => {
    const c = out.current;
    if (!c || !source || !clip || sending) return;
    const playing = clip.live(stretch.start, stretch.end);
    live.current = playing;
    let id = 0;
    const tick = () => {
      if (!encoding.current) {
        const l = look.current;
        intoFrame(source.image, playing.now(), clip);
        render(c, source, l.view, "rounded", l.outline, l.text, l.page);
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(id);
      playing.stop();
      live.current = null;
    };
  }, [source, clip, stretch, sending]);

  const update = useCallback(
    (next: View) => {
      if (source) setView(settle(source.image, next, shape));
    },
    [source, shape],
  );

  const chooseShape = async (next: Shape) => {
    setNote(null);
    if (!source) return;
    if (next === "rounded") {
      setShape("rounded");
      setView((v) => settle(source.image, { ...v, zoom: Math.max(1, v.zoom) }, "rounded"));
      return;
    }
    if (source.mask) {
      setShape("cutout");
      setView(fitPerson(source.image, source.mask) ?? view);
      return;
    }
    setShape("cutout");
    setCutting(true);
    try {
      const { personMask } = await import("@/lib/video-effects/cutout");
      const mask = await personMask(source.image);
      const fit = mask ? fitPerson(source.image, mask) : null;
      if (!mask || !fit) {
        setShape("rounded");
        setNote(t("thread.stickerMaker.noPerson"));
        return;
      }
      setSource({ image: source.image, mask });
      setView(fit);
    } catch {
      setShape("rounded");
      setNote(t("thread.stickerMaker.cutFailed"));
    } finally {
      setCutting(false);
    }
  };

  // Screen pixels to sticker pixels.
  const ratio = () => STICKER_SIDE / (frame.current?.getBoundingClientRect().width || STICKER_SIDE);
  // Whether a point on the frame (sticker pixels) is on the words, so a drag there moves them rather than the picture.
  const onWords = (px: number, py: number): boolean => {
    if (!text?.value.trim()) return false;
    const ctx = out.current?.getContext("2d");
    if (!ctx) return false;
    const box = textBox(ctx, text, page);
    return Math.abs(px - text.x) <= box.w / 2 + 16 && Math.abs(py - text.y) <= box.h / 2 + 16;
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!source || cutting || busy !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    const box = frame.current?.getBoundingClientRect();
    const k = ratio();
    const onText = pts.length === 1 && !!box && !!text && onWords((e.clientX - box.left) * k, (e.clientY - box.top) * k);
    gesture.current = { view, dist, cx, cy, text: onText && text ? { x: text.x, y: text.y } : null };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const g = gesture.current;
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    const k = ratio();
    if (g.text && pts.length === 1) {
      const edge = MARGIN + OUTLINE + 24;
      const at = { x: clamp(g.text.x + (cx - g.cx) * k, edge, STICKER_SIDE - edge), y: clamp(g.text.y + (cy - g.cy) * k, edge, STICKER_SIDE - edge) };
      setText((tx) => (tx ? { ...tx, ...at } : tx));
      return;
    }
    let zoom = g.view.zoom;
    if (pts.length > 1 && g.dist > 0) zoom = g.view.zoom * (Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) / g.dist);
    update({ zoom, x: g.view.x + (cx - g.cx) * k, y: g.view.y + (cy - g.cy) * k });
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    const pts = [...pointers.current.values()];
    // The finger still down carries on from here.
    if (pts.length) gesture.current = { view, dist: 0, cx: pts[0].x, cy: pts[0].y, text: null };
    else gesture.current = null;
  };
  const onWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (!source) return;
    update({ ...view, zoom: view.zoom * Math.exp(-e.deltaY / 400) });
  };

  const addText = () => {
    setText({ value: "", font: "sans", color: "#ffffff", size: 72, x: STICKER_SIDE / 2, y: STICKER_SIDE - MARGIN - OUTLINE - 64 });
    requestAnimationFrame(() => textField.current?.focus());
  };

  // A sticker that moves: each frame drawn and written as WebP by the browser, then put together as one animated WebP.
  // Null when this browser can't write WebP.
  const encodeAnimated = async (c: HTMLCanvasElement, src: Source, from: ClipSource): Promise<MadeSticker | null> => {
    const times = frameTimes(stretch);
    const { animatedWebp, webpFrame } = await import("@/lib/media/animated-webp");
    for (const [tryAt, quality] of ANIM_QUALITIES.entries()) {
      const parts: Uint8Array[] = [];
      for (const [i, at] of times.entries()) {
        intoFrame(src.image, await from.frameAt(at), from);
        render(c, src, view, "rounded", outline ? 1 : 0, text, page);
        const blob = await toBlob(c, "image/webp", quality);
        const part = blob && blob.type === "image/webp" ? await webpFrame(blob) : null;
        if (!part) return null;
        parts.push(part);
        setBusy((tryAt + (i + 1) / times.length) / ANIM_QUALITIES.length);
      }
      const made = animatedWebp(parts, STICKER_SIDE, STICKER_SIDE, times.map(() => 1000 / ANIMATED_STICKER_FPS));
      if (made.size <= ANIM_TARGET_BYTES || tryAt === ANIM_QUALITIES.length - 1) return { blob: made, anim: true };
    }
    return null;
  };

  // Where WebP can't be written: the frames recorded as a short silent clip, played through once at their own pace.
  const recordClip = async (c: HTMLCanvasElement, src: Source, from: ClipSource): Promise<MadeSticker | null> => {
    if (typeof MediaRecorder === "undefined" || typeof c.captureStream !== "function") return null;
    const type = ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m));
    const stream = c.captureStream(ANIMATED_STICKER_FPS);
    const rec = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 900_000 });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const stopped = new Promise<void>((resolve) => (rec.onstop = () => resolve()));
    const times = frameTimes(stretch);
    rec.start();
    for (const [i, at] of times.entries()) {
      const shown = performance.now();
      intoFrame(src.image, await from.frameAt(at), from);
      render(c, src, view, "rounded", outline ? 1 : 0, text, page, true);
      setBusy((i + 1) / times.length);
      await new Promise((r) => setTimeout(r, Math.max(0, 1000 / ANIMATED_STICKER_FPS - (performance.now() - shown))));
    }
    rec.stop();
    await stopped;
    stream.getTracks().forEach((tr) => tr.stop());
    const blob = new Blob(chunks, { type: (rec.mimeType || type || "video/webm").split(";")[0] });
    return blob.size ? { blob, clip: true } : null;
  };

  const send = async () => {
    const c = out.current;
    if (!c || !source || busy !== null) return;
    setNote(null);
    if (!clip) {
      setBusy(0);
      render(c, source, view, shape, outline ? 1 : 0, text, page);
      const blob = await exportSticker(c);
      setBusy(null);
      if (blob) onDone({ blob });
      else setNote(t("errors.media.photoUnreadableTry"));
      return;
    }
    setBusy(0);
    encoding.current = true;
    live.current?.stop();
    const made = (await encodeAnimated(c, source, clip).catch(() => null)) ?? (await recordClip(c, source, clip).catch(() => null));
    encoding.current = false;
    setBusy(null);
    if (made) onDone(made);
    else setNote(t("thread.stickerMaker.cantMove"));
  };

  if (failed) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <p className="max-w-[32ch] text-[14px] leading-relaxed text-muted-foreground">{file.type.startsWith("video/") ? t("errors.media.videoUnreadable") : t("errors.media.photoUnreadableTry")}</p>
        <Button variant="glass" onClick={onClose}>{t("common.close")}</Button>
      </div>
    );
  }

  const minZoom = shape === "rounded" ? 1 : MIN_ZOOM;
  const working = !source || cutting || busy !== null;
  return (
    <div ref={rootRef} className="flex flex-col gap-3.5" data-sticker-maker={moving ? "moving" : "still"}>
      <div
        ref={frame}
        role="img"
        aria-label={t("thread.stickerMaker.preview")}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className={cn(
          "relative mx-auto aspect-square w-full max-w-[300px] touch-none overflow-hidden rounded-[26px] border border-foreground/[0.08] select-none md:max-w-[320px]",
          source && !working ? "cursor-grab active:cursor-grabbing" : "cursor-default",
        )}
        style={{
          background:
            "repeating-conic-gradient(color-mix(in oklab, var(--foreground) 5%, var(--background)) 0% 25%, var(--background) 0% 50%) 0 0 / 22px 22px",
        }}
      >
        {/* Sending, the new sticker flies from here to its place in the chat (lib/send-flight.ts). */}
        <canvas ref={out} data-flight-source="" width={STICKER_SIDE} height={STICKER_SIDE} className={cn("absolute inset-0 size-full transition-opacity duration-200", (!source || cutting) && "opacity-40")} />
        <canvas ref={ghost} aria-hidden width={STICKER_SIDE} height={STICKER_SIDE} className="pointer-events-none absolute inset-0 size-full opacity-0" />
        {moving && (
          <span aria-hidden className="absolute start-2.5 top-2.5 rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
            {t("thread.stickerMaker.moving")}
          </span>
        )}
        {working && (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2.5" aria-live="polite">
            <span className="glass-strong grid size-12 place-items-center rounded-full shadow-[0_8px_20px_-10px_rgb(0_0_0/0.4)]">
              <Spinner size={20} />
            </span>
            {cutting && <span className="glass-strong rounded-full px-3 py-1.5 text-[12.5px] font-medium">{t("thread.stickerMaker.cutting")}</span>}
            {busy !== null && moving && (
              <span className="glass-strong rounded-full px-3 py-1.5 text-[12.5px] font-medium tabular-nums">{t("thread.stickerMaker.making", { percent: Math.round(busy * 100) })}</span>
            )}
          </span>
        )}
      </div>

      {clip && (
        <ClipTrimmer duration={clip.duration} max={ANIMATED_STICKER_SECONDS} value={stretch} onChange={setStretch} frames={frames} playhead={() => live.current?.time() ?? null} />
      )}

      {note && <p className="text-center text-[12.5px] leading-snug text-muted-foreground">{note}</p>}

      <div className="flex items-center gap-2.5 px-1">
        <button type="button" aria-label={t("thread.stickerMaker.zoomOut")} disabled={!source || view.zoom <= minZoom + 0.001} onClick={() => update({ ...view, zoom: view.zoom / 1.2 })} className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground disabled:opacity-35">
          <ZoomOut size={18} strokeWidth={1.8} />
        </button>
        <input
          type="range"
          min={Math.log(minZoom)}
          max={Math.log(MAX_ZOOM)}
          step={0.01}
          value={Math.log(view.zoom)}
          disabled={!source || cutting}
          onChange={(e) => update({ ...view, zoom: Math.exp(Number(e.target.value)) })}
          aria-label={t("thread.stickerMaker.zoom")}
          className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-foreground/[0.12] accent-(--foreground) disabled:opacity-40 [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-(--foreground) [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-(--foreground) [&::-webkit-slider-thumb]:shadow-[0_2px_6px_rgb(0_0_0/0.3)]"
        />
        <button type="button" aria-label={t("thread.stickerMaker.zoomIn")} disabled={!source || view.zoom >= MAX_ZOOM - 0.001} onClick={() => update({ ...view, zoom: view.zoom * 1.2 })} className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground disabled:opacity-35">
          <ZoomIn size={18} strokeWidth={1.8} />
        </button>
      </div>

      {!moving && (
        <Segmented
          id="sticker-shape"
          label={t("thread.stickerMaker.shape")}
          value={shape}
          onChange={(v) => void chooseShape(v)}
          options={[
            { value: "rounded", label: t("thread.stickerMaker.rounded") },
            { value: "cutout", label: t("thread.stickerMaker.cutOut") },
          ]}
        />
      )}

      <div className="glass flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <span className="text-[15px]">{t("thread.stickerMaker.outline")}</span>
        <Switch checked={outline} onChange={setOutline} label={t("thread.stickerMaker.outline")} />
      </div>

      {/* Add text opens into the words' own tools, and they fold back into the button when the words are taken off. */}
      <AnimatePresence initial={false}>
        {text ? (
          <Reveal key="tools">
            <TextTools text={text} page={page} inputRef={textField} onChange={setText} onRemove={() => setText(null)} />
          </Reveal>
        ) : (
          <Reveal key="add">
            <Button variant="glass" className="w-full" disabled={!source} onClick={addText} data-sticker-add-text>
              <Type size={17} strokeWidth={1.9} /> {t("media.editor.addText")}
            </Button>
          </Reveal>
        )}
      </AnimatePresence>

      <Button className="mt-1 w-full" disabled={working} onClick={() => void send()} data-sticker-send>
        {t("thread.stickerMaker.send")}
      </Button>
    </div>
  );
}

// The words' own controls: the words, the face, the colour and the size, and a button that takes them off.
function TextTools({ text, page, inputRef, onChange, onRemove }: { text: StickerText; page: string; inputRef: RefObject<HTMLInputElement | null>; onChange: (t: StickerText) => void; onRemove: () => void }) {
  const { t } = useI18n();
  return (
    <div className="glass flex flex-col gap-3 rounded-2xl p-3" data-sticker-text-tools>
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          value={text.value}
          onChange={(e) => onChange({ ...text, value: e.target.value.slice(0, TEXT_MAX) })}
          maxLength={TEXT_MAX}
          dir="auto"
          placeholder={t("thread.stickerMaker.textPlaceholder")}
          aria-label={t("thread.stickerMaker.text")}
          enterKeyHint="done"
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          className="h-10 min-w-0 flex-1 rounded-xl bg-foreground/[0.06] px-3 text-[15px] outline-none focus-visible:ring-2 focus-visible:ring-foreground/25"
          data-sticker-text
        />
        <button type="button" onClick={onRemove} aria-label={t("thread.stickerMaker.removeText")} title={t("thread.stickerMaker.removeText")} className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground">
          <X size={17} strokeWidth={1.9} />
        </button>
      </div>
      <div role="radiogroup" aria-label={t("media.editor.font")} className="grid grid-cols-5 gap-1.5">
        {TEXT_FONTS.map((f) => {
          const on = text.font === f.key;
          return (
            <button
              key={f.key}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={t(`media.editor.font.${f.key}`)}
              title={t(`media.editor.font.${f.key}`)}
              onClick={() => onChange({ ...text, font: f.key })}
              data-sticker-font={f.key}
              className={cn("hit-area relative grid h-10 place-items-center rounded-xl text-[17px] transition-colors", on ? "metal" : "bg-foreground/[0.05] text-foreground/80 hover:bg-foreground/[0.09]")}
              style={{ fontFamily: familyOf(f.key, page), fontWeight: f.weight }}
            >
              Aa
            </button>
          );
        })}
      </div>
      <div role="radiogroup" aria-label={t("media.editor.colour")} className="flex items-center justify-between gap-1">
        {SWATCHES.map((s) => {
          const on = s.value === text.color;
          return (
            <button
              key={s.key}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={t(`media.editor.color.${s.key}`)}
              title={t(`media.editor.color.${s.key}`)}
              onClick={() => onChange({ ...text, color: s.value })}
              data-sticker-colour={s.key}
              className={cn("hit-area relative grid size-8 place-items-center rounded-full transition-transform duration-150", on ? "scale-110" : "hover:scale-105 active:scale-[0.96]")}
            >
              <span
                className="block size-[24px] rounded-full"
                style={{ background: s.value, boxShadow: on ? "0 0 0 2.5px var(--background), 0 0 0 4.5px var(--foreground)" : "inset 0 0 0 1.5px color-mix(in oklab, var(--foreground) 22%, transparent)" }}
              />
            </button>
          );
        })}
      </div>
      <label className="flex items-center gap-3">
        <span className="text-[13px] text-muted-foreground">{t("thread.stickerMaker.textSize")}</span>
        <input
          type="range"
          min={TEXT_MIN_PX}
          max={TEXT_MAX_PX}
          step={1}
          value={text.size}
          onChange={(e) => onChange({ ...text, size: Number(e.target.value) })}
          aria-label={t("thread.stickerMaker.textSize")}
          className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-foreground/[0.12] accent-(--foreground) [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-(--foreground) [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-(--foreground) [&::-webkit-slider-thumb]:shadow-[0_2px_6px_rgb(0_0_0/0.3)]"
        />
      </label>
    </div>
  );
}
