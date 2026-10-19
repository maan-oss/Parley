"use client";

import { AnimatePresence, motion } from "motion/react";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Check, Crop, Maximize2, RotateCw, Send, Undo2, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/cn";
import { failure, type Failure } from "@/lib/i18n/errors";
import { useI18n } from "./i18n";
import { fade, ViewOnceIcon, spring, useLayer, useMounted } from "./ui";

// The photo editor that opens after choosing one photo to send. Crop to any shape, zoom in, turn it a quarter at a
// time, tap Done, add a caption or make it view once, and send. What goes is the edited picture, drawn in the
// browser as a JPEG of at most 1280 pixels on its longer side; the original file never leaves the device.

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
}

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
type Corner = "nw" | "ne" | "sw" | "se";
type DragKind = "move" | "pan" | Corner;

const FULL: Rect = { x: 0, y: 0, w: 1, h: 1 };
const START: Frame = { crop: FULL, view: FULL };
const MAX_SIDE = 1280;
const MIN_CROP_PX = 44;
const MAX_ZOOM = 5;
const STEP = 0.02;
const ZOOM_STEP = 0.25;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function rotatedSize(bmp: ImageBitmap, rotation: Rotation) {
  return rotation % 180 ? { rw: bmp.height, rh: bmp.width } : { rw: bmp.width, rh: bmp.height };
}

// The crop turns with the picture: a quarter turn clockwise maps (x, y) to (1 - y, x).
function rotateRect(r: Rect): Rect {
  return { x: 1 - r.y - r.h, y: r.x, w: r.h, h: r.w };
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

// Draws one region of the turned picture (in 0–1 units of the turned picture) at outW × outH.
function draw(canvas: HTMLCanvasElement, bmp: ImageBitmap, rotation: Rotation, region: Rect, outW: number, outH: number) {
  canvas.width = Math.max(1, Math.round(outW));
  canvas.height = Math.max(1, Math.round(outH));
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { rw, rh } = rotatedSize(bmp, rotation);
  ctx.imageSmoothingQuality = "high";
  ctx.scale(canvas.width / (region.w * rw), canvas.height / (region.h * rh));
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
  ctx.drawImage(bmp, 0, 0);
}

// The largest box of a given shape that fits in an area, centred.
function fit(w: number, h: number, maxW: number, maxH: number) {
  const scale = Math.min(maxW / w, maxH / h);
  return { width: Math.max(1, w * scale), height: Math.max(1, h * scale) };
}

// The formats a browser can show, and the largest file that goes up as the original (the same limit as a clip).
const ORIGINAL_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_ORIGINAL_BYTES = 100 * 1024 * 1024;

function toJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("canvas"))), "image/jpeg", quality));
}

// The paper plane in lucide's Send sits towards its top-right corner: its weight is about 1.4 of the icon's 24 units
// right of and above the middle. Moving it back by that much puts it in the middle of a round button.
export function sendIconNudge(size: number, rtl: boolean) {
  const d = (size * 1.4) / 24;
  return `${rtl ? d : -d}px ${d}px`;
}

export function PhotoEditor({
  file,
  keepOriginal = false,
  initialCaption = "",
  initialViewOnce = false,
  allowViewOnce = true,
  sendLabel,
  maxCaption = 1000,
  footer,
  onCancel,
  onSend,
  onError,
}: {
  file: File;
  // Sent as the file was taken when nothing was cropped or turned (the full quality setting).
  keepOriginal?: boolean;
  initialCaption?: string;
  initialViewOnce?: boolean;
  // Off where view once can't be sent (a broadcast list): the "1" button isn't shown.
  allowViewOnce?: boolean;
  // No longer used: only the edited photo is ever sent. Still accepted, so older callers keep working.
  allowOriginal?: boolean;
  // The send button's name, where it does something other than send a message ("Share photo").
  sendLabel?: string;
  maxCaption?: number;
  // A line under the caption (a status update's audience).
  footer?: ReactNode;
  onCancel: () => void;
  onSend: (photo: EditedPhoto) => void;
  onError: (problem: PhotoEditorError) => void;
}) {
  const mounted = useMounted();
  const { t, dir, locale } = useI18n();
  const [bmp, setBmp] = useState<ImageBitmap | null>(null);
  const [rotation, setRotation] = useState<Rotation>(0);
  const [frame, setFrame] = useState<Frame>(START);
  const [cropping, setCropping] = useState(false);
  const [caption, setCaption] = useState(initialCaption);
  const [viewOnce, setViewOnce] = useState(initialViewOnce);
  // Send original: the file goes up exactly as it is, edits set aside (README: Send original). Starts as the Settings choice.
  const [original, setOriginal] = useState(keepOriginal);
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cropBoxRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLInputElement>(null);
  const before = useRef<{ rotation: Rotation; frame: Frame } | null>(null);
  const drag = useRef<{ kind: DragKind; start: Frame; px: number; py: number } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ start: Frame; dist: number; mid: { x: number; y: number }; px: number; py: number } | null>(null);
  const { crop, view } = frame;

  // Load the picture once.
  useEffect(() => {
    let alive = true;
    let made: ImageBitmap | null = null;
    createImageBitmap(file)
      .then((b) => {
        if (!alive) return b.close();
        made = b;
        setBmp(b);
      })
      .catch(() => onError(failure("media.photoUnreadable")));
    return () => {
      alive = false;
      made?.close();
    };
  }, [file, onError]);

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

  const { rw, rh } = bmp ? rotatedSize(bmp, rotation) : { rw: 4, rh: 3 };
  // While cropping, the view is on screen (it has the picture's shape, so the box doesn't change as it zooms);
  // otherwise the cropped picture.
  const region = cropping ? view : crop;
  const pad = cropping ? 28 : 12;
  const box = stage.w && stage.h ? fit(region.w * rw, region.h * rh, stage.w - pad * 2, stage.h - pad * 2) : { width: 0, height: 0 };
  // The smallest crop frame, as a share of the view.
  const minShare = { w: MIN_CROP_PX / Math.max(1, box.width), h: MIN_CROP_PX / Math.max(1, box.height) };
  const zoom = 1 / view.w;

  // Repaint whenever the picture, the turn, the region or the space changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !bmp || !box.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    draw(canvas, bmp, rotation, region, box.width * dpr, box.height * dpr);
  }, [bmp, rotation, region, box.width, box.height]);

  const changed = rotation !== 0 || crop.x !== 0 || crop.y !== 0 || crop.w !== 1 || crop.h !== 1;

  const rotate = () => {
    setRotation((r) => ((r + 90) % 360) as Rotation);
    setFrame((f) => ({ crop: rotateRect(f.crop), view: rotateRect(f.view) }));
  };

  const startCrop = () => {
    before.current = { rotation, frame };
    setCropping(true);
    requestAnimationFrame(() => cropBoxRef.current?.focus());
  };
  const finishCrop = () => {
    before.current = null;
    setCropping(false);
    requestAnimationFrame(() => captionRef.current?.focus());
  };
  const cancelCrop = useCallback(() => {
    if (before.current) {
      setRotation(before.current.rotation);
      setFrame(before.current.frame);
    }
    before.current = null;
    setCropping(false);
  }, []);

  const reset = () => {
    setRotation(0);
    setFrame(START);
  };

  // Zoom from the buttons, the slider and the keys: about the middle of the crop.
  const zoomTo = useCallback(
    (next: number) => setFrame((f) => zoomAbout(f, next, f.crop.x + f.crop.w / 2, f.crop.y + f.crop.h / 2, minShare)),
    [minShare.w, minShare.h], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // The point of the picture under a spot on screen.
  const pictureAt = (f: Frame, clientX: number, clientY: number) => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r || !r.width) return { x: f.crop.x + f.crop.w / 2, y: f.crop.y + f.crop.h / 2 };
    return { x: f.view.x + ((clientX - r.left) / r.width) * f.view.w, y: f.view.y + ((clientY - r.top) / r.height) * f.view.h };
  };

  // Wheel and trackpad pinch zoom while cropping, about the pointer. Needs a listener that isn't passive.
  const frameRef = useRef(frame);
  useEffect(() => {
    frameRef.current = frame;
  }, [frame]);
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

  // Every finger on the stage is counted first, so a second one turns any drag into a pinch.
  const onStagePointerDownCapture = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!cropping) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      e.stopPropagation();
      e.preventDefault();
      stageRef.current?.setPointerCapture(e.pointerId);
      const [a, b] = [...pointers.current.values()];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const p = pictureAt(frame, mid.x, mid.y);
      drag.current = null;
      pinch.current = { start: frame, dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)), mid, px: p.x, py: p.y };
    }
  };

  // A finger or the mouse on the picture outside the frame moves the picture under it.
  const onStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!cropping || pointers.current.size > 1) return;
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
    if (!cropping || !box.width) return;
    if (pointers.current.has(e.pointerId)) pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pz = pinch.current;
    if (pz && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const zoomed = zoomAbout(pz.start, (1 / pz.start.view.w) * (dist / pz.dist), pz.px, pz.py, minShare);
      setFrame(panBy(zoomed, (-(mid.x - pz.mid.x) / box.width) * zoomed.view.w, (-(mid.y - pz.mid.y) / box.height) * zoomed.view.h));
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
    // A corner: the opposite corner stays put, and the frame stays on screen and at least the smallest size.
    const c0 = s.crop;
    const west = d.kind.includes("w");
    const north = d.kind.includes("n");
    const ax = west ? c0.x + c0.w : c0.x;
    const ay = north ? c0.y + c0.h : c0.y;
    const minW = minShare.w * v.w;
    const minH = minShare.h * v.h;
    const cx = clamp((west ? c0.x : c0.x + c0.w) + dx, west ? v.x : ax + minW, west ? ax - minW : v.x + v.w);
    const cy = clamp((north ? c0.y : c0.y + c0.h) + dy, north ? v.y : ay + minH, north ? ay - minH : v.y + v.h);
    setFrame({ crop: { x: Math.min(ax, cx), y: Math.min(ay, cy), w: Math.abs(cx - ax), h: Math.abs(cy - ay) }, view: v });
  };

  const onStagePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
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
      zoomTo(zoom + ZOOM_STEP);
      return;
    }
    if (e.key === "-" || e.key === "_") {
      e.preventDefault();
      zoomTo(zoom - ZOOM_STEP);
      return;
    }
    if (e.key === "0") {
      e.preventDefault();
      zoomTo(1);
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

  const send = async () => {
    if (!bmp) return;
    const text = viewOnce ? "" : caption.trim();
    const { rw: w, rh: h } = rotatedSize(bmp, rotation);
    if (original) {
      if (!ORIGINAL_TYPES.includes(file.type)) return onError(failure("media.originalType"));
      if (file.size > MAX_ORIGINAL_BYTES) return onError(failure("media.originalTooBig", { size: "100 MB" }));
      onSend({ blob: file, w: bmp.width, h: bmp.height, caption: text, viewOnce });
      return;
    }
    const cw = crop.w * w;
    const ch = crop.h * h;
    const scale = Math.min(1, MAX_SIDE / Math.max(cw, ch));
    const outW = Math.max(1, Math.round(cw * scale));
    const outH = Math.max(1, Math.round(ch * scale));
    const canvas = document.createElement("canvas");
    draw(canvas, bmp, rotation, crop, outW, outH);
    try {
      onSend({ blob: await toJpeg(canvas, 0.88), w: outW, h: outH, caption: text, viewOnce });
    } catch {
      onError(failure("media.photoUnreadable"));
    }
  };

  // On the stack of layers: Escape leaves the crop (undoing it), or closes the editor, and only when the editor
  // is the top layer. Tab stays inside it.
  const rootRef = useRef<HTMLDivElement>(null);
  useLayer(true, () => (cropping ? cancelCrop() : onCancel()), rootRef);

  if (!mounted) return null;

  const cropPx = {
    left: ((crop.x - view.x) / view.w) * box.width,
    top: ((crop.y - view.y) / view.h) * box.height,
    width: (crop.w / view.w) * box.width,
    height: (crop.h / view.h) * box.height,
  };
  const tool = "hit-area relative grid size-10 shrink-0 place-items-center rounded-full text-white transition-[background-color,transform,opacity] duration-150 hover:bg-white/12 active:scale-[0.92] focus-light disabled:opacity-35";
  const fill = ((zoom - 1) / (MAX_ZOOM - 1)) * 100;
  const rtl = dir === "rtl";

  return createPortal(
    <motion.div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={t("media.editor.label")}
      tabIndex={-1}
      className="focus-light fixed inset-0 z-[70] flex flex-col bg-[#0d0d0c] text-white outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fade}
    >
      <div className="flex items-center gap-1 px-2 pt-[max(10px,env(safe-area-inset-top))] pb-2">
        {cropping ? (
          <button type="button" onClick={cancelCrop} className="h-10 rounded-full px-4 text-[14.5px] font-medium text-white/85 transition-colors hover:bg-white/10 focus-light">
            {t("common.cancel")}
          </button>
        ) : (
          <button type="button" aria-label={t("media.editor.close")} title={t("media.editor.close")} onClick={onCancel} className={tool}>
            <X size={20} strokeWidth={1.8} />
          </button>
        )}
        <p className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold">{cropping ? t("media.editor.cropZoom") : ""}</p>
        <AnimatePresence initial={false}>
          {changed && (
            <motion.button key="reset" type="button" aria-label={t("media.editor.undo")} title={t("media.editor.undo")} onClick={reset} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={spring} className={tool}>
              <Undo2 size={20} strokeWidth={1.8} />
            </motion.button>
          )}
        </AnimatePresence>
        <button type="button" aria-label={t("media.editor.rotate")} title={t("media.editor.rotate")} onClick={rotate} disabled={!bmp} className={tool}>
          <RotateCw size={20} strokeWidth={1.8} />
        </button>
        {!cropping && (
          <button type="button" aria-label={t("media.editor.crop")} title={t("media.editor.cropZoom")} onClick={startCrop} disabled={!bmp} className={tool}>
            <Crop size={20} strokeWidth={1.8} />
          </button>
        )}
      </div>

      <div
        ref={stageRef}
        className={cn("relative min-h-0 flex-1 select-none", cropping && "cursor-grab active:cursor-grabbing")}
        style={{ touchAction: "none" }}
        onPointerDownCapture={onStagePointerDownCapture}
        onPointerDown={onStagePointerDown}
        onPointerMove={onStagePointerMove}
        onPointerUp={onStagePointerUp}
        onPointerCancel={onStagePointerUp}
      >
        {bmp && box.width > 0 && (
          <div ref={boxRef} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: box.width, height: box.height }}>
            <canvas ref={canvasRef} aria-hidden className={cn("block size-full", !cropping && "rounded-[4px]")} style={{ width: box.width, height: box.height }} />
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
            {/* The corners sit outside the clipped layer, so their handles show in full at the picture's edge. */}
            {cropping &&
              (["nw", "ne", "sw", "se"] as Corner[]).map((c) => (
                <span
                  key={c}
                  aria-hidden
                  data-corner={c}
                  data-drag={c}
                  onPointerDown={onFramePointerDown}
                  className={cn("absolute size-11 touch-none", c === "nw" || c === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize")}
                  style={{ left: (c.includes("w") ? cropPx.left : cropPx.left + cropPx.width) - 22, top: (c.includes("n") ? cropPx.top : cropPx.top + cropPx.height) - 22 }}
                >
                  <span
                    className={cn(
                      "absolute size-5 border-white",
                      c.includes("n") ? "top-[19px] border-t-[3px]" : "bottom-[19px] border-b-[3px]",
                      c.includes("w") ? "left-[19px] border-l-[3px]" : "right-[19px] border-r-[3px]",
                    )}
                  />
                </span>
              ))}
          </div>
        )}
      </div>

      <div className="px-4 pt-2 pb-[max(14px,env(safe-area-inset-bottom))] md:px-6">
        <div className="mx-auto w-full max-w-[640px]">
          {cropping ? (
            <div className="flex items-center gap-2">
              <button type="button" aria-label={t("media.photo.zoomOut")} title={t("media.photo.zoomOut")} onClick={() => zoomTo(zoom - ZOOM_STEP)} disabled={zoom <= 1.001} className={tool}>
                <ZoomOut size={20} strokeWidth={1.8} />
              </button>
              <input
                type="range"
                min={1}
                max={MAX_ZOOM}
                step={0.01}
                value={zoom}
                aria-label={t("media.photo.zoom")}
                aria-valuetext={new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(zoom)}
                onChange={(e) => zoomTo(Number(e.target.value))}
                className={cn(
                  "h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full [--focus-offset:4px] focus-light",
                  "[&::-webkit-slider-thumb]:size-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[linear-gradient(180deg,#ffffff,#ececec_55%,#bdbdbd)] [&::-webkit-slider-thumb]:shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_4px_10px_-3px_rgb(0_0_0/0.6)]",
                  "[&::-moz-range-thumb]:size-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[linear-gradient(180deg,#ffffff,#ececec_55%,#bdbdbd)]",
                )}
                style={{ background: `linear-gradient(${rtl ? "270deg" : "90deg"}, #ffffff ${fill}%, rgb(255 255 255 / 0.2) ${fill}%)` }}
              />
              <button type="button" aria-label={t("media.photo.zoomIn")} title={t("media.photo.zoomIn")} onClick={() => zoomTo(zoom + ZOOM_STEP)} disabled={zoom >= MAX_ZOOM - 0.001} className={tool}>
                <ZoomIn size={20} strokeWidth={1.8} />
              </button>
              <button type="button" onClick={finishCrop} className="metal-bright ms-2 inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-[0.96] focus-light">
                <Check size={17} strokeWidth={2.4} /> {t("common.done")}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <label className="flex h-12 min-w-0 flex-1 items-center gap-1 rounded-full bg-white/10 ps-4 pe-1.5 transition-colors focus-within:bg-white/[0.14]">
                  <input
                    ref={captionRef}
                    value={viewOnce ? "" : caption}
                    onChange={(e) => setCaption(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void send();
                      }
                    }}
                    disabled={viewOnce}
                    maxLength={maxCaption}
                    placeholder={viewOnce ? t("media.editor.noCaption") : t("media.editor.caption")}
                    aria-label={t("media.editor.captionLabel")}
                    dir="auto"
                    className="min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/50 disabled:cursor-not-allowed"
                  />
                  <button
                    type="button"
                    aria-label={t("media.sendOriginal")}
                    aria-pressed={original}
                    title={original ? t("media.sendOriginalOn") : t("media.sendOriginal")}
                    onClick={() => setOriginal((v) => !v)}
                    className={cn("hit-area relative grid size-9 shrink-0 place-items-center rounded-full transition-colors", original ? "metal-bright" : "text-white/75 hover:bg-white/10 hover:text-white")}
                  >
                    <Maximize2 size={19} strokeWidth={original ? 2.1 : 1.8} />
                  </button>
                  {allowViewOnce && (
                    <button
                      type="button"
                      aria-label={t("media.viewOnce.title")}
                      aria-pressed={viewOnce}
                      title={viewOnce ? t("media.editor.viewOnceOn") : t("media.viewOnce.title")}
                      onClick={() => setViewOnce((v) => !v)}
                      className={cn("hit-area relative grid size-9 shrink-0 place-items-center rounded-full transition-colors", viewOnce ? "metal-bright" : "text-white/75 hover:bg-white/10 hover:text-white")}
                    >
                      <ViewOnceIcon size={20} strokeWidth={viewOnce ? 2.1 : 1.8} />
                    </button>
                  )}
                </label>
                {/* The icon is nudged to the optical middle of the circle (see sendIconNudge). */}
                <button
                  type="button"
                  aria-label={sendLabel ?? t("media.editor.send")}
                  title={sendLabel ?? t("media.editor.send")}
                  onClick={() => void send()}
                  disabled={!bmp}
                  className="metal-bright grid size-12 shrink-0 place-items-center rounded-full leading-none transition-transform active:scale-[0.92] disabled:opacity-40 focus-light"
                >
                  <Send size={20} strokeWidth={2} className="block rtl:-scale-x-100" style={{ translate: sendIconNudge(20, rtl) }} />
                </button>
              </div>
              {footer && <div className="mt-2.5">{footer}</div>}
            </>
          )}
        </div>
      </div>
    </motion.div>,
    document.body,
  );
}
