"use client";

// Words written on a picture: on a photo (photo-editor.tsx) and on a video update (status-video-editor.tsx). How they can look
// (plain, on a box of colour, or outlined; six faces; any colour), and the screen they are written on: the picture dims, the
// words are written large in the middle, and their size, look, face and colour sit above the keyboard.

import { useLayoutEffect, useId, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type Ref, type RefObject } from "react";
import * as motion from "motion/react-m";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { fade, spring, useReduceMotion } from "./ui";
import { COLOUR_HEX, ColourPopover, MixSwatch, SWATCHES, Swatches as SwatchRow, colourLightness } from "./colour-popover";

// Plain letters, letters on a box of colour, or letters outlined in a colour that shows on the photo.
export type TextStyle = "plain" | "box" | "outline";
// The looks text is set in: the page's own font, a serif, a rounded one, a monospace one, a tall condensed one and a
// handwritten one.
export type TextFont = "sans" | "serif" | "rounded" | "mono" | "impact" | "hand";

// Writing a piece of text: the words live in the field itself; this is how they look. `px` is the letters' size on
// screen, and `id` the text being changed (null for new text).
export interface Typing {
  id: string | null;
  initial: string;
  color: string;
  style: TextStyle;
  font: TextFont;
  px: number;
  startPx: number;
  empty: boolean;
}

// The words' sizes, in pixels on screen.
export const TEXT_MIN = 16;
export const TEXT_MAX = 96;
export const TEXT_START = 34;

// How text is set: bold, lines 1.25 apart, at most 11 letters' sizes wide; a box has this much room around the words.
export const TEXT_WEIGHT = 700;
export const LINE_EM = 1.25;
export const WRAP_EM = 11;
export const BOX_PAD = { x: 0.42, y: 0.2, radius: 0.36 };
export const PLAIN_PAD = { x: 0.12, y: 0.06 };

export const LIGHT = new Set<string>(["#ffffff"]);
export const INK = "#161514";

// The looks text is set in, each with its stack of faces. Sans is the page's own font.
export const TEXT_FONTS: { key: TextFont; stack: string }[] = [
  { key: "sans", stack: "" },
  { key: "serif", stack: 'Georgia, "Times New Roman", Times, serif' },
  { key: "rounded", stack: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", "Nunito", system-ui, sans-serif' },
  { key: "mono", stack: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' },
  { key: "impact", stack: 'Impact, "Haettenschweiler", "Arial Narrow Bold", sans-serif' },
  { key: "hand", stack: '"Brush Script MT", "Segoe Script", "Comic Sans MS", cursive' },
];
export const TEXT_STYLES: TextStyle[] = ["plain", "box", "outline"];
// The outline's full width, in letters' sizes: half of it shows outside the letters, so the letters keep their size.
export const OUTLINE_EM = 0.16;
// The look of a button in the tool rows: round, and a metal-white fill when it is the one in use.
export const CHOICE = "hit-area relative grid h-11 w-full place-items-center rounded-[14px] transition-[background-color,color] focus-light";
export const fontFamilyOf = (font: TextFont | undefined, page: string) => TEXT_FONTS.find((f) => f.key === (font ?? "sans"))?.stack || page || "sans-serif";
export const isTextFont = (v: unknown): v is TextFont => typeof v === "string" && TEXT_FONTS.some((f) => f.key === v);
export const isTextStyle = (v: unknown): v is TextStyle => v === "plain" || v === "box" || v === "outline";

// A colour that shows on the given one: dark on a light colour, white on a dark one.
// A colour of the person's own (any hex, see-through or not) is read for how light it is.
export const contrastOf = (c: string) => (LIGHT.has(c) || (!SWATCHES.some((s) => s.value === c) && COLOUR_HEX.test(c) && colourLightness(c) > 0.5) ? INK : "#ffffff");
// The colour of the words: their own colour, or on a box, a colour that shows on the box.
export const inkOf = (m: { style: TextStyle; color: string }) => (m.style === "box" ? contrastOf(m.color) : m.color);

// The bright pill that finishes a step (Done), on the dark editors.
export const DONE_BUTTON = "metal-bright inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-5 text-[14.5px] font-semibold transition-transform active:scale-[0.96] focus-light";

// The part of the window the keyboard leaves free, while writing on a phone: the text and its colours stay above it.
function subscribeViewport(cb: () => void) {
  const v = window.visualViewport;
  v?.addEventListener("resize", cb);
  v?.addEventListener("scroll", cb);
  return () => {
    v?.removeEventListener("resize", cb);
    v?.removeEventListener("scroll", cb);
  };
}
export function useVisibleArea() {
  const raw = useSyncExternalStore(
    subscribeViewport,
    () => {
      const v = window.visualViewport;
      return v ? `${v.offsetTop}:${v.height}` : "";
    },
    () => "",
  );
  if (!raw) return null;
  const [top, height] = raw.split(":").map(Number);
  return { top, height };
}

// The screen words are written on. It takes the words and the focus as it opens, with the caret at the end; Enter, Done or a
// tap beside the words finishes them (onDone). `maxWidth` is the widest a line gets on screen; `family` is the page's own face,
// for the sans look; `barWidth` lines the Done button up with the picture's edge.
export function TextWriter({ typing, onChange, onDone, fieldRef, maxWidth, family, barWidth }: { typing: Typing; onChange: (patch: Partial<Typing>) => void; onDone: () => void; fieldRef: RefObject<HTMLDivElement | null>; maxWidth: number; family: string; barWidth?: CSSProperties }) {
  const { t, dir } = useI18n();
  const reduce = useReduceMotion();
  const rtl = dir === "rtl";
  const visible = useVisibleArea();
  const pad = typing.style === "box" ? BOX_PAD : PLAIN_PAD;
  useLayoutEffect(() => {
    const el = fieldRef.current;
    if (!el) return;
    el.textContent = typing.initial;
    el.focus({ preventScroll: true });
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <motion.div
      key="typing"
      data-editor-typing
      className="fixed inset-x-0 z-10 flex flex-col bg-black/60"
      style={visible ? { top: visible.top, height: visible.height } : { top: 0, bottom: 0 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={fade}
      onPointerDown={(e) => {
        // A tap beside the words finishes them.
        if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.typingSpace !== undefined) {
          e.preventDefault();
          onDone();
        }
      }}
    >
      <div style={barWidth} className="mx-auto flex min-h-[60px] w-full max-w-[640px] items-center gap-1 px-2 pt-[max(10px,env(safe-area-inset-top))] pb-2">
        <span className="min-w-0 flex-1" />
        <button type="button" onClick={onDone} className={DONE_BUTTON}>
          {t("common.done")}
        </button>
      </div>
      <div data-typing-space className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-6">
        <div
          className="max-w-full font-bold"
          style={{
            fontSize: typing.px,
            lineHeight: LINE_EM,
            background: typing.style === "box" ? typing.color : undefined,
            color: inkOf(typing),
            padding: `${pad.y}em ${pad.x}em`,
            borderRadius: `${BOX_PAD.radius}em`,
            fontFamily: fontFamilyOf(typing.font, family),
            textShadow: typing.style === "plain" && typing.color !== INK ? "0 0.03em 0.18em rgb(0 0 0 / 0.35)" : undefined,
            ...(typing.style === "outline" ? { WebkitTextStroke: `${typing.px * OUTLINE_EM}px ${contrastOf(typing.color)}`, paintOrder: "stroke fill" } : {}),
          }}
        >
          <div className="grid text-center">
            {typing.empty && (
              <span aria-hidden className="pointer-events-none [grid-area:1/1] opacity-45" style={{ maxWidth: maxWidth }}>
                {t("media.editor.textPlaceholder")}
              </span>
            )}
            <div
              ref={fieldRef}
              contentEditable="plaintext-only"
              role="textbox"
              aria-multiline="true"
              aria-label={t("media.editor.textField")}
              dir="auto"
              enterKeyHint="done"
              data-editor-text-field
              onInput={(e) => {
                const empty = !(e.currentTarget.textContent ?? "").trim();
                if (typing.empty !== empty) onChange({ empty });
              }}
              onKeyDown={(e) => {
                // Enter finishes, as on WhatsApp; Shift and Enter starts a new line.
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  onDone();
                }
              }}
              className="min-w-[0.6em] whitespace-pre-wrap outline-none [grid-area:1/1] [overflow-wrap:anywhere]"
              style={{ maxWidth: maxWidth, caretColor: inkOf(typing), outline: "none", fontFamily: fontFamilyOf(typing.font, family) }}
            />
          </div>
        </div>
      </div>
      <motion.div
        className="flex shrink-0 justify-center bg-linear-to-t from-black/85 to-transparent px-4 pt-8 pb-[max(10px,env(safe-area-inset-bottom))]"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...spring, delay: 0.04 }}
      >
      <Dock>
        <SizeSlider
          label={t("media.editor.textSize")}
          value={typing.px}
          min={TEXT_MIN}
          max={TEXT_MAX}
          rtl={rtl}
          onChange={(px) => onChange({ px })}
          ends={[<span key="small" className="text-[12px] leading-none font-bold">A</span>, <span key="large" className="text-[21px] leading-none font-bold">A</span>]}
        />
        {/* The look and the font, in one panel: the plain, box or outline look on top, then the fonts, the chosen one of each highlighted. */}
        <div role="group" aria-label={t("media.editor.look")} className="flex w-full flex-col gap-2">
          <div className="grid grid-cols-3 gap-1.5">
          {TEXT_STYLES.map((s) => {
            const on = typing.style === s;
            const label = t(s === "box" ? "media.editor.textBox" : s === "outline" ? "media.editor.textOutline" : "media.editor.textPlain");
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                aria-label={label}
                title={label}
                onClick={() => onChange({ style: s })}
                className={cn(CHOICE, on ? "metal-bright" : "bg-white/[0.06] text-white/80 hover:bg-white/[0.12] hover:text-white")}
              >
                <StyleGlyph style={s} />
              </button>
            );
          })}
          </div>
          <div className="grid grid-cols-6 gap-1.5">
          {TEXT_FONTS.map((f) => {
            const on = typing.font === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={on}
                aria-label={t(`media.editor.font.${f.key}`)}
                title={t(`media.editor.font.${f.key}`)}
                onClick={() => onChange({ font: f.key })}
                className={cn(CHOICE, on ? "metal-bright" : "bg-white/[0.06] text-white/80 hover:bg-white/[0.12] hover:text-white")}
              >
                <FontGlyph stack={fontFamilyOf(f.key, family)} />
              </button>
            );
          })}
          </div>
        </div>
        <Swatches
          label={t("media.editor.colour")}
          value={typing.color}
          rtl={rtl}
          onChange={(color, keep) => {
            onChange({ color });
            if (!keep) fieldRef.current?.focus({ preventScroll: true });
          }}
          onDone={() => fieldRef.current?.focus({ preventScroll: true })}
        />
      </Dock>
      </motion.div>
    </motion.div>
  );
}

// The slider the zoom, the pen and the text sizes share: white on the dark editor, with a metal thumb.
export const RANGE = cn(
  "h-1.5 min-w-0 cursor-pointer appearance-none rounded-full [--focus-offset:4px] focus-light",
  "[&::-webkit-slider-thumb]:size-[22px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[linear-gradient(180deg,#ffffff,#ececec_55%,#bdbdbd)] [&::-webkit-slider-thumb]:shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_4px_10px_-3px_rgb(0_0_0/0.6)]",
  "[&::-moz-range-thumb]:size-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[linear-gradient(180deg,#ffffff,#ececec_55%,#bdbdbd)]",
);

// The panel the drawing and the text tools sit in, at the bottom: the same on a phone and on a wide screen.
export function Dock({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col items-center gap-3.5 rounded-[26px] bg-[rgb(22_22_20/0.8)] px-4 pt-4 pb-3.5 shadow-[0_20px_44px_-22px_rgb(0_0_0/0.95),inset_0_1px_0_rgb(255_255_255/0.08)] ring-1 ring-inset ring-white/[0.09] backdrop-blur-xl">
      {children}
    </div>
  );
}

// A size, as a slide: the small and the large end drawn either side of the track, and the thumb where the size is.
export function SizeSlider({ label, value, min, max, rtl, onChange, ends }: { label: string; value: number; min: number; max: number; rtl: boolean; onChange: (v: number) => void; ends: [ReactNode, ReactNode] }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex w-full items-center gap-3 text-white">
      <span aria-hidden className="grid size-7 shrink-0 place-items-center text-white/60">
        {ends[0]}
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn(RANGE, "flex-1")}
        style={{ background: `linear-gradient(${rtl ? "270deg" : "90deg"}, #ffffff ${pct}%, rgb(255 255 255 / 0.2) ${pct}%)` }}
      />
      <span aria-hidden className="grid size-8 shrink-0 place-items-center text-white/85">
        {ends[1]}
      </span>
    </div>
  );
}

// A font's own letters ("Aa"), as a vector picture: crisp at any size, in the colour of its button.
export function FontGlyph({ stack }: { stack: string }) {
  return (
    <svg viewBox="0 0 28 22" width={34} height={26} aria-hidden fill="currentColor">
      <text x="14" y="16.5" textAnchor="middle" fontSize="17" fontWeight="700" style={{ fontFamily: stack }}>
        Aa
      </text>
    </svg>
  );
}

// A letter A as plain, on a box or outlined: the three looks text can have, as vector pictures.
export function StyleGlyph({ style }: { style: TextStyle }) {
  // The box's knockout is a mask, which needs an id of its own; React's ids have characters an id reference can't use.
  const mask = `box-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  if (style === "box") {
    return (
      <svg viewBox="0 0 28 22" width={34} height={26} aria-hidden fill="currentColor">
        <mask id={mask}>
          <rect width="28" height="22" fill="#ffffff" />
          <text x="14" y="16" textAnchor="middle" fontSize="16" fontWeight="700" fill="#000000">
            A
          </text>
        </mask>
        <rect x="2" y="2" width="24" height="18" rx="6" mask={`url(#${mask})`} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 22" width={34} height={26} aria-hidden>
      <text
        x="14"
        y="16.5"
        textAnchor="middle"
        fontSize="17"
        fontWeight="700"
        fill={style === "plain" ? "currentColor" : "none"}
        stroke={style === "outline" ? "currentColor" : "none"}
        strokeWidth={1.1}
        strokeLinejoin="round"
      >
        A
      </text>
    </svg>
  );
}

// The colours to pick from, one tap each, as every colour choice is made (colour-popover.tsx), and at the end of the row the
// whole picker, for any colour at all and how see-through it is. Arrow keys move along them, following the reading direction.
// `onChange(colour, keep)`: keep is set while the picker is open, so the words don't take the focus back from its sliders.
export function Swatches({ label, value, rtl, onChange, onDone, ref }: { label: string; value: string; rtl: boolean; onChange: (color: string, keep?: boolean) => void; onDone?: () => void; ref?: Ref<HTMLDivElement> }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const swatches = SWATCHES.map((s) => ({ key: s.value, label: t(`media.editor.color.${s.key}`), fill: s.value, light: s.key === "white" }));
  const custom = !SWATCHES.some((s) => s.value.toLowerCase() === value.toLowerCase());
  return (
    <div ref={ref} className="relative flex items-center justify-center gap-[clamp(0px,0.8vw,6px)]">
      <SwatchRow swatches={swatches} value={value} rtl={rtl} label={label} onPick={(c) => onChange(c)} size="sm" className="flex-nowrap gap-[clamp(0px,0.8vw,6px)]" />
      <MixSwatch value={value} custom={custom} open={open} onClick={() => setOpen((o) => !o)} label={t("thread.wallpaper.customColour")} />
      {open && (
        <ColourPopover
          value={value}
          labels={{ dialog: label }}
          rtl={rtl}
          placement="bottom-full end-0 mb-3"
          onPick={(c) => onChange(c, true)}
          onClose={() => {
            setOpen(false);
            onDone?.();
          }}
        />
      )}
    </div>
  );
}
