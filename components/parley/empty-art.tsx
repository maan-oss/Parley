"use client";

import { useCallback, useState } from "react";
import { useReducedMotionConfig } from "motion/react";
import * as motion from "motion/react-m";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE } from "./motion";
import { HANDOFF_TARGET } from "@/lib/first-run";
import { SPLIT_QUERY } from "@/lib/viewport";

// The picture comes into focus when it appears: soft and a little large, then sharp and settled on its frame. It is the
// one moment an empty screen has; reduced motion shows it at once.
// Opacity and scale only: both run on the compositor, where a blur redrawn every frame stuttered on slower phones.
const FOCUS_FROM = { opacity: 0, scale: 0.95 };
const FOCUS_TO = { opacity: 1, scale: 1 };
const FOCUS_IN = { duration: 0.5, ease: EASE };

// Every empty screen has one picture, in public/empty: solid shapes in the app's ink with a sand tone beside it, on nothing, so it
// sits on the page as it is. Each has one of its own for the night (name-dark), in light ink, drawn for it and not turned over.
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
  | "audio"
  | "settings"
  | "business"
  | "family"
  | "devices"
  | "locked"
  | "search"
  | "filter"
  | "expired"
  | "qr"
  | "storage"
  | "comments"
  | "broadcast"
  | "duplicates"
  | "offline";

// The set the pictures belong to: a new set gets a new number, so no browser or cache keeps showing an old picture.
const ART_SET = 6;

const PICTURES: Record<EmptyArtVariant, string> = {
  chats: `/empty/chats.webp?v=${ART_SET}`,
  calls: `/empty/calls.webp?v=${ART_SET}`,
  starred: `/empty/starred.webp?v=${ART_SET}`,
  archived: `/empty/archived.webp?v=${ART_SET}`,
  favourites: `/empty/favourites.webp?v=${ART_SET}`,
  requests: `/empty/requests.webp?v=${ART_SET}`,
  communities: `/empty/communities.webp?v=${ART_SET}`,
  updates: `/empty/updates.webp?v=${ART_SET}`,
  channels: `/empty/channels.webp?v=${ART_SET}`,
  imports: `/empty/imports.webp?v=${ART_SET}`,
  people: `/empty/people.webp?v=${ART_SET}`,
  contacts: `/empty/contacts.webp?v=${ART_SET}`,
  photos: `/empty/photos.webp?v=${ART_SET}`,
  docs: `/empty/docs.webp?v=${ART_SET}`,
  links: `/empty/links.webp?v=${ART_SET}`,
  audio: `/empty/audio.webp?v=${ART_SET}`,
  settings: `/empty/settings.webp?v=${ART_SET}`,
  business: `/empty/business.webp?v=${ART_SET}`,
  family: `/empty/family.webp?v=${ART_SET}`,
  devices: `/empty/devices.webp?v=${ART_SET}`,
  locked: `/empty/locked.webp?v=${ART_SET}`,
  search: `/empty/search.webp?v=${ART_SET}`,
  filter: `/empty/filter.webp?v=${ART_SET}`,
  expired: `/empty/expired.webp?v=${ART_SET}`,
  qr: `/empty/qr.webp?v=${ART_SET}`,
  storage: `/empty/storage.webp?v=${ART_SET}`,
  comments: `/empty/comments.webp?v=${ART_SET}`,
  broadcast: `/empty/broadcast.webp?v=${ART_SET}`,
  duplicates: `/empty/duplicates.webp?v=${ART_SET}`,
  offline: `/empty/offline.webp?v=${ART_SET}`,
};

// The same picture for the night.
const atNight = (src: string) => src.replace(".webp", "-dark.webp");

// The one wide scene beside the list on a computer, the same in every tab (pane-rest.tsx), 1080 by 742.
export const DESK_PICTURE = `/empty/desk.webp?v=${ART_SET}`;
export const DESK_PICTURE_NIGHT = atNight(DESK_PICTURE);
export function deskSeen(): boolean {
  return seen.has(DESK_PICTURE);
}
export function markSeen(src: string) {
  seen.add(src);
}

// The picture for an empty screen: centred, on the same frame everywhere, with one soft fade and then still. The frame is
// square (every picture is 720 by 720) and holds its place before the picture arrives, so the words under it never move.
// The picture comes into focus once it has loaded, not on mount: a slow connection would otherwise spend the fade on an
// empty frame and then pop the picture in. If it cannot load, its frame stays empty and the words still read.
const SIDE = 720;
// The pictures already shown since the app opened: one of them is drawn at once, whole, with the words under it, rather than
// fading up after them each time its screen opens.
const seen = new Set<string>();
// Whether a picture has been shown already (or fetched ahead), so it draws at once.
export function artSeen(variant: EmptyArtVariant): boolean {
  return seen.has(PICTURES[variant]);
}

// The pictures the tabs open on, fetched and decoded soon after the app opens (shell.tsx) and again the moment a finger
// lands on the tab bar, so a tab's empty screen comes up whole at once even on a slow network, rather than with a gap where
// its picture will be. The service worker keeps them on the device after the first time (public/sw-core.js).
const TAB_ART: EmptyArtVariant[] = ["chats", "calls", "people", "requests", "updates", "channels", "communities", "filter", "search", "offline"];
const warming = new Set<string>();
export function warmTabArt(): void {
  for (const variant of TAB_ART) {
    const src = PICTURES[variant];
    if (seen.has(src) || warming.has(src)) continue;
    warming.add(src);
    const img = new Image();
    img.decoding = "async";
    img.src = document.documentElement.classList.contains("dark") ? atNight(src) : src;
    void img
      .decode()
      .then(() => seen.add(src))
      .catch(() => undefined)
      .finally(() => warming.delete(src));
  }
}
// `quiet`: the screen around it fades in as one, picture and words together, once the picture is ready (Empty), so the
// picture doesn't come into focus on its own after the words and the button are already there; it is simply there when
// the screen fades in. `late`: the words stopped waiting for it (a slow network), so when it does come it comes into
// focus in its place, gently, rather than popping in under them.
export function EmptyArt({ variant, className, onReady, quiet = false, late = false }: { variant: EmptyArtVariant; className?: string; onReady?: () => void; quiet?: boolean; late?: boolean }) {
  const [broken, setBroken] = useState(false);
  const [known] = useState(() => seen.has(PICTURES[variant]));
  const [loaded, setLoaded] = useState(known);
  const reduced = useReducedMotionConfig() ?? false;
  const still = reduced || known;
  // Waited for by its screen and in before the screen showed: drawn at once, in the screen's own fade.
  const together = quiet && !late;
  // A picture already in the cache can finish before React listens for its load, so it is checked when it mounts too.
  const ready = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img?.complete || img.naturalWidth === 0 || getComputedStyle(img).display === "none") return;
      seen.add(PICTURES[variant]);
      setLoaded(true);
      onReady?.();
    },
    [variant, onReady],
  );
  return (
    <motion.span
      initial={still ? false : FOCUS_FROM}
      animate={still || loaded || broken ? FOCUS_TO : FOCUS_FROM}
      transition={together ? { duration: 0 } : FOCUS_IN}
      className={cn("mx-auto block aspect-square w-[216px] max-w-full", className)}
      // The first run's mark lands on the first Chats screen's drawing (components/parley/first-run.tsx).
      {...(variant === "chats" ? { [HANDOFF_TARGET]: "art" } : null)}
    >
      {broken ? (
        <span aria-hidden="true" className="block aspect-square w-full" />
      ) : (
        // The day's and the night's, one of them hidden: whichever theme the page turns to, its own is there.
        [PICTURES[variant], atNight(PICTURES[variant])].map((src, night) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          ref={ready}
          src={src}
          alt=""
          width={SIDE}
          height={SIDE}
          decoding="async"
          // The screen's words wait for it (Empty), so it is fetched ahead of anything else on the page.
          fetchPriority="high"
          draggable={false}
          // Told ready once it is decoded too, so it is drawn in the same frame as the words that waited for it.
          onLoad={(e) => {
            const img = e.currentTarget;
            if (!img.offsetParent && document.documentElement.classList.contains("dark") !== !!night) return;
            const done = () => {
              seen.add(PICTURES[variant]);
              setLoaded(true);
              onReady?.();
            };
            if (typeof img.decode === "function") img.decode().then(done, done);
            else done();
          }}
          onError={() => {
            setBroken(true);
            onReady?.();
          }}
          className={cn("aspect-square h-auto w-full select-none", night ? "hidden dark:block" : "block dark:hidden")}
        />
        ))
      )}
    </motion.span>
  );
}

// A screen with no picture of its own shows its icon, drawn large and fine like the pictures, so every empty screen reads as one set.
export function EmptyIcon({ icon: Icon, size = 96 }: { icon: LucideIcon; size?: number }) {
  const still = useReducedMotionConfig() ?? false;
  // Drawn as the pictures are: a dark line on nothing, at the pictures' weight, so a screen without a picture of its own
  // still looks like one of the set rather than a tile.
  return (
    <motion.span
      initial={still ? false : FOCUS_FROM}
      animate={FOCUS_TO}
      transition={FOCUS_IN}
      style={{ width: size, height: size }}
      className="mx-auto grid place-items-center text-foreground/85"
      aria-hidden
    >
      <Icon size={Math.round(size * 0.66)} strokeWidth={1.15} />
    </motion.span>
  );
}

// The pictures the tabs show when they have nothing yet, fetched once the app has settled (provider.tsx), so a tab opened for the
// first time draws its picture with its words rather than after them.
export function warmEmptyArt(variants: EmptyArtVariant[] = ["chats", "calls", "updates", "people", "channels", "communities", "requests", "contacts", "search", "filter", "archived", "favourites"]) {
  // A computer shows the desk scene beside the list too (pane-rest.tsx).
  const wide = window.matchMedia(SPLIT_QUERY).matches;
  for (const src of [...variants.map((v) => PICTURES[v]), ...(wide ? [DESK_PICTURE] : [])]) {
    if (seen.has(src)) continue;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      void img
        .decode()
        .catch(() => undefined)
        .then(() => seen.add(src));
    };
    img.src = src;
  }
}
