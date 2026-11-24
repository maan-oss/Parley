"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent as ReactWheelEvent } from "react";
import { ArrowLeftRight, ImagePlus, LayoutGrid, Sticker, Trash2, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import {
  COLLAGE_BACKGROUND,
  COLLAGE_GAP,
  COLLAGE_H,
  COLLAGE_RADIUS,
  COLLAGE_W,
  CROP_MAX_ZOOM,
  CROP_START,
  cellRect,
  drawCollage,
  layoutById,
  layoutsFor,
  panCrop,
  placeInCell,
  zoomCrop,
  type CellCrop,
  type CollageLayout,
} from "@/lib/collage";
import { COLLAGE_MAX, COLLAGE_MIN } from "@/lib/status";
import { encodePhoto, primeImageFormats } from "@/lib/media/image";
import type { StatusMeta } from "@/lib/types";
import { useApp } from "./provider";
import { spring } from "./ui";
import { uploadBlob } from "./upload";
import { AudienceChip, ShareButton, Stage, StageButton, makeThumb, shareInBackground, useShareStatus } from "./status-composer";
import { mentionsIn, useMentionPicker, useMentionable } from "./status-mentions";
import { PollSticker, QuestionSticker, STICKER_WIDTH, StickerSheet, type StickerDraft } from "./status-stickers";
import { PLACE_SCALE, PlaceLayer } from "./status-place";
import { useI18n } from "./i18n";

// A collage: two to six photos laid out on one picture the shape of the status card, made in the browser and shared as one photo
// update (sealed like any other). Pick a layout under the card; drag a photo to move it in its cell, pinch (or the wheel, or
// the zoom buttons) to zoom it; hold a photo and drag it onto another to swap them, or use Swap. Photos can be added (up to
// six) and taken out (down to two).

interface Photo {
  key: string;
  bitmap: ImageBitmap;
  w: number;
  h: number;
  url: string;
}

const CAPTION_MAX = 700;
const HOLD_MS = 320;

async function readPhoto(file: File): Promise<Photo | null> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`, bitmap, w: bitmap.width, h: bitmap.height, url: URL.createObjectURL(file) };
  } catch {
    return null;
  }
}

export function CollageComposer({ files, onClose, onAddMore }: { files: File[]; onClose: () => void; onAddMore: (take: (files: File[]) => void) => void }) {
  const { state, uid, toast } = useApp();
  const share = useShareStatus();
  const { t } = useI18n();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [crops, setCrops] = useState<CellCrop[]>([]);
  const [layoutId, setLayoutId] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [lifted, setLifted] = useState<{ from: number; over: number | null; x: number; y: number } | null>(null);
  const [caption, setCaption] = useState("");
  const [sticker, setSticker] = useState<StickerDraft | null>(null);
  const [stickerOpen, setStickerOpen] = useState(false);
  const [stickerPicked, setStickerPicked] = useState(false);
  // The layout just picked, named for a moment over the card.
  const [named, setNamed] = useState<{ id: CollageLayout["id"]; at: number } | null>(null);
  useEffect(() => {
    if (!named) return;
    const id = window.setTimeout(() => setNamed(null), 1100);
    return () => clearTimeout(id);
  }, [named]);
  const captionRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  // The card is the largest 9:16 rectangle that fits the stage.
  const [area, setArea] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    const measure = () => setArea({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cardW = Math.min(area.w, (area.h * COLLAGE_W) / COLLAGE_H);
  const cardH = (cardW * COLLAGE_H) / COLLAGE_W;
  const people = useMentionable(state.settings);
  const picker = useMentionPicker({ value: caption, people, inputRef: captionRef, onPicked: (next) => setCaption(next.slice(0, CAPTION_MAX)) });

  // The photos are read once; a photo that can't be read is left out.
  const add = async (list: File[]) => {
    const room = COLLAGE_MAX - photos.length;
    const take = list.filter((f) => f.type.startsWith("image/")).slice(0, room);
    if (list.length > room) toast(t("status.collage.tooMany", { max: COLLAGE_MAX }));
    const read = (await Promise.all(take.map(readPhoto))).filter((p): p is Photo => !!p);
    if (read.length < take.length) toast(t("status.compose.unreadable"));
    setPhotos((ps) => [...ps, ...read].slice(0, COLLAGE_MAX));
    setCrops((cs) => [...cs, ...read.map(() => CROP_START)].slice(0, COLLAGE_MAX));
  };
  const started = useRef(false);
  // Read once, when the composer opens.
  const readFirst = useEffectEvent(() => {
    void add(files);
    void primeImageFormats();
  });
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    readFirst();
  }, []);
  // Each photo's picture is let go when the composer closes.
  const photosRef = useRef(photos);
  useEffect(() => {
    photosRef.current = photos;
  });
  useEffect(
    () => () => {
      for (const p of photosRef.current) {
        p.bitmap.close();
        URL.revokeObjectURL(p.url);
      }
    },
    [],
  );

  const n = photos.length;
  const layouts = useMemo(() => layoutsFor(n), [n]);
  const layout: CollageLayout | undefined = n >= COLLAGE_MIN ? layoutById(n, layoutId) : undefined;

  // ----- Moving, zooming and swapping the photos in their cells -----
  const card = () => cardRef.current?.getBoundingClientRect() ?? null;
  const cellAt = (x: number, y: number): number | null => {
    const r = card();
    if (!r || !layout) return null;
    const gap = (COLLAGE_GAP / COLLAGE_W) * r.width;
    const i = layout.cells.findIndex((c) => {
      const b = cellRect(c, r.width, r.height, gap);
      return x >= r.left + b.x && x <= r.left + b.x + b.w && y >= r.top + b.y && y <= r.top + b.y + b.h;
    });
    return i === -1 ? null : i;
  };
  const cellSize = (i: number) => {
    const r = card();
    if (!r || !layout) return { w: 1, h: 1 };
    const b = cellRect(layout.cells[i], r.width, r.height, (COLLAGE_GAP / COLLAGE_W) * r.width);
    return { w: b.w, h: b.h };
  };

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ cell: number; lastX: number; lastY: number; moved: boolean; pinch: { dist: number; zoom: number } | null; timer: number; lifted: boolean } | null>(null);
  const swap = (a: number, b: number) => {
    if (a === b) return;
    setPhotos((ps) => {
      const next = [...ps];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
    setCrops((cs) => {
      const next = [...cs];
      [next[a], next[b]] = [next[b] ?? CROP_START, next[a] ?? CROP_START];
      return next;
    });
    setSelected(b);
  };
  const down = (i: number) => (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    setStickerPicked(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current;
    if (g && g.cell === i && pointers.current.size === 2) {
      // A second finger on the same photo: a pinch.
      clearTimeout(g.timer);
      const [a, b] = [...pointers.current.values()];
      g.pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: crops[i]?.zoom ?? 1 };
      g.moved = true;
      return;
    }
    setSelected(i);
    const next = { cell: i, lastX: e.clientX, lastY: e.clientY, moved: false, pinch: null, timer: 0, lifted: false };
    // Held still a moment, the photo lifts to be dropped on another cell.
    next.timer = window.setTimeout(() => {
      if (gesture.current !== next || next.moved || n < 2) return;
      next.lifted = true;
      // Felt as it lifts, as a long press is (lib/haptics.ts).
      haptic("light");
      setLifted({ from: i, over: i, x: next.lastX, y: next.lastY });
    }, HOLD_MS);
    gesture.current = next;
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current;
    if (!g || !pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (g.pinch && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const scale = Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, g.pinch.dist);
      setCrops((cs) => cs.map((c, j) => (j === g.cell ? zoomCrop(c, g.pinch!.zoom * scale) : c)));
      return;
    }
    const dx = e.clientX - g.lastX;
    const dy = e.clientY - g.lastY;
    if (g.lifted) {
      g.lastX = e.clientX;
      g.lastY = e.clientY;
      setLifted({ from: g.cell, over: cellAt(e.clientX, e.clientY), x: e.clientX, y: e.clientY });
      return;
    }
    if (!g.moved && Math.hypot(dx, dy) < 4) return;
    g.moved = true;
    clearTimeout(g.timer);
    g.lastX = e.clientX;
    g.lastY = e.clientY;
    const p = photos[g.cell];
    if (!p) return;
    const size = cellSize(g.cell);
    setCrops((cs) => cs.map((c, j) => (j === g.cell ? panCrop(c, dx, dy, p.w, p.h, size.w, size.h) : c)));
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g) return;
    if (pointers.current.size > 0) return;
    clearTimeout(g.timer);
    if (g.lifted) {
      const over = cellAt(e.clientX, e.clientY);
      if (over !== null) swap(g.cell, over);
      setLifted(null);
    }
    gesture.current = null;
  };
  const wheel = (i: number) => (e: ReactWheelEvent<HTMLDivElement>) => {
    setSelected(i);
    setCrops((cs) => cs.map((c, j) => (j === i ? zoomCrop(c, c.zoom * Math.exp(-e.deltaY / 400)) : c)));
  };

  const remove = (i: number) => {
    const p = photos[i];
    if (!p || n <= COLLAGE_MIN) return;
    p.bitmap.close();
    URL.revokeObjectURL(p.url);
    setPhotos((ps) => ps.filter((_, j) => j !== i));
    setCrops((cs) => cs.filter((_, j) => j !== i));
    setSelected(null);
  };

  // ----- Sharing -----
  const send = async () => {
    if (!layout || n < COLLAGE_MIN) return;
    const canvas = document.createElement("canvas");
    canvas.width = COLLAGE_W;
    canvas.height = COLLAGE_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return toast(t("status.compose.unreadable"));
    drawCollage(ctx, layout, photos.map((p) => ({ image: p.bitmap, w: p.w, h: p.h })), crops);
    let blob: Blob;
    try {
      blob = await encodePhoto(canvas, "standard");
    } catch {
      return toast(t("status.compose.unreadable"));
    }
    const words = caption.trim();
    const mentions = mentionsIn(words, people);
    const preview = URL.createObjectURL(blob);
    const count = n;
    const chosen = layout.id;
    const draft = sticker;
    onClose();
    shareInBackground(
      { key: uid(), kind: "photo", preview },
      async (report) => {
        const id = uid();
        const res = await uploadBlob(id, blob, { onProgress: report, encrypt: true });
        if (!res.ok) return res;
        const meta: StatusMeta = { w: COLLAGE_W, h: COLLAGE_H, caption: words || undefined, thumb: await makeThumb(preview), collage: { n: count, layout: chosen } };
        if (mentions.length) meta.mentions = mentions;
        if (draft) {
          meta.sticker = draft.sticker;
          if (draft.pollKey) meta.pollKey = draft.pollKey;
        }
        return { ok: true, status: { id: uid(), userId: state.me.id, kind: "photo", body: `/media/${id}`, bg: "dusk", createdAt: Date.now(), viewed: true, meta } };
      },
      share,
      () => URL.revokeObjectURL(preview),
    );
  };

  const sel = selected !== null && selected < n ? selected : null;
  return (
    <Stage label={t("status.collage.title")} background={COLLAGE_BACKGROUND} onClose={onClose}>
      {/* The card, the shape the collage is made at. */}
      <div ref={areaRef} className="absolute inset-0 flex items-center justify-center" onPointerDown={(e) => {
          if (e.target !== e.currentTarget) return;
          setSelected(null);
          setStickerPicked(false);
        }}>
        <div ref={cardRef} data-collage-card={layout?.id ?? ""} className="relative shrink-0 touch-none select-none" style={{ width: cardW, height: cardH }}>
          {cardW > 0 &&
            layout?.cells.map((cell, i) => {
            const p = photos[i];
            const w = cardW;
            const gap = (COLLAGE_GAP / COLLAGE_W) * w;
            const b = cellRect(cell, w, cardH, gap);
            const at = p ? placeInCell(p.w, p.h, b.w, b.h, crops[i] ?? CROP_START) : null;
            const target = lifted && lifted.over === i && lifted.from !== i;
            return (
              // Each cell moves to its place in a new layout; the photo in it is placed at once, so a drag follows the finger.
              <motion.div
                key={`cell-${i}`}
                initial={false}
                animate={{ left: b.x, top: b.y, width: b.w, height: b.h }}
                transition={spring}
                role="button"
                tabIndex={0}
                aria-label={t("status.collage.photo", { n: i + 1, count: n })}
                aria-pressed={sel === i}
                data-collage-cell={i}
                onPointerDown={down(i)}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                onWheel={wheel(i)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(i);
                  }
                }}
                className={cn("absolute cursor-grab overflow-hidden outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-white", lifted?.from === i && "opacity-40")}
                style={{ borderRadius: (COLLAGE_RADIUS / COLLAGE_W) * w }}
              >
                {p && at && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.url} alt="" draggable={false} className="pointer-events-none absolute max-w-none" style={{ left: at.x, top: at.y, width: at.w, height: at.h }} />
                )}
                <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-[inherit] transition-shadow duration-200", sel === i ? "shadow-[inset_0_0_0_3px_white]" : target ? "shadow-[inset_0_0_0_3px_rgb(255_255_255/0.75)]" : "")} />
              </motion.div>
            );
          })}
          {cardW > 0 && (
            <PlaceLayer
              items={
                sticker
                  ? [
                      {
                        key: "sticker",
                        place: sticker.sticker,
                        label: sticker.sticker.kind === "question" ? t("status.place.question", { prompt: sticker.sticker.prompt }) : t("status.place.poll", { question: sticker.sticker.question }),
                        scale: PLACE_SCALE.sticker,
                        width: STICKER_WIDTH,
                        onEdit: () => setStickerOpen(true),
                        children: sticker.sticker.kind === "question" ? <QuestionSticker prompt={sticker.sticker.prompt} mode="compose" /> : <PollSticker sticker={sticker.sticker} mode="compose" />,
                      },
                    ]
                  : []
              }
              picked={stickerPicked ? "sticker" : null}
              onPick={(key) => {
                setStickerPicked(key === "sticker");
                if (key) setSelected(null);
              }}
              onPlace={(_, p) => setSticker((d) => (d ? { ...d, sticker: { ...d.sticker, x: p.x, dy: p.dy, s: p.s, r: p.r } } : d))}
              onRemove={() => setSticker(null)}
              light={false}
              // The top bar and the layouts, caption and audience float over the collage where it reaches them: what is put
              // on it stays clear of them.
              safe={{ top: Math.max(8, 64 - Math.max(0, (area.h - cardH) / 2)), bottom: Math.max(8, 178 - Math.max(0, (area.h - cardH) / 2)) }}
            />
          )}
          {/* Fewer than two photos: what a collage needs, and the way to add them. */}
          {!layout && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-10 text-center text-white">
              <span className="grid size-16 place-items-center rounded-[22px] bg-white/10">
                <LayoutGrid size={28} strokeWidth={1.6} />
              </span>
              <p className="text-[15px] leading-snug text-white/80">{t("status.collage.needTwo", { min: COLLAGE_MIN, max: COLLAGE_MAX })}</p>
              <button type="button" onClick={() => onAddMore((more) => void add(more))} className="metal-bright inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-[0.96]">
                <ImagePlus size={17} strokeWidth={2} /> {t("status.collage.add")}
              </button>
            </div>
          )}
        </div>
      </div>
      {/* The photo being dragged onto another cell follows the finger. */}
      <AnimatePresence>
        {lifted && photos[lifted.from] && (
          <motion.span
            key="lifted"
            aria-hidden
            initial={{ opacity: 0, transform: "scale(0.8)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{ opacity: 0, transform: "scale(0.8)" }}
            transition={spring}
            className="pointer-events-none fixed z-[70] size-24 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[18px] shadow-[0_18px_40px_-12px_rgb(0_0_0/0.7)] ring-2 ring-white"
            style={{ left: lifted.x, top: lifted.y }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photos[lifted.from].url} alt="" className="size-full object-cover" />
          </motion.span>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {named && (
          <motion.span
            key={named.at}
            aria-live="polite"
            initial={{ opacity: 0, transform: "translateY(6px) scale(0.94)" }}
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            exit={{ opacity: 0, transform: "translateY(-4px) scale(1)" }}
            transition={spring}
            className="pointer-events-none absolute inset-x-0 top-[calc(max(12px,env(safe-area-inset-top))+60px)] z-20 flex justify-center"
          >
            <span className="glass-dark rounded-full px-3 py-1 text-[12.5px] font-semibold text-white">{t(`status.collage.layout.${named.id}`)}</span>
          </motion.span>
        )}
      </AnimatePresence>
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/80 to-transparent" />

      <div className="pointer-events-none relative z-10 flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2 text-white [&_button]:pointer-events-auto">
        <StageButton label={t("status.compose.close")} onClick={onClose}>
          <X size={20} />
        </StageButton>
        <span className="flex-1" />
        <AnimatePresence initial={false}>
          {sel !== null && (
            <motion.div key="tools" className="flex items-center gap-2" initial={{ opacity: 0, transform: "translateY(-6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(-6px)" }} transition={spring}>
              <StageButton label={t("media.photo.zoomOut")} onClick={() => setCrops((cs) => cs.map((c, j) => (j === sel ? zoomCrop(c, c.zoom / 1.25) : c)))} disabled={(crops[sel]?.zoom ?? 1) <= 1.001}>
                <ZoomOut size={18} />
              </StageButton>
              <StageButton label={t("media.photo.zoomIn")} onClick={() => setCrops((cs) => cs.map((c, j) => (j === sel ? zoomCrop(c, c.zoom * 1.25) : c)))} disabled={(crops[sel]?.zoom ?? 1) >= CROP_MAX_ZOOM - 0.01}>
                <ZoomIn size={18} />
              </StageButton>
              <StageButton label={t("status.collage.swap")} onClick={() => swap(sel, (sel + 1) % n)}>
                <ArrowLeftRight size={18} />
              </StageButton>
              <StageButton label={t("status.collage.remove")} onClick={() => remove(sel)} disabled={n <= COLLAGE_MIN}>
                <Trash2 size={18} />
              </StageButton>
            </motion.div>
          )}
        </AnimatePresence>
        <StageButton label={sticker ? t("status.sticker.editTitle") : t("status.sticker.add")} pressed={!!sticker} onClick={() => setStickerOpen(true)}>
          <Sticker size={19} strokeWidth={1.8} />
        </StageButton>
      </div>

      <div className="pointer-events-none relative flex-1" />

      <div className="pointer-events-none relative z-10 flex flex-col gap-3 px-3 pb-[max(14px,env(safe-area-inset-bottom))] text-white [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_ul]:pointer-events-auto">
        {picker.open && <div className="absolute inset-x-3 bottom-full mb-2">{picker.list}</div>}
        {/* The layouts for this many photos, each drawn small in one dark capsule. The one in use sits on a white tile that
            slides from layout to layout, its cells drawn in ink; the cells of the card above move to the new layout with it. */}
        <div className="flex justify-center">
          <div role="radiogroup" aria-label={t("status.collage.layouts")} className="flex items-center gap-1 rounded-[22px] bg-black/45 p-1.5 backdrop-blur-xl" data-collage-layouts>
            {layouts.map((l) => {
              const on = layout?.id === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-label={t(`status.collage.layout.${l.id}`)}
                  title={t(`status.collage.layout.${l.id}`)}
                  data-layout={l.id}
                  onClick={() => {
                    if (on) return;
                    setLayoutId(l.id);
                    setNamed({ id: l.id, at: Date.now() });
                  }}
                  className={cn("group relative grid h-[58px] w-[42px] shrink-0 place-items-center rounded-[15px] transition-[transform,background-color] duration-150 active:scale-[0.94]", !on && "hover:bg-white/10")}
                >
                  {on && <motion.span layoutId="collage-layout-tile" aria-hidden transition={spring} className="absolute inset-0 rounded-[15px] bg-white shadow-[0_6px_14px_-6px_rgb(0_0_0/0.6)]" />}
                  <span aria-hidden className="relative block h-[40px] w-[24px]">
                    {l.cells.map((c, i) => {
                      const b = cellRect(c, 24, 40, 2);
                      return <span key={i} className={cn("absolute rounded-[2.5px] transition-colors duration-200", on ? "bg-[#1d1b18]" : "bg-white/55 group-hover:bg-white/80")} style={{ left: b.x, top: b.y, width: b.w, height: b.h }} />;
                    })}
                  </span>
                </button>
              );
            })}
            {n < COLLAGE_MAX && (
              <button
                type="button"
                onClick={() => onAddMore((more) => void add(more))}
                aria-label={t("status.collage.add")}
                title={t("status.collage.add")}
                className="ms-0.5 grid h-[58px] w-[42px] shrink-0 place-items-center rounded-[15px] text-white/85 transition-[transform,background-color,color] duration-150 hover:bg-white/10 hover:text-white active:scale-[0.94]"
              >
                <ImagePlus size={19} strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={captionRef}
            value={caption}
            onChange={(e) => {
              setCaption(e.target.value);
              picker.detect(e.target.value, e.target.selectionStart);
            }}
            maxLength={CAPTION_MAX}
            placeholder={t("status.compose.captionPlaceholder")}
            aria-label={t("status.compose.caption")}
            dir="auto"
            {...picker.aria}
            className="glass-dark h-12 min-w-0 flex-1 rounded-full px-5 text-[15px] text-white outline-none placeholder:text-white/55 focus:bg-black/50"
            onKeyDown={(e) => {
              if (picker.onKeyDown(e)) return;
              if (e.key === "Enter") {
                e.preventDefault();
                void send();
              }
            }}
          />
          <ShareButton label={t("status.collage.share")} disabled={!layout} onClick={() => void send()} />
        </div>
        <div className="flex items-center gap-2">
          <AudienceChip />
        </div>
      </div>

      <StickerSheet
        open={stickerOpen}
        onClose={() => setStickerOpen(false)}
        draft={sticker}
        onDone={(d) => {
          // A new sticker starts a little above the middle of the collage, clear of the layouts and the caption at its foot.
          setSticker(sticker ? d : { ...d, sticker: { ...d.sticker, x: 0.5, dy: -0.22 } });
          setStickerOpen(false);
          setStickerPicked(true);
        }}
        onRemove={() => {
          setSticker(null);
          setStickerOpen(false);
        }}
      />
    </Stage>
  );
}
