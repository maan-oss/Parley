"use client";

import { GlassRange } from "./glass-controls";
import { stripPhotoMetadata } from "@/lib/media/strip-metadata";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Crop, FileImage, Pencil, RotateCw, Smartphone, Sticker, Trash2, Type, Undo2, WandSparkles, X } from "lucide-react";
import { Send } from "./glyphs";
import { DrawToolArt } from "./draw-tools";
import { ColourPopover, StrokeIcon } from "./colour-popover";
import { cn } from "@/lib/cn";
import { StoryTool, useStoryOpen } from "./story-frame";
import { HdIcon } from "./ui";
import { haptic } from "@/lib/haptics";
import { failure, type Failure } from "@/lib/i18n/errors";
import { useI18n } from "./i18n";
import { fade, ViewOnceIcon, spring, useLayer, useMounted, useReduceMotion } from "./ui";
import { HdButton, QualityHint, useQualityHint } from "./media-quality";
import type { MediaQuality, User } from "@/lib/types";
import { PHOTO_SIDE, encodePhoto, primeImageFormats, tinyThumb } from "@/lib/media/image";
import { useMentionPicker } from "./status-mentions";
import { BOX_PAD, Dock, LINE_EM, OUTLINE_EM, PLAIN_PAD, RANGE, SizeSlider, TEXT_MAX, TEXT_MIN, TEXT_START, TEXT_WEIGHT, TextWriter, WRAP_EM, contrastOf, fontFamilyOf, inkOf, INK, type TextFont, type TextStyle, type Typing } from "./text-look";
import { motionPhotoOf, openClip, type ClipReader } from "@/lib/media/motion-photo";
import { MotionStrip } from "./motion-strip";
import { lazyPart } from "./lazy";
import { toneSwatches, tonedPhoto, type Tone } from "@/lib/media/photo-tone";

// The emoji to put on the photo as stickers: its sheet's code comes the first time it is opened.
const StickerSheet = lazyPart(() => import("./photo-stickers").then((m) => m.PhotoStickerSheet));

// The photo editor that opens after choosing one photo to send. Crop to any shape, zoom in, turn it a quarter at a
// time, draw on it, write on it, tap Done, add a caption or make it view once, and send. What goes is the edited
// picture, drawn in the browser at most 1280 pixels on its longer side, or 2560 with HD on (lib/media/image.ts: WebP
// where the browser writes it, otherwise JPEG); the original file never leaves the device unless Send original is on.
//
// Drawings and text are kept in the photo's own pixels, as it was taken (before any turn), so they stay where they
// were put through a crop, a turn or a zoom, and they are drawn into the JPEG at its full size when it is sent.

// What went wrong, as an error code (errors.media.*), so the caller can show it in the person's language and
// act on the code: "media.photoUnreadable" means the picture can't be edited at all.
export type PhotoEditorError = Pick<Failure, "error" | "code" | "vars">;

// The edited picture, as binary, with its size and what goes with it.
export interface EditedPhoto {
  blob: Blob;
  w: number;
  h: number;
  caption: string;
  viewOnce: boolean;
  // For the other person's home screen (lib/types.ts, meta.home).
  home?: boolean;
  // A tiny picture of it for the message (lib/media/image.ts), so it shows blurred where it waits for a tap.
  thumb?: string;
  quality: MediaQuality;
  // Whether it was cropped, turned, drawn on or written on: a motion photo's clip goes with it only when it wasn't.
  edited?: boolean;
  // A motion photo sent with its clip (motion-strip.tsx): the clip, and the moment of it the photo is, in seconds (the one
  // picked in the strip, or the camera's own when it says). Left out when it goes as a still.
  motion?: { clip: Blob; cover: number | null };
}

// How many frames the strip under a motion photo shows, and how large each is read (pixels on its longer side).
const STRIP_FRAMES = 9;
const STRIP_SIDE = 160;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

// While cropping: the part kept (crop) and the part of the picture on screen (view). Both are in 0–1 units of the
// turned picture. The view has the picture's own shape, a 1/zoom share of each side, so zooming in shows less of
// the picture larger while the crop frame keeps its place on screen.
interface Frame {
  crop: Rect;
  view: Rect;
}

type Rotation = 0 | 90 | 180 | 270;
// The crop frame's handles: the four sides and the four corners. A handle moves the sides it names.
type Handle = "n" | "e" | "s" | "w" | "nw" | "ne" | "sw" | "se";
type DragKind = "move" | "pan" | Handle;

// A point of the photo as it was taken, in its own pixels.
interface Point {
  x: number;
  y: number;
}

// The kinds of ink: a pen, a marker (broader), a highlighter (broad and see-through) and a ruler (one straight line).
type InkTool = "pen" | "marker" | "highlighter" | "ruler";
// Every tool in the draw kit: the inks, an eraser that takes whole strokes, and a lasso that picks strokes to move or delete.
type DrawTool = InkTool | "eraser" | "lasso";

// One stroke: its points in the photo's pixels, and its width in the same pixels. `tool` is its kind of ink (a pen when
// left out, as strokes made before the kit had more than one).
interface Stroke {
  id: string;
  color: string;
  width: number;
  points: Point[];
  tool?: InkTool;
}


// A piece of text on the photo. (x, y) is its middle and `size` its letters' size, both in the photo's pixels; `angle`
// turns it (radians), and `wrap` is the widest a line gets, in units of its size, so it keeps its lines when resized.
// `font` is its look (sans when left out, as texts made before looks were).
interface TextMark {
  id: string;
  text: string;
  color: string;
  style: TextStyle;
  font?: TextFont;
  x: number;
  y: number;
  size: number;
  angle: number;
  wrap: number;
  // An emoji put on as a sticker: drawn as it is, with no shadow, and tapped it is picked rather than written in.
  sticker?: true;
}

interface Marks {
  strokes: Stroke[];
  texts: TextMark[];
}

// The editor as it was before one edit, for Undo. `kind` says what the edit was, so Undo while drawing only takes
// back strokes.
interface Snapshot {
  rotation: Rotation;
  frame: Frame;
  marks: Marks;
  kind: "transform" | "draw" | "text";
  spot: Spot;
}

// Where the photo sits on a story's card: how much larger than it first fits, and how far its middle is off the card's, in
// card widths.
interface Spot {
  zoom: number;
  dx: number;
  dy: number;
}
const MIDDLE: Spot = { zoom: 1, dx: 0, dy: 0 };
const CARD_SHAPE = 9 / 16;


const FULL: Rect = { x: 0, y: 0, w: 1, h: 1 };
const START: Frame = { crop: FULL, view: FULL };
const NO_MARKS: Marks = { strokes: [], texts: [] };
const MIN_CROP_PX = 44;
const MAX_ZOOM = 5;
const STEP = 0.02;
const ZOOM_STEP = 0.25;
const MAX_HISTORY = 200;
const MAX_TEXT = 300;

// The pen's widths and the text's sizes, in pixels on screen.
const PEN_MIN = 3;
const PEN_MAX = 36;


const RTL_TEXT = /^[^A-Za-zÀ-ɏͰ-ϿЀ-ӿऀ-෿]*[֐-ࣿיִ-﷿ﹰ-﻿]/;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
// The time an edit was made, for grouping a burst of them into one step of Undo. Only read in event handlers.
const clock = () => Date.now();
const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

// Whether a kind of ink is drawn again whole while it is made, rather than piece by piece: a ruler changes shape as the
// finger moves, and a highlighter is see-through, so pieces drawn one by one would show where they overlap.
const redrawsWhole = (t?: InkTool) => t === "ruler" || t === "highlighter";

// How far a point of the photo is from one piece of a line (a segment between two points).
function segmentDistance(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = dx * dx + dy * dy;
  const t = len ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / len, 0, 1) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

// How far a point of the photo is from a stroke: from its nearest piece of line.
function distanceTo(s: Stroke, p: Point): number {
  const pts = s.points;
  if (pts.length === 1) return Math.hypot(p.x - pts[0].x, p.y - pts[0].y);
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) best = Math.min(best, segmentDistance(p, pts[i - 1], pts[i]));
  return best;
}

// Whether a point of the photo is inside the loop the lasso drew (even–odd rule).
function insidePolygon(p: Point, loop: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const a = loop[i];
    const b = loop[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

function rotatedSize(bmp: ImageBitmap, rotation: Rotation) {
  return rotation % 180 ? { rw: bmp.height, rh: bmp.width } : { rw: bmp.width, rh: bmp.height };
}

// The crop turns with the picture: a quarter turn clockwise maps (x, y) to (1 - y, x).
function rotateRect(r: Rect): Rect {
  return { x: 1 - r.y - r.h, y: r.x, w: r.h, h: r.w };
}

// Where a point of the photo (its own pixels) is in the turned picture, in 0–1 units, and back. The same turns as
// place() below.
function turned(bmp: ImageBitmap, rotation: Rotation, p: Point): Point {
  const W = bmp.width;
  const H = bmp.height;
  if (rotation === 90) return { x: (H - p.y) / H, y: p.x / W };
  if (rotation === 180) return { x: (W - p.x) / W, y: (H - p.y) / H };
  if (rotation === 270) return { x: p.y / H, y: (W - p.x) / W };
  return { x: p.x / W, y: p.y / H };
}

function unturned(bmp: ImageBitmap, rotation: Rotation, u: Point): Point {
  const W = bmp.width;
  const H = bmp.height;
  if (rotation === 90) return { x: u.y * W, y: H - u.x * H };
  if (rotation === 180) return { x: W - u.x * W, y: H - u.y * H };
  if (rotation === 270) return { x: W - u.y * W, y: u.x * H };
  return { x: u.x * W, y: u.y * H };
}

// Inside the picture, and at least the smallest size a frame can be.
function insidePicture(r: Rect, minW: number, minH: number): Rect {
  let x0 = Math.max(0, r.x);
  let y0 = Math.max(0, r.y);
  let x1 = Math.min(1, r.x + r.w);
  let y1 = Math.min(1, r.y + r.h);
  if (x1 - x0 < minW) {
    const cx = clamp((x0 + x1) / 2, minW / 2, 1 - minW / 2);
    x0 = cx - minW / 2;
    x1 = cx + minW / 2;
  }
  if (y1 - y0 < minH) {
    const cy = clamp((y0 + y1) / 2, minH / 2, 1 - minH / 2);
    y0 = cy - minH / 2;
    y1 = cy + minH / 2;
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

// The view kept inside the picture and around the crop, no smaller than the most zoom allows.
function viewAround(v: Rect, c: Rect): Rect {
  const side = clamp(v.w, Math.max(c.w, c.h, 1 / MAX_ZOOM), 1);
  return {
    x: clamp(v.x, Math.max(0, c.x + c.w - side), Math.min(1 - side, c.x)),
    y: clamp(v.y, Math.max(0, c.y + c.h - side), Math.min(1 - side, c.y)),
    w: side,
    h: side,
  };
}

// Zooms to `zoom` about the point (px, py) of the picture, which stays where it is on screen. The crop frame keeps
// its place on screen too, so it now holds less of the picture. `min` is the smallest frame, as a share of the view.
function zoomAbout(f: Frame, zoom: number, px: number, py: number, min: { w: number; h: number }): Frame {
  const side = 1 / clamp(zoom, 1, MAX_ZOOM);
  const k = side / f.view.w;
  const scale = (r: Rect): Rect => ({ x: px + (r.x - px) * k, y: py + (r.y - py) * k, w: r.w * k, h: r.h * k });
  const crop = insidePicture(scale(f.crop), min.w * side, min.h * side);
  return { crop, view: viewAround(scale(f.view), crop) };
}

// Moves the picture under the frame by (dx, dy) of the picture, as far as the picture goes.
function panBy(f: Frame, dx: number, dy: number): Frame {
  const sx = clamp(dx, -f.view.x, 1 - f.view.x - f.view.w);
  const sy = clamp(dy, -f.view.y, 1 - f.view.y - f.view.h);
  return { crop: { ...f.crop, x: f.crop.x + sx, y: f.crop.y + sy }, view: { ...f.view, x: f.view.x + sx, y: f.view.y + sy } };
}

// Sets a canvas up to draw in the photo's own pixels, showing one region of the turned picture (0–1 units) across the
// whole canvas.
function place(ctx: CanvasRenderingContext2D, w: number, h: number, bmp: ImageBitmap, rotation: Rotation, region: Rect) {
  const { rw, rh } = rotatedSize(bmp, rotation);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(w / (region.w * rw), h / (region.h * rh));
  ctx.translate(-region.x * rw, -region.y * rh);
  if (rotation === 90) {
    ctx.translate(rw, 0);
    ctx.rotate(Math.PI / 2);
  } else if (rotation === 180) {
    ctx.translate(rw, rh);
    ctx.rotate(Math.PI);
  } else if (rotation === 270) {
    ctx.translate(0, rh);
    ctx.rotate(-Math.PI / 2);
  }
}

function strokeStyle(ctx: CanvasRenderingContext2D, s: Stroke) {
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  // Set on every stroke, so a highlighter's see-through never leaks into the next thing drawn.
  ctx.globalAlpha = s.tool === "highlighter" ? HIGHLIGHT_ALPHA : 1;
  ctx.lineWidth = s.tool === "marker" ? Math.max(1, s.width * NIB_THICK) : s.width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
}

// The marker is not a bigger pen: it has a felt marker's flat chisel tip, held at a slant, so its line is broad going one
// way and fine going the other, and a word written with it has a hand-lettered thick and thin. The pen is a fine round tip,
// the same width whichever way it goes.
const NIB_ANGLE = -Math.PI / 4.5;
const NIB_THICK = 0.16;
function nibOf(s: Stroke): Point {
  const half = s.width / 2;
  return { x: Math.cos(NIB_ANGLE) * half, y: Math.sin(NIB_ANGLE) * half };
}
// The tip dragged from a to b: the band it sweeps, filled, and edged with the tip's own thickness.
function chisel(ctx: CanvasRenderingContext2D, a: Point, b: Point, n: Point) {
  ctx.beginPath();
  ctx.moveTo(a.x + n.x, a.y + n.y);
  ctx.lineTo(b.x + n.x, b.y + n.y);
  ctx.lineTo(b.x - n.x, b.y - n.y);
  ctx.lineTo(a.x - n.x, a.y - n.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

// A stroke, smoothed: straight to the middle of its first two points, then a curve through each point to the middle of
// the next pair, then straight to its last point. Drawn piece by piece while the finger moves (paintPiece), the same
// pieces in the same order, so what is drawn live is what is kept.
function paintStroke(ctx: CanvasRenderingContext2D, s: Stroke) {
  const p = s.points;
  strokeStyle(ctx, s);
  if (s.tool === "marker") {
    const n = nibOf(s);
    if (p.length === 1) chisel(ctx, p[0], p[0], n);
    for (let i = 1; i < p.length; i++) chisel(ctx, p[i - 1], p[i], n);
    return;
  }
  if (p.length === 1) {
    ctx.beginPath();
    ctx.arc(p[0].x, p[0].y, s.width / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(p[0].x, p[0].y);
  const m0 = mid(p[0], p[1]);
  ctx.lineTo(m0.x, m0.y);
  for (let i = 1; i < p.length - 1; i++) {
    const m = mid(p[i], p[i + 1]);
    ctx.quadraticCurveTo(p[i].x, p[i].y, m.x, m.y);
  }
  const last = p[p.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
}

// The piece of a stroke that point k adds, or (end) the last straight piece. Point 0 alone is a dot.
function paintPiece(ctx: CanvasRenderingContext2D, s: Stroke, k: number, end = false) {
  const p = s.points;
  strokeStyle(ctx, s);
  if (s.tool === "marker") {
    // Straight from the last point to this one, as the whole stroke is drawn (paintStroke).
    const n = nibOf(s);
    if (k === 0) chisel(ctx, p[0], p[0], n);
    else if (!end) chisel(ctx, p[k - 1], p[k], n);
    return;
  }
  ctx.beginPath();
  if (k === 0) {
    ctx.arc(p[0].x, p[0].y, s.width / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  if (end) {
    const a = mid(p[k - 1], p[k]);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(p[k].x, p[k].y);
  } else if (k === 1) {
    const m = mid(p[0], p[1]);
    ctx.moveTo(p[0].x, p[0].y);
    ctx.lineTo(m.x, m.y);
  } else {
    const a = mid(p[k - 2], p[k - 1]);
    const b = mid(p[k - 1], p[k]);
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(p[k - 1].x, p[k - 1].y, b.x, b.y);
  }
  ctx.stroke();
}

const fontOf = (size: number, family: string) => `${TEXT_WEIGHT} ${size}px ${family || "sans-serif"}`;

// How much wider each kind of ink is than the pen at the same size, and how see-through the highlighter is.
const INK_WIDTH: Record<InkTool, number> = { pen: 1, marker: 2.2, highlighter: 3.2, ruler: 1 };
const HIGHLIGHT_ALPHA = 0.45;
const DRAW_TOOLS: DrawTool[] = ["pen", "marker", "highlighter", "ruler", "eraser"];

// The bars' sets of buttons, and how a set comes and goes as the mode changes (the top drops in, the bottom rises in).
const barSet = "flex min-w-0 flex-1 items-center gap-1.5 min-[400px]:gap-2";
const barIn = { opacity: 0, y: -8 };
const barRest = { opacity: 1, y: 0 };
const barOut = { opacity: 0, y: 6 };
const dockIn = { opacity: 0, y: 14 };
const dockOut = { opacity: 0, y: 10 };

// Canvas text: no hinting, so its edges stay smooth at any size where the browser supports it, and the picture is
// smoothed at the highest quality it offers.
function smoothCanvas(ctx: CanvasRenderingContext2D) {
  ctx.imageSmoothingQuality = "high";
  (ctx as CanvasRenderingContext2D & { textRendering: string }).textRendering = "geometricPrecision";
}

let measurer: CanvasRenderingContext2D | null = null;
function measureContext() {
  measurer ??= document.createElement("canvas").getContext("2d");
  return measurer;
}

// A text's lines, broken where the next word no longer fits (a word longer than a line is broken where it reaches the
// edge), as the field it was typed in breaks them.
function wrapText(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  const fits = (s: string) => ctx.measureText(s).width <= max;
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const next = line === "" ? word : `${line} ${word}`;
      if (fits(next)) {
        line = next;
        continue;
      }
      if (line !== "") out.push(line);
      let rest = Array.from(word);
      while (rest.length > 1 && !fits(rest.join(""))) {
        let n = rest.length - 1;
        while (n > 1 && !fits(rest.slice(0, n).join(""))) n -= 1;
        out.push(rest.slice(0, n).join(""));
        rest = rest.slice(n);
      }
      line = rest.join("");
    }
    out.push(line);
  }
  return out;
}

interface TextLayout {
  lines: string[];
  lineH: number;
  // The words' block, and the block with the room around it (the box, or the hit area of plain text).
  w: number;
  h: number;
  outerW: number;
  outerH: number;
}

function layoutText(m: TextMark, family: string): TextLayout {
  const ctx = measureContext();
  const lineH = m.size * LINE_EM;
  if (!ctx) return { lines: [m.text], lineH, w: m.size, h: lineH, outerW: m.size, outerH: lineH };
  ctx.font = fontOf(m.size, fontFamilyOf(m.font, family));
  const lines = wrapText(ctx, m.text, m.wrap * m.size);
  const w = Math.max(m.size * 0.5, ...lines.map((l) => ctx.measureText(l).width));
  const h = lines.length * lineH;
  const pad = m.style === "box" ? BOX_PAD : PLAIN_PAD;
  return { lines, lineH, w, h, outerW: w + pad.x * 2 * m.size, outerH: h + pad.y * 2 * m.size };
}


function paintText(ctx: CanvasRenderingContext2D, m: TextMark, family: string, faded: boolean) {
  const L = layoutText(m, family);
  ctx.save();
  ctx.globalAlpha = faded ? 0.4 : 1;
  ctx.translate(m.x, m.y);
  ctx.rotate(m.angle);
  // A shadow is set in canvas pixels, whatever the drawing's scale, so it is sized from that scale.
  const T = ctx.getTransform();
  const k = Math.hypot(T.a, T.b);
  if (m.style === "box") {
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.roundRect(-L.outerW / 2, -L.outerH / 2, L.outerW, L.outerH, BOX_PAD.radius * m.size);
    ctx.fill();
  } else if (m.style === "plain" && m.color !== INK && !m.sticker) {
    ctx.shadowColor = "rgb(0 0 0 / 0.35)";
    ctx.shadowBlur = m.size * 0.18 * k;
    ctx.shadowOffsetY = m.size * 0.03 * k;
  }
  ctx.fillStyle = inkOf(m);
  ctx.font = fontOf(m.size, fontFamilyOf(m.font, family));
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = RTL_TEXT.test(m.text) ? "rtl" : "ltr";
  const at = (i: number) => -L.h / 2 + (i + 0.5) * L.lineH;
  if (m.style === "outline") {
    // The outline goes under the letters, so it frames them without eating into them.
    ctx.strokeStyle = contrastOf(m.color);
    ctx.lineWidth = m.size * OUTLINE_EM;
    ctx.lineJoin = "round";
    L.lines.forEach((line, i) => ctx.strokeText(line, 0, at(i)));
  }
  L.lines.forEach((line, i) => ctx.fillText(line, 0, at(i)));
  ctx.restore();
}

// The part of the (turned) picture's own plane a story's card shows, in shares of the picture: past its edges too, where the card
// shows its ground. A photo near the card's shape fills it; any other is seen whole, as wide or as tall as the card.
function cardRegion(crop: Rect, rw: number, rh: number, p: Spot): Rect {
  const cw = crop.w * rw;
  const ch = crop.h * rh;
  const shape = cw / ch;
  const w = (shape >= 0.5 && shape <= 0.68 ? Math.min(cw, ch * CARD_SHAPE) : Math.max(cw, ch * CARD_SHAPE)) / p.zoom;
  const h = w / CARD_SHAPE;
  const cx = (crop.x + crop.w / 2) * rw - p.dx * w;
  const cy = (crop.y + crop.h / 2) * rh - p.dy * w;
  return { x: (cx - w / 2) / rw, y: (cy - h / 2) / rh, w: w / rw, h: h / rh };
}

// The photo moved on the card with what is drawn and written left where it is: each mark is put where it was seen.
function stay(marks: Marks, bmp: ImageBitmap, rotation: Rotation, from: Rect, to: Rect): Marks {
  const k = to.w / from.w;
  const at = (p: Point): Point => {
    const u = turned(bmp, rotation, p);
    return unturned(bmp, rotation, { x: to.x + ((u.x - from.x) / from.w) * to.w, y: to.y + ((u.y - from.y) / from.h) * to.h });
  };
  return { strokes: marks.strokes.map((s) => ({ ...s, width: s.width * k, points: s.points.map(at) })), texts: marks.texts.map((m) => ({ ...m, ...at(m), size: m.size * k })) };
}

// The card's ground, taken from the photo: the colour along its top and along its foot, a little deeper.
function groundOf(bmp: ImageBitmap, rotation: Rotation): [string, string] {
  const c = document.createElement("canvas");
  c.width = c.height = 9;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return ["#161614", "#161614"];
  place(g, 9, 9, bmp, rotation, FULL);
  g.drawImage(bmp, 0, 0);
  const row = (y: number) => {
    const d = g.getImageData(0, y, 9, 1).data;
    const sum = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) sum[k] += d[i + k];
    return `rgb(${sum.map((v) => Math.round((v / 9) * 0.72)).join(" ")})`;
  };
  return [row(0), row(8)];
}
interface Card {
  crop: Rect;
  ground: [string, string];
}

// Draws one region of the turned picture (in 0–1 units of the turned picture) at outW × outH, with the drawings and
// text on it. `hide` leaves out a text being written, and `faded` dims one about to be thrown away.
function draw(
  canvas: HTMLCanvasElement,
  bmp: ImageBitmap,
  rotation: Rotation,
  region: Rect,
  outW: number,
  outH: number,
  marks: Marks = NO_MARKS,
  family = "",
  hide: string | null = null,
  faded: string | null = null,
  card: Card | null = null,
) {
  canvas.width = Math.max(1, Math.round(outW));
  canvas.height = Math.max(1, Math.round(outH));
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  smoothCanvas(ctx);
  if (card) {
    const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
    sky.addColorStop(0, card.ground[0]);
    sky.addColorStop(1, card.ground[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Only the part kept shows, however much of the card is past it.
    ctx.save();
    ctx.beginPath();
    ctx.rect(((card.crop.x - region.x) / region.w) * canvas.width, ((card.crop.y - region.y) / region.h) * canvas.height, (card.crop.w / region.w) * canvas.width, (card.crop.h / region.h) * canvas.height);
    ctx.clip();
    place(ctx, canvas.width, canvas.height, bmp, rotation, region);
    ctx.drawImage(bmp, 0, 0);
    ctx.restore();
  }
  place(ctx, canvas.width, canvas.height, bmp, rotation, region);
  if (!card) ctx.drawImage(bmp, 0, 0);
  // In the order they were made, so a line drawn over a text stays over it.
  const layers = [...marks.strokes.map((s) => ({ n: layerOf(s.id), s, m: null })), ...marks.texts.map((m) => ({ n: layerOf(m.id), s: null, m }))].sort((a, b) => a.n - b.n);
  for (const { s, m } of layers) {
    if (s) paintStroke(ctx, s);
    else if (m && m.id !== hide) paintText(ctx, m, family, m.id === faded);
  }
}

// Strokes and texts are numbered as they are made ("s3", "t4"): the number is their layer.
const layerOf = (id: string) => Number(id.slice(1)) || 0;

// The largest box of a given shape that fits in an area, centred.
function fit(w: number, h: number, maxW: number, maxH: number) {
  const scale = Math.min(maxW / w, maxH / h);
  return { width: Math.max(1, w * scale), height: Math.max(1, h * scale) };
}

// The formats a browser can show, and the largest file that goes up as the original (the same limit as a clip).
const ORIGINAL_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_ORIGINAL_BYTES = 100 * 1024 * 1024;


const NO_PEOPLE: User[] = [];

export function PhotoEditor({
  file,
  keepOriginal = false,
  initialQuality = "standard",
  initialCaption = "",
  instant = false,
  initialViewOnce = false,
  allowViewOnce = true,
  allowHome = false,
  allowOriginal = true,
  sendLabel,
  maxCaption = 1000,
  story = false,
  extra,
  extraTools = 0,
  foot,
  over,
  mentionPeople,
  motion: withMotion = false,
  ahead,
  onCancel,
  onSend,
  onError,
}: {
  file: File;
  // Sent as the file was taken when nothing was cropped or turned (the full quality setting).
  keepOriginal?: boolean;
  // Standard or HD to start with (Settings → Your data → Media upload quality); the HD button changes it for this photo.
  initialQuality?: MediaQuality;
  initialCaption?: string;
  // Taking over from another full-screen composer: there at once, with no fade in over it.
  instant?: boolean;
  initialViewOnce?: boolean;
  // Off where view once can't be sent (a broadcast list): the "1" button isn't shown.
  allowViewOnce?: boolean;
  // Whether it can go to the home screen of who it is sent to (one person, not a group).
  allowHome?: boolean;
  // Off where the photo as it was can't be sent (a status update): the "original" button isn't shown.
  allowOriginal?: boolean;
  // The send button's name, where it does something other than send a message ("Share photo").
  sendLabel?: string;
  maxCaption?: number;
  // A story's: laid out on its card, 9 by 16 (story-frame.tsx), with what stands along the card's top after close, and what
  // stands over its caption.
  story?: boolean;
  // A story's: more tools at the end of the row along its top (and how many), and the row under the caption that Send ends.
  extra?: ReactNode;
  extraTools?: number;
  foot?: ReactNode;
  over?: ReactNode;
  // The people "@" in the caption offers (a status update's audience, status-mentions.tsx). None: no list.
  mentionPeople?: User[];
  // A motion photo's clip can go with it (a message, not a status update): the strip to pick its photo from shows.
  motion?: boolean;
  // Sends the photo, as it would go untouched, on its way ahead of Send (upload.ts uploadAhead), and returns a stop for when
  // it won't go after all. A chat's photo has it; a status update, a broadcast list and the rest don't.
  ahead?: (blob: Blob) => () => void;
  onCancel: () => void;
  onSend: (photo: EditedPhoto) => void;
  onError: (problem: PhotoEditorError) => void;
}) {
  const mounted = useMounted();
  useStoryOpen();
  const [spot, setSpot] = useState<Spot>(MIDDLE);
  const { t, dir, locale } = useI18n();
  const reduce = useReduceMotion();
  const [bmp, setBmp] = useState<ImageBitmap | null>(null);
  // A filter over the picture (lib/media/photo-tone.ts), how much of it, and the picture through it. `bmp` stays as it was taken.
  const [tone, setTone] = useState<{ key: Tone; amount: number } | null>(null);
  const [toned, setToned] = useState<ImageBitmap | null>(null);
  const [tones, setTones] = useState<{ tone: Tone | null; url: string }[] | null>(null);
  useEffect(() => {
    if (!bmp || !tone) return;
    let live = true;
    // A moment's wait, so sliding the amount makes the picture once it slows rather than for every step.
    const timer = window.setTimeout(() => {
      void tonedPhoto(bmp, tone.key, tone.amount).then((next) => {
        if (live) setToned(next);
        else next?.close();
      });
    }, 30);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [bmp, tone]);
  const shown = (tone && toned) || bmp;
  const [rotation, setRotation] = useState<Rotation>(0);
  const [frame, setFrame] = useState<Frame>(START);
  const [cropping, setCropping] = useState(false);
  const [caption, setCaption] = useState(initialCaption);
  const [viewOnce, setViewOnce] = useState(initialViewOnce);
  const [home, setHome] = useState(false);
  // Send original: the file goes up exactly as it is, edits set aside (README: Send original). Starts as the Settings choice.
  const [original, setOriginal] = useState(keepOriginal);
  const [hd, setHd] = useState(initialQuality === "hd");
  const [hint, showHint] = useQualityHint();
  // HD is what the photo is sent in, so it shows and works only when the edited photo goes up: turning it on or off
  // sets Send original aside, which is how the button reads and what the send uses.
  const hdOn = hd && !original;
  const toggleHd = () => {
    const next = !hdOn;
    showHint(next ? "hd" : "standard");
    setHd(next);
    setOriginal(false);
  };
  useEffect(() => {
    void primeImageFormats();
  }, []);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  // Drawings and text, and the edits Undo can take back, newest last.
  const [marks, setMarks] = useState<Marks>(NO_MARKS);
  const [past, setPast] = useState<Snapshot[]>([]);
  // Draw: the pen is on, and a stroke is being drawn now. Text: a piece of text is being written.
  const [drawing, setDrawing] = useState(false);
  const [stroking, setStroking] = useState(false);
  // The colour wheel opens the colour popover above the tools.
  const [pen, setPen] = useState<{ color: string; size: number }>({ color: INK, size: 8 });
  const [colourOpen, setColourOpen] = useState(false);
  const colourButton = useRef<HTMLButtonElement>(null);
  // The tool in hand, the strokes the lasso picked, and the lasso's loop while it is drawn.
  const [brush, setBrush] = useState<DrawTool>("pen");
  // The popover is shown only while a tool with ink is in hand.
  const colourShown = colourOpen && brush !== "eraser";
  const [selection, setSelection] = useState<string[]>([]);
  const [lasso, setLasso] = useState<Point[] | null>(null);
  const [typing, setTyping] = useState<Typing | null>(null);
  // The text or sticker tapped, with its ring and corners: the × takes it off, the pencil writes in a text again, and the
  // corner at its foot turns and sizes it as it is pulled.
  const [chosen, setChosen] = useState<string | null>(null);
  const [stickersOpen, setStickersOpen] = useState(false);
  const [stickersAsked, setStickersAsked] = useState(false);
  const [typingKey, setTypingKey] = useState(0);
  // The look the next new text starts with: the last one chosen.
  const [textLook, setTextLook] = useState<{ color: string; style: TextStyle; font: TextFont }>({ color: "#ffffff", style: "plain", font: "sans" });
  // A text being moved, and whether it is over the bin.
  // `knob`: sized and turned by its corner, not moved: its corners stay up (the corner is under the finger) and no bin shows.
  const [dragging, setDragging] = useState<{ id: string; over: boolean; knob?: true } | null>(null);
  // A text let go over the bin, for the moment it takes to drop into it (drawn over the stage as it goes).
  const [binned, setBinned] = useState<TextMark | null>(null);
  // The font text is set in (the page's), once it has loaded, and a tick to draw again when more of it loads.
  const [family, setFamily] = useState("");
  const [fontTick, setFontTick] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cropBoxRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLInputElement>(null);
  const mentions = useMentionPicker({ value: caption, people: mentionPeople ?? NO_PEOPLE, inputRef: captionRef, onPicked: (next) => setCaption(next.slice(0, maxCaption)) });
  const textRef = useRef<HTMLDivElement>(null);
  const trashRef = useRef<HTMLSpanElement>(null);
  const drawButtonRef = useRef<HTMLButtonElement>(null);
  const textButtonRef = useRef<HTMLButtonElement>(null);
  const before = useRef<{ rotation: Rotation; frame: Frame } | null>(null);
  const drag = useRef<{ kind: DragKind; start: Frame; px: number; py: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ start: Frame; dist: number; mid: { x: number; y: number }; px: number; py: number } | null>(null);
  // The stroke being drawn now, outside React's state so each move only adds its piece to the canvas.
  const live = useRef<{ pointerId: number; stroke: Stroke } | null>(null);
  // The eraser's drag (what it has taken so far, for one step of Undo), a strokes move, and a lasso's loop being drawn.
  const eraseRun = useRef<{ pointerId: number; before: Snapshot; changed: boolean } | null>(null);
  const selectMove = useRef<{ pointerId: number; start: Point; originals: Map<string, Point[]>; before: Snapshot; moved: boolean } | null>(null);
  const lassoRun = useRef<{ pointerId: number; points: Point[] } | null>(null);
  // A finger or two on a piece of text: moving it, or pinching it larger, smaller and round.
  const gesture = useRef<{
    id: string;
    pointers: Map<number, Point>;
    start: TextMark;
    from: Point;
    now: TextMark;
    moved: boolean;
    over: boolean;
    pinch: { dist: number; angle: number; mid: Point; mark: TextMark } | null;
    before: Snapshot;
  } | null>(null);
  // Keyboard and wheel changes to one text come in bursts: a burst is one step of Undo.
  const burst = useRef<{ key: string; at: number } | null>(null);
  const nextId = useRef(0);
  const focusNext = useRef<string | null>(null);
  const { crop, view } = frame;

  // Load the picture once for the file. The error callback is read through a ref, so a caller that makes a new one on
  // each render (the status composer) doesn't close the picture while it is still being drawn.
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  });
  // The camera's photo, and the frame of a motion photo's clip picked in its place (motion-strip.tsx), if one is, and a small
  // copy of the photo for the strip's knob.
  const photoBmp = useRef<ImageBitmap | null>(null);
  const frameBmp = useRef<ImageBitmap | null>(null);
  const [photoThumb, setPhotoThumb] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    let made: ImageBitmap | null = null;
    createImageBitmap(file)
      .then((b) => {
        if (!alive) return b.close();
        made = b;
        photoBmp.current = b;
        setBmp(b);
        // A motion photo's strip shows the camera's photo in its knob, from a small copy.
        if (withMotion) {
          const c = document.createElement("canvas");
          const k = Math.min(1, STRIP_SIDE / Math.max(b.width, b.height));
          c.width = Math.max(1, Math.round(b.width * k));
          c.height = Math.max(1, Math.round(b.height * k));
          c.getContext("2d")?.drawImage(b, 0, 0, c.width, c.height);
          setPhotoThumb(c.toDataURL("image/jpeg", 0.72));
        }
      })
      .catch(() => onErrorRef.current(failure("media.photoUnreadable")));
    return () => {
      alive = false;
      made?.close();
    };
  }, [file, withMotion]);

  // ----- Motion photos -----
  // A photo with a clip in its file (lib/media/motion-photo.ts): the clip goes with it unless turned off, and any moment of
  // it can be the photo. `cover` is the moment picked (null: the camera's own photo), `scrubAt` the moment a finger is on
  // in the strip (shown on the photo as it moves), `preview` the clip playing once over the photo as Motion is turned on.
  const [shot, setShot] = useState<{ clip: Blob; url: string; reader: ClipReader; stillAt: number | null; frames: string[] } | null>(null);
  const [motionOn, setMotionOn] = useState(true);
  const [cover, setCover] = useState<number | null>(null);
  const [scrubAt, setScrubAt] = useState<number | null>(null);
  const [preview, setPreview] = useState(false);
  const overlayRef = useRef<HTMLVideoElement>(null);
  // The clip as found in the file, before its frames are drawn: a Send tapped before the strip shows still takes the clip.
  const finding = useRef<Promise<{ clip: Blob; stillAt: number | null } | null> | null>(null);
  useEffect(() => {
    if (!withMotion) return;
    let alive = true;
    let opened: { url: string; reader: ClipReader | null } | null = null;
    const lookup = motionPhotoOf(file).catch(() => null);
    finding.current = lookup;
    void (async () => {
      const found = await lookup;
      if (!found || !alive) return;
      const url = URL.createObjectURL(found.clip);
      opened = { url, reader: null };
      try {
        const reader = await openClip(url);
        opened.reader = reader;
        const frames: string[] = [];
        for (let i = 0; i < STRIP_FRAMES; i++) {
          if (!alive) return;
          const c = await reader.frame(((i + 0.5) * reader.duration) / STRIP_FRAMES, STRIP_SIDE);
          frames.push(c.toDataURL("image/jpeg", 0.72));
        }
        if (alive) setShot({ clip: found.clip, url, reader, stillAt: found.stillAt !== null && found.stillAt <= reader.duration ? found.stillAt : null, frames });
      } catch {
        // A clip this browser can't play: the photo goes as a still, as before.
      }
    })();
    return () => {
      alive = false;
      opened?.reader?.close();
      if (opened) URL.revokeObjectURL(opened.url);
      frameBmp.current?.close();
      frameBmp.current = null;
    };
  }, [file, withMotion]);
  // The moment a finger is on in the strip, shown on the photo from the clip itself.
  useEffect(() => {
    const v = overlayRef.current;
    if (!v || scrubAt === null) return;
    // A finger on the strip takes over from the clip playing once.
    if (!v.paused) v.pause();
    if (!v.seeking) v.currentTime = scrubAt;
  }, [scrubAt]);
  // The picked moment becomes the picture: a frame of the clip at its own size, or the camera's photo again. The clip stays on
  // the picture until the frame has taken its place.
  const pickCover = async (at: number | null) => {
    if (!shot) return;
    if (at === null) {
      setCover(null);
      setScrubAt(null);
      if (photoBmp.current) setBmp(photoBmp.current);
      frameBmp.current?.close();
      frameBmp.current = null;
      return;
    }
    const canvas = await shot.reader.frame(at).catch(() => null);
    const next = canvas ? await createImageBitmap(canvas).catch(() => null) : null;
    // The clip stays over the picture until the frame is in its place, so nothing flickers back in between.
    setScrubAt(null);
    if (!next) return;
    const was = frameBmp.current;
    frameBmp.current = next;
    setCover(at);
    setBmp(next);
    // Let go once the canvas has drawn the new one.
    requestAnimationFrame(() => was?.close());
    // The file itself is the camera's photo, so a picked frame goes as a picture made here.
    setOriginal(false);
  };
  const toggleMotion = () => {
    const next = !motionOn;
    setMotionOn(next);
    // Turned on, the clip plays once over the photo, so it is seen what goes with it.
    if (next && !reduce) setPreview(true);
  };

  // The stage's size, for fitting the picture.
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => setStage({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [mounted]);

  // Text is set in the page's own font, in bold, once that has loaded.
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const fam = getComputedStyle(el).fontFamily;
    let alive = true;
    void document.fonts
      .load(fontOf(40, fam))
      .catch(() => [])
      .then(() => {
        if (alive) setFamily(fam);
      });
    return () => {
      alive = false;
    };
  }, [mounted]);

  const { rw, rh } = bmp ? rotatedSize(bmp, rotation) : { rw: 4, rh: 3 };
  // While cropping, the view is on screen (it has the picture's shape, so the box doesn't change as it zooms);
  // otherwise the cropped picture.
  const region = useMemo(() => (cropping ? view : story ? cardRegion(crop, rw, rh, spot) : crop), [cropping, view, story, crop, rw, rh, spot]);
  const ground = useMemo(() => (story && bmp ? groundOf(bmp, rotation) : null), [story, bmp, rotation]);
  const card = useMemo(() => (story && ground && !cropping ? { crop, ground } : null), [story, ground, cropping, crop]);
  // The picture takes the whole width of a phone's screen, edge to edge, as WhatsApp's editor shows it; while cropping it
  // sits in a little, so the frame's handles can be reached.
  const pad = cropping ? 28 : 0;
  const box = stage.w && stage.h ? fit(region.w * rw, region.h * rh, stage.w - pad * 2, stage.h - pad * 2) : { width: 0, height: 0 };
  // The smallest crop frame, as a share of the view.
  const minShare = { w: MIN_CROP_PX / Math.max(1, box.width), h: MIN_CROP_PX / Math.max(1, box.height) };
  const zoom = 1 / view.w;
  // Pixels on screen for each pixel of the photo, as it is shown now.
  const scale = box.width ? box.width / (region.w * rw) : 1;

  // Repaint whenever the picture, the turn, the region, the space, the drawings or the text change.
  // A text being written is left off the picture (the writer shows it), and so is one being moved: it is drawn over the stage
  // while it moves (below), so it stays in sight when it is taken past the picture's edge.
  const hidden = typing?.id ?? dragging?.id ?? null;
  const faded = null;
  // Drawn before the screen is painted, so a new shape (a turn, cropping starting or ending) never shows the last picture
  // stretched to it for a frame.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !bmp || !box.width) return;
    // The device's own pixels, and at least twice that many, so text is drawn finer than the screen and smooths out on
    // a one-to-one screen (PC), at most three times on a phone.
    const dpr = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    draw(canvas, shown ?? bmp, rotation, region, box.width * dpr, box.height * dpr, marks, family, hidden, faded, card);
  }, [card, bmp, shown, rotation, region, box.width, box.height, marks, family, hidden, faded, fontTick]);

  // A text just written or moved by keyboard keeps the focus, on its own handle.
  useEffect(() => {
    const id = focusNext.current;
    if (!id) return;
    focusNext.current = null;
    rootRef.current?.querySelector<HTMLElement>(`[data-text-mark="${id}"]`)?.focus({ preventScroll: true });
  });

  // ----- Undo -----

  const snapshot = (kind: Snapshot["kind"]): Snapshot => ({ rotation, frame, marks, kind, spot });
  // Puts the editor as it was before an edit on the Undo list. With `key`, edits with the same key close together (a
  // run of arrow keys on one text) are one step.
  const remember = (s: Snapshot, key?: string) => {
    const now = clock();
    const last = burst.current;
    burst.current = key ? { key, at: now } : null;
    if (key && last && last.key === key && now - last.at < 1200) return;
    setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), s]);
  };
  const undo = () => {
    const last = past[past.length - 1];
    if (!last) return;
    burst.current = null;
    setPast((p) => p.slice(0, -1));
    setRotation(last.rotation);
    setFrame(last.frame);
    setMarks(last.marks);
    setSpot(last.spot);
  };
  const lastKind = past[past.length - 1]?.kind;

  // ----- Turn and crop -----

  // A turn is seen to turn: a copy of the picture as it was turns a quarter round and settles into the new shape, and the
  // picture, drawn turned under it, takes over as it lands. Turned again before it has landed, the same copy carries on from
  // where it is to the next quarter, quicker, rather than jumping to the end of the first turn and starting again: taps in
  // a row are one smooth turn that keeps up with them.
  const turnGhost = useRef<HTMLCanvasElement>(null);
  // The copy's own place when it was taken, and how many quarters it has to turn from it.
  const ghostFrom = useRef<{ cx: number; cy: number; w: number; h: number; turns: number } | null>(null);
  // Set by a turn, read once the turned picture is laid out: where the copy starts this leg from.
  const turning = useRef<{ from: string; chained: boolean } | null>(null);
  const turnRun = useRef<Animation | null>(null);
  const rotate = () => {
    const cv = canvasRef.current;
    const g = turnGhost.current;
    const st = stageRef.current;
    const bx = boxRef.current;
    const running = turnRun.current;
    if (!reduce && running && g && ghostFrom.current) {
      // Mid-turn: the copy goes on from here, one quarter further.
      const at = getComputedStyle(g).transform;
      running.onfinish = null;
      running.oncancel = null;
      running.cancel();
      turnRun.current = null;
      ghostFrom.current.turns += 1;
      turning.current = { from: at === "none" ? "none" : at, chained: true };
    } else if (!reduce && cv && g && st && bx && cv.width) {
      turnRun.current?.finish();
      const sr = st.getBoundingClientRect();
      const r = cv.getBoundingClientRect();
      g.width = cv.width;
      g.height = cv.height;
      g.getContext("2d")?.drawImage(cv, 0, 0);
      Object.assign(g.style, { display: "block", left: `${r.left - sr.left}px`, top: `${r.top - sr.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      ghostFrom.current = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height, turns: 1 };
      turning.current = { from: "none", chained: false };
      bx.style.opacity = "0";
    }
    if (!cropping) remember(snapshot("transform"));
    setRotation((r) => ((r + 90) % 360) as Rotation);
    setFrame((f) => ({ crop: rotateRect(f.crop), view: rotateRect(f.view) }));
  };
  useLayoutEffect(() => {
    const leg = turning.current;
    turning.current = null;
    const was = ghostFrom.current;
    const g = turnGhost.current;
    const bx = boxRef.current;
    if (!leg || !was || !g || !bx) return;
    const n = bx.getBoundingClientRect();
    // A quarter or three turned: the copy's height becomes the picture's width; a half turn: its width stays its width.
    const k = n.width / Math.max(1, was.turns % 2 ? was.h : was.w);
    const run = g.animate(
      [{ transform: leg.from }, { transform: `translate(${n.left + n.width / 2 - was.cx}px, ${n.top + n.height / 2 - was.cy}px) rotate(${90 * was.turns}deg) scale(${k})` }],
      { duration: leg.chained ? 260 : 420, easing: leg.chained ? "cubic-bezier(0.22, 1, 0.36, 1)" : "cubic-bezier(0.32, 0.72, 0, 1)" },
    );
    turnRun.current = run;
    const done = () => {
      if (turnRun.current === run) turnRun.current = null;
      ghostFrom.current = null;
      g.style.display = "none";
      bx.style.opacity = "";
    };
    run.onfinish = done;
    run.oncancel = done;
  }, [rotation]);

  // Cropping starts and ends without a jump: the part kept stays where it was on screen and the rest of the picture opens
  // out round it, and on Done the part kept grows back into the picture's place.
  const flip = useRef<{ kind: "in" | "out" | "plain"; from: DOMRect } | null>(null);
  useLayoutEffect(() => {
    const was = flip.current;
    flip.current = null;
    const bx = boxRef.current;
    if (!was || !bx || reduce) return;
    const n = bx.getBoundingClientRect();
    if (!n.width || !was.from.width) return;
    const nx = n.left + n.width / 2;
    const ny = n.top + n.height / 2;
    const o = was.from;
    let tx: number;
    let ty: number;
    let sx: number;
    let sy: number;
    const c = was.kind === "in" ? cropBoxRef.current?.getBoundingClientRect() : null;
    if (c && c.width) {
      // The crop's part of the new picture lands where the whole picture was.
      sx = sy = o.width / c.width;
      tx = o.left + o.width / 2 - nx - sx * (c.left + c.width / 2 - nx);
      ty = o.top + o.height / 2 - ny - sy * (c.top + c.height / 2 - ny);
    } else {
      sx = o.width / n.width;
      sy = was.kind === "out" ? sx : o.height / n.height;
      tx = o.left + o.width / 2 - nx;
      ty = o.top + o.height / 2 - ny;
    }
    if (Math.abs(sx - 1) < 0.002 && Math.abs(sy - 1) < 0.002 && Math.abs(tx) < 0.5 && Math.abs(ty) < 0.5) return;
    bx.animate([{ transform: `translate(${tx}px, ${ty}px) scale(${sx}, ${sy})` }, { transform: "none" }], { duration: 440, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
  }, [cropping, drawing, reduce]);

  const startCrop = () => {
    setChosen(null);
    const r = boxRef.current?.getBoundingClientRect();
    if (r) flip.current = { kind: "in", from: r };
    before.current = { rotation, frame };
    setCropping(true);
    requestAnimationFrame(() => cropBoxRef.current?.focus());
  };
  const finishCrop = () => {
    const r = cropBoxRef.current?.getBoundingClientRect();
    if (r) flip.current = { kind: "out", from: r };
    const was = before.current;
    if (was && (was.rotation !== rotation || was.frame !== frame)) {
      remember({ ...was, marks, kind: "transform", spot });
      setSpot(MIDDLE);
    }
    before.current = null;
    setCropping(false);
  };
  const cancelCrop = () => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r) flip.current = { kind: "plain", from: r };
    if (before.current) {
      setRotation(before.current.rotation);
      setFrame(before.current.frame);
    }
    before.current = null;
    setCropping(false);
  };
  // Reset, while cropping: the whole picture, upright, again. Cancel still goes back to how it was before.
  const resetCrop = () => {
    setRotation(0);
    setFrame(START);
  };
  const cropChanged = rotation !== 0 || crop.x !== 0 || crop.y !== 0 || crop.w !== 1 || crop.h !== 1 || view.w !== 1;

  // Zoom from the buttons, the slider and the keys: about the middle of the crop.
  const zoomTo = (next: number) => setFrame((f) => zoomAbout(f, next, f.crop.x + f.crop.w / 2, f.crop.y + f.crop.h / 2, minShare));
  const zoomStep = (next: number) => zoomTo(next);

  // The point of the picture under a spot on screen.
  const pictureAt = (f: Frame, clientX: number, clientY: number) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r || !r.width) return { x: f.crop.x + f.crop.w / 2, y: f.crop.y + f.crop.h / 2 };
    return { x: f.view.x + ((clientX - r.left) / r.width) * f.view.w, y: f.view.y + ((clientY - r.top) / r.height) * f.view.h };
  };

  // The photo's own pixel under a spot on screen, and where one of its pixels is on screen (in the window, and in the
  // box the picture is drawn in).
  const toPhoto = (clientX: number, clientY: number): Point | null => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!bmp || !r || !r.width) return null;
    return unturned(bmp, rotation, { x: region.x + ((clientX - r.left) / r.width) * region.w, y: region.y + ((clientY - r.top) / r.height) * region.h });
  };
  const inBox = (p: Point): Point => {
    if (!bmp) return { x: 0, y: 0 };
    const u = turned(bmp, rotation, p);
    return { x: ((u.x - region.x) / region.w) * box.width, y: ((u.y - region.y) / region.h) * box.height };
  };
  const onScreen = (p: Point): Point => {
    const r = boxRef.current?.getBoundingClientRect();
    const b = inBox(p);
    return { x: (r?.left ?? 0) + b.x, y: (r?.top ?? 0) + b.y };
  };

  // Wheel and trackpad pinch zoom while cropping, about the pointer. Needs a listener that isn't passive.
  const frameRef = useRef(frame);
  const marksRef = useRef(marks);
  const scaleRef = useRef(scale);
  useEffect(() => {
    frameRef.current = frame;
    marksRef.current = marks;
    scaleRef.current = scale;
  }, [frame, marks, scale]);
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !cropping) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const f = frameRef.current;
      const p = pictureAt(f, e.clientX, e.clientY);
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015));
      setFrame(zoomAbout(f, (1 / f.view.w) * factor, p.x, p.y, minShare));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [cropping, minShare.w, minShare.h]); // eslint-disable-line react-hooks/exhaustive-deps

  // ----- Text: changing one piece -----

  // On screen, a text's letters stay between 10 and 220 px; a sticker may grow to cover the picture shown.
  const sizeLimits = (s: number, sticker = false) => ({ lo: 10 / Math.max(s, 1e-6), hi: (sticker ? Math.max(220, box.width, box.height) : 220) / Math.max(s, 1e-6) });
  const setText = (id: string, next: TextMark) => setMarks((m) => ({ ...m, texts: m.texts.map((x) => (x.id === id ? next : x)) }));
  const removeText = (id: string) => setMarks((m) => ({ ...m, texts: m.texts.filter((x) => x.id !== id) }));

  // The wheel (or a trackpad pinch) over a piece of text makes it larger or smaller.
  const textWheelOn = !cropping && !drawing && !typing;
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !textWheelOn) return;
    const onWheel = (e: WheelEvent) => {
      const id = (e.target as Element | null)?.closest<HTMLElement>("[data-text-mark]")?.dataset.textMark;
      const m = id ? marksRef.current.texts.find((x) => x.id === id) : undefined;
      if (!m) return;
      e.preventDefault();
      const { lo, hi } = sizeLimits(scaleRef.current, m.sticker);
      const size = clamp(m.size * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), lo, hi);
      const now = clock();
      const last = burst.current;
      const key = `wheel:${m.id}`;
      burst.current = { key, at: now };
      if (!last || last.key !== key || now - last.at >= 1200) {
        const s: Snapshot = { rotation, frame: frameRef.current, marks: marksRef.current, kind: "text", spot };
        setPast((p) => [...p.slice(-(MAX_HISTORY - 1)), s]);
      }
      setMarks((cur) => ({ ...cur, texts: cur.texts.map((x) => (x.id === m.id ? { ...x, size } : x)) }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sizeLimits only reads box's size, listed here
  }, [textWheelOn, rotation, box.width, box.height, spot]);

  // ----- Draw -----

  // The picture makes room for the tools as they come and takes it back as they go, moving to its new place rather than
  // jumping there (the flip, above), in step with the tools sliding in.
  const flipFromHere = () => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r) flip.current = { kind: "plain", from: r };
  };
  const startDraw = () => {
    setChosen(null);
    setSelection([]);
    setLasso(null);
    setColourOpen(false);
    flipFromHere();
    setDrawing(true);
  };
  // The popover closes by Escape (and then the wheel has focus again) or by a press outside it.
  const closeColour = (viaKey: boolean) => {
    setColourOpen(false);
    if (viaKey) colourButton.current?.focus({ preventScroll: true });
  };
  const finishDraw = useCallback(() => {
    const r = boxRef.current?.getBoundingClientRect();
    if (r) flip.current = { kind: "plain", from: r };
    setDrawing(false);
    setColourOpen(false);
    setSelection([]);
    setLasso(null);
    requestAnimationFrame(() => drawButtonRef.current?.focus());
  }, []);
  const undoStroke = () => {
    if (lastKind === "draw") undo();
  };
  // Another tool drops whatever the lasso had picked.
  const chooseBrush = (next: DrawTool) => {
    setBrush(next);
    setSelection([]);
    setLasso(null);
    if (next === "eraser") setColourOpen(false);
  };

  // The strokes the lasso picked, with their box in the photo's pixels (null when nothing is picked).
  const picked = useMemo(() => {
    const ids = new Set(selection);
    const strokes = marks.strokes.filter((s) => ids.has(s.id));
    if (!strokes.length) return null;
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const s of strokes) {
      const pad = s.width / 2 + 6 / scale;
      for (const p of s.points) {
        x0 = Math.min(x0, p.x - pad);
        y0 = Math.min(y0, p.y - pad);
        x1 = Math.max(x1, p.x + pad);
        y1 = Math.max(y1, p.y + pad);
      }
    }
    return { strokes, box: { x0, y0, x1, y1 } };
  }, [marks.strokes, selection, scale]);
  const deleteSelection = () => {
    if (!picked) return;
    remember(snapshot("draw"));
    const dead = new Set(picked.strokes.map((s) => s.id));
    setMarks((m) => ({ ...m, strokes: m.strokes.filter((s) => !dead.has(s.id)) }));
    setSelection([]);
  };

  // Paints on the canvas on screen in the photo's pixels, outside React's repaint.
  const paint = (fn: (ctx: CanvasRenderingContext2D) => void) => {
    const c = canvasRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || !bmp) return;
    ctx.save();
    place(ctx, c.width, c.height, bmp, rotation, region);
    fn(ctx);
    ctx.restore();
  };

  // The canvas on screen, drawn whole again with a stroke still being made on top of the others.
  const paintLive = (s: Stroke) => {
    const c = canvasRef.current;
    if (!c || !bmp) return;
    draw(c, shown ?? bmp, rotation, region, c.width, c.height, { strokes: [...marks.strokes, s], texts: marks.texts }, family, hidden, faded, card);
  };

  // Ink: a pen, marker, highlighter or ruler starts a stroke where the finger lands.
  const startStroke = (e: ReactPointerEvent<HTMLDivElement>, ink: InkTool) => {
    if (live.current || !bmp || !box.width) return;
    const p = toPhoto(e.clientX, e.clientY);
    if (!p) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const stroke: Stroke = { id: `s${(nextId.current += 1)}`, color: pen.color, width: (pen.size * INK_WIDTH[ink]) / scale, points: [p], tool: ink };
    live.current = { pointerId: e.pointerId, stroke };
    if (redrawsWhole(ink)) paintLive(stroke);
    else paint((ctx) => paintPiece(ctx, stroke, 0));
    setStroking(true);
  };
  const moveStroke = (e: ReactPointerEvent<HTMLDivElement>) => {
    const l = live.current;
    if (!l || l.pointerId !== e.pointerId) return;
    // Every point the device saw since the last frame, so a quick line stays round instead of turning into corners.
    const seen = typeof e.nativeEvent.getCoalescedEvents === "function" ? e.nativeEvent.getCoalescedEvents() : [];
    const events = seen.length ? seen : [e.nativeEvent];
    const s = l.stroke;
    if (s.tool === "ruler") {
      // A ruler is one straight line, from where it began to where the finger is now.
      const last = events[events.length - 1];
      const p = toPhoto(last.clientX, last.clientY);
      if (!p) return;
      s.points = [s.points[0], p];
      paintLive(s);
      return;
    }
    const gap = 1.2 / scale;
    const pts = s.points;
    let added = false;
    for (const ev of events) {
      const p = toPhoto(ev.clientX, ev.clientY);
      if (!p) continue;
      const last = pts[pts.length - 1];
      if (Math.hypot(p.x - last.x, p.y - last.y) < gap) continue;
      pts.push(p);
      added = true;
      if (!redrawsWhole(s.tool)) {
        const k = pts.length - 1;
        paint((ctx) => paintPiece(ctx, s, k));
      }
    }
    if (added && redrawsWhole(s.tool)) paintLive(s);
  };
  const endStroke = (e: ReactPointerEvent<HTMLDivElement>) => {
    const l = live.current;
    if (!l || l.pointerId !== e.pointerId) return;
    live.current = null;
    const s = l.stroke;
    if (!redrawsWhole(s.tool) && s.points.length > 1) paint((ctx) => paintPiece(ctx, s, s.points.length - 1, true));
    setStroking(false);
    remember(snapshot("draw"));
    setMarks((m) => ({ ...m, strokes: [...m.strokes, s] }));
  };

  // The eraser takes whole strokes: each one its edge reaches goes as it is touched. One drag is one step of Undo.
  const eraseAt = (clientX: number, clientY: number) => {
    const run = eraseRun.current;
    const p = toPhoto(clientX, clientY);
    if (!run || !p) return;
    const reach = Math.max(10, pen.size * 1.6) / scale;
    const dead = new Set(marksRef.current.strokes.filter((s) => distanceTo(s, p) <= reach + s.width / 2).map((s) => s.id));
    if (!dead.size) return;
    run.changed = true;
    setMarks((m) => ({ ...m, strokes: m.strokes.filter((s) => !dead.has(s.id)) }));
  };
  const startErase = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (eraseRun.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    eraseRun.current = { pointerId: e.pointerId, before: snapshot("draw"), changed: false };
    eraseAt(e.clientX, e.clientY);
  };
  const endErase = (pointerId: number) => {
    const run = eraseRun.current;
    if (!run || run.pointerId !== pointerId) return;
    eraseRun.current = null;
    if (run.changed) remember(run.before);
  };

  // The lasso draws a loop; the strokes it mostly encloses are picked. A press on the picked ones moves them together.
  const startLasso = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = toPhoto(e.clientX, e.clientY);
    if (!p) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const b = picked?.box;
    if (picked && b && p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1) {
      const originals = new Map<string, Point[]>(picked.strokes.map((s): [string, Point[]] => [s.id, s.points.map((q) => ({ ...q }))]));
      selectMove.current = { pointerId: e.pointerId, start: p, originals, before: snapshot("draw"), moved: false };
      return;
    }
    setSelection([]);
    lassoRun.current = { pointerId: e.pointerId, points: [p] };
    setLasso([p]);
  };
  const moveLasso = (e: ReactPointerEvent<HTMLDivElement>) => {
    const sm = selectMove.current;
    if (sm && sm.pointerId === e.pointerId) {
      const p = toPhoto(e.clientX, e.clientY);
      if (!p) return;
      const dx = p.x - sm.start.x;
      const dy = p.y - sm.start.y;
      if (dx || dy) sm.moved = true;
      setMarks((m) => ({
        ...m,
        strokes: m.strokes.map((s) => {
          const at = sm.originals.get(s.id);
          return at ? { ...s, points: at.map((q) => ({ x: q.x + dx, y: q.y + dy })) } : s;
        }),
      }));
      return;
    }
    const run = lassoRun.current;
    if (!run || run.pointerId !== e.pointerId) return;
    const p = toPhoto(e.clientX, e.clientY);
    if (!p) return;
    const last = run.points[run.points.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) < 1.5 / scale) return;
    run.points.push(p);
    setLasso([...run.points]);
  };
  const endLasso = (e: ReactPointerEvent<HTMLDivElement>) => {
    const sm = selectMove.current;
    if (sm && sm.pointerId === e.pointerId) {
      selectMove.current = null;
      if (sm.moved) remember(sm.before);
      return;
    }
    const run = lassoRun.current;
    if (!run || run.pointerId !== e.pointerId) return;
    lassoRun.current = null;
    setLasso(null);
    const loop = run.points;
    if (loop.length < 3) return;
    const ids = marks.strokes.filter((s) => s.points.filter((q) => insidePolygon(q, loop)).length * 2 >= s.points.length).map((s) => s.id);
    setSelection(ids);
  };

  // What a press does while drawing: the eraser, the lasso, or a stroke of the chosen ink.
  const drawDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (brush === "eraser") return startErase(e);
    if (brush === "lasso") return startLasso(e);
    return startStroke(e, brush);
  };
  const drawMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (eraseRun.current?.pointerId === e.pointerId) return eraseAt(e.clientX, e.clientY);
    if (lassoRun.current?.pointerId === e.pointerId || selectMove.current?.pointerId === e.pointerId) return moveLasso(e);
    return moveStroke(e);
  };

  // ----- Text: writing -----

  const openText = (id: string | null) => {
    setChosen(null);
    const m = id ? marks.texts.find((x) => x.id === id) : undefined;
    const px = m ? Math.round(clamp(m.size * scale, TEXT_MIN, TEXT_MAX)) : TEXT_START;
    setTyping({ id: m?.id ?? null, initial: m?.text ?? "", color: m?.color ?? textLook.color, style: m?.style ?? textLook.style, font: m?.font ?? textLook.font, px, startPx: px, empty: !m?.text });
    setTypingKey((k) => k + 1);
  };

  // The widest a line of the field gets, on screen: 11 letters' sizes, or the width of the screen.
  const typingPad = typing ? (typing.style === "box" ? BOX_PAD : PLAIN_PAD) : PLAIN_PAD;
  const typingMax = typing ? Math.max(typing.px * 2, Math.min(WRAP_EM * typing.px, stage.w - 48 - typingPad.x * 2 * typing.px)) : 0;

  const finishText = () => {
    const ty = typing;
    if (!ty) return;
    const raw = (textRef.current?.innerText ?? "").replace(/ /g, " ");
    const text = Array.from(raw.replace(/^(?:[ \t]*\n)+/, "").replace(/\s+$/, "")).slice(0, MAX_TEXT).join("");
    setTyping(null);
    setTextLook({ color: ty.color, style: ty.style, font: ty.font });
    const existing = ty.id ? marks.texts.find((x) => x.id === ty.id) : undefined;
    const wrap = typingMax / ty.px;
    if (!bmp) return;
    if (!text) {
      if (existing) {
        remember(snapshot("text"));
        removeText(existing.id);
      }
      requestAnimationFrame(() => textButtonRef.current?.focus());
      return;
    }
    // More of the font may be needed for these letters (another script): draw again once it's here.
    void document.fonts
      .load(fontOf(40, family), text)
      .catch(() => [])
      .then(() => setFontTick((n) => n + 1));
    if (existing) {
      const size = ty.px === ty.startPx ? existing.size : ty.px / scale;
      const same = existing.text === text && existing.color === ty.color && existing.style === ty.style && (existing.font ?? "sans") === ty.font && existing.size === size;
      if (!same) {
        remember(snapshot("text"));
        setText(existing.id, { ...existing, text, color: ty.color, style: ty.style, font: ty.font, size, wrap });
      }
      focusNext.current = existing.id;
      return;
    }
    remember(snapshot("text"));
    // New text goes in the middle of what's on screen, upright on screen whichever way the photo is turned.
    const c = unturned(bmp, rotation, { x: crop.x + crop.w / 2, y: crop.y + crop.h / 2 });
    const id = `t${(nextId.current += 1)}`;
    const mark: TextMark = { id, text, color: ty.color, style: ty.style, font: ty.font, x: c.x, y: c.y, size: ty.px / scale, angle: (-rotation * Math.PI) / 180, wrap };
    setMarks((m) => ({ ...m, texts: [...m.texts, mark] }));
    focusNext.current = id;
  };

  // ----- Text: moving, pinching and throwing away -----

  const overTrash = (x: number, y: number) => {
    const r = trashRef.current?.getBoundingClientRect();
    if (!r) return false;
    return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) < r.width / 2 + 30;
  };

  const startPinch = () => {
    const g = gesture.current;
    if (!g) return;
    const [a, b] = [...g.pointers.values()];
    g.pinch = { dist: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), angle: Math.atan2(b.y - a.y, b.x - a.x), mid: mid(a, b), mark: g.now };
    g.moved = true;
    g.over = false;
    setDragging(null);
  };

  const textPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (g) {
      // A second finger on the stage pinches the text the first one holds.
      if (g.pointers.size === 1 && !g.pointers.has(e.pointerId)) {
        e.preventDefault();
        stageRef.current?.setPointerCapture(e.pointerId);
        g.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        startPinch();
      }
      return;
    }
    const el = (e.target as Element).closest<HTMLElement>("[data-text-mark]");
    const m = el ? marks.texts.find((x) => x.id === el.dataset.textMark) : undefined;
    // A press anywhere else lets the one picked go.
    if (!el || !m) setChosen(null);
    if (!el || !m || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    el.focus({ preventScroll: true });
    stageRef.current?.setPointerCapture(e.pointerId);
    gesture.current = {
      id: m.id,
      pointers: new Map([[e.pointerId, { x: e.clientX, y: e.clientY }]]),
      start: m,
      from: { x: e.clientX, y: e.clientY },
      now: m,
      moved: false,
      over: false,
      pinch: null,
      before: snapshot("text"),
    };
  };

  const textPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || !g.pointers.has(e.pointerId)) return;
    g.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = g.pinch;
    if (p && g.pointers.size >= 2) {
      const [a, b] = [...g.pointers.values()];
      const m = mid(a, b);
      const at = onScreen(p.mark);
      const c = toPhoto(at.x + m.x - p.mid.x, at.y + m.y - p.mid.y);
      if (!c) return;
      const { lo, hi } = sizeLimits(scale, p.mark.sticker);
      const size = clamp((p.mark.size * Math.max(1, Math.hypot(b.x - a.x, b.y - a.y))) / p.dist, lo, hi);
      g.now = { ...p.mark, x: c.x, y: c.y, size, angle: p.mark.angle + Math.atan2(b.y - a.y, b.x - a.x) - p.angle };
      setText(g.id, g.now);
      return;
    }
    const dx = e.clientX - g.from.x;
    const dy = e.clientY - g.from.y;
    if (!g.moved && Math.hypot(dx, dy) < 6) return;
    g.moved = true;
    const at = onScreen(g.start);
    const c = toPhoto(at.x + dx, at.y + dy);
    if (!c) return;
    const over = overTrash(e.clientX, e.clientY);
    if (over && !g.over) haptic("selection");
    g.over = over;
    g.now = { ...g.start, x: c.x, y: c.y };
    setDragging((d) => (d && d.id === g.id && d.over === over ? d : { id: g.id, over }));
    setText(g.id, g.now);
  };

  const textPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || !g.pointers.has(e.pointerId)) return;
    g.pointers.delete(e.pointerId);
    if (g.pointers.size === 1 && g.pinch) {
      // One finger left after a pinch carries on moving the text from where it is now.
      const [rest] = [...g.pointers.values()];
      g.pinch = null;
      g.start = g.now;
      g.from = rest;
      return;
    }
    if (g.pointers.size > 0) return;
    gesture.current = null;
    setDragging(null);
    if (!g.moved) {
      // A tap picks it, showing its corners; a tap on a text already picked writes in it again.
      if (e.type !== "pointerup") return;
      if (chosen === g.id && !g.start.sticker) openText(g.id);
      else setChosen(g.id);
      return;
    }
    remember(g.before);
    if (g.over) {
      haptic("light");
      setBinned(g.now);
      window.setTimeout(() => setBinned((b) => (b?.id === g.id ? null : b)), 260);
      removeText(g.id);
    }
  };

  // Keys on a text's handle: arrows move it (further with Shift), plus and minus resize it, Delete throws it away,
  // and Enter (the handle's click) writes in it again.
  const onTextKey = (e: ReactKeyboardEvent<HTMLButtonElement>, m: TextMark) => {
    const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const a = arrows[e.key];
    if (a) {
      e.preventDefault();
      const step = e.shiftKey ? 24 : 6;
      const at = onScreen(m);
      const c = toPhoto(at.x + a[0] * step, at.y + a[1] * step);
      if (!c) return;
      remember(snapshot("text"), `key:${m.id}`);
      setText(m.id, { ...m, x: c.x, y: c.y });
      return;
    }
    if (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_") {
      e.preventDefault();
      const { lo, hi } = sizeLimits(scale, m.sticker);
      remember(snapshot("text"), `key:${m.id}`);
      setText(m.id, { ...m, size: clamp(m.size * (e.key === "+" || e.key === "=" ? 1.1 : 1 / 1.1), lo, hi) });
      return;
    }
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      remember(snapshot("text"));
      removeText(m.id);
      if (chosen === m.id) setChosen(null);
      requestAnimationFrame(() => textButtonRef.current?.focus());
    }
  };

  // ----- A picked text or sticker: its corners -----

  // The corner at its foot: pulled away from the middle it grows, pulled round it turns, as two fingers would.
  const knob = useRef<{ id: number; mark: TextMark; c: Point; dist: number; angle: number; before: Snapshot } | null>(null);
  const knobDown = (e: ReactPointerEvent<HTMLElement>, m: TextMark) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const c = onScreen(m);
    knob.current = { id: e.pointerId, mark: m, c, dist: Math.max(10, Math.hypot(e.clientX - c.x, e.clientY - c.y)), angle: Math.atan2(e.clientY - c.y, e.clientX - c.x), before: snapshot("text") };
    setDragging({ id: m.id, over: false, knob: true });
  };
  const knobMove = (e: ReactPointerEvent<HTMLElement>) => {
    const k = knob.current;
    if (!k || k.id !== e.pointerId) return;
    const { lo, hi } = sizeLimits(scale, k.mark.sticker);
    const size = clamp((k.mark.size * Math.hypot(e.clientX - k.c.x, e.clientY - k.c.y)) / k.dist, lo, hi);
    const angle = k.mark.angle + Math.atan2(e.clientY - k.c.y, e.clientX - k.c.x) - k.angle;
    setText(k.mark.id, { ...k.mark, size, angle });
  };
  const knobUp = (e: ReactPointerEvent<HTMLElement>) => {
    const k = knob.current;
    if (!k || k.id !== e.pointerId) return;
    knob.current = null;
    setDragging(null);
    remember(k.before);
  };
  const takeOff = (m: TextMark) => {
    remember(snapshot("text"));
    removeText(m.id);
    setChosen(null);
  };

  // ----- Stickers -----

  // An emoji goes on in the middle of what's on screen, upright on screen, a third of the picture's shorter side across, and
  // comes picked, so its corners are there to size and turn it.
  const addSticker = (emoji: string) => {
    setStickersOpen(false);
    if (!bmp || !box.width) return;
    remember(snapshot("text"));
    const c = unturned(bmp, rotation, { x: crop.x + crop.w / 2, y: crop.y + crop.h / 2 });
    const id = `t${(nextId.current += 1)}`;
    const { lo, hi } = sizeLimits(scale, true);
    const size = clamp((Math.min(box.width, box.height) * 0.3) / scale, lo, hi);
    const mark: TextMark = { id, text: emoji, color: INK, style: "plain", x: c.x, y: c.y, size, angle: (-rotation * Math.PI) / 180, wrap: 4, sticker: true };
    setMarks((m) => ({ ...m, texts: [...m.texts, mark] }));
    setChosen(id);
  };

  // ----- The stage: cropping, drawing, or moving text -----

  // On a story's card one finger moves the photo and two size it (a mouse drags it, its wheel sizes it); what is drawn and
  // written on the card stays where it is. A finger on a text or a sticker is that one's.
  const moving = useRef<{ from: Spot; marks: Marks; start: Map<number, Point>; now: Map<number, Point>; moved: boolean; before: Snapshot } | null>(null);
  const moveTo = (from: Spot, was: Marks, next: Spot) => {
    if (!bmp) return;
    setSpot(next);
    setMarks(stay(was, bmp, rotation, cardRegion(crop, rw, rh, from), cardRegion(crop, rw, rh, next)));
  };
  const spotAbout = (from: Spot, zoom: number, ox: number, oy: number, px: number, py: number): Spot => {
    const z = clamp(from.zoom * zoom, 0.4, 5) / from.zoom;
    // Its middle never leaves the card, so it can always be found again.
    return { zoom: from.zoom * z, dx: clamp(ox + (from.dx - ox) * z + px, -0.5, 0.5), dy: clamp(oy + (from.dy - oy) * z + py, -0.85, 0.85) };
  };
  const moveDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-text-mark], button")) return;
    const m = moving.current ?? { from: spot, marks, start: new Map(), now: new Map(), moved: false, before: snapshot("transform") };
    m.now.set(e.pointerId, { x: e.clientX, y: e.clientY });
    // A finger more: carried on from where the photo is now.
    Object.assign(m, { from: spot, marks, start: new Map(m.now) });
    moving.current = m;
    stageRef.current?.setPointerCapture(e.pointerId);
  };
  const moveMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const m = moving.current;
    const r = boxRef.current?.getBoundingClientRect();
    if (!m?.now.has(e.pointerId) || !r?.width) return;
    m.now.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const ids = [...m.now.keys()].slice(0, 2);
    const at = (of: Map<number, Point>) => {
      const p = ids.map((id) => of.get(id) ?? { x: 0, y: 0 });
      const c = p.length > 1 ? mid(p[0], p[1]) : p[0];
      return { x: (c.x - r.left - r.width / 2) / r.width, y: (c.y - r.top - r.height / 2) / r.width, d: p.length > 1 ? Math.max(1, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)) : 1 };
    };
    const a = at(m.start);
    const b = at(m.now);
    if (!m.moved && ids.length < 2 && Math.hypot(b.x - a.x, b.y - a.y) * r.width < 6) return;
    m.moved = true;
    moveTo(m.from, m.marks, spotAbout(m.from, b.d / a.d, a.x, a.y, b.x - a.x, b.y - a.y));
  };
  const moveUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const m = moving.current;
    if (!m?.now.delete(e.pointerId)) return;
    if (m.now.size) {
      Object.assign(m, { from: spot, marks, start: new Map(m.now) });
      return;
    }
    moving.current = null;
    if (m.moved) remember(m.before);
    else captionRef.current?.blur();
  };

  // Every finger on the stage is counted first, so a second one turns any drag into a pinch.
  const onStagePointerDownCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (story && !cropping && !drawing && !typing) return moveDown(e);
    if (!cropping) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      e.stopPropagation();
      e.preventDefault();
      stageRef.current?.setPointerCapture(e.pointerId);
      const [a, b] = [...pointers.current.values()];
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const p = pictureAt(frame, m.x, m.y);
      drag.current = null;
      pinch.current = { start: frame, dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mid: m, px: p.x, py: p.y };
    }
  };

  // A finger or the mouse on the picture outside the frame moves the picture under it.
  const onStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drawing) return drawDown(e);
    if (!cropping) return textPointerDown(e);
    if (pointers.current.size > 1) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { kind: "pan", start: frame, px: e.clientX, py: e.clientY };
  };

  // The crop frame moves; its corners resize it. Which one was grabbed is on the element (data-drag).
  const onFramePointerDown = (e: ReactPointerEvent<HTMLElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const kind = (e.currentTarget.dataset.drag ?? "move") as DragKind;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { kind, start: frame, px: e.clientX, py: e.clientY };
  };

  const onStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drawing) return drawMove(e);
    if (moving.current) return moveMove(e);
    if (!cropping) return textPointerMove(e);
    if (!box.width) return;
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pz = pinch.current;
    if (pz && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const zoomed = zoomAbout(pz.start, (1 / pz.start.view.w) * (dist / pz.dist), pz.px, pz.py, minShare);
      setFrame(panBy(zoomed, (-(m.x - pz.mid.x) / box.width) * zoomed.view.w, (-(m.y - pz.mid.y) / box.height) * zoomed.view.h));
      return;
    }
    const d = drag.current;
    if (!d) return;
    const s = d.start;
    const v = s.view;
    // The pointer's travel, in units of the picture.
    const dx = ((e.clientX - d.px) / box.width) * v.w;
    const dy = ((e.clientY - d.py) / box.height) * v.h;
    if (d.kind === "pan") {
      setFrame(panBy(s, -dx, -dy));
      return;
    }
    if (d.kind === "move") {
      // The frame moves over the picture; past the edge of the view, the view follows it.
      const c = { ...s.crop, x: clamp(s.crop.x + dx, 0, 1 - s.crop.w), y: clamp(s.crop.y + dy, 0, 1 - s.crop.h) };
      setFrame({ crop: c, view: viewAround(v, c) });
      return;
    }
    // A side or a corner: the sides it names move and the others stay put; the frame stays on screen and at least the
    // smallest size.
    const c0 = s.crop;
    const minW = minShare.w * v.w;
    const minH = minShare.h * v.h;
    let x0 = c0.x;
    let y0 = c0.y;
    let x1 = c0.x + c0.w;
    let y1 = c0.y + c0.h;
    if (d.kind.includes("w")) x0 = clamp(x0 + dx, v.x, x1 - minW);
    if (d.kind.includes("e")) x1 = clamp(x1 + dx, x0 + minW, v.x + v.w);
    if (d.kind.includes("n")) y0 = clamp(y0 + dy, v.y, y1 - minH);
    if (d.kind.includes("s")) y1 = clamp(y1 + dy, y0 + minH, v.y + v.h);
    setFrame({ crop: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, view: v });
  };

  const onStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (drawing) {
      endErase(e.pointerId);
      endLasso(e);
      endStroke(e);
      return;
    }
    if (moving.current) moveUp(e);
    if (!cropping) return textPointerUp(e);
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) drag.current = null;
    else if (!pinch.current && pointers.current.size === 1) {
      // One finger left after a pinch carries on moving the picture from where it is now.
      const [p] = [...pointers.current.values()];
      drag.current = { kind: "pan", start: frameRef.current, px: p.x, py: p.y };
    }
  };

  // Arrow keys move the frame; with Shift they resize it from its bottom-right corner. Plus and minus zoom, 0 shows
  // the whole picture again, Enter finishes.
  const onCropKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (e.key === "Enter") {
      e.preventDefault();
      finishCrop();
      return;
    }
    if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      zoomStep(zoom + ZOOM_STEP);
      return;
    }
    if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      zoomStep(zoom - ZOOM_STEP);
      return;
    }
    if (e.key === "0") {
      e.preventDefault();
      zoomStep(1);
      return;
    }
    const k = keys[e.key];
    if (!k) return;
    e.preventDefault();
    setFrame((f) => {
      const step = STEP * f.view.w;
      const c = f.crop;
      if (!e.shiftKey) {
        const moved = { ...c, x: clamp(c.x + k[0] * step, 0, 1 - c.w), y: clamp(c.y + k[1] * step, 0, 1 - c.h) };
        return { crop: moved, view: viewAround(f.view, moved) };
      }
      const w = clamp(c.w + k[0] * step, minShare.w * f.view.w, f.view.x + f.view.w - c.x);
      const h = clamp(c.h + k[1] * step, minShare.h * f.view.h, f.view.y + f.view.h - c.y);
      return { crop: { ...c, w, h }, view: f.view };
    });
  };

  const edited = marks.strokes.length > 0 || marks.texts.length > 0 || cropChanged || !!tone || story;

  // The photo as it goes when nothing is done to it, made a moment after it opens (the picture made smaller and encoded
  // takes a few hundred milliseconds on a phone) and sent on its way ahead (`ahead`), so Send finds it made and mostly up:
  // the other person gets it about as fast as a text. Anything done to it (an edit, HD, view once, the original) sets
  // that copy aside and stops it going; sending it lets it go on.
  const plain = useRef<{ quality: MediaQuality; source: ImageBitmap; blob: Blob; w: number; h: number; thumb?: string } | null>(null);
  const sentAhead = useRef(false);
  const quality: MediaQuality = hd ? "hd" : "standard";
  const untouched = !!bmp && !edited && rotation % 360 === 0 && !viewOnce && !(original && cover === null);
  useEffect(() => {
    if (!untouched || !bmp) return;
    let live = true;
    let stop: (() => void) | null = null;
    const timer = window.setTimeout(() => {
      void (async () => {
        const k = Math.min(1, PHOTO_SIDE[quality] / Math.max(bmp.width, bmp.height));
        const w = Math.max(1, Math.round(bmp.width * k));
        const h = Math.max(1, Math.round(bmp.height * k));
        const canvas = document.createElement("canvas");
        draw(canvas, bmp, 0, { x: 0, y: 0, w: 1, h: 1 }, w, h, NO_MARKS, "");
        const blob = await encodePhoto(canvas, quality).catch(() => null);
        if (!live || !blob) return;
        plain.current = { quality, source: bmp, blob, w, h, thumb: tinyThumb(canvas, w, h) };
        stop = ahead?.(blob) ?? null;
      })();
    }, 250);
    return () => {
      live = false;
      window.clearTimeout(timer);
      if (!sentAhead.current) stop?.();
    };
  }, [untouched, bmp, quality, ahead]);

  const send = async () => {
    if (!bmp) return;
    const text = viewOnce ? "" : caption.trim();
    const { rw: w, rh: h } = rotatedSize(bmp, rotation);
    const thumb = viewOnce ? undefined : tinyThumb(bmp, bmp.width, bmp.height);
    // The clip goes when Motion is on and the photo is as the camera made it (a frame of its clip counts as that). Sent before
    // its strip has been drawn, the clip still goes, with the camera's own moment, once it has been found in the file.
    const keeps = motionOn && !viewOnce && !edited && rotation % 360 === 0;
    const clip = shot ?? (keeps && finding.current ? await Promise.race([finding.current, new Promise<null>((r) => setTimeout(() => r(null), 5000))]) : null);
    const goesWith = clip && keeps ? { motion: { clip: clip.clip, cover: cover ?? clip.stillAt } } : {};
    if (original && cover === null) {
      if (!ORIGINAL_TYPES.includes(file.type)) return onError(failure("media.originalType"));
      if (file.size > MAX_ORIGINAL_BYTES) return onError(failure("media.originalTooBig", { size: "100 MB" }));
      // The picture goes exactly as it is, without where it was taken or what took it (lib/media/strip-metadata.ts).
      const clean = (await stripPhotoMetadata(file).catch(() => null))?.blob ?? file;
      onSend({ blob: clean, w: bmp.width, h: bmp.height, caption: text, viewOnce, thumb, quality, edited: false, ...goesWith, ...(home && !viewOnce ? { home: true } : {}) });
      return;
    }
    // Nothing done to it: the copy made while it was open (and on its way already, when it could be).
    const ready = plain.current;
    if (untouched && ready && ready.quality === quality && ready.source === bmp) {
      sentAhead.current = true;
      onSend({ blob: ready.blob, w: ready.w, h: ready.h, caption: text, viewOnce: false, thumb: ready.thumb, quality, edited: false, ...goesWith, ...(home && !viewOnce ? { home: true } : {}) });
      return;
    }
    const cw = crop.w * w;
    const ch = crop.h * h;
    const k = Math.min(1, PHOTO_SIDE[quality] / Math.max(cw, ch));
    // A story goes as its whole card.
    const outW = story ? (quality === "hd" ? 1440 : 1080) : Math.max(1, Math.round(cw * k));
    const outH = story ? (outW * 16) / 9 : Math.max(1, Math.round(ch * k));
    // The letters of every text are loaded before they are drawn in, at the photo's full size.
    if (marks.texts.length) await document.fonts.load(fontOf(40, family), marks.texts.map((m) => m.text).join(" ")).catch(() => []);
    const canvas = document.createElement("canvas");
    // Through the filter as it is set now, even if Send came before the picture on screen had caught up.
    const through = tone ? ((await tonedPhoto(bmp, tone.key, tone.amount)) ?? bmp) : bmp;
    draw(canvas, through, rotation, story ? cardRegion(crop, w, h, spot) : crop, outW, outH, marks, family, null, null, story ? { crop, ground: groundOf(through, rotation) } : null);
    const blob = await encodePhoto(canvas, quality).catch(() => null);
    if (!blob) return onError(failure("media.photoUnreadable"));
    onSend({ blob, w: outW, h: outH, caption: text, viewOnce, thumb: viewOnce ? undefined : tinyThumb(canvas, outW, outH), quality, edited: edited || rotation % 360 !== 0, ...goesWith, ...(home && !viewOnce ? { home: true } : {}) });
  };

  // On the stack of layers: Escape leaves the crop (undoing it), finishes the text or the drawing, or closes the
  // editor, and only when the editor is the top layer. Tab stays inside it.
  useLayer(true, () => (cropping ? cancelCrop() : typing ? finishText() : drawing ? finishDraw() : chosen ? setChosen(null) : onCancel()), rootRef);

  // The handles of the texts on the photo, where they are on screen.
  const handles = useMemo(() => {
    if (!family || !bmp || !box.width) return [];
    return marks.texts.map((m) => {
      const L = layoutText(m, family);
      return { m, L };
    });
  }, [marks.texts, family, bmp, box.width]);

  if (!mounted) return null;

  const cropPx = {
    left: ((crop.x - view.x) / view.w) * box.width,
    top: ((crop.y - view.y) / view.h) * box.height,
    width: (crop.w / view.w) * box.width,
    height: (crop.h / view.h) * box.height,
  };
  const tool = "glass-dark relative grid size-11 shrink-0 place-items-center rounded-full text-white transition-[background-color,transform,opacity] duration-150 active:scale-[0.92] focus-light disabled:opacity-35";
  const doneButton = "metal-bright inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-[0.96] focus-light";
  const sendKey = (
    <button
      type="button"
      aria-label={sendLabel ?? t("media.editor.send")}
      title={sendLabel ?? t("media.editor.send")}
      onClick={() => void send()}
      disabled={!bmp}
      className="metal-bright grid size-11 shrink-0 place-items-center rounded-full leading-none transition-transform active:scale-[0.92] disabled:opacity-40 focus-light"
    >
      <Send size={20} strokeWidth={2} className="block rtl:-scale-x-100" />
    </button>
  );
  const fill = ((zoom - 1) / (MAX_ZOOM - 1)) * 100;
  const rtl = dir === "rtl";
  // The bars step aside while a stroke is drawn, a text is moved or written, as WhatsApp's do.
  const quiet = stroking || !!dragging || !!typing;
  // Until the photo is drawn and its size known, the bars wait unseen: then they come in together, all their buttons at once
  // and already at the photo's width, the top one settling down a touch and the foot one up, rather than each button
  // brightening on its own as it becomes usable and sliding over as the bars narrow to the photo.
  const settled = !!bmp && box.width > 0;
  const bars = cn("transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]", (quiet || !settled) && "pointer-events-none opacity-0");
  // The bars keep the screen's width whatever the picture does: taking the picture's width, they narrowed and widened as it
  // was turned or cropped, and the caption, the buttons and who it goes to shook and changed size with it.
  const barWidth: { width: number; maxWidth: string } | undefined = undefined;
  const showHandles = !cropping && !drawing && !typing;

  // The picked strokes' box, on screen (its corners, in the box's own pixels).
  const pickedRect = (() => {
    if (!picked || !box.width) return null;
    const a = inBox({ x: picked.box.x0, y: picked.box.y0 });
    const b = inBox({ x: picked.box.x1, y: picked.box.y1 });
    return { left: Math.min(a.x, b.x), top: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
  })();

  return createPortal(
    <motion.div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={t("media.editor.label")}
      tabIndex={-1}
      data-no-scroll-into
      className="focus-light fixed inset-0 z-[70] flex items-center justify-center bg-[#0b0b0a] text-white outline-none"
      initial={instant ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fade}
    >
      {/* Laid out as every story is (story-frame.tsx): the card, or for a photo to a chat the whole room between the bars, with
          the tools in one row under it. Neither the keyboard nor a drawer ever changes the picture's size. */}
      <div className={cn("story relative h-full w-full overflow-hidden", story ? "md:h-[min(92vh,900px)] md:w-[max(376px,calc((min(92vh,900px)-112px)*9/16))] md:rounded-[28px]" : "story-room")}>
      <div className={cn("story-top z-[5] flex items-center", bars)} style={{ "--tools": 6 + extraTools } as React.CSSProperties}>
        {/* Each mode's buttons come in as the last mode's go: a short drop and a fade, so the bar is seen to change. */}
        <AnimatePresence mode="popLayout" initial={false}>
        {cropping ? (
          // Three columns, the outer two the same width, so the title sits in the middle of the bar whether Reset is there or
          // not: Reset coming or going never moves it.
          <motion.div key="crop" className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-1" initial={barIn} animate={barRest} exit={barOut} transition={spring}>
            <button type="button" onClick={cancelCrop} className="glass-dark h-11 justify-self-start rounded-full px-4 text-[15px] font-semibold text-white transition-transform active:scale-[0.96] focus-light">
              {t("common.cancel")}
            </button>
            <span />
            <div className="flex min-w-0 justify-end">
              <AnimatePresence initial={false}>
                {cropChanged && (
                  <motion.button key="reset" type="button" onClick={resetCrop} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} className="glass-dark h-11 rounded-full px-4 text-[15px] font-semibold text-white transition-transform active:scale-[0.96] focus-light">
                    {t("media.editor.reset")}
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ) : drawing ? (
          <motion.div key="draw" className={barSet} initial={barIn} animate={barRest} exit={barOut} transition={spring}>
            <button type="button" aria-label={t("media.editor.undoStep")} title={t("media.editor.undoStep")} onClick={undoStroke} disabled={lastKind !== "draw"} className={tool}>
              <Undo2 size={20} strokeWidth={1.8} />
            </button>
            {brush === "lasso" ? (
              <>
                <span className="min-w-0 flex-1" />
                {picked && (
                  <button type="button" aria-label={t("media.editor.deleteSelection")} title={t("media.editor.deleteSelection")} onClick={deleteSelection} className={tool}>
                    <Trash2 size={20} strokeWidth={1.8} />
                  </button>
                )}
              </>
            ) : (
              <span className="min-w-0 flex-1" />
            )}
            <button type="button" data-editor-tool="done" onClick={finishDraw} className={doneButton}>
              {t("common.done")}
            </button>
          </motion.div>
        ) : (
          <motion.div key="main" className="w-full" initial={barIn} animate={barRest} exit={barOut} transition={spring}>
            <div className="flex items-center justify-between gap-2">
              <button type="button" data-editor-tool="close" aria-label={t("media.editor.close")} title={t("media.editor.close")} onClick={onCancel} className={tool}>
                <X size={20} strokeWidth={2} />
              </button>
              <div role="toolbar" aria-label={t("media.editor.tools")} data-story-tools className="glass-dark flex h-11 items-center rounded-full px-[3px]">
                <StoryTool label={t("media.editor.crop")} onClick={startCrop} disabled={!bmp}>
                  <Crop size={22} strokeWidth={2} />
                </StoryTool>
                <StoryTool ref={textButtonRef} tool="text" label={t("media.editor.addText")} onClick={() => openText(null)} disabled={!bmp}>
                  <Type size={22} strokeWidth={2} />
                </StoryTool>
                <StoryTool
                  tool="sticker"
                  label={t("thread.emoji.stickers")}
                  disabled={!bmp}
                  onClick={() => {
                    setChosen(null);
                    setStickersAsked(true);
                    setStickersOpen(true);
                  }}
                >
                  <Sticker size={22} strokeWidth={2} />
                </StoryTool>
                <StoryTool
                  tool="filters"
                  label={t("calls.effects.filters")}
                  on={!!tones}
                  disabled={!bmp}
                  onClick={() => {
                    if (!bmp) return;
                    haptic("light");
                    setTones((now) => (now ? null : toneSwatches(bmp, 132)));
                  }}
                >
                  <WandSparkles size={22} strokeWidth={2} />
                </StoryTool>
                <StoryTool ref={drawButtonRef} tool="draw" label={t("media.editor.draw")} onClick={startDraw} disabled={!bmp}>
                  <Pencil size={22} strokeWidth={2} />
                </StoryTool>
                {extra}
                {/* HD: the photo goes at up to 2560 pixels instead of 1280. Send original sends the file itself, so HD rests then. */}
                <StoryTool label={t("media.hd.label")} on={hdOn} pressed={hdOn} disabled={!bmp} onClick={toggleHd}>
                  <HdIcon size={22} strokeWidth={1.8} />
                </StoryTool>
              </div>
            </div>
            {/* Under close, once there is something to take back. */}
            <AnimatePresence initial={false}>
              {past.length > 0 && (
                <motion.button
                  key="undo"
                  data-editor-undo
                  type="button"
                  aria-label={t("media.editor.undoStep")}
                  title={t("media.editor.undoStep")}
                  onClick={undo}
                  initial={{ opacity: 0, transform: `scale(${reduce ? 1 : 0.7})` }}
                  animate={{ opacity: 1, transform: "scale(1)" }}
                  exit={{ opacity: 0, transform: `scale(${reduce ? 1 : 0.7})` }}
                  transition={spring}
                  className={cn(tool, "absolute top-[52px] left-0")}
                >
                  <Undo2 size={20} strokeWidth={2} />
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
        </AnimatePresence>
      </div>
      <QualityHint quality={hint} className="absolute inset-x-0 top-[calc(var(--st)+var(--over)+62px)] z-[3]" />

      <div
        ref={stageRef}
        className={cn("story-card select-none", cropping && "cursor-grab active:cursor-grabbing", drawing && "cursor-crosshair")}
        style={{ touchAction: "none" }}
        data-editor-stage
        onPointerDownCapture={onStagePointerDownCapture}
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
      >
        <canvas ref={turnGhost} aria-hidden className="pointer-events-none absolute z-[2] hidden rounded-[4px]" />
        {bmp && box.width > 0 && (
          <div ref={boxRef} data-editor-box className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: box.width, height: box.height }}>
            <canvas ref={canvasRef} aria-hidden data-editor-canvas data-flight-source="solid" className={cn("block size-full", !cropping && !story && "rounded-[4px]")} style={{ width: box.width, height: box.height }} />
            {/* A motion photo's clip over the picture: at the moment a finger is on in the strip, or playing once as Motion
                is turned on. It covers the picture exactly, so the picture and the clip read as one. */}
            {shot && !cropping && !drawing && (scrubAt !== null || preview) && (
              <video
                ref={overlayRef}
                aria-hidden
                data-motion-preview={preview ? "playing" : "scrub"}
                src={shot.url}
                muted
                playsInline
                autoPlay={preview}
                disablePictureInPicture
                onLoadedMetadata={(e) => {
                  if (scrubAt !== null) e.currentTarget.currentTime = scrubAt;
                }}
                // A finger faster than the clip can seek: it catches up to where the finger is now.
                onSeeked={(e) => {
                  if (scrubAt !== null && Math.abs(e.currentTarget.currentTime - scrubAt) > 0.03) e.currentTarget.currentTime = scrubAt;
                }}
                onEnded={() => setPreview(false)}
                onError={() => setPreview(false)}
                className="pointer-events-none absolute inset-0 size-full rounded-[4px] object-cover"
              />
            )}
            {cropping && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div
                  ref={cropBoxRef}
                  tabIndex={0}
                  role="group"
                  aria-label={t("media.editor.cropArea", { width: Math.round(crop.w * rw), height: Math.round(crop.h * rh) })}
                  data-crop-box
                  onKeyDown={onCropKey}
                  data-drag="move"
                  onPointerDown={onFramePointerDown}
                  className="pointer-events-auto absolute cursor-move outline-none focus-light"
                  style={{ ...cropPx, boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.6)" }}
                >
                  {/* Thirds, to line things up. */}
                  <span aria-hidden className="pointer-events-none absolute inset-0 border border-white/90" />
                  <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/3 w-px bg-white/30" />
                  <span aria-hidden className="pointer-events-none absolute inset-y-0 left-2/3 w-px bg-white/30" />
                  <span aria-hidden className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-white/30" />
                  <span aria-hidden className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-white/30" />
                </div>
              </div>
            )}
            {/* The handles sit outside the clipped layer, so they show in full at the picture's edge: the four sides first,
                then the corners on top of them. */}
            {cropping &&
              (["n", "s", "e", "w", "nw", "ne", "sw", "se"] as Handle[]).map((h) => {
                const x = h.includes("w") ? cropPx.left : h.includes("e") ? cropPx.left + cropPx.width : cropPx.left + cropPx.width / 2;
                const y = h.includes("n") ? cropPx.top : h.includes("s") ? cropPx.top + cropPx.height : cropPx.top + cropPx.height / 2;
                const side = h.length === 1;
                const vertical = h === "n" || h === "s";
                return (
                  <span
                    key={h}
                    aria-hidden
                    data-corner={h}
                    data-drag={h}
                    onPointerDown={onFramePointerDown}
                    className={cn(
                      "absolute size-11 touch-none",
                      h === "n" || h === "s" ? "cursor-ns-resize" : h === "e" || h === "w" ? "cursor-ew-resize" : h === "nw" || h === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize",
                    )}
                    style={{ left: x - 22, top: y - 22 }}
                  >
                    {side ? (
                      <span className={cn("absolute left-1/2 top-1/2 rounded-full bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.25)]", vertical ? "h-1 w-7 -translate-x-1/2 -translate-y-1/2" : "h-7 w-1 -translate-x-1/2 -translate-y-1/2")} />
                    ) : (
                      <span
                        className={cn(
                          "absolute size-5 border-white",
                          h.includes("n") ? "top-[19px] border-t-[3px]" : "bottom-[19px] border-b-[3px]",
                          h.includes("w") ? "left-[19px] border-l-[3px]" : "right-[19px] border-r-[3px]",
                        )}
                      />
                    )}
                  </span>
                );
              })}
            {/* The lasso's loop as it is drawn, and the box round the strokes it picked (they move and go together). */}
            {drawing && brush === "lasso" && lasso && lasso.length > 1 && (
              <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible" viewBox={`0 0 ${box.width} ${box.height}`}>
                <polygon
                  points={lasso
                    .map((p) => {
                      const b = inBox(p);
                      return `${b.x},${b.y}`;
                    })
                    .join(" ")}
                  fill="rgb(255 255 255 / 0.08)"
                  stroke="#ffffff"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                />
              </svg>
            )}
            {drawing && pickedRect && (
              <div aria-hidden className="pointer-events-none absolute rounded-[6px] border border-dashed border-white/85" style={{ left: pickedRect.left, top: pickedRect.top, width: pickedRect.width, height: pickedRect.height }} />
            )}
            {/* The text being moved, drawn over the stage rather than on the picture, so it isn't cut off at the picture's edge;
                over the bin it dims and shrinks a little, as it will go if let go there. */}
            {(dragging || binned) &&
              (() => {
                const m = binned ?? marks.texts.find((x) => x.id === dragging?.id);
                if (!m) return null;
                const over = !!binned || !!dragging?.over;
                const L = layoutText(m, family);
                const c = inBox(m);
                const pad = m.style === "box" ? BOX_PAD : PLAIN_PAD;
                return (
                  <div
                    aria-hidden
                    key={binned ? `bin-${m.id}` : m.id}
                    data-text-moving
                    className={cn("pointer-events-none absolute z-[3] transition-opacity duration-150", binned && "text-binned")}
                    style={{ left: c.x, top: c.y, opacity: over ? 0.45 : 1, transform: `translate(-50%, -50%) rotate(${m.angle + (rotation * Math.PI) / 180}rad) scale(${over ? 0.86 : 1})` }}
                  >
                    <div
                      style={{
                        fontSize: m.size * scale,
                        lineHeight: LINE_EM,
                        fontFamily: fontFamilyOf(m.font, family),
                        fontWeight: TEXT_WEIGHT,
                        color: inkOf(m),
                        background: m.style === "box" ? m.color : undefined,
                        padding: `${pad.y}em ${pad.x}em`,
                        borderRadius: `${BOX_PAD.radius}em`,
                        whiteSpace: "pre",
                        textAlign: "center",
                        textShadow: m.style === "plain" && m.color !== INK ? "0 0.03em 0.18em rgb(0 0 0 / 0.35)" : undefined,
                        ...(m.style === "outline" ? { WebkitTextStroke: `${m.size * scale * OUTLINE_EM}px ${contrastOf(m.color)}`, paintOrder: "stroke fill" } : {}),
                      }}
                    >
                      {L.lines.join("\n")}
                    </div>
                  </div>
                );
              })()}
            {/* Each text has a handle over where it's drawn: drag it, pinch it, tap it to write in it again, or use the keys. */}
            {showHandles && handles.length > 0 && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[4px]">
                {handles.map(({ m, L }) => {
                  const c = inBox(m);
                  const w = Math.max(44, L.outerW * scale + 12);
                  const h = Math.max(44, L.outerH * scale + 12);
                  const held = dragging?.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      data-text-mark={m.id}
                      aria-label={t("media.editor.textItem", { text: m.text })}
                      aria-describedby="photo-editor-text-hint"
                      onClick={(e) => {
                        // A tap is handled as the finger lifts; this is Enter and Space.
                        if (e.detail !== 0) return;
                        if (m.sticker) setChosen((p) => (p === m.id ? null : m.id));
                        else openText(m.id);
                      }}
                      onKeyDown={(e) => onTextKey(e, m)}
                      className={cn(
                        "focus-light pointer-events-auto absolute cursor-move touch-none rounded-[14px] transition-shadow duration-150 [--focus-offset:-2px]",
                        !held && "hover:shadow-[0_0_0_1.5px_rgb(255_255_255/0.45)]",
                      )}
                      style={{ left: c.x - w / 2, top: c.y - h / 2, width: w, height: h, transform: `rotate(${m.angle + (rotation * Math.PI) / 180}rad)` }}
                    />
                  );
                })}
              </div>
            )}
            {/* The picked one's ring, with a corner each to take it off, write in it again (a text) and turn and size it, as
                on an update. Gone while it is moved, and back when it lands. */}
            <AnimatePresence>
              {showHandles &&
                (() => {
                  const m = chosen ? handles.find((x) => x.m.id === chosen) : undefined;
                  if (!m || (dragging?.id === m.m.id && !dragging.knob)) return null;
                  const c = inBox(m.m);
                  const w = Math.max(44, m.L.outerW * scale + 12);
                  const h = Math.max(44, m.L.outerH * scale + 12);
                  const corner = "pointer-events-auto absolute grid size-[26px] place-items-center rounded-full bg-white text-[#1d1b18] shadow-[0_2px_8px_-2px_rgb(0_0_0/0.5)] transition-transform duration-150 hover:scale-110 active:scale-95 focus-light";
                  return (
                    <motion.div
                      key={`ring-${m.m.id}`}
                      data-picked-ring
                      className="pointer-events-none absolute"
                      style={{ left: c.x - w / 2, top: c.y - h / 2, width: w, height: h, rotate: (m.m.angle * 180) / Math.PI + rotation }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      transition={{ duration: 0.15 }}
                    >
                      <span aria-hidden className="absolute inset-0 rounded-[14px] ring-[1.5px] ring-white/90 shadow-[0_0_0_1px_rgb(0_0_0/0.12)]" />
                      <button
                        type="button"
                        aria-label={m.m.sticker ? t("status.sticker.remove") : t("common.delete")}
                        title={m.m.sticker ? t("status.sticker.remove") : t("common.delete")}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => takeOff(m.m)}
                        className={cn(corner, "-top-[13px] -left-[13px]")}
                      >
                        <X size={13} strokeWidth={2.6} />
                      </button>
                      {!m.m.sticker && (
                        <button
                          type="button"
                          aria-label={t("channels.post.edit")}
                          title={t("channels.post.edit")}
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={() => openText(m.m.id)}
                          className={cn(corner, "-top-[13px] -right-[13px]")}
                        >
                          <Pencil size={12} strokeWidth={2.4} />
                        </button>
                      )}
                      <span
                        aria-hidden
                        title={t("status.place.resize")}
                        data-resize
                        onPointerDown={(e) => knobDown(e, m.m)}
                        onPointerMove={knobMove}
                        onPointerUp={knobUp}
                        onPointerCancel={knobUp}
                        className={cn(corner, "-right-[13px] -bottom-[13px] cursor-nwse-resize touch-none")}
                      >
                        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                          <path d="M4 4 12 12" />
                          <path d="M12 7.5V12H7.5" />
                          <path d="M4 8.5V4h4.5" />
                        </svg>
                      </span>
                    </motion.div>
                  );
                })()}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* The caption, under the picture; it rides up on the keys. For a chat, Send ends its row. */}
      <div data-page-vars inert={cropping || drawing || undefined} className={cn("story-foot z-[4] flex flex-col gap-2", bars, (cropping || drawing) && "pointer-events-none opacity-0")}>
              <AnimatePresence initial={false}>
                {tones && (
                  <motion.div key="tones" initial={{ opacity: 0, y: reduce ? 0 : 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : 14 }} transition={spring} className="mb-3" data-editor-filters>
                    {tone && (
                      <GlassRange
                        dark
                        wrap="mx-auto mb-3.5 w-full max-w-[300px]"
                        min={0.1}
                        max={1}
                        step={0.01}
                        value={tone.amount}
                        aria-label={t(`calls.effects.filter.${tone.key}`)}
                        onChange={(e) => setTone({ key: tone.key, amount: Number(e.target.value) })}
                        className={cn(RANGE, "block w-full")}
                        style={{ background: `linear-gradient(${rtl ? "270deg" : "90deg"}, #ffffff ${((tone.amount - 0.1) / 0.9) * 100}%, rgb(255 255 255 / 0.2) ${((tone.amount - 0.1) / 0.9) * 100}%)` }}
                      />
                    )}
                    <div role="radiogroup" aria-label={t("calls.effects.filters")} className="no-scrollbar -mx-3 flex gap-2.5 overflow-x-auto px-3 pt-1">
                      {tones.map((x) => {
                        const on = (tone?.key ?? null) === x.tone;
                        return (
                          <button
                            key={x.tone ?? "none"}
                            type="button"
                            role="radio"
                            aria-checked={on}
                            data-filter={x.tone ?? "none"}
                            onClick={() => {
                              haptic("selection");
                              setTone(x.tone ? { key: x.tone, amount: tone?.key === x.tone ? tone.amount : 1 } : null);
                            }}
                            className="flex w-[62px] shrink-0 flex-col items-center gap-1.5 text-[12px] font-medium text-white/80 transition-transform active:scale-95 aria-checked:text-white"
                          >
                            <span className={cn("block size-[62px] rounded-[16px] bg-cover bg-center transition-shadow", on && "ring-2 ring-white ring-offset-2 ring-offset-black")} style={{ backgroundImage: `url(${x.url})` }} />
                            <span className="max-w-full truncate">{x.tone ? t(`calls.effects.filter.${x.tone}`) : t("calls.effects.off")}</span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              {over}
              {original && edited && <p className="mb-2 text-center text-[12.5px] leading-snug text-white/65">{t("media.editor.originalNoEdits")}</p>}
              {/* A motion photo, as the camera made it: whether its clip goes, and which moment of it is the photo. Once it
                  is cropped, turned or drawn on, or made view once, it goes as a still. */}
              {shot && !edited && rotation % 360 === 0 && !viewOnce && (
                <MotionStrip
                  frames={shot.frames}
                  duration={shot.reader.duration}
                  stillAt={shot.stillAt}
                  photo={photoThumb}
                  at={cover}
                  on={motionOn}
                  onToggle={toggleMotion}
                  onScrub={(at) => {
                    setPreview(false);
                    setScrubAt(at);
                  }}
                  onPick={(at) => void pickCover(at)}
                />
              )}
              <div className="relative flex items-center gap-2">
                {mentions.open && <div className="absolute inset-x-0 bottom-full z-10 mb-2">{mentions.list}</div>}
                <label className="glass-dark flex h-11 min-w-0 flex-1 items-center gap-1 rounded-full ps-4 pe-1.5">
                  <input
                    ref={captionRef}
                    value={viewOnce ? "" : caption}
                    onChange={(e) => {
                      setCaption(e.target.value);
                      if (mentionPeople?.length) mentions.detect(e.target.value, e.target.selectionStart);
                    }}
                    {...(mentionPeople?.length ? mentions.aria : {})}
                    onKeyDown={(e) => {
                      if (mentions.onKeyDown(e)) return;
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        // On a phone the keys' own key puts them away; the caption is read over before it goes.
                        if (matchMedia("(pointer: coarse)").matches) e.currentTarget.blur();
                        else void send();
                      }
                    }}
                    disabled={viewOnce}
                    maxLength={maxCaption}
                    placeholder={viewOnce ? t("media.editor.noCaption") : t("media.editor.caption")}
                    aria-label={t("media.editor.captionLabel")}
                    dir="auto"
                    enterKeyHint="done"
                    className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/50 disabled:cursor-not-allowed"
                  />
                  {allowOriginal && (
                  <button
                    type="button"
                    aria-label={t("media.sendOriginal")}
                    aria-pressed={original}
                    title={original ? t("media.sendOriginalOn") : t("media.sendOriginal")}
                    onClick={() => setOriginal((v) => !v)}
                    className={cn("hit-area relative grid size-9 shrink-0 place-items-center rounded-full transition-[background-color]", original ? "metal-bright" : "text-white/75 hover:bg-white/10 hover:text-white")}
                  >
                    {/* The file itself, as it is: a picture with a folded corner, not a "full screen" mark. */}
                    <FileImage size={20} strokeWidth={original ? 2.1 : 1.8} />
                  </button>
                  )}
                  {allowHome && (
                    <button
                      type="button"
                      aria-label={t("chats.home.send")}
                      aria-pressed={home}
                      title={t("chats.home.send")}
                      onClick={() => {
                        setHome((v) => !v);
                        setViewOnce(false);
                      }}
                      data-photo-home
                      className={cn("hit-area relative flex h-9 shrink-0 items-center justify-center rounded-full px-2 transition-[background-color,color] duration-200 focus-light", home ? "metal-bright text-[13px] font-semibold" : "text-white/75 hover:bg-white/10 hover:text-white")}
                    >
                      <Smartphone size={19} strokeWidth={home ? 2.1 : 1.8} />
                      <AnimatePresence initial={false}>
                        {home && (
                          <motion.span key="home" className="overflow-hidden leading-none whitespace-nowrap" initial={{ width: 0, opacity: 0 }} animate={{ width: "auto", opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={spring}>
                            <span className="inline-block ps-1.5 pe-1">{t("chats.home.tag")}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  )}
                  {allowViewOnce && (
                    <button
                      type="button"
                      aria-label={t("media.viewOnce.title")}
                      aria-pressed={viewOnce}
                      title={viewOnce ? t("media.editor.viewOnceOn") : t("media.viewOnce.title")}
                      onClick={() => {
                        setViewOnce((v) => !v);
                        setHome(false);
                      }}
                      className={cn(
                        "hit-area relative flex h-9 shrink-0 items-center justify-center rounded-full px-2 transition-[background-color,color] duration-200 focus-light",
                        viewOnce ? "metal-bright text-[13px] font-semibold" : "text-white/75 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <ViewOnceIcon size={20} strokeWidth={viewOnce ? 2.1 : 1.8} />
                      {/* Its name opens out beside the mark when it's on, and folds back when it's off. */}
                      <AnimatePresence initial={false}>
                        {viewOnce && (
                          <motion.span
                            key="once"
                            className="overflow-hidden leading-none whitespace-nowrap"
                            initial={{ width: 0, opacity: 0 }}
                            animate={{ width: "auto", opacity: 1 }}
                            exit={{ width: 0, opacity: 0 }}
                            transition={spring}
                          >
                            <span className="inline-block ps-1.5 pe-1">{t("media.viewOnce.title")}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  )}
                </label>
                {!foot && sendKey}
              </div>
      </div>
      {foot && (
        <div inert={cropping || drawing || undefined} className={cn("story-who z-[4] flex items-center gap-2 text-white", bars, (cropping || drawing) && "pointer-events-none opacity-0")}>
          {foot}
          {sendKey}
        </div>
      )}

      <div className={cn("transition-opacity duration-300", (quiet || !settled) && "pointer-events-none opacity-0")}>
        <div className={cropping || drawing ? "absolute inset-x-3 bottom-[calc(var(--sb)+8px)] z-20 mx-auto max-w-[560px]" : undefined}>
          <AnimatePresence mode="popLayout" initial={false}>
          {cropping ? (
            <motion.div key="crop" className="flex items-center gap-2" initial={dockIn} animate={barRest} exit={dockOut} transition={spring}>
              <button type="button" aria-label={t("media.editor.rotate")} title={t("media.editor.rotate")} onClick={rotate} disabled={!bmp} className={tool}>
                <RotateCw size={20} strokeWidth={2} />
              </button>
              <GlassRange
                dark
                wrap="flex-1"
                min={1}
                max={MAX_ZOOM}
                step={0.01}
                value={zoom}
                aria-label={t("media.photo.zoom")}
                aria-valuetext={new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(zoom)}
                onChange={(e) => zoomTo(Number(e.target.value))}
                className={cn(RANGE, "w-full")}
                style={{ background: `linear-gradient(${rtl ? "270deg" : "90deg"}, #ffffff ${fill}%, rgb(255 255 255 / 0.2) ${fill}%)` }}
              />
              <button type="button" onClick={finishCrop} className={cn(doneButton, "ms-2")}>
                {t("common.done")}
              </button>
            </motion.div>
          ) : drawing ? (
            <motion.div key="draw" initial={dockIn} animate={barRest} exit={dockOut} transition={spring}>
            <Dock>
              {/* The tools and the colour wheel in one light capsule, as Markup has them: the tools rise out of its bottom edge,
                  and the one in hand lifts straight up. The wheel opens the colour popover above the capsule. */}
              <div className="relative w-full">
                <div className="flex h-[104px] w-full items-start gap-2 overflow-hidden rounded-[30px] bg-[rgb(243_243_245/0.94)] px-3 pt-5 shadow-[0_10px_26px_-12px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.9)] ring-1 ring-inset ring-white/70 md:h-[124px]">
                  <div role="radiogroup" aria-label={t("media.editor.tools")} className="flex h-full min-w-0 flex-1 items-start justify-evenly">
                    {DRAW_TOOLS.map((id) => {
                      const on = brush === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          aria-label={t(`media.editor.tool.${id}`)}
                          title={t(`media.editor.tool.${id}`)}
                          onClick={() => chooseBrush(id)}
                          className="focus-light grid h-full w-[46px] shrink-0 items-start justify-items-center rounded-[16px] transition-colors hover:bg-black/[0.04] md:w-[58px]"
                        >
                          <span className={cn("block transition-transform duration-[380ms] ease-[cubic-bezier(0.34,1.4,0.5,1)] motion-reduce:transition-none", on ? "-translate-y-3" : "translate-y-0")}>
                            <DrawToolArt kind={id} ink={pen.color} on={on} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    ref={colourButton}
                    type="button"
                    data-colour-toggle
                    aria-label={t("media.editor.colour")}
                    title={t("media.editor.colour")}
                    aria-haspopup="dialog"
                    aria-expanded={colourShown}
                    disabled={brush === "eraser"}
                    onClick={() => setColourOpen((o) => !o)}
                    className="focus-light grid size-[38px] shrink-0 place-items-center self-center rounded-full p-[4px] transition-transform hover:scale-105 active:scale-[0.96] disabled:opacity-40 disabled:hover:scale-100 md:size-[42px]"
                    style={{ background: "conic-gradient(#ff3b30, #ff9500, #ffcc00, #34c759, #5ac8fa, #007aff, #af52de, #ff2d55, #ff3b30)" }}
                  >
                    <span aria-hidden className="block size-full rounded-full ring-[2.5px] ring-white" style={{ background: pen.color }} />
                  </button>                </div>
                <AnimatePresence initial={false}>
                {colourShown && (
                  <ColourPopover
                    key="pen-colours"
                    value={pen.color}
                    labels={{ dialog: t("media.editor.colour") }}
                    rtl={rtl}
                    onPick={(color) => setPen((p) => ({ ...p, color }))}
                    onClose={closeColour}
                  />
                )}
                </AnimatePresence>
              </div>
              {/* The stroke size sits under the tools for every ink and for the eraser: thin at the start, thick at the end. */}
              <SizeSlider
                label={brush === "eraser" ? t("media.editor.eraserSize") : t("media.editor.penSize")}
                value={pen.size}
                min={PEN_MIN}
                max={PEN_MAX}
                rtl={rtl}
                onChange={(size) => setPen((p) => ({ ...p, size }))}
                ends={[<StrokeIcon key="thin" />, <StrokeIcon key="thick" thick />]}
              />
            </Dock>
            </motion.div>
          ) : null}
          </AnimatePresence>
        </div>
      </div>

      </div>

      {/* The bin a text is dragged onto to throw it away. */}
      <AnimatePresence>
        {dragging && !dragging.knob && (
          <motion.div
            key="trash"
            aria-hidden
            data-editor-trash
            className="pointer-events-none absolute inset-x-0 bottom-[max(22px,calc(env(safe-area-inset-bottom)+14px))] flex justify-center"
            initial={{ opacity: 0, transform: `translateY(${reduce ? 0 : 12}px)` }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            exit={{ opacity: 0, transform: `translateY(${reduce ? 0 : 12}px)` }}
            transition={spring}
          >
            <span
              ref={trashRef}
              data-over={dragging.over || undefined}
              className={cn(
                "grid size-14 place-items-center rounded-full text-white transition-[background-color,border-color,transform] duration-150",
                dragging.over ? "scale-[1.18] border-transparent bg-(--danger)" : "glass-dark",
              )}
            >
              <Trash2 size={22} strokeWidth={1.9} />
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="sr-only" aria-live="polite">{dragging?.over ? t("media.editor.releaseToDelete") : ""}</p>

      {/* Writing: the photo dims, the words are written large in the middle, and their colours sit above the keyboard. It
          fades in, and goes at once when done, so it never stands over the photo while the next tap lands. */}
      {stickersAsked && <StickerSheet open={stickersOpen} onClose={() => setStickersOpen(false)} onPick={addSticker} />}
      {typing && (
        <TextWriter
          key={typingKey}
          typing={typing}
          onChange={(patch) => setTyping((ty) => (ty ? { ...ty, ...patch } : ty))}
          onDone={finishText}
          fieldRef={textRef}
          maxWidth={typingMax}
          family={family}
          barWidth={barWidth}
        />
      )}
    </motion.div>,
    document.body,
  );
}

