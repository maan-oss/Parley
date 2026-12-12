"use client";

import { useEffect, useRef, useState, type TouchEvent as ReactTouchEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronLeft, ChevronRight, Download, ImagePlus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_PHOTO_BYTES, PLAN_PHOTOS_EACH, PLAN_PHOTOS_MAX, PLAN_THUMB_BYTES } from "@/lib/plans";
import { useI18n } from "./i18n";
import { AutoHeight, Avatar, Spinner, useLayer } from "./ui";
import { addPhoto, keepPhotoUrl, photoUrl, removePhoto } from "./plan-api";
import { hueOf } from "./plan-parts";
import type { PlanPerson } from "./plan-live";

// A plan's photos: everyone who has answered adds theirs from the day, and everyone with the link sees them, in a grid and
// one at a time. Each photo is made smaller in the browser that adds it (its details, a place among them, are left behind
// with the original), then sealed with the plan's key with a small copy for the grid, so the server keeps pictures it can't
// see (lib/server/plans.ts). Shown once the plan's time has come, or once there are photos.

type Photo = { id: string; who: string; at: number };
type Pending = { tmp: string; url: string };

// A JPEG of `file`, at most `edge` pixels on its longer side.
async function jpeg(file: Blob, edge: number, quality: number): Promise<Uint8Array<ArrayBuffer>> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, edge / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * k));
  const h = Math.max(1, Math.round(bitmap.height * k));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("no canvas");
  g.imageSmoothingQuality = "high";
  g.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
  if (!blob) throw new Error("no jpeg");
  return new Uint8Array(await blob.arrayBuffer());
}

// The photo and its small copy, as small as they need to be to go.
async function prepare(file: File): Promise<{ full: Uint8Array<ArrayBuffer>; thumb: Uint8Array<ArrayBuffer> }> {
  let full = await jpeg(file, 2048, 0.86);
  if (full.byteLength > PLAN_PHOTO_BYTES - 64) full = await jpeg(file, 1600, 0.78);
  let thumb = await jpeg(file, 360, 0.72);
  if (thumb.byteLength > PLAN_THUMB_BYTES - 64) thumb = await jpeg(file, 240, 0.6);
  return { full, thumb };
}

function Thumb({ id, planKey, photo, onOpen, onDelete }: { id: string; planKey: string; photo: Photo; onOpen: () => void; onDelete?: () => void }) {
  const { t } = useI18n();
  const [url, setUrl] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    let live = true;
    void photoUrl(id, planKey, photo.id, true).then((u) => live && setUrl(u));
    return () => {
      live = false;
    };
  }, [id, planKey, photo.id]);
  return (
    <div className="relative aspect-square">
      <button type="button" onClick={onOpen} aria-label={t("chats.plan.photos")} className={cn("size-full overflow-hidden rounded-[12px] bg-foreground/[0.06] transition-[scale] active:scale-[0.97]", !shown && "skeleton-bar")} data-plan-photo={photo.id}>
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" draggable={false} onLoad={() => setShown(true)} className={cn("size-full object-cover transition-opacity duration-300", shown ? "opacity-100" : "opacity-0")} />
        )}
      </button>
      {/* Theirs (or, for the plan's maker, any): a small X in the corner takes it off. */}
      {onDelete && (
        <button
          type="button"
          aria-label={t("common.delete")}
          onClick={onDelete}
          className="absolute end-1 top-1 grid size-[22px] place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-[scale,background-color] after:absolute after:-inset-2 hover:bg-black/70 active:scale-90"
          data-plan-photo-x
        >
          <X size={12} strokeWidth={2.8} aria-hidden />
        </button>
      )}
    </div>
  );
}

export function PlanPhotos({
  id,
  planKey,
  photos,
  people,
  me,
  makerId,
  makerHue,
  isMaker,
  canAdd,
  signedIn,
  onChanged,
}: {
  id: string;
  planKey: string;
  photos: Photo[];
  people: PlanPerson[];
  me: string;
  makerId: string;
  makerHue: number;
  isMaker: boolean;
  canAdd: boolean;
  signedIn: boolean;
  onChanged: () => void;
}) {
  const { t, format } = useI18n();
  const [pending, setPending] = useState<Pending[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  // Taken off here and on their way off the server: gone from the grid at once.
  const [gone, setGone] = useState<string[]>([]);
  const pick = useRef<HTMLInputElement>(null);
  // Newest first, in the grid and one at a time alike.
  const ordered = [...photos].reverse().filter((p) => !gone.includes(p.id));
  const canDelete = (p: Photo) => p.who === me || isMaker;
  const drop = async (p: Photo) => {
    setProblem(null);
    setGone((g) => [...g, p.id]);
    const out = await removePhoto(id, p.id, signedIn);
    if (!out.ok) {
      setGone((g) => g.filter((x) => x !== p.id));
      setProblem(t("chats.plan.failed"));
      return;
    }
    onChanged();
  };
  const mine = photos.filter((p) => p.who === me).length + pending.length;
  const room = Math.max(0, Math.min(PLAN_PHOTOS_EACH - mine, PLAN_PHOTOS_MAX - photos.length - pending.length));

  const add = async (files: File[]) => {
    setProblem(null);
    // (A photo picked in the Android app can come with no type at all: it is tried, and a file that isn't a picture fails
    // to open and says so.)
    const list = files.filter((f) => f.type.startsWith("image/") || f.type === "").slice(0, room);
    if (files.length && !list.length) return;
    const items = list.map((f) => ({ file: f, tmp: `t${Math.random().toString(36).slice(2)}`, url: URL.createObjectURL(f) }));
    setPending((p) => [...p, ...items.map(({ tmp, url }) => ({ tmp, url }))]);
    // Two at a time: quick on a good line, and kind to a slow one.
    const queue = [...items];
    const work = async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        const done = item;
        try {
          const { full, thumb } = await prepare(done.file);
          const out = await addPhoto(id, planKey, thumb, full, signedIn);
          if (!out.ok) setProblem(out.code === "full" ? t("chats.plan.photosFull") : t("chats.plan.photoFailed"));
          else {
            // Shown from what this page already has, not fetched back.
            keepPhotoUrl(out.value.id, true, URL.createObjectURL(new Blob([thumb], { type: "image/jpeg" })));
            keepPhotoUrl(out.value.id, false, URL.createObjectURL(new Blob([full], { type: "image/jpeg" })));
          }
        } catch {
          setProblem(t("chats.plan.photoFailed"));
        }
        setPending((p) => p.filter((x) => x.tmp !== done.tmp));
        URL.revokeObjectURL(done.url);
        onChanged();
      }
    };
    await Promise.all([work(), work()]);
  };

  const adding = canAdd && room > 0;
  if (ordered.length === 0 && pending.length === 0 && !adding) return null;
  const tile = { initial: { opacity: 0, scale: 0.92 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.92 }, transition: { type: "spring" as const, stiffness: 520, damping: 40 } };
  return (
    <section className="glass flex flex-col gap-3 rounded-[22px] px-4 py-3.5" aria-labelledby="plan-photos" data-plan-photos>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="plan-photos" className="text-[15.5px] font-semibold">
          {t("chats.plan.photos")}
        </h2>
        {ordered.length > 0 && <span className="text-[13px] font-medium text-muted-foreground tabular-nums">{format.number(ordered.length)}</span>}
      </div>
      <AutoHeight>
        <div className="grid grid-cols-3 gap-1.5">
          {adding && (
            <button
              type="button"
              onClick={() => pick.current?.click()}
              className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[12px] bg-foreground/[0.05] text-[12.5px] font-semibold text-foreground/80 shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--foreground)_14%,transparent)] transition-[background-color,scale] hover:bg-foreground/[0.08] active:scale-[0.97]"
              data-plan-add-photos
            >
              <ImagePlus size={22} strokeWidth={1.7} aria-hidden />
              {t("chats.plan.addPhotos")}
            </button>
          )}
          <AnimatePresence initial={false} mode="popLayout">
            {pending.map((p) => (
              <motion.div key={p.tmp} layout="position" {...tile} className="relative aspect-square overflow-hidden rounded-[12px] bg-foreground/[0.06]" data-plan-photo-pending>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" className="size-full object-cover opacity-60" />
                <span className="absolute inset-0 grid place-items-center">
                  <Spinner />
                </span>
              </motion.div>
            ))}
            {ordered.map((photo, i) => (
              <motion.div key={photo.id} layout="position" {...tile}>
                <Thumb id={id} planKey={planKey} photo={photo} onOpen={() => setOpen(i)} onDelete={canDelete(photo) ? () => void drop(photo) : undefined} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </AutoHeight>
      {problem && (
        <p role="alert" className="text-[13px] text-(--danger)">
          {problem}
        </p>
      )}
      <input
        ref={pick}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          void add(files);
        }}
        data-plan-photo-input
      />
      <AnimatePresence>
        {open !== null && ordered[open] && (
          <Viewer
            key="viewer"
            id={id}
            planKey={planKey}
            photos={ordered}
            at={open}
            onAt={setOpen}
            onClose={() => setOpen(null)}
            nameOf={(who) => (who === me ? t("common.you") : (people.find((p) => p.who === who)?.answer.name ?? "?"))}
            hueOf={(who) => (who === makerId ? makerHue : hueOf(who))}
            canDelete={canDelete}
            onDelete={async (p) => {
              setOpen(null);
              await drop(p);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

// One photo at a time over everything: swiped, or stepped with the arrows (and the keyboard's); saved, or taken off by whoever
// added it (or the plan's maker). Back closes it.
function Viewer({
  id,
  planKey,
  photos,
  at,
  onAt,
  onClose,
  nameOf,
  hueOf: hue,
  canDelete,
  onDelete,
}: {
  id: string;
  planKey: string;
  photos: Photo[];
  at: number;
  onAt: (i: number) => void;
  onClose: () => void;
  nameOf: (who: string) => string;
  hueOf: (who: string) => number;
  canDelete: (p: Photo) => boolean;
  onDelete: (p: Photo) => Promise<void>;
}) {
  const { t, format } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const photo = photos[at];
  // Each photo's best copy so far: the small one at once, the photo itself as soon as it's here.
  const [got, setGot] = useState<Record<string, { url: string; full: boolean }>>({});
  const url = got[photo.id]?.url ?? null;
  const [busy, setBusy] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  useLayer(true, onClose, ref);
  useEffect(() => {
    let live = true;
    const keep = (u: string | null, full: boolean) => {
      if (live && u) setGot((g) => (g[photo.id]?.full ? g : { ...g, [photo.id]: { url: u, full } }));
    };
    void photoUrl(id, planKey, photo.id, true).then((u) => keep(u, false));
    void photoUrl(id, planKey, photo.id, false).then((u) => keep(u, true));
    // The ones either side, ready for a swipe.
    for (const n of [at - 1, at + 1]) if (photos[n]) void photoUrl(id, planKey, photos[n].id, false);
    return () => {
      live = false;
    };
  }, [id, planKey, photo.id, at, photos]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" && at > 0) onAt(at - 1);
      if (e.key === "ArrowRight" && at < photos.length - 1) onAt(at + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, photos.length, onAt]);
  const step = (d: number) => {
    const n = at + d;
    if (n >= 0 && n < photos.length) onAt(n);
  };
  const end = (e: ReactTouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const dx = e.changedTouches[0].clientX - s.x;
    const dy = e.changedTouches[0].clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) onClose();
  };
  const round = "grid size-10 place-items-center rounded-full bg-white/12 text-white backdrop-blur-md transition-[background-color,scale] hover:bg-white/20 active:scale-[0.92] disabled:opacity-30";
  return createPortal(
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal
      aria-label={t("chats.plan.photos")}
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[70] flex flex-col bg-black/95 text-white outline-none"
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={end}
      data-plan-viewer
    >
      <div className="flex items-center gap-3 px-3 pt-[calc(env(safe-area-inset-top)+12px)] pb-2">
        <button type="button" onClick={onClose} aria-label={t("common.close")} className={round}>
          <X size={20} strokeWidth={2} aria-hidden />
        </button>
        <Avatar name={nameOf(photo.who)} hue={hue(photo.who)} size={30} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14.5px] font-semibold">{nameOf(photo.who)}</span>
          <span className="block text-[12px] text-white/60 tabular-nums" suppressHydrationWarning>
            {format.number(at + 1)} / {format.number(photos.length)} · {format.listTime(photo.at)}
          </span>
        </span>
        {url && (
          <a href={url} download={`plan-photo-${at + 1}.jpg`} aria-label={t("common.save")} className={round}>
            <Download size={18} strokeWidth={2} aria-hidden />
          </a>
        )}
        {canDelete(photo) && (
          <button
            type="button"
            aria-label={t("common.delete")}
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onDelete(photo);
              setBusy(false);
            }}
            className={round}
            data-plan-photo-delete
          >
            <Trash2 size={18} strokeWidth={2} aria-hidden />
          </button>
        )}
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-[calc(env(safe-area-inset-bottom)+16px)]">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={photo.id} src={url} alt="" draggable={false} className="max-h-full max-w-full rounded-[6px] object-contain select-none" />
        ) : (
          <Spinner />
        )}
        <button type="button" onClick={() => step(-1)} disabled={at === 0} aria-label={t("chats.plan.photoPrev")} className={cn(round, "absolute start-3 top-1/2 -translate-y-1/2 max-md:hidden rtl:-scale-x-100")}>
          <ChevronLeft size={22} strokeWidth={2} aria-hidden />
        </button>
        <button type="button" onClick={() => step(1)} disabled={at === photos.length - 1} aria-label={t("chats.plan.photoNext")} className={cn(round, "absolute end-3 top-1/2 -translate-y-1/2 max-md:hidden rtl:-scale-x-100")}>
          <ChevronRight size={22} strokeWidth={2} aria-hidden />
        </button>
      </div>
    </motion.div>,
    document.body,
  );
}
