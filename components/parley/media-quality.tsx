"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { MediaQuality } from "@/lib/types";
import { useI18n } from "./i18n";
import { HdIcon, fadeFast, spring, useReduceMotion } from "./ui";

// The HD button of the photo editor, the photo tray and the video send screen, on their dark stage, as in WhatsApp: off,
// photos and videos go in standard quality (smaller, quicker on mobile data); on, in HD. Each tap shows for a moment what
// the choice means.

export function HdButton({ hd, disabled, onToggle, className }: { hd: boolean; disabled?: boolean; onToggle: () => void; className?: string }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-label={t("media.hd.label")}
      aria-pressed={hd}
      title={hd ? t("media.hd.on") : t("media.hd.off")}
      onClick={onToggle}
      disabled={disabled}
      data-hd-toggle
      className={cn(
        "hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color,transform,opacity] duration-150 active:scale-[0.92] focus-light disabled:opacity-35",
        hd ? "bg-white text-[#0d0d0c]" : "text-white hover:bg-white/12",
        className,
      )}
    >
      <HdIcon size={22} strokeWidth={1.7} />
    </button>
  );
}

// The note that comes up under the bar for a moment after HD is turned on or off.
export function useQualityHint(): [MediaQuality | null, (q: MediaQuality) => void] {
  const [hint, setHint] = useState<{ q: MediaQuality; at: number } | null>(null);
  useEffect(() => {
    if (!hint) return;
    const id = window.setTimeout(() => setHint(null), 2200);
    return () => window.clearTimeout(id);
  }, [hint]);
  return [hint?.q ?? null, (q) => setHint({ q, at: Date.now() })];
}

export function QualityHint({ quality, className }: { quality: MediaQuality | null; className?: string }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  return (
    <div aria-live="polite" className={cn("pointer-events-none flex justify-center px-4", className)}>
      <AnimatePresence initial={false}>
        {quality && (
          <motion.p
            key={quality}
            className="glass-dark flex max-w-full items-center gap-2 rounded-full py-2 ps-3 pe-4 text-[13px] leading-snug text-white"
            initial={{ opacity: 0, y: reduce ? 0 : -6, scale: reduce ? 1 : 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, transition: fadeFast }}
            transition={spring}
          >
            <HdIcon size={18} strokeWidth={1.8} className={quality === "hd" ? "text-white" : "text-white/55"} />
            <span>
              <span className="font-semibold">{quality === "hd" ? t("media.hd.hintOnTitle") : t("media.hd.hintOffTitle")}</span>
              <span className="text-white/70"> · {quality === "hd" ? t("media.hd.hintOn") : t("media.hd.hintOff")}</span>
            </span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
