"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { useLayer } from "./ui";

// The colour popover the draw dock opens above its capsule. A square of shades and a hue slider mix any colour; a field takes
// one typed in; the usual colours are one tap each; the colours saved so far sit at the end. It is plain pointer events and
// native controls, so a finger on Android or iOS, a mouse, and a keyboard all work the same.

export type ColourPreset = { value: string; label: string };

export type ColourPopoverLabels = { dialog: string; shade: string; hue: string; hex: string; presets: string; saved: string };

type Hsv = { h: number; s: number; v: number };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// A colour as #rrggbb (lower case), or null when the text is not a hex colour.
export function parseHex(text: string): string | null {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(text.trim());
  if (!m) return null;
  const digits = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
  return `#${digits.toLowerCase()}`;
}

function toHsv(hex: string): Hsv {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d > 0) {
    h = max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: max > 0 ? d / max : 0, v: max };
}

// Whether a colour is far enough from grey and from black to have a hue worth keeping.
const hasHue = ({ s, v }: Hsv) => s >= 0.12 && v >= 0.02;

function toHex({ h, s, v }: Hsv): string {
  const hue = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = v - c;
  const [r, g, b] = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0] : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c] : hue < 300 ? [x, 0, c] : [c, 0, x];
  const part = (k: number) => Math.round((k + m) * 255).toString(16).padStart(2, "0");
  return `#${part(r)}${part(g)}${part(b)}`;
}

// The hue slider: the spectrum, with a white metal thumb like the editor's other sliders.
const HUE = cn(
  "h-[22px] w-full min-w-0 cursor-pointer appearance-none rounded-full ring-1 ring-inset ring-black/10 [--focus-offset:3px] focus-light",
  "bg-[linear-gradient(90deg,#ff0000,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff,#ff0000)]",
  "[&::-webkit-slider-thumb]:size-[26px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[2.5px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_2px_6px_rgb(0_0_0/0.35)]",
  "[&::-moz-range-thumb]:size-[24px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[2.5px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent",
);

function ColourChip({ colour, label, on, onPick }: { colour: string; label: string; on: boolean; onPick: (colour: string) => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={on}
      onClick={() => onPick(colour)}
      className="hit-area relative grid size-[30px] shrink-0 place-items-center rounded-full transition-transform duration-150 focus-light hover:scale-105 active:scale-95"
    >
      <span
        className={cn("block size-[24px] rounded-full ring-1 ring-inset ring-black/10", on && "ring-2 ring-[rgb(28_28_30)] ring-offset-2 ring-offset-[rgb(243_243_245)]")}
        style={{ background: colour }}
      />
    </button>
  );
}

export function ColourPopover({
  value,
  presets,
  saved,
  labels,
  onPick,
  onClose,
}: {
  value: string;
  presets: ColourPreset[];
  saved: string[];
  labels: ColourPopoverLabels;
  onPick: (colour: string) => void;
  onClose: (viaKey: boolean) => void;
}) {
  const current = toHsv(value);
  // A grey, or a black, has no hue of its own, so the hue last chosen is kept until a colour that has one is picked. The
  // default ink starts with red as its hue, so the square opens on the usual red-to-black gradient.
  const [hueKept, setHueKept] = useState(() => (hasHue(current) ? current.h : 0));
  const hsv: Hsv = { h: hasHue(current) ? current.h : hueKept, s: current.s, v: current.v };
  // The hex field shows what is being typed; it returns to the colour in use once it loses focus.
  const [draft, setDraft] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  // A colour mixed on the square or the slider.
  const mix = (next: Hsv) => {
    setHueKept(next.h);
    onPick(toHex(next));
  };
  // A colour that is already known: a preset, a saved one, or one typed in.
  const choose = (colour: string) => {
    const known = toHsv(colour);
    if (hasHue(known)) setHueKept(known.h);
    onPick(colour);
  };

  const reach = (e: PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    mix({ h: hsv.h, s: clamp((e.clientX - box.left) / box.width, 0, 1), v: clamp(1 - (e.clientY - box.top) / box.height, 0, 1) });
  };
  const onShadeDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    reach(e);
  };
  const onShadeMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) reach(e);
  };
  // The arrow keys move through the shades, a little further with Shift.
  const onShadeKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.1 : 0.05;
    const dx = e.key === "ArrowRight" ? step : e.key === "ArrowLeft" ? -step : 0;
    const dy = e.key === "ArrowUp" ? step : e.key === "ArrowDown" ? -step : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    mix({ h: hsv.h, s: clamp(hsv.s + dx, 0, 1), v: clamp(hsv.v + dy, 0, 1) });
  };

  // The popover takes focus when it opens. The latest onClose is read through a ref, so that a colour changing (which
  // re-renders the parent) does not move focus out of the hex field while it is being typed in.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    shade.current?.focus({ preventScroll: true });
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

  const pure = toHex({ h: hsv.h, s: 1, v: 1 });
  const ink = value.toLowerCase();

  return (
    <div
      ref={root}
      role="dialog"
      aria-label={labels.dialog}
      className="absolute bottom-full left-1/2 mb-3 w-[min(20rem,calc(100vw-2rem))] -translate-x-1/2 rounded-[24px] bg-[rgb(243_243_245)] p-4 text-[rgb(28_28_30)] shadow-[0_18px_40px_-14px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.9)] ring-1 ring-inset ring-white/70 select-none"
    >
      <div
        ref={shade}
        tabIndex={0}
        aria-label={labels.shade}
        onPointerDown={onShadeDown}
        onPointerMove={onShadeMove}
        onKeyDown={onShadeKey}
        className="focus-light relative h-[150px] w-full cursor-crosshair touch-none rounded-[16px] ring-1 ring-black/10 [--focus-offset:3px]"
        style={{ background: `linear-gradient(to top, #000, rgb(0 0 0 / 0)), linear-gradient(to right, #fff, ${pure})` }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute size-[22px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_2px_6px_rgb(0_0_0/0.4)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: value }}
        />
      </div>

      <div className="mt-3.5">
        <input
          type="range"
          min={0}
          max={359}
          step={1}
          value={Math.round(hsv.h) % 360}
          aria-label={labels.hue}
          onChange={(e) => mix({ h: Number(e.target.value), s: hsv.s, v: hsv.v })}
          className={HUE}
        />
      </div>

      <div className="mt-3.5 flex items-center gap-2.5">
        <span aria-hidden className="size-8 shrink-0 rounded-full ring-1 ring-inset ring-black/15" style={{ background: value }} />
        <input
          type="text"
          aria-label={labels.hex}
          value={draft ?? value.toUpperCase()}
          maxLength={7}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          onChange={(e) => {
            const text = e.target.value;
            setDraft(text);
            const hex = /^#?[0-9a-f]{6}$/i.test(text.trim()) ? parseHex(text) : null;
            if (hex) choose(hex);
          }}
          onBlur={() => setDraft(null)}
          className="focus-light h-9 min-w-0 flex-1 rounded-[11px] bg-white px-3 text-[15px] font-medium tracking-[0.06em] text-[rgb(28_28_30)] ring-1 ring-inset ring-black/10 [--focus-offset:2px] tabular-nums"
        />
      </div>

      <div role="group" aria-label={labels.presets} className="mt-3.5 flex flex-wrap items-center justify-between gap-1.5">
        {presets.map((p) => (
          <ColourChip key={p.value} colour={p.value} label={p.label} on={p.value.toLowerCase() === ink} onPick={choose} />
        ))}
      </div>

      {saved.length > 0 && (
        <div role="group" aria-label={labels.saved} className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-black/10 pt-3.5">
          {saved.map((c) => (
            <ColourChip key={c} colour={c} label={c.toUpperCase()} on={c.toLowerCase() === ink} onPick={choose} />
          ))}
        </div>
      )}
    </div>
  );
}
