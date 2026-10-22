"use client";

// Stickers as they are drawn, shared by the sticker panel and the chat. This module is a leaf: it imports only React,
// the class helper, the sticker list and ui's reduced-motion hook, never the pickers or the message list, so either can
// use it without an import cycle.
//
// A built-in sticker shows its first frame (a small still WebP) until it is on screen, then its animation; it goes back
// to the still when it scrolls away, so only what can be seen is decoding. Under reduced motion it stays still. The
// browser keeps the still on screen until the animation has loaded, so the swap never flashes.

import { useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/cn";
import type { Key, Translate } from "@/lib/i18n";
import { stickerSrc, type PackSticker, type StickerLook } from "@/lib/stickers";
import { useReduceMotion } from "./ui";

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

function useOnScreen(ref: RefObject<Element | null>, enabled: boolean): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    return watch(el, setOn);
  }, [ref, enabled]);
  return enabled && on;
}

// A built-in sticker by id. It takes the size its class gives it; `alt` is its name when it stands alone (in a chat),
// and empty when the button around it is labelled (in the panel).
export function PackStickerImage({ id, alt = "", className }: { id: string; alt?: string; className?: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const still = useReduceMotion();
  const playing = useOnScreen(ref, !still);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={stickerSrc(id, !playing)}
      alt={alt}
      draggable={false}
      decoding="async"
      data-sticker-id={id}
      data-playing={playing ? "" : undefined}
      className={cn("block aspect-square select-none [-webkit-touch-callout:none]", className)}
    />
  );
}

// A sticker as a message shows it: the built-in one, the sender's own picture, or (one from before the packs whose
// emoji isn't among them) the emoji itself, large. Never on a tile or in a bubble.
export function StickerArt({ look, alt, className }: { look: StickerLook; alt: string; className?: string }) {
  if (look.kind === "pack") return <PackStickerImage id={look.sticker.id} alt={alt} className={cn("size-full", className)} />;
  if (look.kind === "custom") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={look.src} alt={alt} draggable={false} decoding="async" className={cn("block size-full object-contain select-none [-webkit-touch-callout:none]", className)} />
    );
  }
  return (
    <span role="img" aria-label={alt} className={cn("grid size-full place-items-center [container-type:inline-size]", className)}>
      <span aria-hidden className="block leading-none select-none" style={{ fontSize: "72cqw" }}>
        {look.glyph}
      </span>
    </span>
  );
}
