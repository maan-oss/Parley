"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { spring, useIsDesktop, useLayer } from "./ui";
import { useI18n } from "./i18n";

// Every colour choice in the app is made the same way: round swatches, each a 44px target on a phone, with a ring round the
// one in hand that glides to the next one picked (Swatches). The draw dock's wheel opens them above its capsule
// (ColourPopover); a text update's colour opens them in a panel (ColourPanel): from the foot on a phone, where a thumb is,
// and under its button on a computer. Arrow keys move along them, following the reading direction, and up and down a grid.

export type Swatch = { key: string; label: string; fill: string; light?: boolean };

// A row or grid of swatches as a radio group. `tone` is what they sit on: rings and edges are drawn to show on it.
export function Swatches({
  swatches,
  value,
  onPick,
  label,
  rtl = false,
  columns,
  size = "md",
  tone = "dark",
  className,
}: {
  swatches: Swatch[];
  value: string;
  onPick: (key: string) => void;
  label: string;
  rtl?: boolean;
  // How many to a row, for arrows up and down; none means one row.
  columns?: number;
  size?: "sm" | "md" | "lg";
  // "theme": on the app's own surface, light or dark.
  tone?: "dark" | "light" | "theme";
  className?: string;
}) {
  const ring = useId();
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const across = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const down = columns ? (e.key === "ArrowDown" ? columns : e.key === "ArrowUp" ? -columns : 0) : e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    const step = (rtl ? -across : across) + down;
    if (!step) return;
    e.preventDefault();
    const at = Math.max(0, swatches.findIndex((s) => s.key === value));
    const to = Math.min(swatches.length - 1, Math.max(0, at + step));
    onPick(swatches[to].key);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[to]?.focus();
  };
  const cell = size === "lg" ? "size-11" : size === "sm" ? "size-9" : "size-10";
  const dot = size === "lg" ? "size-[34px]" : size === "sm" ? "size-[26px]" : "size-[30px]";
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} className={cn("flex flex-wrap items-center justify-center", className)}>
      {swatches.map((s) => {
        const on = s.key === value;
        return (
          <button
            key={s.key}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={s.label}
            title={s.label}
            tabIndex={on ? 0 : -1}
            onClick={() => onPick(s.key)}
            data-swatch={s.key}
            className={cn("hit-area relative grid shrink-0 place-items-center rounded-full outline-none focus-visible:[&>span:first-child]:outline-2 focus-visible:[&>span:first-child]:outline-offset-[6px]", tone === "dark" ? "focus-visible:[&>span:first-child]:outline-white" : tone === "light" ? "focus-visible:[&>span:first-child]:outline-[#1d1b18]" : "focus-visible:[&>span:first-child]:outline-foreground", cell)}
          >
            <span
              aria-hidden
              className={cn("block rounded-full transition-transform duration-200 ease-out", dot, on ? "scale-[0.8]" : "hover:scale-105 active:scale-[0.9]")}
              style={{
                background: s.fill,
                boxShadow: s.light ? "inset 0 0 0 1px rgb(0 0 0 / 0.14)" : "inset 0 0 0 1px rgb(255 255 255 / 0.16), inset 0 1px 1px rgb(255 255 255 / 0.22)",
              }}
            />
            {on && (
              <motion.span
                layoutId={ring}
                aria-hidden
                className={cn("pointer-events-none absolute inset-0 rounded-full border-[2.5px]", tone === "dark" ? "border-white" : tone === "light" ? "border-[#1d1b18]" : "border-foreground")}
                transition={spring}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

// The button that opens a colour choice: the colour in hand, ringed by every colour there is.
export function ColourButtonFace({ colour, all, light = false }: { colour: string; all: string[]; light?: boolean }) {
  return (
    <span aria-hidden className="grid size-[24px] place-items-center rounded-full" style={{ background: `conic-gradient(${all.join(", ")}, ${all[0]})` }}>
      <motion.span initial={false} animate={{ background: colour }} transition={{ duration: 0.25 }} className={cn("size-[14px] rounded-full ring-2", light ? "ring-[#f4eee2]" : "ring-white")} />
    </span>
  );
}

// A colour choice over a card: a panel of swatches that stays open while colours are tried, the card changing behind it. On a
// phone it rises from the foot, over the composer's own controls, within a thumb's reach; on a computer it drops from its
// button at the top. A tap outside it, Done or Escape puts it away.
export function ColourPanel({ open, onClose, title, light, children }: { open: boolean; onClose: () => void; title: string; light: boolean; children: ReactNode }) {
  const { t } = useI18n();
  const desktop = useIsDesktop();
  const root = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useLayer(open, onClose, root);
  useEffect(() => {
    if (!open) return;
    const onPress = (e: globalThis.PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (root.current?.contains(target) || target?.closest("[data-colour-toggle]")) return;
      closeRef.current();
    };
    document.addEventListener("pointerdown", onPress);
    return () => document.removeEventListener("pointerdown", onPress);
  }, [open]);
  useEffect(() => {
    if (open) root.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
  }, [open]);
  const surface = light ? "bg-white/75 text-[#1d1b18] shadow-[0_24px_50px_-20px_rgb(0_0_0/0.45),inset_0_0_0_1px_rgb(0_0_0/0.06)]" : "bg-[#1b1a18]/55 text-white shadow-[0_24px_50px_-20px_rgb(0_0_0/0.7),inset_0_0_0_1px_rgb(255_255_255/0.1)]";
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={root}
          key="colour-panel"
          role="dialog"
          aria-label={title}
          className={cn(
            "absolute z-40 rounded-[28px] backdrop-blur-2xl backdrop-saturate-150",
            surface,
            desktop
              ? "end-3 top-[calc(max(12px,env(safe-area-inset-top))+54px)] w-[min(332px,calc(100%-24px))] origin-top-right p-3 rtl:origin-top-left"
              : "inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] origin-bottom px-3 pt-2.5 pb-4",
          )}
          initial={desktop ? { opacity: 0, scale: 0.9, y: -6 } : { opacity: 0, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={desktop ? { opacity: 0, scale: 0.94, y: -4, transition: { duration: 0.16 } } : { opacity: 0, y: 30, transition: { duration: 0.2 } }}
          transition={spring}
          data-colour-panel
        >
          <div className="flex h-10 items-center justify-between gap-2 ps-2">
            <p className="text-[15px] font-semibold">{title}</p>
            <button
              type="button"
              onClick={onClose}
              className={cn("hit-area relative h-8 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors active:scale-[0.96]", light ? "bg-[#1d1b18]/[0.08] hover:bg-[#1d1b18]/[0.13]" : "bg-white/15 hover:bg-white/25")}
            >
              {t("common.done")}
            </button>
          </div>
          <div className="pt-1.5">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// The colours the draw dock's wheel opens above its capsule: a set row of them, one tap each, the same ones the words take.

export type ColourPopoverLabels = { dialog: string };

// The colours to draw and write in. Light ones get dark words on their box.
export const SWATCHES = [
  { key: "white", value: "#ffffff" },
  { key: "black", value: "#161514" },
  { key: "red", value: "#f03e3e" },
  { key: "orange", value: "#ff8a1c" },
  { key: "green", value: "#2fb36d" },
  { key: "blue", value: "#2f74f0" },
  { key: "purple", value: "#9452f0" },
] as const;

// The stroke at either end of the size slider: the same squiggle, thin at the start and thick at the end.
export function StrokeIcon({ thick = false }: { thick?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 28 20"
      width="28"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth={thick ? 4.2 : 1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d="M3.5 13.5C7 6.5 9.5 6.5 11.5 12.5S16 17 19 9.5 22.5 6 24.5 6.5" />
    </svg>
  );
}

export function ColourPopover({
  value,
  labels,
  onPick,
  onClose,
  rtl = false,
  placement = "bottom-full left-1/2 mb-3 -translate-x-1/2",
}: {
  value: string;
  labels: ColourPopoverLabels;
  onPick: (colour: string) => void;
  onClose: (viaKey: boolean) => void;
  rtl?: boolean;
  // Where it opens from its parent: above it by default (the photo editor's pen).
  placement?: string;
}) {
  const { t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  // The colour in hand takes focus when it opens, so the arrows go straight along the row.
  useEffect(() => {
    root.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus({ preventScroll: true });
  }, []);
  // As the newest layer over the editor, Escape closes this popover and nothing beneath it; focus goes back where it was.
  useLayer(true, () => onClose(true), root);
  // A press anywhere outside it closes it too, except on the buttons that open it.
  useEffect(() => {
    const onPress = (e: globalThis.PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (root.current?.contains(target)) return;
      if (target?.closest("[data-colour-toggle]")) return;
      closeRef.current(false);
    };
    document.addEventListener("pointerdown", onPress);
    return () => document.removeEventListener("pointerdown", onPress);
  }, []);
  const swatches = SWATCHES.map((s) => ({ key: s.value, label: t(`media.editor.color.${s.key}`), fill: s.value, light: s.key === "white" }));
  return (
    <motion.div
      ref={root}
      initial={{ opacity: 0, scale: 0.9, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={spring}
      className={cn("absolute z-30 origin-bottom rounded-full bg-[#1b1a18]/70 p-1.5 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.7),inset_0_0_0_1px_rgb(255_255_255/0.12)] backdrop-blur-2xl select-none", placement)}
    >
      <Swatches
        swatches={swatches}
        value={swatches.find((s) => s.key.toLowerCase() === value.toLowerCase())?.key ?? ""}
        label={labels.dialog}
        rtl={rtl}
        className="flex-nowrap gap-0.5"
        onPick={(colour) => {
          onPick(colour);
          // The ring glides to it, and then the row goes.
          window.setTimeout(() => closeRef.current(false), 220);
        }}
      />
    </motion.div>
  );
}
