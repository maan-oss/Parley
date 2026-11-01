"use client";

// A PDF from a chat, opened in Parley rather than handed to the browser: the pages as white sheets down a cream page, the
// way Quick Look shows them. It rises from the file's card, reads the file through the app's media path (so it is opened
// on this device and never leaves it), and draws each page only as it comes near the screen, sharp at the phone's pixel
// density. Pinch or double-tap to zoom, with the point under the fingers held still; a page count shows while scrolling.
// pdf.js and its worker load the first time a PDF is opened, so nothing about it is in the app's first load.

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Download, Loader2, Minus, Plus, Share, X } from "lucide-react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useMounted } from "./ui";

type Size = { w: number; h: number };

// pdf.js, loaded once, with its worker started from the same build.
let lib: Promise<typeof import("pdfjs-dist")> | null = null;
// The legacy build: the modern one leans on JavaScript that phones' web views don't have yet (Map.getOrInsertComputed).
function pdfjs() {
  lib ??= (import("pdfjs-dist/legacy/build/pdf.mjs") as Promise<typeof import("pdfjs-dist")>).then((m) => {
    // Served by app/pdf-worker.mjs/route.ts; the version in the address keeps the cached copy right.
    m.GlobalWorkerOptions.workerSrc = `/pdf-worker.mjs?v=${m.version}`;
    return m;
  });
  return lib;
}

const GAP = 12;
const PAD = 12;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const SHEET = { type: "spring", stiffness: 380, damping: 36, mass: 0.9 } as const;

export function PdfViewer({ open, src, name, onClose }: { open: boolean; src: string; name: string; onClose: () => void }) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(<AnimatePresence>{open && <Viewer key={src} src={src} name={name} onClose={onClose} />}</AnimatePresence>, document.body);
}

function Viewer({ src, name, onClose }: { src: string; name: string; onClose: () => void }) {
  const { t, dir } = useI18n();
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [failed, setFailed] = useState(false);
  const [file, setFile] = useState<Blob | null>(null);
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1);
  const [counting, setCounting] = useState(false);

  // The file, opened by the service worker on this device, then pdf.js. Each page's shape is read up front (cheap), so
  // the column has its full height before anything is drawn and the scroll never jumps.
  useEffect(() => {
    let live = true;
    let task: { destroy: () => Promise<void> } | null = null;
    void (async () => {
      try {
        const res = await fetch(src, { credentials: "same-origin" });
        if (!res.ok) throw new Error(String(res.status));
        const blob = await res.blob();
        if (!live) return;
        setFile(blob);
        const m = await pdfjs();
        const loading = m.getDocument({ data: new Uint8Array(await blob.arrayBuffer()), enableXfa: false });
        task = loading;
        const loaded = await loading.promise;
        const shapes: Size[] = [];
        for (let i = 1; i <= loaded.numPages; i++) {
          const v = (await loaded.getPage(i)).getViewport({ scale: 1 });
          shapes.push({ w: v.width, h: v.height });
        }
        if (!live) return;
        setSizes(shapes);
        setDoc(loaded);
      } catch {
        if (live) setFailed(true);
      }
    })();
    return () => {
      live = false;
      void task?.destroy();
    };
  }, [src]);

  // The column's width: the screen's, less the margins, up to a comfortable reading width on a computer.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => setWidth(Math.min(el.clientWidth - PAD * 2, 860));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const zoomRef = useRef(zoom);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  // Zooms about a point on screen (the fingers' middle, the tap, or the middle of the view), keeping that point still.
  const pending = useRef<{ x: number; y: number; ratio: number } | null>(null);
  const pendingAt = useRef({ px: 0, py: 0 });
  const zoomTo = useCallback((next: number, at?: { x: number; y: number }) => {
    const el = scrollRef.current;
    if (!el) return;
    const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    const r = el.getBoundingClientRect();
    const px = (at?.x ?? r.left + r.width / 2) - r.left;
    const py = (at?.y ?? r.top + r.height / 2) - r.top;
    pending.current = { x: el.scrollLeft + px, y: el.scrollTop + py, ratio: z / zoomRef.current };
    pendingAt.current = { px, py };
    setZoom(z);
  }, []);
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const p = pending.current;
    if (!el || !p) return;
    pending.current = null;
    el.scrollLeft = p.x * p.ratio - pendingAt.current.px;
    el.scrollTop = p.y * p.ratio - pendingAt.current.py;
  }, [zoom]);

  // Escape closes; + and − zoom on a computer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if ((e.key === "+" || e.key === "=") && !e.metaKey && !e.ctrlKey) zoomTo(zoomRef.current * 1.25);
      if (e.key === "-" && !e.metaKey && !e.ctrlKey) zoomTo(zoomRef.current / 1.25);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, zoomTo]);

  // Pinch: two fingers scale the column live (a transform, so nothing redraws mid-gesture); on release the zoom is set
  // and the pages are drawn again at the new size. A double tap goes to 2.5x at the tap, or back to fit.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d0: number; mid: { x: number; y: number }; scale: number } | null>(null);
  const lastTap = useRef<{ x: number; y: number; at: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "touch") return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d0: Math.hypot(a.x - b.x, a.y - b.y), mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, scale: 1 };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = pinch.current;
    const content = contentRef.current;
    const el = scrollRef.current;
    if (!p || pointers.current.size < 2 || !content || !el) return;
    const [a, b] = [...pointers.current.values()];
    const z = zoomRef.current;
    p.scale = Math.min(MAX_ZOOM / z, Math.max(MIN_ZOOM / z, Math.hypot(a.x - b.x, a.y - b.y) / p.d0));
    const r = el.getBoundingClientRect();
    content.style.transformOrigin = `${el.scrollLeft + p.mid.x - r.left}px ${el.scrollTop + p.mid.y - r.top}px`;
    content.style.transform = `scale(${p.scale})`;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    const p = pinch.current;
    if (p && pointers.current.size < 2) {
      pinch.current = null;
      const content = contentRef.current;
      if (content) content.style.transform = "";
      if (Math.abs(p.scale - 1) > 0.02) zoomTo(zoomRef.current * p.scale, p.mid);
      lastTap.current = null;
      return;
    }
    if (pointers.current.size === 0 && e.pointerType === "touch") {
      const now = performance.now();
      const prev = lastTap.current;
      if (prev && now - prev.at < 300 && Math.hypot(prev.x - e.clientX, prev.y - e.clientY) < 30) {
        zoomTo(zoomRef.current > 1.05 ? 1 : 2.5, { x: e.clientX, y: e.clientY });
        lastTap.current = null;
      } else {
        lastTap.current = { x: e.clientX, y: e.clientY, at: now };
      }
    }
  };

  // The page count shows while scrolling and fades a moment after it stops.
  const countTimer = useRef(0);
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el || !sizes.length) return;
    const middle = el.scrollTop + el.clientHeight / 2;
    let y = PAD;
    let n = 1;
    for (let i = 0; i < sizes.length; i++) {
      const h = pageHeight(sizes[i], width * zoom);
      if (middle < y + h + GAP / 2) {
        n = i + 1;
        break;
      }
      y += h + GAP;
      n = i + 1;
    }
    setPage(n);
    setCounting(true);
    window.clearTimeout(countTimer.current);
    countTimer.current = window.setTimeout(() => setCounting(false), 1200);
  };

  const share = async () => {
    if (!file) return;
    const f = new File([file], name, { type: "application/pdf" });
    try {
      if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: name });
      else await navigator.share({ title: name });
    } catch {
      /* closed */
    }
  };
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const columnWidth = width * zoom;
  const total = sizes.length;

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={t("thread.pdf.label", { name })}
      className="fixed inset-0 z-[80] flex flex-col bg-background"
      initial={{ opacity: 0, y: 36, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 28, scale: 0.98, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }}
      transition={SHEET}
      style={{ transformOrigin: "50% 85%" }}
    >
      <header className="glass-strong relative z-10 grid grid-cols-[auto_1fr_auto] items-center gap-2 border-x-0! border-t-0! px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2">
        <button type="button" onClick={onClose} aria-label={t("common.close")} className="hit-area relative grid size-10 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-150 hover:bg-foreground/[0.07] active:scale-90">
          <X size={21} strokeWidth={1.8} />
        </button>
        <div className="min-w-0 text-center">
          <p dir="auto" className="truncate text-[15px] leading-tight font-semibold">{name}</p>
          <p className="h-4 text-[12px] leading-4 text-muted-foreground tabular-nums">{total ? t("thread.pdf.pageOf", { n: page, count: total }) : ""}</p>
        </div>
        <div className="flex items-center gap-1">
          {canShare && (
            <button type="button" onClick={() => void share()} disabled={!file} aria-label={t("thread.pdf.share")} className="hit-area relative grid size-10 place-items-center rounded-full text-foreground transition-[background-color,transform,opacity] duration-150 hover:bg-foreground/[0.07] active:scale-90 disabled:opacity-40">
              <Share size={19} strokeWidth={1.8} />
            </button>
          )}
          <a href={src} download={name} aria-label={t("thread.doc.download")} className="hit-area relative grid size-10 place-items-center rounded-full text-foreground transition-[background-color,transform] duration-150 hover:bg-foreground/[0.07] active:scale-90">
            <Download size={19} strokeWidth={1.8} />
          </a>
        </div>
      </header>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        dir="ltr"
        className="relative min-h-0 flex-1 touch-pan-x touch-pan-y overflow-auto overscroll-contain"
      >
        <div ref={contentRef} style={{ width: Math.max(columnWidth + PAD * 2, 0), margin: zoom === 1 ? "0 auto" : undefined, padding: PAD } as CSSProperties} className="will-change-transform">
          {failed ? (
            <div className="grid min-h-[60vh] place-items-center text-center">
              <div className="flex flex-col items-center gap-3">
                <p dir={dir} className="text-[15px] text-muted-foreground">{t("thread.pdf.cantOpen")}</p>
                <a href={src} download={name} className="metal inline-flex h-10 items-center gap-2 rounded-full px-5 text-[14px] font-semibold">
                  <Download size={16} /> {t("thread.doc.download")}
                </a>
              </div>
            </div>
          ) : !doc || !width ? (
            <div className="mx-auto flex flex-col items-center gap-3 pt-2">
              <div className="grid aspect-[1/1.414] w-full place-items-center rounded-[6px] bg-white shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45)]" style={{ maxWidth: width || undefined }}>
                <Loader2 className="size-6 animate-spin text-muted-foreground" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center" style={{ gap: GAP }}>
              {sizes.map((s, i) => (
                <PdfPage key={i} doc={doc} index={i + 1} size={s} width={columnWidth} scroller={scrollRef} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Zoom on a computer, where there are no fingers to pinch with. */}
      <div className="pointer-events-none absolute end-4 bottom-[calc(env(safe-area-inset-bottom)+16px)] hidden flex-col gap-2 md:flex">
        <button type="button" onClick={() => zoomTo(zoom * 1.25)} aria-label={t("thread.pdf.zoomIn")} disabled={zoom >= MAX_ZOOM} className="glass-strong pointer-events-auto grid size-10 place-items-center rounded-full transition-[transform,opacity] active:scale-90 disabled:opacity-40">
          <Plus size={18} />
        </button>
        <button type="button" onClick={() => zoomTo(zoom / 1.25)} aria-label={t("thread.pdf.zoomOut")} disabled={zoom <= MIN_ZOOM} className="glass-strong pointer-events-auto grid size-10 place-items-center rounded-full transition-[transform,opacity] active:scale-90 disabled:opacity-40">
          <Minus size={18} />
        </button>
      </div>

      <AnimatePresence>
        {counting && total > 1 && (
          <motion.div
            key="count"
            aria-hidden
            className="glass-strong pointer-events-none absolute start-1/2 bottom-[calc(env(safe-area-inset-bottom)+18px)] -translate-x-1/2 rounded-full px-3.5 py-1.5 text-[13px] font-semibold tabular-nums rtl:translate-x-1/2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {page} / {total}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function pageHeight(s: Size, width: number) {
  return (s.h / s.w) * width;
}

// One page: a white sheet the shape of the page, drawn when it comes within a screen or so of view, at the screen's own
// pixel density times the zoom, and let go of again when it is far away, so a long document doesn't hold every page.
function PdfPage({ doc, index, size, width, scroller }: { doc: PDFDocumentProxy; index: number; size: Size; width: number; scroller: React.RefObject<HTMLDivElement | null> }) {
  const holder = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [drawn, setDrawn] = useState(0);
  const height = pageHeight(size, width);

  useEffect(() => {
    const el = holder.current;
    const root = scroller.current;
    if (!el || !root) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { root, rootMargin: "120% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [scroller]);

  // Drawn at the width it is shown at, a little after the zoom settles, so a pinch doesn't redraw on every step.
  const target = useMemo(() => Math.round(width), [width]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!near || !canvas) {
      if (canvas && !near) {
        canvas.width = 0;
        canvas.height = 0;
        setDrawn(0);
      }
      return;
    }
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null;
    let live = true;
    const draw = async () => {
      try {
        const p = await doc.getPage(index);
        if (!live) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 3);
        const viewport = p.getViewport({ scale: (target / size.w) * dpr });
        const off = document.createElement("canvas");
        off.width = Math.floor(viewport.width);
        off.height = Math.floor(viewport.height);
        task = p.render({ canvas: off, viewport });
        await task.promise;
        if (!live) return;
        canvas.width = off.width;
        canvas.height = off.height;
        canvas.getContext("2d")?.drawImage(off, 0, 0);
        setDrawn(target);
      } catch (err) {
        // Cancelled (a newer draw took over) or unreadable: the sheet stays blank.
        if ((err as { name?: string })?.name !== "RenderingCancelledException") console.warn("[pdf] page", index, err);
      }
    };
    const timer = window.setTimeout(() => void draw(), drawn ? 140 : 0);
    return () => {
      live = false;
      window.clearTimeout(timer);
      task?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, target, doc, index]);

  return (
    <div ref={holder} className="relative shrink-0 overflow-hidden rounded-[6px] bg-white shadow-[0_10px_30px_-18px_rgb(0_0_0/0.45),0_0_0_0.5px_rgb(0_0_0/0.06)]" style={{ width, height }}>
      <canvas ref={canvasRef} aria-hidden className={cn("block size-full transition-opacity duration-200", drawn ? "opacity-100" : "opacity-0")} />
    </div>
  );
}
