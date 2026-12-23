"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { GlassKnob, type KnobHandle } from "./glass-knob";
import { cn } from "@/lib/cn";
import { Unfold, spring, useLayer, useThumbSlide } from "./ui";
import { useI18n } from "./i18n";

// Every colour choice in the app is made the same way (ColourPicker): the ready colours as round swatches, each a 44px target on
// a phone, with a ring round the one in hand that glides to the next one picked (Swatches); and any colour at all, mixed on three
// sliders made for a finger — the colour itself, how dark it is, and how see-through — with the colour being made shown beside
// the ready ones. The draw dock's wheel opens it above its capsule (ColourPopover); a text or voice update opens it in a panel
// (ColourPanel): from the foot on a phone, where a thumb is, and under its button on a computer. Arrow keys move along the
// swatches and the sliders, following the reading direction.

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

const PANEL_RISE = { type: "spring", visualDuration: 0.38, bounce: 0 } as const;

// A colour choice over a card: a panel that stays open while colours are tried, the card changing behind it. It rises from the
// card's foot, over the composer's own controls (which step aside for it), within a thumb's reach on a phone, and on a computer
// too, where dropping from the button at the top would cover the words being coloured. A tap outside it, Done or Escape puts it
// away.
export function ColourPanel({ open, onClose, title, header, light, children }: { open: boolean; onClose: () => void; title: string; header?: ReactNode; light: boolean; children: ReactNode }) {
  const { t } = useI18n();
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
  const surface = light ? "bg-white/80 text-[#1d1b18] shadow-[0_24px_50px_-20px_rgb(0_0_0/0.45),inset_0_0_0_1px_rgb(0_0_0/0.06)]" : "bg-[#1b1a18]/60 text-white shadow-[0_24px_50px_-20px_rgb(0_0_0/0.7),inset_0_0_0_1px_rgb(255_255_255/0.1)]";
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={root}
          key="colour-panel"
          role="dialog"
          aria-label={title}
          className={cn("absolute inset-x-2 bottom-[max(8px,env(safe-area-inset-bottom))] z-40 mx-auto max-w-[420px] origin-bottom rounded-[28px] px-3.5 pt-3 pb-4 backdrop-blur-2xl backdrop-saturate-150", surface)}
          // It opens upward out of the card's foot, its top edge travelling up to its place (not grown like a circle from a
          // point), its controls settling in just behind it; it folds back down the way it came, quicker.
          initial={{ opacity: 0, y: 16, clipPath: "inset(100% 0% 0% 0% round 28px)" }}
          animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 28px)" }}
          exit={{ opacity: 0, y: 12, clipPath: "inset(100% 0% 0% 0% round 28px)", transition: { type: "spring", visualDuration: 0.26, bounce: 0 } }}
          transition={{ ...PANEL_RISE, opacity: { duration: 0.16 } }}
          data-colour-panel
        >
          <div className="flex h-9 items-center justify-between gap-3">
            {header ?? <p className="ps-1 text-[15px] font-semibold">{title}</p>}
            <button
              type="button"
              onClick={onClose}
              className={cn("hit-area relative h-8 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors active:scale-[0.96]", light ? "bg-[#1d1b18]/[0.08] hover:bg-[#1d1b18]/[0.13]" : "bg-white/15 hover:bg-white/25")}
            >
              {t("common.done")}
            </button>
          </div>
          <motion.div className="pt-3" initial={{ opacity: 0, transform: "translateY(10px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={{ type: "spring", visualDuration: 0.36, bounce: 0, delay: 0.05 }}>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ----- Any colour -----

// A colour as it is kept: "#rrggbb", or "#rrggbbaa" when it is see-through.
export const COLOUR_HEX = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;
type Rgba = { r: number; g: number; b: number; a: number };
type Mix = { h: number; s: number; l: number; a: number };
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
function parseHex(hex: string): Rgba {
  const ok = COLOUR_HEX.test(hex);
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  return ok ? { r: n(1), g: n(3), b: n(5), a: hex.length === 9 ? n(7) / 255 : 1 } : { r: 255, g: 255, b: 255, a: 1 };
}
const byte = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0");
function rgbaHex({ r, g, b, a }: Rgba): string {
  return `#${byte(r)}${byte(g)}${byte(b)}${a < 0.995 ? byte(a * 255) : ""}`;
}
function toMix(hex: string): Mix {
  const { r, g, b, a } = parseHex(hex);
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : max === R ? 60 * (((G - B) / d) % 6) : max === G ? 60 * ((B - R) / d + 2) : 60 * ((R - G) / d + 4);
  return { h: (h + 360) % 360, s, l, a };
}
function mixRgb({ h, s, l }: Pick<Mix, "h" | "s" | "l">): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}
const mixHex = (m: Mix) => {
  const [r, g, b] = mixRgb(m);
  return rgbaHex({ r, g, b, a: m.a });
};
const css = (m: Pick<Mix, "h" | "s" | "l">, a = 1) => {
  const [r, g, b] = mixRgb(m);
  return `rgb(${Math.round(r)} ${Math.round(g)} ${Math.round(b)} / ${a})`;
};
// How light a colour reads (0 black, 1 white), over white where it is see-through.
export function colourLightness(hex: string): number {
  const { r, g, b, a } = parseHex(hex);
  const lin = (c: number) => {
    const v = (c * a + 255 * (1 - a)) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
// How dark a colour is, as the slider has it: 0 is nearly white, 1 nearly black, a colour at its fullest in the middle.
const LIGHTEST = 0.97;
const DARKEST = 0.04;
const darknessOf = (l: number) => clamp01((LIGHTEST - l) / (LIGHTEST - DARKEST));
const lightnessAt = (d: number) => LIGHTEST - d * (LIGHTEST - DARKEST);
// The faint checks that show through a colour that can be seen through.
// The most see-through a colour can be made: the end of the slider, so the slider runs its whole length and never stops short.
const MOST_CLEAR = 0.9;
const CHECKS = "repeating-conic-gradient(rgb(0 0 0 / 0.16) 0 25%, rgb(255 255 255 / 0.9) 0 50%) 0 0 / 10px 10px";

// One of the three sliders: a track the height of a fingertip drawn in what it changes, and a round thumb filled with the colour
// being made, which grows a little while it's held. A tap anywhere on the track jumps there; arrows step 1%, Shift 10%.
function ColourSlider({ label, value, onChange, track, thumb, valueText, rtl, light }: { label: string; value: number; onChange: (v: number) => void; track: string; thumb: string; valueText: string; rtl: boolean; light: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const knob = useRef<KnobHandle>(null);
  const f = rtl ? 1 - value : value;
  const now = useRef(f);
  const place = (v: number, glide: boolean) => {
    const el = ref.current;
    if (el) knob.current?.place(16 + (el.clientWidth - 32) * v, el.clientHeight / 2, glide);
  };
  useEffect(() => {
    now.current = f;
    place(f, true);
  }, [f]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sizes = new ResizeObserver(() => place(now.current, false));
    sizes.observe(el);
    return () => sizes.disconnect();
  }, []);
  // A drag is passed on once a frame, with the last place the finger reached: however fast it moves, what takes the colour is
  // drawn at the screen's pace rather than once per move, and never falls behind.
  const pending = useRef<{ v: number; frame: number }>({ v: 0, frame: 0 });
  useEffect(() => () => cancelAnimationFrame(pending.current.frame), []);
  const at = (x: number) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const f = clamp01((x - r.left - 16) / Math.max(1, r.width - 32));
    pending.current.v = rtl ? 1 - f : f;
    if (!pending.current.frame)
      pending.current.frame = requestAnimationFrame(() => {
        pending.current.frame = 0;
        onChange(pending.current.v);
      });
  };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    knob.current?.press();
    at(e.clientX);
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.1 : 0.01;
    const across = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      return onChange(e.key === "Home" ? 0 : 1);
    }
    if (!across) return;
    e.preventDefault();
    onChange(clamp01(value + (rtl && (e.key === "ArrowRight" || e.key === "ArrowLeft") ? -across : across) * step));
  };
  const bar = <span className={cn("block size-full rounded-full", light ? "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1),inset_0_1px_3px_rgb(0_0_0/0.18)]" : "shadow-[inset_0_0_0_1px_rgb(255_255_255/0.14),inset_0_1px_3px_rgb(0_0_0/0.35)]")} style={{ background: track }} />;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between px-1 text-[12.5px] font-semibold">
        <span className="opacity-85">{label}</span>
      </div>
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value * 100)}
        aria-valuetext={valueText || undefined}
        onPointerDown={down}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && at(e.clientX)}
        onPointerUp={() => knob.current?.release()}
        onPointerCancel={() => knob.current?.release()}
        onKeyDown={key}
        className={cn("relative h-8 cursor-pointer touch-none rounded-full outline-none select-none focus-visible:ring-2 focus-visible:ring-offset-2", light ? "focus-visible:ring-[#1d1b18] focus-visible:ring-offset-white/0" : "focus-visible:ring-white focus-visible:ring-offset-transparent")}
        data-colour-slider
      >
        <span data-under-lens aria-hidden className="pointer-events-none absolute inset-0">
          {bar}
        </span>
        {/* Under the finger it follows at once and is clear glass; moved from outside (the colour of something else picked), it
            glides to its place rather than jumping there. */}
        <GlassKnob ref={knob} size={30} copy={bar} face={<span className="block size-full rounded-full border-[3px] border-white shadow-[0_4px_14px_-3px_rgb(0_0_0/0.55),0_0_0_0.5px_rgb(0_0_0/0.25)]" style={{ background: thumb }} />} />
      </div>
    </div>
  );
}

// The swatch at the end of a row of ready colours that opens the whole picker: ringed in every colour, and filled with the
// colour in hand when it is one of the person's own (ringed as picked then too).
export function MixSwatch({ value, custom, open, onClick, label, tone = "dark" }: { value: string; custom: boolean; open: boolean; onClick: () => void; label: string; tone?: "dark" | "theme" }) {
  return (
    <button
      type="button"
      data-colour-toggle
      aria-label={label}
      title={label}
      aria-expanded={open}
      aria-haspopup="dialog"
      onClick={onClick}
      className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full transition-transform duration-150 hover:scale-105 active:scale-[0.92]"
    >
      <span aria-hidden className="grid size-[28px] place-items-center rounded-full p-[3px]" style={{ background: "conic-gradient(#ff3b30, #ff9500, #ffcc00, #34c759, #5ac8fa, #007aff, #af52de, #ff2d55, #ff3b30)" }}>
        <span className={cn("block size-full rounded-full ring-2", tone === "dark" ? "ring-[#1b1a18]" : "ring-(--surface)")} style={{ background: custom ? `linear-gradient(${value}, ${value}), ${CHECKS}` : tone === "dark" ? "#1b1a18" : "var(--surface)" }} />
      </span>
      {custom && <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-full border-[2.5px]", tone === "dark" ? "border-white" : "border-foreground")} />}
    </button>
  );
}

// The two-way switch at the head of a panel (what the colour is for): a pill whose light glides to the one picked. It is the
// same thumb as every row of choices (useThumbSlide): held, it swells a little and clears, and can be slid to the other side;
// let go, it shrinks back into its place on a spring with no bounce.
export function PanelSwitch<T extends string>({ options, value, onChange, label, light }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string; light: boolean }) {
  const at = Math.max(0, options.findIndex((o) => o.value === value));
  const { ref, handlers, thumbStyle, held, lit } = useThumbSlide({ count: options.length, at, inset: 3, onPick: (i) => onChange(options[i].value) });
  return (
    <div ref={ref} role="tablist" aria-label={label} className={cn("relative isolate flex h-9 min-w-0 flex-1 touch-pan-y rounded-full p-[3px] select-none", light ? "bg-[#1d1b18]/[0.07]" : "bg-white/[0.1]")} {...handlers}>
      <span
        aria-hidden
        className={cn(
          "absolute inset-y-[3px] -z-10 rounded-full",
          held ? (light ? "bg-[#1d1b18]/80 shadow-[0_8px_18px_-6px_rgb(0_0_0/0.4)]" : "bg-white/90 shadow-[0_8px_18px_-6px_rgb(0_0_0/0.5)]") : light ? "bg-[#1d1b18] shadow-[0_2px_8px_-2px_rgb(0_0_0/0.35)]" : "bg-white shadow-[0_2px_8px_-2px_rgb(0_0_0/0.35)]",
        )}
        style={{ ...thumbStyle, transition: thumbStyle.transition === "none" ? "none" : `${thumbStyle.transition}, background-color 200ms ease-out, box-shadow 200ms ease-out` }}
      />
      {options.map((o, i) => {
        const on = lit(i);
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={o.value === value}
            onClick={() => onChange(o.value)}
            data-colour-target={o.value}
            className={cn("relative min-w-0 flex-1 rounded-full px-2 text-[13px] font-semibold transition-[color,opacity] duration-200", on ? (light ? "text-white" : "text-[#1d1b18]") : "opacity-70 hover:opacity-100", o.value === value && "touch-none")}
          >
            <span className="relative block truncate">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

// Every colour choice: three sliders, the colour itself, how dark it is, and (with `alpha`) how see-through, each drawn in what
// it changes and starting from the colour in hand (`hex`). The colour shows where it's going — the card, the pen — as it is made.
// `reserve`: the see-through slider's room is kept even while it isn't shown, for a panel that switches between a colour with
// it and one without (a text update's words and background), so the panel keeps one size and nothing moves on the switch.
export function ColourPicker({ hex, onMix, alpha = false, reserve = false, light }: { hex: string; onMix: (hex: string) => void; alpha?: boolean; reserve?: boolean; light: boolean }) {
  const { t, dir } = useI18n();
  const rtl = dir === "rtl";
  // The mix is kept here rather than worked out from the hex each time, so a colour made all dark keeps its colour, and the
  // colour of a grey isn't lost: it comes back from the hex only when the colour in hand changes from outside.
  const [mix, setMix] = useState<Mix>(() => toMix(hex));
  const [seen, setSeen] = useState(hex);
  // Whether the darkness was set here by hand, since the colour in hand last came from outside.
  const [ownDark, setOwnDark] = useState(false);
  if (seen !== hex) {
    setSeen(hex);
    if (hex.toLowerCase() !== mixHex(mix).toLowerCase()) {
      setMix(toMix(hex));
      setOwnDark(false);
    }
  }
  // Moving the colour keeps the darkness. Only a white, a black or a grey whose darkness wasn't set here (the words' white, the
  // pen's ink) has no colour to keep it for: the colour comes in at its fullest, in the middle. A grey made darker or lighter
  // here keeps that darkness, within the slider's ends, so the colour shows.
  const hueTo = (v: number): Mix => {
    if (mix.s >= 0.2) return { ...mix, h: v * 360 };
    const l = ownDark ? Math.min(LIGHTEST, Math.max(DARKEST, mix.l)) : mix.l > 0.88 || mix.l < 0.14 ? 0.5 : mix.l;
    return { ...mix, h: v * 360, s: 0.8, l };
  };
  const change = (next: Mix) => {
    setMix(next);
    onMix(mixHex(next));
  };
  const pure = { h: mix.h, s: Math.max(mix.s, 0.001), l: 0.5 };
  const side = rtl ? "left" : "right";
  return (
    <div className="flex flex-col gap-3.5" data-colour-picker>
      <ColourSlider
        label={t("media.editor.colour")}
        value={mix.h / 360}
        valueText=""
        onChange={(v) => change(hueTo(v))}
        track={`linear-gradient(to ${side}, ${[0, 30, 60, 90, 120, 160, 200, 240, 280, 320, 360].map((h) => css({ h: h % 360, s: 0.85, l: 0.52 })).join(", ")})`}
        thumb={css(mix)}
        rtl={rtl}
        light={light}
      />
      <ColourSlider
        label={t("media.editor.darkness")}
        value={darknessOf(mix.l)}
        valueText={`${Math.round(darknessOf(mix.l) * 100)}%`}
        onChange={(v) => {
          setOwnDark(true);
          change({ ...mix, l: lightnessAt(v) });
        }}
        track={`linear-gradient(to ${side}, ${css({ ...pure, l: LIGHTEST })}, ${css(pure)}, ${css({ ...pure, l: DARKEST })})`}
        thumb={css(mix)}
        rtl={rtl}
        light={light}
      />
      {reserve ? (
        <div aria-hidden={!alpha || undefined} inert={!alpha || undefined} className={cn("-mx-1 px-1 pb-1 transition-[opacity,visibility] duration-200", !alpha && "invisible opacity-0")}>
          <ColourSlider
            label={t("media.editor.transparency")}
            value={clamp01((1 - mix.a) / MOST_CLEAR)}
            valueText={`${Math.round((1 - mix.a) * 100)}%`}
            onChange={(v) => change({ ...mix, a: 1 - v * MOST_CLEAR })}
            track={`linear-gradient(to ${side}, ${css(mix, 1)}, ${css(mix, 1 - MOST_CLEAR)}), ${CHECKS}`}
            thumb={`linear-gradient(${css(mix, mix.a)}, ${css(mix, mix.a)}), ${CHECKS}`}
            rtl={rtl}
            light={light}
          />
        </div>
      ) : (
      <AnimatePresence initial={false}>
        {alpha && (
          <Unfold key="alpha" className="-mx-1 overflow-hidden px-1 pb-1">
            <ColourSlider
              label={t("media.editor.transparency")}
              value={clamp01((1 - mix.a) / MOST_CLEAR)}
              valueText={`${Math.round((1 - mix.a) * 100)}%`}
              onChange={(v) => change({ ...mix, a: 1 - v * MOST_CLEAR })}
              track={`linear-gradient(to ${side}, ${css(mix, 1)}, ${css(mix, 1 - MOST_CLEAR)}), ${CHECKS}`}
              thumb={`linear-gradient(${css(mix, mix.a)}, ${css(mix, mix.a)}), ${CHECKS}`}
              rtl={rtl}
              light={light}
            />
          </Unfold>
        )}
      </AnimatePresence>
      )}
    </div>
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
  void rtl;
  const root = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  // The first slider takes focus when it opens, so the arrows go straight to work.
  useEffect(() => {
    root.current?.querySelector<HTMLElement>("[data-colour-slider]")?.focus({ preventScroll: true });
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
  return (
    <motion.div
      ref={root}
      role="dialog"
      aria-label={labels.dialog}
      // It unfolds upward from the pen, its top edge travelling up to its place, rather than growing out of a point.
      initial={{ opacity: 0, y: 8, clipPath: "inset(100% 0% 0% 0% round 26px)" }}
      animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 26px)" }}
      exit={{ opacity: 0, y: 6, clipPath: "inset(100% 0% 0% 0% round 26px)", transition: { type: "spring", visualDuration: 0.22, bounce: 0 } }}
      transition={{ ...PANEL_RISE, opacity: { duration: 0.14 } }}
      className={cn("absolute z-30 w-[min(340px,calc(100vw-24px))] origin-bottom rounded-[26px] bg-[#1b1a18]/92 px-3.5 pt-3 pb-4 text-white shadow-[0_18px_40px_-14px_rgb(0_0_0/0.7),inset_0_0_0_1px_rgb(255_255_255/0.12)] backdrop-blur-2xl backdrop-saturate-150 select-none", placement)}
      data-pen-colours
    >
      <ColourPicker hex={value} onMix={onPick} alpha light={false} />
    </motion.div>
  );
}
