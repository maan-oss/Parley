"use client";

// One built-in sticker as it is drawn (lib/stickers.ts): its first frame as a picture, and, while it plays, its frames
// stepping through a window over it, the whole of it carried by the sticker's motion (app/globals.css, .stk-*). The frames
// take over from the picture only once they have loaded, so a sticker never blinks as it starts. A leaf: React, the class
// helper and the sticker list only.

import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { stickerSrc, type PackSticker } from "@/lib/stickers";

// How long each frame shows: three frames go a little quicker than two, so a round of either feels the same.
const BEAT_MS = { 2: 440, 3: 300 } as const;

export function StickerSprite({ sticker, playing, alt = "", className }: { sticker: PackSticker; playing: boolean; alt?: string; className?: string }) {
  const [loaded, setLoaded] = useState<string | null>(null);
  // Started again later, the frames wait to be drawn again before they show.
  const [was, setWas] = useState(playing);
  if (was !== playing) {
    setWas(playing);
    if (!playing) setLoaded(null);
  }
  const ready = playing && loaded === sticker.id;
  const frames = sticker.frames;
  const beat = BEAT_MS[frames === 3 ? 3 : 2];
  // A round is A B for two frames, A B C B for three.
  const round = frames === 3 ? beat * 4 : beat * 2;
  return (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      data-sticker-id={sticker.id}
      data-playing={playing ? "" : undefined}
      className={cn("stk-shadow relative block aspect-square select-none [-webkit-touch-callout:none]", className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={stickerSrc(sticker.id, true)} alt="" draggable={false} decoding="async" className={cn("absolute inset-0 block size-full", ready && "opacity-0")} />
      {playing && (
        <span aria-hidden className={cn("stk absolute inset-0", `stk-m-${sticker.motion}`, !ready && "invisible")} style={{ "--stk-t": `${round}ms`, "--stk-b": `${beat}ms` } as CSSProperties}>
          <span className="stk-win">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={stickerSrc(sticker.id)}
              alt=""
              draggable={false}
              decoding="async"
              onLoad={() => setLoaded(sticker.id)}
              className={`stk-strip stk-f${frames === 3 ? 3 : 2}`}
              style={{ width: `${frames * 100}%` }}
            />
          </span>
        </span>
      )}
    </span>
  );
}
