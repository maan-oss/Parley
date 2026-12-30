"use client";

// A ringtone's cover (plus-art.ts): its picture, moving or still, on its own colour (COVER_BG). It fills the tile it is in.

import { cn } from "@/lib/cn";
import { COVER_ART } from "./plus-art";
import { COVER_BG, type CoverName } from "./ringtone-name";
import { ArtSprite } from "./sticker-sprite";

export function CoverTile({ id, playing, className }: { id: CoverName; playing: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("absolute inset-0", className)} style={{ background: COVER_BG[id] }}>
      <ArtSprite art={COVER_ART[id]} playing={playing} className="absolute inset-[11%] size-auto" />
    </span>
  );
}
