"use client";

import { useEffect, useRef, useState, type TouchEvent as ReactTouchEvent } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowUp, Camera, Check, ChevronLeft, ChevronRight, Download, ImagePlus, Images, Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_MIDDLE_BYTES, PLAN_PHOTO_BYTES, PLAN_PHOTOS_EACH, PLAN_PHOTOS_MAX, PLAN_PHOTOS_PICK, PLAN_THUMB_BYTES } from "@/lib/plans";
import { takenAt } from "@/lib/media/taken";
import { useI18n } from "./i18n";
import { IrisSweep } from "./iris";
import { PhotoRow } from "./photo-row";
import { AutoHeight, Avatar, Button, Sheet, Spinner, Unfold, useLayer } from "./ui";
import { addPhoto, keepPhotoUrl, keptPhotoUrl, photoUrl, removePhoto } from "./plan-api";
import { TileHead, hueOf } from "./plan-parts";
import { PlanAlbum } from "./plan-album";
import { useAppMaybe } from "./provider";
import type { PlanPerson } from "./plan-live";
import type { Take } from "./plan-camera";

const PlanCamera = dynamic(() => import("./plan-camera").then((m) => m.PlanCamera), { ssr: false });

// A plan's photos: everyone who has answered adds theirs from the day, and everyone with the link sees them, in a grid and
// one at a time. Photos picked wait in a drawer first (the ones chosen, each with a way to take it back out, room for more,
// and how many more will fit), and go when Add is pressed. Each photo is made smaller in the browser that adds it (its details, a place among them, are left behind
// with the original), then sealed with the plan's key with a small copy for the grid, so the server keeps pictures it can't
// see (lib/server/plans.ts). Shown once the plan's time has come, or once there are photos.

type Photo = { id: string; who: string; at: number };
// A photo on its way up (`id` once the server has it, until the plan read again lists it).
type Pending = { tmp: string; url: string; id?: string };
// A photo picked and waiting in the drawer.
// `taken`: when, for one just taken with the camera here (one picked says so itself).
type Picked = { key: string; file: File; url: string; taken?: number };

// The picture in `file`, opened once, the right way up. Tried three ways, as phones hand over photos in more ways than one
// browser opens: with its own orientation read, plainly, and through an <img> (which some browsers open where the first two
// fail). A camera's HEIF photo is turned into a JPEG by the Android app as it is picked (ParleyChromeClient.java).
async function openPicture(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // Next way.
  }
  try {
    return await createImageBitmap(file);
  } catch {
    // Next way.
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return await createImageBitmap(img);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// `from` drawn at most `edge` pixels on its longer side.
function drawn(from: ImageBitmap | HTMLCanvasElement, edge: number): HTMLCanvasElement {
  const k = Math.min(1, edge / Math.max(from.width, from.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(from.width * k));
  canvas.height = Math.max(1, Math.round(from.height * k));
  const g = canvas.getContext("2d");
  if (!g) throw new Error("no canvas");
  g.imageSmoothingQuality = "high";
  g.drawImage(from, 0, 0, canvas.width, canvas.height);
  return canvas;
}

async function jpegOf(canvas: HTMLCanvasElement, quality: number): Promise<Uint8Array<ArrayBuffer>> {
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
  if (!blob) throw new Error("no jpeg");
  return new Uint8Array(await blob.arrayBuffer());
}

// The photo and its small copy, as small as they need to be to go: opened once, the photo drawn at 2560 (a whole phone screen tall, and more) and the small copy
// from that (a 12 or 50 megapixel camera photo was opened at full size four times over before, two at a time).
export async function prepare(file: File): Promise<{ full: Uint8Array<ArrayBuffer>; thumb: Uint8Array<ArrayBuffer>; middle?: Uint8Array<ArrayBuffer> }> {
  const bitmap = await openPicture(file);
  try {
    const big = drawn(bitmap, 2560);
    let full = await jpegOf(big, 0.86);
    if (full.byteLength > PLAN_PHOTO_BYTES - 64) full = await jpegOf(drawn(big, 2048), 0.8);
    const small = drawn(big, 360);
    let thumb = await jpegOf(small, 0.72);
    if (thumb.byteLength > PLAN_THUMB_BYTES - 64) thumb = await jpegOf(drawn(small, 240), 0.6);
    // Enough of it to find a face in ("Photos of me"), when that saves anything over the photo.
    const middle = Math.max(big.width, big.height) > 1100 ? await jpegOf(drawn(big, 1024), 0.74) : undefined;
    return { full, thumb, ...(middle && middle.byteLength < PLAN_MIDDLE_BYTES - 64 && middle.byteLength < full.byteLength * 0.7 ? { middle } : {}) };
  } finally {
    bitmap.close();
  }
}

// What a photo that couldn't be added was (its kind, size and the reason), for the server's log, so a phone's photos that
// fail can be told apart. Never the photo or its name, beyond the kind its name ends in.
function reportFailed(file: File, err: unknown) {
  const ext = /\.([A-Za-z0-9]{1,5})$/.exec(file.name)?.[1]?.toLowerCase() ?? "-";
  const line = `plan-photo failed type=${file.type || "-"} ext=${ext} size=${file.size} why=${String((err as Error)?.message ?? err).slice(0, 120)} ua=${navigator.userAgent.slice(0, 120)}`;
  void fetch("/api/screen-report", { method: "POST", body: line, credentials: "same-origin", keepalive: true }).catch(() => {});
}

function Thumb({ id, planKey, photo, preview, onOpen, onDelete }: { id: string; planKey: string; photo: Photo; preview: string | null; onOpen: () => void; onDelete?: () => void }) {
  const { t } = useI18n();
  // A photo this page sent is there from the first frame (`preview`); any other is fetched and opened.
  const [url, setUrl] = useState<string | null>(preview);
  const [shown, setShown] = useState(!!preview);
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
          className="absolute end-1 top-1 grid size-[22px] place-items-center rounded-full glass-clear text-white transition-[scale,background-color] after:absolute after:-inset-2 hover:bg-black/70 active:scale-90"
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
  makerPhoto,
  planTitle,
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
  makerPhoto?: string | null;
  planTitle?: string;
  isMaker: boolean;
  canAdd: boolean;
  signedIn: boolean;
  onChanged: () => void;
}) {
  const { t, format } = useI18n();
  const [pending, setPending] = useState<Pending[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const [album, setAlbum] = useState(false);
  const mineToo = useAppMaybe()?.state;
  const users = mineToo?.users;
  const [problem, setProblem] = useState<string | null>(null);
  // Taken off here and on their way off the server: gone from the grid at once.
  const [gone, setGone] = useState<string[]>([]);
  const pick = useRef<HTMLInputElement>(null);
  // The drawer of photos picked and not yet added (null while it is put away).
  const [picks, setPicks] = useState<Picked[] | null>(null);
  // Newest first, in the grid and one at a time alike.
  const ordered = [...photos].reverse().filter((p) => !gone.includes(p.id));
  // A photo just sent keeps the key of the tile it was sent from (`keys`), so the tile turns into it in place; its tile on
  // the way up goes once the plan read again lists it.
  const [keys, setKeys] = useState<Record<string, string>>({});
  const listed = new Set(photos.map((p) => p.id));
  const waiting = pending.filter((p) => !p.id || !listed.has(p.id));
  if (waiting.length !== pending.length) setPending(waiting);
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
  const mine = photos.filter((p) => p.who === me).length + waiting.length;
  const room = Math.max(0, Math.min(PLAN_PHOTOS_EACH - mine, PLAN_PHOTOS_MAX - photos.length - waiting.length));

  const add = async (picked: { file: File; taken?: number }[]) => {
    setProblem(null);
    // (A photo picked in the Android app can come with no type at all: it is tried, and a file that isn't a picture fails
    // to open and says so.)
    const list = picked.filter((p) => p.file.type.startsWith("image/") || p.file.type === "").slice(0, room);
    if (picked.length && !list.length) return;
    const items = list.map((p) => ({ ...p, tmp: `t${Math.random().toString(36).slice(2)}`, url: URL.createObjectURL(p.file) }));
    setPending((p) => [...p, ...items.map(({ tmp, url }) => ({ tmp, url }))]);
    setBatch((b) => (b && b.done < b.total ? { ...b, total: b.total + items.length } : { total: items.length, done: 0, shots: [] }));
    // Two at a time: quick on a good line, and kind to a slow one.
    const queue = [...items];
    const work = async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        const done = item;
        let prepared: Awaited<ReturnType<typeof prepare>> | null = null;
        try {
          prepared = await prepare(done.file);
        } catch (err) {
          reportFailed(done.file, err);
        }
        const out = prepared ? await addPhoto(id, planKey, prepared.thumb, prepared.full, signedIn, { middle: prepared.middle, taken: done.taken ?? (await takenAt(done.file)) }) : null;
        if (!prepared || !out?.ok) {
          setProblem(out && !out.ok && out.code === "full" ? t("chats.plan.photosFull") : t("chats.plan.photoFailed"));
          setPending((p) => p.filter((x) => x.tmp !== done.tmp));
          setBatch((b) => (b && b.total > 1 ? { ...b, total: b.total - 1 } : null));
          URL.revokeObjectURL(done.url);
          continue;
        }
        // Shown from what this page already has, not fetched back; and in the same place in the grid, the tile it was being
        // sent from turning into it (the same key), rather than one tile going and another coming.
        const thumb = URL.createObjectURL(new Blob([prepared.thumb], { type: "image/jpeg" }));
        keepPhotoUrl(out.value.id, true, thumb);
        setBatch((b) => b && { ...b, done: b.done + 1, shots: b.shots.length < 3 ? [...b.shots, thumb] : b.shots });
        keepPhotoUrl(out.value.id, false, URL.createObjectURL(new Blob([prepared.full], { type: "image/jpeg" })));
        const sent = out.value.id;
        setKeys((k) => ({ ...k, [sent]: done.tmp }));
        setPending((p) => p.map((x) => (x.tmp === done.tmp ? { ...x, id: sent } : x)));
        onChanged();
      }
    };
    await Promise.all([work(), work()]);
  };

  // Into the drawer: pictures only, and no more than fit (so many at a time, and the room this person and the plan have left).
  // (A photo picked in the Android app can come with no type at all: it is taken, and one that isn't a picture fails to
  // open and says so.)
  const cap = Math.min(room, PLAN_PHOTOS_PICK);
  const takeIn = (files: File[]) => {
    const list = files.filter((f) => f.type.startsWith("image/") || f.type === "");
    if (!list.length) return;
    setProblem(null);
    setPicks((now) => {
      const have = now ?? [];
      return [...have, ...list.slice(0, Math.max(0, cap - have.length)).map((file) => ({ key: `p${Math.random().toString(36).slice(2)}`, file, url: URL.createObjectURL(file) }))];
    });
  };
  const [camera, setCamera] = useState(false);
  const takeAll = (takes: Take[]) => {
    setCamera(false);
    setPicks((now) => [...(now ?? []), ...takes].slice(0, cap));
  };
  const putAway = () => {
    for (const p of picks ?? []) URL.revokeObjectURL(p.url);
    setPicks(null);
  };
  const sendPicks = () => {
    const chosen = (picks ?? []).map(({ file, taken }) => ({ file, taken }));
    putAway();
    void add(chosen);
  };

  // What is going up now, for the pill: how many of how many are there. It keeps the photos a moment once the last is, then goes.
  const [batch, setBatch] = useState<{ total: number; done: number; shots: string[] } | null>(null);
  const over = !!batch && batch.done >= batch.total;
  useEffect(() => {
    if (!over) return;
    const id = window.setTimeout(() => setBatch(null), 2600);
    return () => window.clearTimeout(id);
  }, [over]);

  const adding = canAdd && room > 0;
  if (ordered.length === 0 && waiting.length === 0 && !adding) return null;
  const tile = { initial: { opacity: 0, scale: 0.92 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.92 }, transition: { type: "spring" as const, stiffness: 520, damping: 40 } };
  return (
    <section className="plan-glass flex flex-col gap-3.5 rounded-[28px] px-4 py-[18px]" aria-labelledby="plan-photos" data-plan-photos>
      <TileHead
        id="plan-photos"
        icon={Images}
        className="px-1"
        end={
          ordered.length > 1 ? (
            <button type="button" onClick={() => setAlbum(true)} className="inline-flex h-8 items-center gap-1 rounded-full glass-tile ps-3 pe-2 text-[13px] font-semibold tabular-nums transition-[background-color,scale] hover:bg-foreground/[0.1] active:scale-95" data-plan-album-open>
              {t("chats.plan.albumOpen", { count: format.number(ordered.length) })} <ChevronRight size={15} strokeWidth={2.2} aria-hidden className="rtl:-scale-x-100" />
            </button>
          ) : ordered.length > 0 ? (
            <span className="text-[13px] font-medium text-muted-foreground tabular-nums">{format.number(ordered.length)}</span>
          ) : undefined
        }
      >
        {t("chats.plan.photos")}
      </TileHead>
      <AutoHeight>
        <div className="grid grid-cols-3 gap-1.5">
          {adding && (
            <button
              type="button"
              onClick={() => {
                setProblem(null);
                setPicks((now) => now ?? []);
              }}
              className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[12px] bg-foreground/[0.05] text-[12.5px] font-semibold text-foreground/80 shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--foreground)_14%,transparent)] transition-[background-color,scale] hover:bg-foreground/[0.08] active:scale-[0.97]"
              data-plan-add-photos
            >
              <ImagePlus size={22} strokeWidth={1.7} aria-hidden />
              {t("chats.plan.addPhotos")}
            </button>
          )}
          <AnimatePresence initial={false} mode="popLayout">
            {waiting.map((p) => (
              <motion.div key={p.tmp} layout="position" {...tile} className="relative aspect-square overflow-hidden rounded-[12px] bg-foreground/[0.06]" data-plan-photo-pending>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" className={cn("size-full object-cover transition-opacity duration-300", p.id ? "opacity-100" : "opacity-60")} />
                <span className={cn("absolute inset-0 grid place-items-center transition-opacity duration-200", p.id && "opacity-0")}>
                  <Spinner />
                </span>
              </motion.div>
            ))}
            {ordered.map((photo, i) => (
              <motion.div key={keys[photo.id] ?? photo.id} layout="position" {...tile}>
                <Thumb id={id} planKey={planKey} photo={photo} preview={keptPhotoUrl(photo.id, true)} onOpen={() => setOpen(i)} onDelete={canDelete(photo) ? () => void drop(photo) : undefined} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </AutoHeight>
      <AnimatePresence initial={false}>
        {batch && (
          <Unfold key="up">
            <UploadPill {...batch} />
          </Unfold>
        )}
      </AnimatePresence>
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
          takeIn(files);
        }}
        data-plan-photo-input
      />
      {/* The drawer: what was picked, three across, each with its way back out; a tile to pick more while more fit; and Add. */}
      <Sheet
        open={picks !== null}
        onClose={putAway}
        title={t("chats.plan.addPhotos")}
        description={t("chats.plan.photosRoom", { count: Math.max(0, room - (picks?.length ?? 0)) })}
        layer="z-[60]"
        className="invite-sheet"
      >
        <div className="flex flex-col gap-4 px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] md:px-5" data-plan-picks>
          <div className="grid grid-cols-3 gap-1.5">
            <AnimatePresence initial={false} mode="popLayout">
              {(picks ?? []).map((p) => (
                <motion.div key={p.key} layout="position" {...tile} className="relative aspect-square overflow-hidden rounded-[14px] bg-foreground/[0.06]" data-plan-pick>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" draggable={false} className="size-full object-cover" />
                  <button
                    type="button"
                    aria-label={t("calls.remove.remove")}
                    onClick={() => {
                      URL.revokeObjectURL(p.url);
                      setPicks((now) => (now ?? []).filter((x) => x.key !== p.key));
                    }}
                    className="absolute end-1.5 top-1.5 grid size-6 place-items-center rounded-full glass-clear text-white transition-[scale,background-color] after:absolute after:-inset-2 hover:bg-black/70 active:scale-90"
                    data-plan-pick-x
                  >
                    <X size={13} strokeWidth={2.8} aria-hidden />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {(picks?.length ?? 0) < cap && (
              <button
                type="button"
                onClick={() => pick.current?.click()}
                className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[14px] bg-white/8 text-[13px] font-semibold shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.16)] transition-[background-color,scale] hover:bg-white/12 active:scale-[0.97]"
                data-plan-pick-more
              >
                {picks?.length ? <Plus size={22} strokeWidth={1.9} aria-hidden /> : <Images size={22} strokeWidth={1.8} aria-hidden />}
                {t(picks?.length ? "chats.plan.photosMore" : "chats.plan.photos")}
              </button>
            )}
            {(picks?.length ?? 0) < cap && (
              <button
                type="button"
                onClick={() => setCamera(true)}
                className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-[14px] bg-white/8 text-[13px] font-semibold shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.16)] transition-[background-color,scale] hover:bg-white/12 active:scale-[0.97]"
                data-plan-pick-camera
              >
                <Camera size={22} strokeWidth={1.8} aria-hidden />
                {t("media.attach.camera")}
              </button>
            )}
          </div>
          <Button onClick={sendPicks} disabled={!picks?.length} className="w-full gap-2.5" data-plan-picks-send>
            {t("chats.plan.addPhotos")}
            {!!picks?.length && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-black/14 px-1.5 text-[13px] tabular-nums">{format.number(picks.length)}</span>}
          </Button>
        </div>
      </Sheet>
      {picks !== null && <PlanCamera open={camera} room={Math.max(1, cap - picks.length)} onClose={() => setCamera(false)} onDone={takeAll} />}
      <PlanAlbum
        open={album}
        onClose={() => setAlbum(false)}
        planId={id}
        planKey={planKey}
        title={planTitle || t("chats.plan.album")}
        photos={ordered}
        nameOf={(who) => (who === me ? t("common.you") : (people.find((p) => p.who === who)?.answer.name ?? "?"))}
        fullOf={(who) => people.find((p) => p.who === who)?.answer.name ?? (who === mineToo?.me.id ? mineToo.me.name : "?")}
        hueOf={(who) => (who === makerId ? makerHue : hueOf(who))}
        photoOf={(who) => (mineToo && who === mineToo.me.id ? mineToo.me.photo : users?.[who]?.photo) || (who === makerId && makerPhoto) || undefined}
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
    const keep = (of: string, u: string | null, full: boolean) => {
      if (live && u) setGot((g) => (g[of]?.full ? g : { ...g, [of]: { url: u, full } }));
    };
    // The one showing, and the ones either side, ready for a swipe.
    for (const n of [at, at - 1, at + 1]) {
      const one = photos[n]?.id;
      if (!one) continue;
      void photoUrl(id, planKey, one, true).then((u) => keep(one, u, false));
      void photoUrl(id, planKey, one, false).then((u) => keep(one, u, true));
    }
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
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) onClose();
  };
  const round = "grid size-10 place-items-center rounded-full glass-clear text-white transition-[background-color,scale] hover:bg-white/20 active:scale-[0.92] disabled:opacity-30";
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
      className="fixed inset-0 z-[70] flex flex-col bg-black text-white outline-none"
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
      <div className="relative flex min-h-0 flex-1 items-center justify-center pb-[calc(env(safe-area-inset-bottom)+16px)]">
        <PhotoRow ids={photos.map((p) => p.id)} at={at} onAt={onAt}>
          {(one) =>
            got[one] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={got[one].url} alt="" draggable={false} className="max-h-full max-w-full rounded-[6px] object-contain select-none" />
            ) : (
              <Spinner />
            )
          }
        </PhotoRow>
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

// Photos on their way up: a ring that fills as each lands, how many of how many, and once the last is there a light passes over and
// the pill holds the photos themselves for a moment.
function UploadPill({ total, done, shots }: { total: number; done: number; shots: string[] }) {
  const { t, format } = useI18n();
  const all = done >= total;
  const share = Math.min(1, (done + (all ? 0 : 0.12)) / Math.max(1, total));
  const swap = { initial: { opacity: 0, scale: 0.9, filter: "blur(8px)" }, animate: { opacity: 1, scale: 1, filter: "blur(0px)" }, exit: { opacity: 0, scale: 0.94, filter: "blur(8px)" }, transition: { duration: 0.36, ease: [0.45, 0.05, 0.25, 1] } } as const;
  return (
    <div className="relative h-16 overflow-hidden rounded-full bg-foreground/[0.12]" role="status" data-plan-uploading>
      <AnimatePresence initial={false}>
        {all ? (
          <motion.div key="there" {...swap} transition={{ ...swap.transition, delay: 0.22 }} className="absolute inset-0 flex items-center gap-3.5 ps-3 pe-5">
            <span className="flex shrink-0 -space-x-2.5 rtl:space-x-reverse">
              {shots.map((s, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={s} src={s} alt="" className="size-10 rounded-[13px] object-cover" style={{ rotate: `${(i - 1) * 3}deg`, zIndex: 3 - i }} />
              ))}
            </span>
            <span className="min-w-0 flex-1 truncate text-[16px] font-semibold">{t("thread.preview.photos", { count: total })}</span>
            <Check size={20} strokeWidth={2.4} aria-hidden />
          </motion.div>
        ) : (
          <motion.div key="up" {...swap} className="absolute inset-0 flex items-center gap-3.5 ps-3 pe-5">
            <span className="relative grid size-10 shrink-0 place-items-center">
              <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden className="absolute inset-0 -rotate-90">
                <circle cx={20} cy={20} r={17} opacity={0.2} />
                <circle cx={20} cy={20} r={17} strokeLinecap="round" pathLength={1} strokeDasharray={1} style={{ strokeDashoffset: 1 - share, transition: "stroke-dashoffset 520ms cubic-bezier(0.45,0.05,0.25,1)" }} />
              </svg>
              <ArrowUp size={18} strokeWidth={2.2} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[16px] leading-5 font-semibold">{t("media.sending.photos", { count: total })}</span>
              <span className="block text-[13px] leading-[17px] text-muted-foreground tabular-nums">
                {format.number(done)} / {format.number(total)}
              </span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      <IrisSweep play={all} />
    </div>
  );
}
