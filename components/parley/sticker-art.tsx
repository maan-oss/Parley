"use client";

// Stickers as they are drawn, shared by the sticker panel and the chat. This module is a leaf: it imports only React,
// the class helper, the sticker list, the still-frame helper and ui's reduced-motion hook, never the pickers or the
// message list, so either can use it without an import cycle.
//
// A built-in sticker shows its first frame (a small still WebP) until it is on screen, then plays (sticker-sprite.tsx); it
// goes back to the still when it scrolls away, so only what can be seen is moving. Under reduced motion it stays still.
// One of a person's own that moves is an animated WebP (shown as its first frame under reduced motion) or a looping clip,
// which plays only while it's on screen and is cut to its rounded square (CLIP_STICKER_SHAPE).

import { useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/cn";
import type { Key, Translate } from "@/lib/i18n";
import { CLIP_STICKER_SHAPE, packSticker, plusSticker, type PackSticker, type StickerLook } from "@/lib/stickers";
import { useStillSrc } from "./still-frame";
import { useReduceMotion } from "./ui";
import { StickerSprite } from "./sticker-sprite";

// A built-in sticker's name in the reader's language (media.sticker.name.*).
export function stickerName(sticker: PackSticker, t: Translate): string {
  return t(`media.sticker.name.${sticker.name}` as Key);
}

// One observer for every sticker on the page. A sticker clipped by a scrolling panel counts as off screen.
const watched = new Map<Element, (on: boolean) => void>();
let observer: IntersectionObserver | null = null;

function watch(el: Element, onChange: (on: boolean) => void): () => void {
  if (typeof IntersectionObserver === "undefined") {
    onChange(true);
    return () => {};
  }
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) watched.get(e.target)?.(e.isIntersecting);
    },
    { rootMargin: "24px" },
  );
  watched.set(el, onChange);
  observer.observe(el);
  return () => {
    watched.delete(el);
    observer?.unobserve(el);
  };
}

// While the keys or the emoji panel are moving (lib/keyboard-viewport.ts, composer.tsx). A sticker that comes into view then
// starts once they have settled: its frames loading and decoding in the middle of the move, a panel's worth at once, were
// what made the panel's rise and the message box riding the keys stutter.
const MOVING = "[data-keyboard-move], [data-emoji-move], [data-emoji-swap]";

// Off screen only once it has stayed off a moment: a tap in the panel's empty space, a row tucking away or the keyboard
// moving can take a sticker out of view and back within a frame or two, and each time it dropped its frames for its still
// and picked them up again, so the stickers flickered.
function useOnScreen(ref: RefObject<Element | null>, enabled: boolean): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    let off = 0;
    let wait = 0;
    const start = () => {
      if (document.documentElement.matches(MOVING)) wait = window.setTimeout(start, 120);
      else setOn(true);
    };
    const stop = watch(el, (now) => {
      window.clearTimeout(off);
      window.clearTimeout(wait);
      if (now) start();
      else off = window.setTimeout(() => setOn(false), 500);
    });
    return () => {
      window.clearTimeout(off);
      window.clearTimeout(wait);
      stop();
    };
  }, [ref, enabled]);
  return enabled && on;
}

// A built-in sticker by id. It takes the size its class gives it; `alt` is its name when it stands alone (in a chat),
// and empty when the button around it is labelled (in the panel).
export function PackStickerImage({ id, alt = "", className }: { id: string; alt?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const still = useReduceMotion();
  const playing = useOnScreen(ref, !still);
  const sticker = packSticker(id) ?? plusSticker(id);
  if (!sticker) return null;
  return (
    <span ref={ref} className={cn("block aspect-square", className)}>
      <StickerSprite sticker={sticker} playing={playing} alt={alt} className="size-full" />
    </span>
  );
}

// A sticker as a message shows it: the built-in one, the sender's own picture, or (one from before the packs whose
// emoji isn't among them) the emoji itself, large. Never on a tile or in a bubble.
export function StickerArt({ look, alt, className }: { look: StickerLook; alt: string; className?: string }) {
  if (look.kind === "pack") return <PackStickerImage id={look.sticker.id} alt={alt} className={cn("size-full", className)} />;
  if (look.kind === "plus") return <PlusSticker id={look.sticker.id} alt={alt} className={cn("size-full", className)} />;
  if (look.kind === "custom") return <OwnSticker src={look.src} anim={look.anim} clip={look.clip} alt={alt} className={className} />;
  return (
    <span role="img" aria-label={alt} className={cn("grid size-full place-items-center [container-type:inline-size]", className)}>
      <span aria-hidden className="block leading-none select-none" style={{ fontSize: "72cqw" }}>
        {look.glyph}
      </span>
    </span>
  );
}

// One of Parley Plus's: drawn and moving the same way, while it is on screen.
export function PlusSticker({ id, alt = "", className }: { id: string; alt?: string; className?: string }) {
  return <PackStickerImage id={id} alt={alt} className={className} />;
}

// A sticker of someone's own: a picture (animated or not) or a looping clip.
export function OwnSticker({ src, anim, clip, alt, className }: { src: string; anim?: boolean; clip?: boolean; alt: string; className?: string }) {
  if (clip) return <ClipSticker src={src} alt={alt} className={className} />;
  if (anim) return <AnimatedSticker src={src} alt={alt} className={className} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} draggable={false} decoding="async" className={cn("block size-full object-contain select-none [-webkit-touch-callout:none]", className)} />
  );
}

function AnimatedSticker({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const still = useReduceMotion();
  const shown = useStillSrc(src, still);
  if (!shown) return <span className={cn("block size-full", className)} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={shown} alt={alt} draggable={false} decoding="async" data-still={shown !== src ? "" : undefined} className={cn("block size-full object-contain select-none [-webkit-touch-callout:none]", className)} />
  );
}

function ClipSticker({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const still = useReduceMotion();
  const playing = useOnScreen(ref, !still);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) void v.play().catch(() => {});
    else v.pause();
  }, [playing]);
  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      aria-label={alt}
      data-sticker-clip
      data-playing={playing ? "" : undefined}
      className={cn("block size-full object-cover select-none [-webkit-touch-callout:none]", className)}
      style={{ clipPath: CLIP_STICKER_SHAPE }}
    />
  );
}
