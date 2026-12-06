"use client";

// Music on a status update, as WhatsApp's: a song from the person's own files, and the fifteen seconds of it that play while
// the update is on screen. The sheet draws the song's loudness and a window over it to drag onto the part to play, which can
// be heard before it is added. The chosen stretch is cut in the browser and goes up sealed with the update (lib/media/music.ts);
// people who see the update hear it, with the song's name on the update.

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type Ref } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronRight, Music, Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import type { StatusMeta } from "@/lib/types";
import { useI18n } from "./i18n";
import { AutoHeight, Button, Sheet, Spinner, Switch, spring } from "./ui";
import { uploadBlob } from "./upload";
import { RecordMini } from "./status-place";
import { songArtwork } from "@/app/actions";

export const MUSIC_SECONDS = 15;
const PICK_MAX_BYTES = 60 * 1024 * 1024;
const WHOLE_MAX_BYTES = 12 * 1024 * 1024;

export interface MusicPick {
  file: File;
  title: string;
  start: number;
  duration: number;
  // The song's cover from its own tags (lib/media/music.ts, songTags), a small JPEG data URL; null when it has none.
  art?: string | null;
  // Whether its record shows on a text update (where it was placed), or only plays, with its name in the top bar.
  shown?: boolean;
}

const titleOf = (name: string) => name.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_]+/g, " ").trim().slice(0, 80) || "Music";

// Sends the picked stretch up (cut to its fifteen seconds where the browser can, else the whole file when it's small enough)
// and says where it is, for the update's sealed content.
export async function uploadMusic(pick: MusicPick, report: (f: number) => void): Promise<{ ok: true; music: NonNullable<StatusMeta["music"]> } | { ok: false; error: string }> {
  const { cutSong } = await import("@/lib/media/music");
  const cut = await cutSong(pick.file, pick.start, MUSIC_SECONDS);
  const blob = cut?.blob ?? (pick.file.size <= WHOLE_MAX_BYTES ? pick.file : null);
  if (!blob) return { ok: false, error: "music" };
  const id = crypto.randomUUID().replace(/-/g, "").slice(0, 24);
  const res = await uploadBlob(id, blob, { onProgress: report, encrypt: true });
  if (!res.ok) return { ok: false, error: res.error };
  return { ok: true, music: { src: `/media/${id}`, title: pick.title, start: cut ? 0 : pick.start, dur: Math.min(MUSIC_SECONDS, Math.max(1, pick.duration - pick.start)), ...(pick.art ? { art: pick.art } : {}) } };
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// The music on the update being made: its name, a tap to change it, and a cross to take it off.
// The ref goes on to its root, so AnimatePresence's popLayout can lift it out of the line as it goes.
export function MusicChip({ pick, light = false, onEdit, onRemove, ref }: { pick: MusicPick; light?: boolean; onEdit: () => void; onRemove: () => void; ref?: Ref<HTMLSpanElement> }) {
  const { t } = useI18n();
  return (
    <motion.span
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={spring}
      data-music-chip
      className={cn("inline-flex h-9 max-w-[240px] min-w-0 items-center rounded-full text-[13px] font-medium", light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18]" : "glass-dark text-white")}
    >
      <button type="button" onClick={onEdit} aria-label={t("status.music.change", { title: pick.title })} className="flex h-full min-w-0 items-center gap-1.5 ps-3 pe-1">
        {pick.art ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pick.art} alt="" className="size-5 shrink-0 rounded-[5px] object-cover" />
        ) : (
          <Music size={14} strokeWidth={2} className="shrink-0" />
        )}
        <span className="truncate">{pick.title}</span>
      </button>
      <button type="button" onClick={onRemove} aria-label={t("status.music.remove")} className="grid size-8 shrink-0 place-items-center rounded-full opacity-75 hover:opacity-100">
        <X size={14} strokeWidth={2} />
      </button>
    </motion.span>
  );
}

// Choosing the song and the stretch of it.
export function MusicSheet({ open, initial, onClose, onDone, placeable = false }: { open: boolean; initial: MusicPick | null; onClose: () => void; onDone: (pick: MusicPick) => void; placeable?: boolean }) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const [pick, setPick] = useState<MusicPick | null>(initial);
  const [shape, setShape] = useState<{ file: File; peaks: number[] } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const audio = useRef<HTMLAudioElement | null>(null);


  // Opening again starts from the music already on the update.
  const [seen, setSeen] = useState(false);
  if (open !== seen) {
    setSeen(open);
    if (open) {
      setPick(initial);
      setProblem(null);
    }
  }

  // The song's loudness, worked out once per file.
  useEffect(() => {
    if (!pick || shape?.file === pick.file) return;
    let alive = true;
    void import("@/lib/media/music")
      .then((m) => m.songShape(pick.file))
      .then((s) => alive && setShape({ file: pick.file, peaks: s.peaks }))
      .catch(() => alive && setShape({ file: pick.file, peaks: Array.from({ length: 96 }, (_, i) => 0.35 + 0.3 * Math.abs(Math.sin(i * 0.7))) }));
    return () => {
      alive = false;
    };
  }, [pick, shape]);

  // The song, for the preview, let go when another is picked or the sheet goes.
  const file = pick?.file;
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  // The preview plays the window and goes round it again until stopped.
  useEffect(() => {
    const a = audio.current;
    if (!a || !pick) return;
    if (!playing || !open) {
      a.pause();
      return;
    }
    a.currentTime = pick.start;
    void a.play().catch(() => setPlaying(false));
    let raf = 0;
    const tick = () => {
      setAt(a.currentTime);
      if (a.currentTime >= pick.start + MUSIC_SECONDS || a.ended) a.currentTime = pick.start;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, open, pick]);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setProblem(null);
    if (file.size > PICK_MAX_BYTES) return setProblem(t("status.music.tooBig"));
    setLoading(true);
    const duration = await new Promise<number>((resolve) => {
      const a = new Audio();
      a.preload = "metadata";
      a.onloadedmetadata = () => resolve(Number.isFinite(a.duration) ? a.duration : 0);
      a.onerror = () => resolve(0);
      a.src = URL.createObjectURL(file);
    });
    setLoading(false);
    if (!duration) return setProblem(t("status.music.unreadable"));
    // A song's best-known part is rarely its first seconds: the window starts a third of the way in, as a guess to move from.
    // It starts playing at once, so the part is heard as it is placed.
    setPick((was) => ({ file, title: titleOf(file.name), start: Math.max(0, Math.min(duration - MUSIC_SECONDS, duration / 3)), duration, art: null, shown: was?.shown ?? true }));
    setPlaying(true);
    // Its cover and tagged name, read from the file as it plays.
    // Its cover and tagged name, read from the file as it plays; a file with no cover of its own gets the song's cover from
    // the catalogue, by its name (songArtwork, through Parley's server).
    void import("@/lib/media/music")
      .then((m) => m.songTags(file))
      .then(async (tags) => {
        const title = tags.title?.slice(0, 80) || titleOf(file.name);
        setPick((p) => (p && p.file === file ? { ...p, art: tags.art, title } : p));
        if (tags.art) return;
        const art = await songArtwork(title, tags.artist ?? undefined);
        if (art) setPick((p) => (p && p.file === file && !p.art ? { ...p, art } : p));
      })
      .catch(() => {});
  };

  // Dragging the window along the song.
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const span = pick ? Math.min(1, MUSIC_SECONDS / pick.duration) : 0;
  const move = (e: ReactPointerEvent) => {
    const d = drag.current;
    const el = strip.current;
    if (!d || !el || !pick) return;
    const dx = (e.clientX - d.x) / el.clientWidth;
    const start = Math.max(0, Math.min(pick.duration - Math.min(MUSIC_SECONDS, pick.duration), d.start + dx * pick.duration));
    setPick({ ...pick, start });
  };

  const close = () => {
    setPlaying(false);
    onClose();
  };
  const peaks = shape && pick && shape.file === pick.file ? shape.peaks : null;
  const left = pick ? (pick.start / pick.duration) * 100 : 0;
  const played = pick && playing ? Math.max(0, Math.min(1, (at - pick.start) / MUSIC_SECONDS)) : 0;

  return (
    <Sheet open={open} onClose={close} title={t("status.music.title")} layer="z-[80]">
      <div className="flex flex-col gap-4 px-5 pb-6">
        <input ref={input} type="file" accept="audio/*" hidden onChange={(e) => void choose(e.target.files?.[0]).finally(() => (e.target.value = ""))} />
        {url && <audio ref={audio} src={url} preload="auto" />}
        {/* Choosing a song turns the card into the song itself: the one slides away as the other rises, and the sheet eases to its height. */}
        <AutoHeight>
        <AnimatePresence initial={false} mode="popLayout">
        {!pick ? (
          <motion.button
            key="choose"
            initial={{ opacity: 0, transform: "translateY(10px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            exit={{ opacity: 0, transform: "translateY(-10px)" }}
            transition={spring}
            type="button"
            onClick={() => input.current?.click()}
            className="glass flex w-full items-center gap-4 rounded-[22px] px-4 py-4 text-start transition-colors hover:bg-foreground/[0.065] active:scale-[0.99]"
          >
            {loading ? (
              <span aria-hidden className="grid size-12 shrink-0 place-items-center">
                <Spinner size={20} />
              </span>
            ) : (
              <RecordMini />
            )}
            <span className="min-w-0 flex-1 text-[16px] font-semibold">{t("status.music.choose")}</span>
            <ChevronRight size={18} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground rtl:-scale-x-100" />
          </motion.button>
        ) : (
          <motion.div key={`song-${pick.title}`} initial={{ opacity: 0, transform: "translateY(10px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(-10px)" }} transition={spring} className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <RecordMini title={pick.title} art={pick.art} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15.5px] font-semibold" data-music-title>{pick.title}</span>
                <span className="block text-[13px] text-muted-foreground tabular-nums">
                  {mmss(pick.start)} – {mmss(Math.min(pick.duration, pick.start + MUSIC_SECONDS))}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? t("status.music.stop") : t("status.music.listen")}
                className="metal grid size-11 shrink-0 place-items-center rounded-full transition-transform active:scale-[0.96]"
              >
                {playing ? <Pause size={18} strokeWidth={2.2} /> : <Play size={18} strokeWidth={2.2} className="ms-0.5" />}
              </button>
            </div>
            <div
              ref={strip}
              data-music-strip
              className="relative h-[68px] touch-none select-none rounded-[16px] bg-foreground/[0.05] px-2"
              onPointerDown={(e) => {
                if (!pick) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current = { x: e.clientX, start: pick.start };
                haptic("selection");
              }}
              onPointerMove={move}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              role="slider"
              aria-label={t("status.music.part")}
              aria-valuemin={0}
              aria-valuemax={Math.round(pick.duration)}
              aria-valuenow={Math.round(pick.start)}
              aria-valuetext={`${mmss(pick.start)} – ${mmss(Math.min(pick.duration, pick.start + MUSIC_SECONDS))}`}
              tabIndex={0}
              onKeyDown={(e) => {
                const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                setPick({ ...pick, start: Math.max(0, Math.min(pick.duration - MUSIC_SECONDS, pick.start + step)) });
              }}
            >
              <div aria-hidden className="flex size-full items-center gap-[2px]">
                {(peaks ?? Array.from({ length: 96 }, () => 0.12)).map((v, i, all) => {
                  const pos = i / all.length;
                  const inside = pos >= left / 100 && pos < left / 100 + span;
                  return (
                    // The song's shape grows up out of the line as soon as it is worked out, left to right.
                    <span
                      key={i}
                      className={cn("min-w-0 flex-1 rounded-full transition-[height,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", inside ? "bg-foreground" : "bg-foreground/20")}
                      style={{ height: `${Math.round(10 + v * 44)}px`, transitionDelay: peaks ? `${i * 4}ms, 0ms` : "0ms" }}
                    />
                  );
                })}
              </div>
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-1 rounded-[12px] ring-2 ring-foreground"
                style={{ left: `calc(${left}% + 4px)`, width: `calc(${span * 100}% - 8px)` }}
              >
                <AnimatePresence>
                  {playing && <motion.span key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-y-0 w-[2px] rounded-full bg-foreground" style={{ left: `${played * 100}%` }} />}
                </AnimatePresence>
              </span>
            </div>
            {/* Its record on the update, or the song with only its name in the top bar. */}
            {placeable && (
              <div className="flex items-center gap-3 rounded-[16px] bg-foreground/[0.05] px-4 py-3">
                <span className="min-w-0 flex-1 text-[15px] font-medium">{t("status.music.show")}</span>
                <Switch checked={pick.shown !== false} onChange={(v) => setPick({ ...pick, shown: v })} label={t("status.music.show")} />
              </div>
            )}
            {/* Another song takes the room its words need; adding it takes the rest, so neither wraps on a small phone. */}
            <div className="flex gap-2.5">
              <Button variant="glass" className="shrink-0 whitespace-nowrap" onClick={() => input.current?.click()}>
                {t("status.music.another")}
              </Button>
              <Button
                className="min-w-0 flex-1 whitespace-nowrap"
                onClick={() => {
                  setPlaying(false);
                  onDone(pick);
                }}
              >
                {t("status.music.add")}
              </Button>
            </div>
          </motion.div>
        )}
        </AnimatePresence>
        </AutoHeight>
        {problem && <p role="alert" className="px-1 text-[13px] text-(--danger)">{problem}</p>}
      </div>
    </Sheet>
  );
}
