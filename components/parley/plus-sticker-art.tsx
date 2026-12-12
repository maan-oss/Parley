"use client";

// Parley Plus's stickers (lib/stickers.ts, PLUS_STICKERS): Ziggy, a baby dragon, drawn in three frames a sticker and moved
// as every built-in sticker is (sticker-sprite.tsx). What each plays over the whole chat is plus-moment.ts.

import { plusSticker } from "@/lib/stickers";
import { cn } from "@/lib/cn";
import { StickerSprite } from "./sticker-sprite";

// One sticker by id, playing or still as the caller says (the Plus pages show them as pictures, not as messages).
export function PlusStickerArt({ id, playing, alt = "", className }: { id: string; playing: boolean; alt?: string; className?: string }) {
  const sticker = plusSticker(id);
  return sticker ? <StickerSprite sticker={sticker} playing={playing} alt={alt} className={cn("size-full", className)} /> : null;
}
