"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { useLayer } from "./ui";
import { useI18n } from "./i18n";

// The colours the draw dock's wheel opens above its capsule: a set row of them, one tap each, the same ones the words take.
// Arrow keys move along them, following the reading direction.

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
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const at = Math.max(0, SWATCHES.findIndex((s) => s.value === value));
    const to = (at + (rtl && (e.key === "ArrowRight" || e.key === "ArrowLeft") ? -step : step) + SWATCHES.length) % SWATCHES.length;
    onPick(SWATCHES[to].value);
    e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]")[to]?.focus();
  };
  return (
    <div
      ref={root}
      role="radiogroup"
      aria-label={labels.dialog}
      onKeyDown={onKeyDown}
      className={cn("absolute z-30 flex items-center gap-1.5 rounded-full bg-[rgb(243_243_245)] p-2 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.9)] ring-1 ring-inset ring-white/70 select-none", placement)}
    >
      {SWATCHES.map((s) => {
        const on = s.value.toLowerCase() === value.toLowerCase();
        return (
          <button
            key={s.key}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={t(`media.editor.color.${s.key}`)}
            title={t(`media.editor.color.${s.key}`)}
            tabIndex={on ? 0 : -1}
            onClick={() => {
              onPick(s.value);
              onClose(false);
            }}
            className="grid size-9 shrink-0 place-items-center rounded-full transition-transform duration-150 hover:scale-110 active:scale-95"
          >
            <span
              className="block size-[26px] rounded-full transition-shadow duration-150"
              style={{ background: s.value, boxShadow: on ? "0 0 0 2.5px rgb(243 243 245), 0 0 0 4.5px #1c1c1e" : "inset 0 0 0 1px rgb(0 0 0 / 0.14)" }}
            />
          </button>
        );
      })}
    </div>
  );
}
