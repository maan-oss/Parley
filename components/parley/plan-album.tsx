"use client";

// A plan's photos as an album, over the whole screen, after the trip-album reference Maan sent, in three steps:
//
// 1. Gathering. The plan's name lies huge and faint behind; its photos float scattered, tilted in depth, each over a soft
//    glow of its own colours, and the people who took them sit round the edge. Holding the pill (or the photos) pulls them
//    one after another into a puffy three-by-three square in the middle while "N are in one album so far" climbs. Once all
//    are in, the lines below change to how many photos over how many days, and who shot the most, and the pill opens it.
// 2. By person: a grey card each, newest first, with when and how many at the top, their name, and their photos fanned out
//    like a hand of cards running off the card's foot.
// 3. One person's: their photos one at a time, big, the next leaning away at the edge; under it the time it was taken in a
//    black tag over a ruler of ticks, one tick a photo spaced by time, to scrub through. A photo tapped grows to the whole
//    screen and back.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronLeft, ChevronRight, Clock, Images, X } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { useI18n } from "./i18n";
import { Avatar, useLayer, useMounted, useReduceMotion } from "./ui";
import { keptPhotoUrl, photoUrl } from "./plan-api";
import { RollingText } from "./plan-expense";

export type AlbumPhoto = { id: string; who: string; at: number };

// Small copies (and, asked for, full ones), fetched once and kept for the album's life.
function usePhotoUrls(planId: string, planKey: string, photos: AlbumPhoto[], small: boolean) {
  const [urls, setUrls] = useState<Record<string, string>>(() => Object.fromEntries(photos.map((p) => [p.id, keptPhotoUrl(p.id, small) ?? ""]).filter(([, u]) => u)));
  const ids = photos.map((p) => p.id).join(",");
  useEffect(() => {
    let live = true;
    for (const p of photos)
      void photoUrl(planId, planKey, p.id, small).then((u) => {
        if (live && u) setUrls((m) => (m[p.id] === u ? m : { ...m, [p.id]: u }));
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, planKey, ids, small]);
  return urls;
}

// A steady pseudo-random number for a photo, so its place in the scatter stays put between renders.
function seeded(id: string, n: number): number {
  let h = 2166136261 ^ n;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

type Stage = { kind: "gather" } | { kind: "people" } | { kind: "person"; who: string };
type Who = { nameOf: (w: string) => string; hueOf: (w: string) => number; photoOf: (w: string) => string | undefined };

export function PlanAlbum({
  open,
  onClose,
  planId,
  planKey,
  title,
  photos,
  nameOf,
  hueOf,
  photoOf = () => undefined,
}: {
  open: boolean;
  onClose: () => void;
  planId: string;
  planKey: string;
  title: string;
  photos: AlbumPhoto[];
  nameOf: (who: string) => string;
  hueOf: (who: string) => number;
  photoOf?: (who: string) => string | undefined;
}) {
  const mounted = useMounted();
  const reduce = useReduceMotion();
  const [stage, setStage] = useState<Stage>({ kind: "gather" });
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setStage({ kind: "gather" });
  }
  const back = () => {
    if (stage.kind === "person") setStage({ kind: "people" });
    else onClose();
  };
  useLayer(open, back);
  const who: Who = { nameOf, hueOf, photoOf };
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="album"
          role="dialog"
          aria-label={title}
          data-plan-album
          className="fixed inset-0 z-[55] flex flex-col overflow-hidden bg-[#f3f3f6] text-[#111114] dark:bg-[#0e0e11] dark:text-white"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
          transition={{ type: "spring", visualDuration: 0.38, bounce: 0.06 }}
        >
          <LayoutGroup>
            <AnimatePresence mode="popLayout" initial={false}>
              {stage.kind === "gather" ? (
                <Gather key="gather" planId={planId} planKey={planKey} title={title} photos={photos} who={who} onClose={onClose} onDone={() => setStage({ kind: "people" })} />
              ) : stage.kind === "people" ? (
                <People key="people" planId={planId} planKey={planKey} title={title} photos={photos} who={who} onBack={() => setStage({ kind: "gather" })} onOpen={(w) => setStage({ kind: "person", who: w })} />
              ) : (
                <Person key={`p:${stage.who}`} planId={planId} planKey={planKey} who={stage.who} photos={photos.filter((p) => p.who === stage.who).sort((a, b) => a.at - b.at)} nameOf={nameOf} onBack={() => setStage({ kind: "people" })} />
              )}
            </AnimatePresence>
          </LayoutGroup>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

const plainKey = "grid size-10 place-items-center rounded-full text-current transition-[background-color,scale] hover:bg-black/[0.05] active:scale-[0.9] dark:hover:bg-white/[0.08]";

// A white chip in a sentence ("[84] photos over [5 days]").
function Chip({ children }: { children: ReactNode }) {
  return <span className="inline-flex h-[30px] items-center gap-1.5 rounded-full bg-white px-2.5 align-middle text-[15px] font-semibold text-[#111114] shadow-[0_2px_10px_-3px_rgb(0_0_0/0.14)] dark:bg-white/[0.1] dark:text-white">{children}</span>;
}

// A sentence from a translation with chips in it: the translation is given markers for its placeholders and split on them,
// so each language keeps its own word order.
function Sentence({ text, parts }: { text: string; parts: Record<string, ReactNode> }) {
  const bits = text.split(/\u0001(\w)/);
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[15px] text-black/40 dark:text-white/45">
      {bits.map((b, i) => (i % 2 ? <span key={i}>{parts[b]}</span> : b.trim() ? <span key={i}>{b.trim()}</span> : null))}
    </p>
  );
}

function Faces({ ids, who, size = 18 }: { ids: string[]; who: Who; size?: number }) {
  return (
    <span className="flex -space-x-1.5">
      {ids.slice(0, 4).map((w) => (
        <span key={w} className="rounded-full ring-[1.5px] ring-white dark:ring-[#222]">
          <Avatar name={who.nameOf(w)} hue={who.hueOf(w)} photo={who.photoOf(w)} size={size} />
        </span>
      ))}
    </span>
  );
}

// "5 days", in the person's language with its own plural, from the browser's own unit names.
function dayCount(locale: string, n: number): string {
  try {
    return new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" }).format(n);
  } catch {
    return String(n);
  }
}

// ---------- 1. Gathering ----------

const GRID = 3;

function Gather({ planId, planKey, title, photos, who, onClose, onDone }: { planId: string; planKey: string; title: string; photos: AlbumPhoto[]; who: Who; onClose: () => void; onDone: () => void }) {
  const { t, format, locale } = useI18n();
  const reduce = useReduceMotion();
  // Up to 9 tiles show; the count runs through every photo.
  const tiles = photos.slice(0, GRID * GRID);
  const urls = usePhotoUrls(planId, planKey, tiles, true);
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 390, h: 520 });
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const total = photos.length;
  const [gathered, setGathered] = useState(0);
  const holding = useRef(false);
  const timer = useRef(0);
  const all = gathered >= total;
  const tilesIn = Math.min(tiles.length, Math.ceil((gathered / Math.max(1, total)) * tiles.length));
  const step = () => {
    if (!holding.current) return;
    setGathered((g) => {
      // Faster as it goes: several at a time in a big album.
      const by = Math.max(1, Math.round(total / 40));
      const next = Math.min(total, g + by);
      if (next > g) haptic("light");
      if (next < total) timer.current = window.setTimeout(step, Math.max(30, 140 - next * 5));
      else {
        haptic("success");
        holding.current = false;
      }
      return next;
    });
  };
  const hold = () => {
    if (all) return onDone();
    holding.current = true;
    window.clearTimeout(timer.current);
    step();
  };
  const release = () => {
    holding.current = false;
    window.clearTimeout(timer.current);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const people = useMemo(() => [...new Set(photos.map((p) => p.who))], [photos]);
  const counts = people.map((w) => ({ who: w, n: photos.filter((p) => p.who === w).length })).sort((a, b) => b.n - a.n);
  const days = photos.length ? Math.max(1, Math.round((Math.max(...photos.map((p) => p.at)) - Math.min(...photos.map((p) => p.at))) / 86_400_000) + 1) : 0;
  // The square in the middle.
  const cell = Math.max(44, Math.min(62, (box.w - 170) / GRID));
  const gap = 7;
  const gridW = GRID * cell + (GRID - 1) * gap;
  const midY = box.h * 0.47;
  const gx0 = box.w / 2 - gridW / 2;
  const gy0 = midY - gridW / 2;
  const ring = Math.min(box.w / 2 - 36, gridW / 2 + 62);
  const progress = gathered / Math.max(1, total);
  const M = "\u0001";
  return (
    <motion.div className="relative flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.3 }}>
      <div className="relative z-10 flex shrink-0 items-center px-3 pt-[calc(env(safe-area-inset-top)+8px)]">
        <button type="button" aria-label={t("common.close")} onClick={onClose} className={plainKey}>
          <X size={20} strokeWidth={2.2} aria-hidden />
        </button>
        <p className="min-w-0 flex-1 truncate text-center text-[16px] font-semibold">{t("chats.plan.albumTitle")}</p>
        <span className="size-10" />
      </div>
      {/* The plan's name, huge and faint, behind everything. */}
      <p aria-hidden dir="auto" className="pointer-events-none absolute inset-x-0 top-[calc(env(safe-area-inset-top)+46px)] truncate px-2 text-center text-[76px] leading-none font-black tracking-[-0.05em] text-black/[0.05] blur-[1.5px] dark:text-white/[0.05]">
        {title}
      </p>
      <div ref={stage} className="relative min-h-0 flex-1 touch-none select-none [perspective:800px]" onPointerDown={hold} onPointerUp={release} onPointerCancel={release} onPointerLeave={release} data-album-stage>
        {/* The white glow the square sits in, growing as it fills. */}
        <motion.span aria-hidden className="pointer-events-none absolute rounded-full bg-white blur-[40px] dark:bg-white/15" style={{ left: box.w / 2 - gridW * 0.9, top: midY - gridW * 0.9, width: gridW * 1.8, height: gridW * 1.8 }} animate={{ opacity: 0.2 + progress * 0.8, scale: 0.7 + progress * 0.3 }} />
        {tiles.map((p, i) => {
          const r1 = seeded(p.id, 1);
          const r2 = seeded(p.id, 2);
          const r3 = seeded(p.id, 3);
          const size = 64 + r3 * 30;
          // Scattered on a loose ring round the middle.
          const a = (i / tiles.length) * Math.PI * 2 + r1 * 0.5;
          const d = 0.16 + r2 * 0.2;
          const sx = Math.max(10, Math.min(box.w - size - 10, box.w / 2 + Math.cos(a) * box.w * d * 1.3 - size / 2));
          const sy = Math.max(10, Math.min(box.h - size - 10, midY + Math.sin(a) * box.h * d * 1.1 - size / 2));
          const gx = gx0 + (i % GRID) * (cell + gap);
          const gy = gy0 + Math.floor(i / GRID) * (cell + gap);
          const inGrid = i < tilesIn;
          const url = urls[p.id];
          return (
            <motion.div
              key={p.id}
              className="absolute top-0 left-0 will-change-transform"
              initial={false}
              animate={
                inGrid
                  ? { x: gx, y: gy, width: cell, height: cell, rotateX: 0, rotateY: 0, rotateZ: 0 }
                  : { x: sx, y: sy, width: size, height: size, rotateX: (r1 - 0.5) * 46, rotateY: (r2 - 0.5) * 56, rotateZ: (r3 - 0.5) * 26 }
              }
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: inGrid ? 210 : 110, damping: inGrid ? 20 : 13, mass: 0.8 }}
              style={{ transformStyle: "preserve-3d" }}
              data-album-tile={inGrid ? "in" : "out"}
            >
              {/* Its own colours, blurred, as a glow under it. */}
              {url && (
                <motion.img
                  src={url}
                  alt=""
                  aria-hidden
                  draggable={false}
                  className="absolute inset-0 size-full rounded-[22%] object-cover blur-[16px]"
                  animate={{ opacity: inGrid ? 0 : 0.75, y: inGrid ? 0 : 12, scale: inGrid ? 0.8 : 0.95 }}
                />
              )}
              <motion.span className="relative block size-full overflow-hidden bg-black/[0.06] shadow-[0_14px_26px_-12px_rgb(0_0_0/0.45)]" animate={{ borderRadius: inGrid ? cell * 0.27 : size * 0.22 }} transition={{ duration: 0.3 }}>
                {url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={url} alt="" draggable={false} className="size-full object-cover" />
                )}
                {/* A pillow's light: bright top edge, shade underneath. */}
                <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0_2px_1.5px_rgb(255_255_255/0.55),inset_0_-5px_10px_rgb(0_0_0/0.28),inset_0_0_0_0.5px_rgb(0_0_0/0.12)]" />
              </motion.span>
            </motion.div>
          );
        })}
        {/* The people round the edge: up, left, right, down for four; more spread round. */}
        {people.slice(0, 8).map((w, i, list) => {
          const a = -Math.PI / 2 + (i / Math.max(1, list.length)) * Math.PI * 2;
          const R = ring - progress * 8;
          return (
            <motion.div
              key={w}
              className="pointer-events-none absolute top-0 left-0 z-10 flex w-[64px] flex-col items-center"
              initial={false}
              animate={{ x: box.w / 2 + Math.cos(a) * R - 32, y: midY + Math.sin(a) * R - 26 }}
              transition={{ type: "spring", stiffness: 140, damping: 18 }}
            >
              <span className="rounded-full shadow-[0_8px_18px_-8px_rgb(0_0_0/0.45)] ring-[3px] ring-white dark:ring-[#222]">
                <Avatar name={who.nameOf(w)} hue={who.hueOf(w)} photo={who.photoOf(w)} size={42} />
              </span>
              <span className="relative -mt-1.5 max-w-full truncate rounded-full bg-white px-1.5 py-[1px] text-[10px] font-semibold text-[#111] shadow-[0_2px_6px_-2px_rgb(0_0_0/0.25)] dark:bg-[#222] dark:text-white">{who.nameOf(w)}</span>
            </motion.div>
          );
        })}
      </div>
      <div className="flex shrink-0 flex-col items-center gap-3.5 px-5 pb-[calc(env(safe-area-inset-bottom)+22px)]">
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            hold();
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={release}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (all) onDone();
              else setGathered(total);
            }
          }}
          className="flex h-11 items-center gap-1 rounded-full bg-white px-5 text-[14.5px] font-semibold text-[#111] shadow-[0_6px_20px_-6px_rgb(0_0_0/0.22)] transition-transform select-none active:scale-[0.96] dark:bg-white/[0.12] dark:text-white"
          data-album-gather
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={all ? "all" : gathered ? "going" : "hold"} className="flex items-center gap-1" initial={{ opacity: 0, y: 10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}>
              {all ? (
                <>
                  {t("chats.plan.albumSeeAll", { count: format.number(total) })} <ChevronRight size={16} strokeWidth={2.4} aria-hidden className="rtl:-scale-x-100" />
                </>
              ) : gathered ? (
                t("chats.plan.albumGathering")
              ) : (
                t("chats.plan.albumHold")
              )}
            </motion.span>
          </AnimatePresence>
        </button>
        <div className="flex min-h-[72px] flex-col items-center gap-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {all ? (
              <motion.div key="done" className="flex flex-col items-center gap-2" initial={{ opacity: 0, y: 10, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ delay: 0.15 }}>
                <Sentence
                  text={t("chats.plan.albumLine3", { photos: `${M}p`, days: `${M}d` })}
                  parts={{
                    p: (
                      <Chip>
                        <Images size={15} strokeWidth={2.2} aria-hidden /> {format.number(total)}
                      </Chip>
                    ),
                    d: <Chip>{dayCount(locale, days)}</Chip>,
                  }}
                />
                {counts[0] && (
                  <Sentence
                    text={t("chats.plan.albumLine4", { name: `${M}n`, count: `${M}c` })}
                    parts={{
                      n: (
                        <Chip>
                          <Avatar name={who.nameOf(counts[0].who)} hue={who.hueOf(counts[0].who)} photo={who.photoOf(counts[0].who)} size={18} /> {who.nameOf(counts[0].who)}
                        </Chip>
                      ),
                      c: <Chip>{format.number(counts[0].n)}</Chip>,
                    }}
                  />
                )}
              </motion.div>
            ) : (
              <motion.div key="going" className="flex flex-col items-center gap-2" exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}>
                <Sentence
                  text={t("chats.plan.albumLine1", { friends: `${M}f`, photos: `${M}p` })}
                  parts={{
                    f: (
                      <Chip>
                        <Faces ids={people} who={who} /> {format.number(people.length)}
                      </Chip>
                    ),
                    p: (
                      <Chip>
                        <Images size={15} strokeWidth={2.2} aria-hidden /> {format.number(total)}
                      </Chip>
                    ),
                  }}
                />
                <Sentence
                  text={t("chats.plan.albumLine2", { count: `${M}c` })}
                  parts={{
                    c: (
                      <Chip>
                        <RollingText text={format.number(gathered)} />
                      </Chip>
                    ),
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

// ---------- 2. By person ----------

function People({ planId, planKey, title, photos, who, onBack, onOpen }: { planId: string; planKey: string; title: string; photos: AlbumPhoto[]; who: Who; onBack: () => void; onOpen: (who: string) => void }) {
  const { t, format } = useI18n();
  const urls = usePhotoUrls(planId, planKey, photos, true);
  const groups = useMemo(() => {
    const by = new Map<string, AlbumPhoto[]>();
    for (const p of photos) by.set(p.who, [...(by.get(p.who) ?? []), p]);
    return [...by].map(([w, list]) => ({ who: w, list: list.sort((a, b) => b.at - a.at) })).sort((a, b) => b.list[0].at - a.list[0].at);
  }, [photos]);
  return (
    <motion.div className="flex min-h-0 flex-1 flex-col bg-white dark:bg-[#0e0e11]" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30, filter: "blur(6px)" }} transition={{ type: "spring", visualDuration: 0.42, bounce: 0.1 }}>
      <div className="flex shrink-0 items-center px-3 pt-[calc(env(safe-area-inset-top)+8px)]">
        <button type="button" aria-label={t("common.back")} onClick={onBack} className={plainKey}>
          <ChevronLeft size={24} strokeWidth={2} aria-hidden className="rtl:-scale-x-100" />
        </button>
      </div>
      <div className="shrink-0 pb-3 text-center">
        <p dir="auto" className="truncate px-6 text-[20px] font-bold tracking-[-0.02em]">
          {title}
        </p>
        <p className="text-[13px] text-black/40 dark:text-white/45">{t("chats.plan.albumSub", { count: format.number(photos.length), people: format.number(groups.length) })}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-[calc(env(safe-area-inset-bottom)+24px)]" data-album-people>
        {groups.map((g, gi) => (
          <motion.button
            key={g.who}
            type="button"
            onClick={() => onOpen(g.who)}
            className="relative mb-2.5 flex h-[236px] w-full flex-col overflow-hidden rounded-[26px] bg-[#f0f0f3] px-4 pt-3 text-center transition-transform active:scale-[0.985] dark:bg-white/[0.06]"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", visualDuration: 0.5, bounce: 0.14, delay: 0.05 + gi * 0.06 }}
            data-album-person={g.who}
          >
            <span className="flex items-center justify-between text-[12px] font-medium text-black/55 dark:text-white/55">
              <span className="flex items-center gap-1">
                <Clock size={12} strokeWidth={2.4} aria-hidden /> {format.dayLabel(g.list[0].at)}
              </span>
              <span className="flex items-center gap-1 tabular-nums">
                <Images size={12} strokeWidth={2.4} aria-hidden /> {format.number(g.list.length)}
              </span>
            </span>
            <span dir="auto" className="mt-1 block truncate text-[19px] font-bold tracking-[-0.02em]">
              {who.nameOf(g.who)}
            </span>
            {/* A fan of their newest three, standing on the card's foot and running off it. */}
            <span className="absolute inset-x-0 -bottom-7 flex h-[150px] items-end justify-center [perspective:600px]">
              {g.list.slice(0, 3).map((p, i, arr) => {
                const off = i - (arr.length - 1) / 2;
                return (
                  <motion.span
                    key={p.id}
                    layoutId={`album-${p.id}`}
                    className="absolute bottom-0 h-[150px] w-[104px] overflow-hidden rounded-[14px] bg-black/10 shadow-[0_14px_24px_-12px_rgb(0_0_0/0.5)] ring-[2.5px] ring-white dark:ring-white/80"
                    style={{ x: off * 82, rotateY: off * -24, rotateZ: off * 3, zIndex: 3 - Math.abs(Math.round(off)) }}
                  >
                    {urls[p.id] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={urls[p.id]} alt="" draggable={false} className="size-full object-cover" />
                    )}
                  </motion.span>
                );
              })}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

// ---------- 3. One person's, one at a time ----------

function Person({ planId, planKey, who, photos, nameOf, onBack }: { planId: string; planKey: string; who: string; photos: AlbumPhoto[]; nameOf: (w: string) => string; onBack: () => void }) {
  const { t, format, locale } = useI18n();
  const reduce = useReduceMotion();
  const small = usePhotoUrls(planId, planKey, photos, true);
  const full = usePhotoUrls(planId, planKey, photos, false);
  const [at, setAt] = useState(0);
  const [big, setBig] = useState<string | null>(null);
  const go = (n: number) => {
    const next = Math.max(0, Math.min(photos.length - 1, n));
    if (next !== at) haptic("light");
    setAt(next);
  };
  const drag = useRef<{ x: number; at: number } | null>(null);
  const first = photos[0]?.at ?? 0;
  const last = photos[photos.length - 1]?.at ?? 0;
  const span = Math.max(1, last - first);
  const ruler = useRef<HTMLDivElement>(null);
  const scrub = (clientX: number) => {
    const el = ruler.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const k = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    const time = first + k * span;
    let best = 0;
    photos.forEach((p, i) => {
      if (Math.abs(p.at - time) < Math.abs(photos[best].at - time)) best = i;
    });
    go(best);
  };
  const cur = photos[at];
  const days = photos.length ? Math.max(1, Math.round(span / 86_400_000) + 1) : 0;
  const [vw, vh] = typeof window === "undefined" ? [390, 844] : [window.innerWidth, window.innerHeight];
  const cardW = Math.min(vw * 0.76, 360, (vh - 300) * 0.78);
  const cardH = cardW / 0.78;
  const tag = cur ? `${new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(cur.at)} · ${format.clock(cur.at)}` : "";
  // Ticks spaced by time, kept in from the ends so the tag's stem never runs off.
  const kPos = (p: AlbumPhoto) => 0.2 + (photos.length > 1 ? (p.at - first) / span : 0.5) * 0.6;
  const rtl = typeof document !== "undefined" && document.dir === "rtl" ? -1 : 1;
  return (
    <motion.div className="flex min-h-0 flex-1 flex-col bg-white dark:bg-[#0e0e11]" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 50, filter: "blur(6px)" }} transition={{ type: "spring", visualDuration: 0.42, bounce: 0.06 }}>
      <div className="flex shrink-0 items-center px-3 pt-[calc(env(safe-area-inset-top)+8px)]">
        <button type="button" aria-label={t("common.back")} onClick={onBack} className={plainKey}>
          <ChevronLeft size={24} strokeWidth={2} aria-hidden className="rtl:-scale-x-100" />
        </button>
      </div>
      <div className="shrink-0 text-center">
        <p dir="auto" className="truncate px-6 text-[20px] font-bold tracking-[-0.02em]">
          {nameOf(who)}
        </p>
        <p className="text-[13px] text-black/40 dark:text-white/45">{t("chats.plan.albumPersonSub", { count: format.number(photos.length), days: dayCount(locale, days) })}</p>
      </div>
      <div
        className="relative min-h-0 flex-1 touch-pan-y select-none [perspective:1100px]"
        onPointerDown={(e) => (drag.current = { x: e.clientX, at })}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 36) go(d.at + (dx < 0 ? 1 : -1) * rtl);
        }}
        data-album-row
      >
        {photos.map((p, i) => {
          const off = i - at;
          if (Math.abs(off) > 2) return null;
          const side = off === 0 ? 0 : off > 0 ? 1 : -1;
          return (
            <motion.button
              key={p.id}
              type="button"
              aria-label={format.dateTime(p.at)}
              onClick={() => (off === 0 ? setBig(p.id) : go(i))}
              layoutId={big === p.id ? undefined : `album-${p.id}`}
              className="absolute inset-0 m-auto overflow-hidden rounded-[22px] bg-black/[0.06] shadow-[0_28px_50px_-26px_rgb(0_0_0/0.55)]"
              style={{ width: cardW, height: cardH, transformOrigin: side * rtl > 0 ? "left center" : side * rtl < 0 ? "right center" : "center" }}
              initial={false}
              animate={{ x: side * (cardW * 0.5 + 14 + (Math.abs(off) - 1) * 18) * rtl, rotateY: side * rtl * -68, scale: off === 0 ? 1 : 0.94, opacity: Math.abs(off) > 1 ? 0 : 1, zIndex: 10 - Math.abs(off) }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }}
              data-album-photo={p.id}
            >
              {(full[p.id] || small[p.id]) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={full[p.id] || small[p.id]} alt="" draggable={false} className="size-full object-cover" />
              )}
            </motion.button>
          );
        })}
      </div>
      <p suppressHydrationWarning className="shrink-0 pt-3 text-center text-[15px] font-semibold">
        {cur ? format.dayLabel(cur.at) : ""}
      </p>
      <div className="flex shrink-0 flex-col items-center px-6 pt-3 pb-[calc(env(safe-area-inset-bottom)+22px)]">
        <div
          ref={ruler}
          className="relative h-[86px] w-full max-w-[380px] touch-none"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            scrub(e.clientX);
          }}
          onPointerMove={(e) => e.buttons && scrub(e.clientX)}
          role="slider"
          tabIndex={0}
          aria-label={t("chats.plan.albumWhen")}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, photos.length - 1)}
          aria-valuenow={at}
          aria-valuetext={cur ? format.dateTime(cur.at) : undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(at + 1);
            if (e.key === "ArrowLeft") go(at - 1);
          }}
          data-album-ruler
        >
          {/* Fine ticks, fading at both ends; a taller one for each photo. */}
          <span aria-hidden className="absolute inset-x-0 bottom-2 h-4 bg-[repeating-linear-gradient(90deg,rgb(0_0_0/0.18)_0_1.5px,transparent_1.5px_8px)] [mask-image:linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)] dark:bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.22)_0_1.5px,transparent_1.5px_8px)]" />
          {photos.map((p) => (
            <span key={p.id} aria-hidden className="absolute bottom-2 h-7 w-[2px] -translate-x-1/2 rounded-full bg-black/35 dark:bg-white/40" style={{ left: `${kPos(p) * 100}%` }} />
          ))}
          {/* The black tag with the time, its stem down into the ruler. */}
          <motion.span aria-hidden className="absolute top-0 flex -translate-x-1/2 flex-col items-center" initial={false} animate={{ left: `${cur ? kPos(cur) * 100 : 50}%` }} transition={{ type: "spring", stiffness: 420, damping: 34 }}>
            <span className="rounded-[10px] bg-[#111114] px-3 py-1.5 text-[12.5px] font-semibold whitespace-nowrap text-white tabular-nums shadow-[0_8px_18px_-8px_rgb(0_0_0/0.6)] dark:bg-white dark:text-[#111]">{tag}</span>
            <span className="h-[46px] w-[2.5px] rounded-full bg-[#111114] dark:bg-white" />
          </motion.span>
        </div>
      </div>
      <AnimatePresence>
        {big && (
          <motion.div key="big" className="fixed inset-0 z-[70] grid place-items-center bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBig(null)} data-album-big>
            <motion.div layoutId={`album-${big}`} className="h-full max-h-[100dvh] w-full max-w-[100vw] overflow-hidden" transition={{ type: "spring", stiffness: 260, damping: 30 }}>
              {(full[big] || small[big]) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={full[big] || small[big]} alt="" draggable={false} className="size-full object-contain" />
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
