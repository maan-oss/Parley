"use client";

// Parley Plus's stickers (lib/stickers.ts, PLUS_SETS): Ziggy the baby dragon, Bao the red panda and Kiko the koala, sixteen
// frames a sticker like every built-in one (sticker-sprite.tsx). What each plays over the whole chat is plus-moment.ts.

import { plusSticker } from "@/lib/stickers";
import { cn } from "@/lib/cn";
import { StickerSprite } from "./sticker-sprite";

// One sticker by id, playing or still as the caller says (the Plus pages show them as pictures, not as messages).
export function PlusStickerArt({ id, playing, alt = "", className }: { id: string; playing: boolean; alt?: string; className?: string }) {
  const sticker = plusSticker(id);
  return sticker ? <StickerSprite sticker={sticker} playing={playing} alt={alt} className={cn("size-full", className)} /> : null;
}
