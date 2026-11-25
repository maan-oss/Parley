"use client";

// Scan document, from the attach menu: the camera looks for the page as you hold the phone over it and outlines it live; the
// shutter cuts the page out, squares it up and drops it into the stack at the bottom, page after page, as the scanner in the
// Notes app does. No page found, the corners are placed by hand. Review shows the pages cleaned up as a scan (Document, Colour
// or Greyscale), and Send makes one PDF of them, sent as a document. Before it does, the words on the pages are read on the
// phone (lib/ocr.ts) and laid invisibly over them, so the PDF can be searched and its text copied; the person can skip that,
// and a phone that can't read them sends the PDF without. All the picture work is in the browser (lib/scan.ts).

import { blockedBy, ensureDevice } from "./permission-store";
import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Check, ChevronLeft, Images, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { Send } from "./glyphs";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import { cleanUp, findPage, insetQuad, pagesToPdf, straighten, type Point, type Quad, type ScanFilter, type ScanLine } from "@/lib/scan";
import { useI18n } from "./i18n";
import { fade, progressSpring, spring, useLayer, useReduceMotion } from "./ui";

type Page = { id: string; frame: HTMLCanvasElement; quad: Quad; flat: HTMLCanvasElement; thumb: string };
type Stage = { kind: "camera" } | { kind: "adjust"; frame: HTMLCanvasElement; quad: Quad; replace: string | null } | { kind: "review"; at: number };

const MAX_FRAME = 2400;
const MAX_PAGES = 24;
const FILTERS: ScanFilter[] = ["document", "color", "gray"];

// A frame of the camera (or a picked photo) as a canvas, at most MAX_FRAME pixels on its long side.
function frameOf(source: CanvasImageSource, w: number, h: number): HTMLCanvasElement {
  const k = Math.min(1, MAX_FRAME / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  c.getContext("2d", { willReadFrequently: true })!.drawImage(source, 0, 0, c.width, c.height);
  return c;
}

function thumbOf(c: HTMLCanvasElement): string {
  const t = document.createElement("canvas");
  const k = 160 / Math.max(c.width, c.height);
  t.width = Math.round(c.width * k);
  t.height = Math.round(c.height * k);
  t.getContext("2d")!.drawImage(c, 0, 0, t.width, t.height);
  return t.toDataURL("image/jpeg", 0.8);
}

const scale = (q: Quad, k: number): Quad => q.map((p) => ({ x: p.x * k, y: p.y * k })) as Quad;

// Why the reading of the words stopped early: skipped (the PDF goes without them), or backed out of (nothing is sent).
const SKIP = "skip";
const CANCEL = "cancel";

export function DocScanner({ onClose, onSend }: { onClose: () => void; onSend: (file: File) => void }) {
  const { t, format, lang } = useI18n();
  const reduce = useReduceMotion();
  const root = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<Stage>({ kind: "camera" });
  const [pages, setPages] = useState<Page[]>([]);
  const [filter, setFilter] = useState<ScanFilter>("document");
  const [busy, setBusy] = useState(false);
  const [noCamera, setNoCamera] = useState(false);
  const [flash, setFlash] = useState(0);
  // A page just taken, flying from where it was on screen down into the stack.
  const [flying, setFlying] = useState<{ id: string; src: string; from: DOMRect } | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const stackRef = useRef<HTMLButtonElement>(null);
  const live = useRef<Quad | null>(null);
  // The page's outline as last seen, with the sizes needed to draw it over the video.
  const [outline, setOutline] = useState<{ quad: Quad | null; vw: number; vh: number; cw: number; ch: number } | null>(null);
  const filePick = useRef<HTMLInputElement>(null);
  // While Send reads the words on the pages: how far along it is (0 to 1), and the switch that stops it.
  const [reading, setReading] = useState<number | null>(null);
  const stopReading = useRef<AbortController | null>(null);

  const back = useCallback(() => {
    // Backing out while the words are read stops the sending: the pages stay, to send again or change.
    if (stopReading.current) return stopReading.current.abort(CANCEL);
    if (stage.kind === "adjust" || (stage.kind === "review" && pages.length < MAX_PAGES)) return setStage({ kind: "camera" });
    onClose();
  }, [stage.kind, pages.length, onClose]);
  useLayer(true, back, root);
  // Closed some other way while reading: the reading stops with it.
  useEffect(() => () => stopReading.current?.abort(CANCEL), []);

  // The camera, while the camera stage is up: the page is looked for a few times a second and outlined, eased from one
  // place to the next so the outline glides rather than jumps.
  const cameraOn = stage.kind === "camera";
  useEffect(() => {
    if (!cameraOn) return;
    let stream: MediaStream | null = null;
    let timer = 0;
    let stopped = false;
    const scratch = document.createElement("canvas");
    void (async () => {
      // The first time, what the camera is for, before the browser asks (permission-store.ts).
      if (!(await ensureDevice("camera"))) {
        if (!stopped) setNoCamera(true);
        return;
      }
      if (stopped) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1440 } }, audio: false });
      } catch (err) {
        blockedBy(err, "camera");
        if (!stopped) setNoCamera(true);
        return;
      }
      if (stopped) return stream.getTracks().forEach((tr) => tr.stop());
      const el = video.current;
      if (!el) return;
      el.srcObject = stream;
      await el.play().catch(() => {});
      const look = () => {
        if (stopped) return;
        if (el.videoWidth) {
          const found = findPage(el, el.videoWidth, el.videoHeight, scratch);
          const prev = live.current;
          const next = found && prev ? (found.map((p, i) => ({ x: prev[i].x + (p.x - prev[i].x) * 0.55, y: prev[i].y + (p.y - prev[i].y) * 0.55 })) as Quad) : found;
          live.current = next;
          setOutline({ quad: next, vw: el.videoWidth, vh: el.videoHeight, cw: el.clientWidth, ch: el.clientHeight });
        }
        timer = window.setTimeout(look, 110);
      };
      look();
    })();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((tr) => tr.stop());
      live.current = null;
    };
  }, [cameraOn]);

  // A page kept: squared up and added to the stack (or put in place of the one being adjusted).
  const keep = useCallback((frame: HTMLCanvasElement, quad: Quad, replace: string | null, from?: DOMRect) => {
    const flat = straighten(frame, quad);
    const page: Page = { id: replace ?? crypto.randomUUID(), frame, quad, flat, thumb: thumbOf(flat) };
    setPages((list) => (replace ? list.map((p) => (p.id === replace ? page : p)) : [...list, page]));
    if (from && !reduce) setFlying({ id: page.id, src: page.thumb, from });
    return page;
  }, [reduce]);

  const shoot = () => {
    const el = video.current;
    if (!el || !el.videoWidth || pages.length >= MAX_PAGES) return;
    haptic("light");
    setFlash((n) => n + 1);
    const frame = frameOf(el, el.videoWidth, el.videoHeight);
    const k = frame.width / el.videoWidth;
    const found = live.current;
    if (!found) {
      setStage({ kind: "adjust", frame, quad: insetQuad(frame.width, frame.height), replace: null });
      return;
    }
    // Where the page was on screen, for its flight down into the stack.
    const r = el.getBoundingClientRect();
    const s = Math.max(r.width / el.videoWidth, r.height / el.videoHeight);
    const ox = r.left + (r.width - el.videoWidth * s) / 2;
    const oy = r.top + (r.height - el.videoHeight * s) / 2;
    const xs = found.map((p) => ox + p.x * s);
    const ys = found.map((p) => oy + p.y * s);
    const from = new DOMRect(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
    keep(frame, scale(found, k), null, from);
  };

  const pickPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    let first: { frame: HTMLCanvasElement; quad: Quad } | null = null;
    for (const f of [...files].slice(0, MAX_PAGES - pages.length)) {
      const bmp = await createImageBitmap(f).catch(() => null);
      if (!bmp) continue;
      const frame = frameOf(bmp, bmp.width, bmp.height);
      bmp.close();
      const quad = findPage(frame, frame.width, frame.height) ?? insetQuad(frame.width, frame.height);
      if (!first) first = { frame, quad };
      else keep(frame, quad, null);
    }
    if (first) setStage({ kind: "adjust", frame: first.frame, quad: first.quad, replace: null });
  };

  // The pages cleaned up with the look picked, their words read (in the person's language and English), and all of it made
  // into one PDF. Reading is loaded only now, the first time it's needed; if it can't run, is skipped, or the phone is too
  // slow, the PDF is made with the words read so far, or none.
  const send = async () => {
    if (!pages.length || busy) return;
    setBusy(true);
    const stop = new AbortController();
    stopReading.current = stop;
    setReading(0);
    try {
      // A frame first, so the reading shows before the pages are worked on.
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const clean = pages.map((p) => cleanUp(p.flat, filter));
      const text: (ScanLine[] | null)[] = await import("@/lib/ocr")
        .then((m) => m.readPages(clean, { lang, signal: stop.signal, onProgress: setReading }))
        .catch(() => []);
      if (stop.signal.reason === CANCEL) return;
      // Read (or skipped): the ring stays full while the PDF is made, a moment more.
      stopReading.current = null;
      setReading(1);
      const blob = await pagesToPdf(clean, text);
      const when = format.date(Date.now());
      onSend(new File([blob], `${t("media.scan.fileName", { date: when })}.pdf`.replace(/[\\/:*?"<>|]/g, "-"), { type: "application/pdf" }));
    } finally {
      if (stopReading.current === stop) stopReading.current = null;
      setReading(null);
      setBusy(false);
    }
  };

  const tool = "hit-area relative grid size-10 shrink-0 place-items-center rounded-full text-white transition-[background-color,transform,opacity] duration-150 hover:bg-white/12 active:scale-[0.92] focus-light disabled:opacity-35";
  const done = "metal-bright inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-[0.96] focus-light disabled:opacity-40";

  return createPortal(
    <motion.div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t("media.scan.title")}
      tabIndex={-1}
      data-doc-scanner
      className="focus-light fixed inset-0 z-[70] flex flex-col bg-[#0d0d0c] text-white outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={fade}
    >
      <input ref={filePick} type="file" accept="image/*" multiple hidden onChange={(e) => void pickPhotos(e.target.files).finally(() => (e.target.value = ""))} />
      {stage.kind === "camera" && (
        <>
          <div className="mx-auto flex min-h-[60px] w-full max-w-[640px] items-center gap-1 px-2 pt-[max(10px,env(safe-area-inset-top))] pb-2">
            <button type="button" aria-label={t("common.close")} onClick={onClose} className={tool}>
              <X size={20} strokeWidth={1.8} />
            </button>
            <p className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold">{t("media.scan.title")}</p>
            <button type="button" aria-label={t("media.scan.fromPhotos")} title={t("media.scan.fromPhotos")} onClick={() => filePick.current?.click()} className={tool}>
              <Images size={20} strokeWidth={1.8} />
            </button>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden">
            {noCamera ? (
              <div className="grid size-full place-items-center px-8 text-center">
                <div className="flex max-w-[300px] flex-col items-center gap-3">
                  <p className="text-[16px] font-semibold">{t("media.scan.noCamera")}</p>
                  <p className="text-[13.5px] leading-[1.45] text-white/65">{t("media.scan.noCameraBody")}</p>
                  <button type="button" onClick={() => filePick.current?.click()} className={cn(done, "mt-2")}>
                    <Images size={16} strokeWidth={1.9} /> {t("media.scan.fromPhotos")}
                  </button>
                </div>
              </div>
            ) : (
              <>
                <video ref={video} playsInline muted aria-label={t("calls.device.cameraView")} className="absolute inset-0 size-full object-cover" data-scan-video />
                {outline && <Outline {...outline} />}
                <p role="status" className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-max max-w-[86%] rounded-full bg-black/45 px-3.5 py-1.5 text-center text-[13px] text-white/90 backdrop-blur-md">
                  {outline?.quad ? t("media.scan.found") : t("media.scan.looking")}
                </p>
                <AnimatePresence>
                  {flash > 0 && (
                    <motion.span key={flash} aria-hidden className="pointer-events-none absolute inset-0 bg-white" initial={{ opacity: 0.55 }} animate={{ opacity: 0 }} transition={{ duration: 0.32, ease: "easeOut" }} />
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
          <div className="mx-auto grid w-full max-w-[640px] grid-cols-3 items-center px-5 pt-4 pb-[max(18px,env(safe-area-inset-bottom))]">
            <div className="justify-self-start">
              {pages.length > 0 && (
                <motion.button
                  ref={stackRef}
                  type="button"
                  data-scan-stack
                  aria-label={t("media.scan.review", { count: pages.length })}
                  onClick={() => setStage({ kind: "review", at: pages.length - 1 })}
                  initial={{ transform: "scale(0.6)", opacity: 0 }}
                  animate={{ transform: "scale(1)", opacity: 1 }}
                  transition={spring}
                  className="relative size-14 rounded-[10px] focus-light"
                >
                  {pages.slice(-3).map((p, i, arr) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={p.id} src={p.thumb} alt="" className="absolute inset-0 size-full rounded-[10px] bg-white object-cover shadow-[0_6px_16px_-6px_rgb(0_0_0/0.6)] ring-1 ring-white/20" style={{ transform: `rotate(${(arr.length - 1 - i) * -5}deg)`, opacity: flying?.id === p.id ? 0 : 1 }} />
                  ))}
                  <span className="metal-bright absolute -top-2 -end-2 grid h-[22px] min-w-[22px] place-items-center rounded-full px-1.5 text-[12px] font-semibold tabular-nums">{format.number(pages.length)}</span>
                </motion.button>
              )}
            </div>
            <button
              type="button"
              aria-label={t("media.scan.shutter")}
              data-scan-shutter
              disabled={noCamera || pages.length >= MAX_PAGES}
              onClick={shoot}
              className="grid size-[74px] place-items-center justify-self-center rounded-full ring-[3.5px] ring-white/90 transition-transform duration-150 active:scale-[0.92] disabled:opacity-35 focus-light"
            >
              <span className="size-[60px] rounded-full bg-white" />
            </button>
            <div className="justify-self-end">
              {pages.length > 0 && (
                <button type="button" onClick={() => setStage({ kind: "review", at: pages.length - 1 })} className={done}>
                  {t("media.scan.next")}
                </button>
              )}
            </div>
          </div>
          {flying && (
            <Flight
              key={flying.id}
              src={flying.src}
              from={flying.from}
              to={() => stackRef.current?.getBoundingClientRect() ?? null}
              onDone={() => setFlying(null)}
            />
          )}
        </>
      )}
      {stage.kind === "adjust" && (
        <Adjust
          frame={stage.frame}
          initial={stage.quad}
          onRetake={() => setStage(stage.replace ? { kind: "review", at: Math.max(0, pages.findIndex((p) => p.id === stage.replace)) } : { kind: "camera" })}
          onKeep={(quad) => {
            const page = keep(stage.frame, quad, stage.replace);
            setStage(stage.replace ? { kind: "review", at: Math.max(0, pages.findIndex((p) => p.id === page.id)) } : { kind: "camera" });
          }}
          retakeLabel={stage.replace ? t("common.cancel") : t("media.scan.retake")}
        />
      )}
      {stage.kind === "review" && (
        <Review
          pages={pages}
          at={Math.min(stage.at, pages.length - 1)}
          filter={filter}
          busy={busy}
          reading={reading}
          onSkip={() => stopReading.current?.abort(SKIP)}
          onFilter={setFilter}
          onAt={(at) => setStage({ kind: "review", at })}
          onAdd={() => setStage({ kind: "camera" })}
          onAdjust={(p) => setStage({ kind: "adjust", frame: p.frame, quad: p.quad, replace: p.id })}
          onDelete={(id) => {
            const left = pages.filter((p) => p.id !== id);
            setPages(left);
            if (!left.length) setStage({ kind: "camera" });
            else setStage({ kind: "review", at: Math.min(stage.at, left.length - 1) });
          }}
          onBack={() => setStage({ kind: "camera" })}
          onSend={() => void send()}
        />
      )}
    </motion.div>,
    document.body,
  );
}

// The page's outline over the camera, in the video's own pixels mapped onto the screen as object-cover draws it.
function Outline({ quad, vw, vh, cw, ch }: { quad: Quad | null; vw: number; vh: number; cw: number; ch: number }) {
  const s = Math.max(cw / vw, ch / vh);
  const ox = (cw - vw * s) / 2;
  const oy = (ch - vh * s) / 2;
  const pts = quad?.map((p) => `${ox + p.x * s},${oy + p.y * s}`).join(" ");
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
      <AnimatePresence>
        {pts && (
          <motion.polygon
            key="page"
            points={pts}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            fill="rgb(255 255 255 / 0.16)"
            stroke="rgb(255 255 255 / 0.95)"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        )}
      </AnimatePresence>
    </svg>
  );
}

// A page just taken, from where it was on screen into the stack's corner: a spring with a little give, turning as it lands.
function Flight({ src, from, to, onDone }: { src: string; from: DOMRect; to: () => DOMRect | null; onDone: () => void }) {
  const [end] = useState(() => to());
  useEffect(() => {
    if (!end) onDone();
  }, [end, onDone]);
  if (!end) return null;
  return (
    <motion.img
      src={src}
      alt=""
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[71] rounded-[10px] bg-white object-cover shadow-[0_18px_40px_-12px_rgb(0_0_0/0.7)]"
      initial={{ transform: `translateX(${from.x}px) translateY(${from.y}px) rotate(0deg)`, width: from.width, height: from.height, opacity: 1 }}
      animate={{ transform: `translateX(${end.x}px) translateY(${end.y}px) rotate(-4deg)`, width: end.width, height: end.height }}
      transition={{ type: "spring", visualDuration: 0.5, bounce: 0.18 }}
      onAnimationComplete={onDone}
    />
  );
}

// The corners placed by hand on a still picture: four handles to drag onto the page's corners, with the page lit and the rest
// dimmed, and a loupe above the finger so the corner can be seen under it.
function Adjust({ frame, initial, onRetake, onKeep, retakeLabel }: { frame: HTMLCanvasElement; initial: Quad; onRetake: () => void; onKeep: (q: Quad) => void; retakeLabel: string }) {
  const { t } = useI18n();
  const [quad, setQuad] = useState<Quad>(initial);
  const [box, setBox] = useState<{ x: number; y: number; k: number } | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [src] = useState(() => frame.toDataURL("image/jpeg", 0.9));

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      const k = Math.min(w / frame.width, h / frame.height);
      setBox({ x: (w - frame.width * k) / 2, y: (h - frame.height * k) / 2, k });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [frame]);

  const toScreen = (p: Point) => (box ? { x: box.x + p.x * box.k, y: box.y + p.y * box.k } : { x: 0, y: 0 });
  const move = (i: number) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (held !== i || !box || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(frame.width, (e.clientX - r.left - box.x) / box.k));
    const y = Math.max(0, Math.min(frame.height, (e.clientY - r.top - box.y) / box.k));
    setQuad((q) => q.map((p, j) => (j === i ? { x, y } : p)) as Quad);
  };
  const pts = quad.map(toScreen);
  const poly = pts.map((p) => `${p.x},${p.y}`).join(" ");
  const loupe = held !== null && box ? pts[held] : null;

  return (
    <>
      <div className="mx-auto flex min-h-[60px] w-full max-w-[640px] items-center gap-1 px-2 pt-[max(10px,env(safe-area-inset-top))] pb-2">
        <p className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold">{t("media.scan.adjust")}</p>
      </div>
      <div ref={stage} className="relative min-h-0 flex-1 touch-none select-none" data-scan-adjust>
        {box && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" className="absolute" style={{ left: box.x, top: box.y, width: frame.width * box.k, height: frame.height * box.k }} />
            <svg aria-hidden className="pointer-events-none absolute inset-0 size-full">
              <defs>
                <mask id="scan-page">
                  <rect width="100%" height="100%" fill="white" />
                  <polygon points={poly} fill="black" />
                </mask>
              </defs>
              <rect width="100%" height="100%" fill="rgb(0 0 0 / 0.55)" mask="url(#scan-page)" />
              <polygon points={poly} fill="none" stroke="white" strokeWidth={2} strokeLinejoin="round" />
            </svg>
            {pts.map((p, i) => (
              <button
                key={i}
                type="button"
                aria-label={t("media.scan.corner", { n: i + 1 })}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setHeld(i);
                  haptic("selection");
                }}
                onPointerMove={move(i)}
                onPointerUp={() => setHeld(null)}
                onPointerCancel={() => setHeld(null)}
                className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-grab place-items-center rounded-full focus-light active:cursor-grabbing"
                style={{ left: p.x, top: p.y }}
              >
                <motion.span
                  animate={{ transform: `scale(${held === i ? 1.25 : 1})` }}
                  transition={spring}
                  className="size-[22px] rounded-full border-[2.5px] border-white bg-white/25 shadow-[0_2px_10px_rgb(0_0_0/0.5)] backdrop-blur-sm"
                />
              </button>
            ))}
            {loupe && (
              <div
                aria-hidden
                className="pointer-events-none absolute size-[104px] overflow-hidden rounded-full shadow-[0_10px_30px_-8px_rgb(0_0_0/0.8)] ring-2 ring-white"
                style={{ left: loupe.x - 52, top: Math.max(4, loupe.y - 150) }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt=""
                  className="absolute max-w-none"
                  style={{ width: frame.width * box.k * 2.5, height: frame.height * box.k * 2.5, left: 52 - (loupe.x - box.x) * 2.5, top: 52 - (loupe.y - box.y) * 2.5 }}
                />
                <span className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-black/40" />
              </div>
            )}
          </>
        )}
      </div>
      <div className="mx-auto flex w-full max-w-[640px] items-center justify-between gap-3 px-4 pt-4 pb-[max(18px,env(safe-area-inset-bottom))]">
        <button type="button" onClick={onRetake} className="h-10 rounded-full px-4 text-[14.5px] font-medium text-white/85 transition-colors hover:bg-white/10 focus-light">
          {retakeLabel}
        </button>
        <button type="button" onClick={() => setQuad(insetQuad(frame.width, frame.height, 0))} className="hit-area relative inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium text-white/75 hover:bg-white/10 focus-light">
          <RotateCcw size={15} strokeWidth={1.9} /> {t("media.scan.wholePhoto")}
        </button>
        <button type="button" onClick={() => onKeep(quad)} className="metal-bright inline-flex h-10 items-center gap-1.5 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-[0.96] focus-light">
          <Check size={16} strokeWidth={2.2} /> {t("media.scan.keep")}
        </button>
      </div>
    </>
  );
}

// The pages as they'll be sent, cleaned up with the chosen look, one large and the rest as a strip to move between them.
// While Send reads the words on them, the looks give way to how far the reading has got, with Skip beside it; the pages
// can't be changed until it's done.
function Review({
  pages,
  at,
  filter,
  busy,
  reading,
  onSkip,
  onFilter,
  onAt,
  onAdd,
  onAdjust,
  onDelete,
  onBack,
  onSend,
}: {
  pages: Page[];
  at: number;
  filter: ScanFilter;
  busy: boolean;
  reading: number | null;
  onSkip: () => void;
  onFilter: (f: ScanFilter) => void;
  onAt: (i: number) => void;
  onAdd: () => void;
  onAdjust: (p: Page) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
  onSend: () => void;
}) {
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  const page = pages[at];
  // Each page's cleaned look, worked out once per look and kept.
  const [looks, setLooks] = useState<Record<string, string>>({});
  const key = page ? `${page.id}:${filter}:${page.flat.width}x${page.flat.height}:${page.quad.map((p) => `${p.x | 0},${p.y | 0}`).join(";")}` : "";
  const shown = looks[key] ?? null;
  useEffect(() => {
    if (!page || looks[key]) return;
    let alive = true;
    // A beat later, so the strip and the buttons answer the tap before the page is worked out.
    const id = window.setTimeout(() => {
      const url = cleanUp(page.flat, filter).toDataURL("image/jpeg", 0.85);
      if (alive) setLooks((l) => ({ ...l, [key]: url }));
    }, 16);
    return () => {
      alive = false;
      window.clearTimeout(id);
    };
  }, [page, filter, key, looks]);
  const tool = "hit-area relative grid size-10 shrink-0 place-items-center rounded-full text-white transition-[background-color,transform,opacity] duration-150 hover:bg-white/12 active:scale-[0.92] focus-light disabled:opacity-35";
  if (!page) return null;
  return (
    <>
      <div className="mx-auto flex min-h-[60px] w-full max-w-[640px] items-center gap-1 px-2 pt-[max(10px,env(safe-area-inset-top))] pb-2">
        <button type="button" aria-label={t("media.scan.addPage")} disabled={busy} onClick={onBack} className={tool}>
          <ChevronLeft size={22} strokeWidth={1.8} className="rtl:-scale-x-100" />
        </button>
        <p className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold tabular-nums">{t("media.scan.pageOf", { n: format.number(at + 1), count: format.number(pages.length) })}</p>
        <button type="button" aria-label={t("media.scan.deletePage")} title={t("media.scan.deletePage")} disabled={busy} onClick={() => onDelete(page.id)} className={tool}>
          <Trash2 size={19} strokeWidth={1.8} />
        </button>
      </div>
      <div className="relative min-h-0 flex-1 px-6 py-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown && (
            <motion.img
              key={`${page.id}:${filter}`}
              src={shown}
              alt={t("media.scan.pageOf", { n: at + 1, count: pages.length })}
              data-scan-page
              onClick={() => !busy && onAdjust(page)}
              initial={{ opacity: 0, transform: "scale(0.97)" }}
              animate={{ opacity: 1, transform: "scale(1)" }}
              exit={{ opacity: 0, transform: "scale(1)" }}
              transition={spring}
              className="absolute inset-0 m-auto max-h-full max-w-[calc(100%-48px)] cursor-pointer rounded-[6px] object-contain shadow-[0_20px_50px_-20px_rgb(0_0_0/0.8)]"
            />
          )}
        </AnimatePresence>
      </div>
      <div className="mx-auto flex w-full max-w-[640px] flex-col gap-3 px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))]">
        <div className="relative grid justify-items-center">
          <AnimatePresence mode="popLayout" initial={false}>
            {reading === null ? (
              <motion.div
                key="looks"
                role="radiogroup"
                aria-label={t("media.scan.look")}
                className="flex gap-1.5 rounded-full bg-white/10 p-1"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={spring}
              >
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={filter === f}
                    disabled={busy}
                    onClick={() => onFilter(f)}
                    className={cn("h-8 rounded-full px-3.5 text-[13.5px] font-medium transition-colors", filter === f ? "bg-white text-[#141311]" : "text-white/75 hover:text-white")}
                  >
                    {t(`media.scan.filter.${f}`)}
                  </button>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="reading"
                className="flex items-center gap-1 rounded-full bg-white/10 p-1 ps-3"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                transition={spring}
              >
                <ReadingProgress value={reading} />
                <button
                  type="button"
                  aria-label={t("media.scan.skipReading")}
                  data-scan-skip
                  onClick={onSkip}
                  className="h-8 rounded-full bg-white px-3.5 text-[13.5px] font-medium text-[#141311] transition-transform active:scale-[0.96] focus-light"
                >
                  {t("common.skip")}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-2">
          <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto py-1">
            {pages.map((p, i) => (
              <button key={p.id} type="button" aria-label={t("media.scan.pageOf", { n: i + 1, count: pages.length })} aria-current={i === at} onClick={() => onAt(i)} className={cn("size-12 shrink-0 overflow-hidden rounded-[8px] bg-white ring-2 transition-[box-shadow,opacity]", i === at ? "ring-white" : "opacity-60 ring-transparent")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.thumb} alt="" className="size-full object-cover" />
              </button>
            ))}
            {pages.length < MAX_PAGES && (
              <button type="button" aria-label={t("media.scan.addPage")} disabled={busy} onClick={onAdd} className="grid size-12 shrink-0 place-items-center rounded-[8px] bg-white/10 text-white/80 transition-[background-color,opacity] hover:bg-white/15 disabled:opacity-35">
                <Plus size={20} strokeWidth={1.9} />
              </button>
            )}
          </div>
          <button type="button" disabled={busy} onClick={onSend} data-scan-send className="metal-bright inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-5 text-[15px] font-semibold transition-transform active:scale-[0.96] focus-light disabled:opacity-50">
            <Send size={16} strokeWidth={2} className="rtl:-scale-x-100" /> {t("media.scan.send")}
          </button>
        </div>
      </div>
    </>
  );
}

// "Reading the text…" with a small ring filling as the pages are read, as an upload's ring fills (messages.tsx). Until
// there's something to show (the engine and languages still loading), a quarter of the ring turns.
function ReadingProgress({ value }: { value: number }) {
  const { t, locale } = useI18n();
  const size = 20;
  const r = size / 2 - 2.5;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  const started = v > 0.015;
  return (
    <div
      role="progressbar"
      aria-label={t("media.scan.reading")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      aria-valuetext={new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(v)}
      data-scan-reading
      className="flex items-center gap-2.5 pe-2"
    >
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden className={cn("shrink-0 -rotate-90", !started && "animate-spin")}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.25} strokeWidth={2.5} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: started ? c * (1 - v) : c * 0.75 }}
          transition={progressSpring}
        />
      </svg>
      <span className="text-[13.5px] font-medium whitespace-nowrap text-white/90">{t("media.scan.reading")}</span>
    </div>
  );
}
