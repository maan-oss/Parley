"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useLayer } from "./ui";

// The popover the draw dock opens above its capsule, as Markup's colour controls are: a rainbow slider for the hue, and a
// transparency slider that fades the ink into a checker. Both are native range inputs, so a finger on Android or iOS, a mouse
// and a keyboard all work alike.

export type ColourPopoverLabels = { dialog: string; hue: string; transparency: string };

type Hsv = { h: number; s: number; v: number };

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

// Both sliders share a slim track with a white thumb.
const SLIDER = cn(
  "h-[22px] w-full min-w-0 cursor-pointer appearance-none rounded-full ring-1 ring-inset ring-black/10 [--focus-offset:3px] focus-light",
  "[&::-webkit-slider-thumb]:size-[26px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[2.5px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_2px_6px_rgb(0_0_0/0.35)]",
  "[&::-moz-range-thumb]:size-[24px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[2.5px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent",
);

// The hue: the spectrum.
const HUE = cn(SLIDER, "bg-[linear-gradient(90deg,#ff0000,#ffff00,#00ff00,#00ffff,#0000ff,#ff00ff,#ff0000)]");

// The transparency: the ink fading from see-through at the left to solid at the right, over a checker so the fade reads.
const fade = (colour: string): CSSProperties => ({
  backgroundImage: `linear-gradient(90deg, ${colour}00, ${colour}), repeating-conic-gradient(#ffffff 0% 25%, #d4d4d8 0% 50%)`,
  backgroundSize: "100% 100%, 12px 12px",
});

export function ColourPopover({
  value,
  opacity,
  labels,
  onPick,
  onOpacity,
  onClose,
}: {
  value: string;
  opacity: number;
  labels: ColourPopoverLabels;
  onPick: (colour: string) => void;
  onOpacity: (opacity: number) => void;
  onClose: (viaKey: boolean) => void;
}) {
  const current = toHsv(value);
  // A grey or a black has no hue of its own, so the hue last chosen is kept until a colour that has one is picked. The
  // default ink starts with red as its hue.
  const [hueKept, setHueKept] = useState(() => (hasHue(current) ? current.h : 0));
  const hue = hasHue(current) ? current.h : hueKept;
  const root = useRef<HTMLDivElement>(null);
  const hueInput = useRef<HTMLInputElement>(null);

  // The rainbow picks a colour at full strength of its hue.
  const pickHue = (h: number) => {
    setHueKept(h);
    onPick(toHex({ h, s: 1, v: 1 }));
  };
  // A grey or black ink has no hue yet, and a slider that already stands at a spot does not fire a change when it is pressed
  // there: so letting go on the rainbow picks the spot too, and the red end of it always works from black.

  // The popover takes focus when it opens. The latest onClose is read through a ref, so that a colour changing (which
  // re-renders the parent) does not move focus away while a slider is being moved.
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  useEffect(() => {
    hueInput.current?.focus({ preventScroll: true });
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
    <div
      ref={root}
      role="dialog"
      aria-label={labels.dialog}
      className="absolute bottom-full left-1/2 mb-3 w-[min(17rem,calc(100vw-2rem))] -translate-x-1/2 rounded-[24px] bg-[rgb(243_243_245)] p-4 text-[rgb(28_28_30)] shadow-[0_18px_40px_-14px_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.9)] ring-1 ring-inset ring-white/70 select-none"
    >
      <div className="flex flex-col gap-4">
        <input
          ref={hueInput}
          type="range"
          min={0}
          max={359}
          step={1}
          value={Math.round(hue) % 360}
          aria-label={labels.hue}
          onChange={(e) => pickHue(Number(e.target.value))}
          onPointerUp={(e) => {
            if (!hasHue(current)) pickHue(Number(e.currentTarget.value));
          }}
          className={HUE}
        />
        <input
          type="range"
          min={5}
          max={100}
          step={1}
          value={Math.round(opacity * 100)}
          aria-label={labels.transparency}
          onChange={(e) => onOpacity(Number(e.target.value) / 100)}
          className={SLIDER}
          style={fade(value)}
        />
      </div>
    </div>
  );
}
