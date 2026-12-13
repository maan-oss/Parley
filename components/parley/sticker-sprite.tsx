"use client";

// Drawn art that moves (a built-in sticker, lib/stickers.ts, or a picture of Parley Plus's, plus-art.ts): its first frame as
// a picture, and, while it plays, its frames stepping through a window over it, the whole of it carried by its motion
// (app/globals.css, .stk-*). The frames take over from the picture only once they have loaded, so it never blinks as it
// starts. A leaf: React, the class helper and the sticker list only.

import { useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { stickerSrc, type PackSticker, type StickerMotion } from "@/lib/stickers";

// How long each frame shows: three frames go a little quicker than two, so a round of either feels the same. Six or sixteen
// frames are drawn as one smooth loop (every built-in sticker now has sixteen, twelve a second), so each shows briefly and
// nothing is laid over them.
const BEAT_MS = { 2: 440, 3: 300, 6: 125, 16: 83 } as const;

// `sticker`: a sticker (data-sticker-id), not a picture (data-art). `hold`: drawn in two frames that read as a flicker when they
// swap (Plus's pictures, the ringtones' covers): it shows its first frame only, and moves by its motion alone, slowly.
export type SpriteArt = { key: string; src: string; still: string; frames: number; motion: StickerMotion; beat?: number; sticker?: boolean; hold?: boolean };

export function ArtSprite({ art, playing, alt = "", className, shadow = true }: { art: SpriteArt; playing: boolean; alt?: string; className?: string; shadow?: boolean }) {
  const [loaded, setLoaded] = useState<string | null>(null);
  // Started again later, the frames wait to be drawn again before they show.
  const [was, setWas] = useState(playing);
  if (was !== playing) {
    setWas(playing);
    if (!playing && !art.hold) setLoaded(null);
  }
  // A held picture plays by its motion over its still: nothing to load, nothing to step through.
  if (art.hold) {
    return (
      <span role={alt ? "img" : undefined} aria-label={alt || undefined} data-art={art.key} data-playing={playing ? "" : undefined} className={cn(shadow && "stk-shadow", "relative block aspect-square select-none [-webkit-touch-callout:none]", className)}>
        <span aria-hidden className={cn("stk stk-held absolute inset-0", playing && `stk-m-${art.motion}`)} style={{ "--stk-t": `${(art.beat ?? 1600) * 2}ms`, "--stk-b": `${art.beat ?? 1600}ms` } as CSSProperties}>
          {/* The small still while the full-size frame comes; then the first frame of the strip, sharp at any size. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={art.still} alt="" draggable={false} decoding="async" fetchPriority="high" className={cn("absolute inset-0 block size-full", loaded === art.src && "opacity-0")} />
          {/* Only once it plays (a tile in a list stays on the small still), and kept after. */}
          {(playing || loaded === art.src) && (
          <span className="stk-win">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={art.src}
              alt=""
              draggable={false}
              decoding="async"
              onLoad={(e) => {
                const src = art.src;
                void e.currentTarget
                  .decode()
                  .catch(() => {})
                  .then(() => setLoaded(src));
              }}
              className={cn("stk-strip", loaded !== art.src && "invisible")}
              style={{ width: `${Math.max(1, art.frames) * 100}%` }}
            />
          </span>
          )}
        </span>
      </span>
    );
  }
  const ready = playing && loaded === art.src;
  const frames = art.frames === 16 ? 16 : art.frames === 6 ? 6 : art.frames === 3 ? 3 : 2;
  const beat = art.beat ?? BEAT_MS[frames];
  // A round is A B for two frames, A B C B for three, the six twice over for six, the sixteen once through.
  const round = frames === 16 ? beat * 16 : frames === 6 ? beat * 12 : frames === 3 ? beat * 4 : beat * 2;
  return (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      data-sticker-id={art.sticker ? art.key : undefined}
      data-art={art.sticker ? undefined : art.key}
      data-playing={playing ? "" : undefined}
      className={cn(shadow && "stk-shadow", "relative block aspect-square select-none [-webkit-touch-callout:none]", className)}
    >
      {/* The still comes first (small, asked for ahead of the frames); the frames take over once they can be drawn. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={art.still} alt="" draggable={false} decoding="async" fetchPriority="high" className={cn("absolute inset-0 block size-full", ready && "opacity-0")} />
      {playing && (
        // Six or more frames carry their own motion in the drawing; fewer get a motion laid over them.
        <span aria-hidden className={cn("stk absolute inset-0", frames < 6 && `stk-m-${art.motion}`, !ready && "invisible")} style={{ "--stk-t": `${round}ms`, "--stk-b": `${beat}ms` } as CSSProperties}>
          <span className="stk-win">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={art.src}
              alt=""
              draggable={false}
              decoding="async"
              fetchPriority="low"
              onLoad={(e) => {
                // Loaded isn't drawn: shown before it was decoded, the sticker blinked empty for a frame.
                const src = art.src;
                void e.currentTarget
                  .decode()
                  .catch(() => {})
                  .then(() => setLoaded(src));
              }}
              className={`stk-strip stk-f${frames}`}
              style={{ width: `${frames * 100}%` }}
            />
          </span>
        </span>
      )}
    </span>
  );
}

export function StickerSprite({ sticker, playing, alt = "", className }: { sticker: PackSticker; playing: boolean; alt?: string; className?: string }) {
  const art: SpriteArt = { key: sticker.id, src: stickerSrc(sticker.id), still: stickerSrc(sticker.id, true), frames: sticker.frames, motion: sticker.motion, sticker: true };
  return <ArtSprite art={art} playing={playing} alt={alt} className={className} />;
}
