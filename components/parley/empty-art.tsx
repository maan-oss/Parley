"use client";

import { useCallback, useState } from "react";
import { useReducedMotionConfig } from "motion/react";
import * as motion from "motion/react-m";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE } from "./motion";

// The picture comes into focus when it appears: soft and a little large, then sharp and settled on its frame. It is the
// one moment an empty screen has; reduced motion shows it at once.
const FOCUS_FROM = { opacity: 0, scale: 0.94, filter: "blur(14px)" };
const FOCUS_TO = { opacity: 1, scale: 1, filter: "blur(0px)" };
const FOCUS_IN = { duration: 0.7, ease: EASE };

// Every empty screen has one hand-inked picture, in public/empty. Each is black ink on a transparent ground, so it sits
// on the page as it is. There is no accent colour: the art is ink only, like the rest of the app. At night the ink turns
// over with the accent, to light warm strokes on the dark page.
export type EmptyArtVariant =
  | "chats"
  | "calls"
  | "starred"
  | "archived"
  | "favourites"
  | "requests"
  | "communities"
  | "updates"
  | "channels"
  | "imports"
  | "people"
  | "contacts"
  | "photos"
  | "docs"
  | "links"
  | "audio";

const PICTURES: Record<EmptyArtVariant, string> = {
  chats: "/empty/chats.webp",
  calls: "/empty/calls.webp",
  starred: "/empty/starred.webp",
  archived: "/empty/archived.webp",
  favourites: "/empty/favourites.webp",
  requests: "/empty/requests.webp",
  communities: "/empty/communities.webp",
  updates: "/empty/updates.webp",
  channels: "/empty/channels.webp",
  imports: "/empty/imports.webp",
  people: "/empty/people.webp",
  contacts: "/empty/contacts.webp",
  photos: "/empty/photos.webp",
  docs: "/empty/docs.webp",
  links: "/empty/links.webp",
  audio: "/empty/audio.webp",
};

// The picture for an empty screen: centred, on the same frame everywhere, with one soft fade and then still. The frame is
// square (every picture is 480 by 480) and holds its place before the picture arrives, so the words under it never move.
// The picture comes into focus once it has loaded, not on mount: a slow connection would otherwise spend the fade on an
// empty frame and then pop the picture in. If it cannot load, its frame stays empty and the words still read.
const SIDE = 480;
export function EmptyArt({ variant, className }: { variant: EmptyArtVariant; className?: string }) {
  const [broken, setBroken] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const still = useReducedMotionConfig() ?? false;
  // A picture already in the cache can finish before React listens for its load, so it is checked when it mounts too.
  const ready = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);
  return (
    <motion.span
      initial={still ? false : FOCUS_FROM}
      animate={still || loaded || broken ? FOCUS_TO : FOCUS_FROM}
      transition={FOCUS_IN}
      className={cn("mx-auto block aspect-square w-[216px] max-w-full", className)}
    >
      {broken ? (
        <span aria-hidden="true" className="block aspect-square w-full" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={ready}
          src={PICTURES[variant]}
          alt=""
          width={SIDE}
          height={SIDE}
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setBroken(true)}
          className="block aspect-square h-auto w-full select-none dark:[filter:invert(0.93)_sepia(0.12)]"
        />
      )}
    </motion.span>
  );
}

// A screen with no picture of its own shows its icon on the same kind of soft tile, so every empty screen reads as one.
export function EmptyIcon({ icon: Icon, size = 96 }: { icon: LucideIcon; size?: number }) {
  const still = useReducedMotionConfig() ?? false;
  return (
    <motion.span
      initial={still ? false : FOCUS_FROM}
      animate={FOCUS_TO}
      transition={FOCUS_IN}
      style={{ width: size, height: size }}
      className="relative mx-auto grid place-items-center rounded-[28px] bg-(--muted) text-foreground"
    >
      <span aria-hidden className="absolute -inset-3 -z-10 rounded-[38px] bg-(--foreground)/[0.04]" />
      <Icon size={Math.round(size * 0.34)} strokeWidth={1.6} />
    </motion.span>
  );
}
