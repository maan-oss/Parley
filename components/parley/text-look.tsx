"use client";

// Words written on a picture: on a photo (photo-editor.tsx) and on a video update (status-video-editor.tsx). How they can look
// (plain, on a box of colour, or outlined; six faces; any colour), and the screen they are written on: the picture dims, the
// words are written large in the middle, and their size, look, face and colour sit above the keyboard.

import { GlassRange } from "./glass-controls";
import { RangeWithPreview } from "./slide-preview";
import { useEffect, useLayoutEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref, type RefObject } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { allowTyping } from "@/lib/focus-gate";
import { useI18n } from "./i18n";
import { fade, spring, useLayer, useReduceMotion } from "./ui";
import { COLOUR_HEX, ColourPicker, MixSwatch, SWATCHES, Swatches as SwatchRow, colourLightness } from "./colour-popover";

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

// Whether the keyboard is up (lib/keyboard-viewport.ts marks <html> with data-keyboard while it is).
function subscribeKeys(cb: () => void) {
  const watch = new MutationObserver(cb);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-keyboard"] });
  return () => watch.disconnect();
}
function useKeysUp(): boolean {
  return useSyncExternalStore(
    subscribeKeys,
    () => document.documentElement.hasAttribute("data-keyboard"),
    () => false,
  );
}

// The screen words are written on. It takes the words and the focus as it opens, with the caret at the end; Enter, Done or a
// tap beside the words finishes them (onDone). `maxWidth` is the widest a line gets on screen; `family` is the page's own face,
// for the sans look; `barWidth` lines the Done button up with the picture's edge.
export function TextWriter({ typing, onChange, onDone, fieldRef, maxWidth, family, barWidth }: { typing: Typing; onChange: (patch: Partial<Typing>) => void; onDone: () => void; fieldRef: RefObject<HTMLDivElement | null>; maxWidth: number; family: string; barWidth?: CSSProperties }) {
  const { t, dir } = useI18n();
  const reduce = useReduceMotion();
  const rtl = dir === "rtl";
  const visible = useVisibleArea();
  // Where the keys slide over the page (Chrome on Android, the Android app), the part left visible isn't told by the browser:
  // the screen is held above the keys by the app's own rule for what covers it (globals.css, .fixed.inset-0, --kb).
  const [overKeys] = useState(() => typeof document !== "undefined" && document.documentElement.hasAttribute("data-kb-overlay"));
  const pad = typing.style === "box" ? BOX_PAD : PLAIN_PAD;
  // Folded over the keys until asked for (see the tools, below); with the keys down they are all there, and fold again the
  // next time the keys come up.
  const keysUp = useKeysUp();
  const [toolsOpen, setToolsOpen] = useState(false);
  const [keysWere, setKeysWere] = useState(keysUp);
  if (keysWere !== keysUp) {
    setKeysWere(keysUp);
    if (!keysUp) setToolsOpen(false);
  }
  const folded = keysUp && !toolsOpen;
  // While it is open the keys slide over the picture behind, which stays put (app/globals.css, data-writing-on-picture).
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-writing-on-picture", "");
    return () => root.removeAttribute("data-writing-on-picture");
  }, []);
  useLayoutEffect(() => {
    const el = fieldRef.current;
    if (!el) return;
    el.textContent = typing.initial;
    // Opened to write: the keys come up with it (lib/focus-gate.ts). A focus given back to it later (a colour picker closing)
    // doesn't bring them up again.
    allowTyping();
    el.focus({ preventScroll: true });
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // A face or look can't ease from one to the next as a size or colour does, so a new one settles in: the words dip and grow
  // back into their new shape (compositor only, on the box round the field, so the caret and what is typed stay put).
  const lookRef = useRef<HTMLDivElement>(null);
  const shown = useRef(`${typing.font}|${typing.style}`);
  useEffect(() => {
    const now = `${typing.font}|${typing.style}`;
    if (shown.current === now) return;
    shown.current = now;
    if (reduce) return;
    lookRef.current?.animate([{ opacity: 0.35, transform: "scale(0.94)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
  }, [typing.font, typing.style, reduce]);
  return (
    <motion.div
      key="typing"
      data-editor-typing
      data-no-scroll-into
      className={cn("fixed z-10 flex flex-col bg-black/60", overKeys ? "inset-0" : "inset-x-0")}
      style={overKeys ? undefined : visible ? { top: visible.top, height: visible.height } : { top: 0, bottom: 0 }}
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
      {/* Done stands where the bar over the card has it (globals.css, Story screens). */}
      <div style={barWidth} className="mx-auto flex min-h-[60px] w-full max-w-[640px] items-center gap-1 px-2 pt-[max(10px,env(safe-area-inset-top))] pb-2 max-md:pt-[calc(env(safe-area-inset-top)+8px+max(0px,(100lvh-env(safe-area-inset-top)-env(safe-area-inset-bottom)-112px-100vw*16/9)/2))]">
        <span className="min-w-0 flex-1" />
        <button type="button" onClick={onDone} className={DONE_BUTTON}>
          {t("common.done")}
        </button>
      </div>
      <div data-typing-space className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-6">
        {/* A new size, look or colour eases into place rather than jumping (the slider's steps run together into one glide). */}
        <div
          ref={lookRef}
          className="max-w-full font-bold transition-[font-size,padding,background-color,color,border-radius] duration-200 ease-out motion-reduce:transition-none"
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
        {/* A press on a button here leaves the words' focus where it is: the keyboard stays as it was (up, or put away), rather
            than going down at the press and being brought back up after it. The sliders still take their touches.
            With the keys up the tools are folded into one small button over them, so the words have the room; it opens
            into the whole panel (one shape growing into the other) and the panel's X folds it back. With the keys down the
            panel is all there. */}
        <motion.div
          layout={!reduce}
          transition={spring}
          data-tool-dock
          data-tools-folded={folded || undefined}
          onPointerDown={(e: ReactPointerEvent<HTMLDivElement>) => {
            if ((e.target as HTMLElement).closest("button")) e.preventDefault();
          }}
          style={{ borderRadius: folded ? 24 : 26 }}
          className={cn(
            "relative overflow-hidden bg-[rgb(22_22_20/0.8)] shadow-[0_20px_44px_-22px_rgb(0_0_0/0.95),inset_0_1px_0_rgb(255_255_255/0.08)] ring-1 ring-inset ring-white/[0.09] backdrop-blur-xl",
            folded ? "mx-auto" : "mx-auto w-full max-w-[480px]",
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {folded ? (
              <motion.button
                key="folded"
                layout={reduce ? false : "position"}
                type="button"
                aria-label={t("media.editor.look")}
                aria-expanded={false}
                onClick={() => setToolsOpen(true)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={fade}
                className="focus-light flex h-12 items-center gap-2.5 ps-4 pe-3.5 text-white"
              >
                <FontGlyph stack={fontFamilyOf(typing.font, family)} />
                <span aria-hidden className="size-[22px] rounded-full ring-2 ring-white/90" style={{ background: typing.color }} />
              </motion.button>
            ) : (
              <motion.div
                key="tools"
                layout={reduce ? false : "position"}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={{ ...fade, delay: keysUp ? 0.06 : 0 }}
                className="flex w-full flex-col items-center gap-3.5 px-4 pt-4 pb-3.5"
              >
                {keysUp && (
                  <div className="-mt-1 -mb-1.5 flex w-full justify-end">
                    <button
                      type="button"
                      aria-label={t("common.close")}
                      onClick={() => setToolsOpen(false)}
                      className="focus-light grid size-8 place-items-center rounded-full bg-white/[0.08] text-white/85 transition-colors hover:bg-white/[0.14]"
                    >
                      <X size={16} strokeWidth={2.2} />
                    </button>
                  </div>
                )}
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
                <Swatches label={t("media.editor.colour")} value={typing.color} rtl={rtl} onChange={(color) => onChange({ color })} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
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

// The panel the drawing and the text tools sit in, at the bottom: the same on a phone and on a wide screen. What opens over
// it (the text's colours) covers it from edge to edge.
export function Dock({ children, onPointerDown }: { children: ReactNode; onPointerDown?: (e: ReactPointerEvent<HTMLDivElement>) => void }) {
  return (
    <div data-tool-dock onPointerDown={onPointerDown} className="relative mx-auto flex w-full max-w-[480px] flex-col items-center gap-3.5 rounded-[26px] bg-[rgb(22_22_20/0.8)] px-4 pt-4 pb-3.5 shadow-[0_20px_44px_-22px_rgb(0_0_0/0.95),inset_0_1px_0_rgb(255_255_255/0.08)] ring-1 ring-inset ring-white/[0.09] backdrop-blur-xl">
      {children}
    </div>
  );
}

// A size, as a slide: the small and the large end drawn either side of the track, and the thumb where the size is.
export function SizeSlider({ label, value, min, max, rtl, onChange, ends, dot }: { dot?: boolean; label: string; value: number; min: number; max: number; rtl: boolean; onChange: (v: number) => void; ends: [ReactNode, ReactNode] }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="flex w-full items-center gap-3 text-white">
      <span aria-hidden className="grid size-7 shrink-0 place-items-center text-white/60">
        {ends[0]}
      </span>
      {/* A pen's size is shown over the thumb, as nothing else shows it; writing is seen at its size as it changes. */}
      {(() => {
        const slide = {
          dark: true,
          wrap: "flex-1",
          min,
          max,
          step: 1,
          value,
          "aria-label": label,
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(Number(e.target.value)),
        };
        return dot ? <RangeWithPreview {...slide} preview={<span className="block rounded-full bg-current" style={{ width: 5 + pct * 0.23, height: 5 + pct * 0.23 }} />} /> : <GlassRange {...slide} />;
      })()}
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
// The whole picker grows out of its button over the rest of the panel (Dock), as a circle opening from the button, and the
// button stays on top of it as its way out, an X while it is open; it closes back into the button the same way.
export function Swatches({ label, value, rtl, onChange, ref }: { label: string; value: string; rtl: boolean; onChange: (color: string) => void; ref?: Ref<HTMLDivElement> }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLSpanElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  // Where the button sits in the panel: the circle opens from there.
  const [from, setFrom] = useState("50% 100%");
  const swatches = SWATCHES.map((s) => ({ key: s.value, label: t(`media.editor.color.${s.key}`), fill: s.value, light: s.key === "white" }));
  const custom = !SWATCHES.some((s) => s.value.toLowerCase() === value.toLowerCase());
  const show = () => {
    const b = toggle.current?.getBoundingClientRect();
    const dock = toggle.current?.closest<HTMLElement>("[data-tool-dock]")?.getBoundingClientRect();
    if (b && dock) setFrom(`${Math.round(b.left + b.width / 2 - dock.left)}px ${Math.round(b.top + b.height / 2 - dock.top)}px`);
    setOpen(true);
  };
  useLayer(open, () => setOpen(false), cover);
  // A press outside the panel puts the picker away (the button itself toggles it).
  useEffect(() => {
    if (!open) return;
    const onPress = (e: globalThis.PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (cover.current?.contains(target) || toggle.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPress);
    return () => document.removeEventListener("pointerdown", onPress);
  }, [open]);
  const shut = `circle(0px at ${from})`;
  return (
    <div ref={ref} className="flex items-center justify-center gap-[clamp(0px,0.8vw,6px)]">
      <SwatchRow swatches={swatches} value={value} rtl={rtl} label={label} onPick={(c) => onChange(c)} size="sm" className="flex-nowrap gap-[clamp(0px,0.8vw,6px)]" />
      <span ref={toggle} className="relative z-30 grid place-items-center">
        <MixSwatch value={value} custom={custom} open={open} onClick={() => (open ? setOpen(false) : show())} label={open ? t("common.close") : t("thread.wallpaper.customColour")} />
        <AnimatePresence initial={false}>
          {open && (
            <motion.span
              key="x"
              aria-hidden
              className="pointer-events-none absolute inset-0 m-auto grid size-[28px] place-items-center rounded-full bg-white text-[#1b1a18]"
              initial={{ opacity: 0, transform: "scale(0.4) rotate(-90deg)" }}
              animate={{ opacity: 1, transform: "scale(1) rotate(0deg)" }}
              exit={{ opacity: 0, transform: "scale(0.4) rotate(-90deg)" }}
              transition={spring}
            >
              <X size={16} strokeWidth={2.6} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={cover}
            key="picker"
            role="dialog"
            aria-label={label}
            data-pen-colours
            className="absolute inset-0 z-20 flex flex-col justify-start overflow-hidden rounded-[26px] bg-[#1b1a18] px-4 pt-4 pb-16 text-white select-none"
            initial={reduce ? { opacity: 0 } : { clipPath: shut }}
            animate={reduce ? { opacity: 1 } : { clipPath: `circle(150% at ${from})` }}
            exit={reduce ? { opacity: 0 } : { clipPath: shut, transition: { duration: 0.3, ease: [0.4, 0, 0.6, 1] } }}
            transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
          >
            <motion.div initial={{ opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} transition={{ ...spring, delay: 0.08 }}>
              <ColourPicker hex={value} onMix={onChange} alpha light={false} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
