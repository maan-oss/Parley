"use client";

// A plan's photos as an album, over the whole screen, in three steps:
//
// 1. Everyone's photos lie scattered, tilted and drifting, with the people who took them round the edge. Holding the button
//    (or the photos) gathers them: one after another they fly into a tidy square in the middle while the count of photos in
//    one album climbs. Let go early and the rest stay where they are; once all are in, the album opens.
// 2. The album by person: who took what, newest first, each a fan of their photos.
// 3. One person's photos one at a time, the ones either side leaning away like a row of cards, with a ruler of their times
//    under it to scrub through. A photo tapped grows to fill the screen and goes back into its place.

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, LayoutGroup } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/cn";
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

type Stage = { kind: "gather" } | { kind: "people" } | { kind: "person"; who: string; at: number };

export function PlanAlbum({
  open,
  onClose,
  planId,
  planKey,
  title,
  photos,
  nameOf,
  hueOf,
}: {
  open: boolean;
  onClose: () => void;
  planId: string;
  planKey: string;
  title: string;
  photos: AlbumPhoto[];
  nameOf: (who: string) => string;
  hueOf: (who: string) => number;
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
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="album"
          role="dialog"
          aria-label={title}
          data-plan-album
          className="fixed inset-0 z-[55] flex flex-col overflow-hidden bg-[radial-gradient(120%_80%_at_50%_30%,color-mix(in_oklab,var(--background)_100%,white_40%),var(--background))]"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
          transition={{ type: "spring", visualDuration: 0.38, bounce: 0.08 }}
        >
          <LayoutGroup>
            <AnimatePresence mode="popLayout" initial={false}>
              {stage.kind === "gather" ? (
                <Gather key="gather" planId={planId} planKey={planKey} title={title} photos={photos} nameOf={nameOf} hueOf={hueOf} onClose={onClose} onDone={() => setStage({ kind: "people" })} />
              ) : stage.kind === "people" ? (
                <People key="people" planId={planId} planKey={planKey} title={title} photos={photos} nameOf={nameOf} hueOf={hueOf} onBack={() => setStage({ kind: "gather" })} onClose={onClose} onOpen={(who) => setStage({ kind: "person", who, at: 0 })} />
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

const glassKey = "glass grid size-11 place-items-center rounded-full text-foreground transition-transform active:scale-[0.92]";

function Top({ title, sub, onBack, close }: { title: string; sub?: string; onBack: () => void; close?: boolean }) {
  const { t } = useI18n();
  return (
    <div className="relative z-10 flex shrink-0 items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-1">
      <button type="button" aria-label={close ? t("common.close") : t("common.back")} onClick={onBack} className={glassKey}>
        {close ? <X size={20} strokeWidth={2.2} aria-hidden /> : <ChevronLeft size={22} strokeWidth={2} aria-hidden className="rtl:-scale-x-100" />}
      </button>
      <div className="min-w-0 flex-1 text-center">
        <p className="truncate text-[17px] font-semibold" dir="auto">
          {title}
        </p>
        {sub && <p className="truncate text-[12.5px] text-muted-foreground">{sub}</p>}
      </div>
      <span className="size-11" />
    </div>
  );
}

// ---------- 1. Gathering ----------

function Gather({ planId, planKey, title, photos, nameOf, hueOf, onClose, onDone }: { planId: string; planKey: string; title: string; photos: AlbumPhoto[]; nameOf: (w: string) => string; hueOf: (w: string) => number; onClose: () => void; onDone: () => void }) {
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  const urls = usePhotoUrls(planId, planKey, photos, true);
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 380, h: 560 });
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const shown = photos.slice(0, 36);
  const [gathered, setGathered] = useState(0);
  const holding = useRef(false);
  const timer = useRef(0);
  const all = gathered >= shown.length;
  // One more photo flies in every so often while held: quicker as it goes, as the video of it shows.
  const step = () => {
    if (!holding.current) return;
    setGathered((g) => {
      const next = Math.min(shown.length, g + 1);
      if (next > g) haptic("light");
      if (next < shown.length) timer.current = window.setTimeout(step, Math.max(45, 150 - next * 6));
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
  // Where each photo lies scattered, and its place in the square.
  const cols = Math.ceil(Math.sqrt(shown.length));
  const rows = Math.ceil(shown.length / cols);
  const cell = Math.min((box.w * 0.62) / cols, (box.h * 0.46) / rows, 76);
  const gap = Math.max(3, cell * 0.06);
  const people = [...new Set(photos.map((p) => p.who))];
  const counts = people.map((w) => ({ who: w, n: photos.filter((p) => p.who === w).length })).sort((a, b) => b.n - a.n);
  const days = photos.length ? Math.max(1, Math.round((Math.max(...photos.map((p) => p.at)) - Math.min(...photos.map((p) => p.at))) / 86_400_000) + 1) : 0;
  return (
    <motion.div className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.3 }}>
      <Top title={title} onBack={onClose} close />
      <div
        ref={stage}
        className="relative min-h-0 flex-1 touch-none select-none [perspective:900px]"
        onPointerDown={hold}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        data-album-stage
      >
        {shown.map((p, i) => {
          const r1 = seeded(p.id, 1);
          const r2 = seeded(p.id, 2);
          const r3 = seeded(p.id, 3);
          const size = cell * (1.1 + r3 * 0.5);
          const sx = box.w * (0.08 + r1 * 0.84) - size / 2;
          const sy = box.h * (0.06 + r2 * 0.8) - size / 2;
          const c = i % cols;
          const r = Math.floor(i / cols);
          const gx = box.w / 2 - (cols * (cell + gap) - gap) / 2 + c * (cell + gap);
          const gy = box.h * 0.45 - (rows * (cell + gap) - gap) / 2 + r * (cell + gap);
          const in_ = i < gathered;
          return (
            <motion.div
              key={p.id}
              className="absolute top-0 left-0 overflow-hidden rounded-[14px] bg-foreground/[0.08] shadow-[0_14px_30px_-14px_rgb(0_0_0/0.45)] will-change-transform"
              initial={false}
              animate={
                in_
                  ? { x: gx, y: gy, width: cell, height: cell, rotateX: 0, rotateY: 0, rotateZ: 0, opacity: 1, borderRadius: 10 }
                  : { x: sx, y: sy, width: size, height: size, rotateX: (r1 - 0.5) * 50, rotateY: (r2 - 0.5) * 60, rotateZ: (r3 - 0.5) * 30, opacity: 0.94, borderRadius: 16 }
              }
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: in_ ? 190 : 120, damping: in_ ? 19 : 14, mass: 0.8 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              {urls[p.id] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urls[p.id]} alt="" draggable={false} className="size-full object-cover" />
              )}
              {!in_ && !reduce && <motion.span aria-hidden className="absolute inset-0" animate={{ y: [0, -6, 0] }} transition={{ duration: 3 + r1 * 2, repeat: Infinity, ease: "easeInOut" }} />}
            </motion.div>
          );
        })}
        {/* The people who took them, round the edge, drawn in towards the square as it fills. */}
        {people.slice(0, 8).map((w, i) => {
          const a = -Math.PI / 2 + (i / Math.min(8, people.length)) * Math.PI * 2;
          const k = gathered / Math.max(1, shown.length);
          const R = Math.min(box.w, box.h * 0.8) * (0.44 - k * 0.06);
          return (
            <motion.div key={w} className="pointer-events-none absolute top-0 left-0 flex flex-col items-center gap-0.5" initial={false} animate={{ x: box.w / 2 + Math.cos(a) * R - 22, y: box.h * 0.45 + Math.sin(a) * R * 0.95 - 22 }} transition={{ type: "spring", stiffness: 140, damping: 18 }}>
              <span className="rounded-full ring-[3px] ring-background">
                <Avatar name={nameOf(w)} hue={hueOf(w)} size={44} />
              </span>
              <span className="max-w-[76px] truncate rounded-full bg-background/85 px-1.5 text-[11px] font-semibold backdrop-blur">{nameOf(w)}</span>
            </motion.div>
          );
        })}
      </div>
      <div className="flex shrink-0 flex-col items-center gap-3 px-5 pb-[calc(env(safe-area-inset-bottom)+18px)]">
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
              setGathered(shown.length);
              if (all) onDone();
            }
          }}
          className="glass flex h-11 items-center gap-1.5 rounded-full px-5 text-[14.5px] font-semibold transition-transform select-none active:scale-[0.97]"
          data-album-gather
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={all ? "all" : gathered ? "going" : "hold"} className="flex items-center gap-1" initial={{ opacity: 0, y: 10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}>
              {all ? (
                <>
                  {t("chats.plan.albumSeeAll", { count: format.number(photos.length) })} <ChevronRight size={16} strokeWidth={2.2} aria-hidden className="rtl:-scale-x-100" />
                </>
              ) : gathered ? (
                t("chats.plan.albumGathering")
              ) : (
                t("chats.plan.albumHold")
              )}
            </motion.span>
          </AnimatePresence>
        </button>
        <div className="flex w-full max-w-[360px] flex-col gap-1.5 text-[14px]">
          <p className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex -space-x-2">
                {people.slice(0, 4).map((w) => (
                  <span key={w} className="rounded-full ring-2 ring-background">
                    <Avatar name={nameOf(w)} hue={hueOf(w)} size={22} />
                  </span>
                ))}
              </span>
              <span className="truncate font-semibold">{t("chats.plan.albumPeople", { count: format.number(people.length) })}</span>
            </span>
            <span className="shrink-0 text-muted-foreground">{t("chats.plan.albumOver", { days: format.number(days) })}</span>
          </p>
          <p className="flex items-center justify-between gap-3">
            <span className="flex items-baseline gap-2">
              <span className="text-[17px] font-bold">
                <RollingText text={format.number(all ? photos.length : gathered)} />
              </span>
              <span className="text-muted-foreground">{t("chats.plan.albumSoFar")}</span>
            </span>
            {counts[0] && (
              <span className="truncate text-muted-foreground">
                {t("chats.plan.albumTop", { name: nameOf(counts[0].who), count: format.number(counts[0].n) })}
              </span>
            )}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// ---------- 2. By person ----------

function People({ planId, planKey, title, photos, nameOf, hueOf, onBack, onClose, onOpen }: { planId: string; planKey: string; title: string; photos: AlbumPhoto[]; nameOf: (w: string) => string; hueOf: (w: string) => number; onBack: () => void; onClose: () => void; onOpen: (who: string) => void }) {
  const { t, format } = useI18n();
  const urls = usePhotoUrls(planId, planKey, photos, true);
  const groups = useMemo(() => {
    const by = new Map<string, AlbumPhoto[]>();
    for (const p of photos) by.set(p.who, [...(by.get(p.who) ?? []), p]);
    return [...by].map(([who, list]) => ({ who, list: list.sort((a, b) => b.at - a.at) })).sort((a, b) => b.list[0].at - a.list[0].at);
  }, [photos]);
  void onBack;
  return (
    <motion.div className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20, filter: "blur(6px)" }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.1 }}>
      <Top title={title} sub={t("chats.plan.albumSub", { count: format.number(photos.length), people: format.number(groups.length) })} onBack={onClose} close />
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+24px)]" data-album-people>
        {groups.map((g, gi) => (
          <motion.button
            key={g.who}
            type="button"
            onClick={() => onOpen(g.who)}
            className="mb-3 flex w-full flex-col rounded-[26px] bg-foreground/[0.035] px-4 pt-3 pb-5 text-start transition-transform active:scale-[0.985]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", visualDuration: 0.45, bounce: 0.12, delay: gi * 0.05 }}
            data-album-person={g.who}
          >
            <span className="flex items-center justify-between text-[12px] text-muted-foreground">
              <span>{format.dayLabel(g.list[0].at)}</span>
              <span className="tabular-nums">{t("chats.plan.albumBy", { count: format.number(g.list.length) })}</span>
            </span>
            <span className="mt-1 flex items-center justify-center gap-2">
              <Avatar name={nameOf(g.who)} hue={hueOf(g.who)} size={24} />
              <span className="text-[17px] font-semibold" dir="auto">
                {nameOf(g.who)}
              </span>
            </span>
            {/* A fan of their newest three. */}
            <span className="relative mt-3 flex h-[132px] items-center justify-center [perspective:700px]">
              {g.list.slice(0, 3).map((p, i, arr) => {
                const mid = (arr.length - 1) / 2;
                const off = i - mid;
                return (
                  <motion.span
                    key={p.id}
                    layoutId={`album-${p.id}`}
                    className="absolute h-[124px] w-[96px] overflow-hidden rounded-[14px] bg-foreground/[0.08] shadow-[0_12px_24px_-12px_rgb(0_0_0/0.5)]"
                    style={{ x: off * 84, rotateY: off * -16, rotateZ: off * 4, zIndex: 3 - Math.abs(off) }}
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
  const { t, format } = useI18n();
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
  // Swiping the row.
  const drag = useRef<{ x: number; at: number } | null>(null);
  // The ruler: a tick a photo, spaced by when they were taken (so a burst bunches up), with the photo shown marked.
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
  // The card's size: most of the width, at a photo's usual upright shape, short enough to leave room for the ruler.
  const [vw, vh] = typeof window === "undefined" ? [390, 844] : [window.innerWidth, window.innerHeight];
  const cardW = Math.min(vw * 0.68, 330, (vh - 260) * 0.72);
  const cardH = cardW / 0.72;
  return (
    <motion.div className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40, filter: "blur(6px)" }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.08 }}>
      <Top title={nameOf(who)} sub={t("chats.plan.albumBy", { count: format.number(photos.length) })} onBack={onBack} />
      <div
        className="relative min-h-0 flex-1 touch-pan-y select-none [perspective:1000px]"
        onPointerDown={(e) => (drag.current = { x: e.clientX, at })}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 40) go(d.at + (dx < 0 ? 1 : -1) * (document.dir === "rtl" ? -1 : 1));
        }}
        data-album-row
      >
        {photos.map((p, i) => {
          const off = i - at;
          if (Math.abs(off) > 3) return null;
          return (
            <motion.button
              key={p.id}
              type="button"
              aria-label={format.dateTime(p.at)}
              onClick={() => (off === 0 ? setBig(p.id) : go(i))}
              layoutId={big === p.id ? undefined : `album-${p.id}`}
              className="absolute inset-0 m-auto overflow-hidden rounded-[26px] bg-foreground/[0.08] shadow-[0_30px_60px_-28px_rgb(0_0_0/0.6)]"
              style={{ width: cardW, height: cardH }}
              initial={false}
              animate={{ x: off * cardW * 0.74 * (document.dir === "rtl" ? -1 : 1), rotateY: off === 0 ? 0 : off < 0 ? 42 : -42, scale: off === 0 ? 1 : 0.84, opacity: Math.abs(off) > 2 ? 0 : 1, zIndex: 10 - Math.abs(off), filter: off === 0 ? "blur(0px)" : "blur(1px)" }}
              transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 240, damping: 28 }}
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
      <div className="flex shrink-0 flex-col items-center px-6 pb-[calc(env(safe-area-inset-bottom)+20px)]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={cur?.id} className="rounded-full bg-foreground px-3 py-1.5 text-[12.5px] font-semibold text-background tabular-nums" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.18 }}>
            {cur ? format.dateTime(cur.at) : ""}
          </motion.span>
        </AnimatePresence>
        <div
          ref={ruler}
          className="relative mt-2 h-12 w-full max-w-[420px] touch-none"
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
          {/* Fine ticks along the whole ruler, and a taller one a photo. */}
          <span aria-hidden className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,color-mix(in_oklab,var(--foreground)_22%,transparent)_0_1px,transparent_1px_7px)]" />
          {photos.map((p, i) => (
            <span key={p.id} aria-hidden className={cn("absolute top-1/2 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-[height,background-color]", i === at ? "h-0" : "h-5 bg-foreground/45")} style={{ left: `${photos.length > 1 ? ((p.at - first) / span) * 100 : 50}%` }} />
          ))}
          <motion.span aria-hidden className="absolute top-0 h-full w-[3px] -translate-x-1/2 rounded-full bg-foreground" initial={false} animate={{ left: `${photos.length > 1 && cur ? ((cur.at - first) / span) * 100 : 50}%` }} transition={{ type: "spring", stiffness: 380, damping: 32 }} />
        </div>
      </div>
      {/* The photo grown to the whole screen, back into its place when tapped. */}
      <AnimatePresence>
        {big && (
          <motion.div key="big" className="fixed inset-0 z-[70] grid place-items-center bg-black/90" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBig(null)} data-album-big>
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
