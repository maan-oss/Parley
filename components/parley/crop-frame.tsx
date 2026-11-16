"use client";

// A crop frame over a picture or a playing video: Make a GIF (gif-maker.tsx). The part kept is clear inside a white rounded
// frame and the rest dims. Drag inside the frame to move it, or a corner to resize it; it never leaves the picture nor
// shrinks under a fifth of it. For the keyboard the frame is one stop: the arrows move it, Shift with the arrows resizes it
// from its bottom corner. While it moves, thirds lines show inside it. Positions are fractions of the picture, so the
// frame is the same at any size the preview is drawn.

import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/cn";

export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}
export const WHOLE: CropRect = { x: 0, y: 0, w: 1, h: 1 };
export const isWhole = (r: CropRect) => r.x < 0.001 && r.y < 0.001 && r.w > 0.999 && r.h > 0.999;

const MIN = 0.2;
type Part = "move" | "nw" | "ne" | "sw" | "se";
const CORNERS = ["nw", "ne", "sw", "se"] as const;
const r4 = (n: number) => Math.round(n * 10_000) / 10_000;

function fit(from: CropRect, part: Part, dx: number, dy: number): CropRect {
  if (part === "move") {
    return { x: r4(Math.min(1 - from.w, Math.max(0, from.x + dx))), y: r4(Math.min(1 - from.h, Math.max(0, from.y + dy))), w: from.w, h: from.h };
  }
  let left = from.x;
  let top = from.y;
  let right = from.x + from.w;
  let bottom = from.y + from.h;
  if (part === "nw" || part === "sw") left = Math.min(right - MIN, Math.max(0, left + dx));
  if (part === "ne" || part === "se") right = Math.max(left + MIN, Math.min(1, right + dx));
  if (part === "nw" || part === "ne") top = Math.min(bottom - MIN, Math.max(0, top + dy));
  if (part === "sw" || part === "se") bottom = Math.max(top + MIN, Math.min(1, bottom + dy));
  return { x: r4(left), y: r4(top), w: r4(right - left), h: r4(bottom - top) };
}

export function CropFrame({ value, onChange, label, radius = 14, className }: { value: CropRect; onChange: (r: CropRect) => void; label: string; radius?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ part: Part; x: number; y: number; from: CropRect; w: number; h: number } | null>(null);
  const [active, setActive] = useState<Part | null>(null);

  const down = (e: ReactPointerEvent<HTMLElement>, part: Part) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return;
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { part, x: e.clientX, y: e.clientY, from: value, w: rect.width, h: rect.height };
    setActive(part);
  };
  const move = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d) return;
    onChange(fit(d.from, d.part, (e.clientX - d.x) / Math.max(1, d.w), (e.clientY - d.y) / Math.max(1, d.h)));
  };
  const up = () => {
    drag.current = null;
    setActive(null);
  };
  const onKey = (e: ReactKeyboardEvent) => {
    const dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const dy = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    onChange(fit(value, e.shiftKey ? "se" : "move", dx * 0.02, dy * 0.02));
  };

  const pct = (n: number) => `${n * 100}%`;
  return (
    <div ref={box} dir="ltr" className={cn("absolute inset-0 touch-none select-none", className)} data-crop-frame>
      <div
        role="group"
        tabIndex={0}
        aria-label={label}
        onKeyDown={onKey}
        onPointerDown={(e) => down(e, "move")}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className={cn(
          "absolute outline-none focus-visible:[&>[data-edge]]:shadow-[inset_0_0_0_2px_white,0_0_0_3px_rgb(255_255_255/0.45)]",
          active ? "cursor-grabbing" : "cursor-grab transition-[left,top,width,height] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
        )}
        style={{ left: pct(value.x), top: pct(value.y), width: pct(value.w), height: pct(value.h), borderRadius: radius, boxShadow: "0 0 0 9999px rgb(0 0 0 / 0.5)" }}
      >
        <span data-edge aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_2px_rgb(255_255_255/0.95)]" />
        {/* Thirds, while the frame moves. */}
        <span aria-hidden className={cn("pointer-events-none absolute inset-0 transition-opacity duration-200", active ? "opacity-100" : "opacity-0")}>
          <span className="absolute inset-y-0 left-1/3 w-px bg-white/45" />
          <span className="absolute inset-y-0 left-2/3 w-px bg-white/45" />
          <span className="absolute inset-x-0 top-1/3 h-px bg-white/45" />
          <span className="absolute inset-x-0 top-2/3 h-px bg-white/45" />
        </span>
        {CORNERS.map((c) => (
          <span
            key={c}
            aria-hidden
            data-crop-corner={c}
            onPointerDown={(e) => down(e, c)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            // 44 px to touch, drawn as a rounded bracket along the frame's own corner.
            className={cn("absolute size-11", c === "nw" || c === "se" ? "cursor-nwse-resize" : "cursor-nesw-resize")}
            style={{ [c[0] === "n" ? "top" : "bottom"]: -12, [c[1] === "w" ? "left" : "right"]: -12 }}
          >
            <span
              className={cn(
                "absolute size-[22px] border-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)] transition-transform duration-200",
                c === "nw" && "top-[13px] left-[13px] origin-top-left border-t-[3.5px] border-l-[3.5px]",
                c === "ne" && "top-[13px] right-[13px] origin-top-right border-t-[3.5px] border-r-[3.5px]",
                c === "sw" && "bottom-[13px] left-[13px] origin-bottom-left border-b-[3.5px] border-l-[3.5px]",
                c === "se" && "right-[13px] bottom-[13px] origin-bottom-right border-r-[3.5px] border-b-[3.5px]",
                active === c && "scale-110",
              )}
              // Its curve follows the frame's corner, just inside it.
              style={{ [`border${c[0] === "n" ? "Top" : "Bottom"}${c[1] === "w" ? "Left" : "Right"}Radius`]: Math.max(4, radius - 1) }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}
