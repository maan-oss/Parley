"use client";

// A sticker as it is drawn, shared by the sticker picker and the chat bubble. This module is a leaf: it imports only
// motion, the class helper and the look tables, never the pickers or the message list, so either can use it without
// an import cycle.

import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { hueGradient, STICKER_LOOPS } from "@/lib/look";
import type { MotionName } from "@/lib/types";

// Its glyph at half the tile's width on the sticker's own colour, with a soft light from the top. A motion sticker's
// glyph loops inside the tile (lib/look.ts keeps every loop within it), and the tile clips at its own rounded edge.
// Under reduced motion the glyph stands still. The tile takes the width it is given (its height follows).
export function StickerArt({ glyph, hue, motion: loop, className }: { glyph: string; hue: number; motion?: MotionName; className?: string }) {
  const still = useReducedMotionConfig() ?? false;
  const def = loop && !still ? STICKER_LOOPS[loop] : undefined;
  return (
    <span
      aria-hidden
      className={cn(
        "relative isolate grid aspect-square w-full place-items-center overflow-hidden rounded-[28%] [container-type:inline-size]",
        "shadow-[inset_0_1px_0_rgb(255_255_255/0.38),inset_0_-1px_0_rgb(0_0_0/0.14),0_10px_18px_-14px_rgb(0_0_0/0.55)]",
        className,
      )}
      style={{ background: hueGradient(hue) }}
    >
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_26%_-4%,rgb(255_255_255/0.32),transparent_60%)]" />
      <span className="relative block leading-none select-none drop-shadow-[0_0.06em_0.09em_rgb(0_0_0/0.24)]" style={{ fontSize: "50cqw" }}>
        {def ? (
          <motion.span
            className="block"
            style={{ transformOrigin: def.origin }}
            animate={def.animate}
            transition={{ duration: def.duration, times: def.times, ease: def.ease ?? "easeInOut", repeat: Infinity }}
          >
            {glyph}
          </motion.span>
        ) : (
          <span className="block">{glyph}</span>
        )}
      </span>
    </span>
  );
}
