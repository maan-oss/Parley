"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import type { PresenceMode } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { MorphText } from "./morph-text";
import { ModeGlyph } from "./ui";

// Your status, on your own photo: the dot at its corner opens into a small tray of the three there are, growing out of the dot;
// picking one, the tray folds back into it. A finger held on the dot can slide along them and let go on the one it wants. The
// name of the one under the finger stands over them, its letters turning into the next one's.
const MODES: ("" | PresenceMode)[] = ["", "focus", "dnd"];
const KEY = 34;
const STEP = 39;
const PAD = 4;

export function ModePicker({ size, onOpen }: { size: number; onOpen?: (open: boolean) => void }) {
  const { state, act, toast } = useApp();
  const { t, dir } = useI18n();
  const now = state.settings.mode ?? "";
  const [open, setOpen] = useState(false);
  const [over, setOver] = useState<"" | PresenceMode>(now);
  const root = useRef<HTMLDivElement>(null);
  const slid = useRef<{ x: number; moved: boolean } | null>(null);
  const names = { "": t("settings.mode.online"), focus: t("settings.mode.focus"), dnd: t("settings.mode.dnd") };
  const dot = Math.round(size * 0.23);
  useEffect(() => onOpen?.(open), [open, onOpen]);
  // The photo's edge at half past one.
  const edge = size / 2 + (size / 2) * Math.SQRT1_2;
  const side = dir === "rtl" ? -1 : 1;

  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    // The page scrolled away under it folds it; a page only settling into place doesn't.
    const from = root.current?.getBoundingClientRect().top ?? 0;
    const scrolled = () => {
      if (Math.abs((root.current?.getBoundingClientRect().top ?? from) - from) > 14) setOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("scroll", scrolled, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("scroll", scrolled, true);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const pick = (m: "" | PresenceMode) => {
    setOpen(false);
    setOver(m);
    if (m === now) return;
    haptic("light");
    act({ type: "settings", patch: { mode: m } });
    if (m) toast(t(m === "focus" ? "settings.mode.focusHint" : "settings.mode.dndHint"));
  };
  const at = (x: number) => {
    const r = root.current!.getBoundingClientRect();
    const i = Math.round(((x - r.left) * side) / STEP);
    return MODES[Math.min(2, Math.max(0, i))];
  };

  return (
    <div
      ref={root}
      data-mode-picker={open ? "open" : ""}
      role="radiogroup"
      aria-label={t("settings.mode.title")}
      className="mode-tray absolute z-40 size-0"
      // Open, it hangs a little lower on the photo's shoulder, so the name over it stays clear of the page's keys.
      style={{ insetInlineStart: edge, top: size / 2 - (size / 2) * Math.SQRT1_2, translate: open ? "0 13px" : "0 0" }}
      onPointerDown={(e) => {
        slid.current = { x: e.clientX, moved: false };
      }}
      onPointerMove={(e) => {
        const s = slid.current;
        if (!s) {
          if (open && e.pointerType === "mouse") setOver(at(e.clientX));
          return;
        }
        if (!s.moved && Math.abs(e.clientX - s.x) < 8) return;
        s.moved = true;
        if (!open) setOpen(true);
        const m = at(e.clientX);
        if (m !== over) {
          haptic("selection");
          setOver(m);
        }
      }}
      onPointerUp={() => {
        const s = slid.current;
        slid.current = null;
        if (s?.moved && open) pick(over);
      }}
      onPointerCancel={() => (slid.current = null)}
    >
      <span aria-hidden className={cn("mode-name mode-paper pointer-events-none absolute rounded-full px-[11px] py-1 text-[13px] leading-[18px] font-semibold whitespace-nowrap", open && "mode-name-on")} style={{ insetInlineStart: 0, bottom: KEY / 2 + PAD + 5, translate: `calc(${side * STEP * MODES.indexOf(over)}px - ${side * 50}%) 0` }}>
        <MorphText text={names[over]} />
      </span>
      {/* The tray the keys sit in: folded, it is the ring round the dot. */}
      <span
        aria-hidden
        className={cn("mode-paper absolute rounded-full", !open && "mode-paper-shut")}
        style={open ? { height: KEY + PAD * 2, width: KEY + PAD * 2 + STEP * 2, top: -(KEY / 2 + PAD), insetInlineStart: -(KEY / 2 + PAD) } : { height: dot + 6, width: dot + 6, top: -(dot + 6) / 2, insetInlineStart: -(dot + 6) / 2 }}
      />
      {MODES.map((m, i) => {
        const on = m === now;
        const x = open ? i * STEP * side : 0;
        return (
          <button
            key={m || "online"}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={names[m]}
            tabIndex={open || on ? 0 : -1}
            // Folded, only the one that is on can be pressed: it opens the rest.
            aria-hidden={!open && !on ? true : undefined}
            onClick={() => {
              if (slid.current?.moved) return;
              if (!open) {
                haptic("light");
                setOver(now);
                setOpen(true);
              } else pick(m);
            }}
            onFocus={() => open && setOver(m)}
            className={cn("mode-key absolute grid place-items-center rounded-full text-white", !open && !on && "pointer-events-none")}
            data-mode={m || "online"}
            style={{
              width: KEY,
              height: KEY,
              left: -KEY / 2,
              top: -KEY / 2,
              transform: `translateX(${x}px) scale(${open ? (over === m ? 1.08 : 1) : dot / KEY})`,
              opacity: open || on ? 1 : 0,
              filter: open || on ? "none" : "blur(6px)",
              zIndex: on ? 2 : 1,
              transitionDelay: open ? `${i * 18}ms` : "0ms",
            }}
          >
            <span className="transition-opacity duration-200" style={{ opacity: open || m ? 1 : 0 }}>
              <ModeGlyph mode={m} size={18} />
            </span>
            {/* A folded dot is small: the finger still gets a full key's room. */}
            <span aria-hidden className="absolute" style={{ inset: open ? 0 : -((48 * KEY) / dot - KEY) / 2 }} />
          </button>
        );
      })}
    </div>
  );
}
