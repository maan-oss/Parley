"use client";

// Appearance's own controls, after Telegram's: the colour themes as small chat pictures side by side, the chat colours as a
// row of circles, and sliders for the text size and the message corners that move the preview above them as they slide.

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import * as motion from "motion/react-m";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { AUTO_BUBBLE, DEFAULT_BUBBLE, DEFAULT_BUBBLE_COLOUR, bubbleColour } from "@/lib/bubbles";
import { useI18n } from "./i18n";

// ----- Colour themes -----

// Telegram's colour themes: two for the day (plain, and Classic with its doodles) and two for the night (dark, and black).
export type ThemePick = "day" | "classic" | "night" | "black";
// Classic's doodles (lib/look.ts, DOODLE_WALLPAPERS).
export const CLASSIC_WALLPAPER = "doodle-travel";

const DAY = { bg: "#f4efe5", inn: "#ffffff", out: DEFAULT_BUBBLE_COLOUR, bar: "rgb(31 29 26 / 0.08)" };
const NIGHT = { bg: "#1d1c1a", inn: "#2e2c29", out: "#ece6da", bar: "rgb(255 255 255 / 0.1)" };
const BLACK = { bg: "#000000", inn: "#1c1c1e", out: "#ece6da", bar: "rgb(255 255 255 / 0.1)" };

// A theme as a small chat: two messages in, two out, and the message box, in that theme's colours and the picked chat colour.
function MiniChat({ look, accent, doodle = false }: { look: typeof DAY; accent: string | null; doodle?: boolean }) {
  const out = accent ?? look.out;
  // Classic's card shows its doodles on its own wash, in the day's colours whatever the page is in now.
  const bg = doodle
    ? `url("/wallpapers/doodles/travel-small.svg") 0 0 / 96px 96px, linear-gradient(160deg, oklch(0.935 0.07 200), oklch(0.9 0.07 175) 52%, oklch(0.86 0.07 150))`
    : look.bg;
  return (
    <span className="absolute inset-0" style={{ background: bg }}>
      <span className="absolute start-[9%] top-[12%] h-[11%] w-[58%] rounded-full" style={{ background: look.inn, boxShadow: "0 1px 1px rgb(0 0 0 / 0.06)" }} />
      <span className="absolute start-[9%] top-[27%] h-[11%] w-[40%] rounded-full" style={{ background: look.inn, boxShadow: "0 1px 1px rgb(0 0 0 / 0.06)" }} />
      <span className="absolute end-[9%] top-[46%] h-[11%] w-[52%] rounded-full" style={{ background: out }} />
      <span className="absolute end-[9%] top-[61%] h-[11%] w-[34%] rounded-full" style={{ background: out }} />
      <span className="absolute inset-x-[9%] bottom-[8%] h-[10%] rounded-full" style={{ background: look.bar }} />
    </span>
  );
}

export function ThemeCards({ value, accent, onPick, label, labels }: { value: ThemePick; accent: string | null; onPick: (pick: ThemePick) => void; label: string; labels: Record<ThemePick, string> }) {
  const picks: ThemePick[] = ["day", "classic", "night", "black"];
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const at = picks.indexOf(value);
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl" && (e.key === "ArrowRight" || e.key === "ArrowLeft");
    const next = picks[(at + (rtl ? -step : step) + picks.length) % picks.length];
    onPick(next);
    requestAnimationFrame(() => e.currentTarget.querySelector<HTMLElement>(`[data-theme-card="${next}"]`)?.focus());
  };
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-4 gap-2.5" onKeyDown={onKey}>
      {picks.map((pick) => {
        const on = value === pick;
        return (
          <button
            key={pick}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on ? 0 : -1}
            data-theme-card={pick}
            onClick={() => onPick(pick)}
            className="group flex min-w-0 flex-col items-center gap-2 focus-visible:outline-none"
          >
            <span className="relative block aspect-[4/5] w-full">
              <span className="absolute inset-0 overflow-hidden rounded-[16px] ring-1 ring-foreground/[0.1] transition-transform duration-200 group-active:scale-[0.95]">
                <MiniChat look={pick === "night" ? NIGHT : pick === "black" ? BLACK : DAY} accent={accent} doodle={pick === "classic"} />
              </span>
              {on && (
                <motion.span
                  layoutId="theme-card-ring"
                  aria-hidden
                  className="pointer-events-none absolute -inset-[4px] rounded-[20px] border-2 border-foreground group-focus-visible:border-[3px]"
                  transition={{ type: "spring", visualDuration: 0.32, bounce: 0.22 }}
                />
              )}
              {on && (
                <motion.span
                  aria-hidden
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", visualDuration: 0.3, bounce: 0.4 }}
                  className="absolute -end-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-foreground text-background shadow-[0_2px_6px_rgb(0_0_0/0.25)]"
                >
                  <Check size={12} strokeWidth={3} />
                </motion.span>
              )}
            </span>
            <span className={cn("w-full truncate text-center text-[12.5px] leading-tight transition-colors", on ? "font-semibold text-foreground" : "text-muted-foreground")}>{labels[pick]}</span>
          </button>
        );
      })}
    </div>
  );
}

// Whether the page is in its night colours now (Automatic and a schedule decide it themselves).
export function useIsDark(): boolean {
  const [dark, setDark] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains("dark"));
    read();
    const watch = new MutationObserver(read);
    watch.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);
  return dark;
}

// Appearance's key at the top: a sun by night, a moon by day. Night floods out of it; day pulls the night back into it.
export function NightKey({ dark, onToggle, label }: { dark: boolean; onToggle: (at: { x: number; y: number }) => void; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={dark}
      data-night-key
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        onToggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className="glass relative grid size-10 shrink-0 place-items-center rounded-full text-foreground transition-transform duration-150 active:scale-[0.9]"
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
        {/* The moon is the sun's disc with a bite taken out by a second circle sliding over it; the rays draw in for the sun. */}
        <mask id="night-key-bite">
          <rect width="24" height="24" fill="#fff" />
          <motion.circle r="6.5" fill="#000" initial={false} animate={dark ? { cx: 26, cy: -2 } : { cx: 16.5, cy: 7.5 }} transition={{ type: "spring", visualDuration: 0.45, bounce: 0.2 }} />
        </mask>
        <motion.circle cx="12" cy="12" fill="currentColor" stroke="none" mask="url(#night-key-bite)" initial={false} animate={{ r: dark ? 4.6 : 7.2 }} transition={{ type: "spring", visualDuration: 0.45, bounce: 0.2 }} />
        <motion.g initial={false} animate={{ opacity: dark ? 1 : 0, scale: dark ? 1 : 0.5, rotate: dark ? 0 : -45 }} style={{ transformOrigin: "12px 12px" }} transition={{ type: "spring", visualDuration: 0.45, bounce: 0.2 }}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={12 + Math.cos(a) * 7.6} y1={12 + Math.sin(a) * 7.6} x2={12 + Math.cos(a) * 9.8} y2={12 + Math.sin(a) * 9.8} />;
          })}
        </motion.g>
      </svg>
    </button>
  );
}

// ----- Chat colours -----

// The colours offered in the row, after "match the theme" and the default ink: the messengers' own blues and greens, then
// the warm ones. Any other is under More colours (the theme sheet's square).
export const ACCENTS = ["#0a84ff", "#2aabee", "#0e9f9a", "#34c759", "#5856d6", "#8e44ec", "#e64a8b", "#e53935", "#f57c00", "#f2b705"];
const RAINBOW = "conic-gradient(from 90deg, #ff5f6d, #ffb347, #f7f35b, #5be39a, #4fc3f7, #8f7cff, #f06ac8, #ff5f6d)";

export function AccentRow({ value, onPick, onMore, labels }: { value: string; onPick: (choice: string) => void; onMore: () => void; labels: { auto: string; plain: string; more: string } }) {
  const picked = value === AUTO_BUBBLE ? "auto" : (bubbleColour(value) ?? (value === DEFAULT_BUBBLE ? "plain" : null));
  const custom = picked && picked !== "auto" && picked !== "plain" && !ACCENTS.includes(picked) ? picked : null;
  const circles: { id: string; choice: string; face: ReactNode; label: string }[] = [
    { id: "auto", choice: AUTO_BUBBLE, label: labels.auto, face: <span className="absolute inset-0 rounded-full" style={{ background: "linear-gradient(135deg, #f4efe5 0 50%, #1d1c1a 50% 100%)" }} /> },
    { id: "plain", choice: DEFAULT_BUBBLE, label: labels.plain, face: <span className="absolute inset-0 rounded-full" style={{ background: DEFAULT_BUBBLE_COLOUR }} /> },
    ...(custom ? [{ id: custom, choice: `${DEFAULT_BUBBLE}@${custom}`, label: custom.toUpperCase(), face: <span className="absolute inset-0 rounded-full" style={{ background: custom }} /> }] : []),
    ...ACCENTS.map((hex) => ({ id: hex, choice: `${DEFAULT_BUBBLE}@${hex}`, label: hex.toUpperCase(), face: <span className="absolute inset-0 rounded-full" style={{ background: hex }} /> })),
  ];
  return (
    <div className="-mx-4 overflow-x-auto px-4 no-scrollbar [mask-image:linear-gradient(to_right,transparent,#000_16px,#000_calc(100%-16px),transparent)]">
      <div role="radiogroup" aria-label={labels.plain} className="flex w-max gap-3 py-1.5">
        {circles.map((c) => {
          const on = picked === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={c.label}
              data-accent={c.id}
              onClick={() => onPick(c.choice)}
              className="relative grid size-9 shrink-0 place-items-center rounded-full focus-visible:outline-none"
            >
              <span className="absolute inset-0 rounded-full transition-transform duration-200 active:scale-90" style={{ transform: on ? "scale(0.78)" : undefined }}>
                {c.face}
              </span>
              {on && (
                <motion.span layoutId="accent-ring" aria-hidden className="pointer-events-none absolute -inset-[1px] rounded-full border-2 border-foreground" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.25 }} />
              )}
            </button>
          );
        })}
        <button type="button" aria-label={labels.more} onClick={onMore} className="relative grid size-9 shrink-0 place-items-center rounded-full transition-transform duration-200 active:scale-90">
          <span className="absolute inset-0 rounded-full" style={{ background: RAINBOW }} />
          <span className="absolute inset-[3px] rounded-full bg-background/70" />
          <span className="relative text-[18px] leading-none font-semibold text-foreground">+</span>
        </button>
      </div>
    </div>
  );
}

// ----- Sliders -----

// Telegram's slider: a thin track, filled up to a round knob, with a dot at each stop it snaps to. Dragging anywhere on it
// moves the knob there; it ticks as it passes each stop. `onSlide` follows the finger (for a live preview); `onChange` has
// the value it is let go at.
export function StopSlider({
  values,
  value,
  onSlide,
  onChange,
  label,
  valueText,
  start,
  end,
  dots = true,
}: {
  values: number[];
  value: number;
  onSlide?: (v: number) => void;
  onChange: (v: number) => void;
  label: string;
  valueText: (v: number) => string;
  start: ReactNode;
  end: ReactNode;
  dots?: boolean;
}) {
  const { dir } = useI18n();
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [live, setLive] = useState<number | null>(null);
  const shown = live ?? value;
  const at = Math.max(0, values.indexOf(nearest(values, shown)));
  const frac = values.length > 1 ? at / (values.length - 1) : 0;
  const fromX = (x: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r) return value;
    let f = Math.min(1, Math.max(0, (x - r.left) / r.width));
    if (dir === "rtl") f = 1 - f;
    return values[Math.round(f * (values.length - 1))];
  };
  const move = (v: number) => {
    if (v === shown) return;
    haptic("selection");
    setLive(v);
    onSlide?.(v);
  };
  const step = (by: number) => {
    const v = values[Math.min(values.length - 1, Math.max(0, at + by))];
    if (v !== value) {
      haptic("selection");
      onSlide?.(v);
      onChange(v);
    }
  };
  return (
    <div className="flex items-center gap-3 py-1">
      <span aria-hidden className="shrink-0 text-muted-foreground">
        {start}
      </span>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={values.length - 1}
        aria-valuenow={at}
        aria-valuetext={valueText(values[at])}
        className="relative h-11 flex-1 cursor-pointer touch-none select-none focus-visible:outline-none"
        onPointerDown={(e) => {
          dragging.current = true;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {}
          move(fromX(e.clientX));
        }}
        onPointerMove={(e) => {
          if (dragging.current) move(fromX(e.clientX));
        }}
        onPointerUp={() => {
          if (!dragging.current) return;
          dragging.current = false;
          const v = live ?? value;
          setLive(null);
          if (v !== value) onChange(v);
        }}
        onPointerCancel={() => {
          dragging.current = false;
          setLive(null);
          onSlide?.(value);
        }}
        onKeyDown={(e) => {
          const fwd = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
          const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
          if (e.key === fwd || e.key === "ArrowUp") step(1);
          else if (e.key === back || e.key === "ArrowDown") step(-1);
          else if (e.key === "Home") step(-values.length);
          else if (e.key === "End") step(values.length);
          else return;
          e.preventDefault();
        }}
      >
        <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-foreground/[0.14]" />
        <span className="absolute start-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-foreground transition-[width] duration-150 ease-out" style={{ width: `${frac * 100}%` }} />
        {dots &&
          values.map((v, i) => (
            <span
              key={v}
              aria-hidden
              className={cn("absolute top-1/2 size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150 rtl:translate-x-1/2", i <= at ? "bg-foreground" : "bg-foreground/25")}
              style={{ insetInlineStart: `${(i / (values.length - 1)) * 100}%` }}
            />
          ))}
        <span
          aria-hidden
          className="absolute top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.08),0_3px_8px_rgb(0_0_0/0.22)] transition-[inset-inline-start] duration-150 ease-out rtl:translate-x-1/2"
          style={{ insetInlineStart: `${frac * 100}%` }}
        />
      </div>
      <span aria-hidden className="shrink-0 text-muted-foreground">
        {end}
      </span>
    </div>
  );
}

function nearest(values: number[], v: number): number {
  return values.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), values[0]);
}

// The corner marks at a corners slider's ends: a square-ish corner and a round one.
export function CornerGlyph({ round }: { round: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d={round ? "M4 17V11a7 7 0 0 1 7-7h6" : "M4 17V6a2 2 0 0 1 2-2h11"} />
    </svg>
  );
}
