"use client";

// Appearance's own controls, after Telegram's: the colour themes as small chat pictures side by side, the chat colours as a
// row of circles, and sliders for the text size and the message corners that move the preview above them as they slide.

import { useEffect, useRef, useState, type ReactNode } from "react";
import * as motion from "motion/react-m";
import { CheckCheck } from "lucide-react";
import { messageFace } from "@/lib/message-face";
import { GlassKnob, type KnobHandle } from "./glass-knob";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { DEFAULT_BUBBLE_COLOUR, textOn } from "@/lib/bubbles";
import { DOODLE_HUES, doodleWash } from "@/lib/look";
import { useI18n } from "./i18n";

// ----- Colour themes -----

export const CLASSIC_WALLPAPER = "doodle-travel";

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
      className="glass relative ms-auto grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-transform duration-150 active:scale-[0.9]"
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

// ----- Sliders -----

// Telegram's slider: a thin track, filled up to a round knob, with a dot at each stop. The knob goes with the finger all the way along,
// from where it was taken hold of; it ticks as it passes each stop, and let go it settles on the nearest. `onSlide` follows the finger (for a live preview); `onChange` has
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
  const knob = useRef<KnobHandle>(null);
  const dragging = useRef(false);
  const [live, setLive] = useState<number | null>(null);
  // Where the finger has it, between stops too; none while it rests.
  const [held, setHeld] = useState<number | null>(null);
  // Let go, it stays on what it was let go on until its owner says that is the value now (or, not taken, a moment later).
  useEffect(() => {
    if (live === null || held !== null) return;
    const wait = window.setTimeout(() => setLive(null), live === value ? 0 : 700);
    return () => window.clearTimeout(wait);
  }, [live, held, value]);
  const shown = live ?? value;
  const at = Math.max(0, values.indexOf(nearest(values, shown)));
  const grab = useRef(0);
  const frac = held ?? (values.length > 1 ? at / (values.length - 1) : 0);
  const f = dir === "rtl" ? 1 - frac : frac;
  const now = useRef(f);
  const place = (v: number, glide: boolean) => {
    const el = track.current;
    if (el) knob.current?.place(el.clientWidth * v, el.clientHeight / 2, glide);
  };
  useEffect(() => {
    now.current = f;
    place(f, true);
  }, [f]);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    // The page can change size under the finger (the text size does that): the knob keeps the way it is on.
    let wide = 0;
    const sizes = new ResizeObserver(() => {
      const w = el.clientWidth;
      if (wide && w) knob.current?.fit(w / wide);
      else place(now.current, false);
      if (w) wide = w;
    });
    sizes.observe(el);
    return () => sizes.disconnect();
  }, []);
  const along = (x: number) => {
    const r = track.current?.getBoundingClientRect();
    if (!r?.width) return frac;
    const f = (x - r.left) / r.width;
    return dir === "rtl" ? 1 - f : f;
  };
  const follow = (x: number) => {
    const f = Math.min(1, Math.max(0, along(x) - grab.current));
    setHeld(f);
    move(values[Math.round(f * (values.length - 1))]);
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
  const bar = (
    <>
        <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-foreground/[0.14]" />
        <span className="absolute start-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-foreground" style={{ width: dir === "rtl" ? "calc(100% - var(--knob, 100%))" : "var(--knob, 0px)" }} />
        {dots &&
          values.map((v, i) => (
            <span
              key={v}
              aria-hidden
              className={cn("absolute top-1/2 size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-150 rtl:translate-x-1/2", i <= at ? "bg-foreground" : "bg-foreground/25")}
              style={{ insetInlineStart: `${(i / (values.length - 1)) * 100}%` }}
            />
          ))}
    </>
  );
  return (
    <div className="flex items-center gap-[22px] py-1">
      {start && (
        <span aria-hidden className="shrink-0 text-muted-foreground">
          {start}
        </span>
      )}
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
          knob.current?.press();
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {}
          // Taken by its knob, it stays where it is under the finger; touched anywhere else, it comes to it.
          const off = along(e.clientX) - frac;
          grab.current = Math.abs(off) * (track.current?.clientWidth ?? 0) <= 24 ? off : 0;
          follow(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging.current) follow(e.clientX);
        }}
        onPointerUp={() => {
          if (!dragging.current) return;
          dragging.current = false;
          knob.current?.release();
          const v = live ?? value;
          setHeld(null);
          if (v !== value) onChange(v);
        }}
        onPointerCancel={() => {
          dragging.current = false;
          knob.current?.release();
          setLive(null);
          setHeld(null);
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
        <span data-under-lens aria-hidden className="absolute inset-0">
          {bar}
        </span>
        <GlassKnob ref={knob} copy={bar} face={<span className="block size-full rounded-full bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.08),0_3px_8px_rgb(0_0_0/0.22)]" />} />
      </div>
      {end && (
        <span aria-hidden className="shrink-0 text-muted-foreground">
          {end}
        </span>
      )}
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

// ----- Colour themes, on their own page -----
// WhatsApp's chat themes and Telegram's colour themes: a page of its own with the theme drawn large (a chat with a reply in it,
// on the theme's wallpaper, in its colours), Day and Night, the themes as small chats to swipe through, the chat colours under
// them, and Apply. Each theme sets the page's light or dark, its wallpaper and its sent colour together.

export type ThemeMode = "day" | "night" | "black";
export interface ThemePreset {
  id: string;
  mode: ThemeMode;
  wallpaper: string;
  accent: string | null;
}
export const THEME_PRESETS: ThemePreset[] = [
  { id: "day", mode: "day", wallpaper: "default", accent: null },
  { id: "classic", mode: "day", wallpaper: CLASSIC_WALLPAPER, accent: "#2aabee" },
  { id: "ocean", mode: "day", wallpaper: "doodle-sea", accent: "#0e9f9a" },
  { id: "garden", mode: "day", wallpaper: "doodle-nature", accent: "#34c759" },
  { id: "blossom", mode: "day", wallpaper: "doodle-love", accent: "#e64a8b" },
  { id: "sunset", mode: "day", wallpaper: "doodle-food", accent: "#f57c00" },
  { id: "night", mode: "night", wallpaper: "default", accent: null },
  { id: "black", mode: "black", wallpaper: "default", accent: null },
  { id: "midnight", mode: "night", wallpaper: "doodle-space", accent: "#5856d6" },
  { id: "deepSea", mode: "night", wallpaper: "doodle-sea", accent: "#2aabee" },
  { id: "aurora", mode: "night", wallpaper: "doodle-party", accent: "#c04bd8" },
  { id: "ember", mode: "night", wallpaper: "doodle-cosy", accent: "#f57c00" },
];

const SURFACE: Record<ThemeMode, { bg: string; inBg: string; inText: string; muted: string; glass: string; ink: string; l: number; c: number }> = {
  day: { bg: "#f4efe5", inBg: "#ffffff", inText: "#1d1b18", muted: "rgb(29 27 24 / 0.5)", glass: "rgb(255 255 255 / 0.82)", ink: DEFAULT_BUBBLE_COLOUR, l: 0.76, c: 0.15 },
  night: { bg: "#1d1c1a", inBg: "#2e2c29", inText: "#f3efe6", muted: "rgb(243 239 230 / 0.5)", glass: "rgb(46 44 41 / 0.86)", ink: "#ece6da", l: 0.64, c: 0.18 },
  black: { bg: "#000000", inBg: "#1c1c1e", inText: "#f2f2f2", muted: "rgb(242 242 242 / 0.5)", glass: "rgb(28 28 30 / 0.9)", ink: "#ece6da", l: 0.64, c: 0.18 },
};

// The theme's chat background: plain, or its doodles on their wash, in the theme's own day or night whatever the page is in now.
export function themeBackground(p: { mode: ThemeMode; wallpaper: string }, tile = 420): string {
  const s = SURFACE[p.mode];
  const set = p.wallpaper.startsWith("doodle-") ? (p.wallpaper.slice(7) as keyof typeof DOODLE_HUES) : null;
  const hues = set ? DOODLE_HUES[set] : null;
  if (!set || !hues) return s.bg;
  return `url("/wallpapers/doodles/${set}${tile < 200 ? "-small" : ""}${p.mode === "day" ? "" : "-night"}.webp?v=5") 0 0 / ${tile}px ${tile}px, ${doodleWash(hues, s.l, s.c)}`;
}

// A theme as a swatch: its background with one thick bubble received and one sent, and nothing else (Telegram's).
export function ThemeSwatch({ preset, accent, tall = false }: { preset: ThemePreset; accent: string | null; tall?: boolean }) {
  const s = SURFACE[preset.mode];
  const out = accent ?? preset.accent ?? s.ink;
  const c = { bg: s.bg, in: s.inBg, inText: s.inText, out, outText: textOn(out) };
  const face = (mine: boolean) => ({ ...messageFace(mine, c), padding: 0 });
  return (
    <span aria-hidden className="absolute inset-0 block" style={{ background: themeBackground(preset, tall ? 220 : 120) }}>
      {tall ? (
        // A little chat: two in, two out.
        <span className="absolute inset-x-[9%] inset-y-[9%] flex flex-col justify-end gap-[6px]">
          <span className="h-[18px] w-[58%] self-start rounded-[9px]" style={{ ...face(false), borderRadius: 9 }} />
          <span className="h-[28px] w-[74%] self-start rounded-[11px]" style={{ ...face(false), borderRadius: 11 }} />
          <span className="h-[18px] w-[52%] self-end rounded-[9px]" style={{ ...face(true), borderRadius: 9 }} />
          <span className="h-[28px] w-[70%] self-end rounded-[11px]" style={{ ...face(true), borderRadius: 11 }} />
        </span>
      ) : (
        <>
          <span className="absolute start-[11%] top-[17%] h-[27%] w-[62%] rounded-[999px]" style={face(false)} />
          <span className="absolute end-[11%] bottom-[17%] h-[27%] w-[62%] rounded-[999px]" style={face(true)} />
        </>
      )}
    </span>
  );
}

// A chat as a theme draws it, in real words: a message in, your reply quoting it, and one more in, in the message style picked.
// Every colour is the theme's own, so a night theme previews dark on a day page.
export function ThemeChat({ preset, accent, words }: { preset: ThemePreset; accent: string | null; words: { a: string; b: string; c: string; who: string; time: (offset: number) => string } }) {
  const s = SURFACE[preset.mode];
  const out = accent ?? preset.accent ?? s.ink;
  const c = { bg: s.bg, in: s.inBg, inText: s.inText, out, outText: textOn(out) };
  const theirs = messageFace(false, c);
  const yours = messageFace(true, c);
  const base = { borderRadius: "var(--corners, 20px)", padding: "7px 12px" };
  const time = (offset: number, mine: boolean) => (
    <span suppressHydrationWarning className="ms-2 inline-flex translate-y-[3px] items-center gap-0.5 text-[11px] tabular-nums opacity-60">
      {words.time(offset)}
      {mine && <CheckCheck size={14} strokeWidth={2.2} />}
    </span>
  );
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2 px-3.5 py-4 text-[15px] leading-[1.35]" style={{ background: themeBackground(preset, 384) }}>
      <p className="max-w-[80%] self-start" style={{ ...base, ...theirs }}>
        {words.a}
        {time(180_000, false)}
      </p>
      <div className="max-w-[82%] self-end" style={{ ...base, padding: "6px 8px 7px", ...yours }}>
        <QuoteFace name={words.who} text={words.a} />
        <span className="px-1">{words.b}</span>
        {time(120_000, true)}
      </div>
      <p className="max-w-[80%] self-start" style={{ ...base, ...theirs }}>
        {words.c}
        {time(60_000, false)}
      </p>
    </div>
  );
}

// A reply's quote as messages draw it (messages.tsx, ReplyQuote): a bar down its side, the name over the words, on a wash.
export function QuoteFace({ name, text }: { name: string; text: string }) {
  return (
    <span className="relative mb-1 block overflow-hidden rounded-[8px] bg-current/12 py-[3px] ps-[11px] pe-2.5 text-[0.84em] leading-[1.3]">
      <span className="absolute inset-y-0 start-0 w-[3px] bg-current" />
      <span className="block truncate font-semibold">{name}</span>
      <span className="block truncate opacity-80">{text}</span>
    </span>
  );
}

// A row of cards to swipe through keeps the one in use in sight: at once as the page opens, gliding when another is chosen. (With
// a night theme on, the row stood at Day with nothing marked.)
export function useChosenInSight<T>(chosen: T) {
  const row = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  useEffect(() => {
    const el = row.current;
    const card = el?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (!el || !card) return;
    const a = el.getBoundingClientRect();
    const b = card.getBoundingClientRect();
    const by = b.left + b.width / 2 - (a.left + a.width / 2);
    const still = !seen.current || matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reduceMotion === "true";
    el.scrollBy({ left: by, behavior: still ? "instant" : "smooth" });
    seen.current = true;
  }, [chosen]);
  return row;
}

