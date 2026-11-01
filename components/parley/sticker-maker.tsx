"use client";

// Makes a sticker from a photo, as WhatsApp's sticker maker does. The frame shows the sticker exactly as it will be
// sent: drag the photo to place it, pinch, scroll or slide to zoom. "Rounded" keeps the photo on a rounded square;
// "Cut out" keeps only the person (MediaPipe's selfie segmenter, lib/video-effects/cutout.ts, run on this device) and
// frames them. A white outline with a soft shadow goes round either, so it reads on any chat. The result is a 512 by 512
// WebP (a PNG where the browser can't write WebP), kept under Your stickers (lib/sticker-store.ts) and sent.

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent as ReactWheelEvent } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { PickerSheet } from "./pickers";
import { Button, Segmented, Spinner, Switch } from "./ui";

export const STICKER_SIDE = 512;
// Room round the sticker for its outline's shadow, the outline's width, and the rounded square's corner.
const MARGIN = 22;
const OUTLINE = 14;
const CORNER = 0.22;
const MAX_SOURCE_SIDE = 1280;
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 5;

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

function withShadow(ctx: CanvasRenderingContext2D, draw: () => void) {
  ctx.save();
  ctx.shadowColor = "rgba(20, 16, 10, 0.24)";
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  draw();
  ctx.restore();
}

// Draws the sticker into `out` (STICKER_SIDE square).
function render(out: HTMLCanvasElement, src: Source, v: View, shape: Shape, outline: boolean) {
  const ctx = out.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, STICKER_SIDE, STICKER_SIDE);
  const photo = pad("a");
  if (shape === "cutout" && src.mask) {
    // The person alone.
    place(photo, src.image, v);
    photo.globalCompositeOperation = "destination-in";
    place(photo, src.mask, v);
    photo.globalCompositeOperation = "source-over";
    if (outline) {
      // The outline: the person's shape spread by OUTLINE in every direction, filled white.
      const ring = pad("b");
      for (const r of [OUTLINE, OUTLINE * 0.55]) {
        const n = r === OUTLINE ? 28 : 14;
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2;
          ring.drawImage(photo.canvas, Math.cos(a) * r, Math.sin(a) * r);
        }
      }
      ring.globalCompositeOperation = "source-in";
      ring.fillStyle = "#fff";
      ring.fillRect(0, 0, STICKER_SIDE, STICKER_SIDE);
      withShadow(ctx, () => ctx.drawImage(ring.canvas, 0, 0));
      ctx.drawImage(photo.canvas, 0, 0);
    } else {
      withShadow(ctx, () => ctx.drawImage(photo.canvas, 0, 0));
    }
    return;
  }
  // A rounded square of the photo, inside the outline when there is one.
  const radius = (STICKER_SIDE - MARGIN * 2) * CORNER;
  const inset = outline ? MARGIN + OUTLINE : MARGIN;
  roundedRect(photo, inset, outline ? radius - OUTLINE * 0.7 : radius);
  photo.clip();
  place(photo, src.image, v);
  if (outline) {
    withShadow(ctx, () => {
      roundedRect(ctx, MARGIN, radius);
      ctx.fillStyle = "#fff";
      ctx.fill();
    });
    ctx.drawImage(photo.canvas, 0, 0);
  } else {
    withShadow(ctx, () => ctx.drawImage(photo.canvas, 0, 0));
  }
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

export function StickerMaker({ file, onClose, onDone }: { file: File | null; onClose: () => void; onDone: (blob: Blob) => void }) {
  const { t } = useI18n();
  return (
    <PickerSheet open={!!file} onClose={onClose} title={t("thread.stickerMaker.title")}>
      {file && <MakerBody key={`${file.name}-${file.size}-${file.lastModified}`} file={file} onClose={onClose} onDone={onDone} />}
    </PickerSheet>
  );
}

function MakerBody({ file, onClose, onDone }: { file: File; onClose: () => void; onDone: (blob: Blob) => void }) {
  const { t } = useI18n();
  const [source, setSource] = useState<Source | null>(null);
  const [failed, setFailed] = useState(false);
  const [view, setView] = useState<View>({ zoom: 1, x: 0, y: 0 });
  const [shape, setShape] = useState<Shape>("rounded");
  const [outline, setOutline] = useState(true);
  const [cutting, setCutting] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const out = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ view: View; dist: number; cx: number; cy: number } | null>(null);

  useEffect(() => {
    let alive = true;
    void readPhoto(file).then((image) => {
      if (!alive) return;
      if (image) setSource({ image, mask: null });
      else setFailed(true);
    });
    return () => {
      alive = false;
    };
  }, [file]);

  // The frame is redrawn whenever anything changes, at most once a frame.
  useLayoutEffect(() => {
    const c = out.current;
    if (!c || !source) return;
    const id = requestAnimationFrame(() => render(c, source, view, shape, outline));
    return () => cancelAnimationFrame(id);
  }, [source, view, shape, outline]);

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

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!source || cutting) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    gesture.current = { view, dist, cx, cy };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const g = gesture.current;
    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    const k = ratio();
    let zoom = g.view.zoom;
    if (pts.length > 1 && g.dist > 0) zoom = g.view.zoom * (Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) / g.dist);
    update({ zoom, x: g.view.x + (cx - g.cx) * k, y: g.view.y + (cy - g.cy) * k });
  };
  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    const pts = [...pointers.current.values()];
    // The finger still down carries on from here.
    if (pts.length) gesture.current = { view, dist: 0, cx: pts[0].x, cy: pts[0].y };
    else gesture.current = null;
  };
  const onWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (!source) return;
    update({ ...view, zoom: view.zoom * Math.exp(-e.deltaY / 400) });
  };

  const send = async () => {
    const c = out.current;
    if (!c || !source || busy) return;
    setBusy(true);
    render(c, source, view, shape, outline);
    const blob = await exportSticker(c);
    setBusy(false);
    if (blob) onDone(blob);
    else setNote(t("errors.media.photoUnreadableTry"));
  };

  if (failed) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <p className="max-w-[32ch] text-[14px] leading-relaxed text-muted-foreground">{t("errors.media.photoUnreadableTry")}</p>
        <Button variant="glass" onClick={onClose}>{t("common.close")}</Button>
      </div>
    );
  }

  const minZoom = shape === "rounded" ? 1 : MIN_ZOOM;
  return (
    <div className="flex flex-col gap-3.5" data-sticker-maker>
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
          source && !cutting ? "cursor-grab active:cursor-grabbing" : "cursor-default",
        )}
        style={{
          background:
            "repeating-conic-gradient(color-mix(in oklab, var(--foreground) 5%, var(--background)) 0% 25%, var(--background) 0% 50%) 0 0 / 22px 22px",
        }}
      >
        {/* Sending, the new sticker flies from here to its place in the chat (lib/send-flight.ts). */}
        <canvas ref={out} data-flight-source="" width={STICKER_SIDE} height={STICKER_SIDE} className={cn("absolute inset-0 size-full transition-opacity duration-200", (!source || cutting) && "opacity-40")} />
        {(!source || cutting) && (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2.5" aria-live="polite">
            <span className="glass-strong grid size-12 place-items-center rounded-full shadow-[0_8px_20px_-10px_rgb(0_0_0/0.4)]">
              <Spinner size={20} />
            </span>
            {cutting && <span className="glass-strong rounded-full px-3 py-1.5 text-[12.5px] font-medium">{t("thread.stickerMaker.cutting")}</span>}
          </span>
        )}
      </div>

      <p className="text-center text-[12.5px] leading-snug text-muted-foreground">{note ?? t("thread.stickerMaker.hint")}</p>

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

      <div className="glass flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <span className="text-[15px]">{t("thread.stickerMaker.outline")}</span>
        <Switch checked={outline} onChange={setOutline} label={t("thread.stickerMaker.outline")} />
      </div>

      <Button className="mt-1 w-full" disabled={!source || cutting || busy} onClick={() => void send()} data-sticker-send>
        <Send size={16} className="rtl:-scale-x-100" /> {t("thread.stickerMaker.send")}
      </Button>
    </div>
  );
}
