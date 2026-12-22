"use client";

// A wallpaper over the whole screen before it is set, as Telegram shows one: a short chat in real words on it in your own colour
// and message style, swiped sideways to the next one, and Set. The one behind follows the finger in at full size.

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, animate, useMotionValue, useTransform, type MotionValue } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronLeft } from "lucide-react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { QuoteFace } from "./appearance";
import { useI18n } from "./i18n";
import { useLayer, useMounted, useReduceMotion } from "./ui";
import { warmWallpaper } from "./wallpaper-ready";

export interface WallpaperChoice {
  id: string;
  name: string;
  background: string;
  // Its full picture, fetched as it comes near.
  css?: string;
}

export function WallpaperPreview({ open, list, onClose, onSet, bubble, look }: { open: string | null; list: WallpaperChoice[]; onClose: () => void; onSet: (id: string) => void; bubble: string; look: CSSProperties }) {
  const mounted = useMounted();
  const reduce = useReduceMotion();
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="preview"
          role="dialog"
          data-wallpaper-preview
          className="fixed inset-0 z-[88] overflow-hidden bg-background"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
          transition={{ type: "spring", visualDuration: 0.36, bounce: 0.05 }}
        >
          <Pages first={open} list={list} onClose={onClose} onSet={onSet} bubble={bubble} look={look} />
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Pages({ first, list, onClose, onSet, bubble, look }: { first: string; list: WallpaperChoice[]; onClose: () => void; onSet: (id: string) => void; bubble: string; look: CSSProperties }) {
  const { t, format, dir } = useI18n();
  const reduce = useReduceMotion();
  useLayer(true, onClose);
  const [at, setAt] = useState(() => Math.max(0, list.findIndex((w) => w.id === first)));
  const x = useMotionValue(0);
  const pull = useRef<{ x: number; y: number; t: number; on: boolean } | null>(null);
  const w = typeof window === "undefined" ? 390 : window.innerWidth;
  const sign = dir === "rtl" ? -1 : 1;
  const cur = list[at];
  const [now] = useState(() => Date.now());
  useEffect(() => {
    for (const near of [list[at - 1], list[at], list[at + 1]]) warmWallpaper(near?.css);
  }, [at, list]);
  const go = (by: number) => {
    const next = at + by;
    if (next < 0 || next >= list.length) return void animate(x, 0, { type: "spring", visualDuration: 0.3, bounce: 0.1 });
    haptic("light");
    if (reduce) {
      x.set(0);
      return setAt(next);
    }
    animate(x, -by * w * sign, {
      type: "spring",
      visualDuration: 0.32,
      bounce: 0,
      onComplete: () => {
        setAt(next);
        x.set(0);
      },
    });
  };
  const face = "relative max-w-[78%] rounded-(--bubble-radius) px-3 pt-1.5 pb-1.5 text-(length:--msg-text,0.9375rem) leading-[1.42] [backdrop-filter:var(--bubble-backdrop)]";
  const time = (offset: number, mine = false) => (
    <span suppressHydrationWarning className={cn("ms-2 inline-block translate-y-[3px] text-[0.6875rem] tabular-nums", mine ? "opacity-75" : "text-muted-foreground")}>
      {format.clock(now - offset)}
    </span>
  );
  return (
    <div
      className="absolute inset-0 touch-pan-y select-none"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(sign);
        if (e.key === "ArrowLeft") go(-sign);
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        pull.current = { x: e.clientX, y: e.clientY, t: performance.now(), on: false };
      }}
      onPointerMove={(e) => {
        const p = pull.current;
        if (!p) return;
        const dx = e.clientX - p.x;
        if (!p.on) {
          if (Math.abs(dx) < 8) return;
          p.on = true;
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        const end = (dx * sign > 0 && at === 0) || (dx * sign < 0 && at === list.length - 1);
        x.set(end ? dx * 0.25 : dx);
      }}
      onPointerUp={(e) => {
        const p = pull.current;
        pull.current = null;
        if (!p?.on) return;
        const dx = e.clientX - p.x;
        const fast = Math.abs(dx) / Math.max(1, performance.now() - p.t) > 0.5;
        if (Math.abs(dx) > w * 0.3 || (fast && Math.abs(dx) > 24)) go(dx * sign < 0 ? 1 : -1);
        else animate(x, 0, { type: "spring", visualDuration: 0.3, bounce: 0.1 });
      }}
      onPointerCancel={() => {
        pull.current = null;
        animate(x, 0, { type: "spring", visualDuration: 0.3, bounce: 0.1 });
      }}
    >
      {[at - 1, at + 1, at].map((i) => (list[i] ? <Page key={list[i].id} x={x} off={(i - at) * w * sign} background={list[i].background} /> : null))}
      <div data-chat-bubble={bubble} className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto flex max-w-[560px] -translate-y-1/2 flex-col gap-2 px-4" style={look} aria-hidden>
        <p data-bubble-face className={cn(face, "self-start bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)]")}>
          {t("settings.appearance.previewIn")}
          {time(180_000)}
        </p>
        <div data-bubble-face data-mine="" className={cn(face, "self-end bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]")}>
          <QuoteFace name={t("settings.appearance.previewWho")} text={t("settings.appearance.previewIn")} />
          {t("settings.appearance.previewOut").replace(/\p{So}/gu, "").trim()}
          {time(120_000, true)}
        </div>
        <p data-bubble-face className={cn(face, "self-start bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)]")}>
          {t("settings.appearance.previewMore")}
          {time(60_000)}
        </p>
      </div>
      <div className="absolute inset-x-0 top-0 flex items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+8px)] md:px-5 md:pt-5">
        <button type="button" aria-label={t("common.back")} onClick={onClose} className="crisp-face grid size-11 shrink-0 place-items-center rounded-full transition-transform active:scale-[0.92]">
          <ChevronLeft size={22} strokeWidth={2} className="rtl:-scale-x-100" aria-hidden />
        </button>
        <p className="crisp-face mx-auto flex h-11 min-w-0 items-center truncate rounded-full px-5 text-[15.5px] font-semibold" aria-live="polite">
          {cur?.name}
        </p>
        <span aria-hidden className="size-11 shrink-0" />
      </div>
      <div className="absolute inset-x-0 bottom-0 mx-auto max-w-[480px] px-4 pb-[calc(env(safe-area-inset-bottom)+18px)]">
        <button
          type="button"
          data-wallpaper-set
          onClick={() => {
            haptic("success");
            if (cur) onSet(cur.id);
          }}
          className="metal h-[52px] w-full rounded-full text-[17px] font-semibold transition-transform active:scale-[0.98]"
        >
          {t("settings.wallpaper.set")}
        </button>
      </div>
    </div>
  );
}

function Page({ x, off, background }: { x: MotionValue<number>; off: number; background: string }) {
  const at = useTransform(x, (v) => v + off);
  return <motion.div aria-hidden className="absolute inset-0" style={{ x: at, background }} />;
}
