"use client";

// What Parley Plus gives, as WhatsApp Plus lists it: one row each, an outline icon, the thing it lets you do, and a chevron.
// Each opens its own sheet (PerkSheet): a moving picture of that one thing, "Parley Plus" over its name, a line on what it
// does, and the way to get it (or, for someone who has Plus, the way to it). The first six are WhatsApp Plus's own; the rest
// are Parley's looks for a chat. Pictures draw words as bars, so they read the same in every language.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BellRing, Film, Folders, Gem, MessageCircle, Palette, PanelTop, Pin, Play, Shapes, Sparkles, Square, Sticker, Wallpaper, X, type LucideIcon } from "lucide-react";
import type { Key } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { PLUS_APP_ICONS } from "@/lib/billing-rules";
import { stickerSrc } from "@/lib/stickers";
import type { RingtoneName } from "@/lib/ringtones";
import { inPhoneApp } from "@/lib/native/plugin";
import { useT } from "./i18n";
import { Button, IconButton, Sheet, usePrefersReducedMotion } from "./ui";
import { LOOKS, LookPhone, useInView } from "./plus-showcase";
import { PlusStickerArt } from "./plus-sticker-art";
import { ArtSprite } from "./sticker-sprite";
import { PERK_ART, type PicturedPerk } from "./plus-art";
import { CoverTile } from "./cover-tile";
import { previewRingtone, stopRingtonePreview } from "./tone-preview";
import { ringtoneKey } from "./ringtone-name";

export type PerkKey = "stickers" | "icon" | "colours" | "ringtones" | "lists" | "pins" | "looks" | "wallpapers" | "bubbles" | "portrait" | "moving";

export const PERKS: Record<PerkKey, { icon: LucideIcon; row: Key; text: Key }> = {
  stickers: { icon: Sticker, row: "settings.plus.row.stickers", text: "settings.plus.perkText.stickers" },
  icon: { icon: Shapes, row: "settings.plus.row.icon", text: "settings.plus.perkText.appIcon" },
  colours: { icon: Palette, row: "settings.plus.row.colours", text: "settings.plus.perkText.appColour" },
  ringtones: { icon: BellRing, row: "settings.plus.row.ringtones", text: "settings.plus.perkText.ringtones" },
  lists: { icon: Folders, row: "settings.plus.row.lists", text: "settings.plus.perkText.lists" },
  pins: { icon: Pin, row: "settings.plus.row.pins", text: "settings.plus.perkText.pins" },
  looks: { icon: Sparkles, row: "settings.plus.row.looks", text: "settings.plus.perkText.looks" },
  wallpapers: { icon: Wallpaper, row: "settings.plus.row.wallpapers", text: "settings.plus.perkText.wallpapers" },
  bubbles: { icon: MessageCircle, row: "settings.plus.row.bubbles", text: "thread.wallpaper.bubbleHint" },
  portrait: { icon: PanelTop, row: "settings.plus.row.portrait", text: "settings.plus.perkText.portrait" },
  moving: { icon: Film, row: "settings.plus.row.moving", text: "settings.plus.perkText.moving" },
};

// WhatsApp Plus's six, in its order, then Parley's own. The app icon is a browser tab's, so the phone app leaves it out.
export const MAIN_PERKS: PerkKey[] = ["stickers", "icon", "colours", "ringtones", "lists", "pins"];
export const MORE_PERKS: PerkKey[] = ["looks", "wallpapers", "bubbles", "portrait", "moving"];
export function shownPerks(keys: PerkKey[]): PerkKey[] {
  return inPhoneApp() ? keys.filter((k) => k !== "icon") : keys;
}

// "◆ Parley Plus", over the part of a screen that comes with Plus (a list's theme and sounds, Plus's ringtones).
export function PlusLabel({ className }: { className?: string }) {
  const t = useT();
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-muted-foreground", className)}>
      <Gem size={13} strokeWidth={2.2} aria-hidden />
      {t("settings.plus.title")}
    </span>
  );
}

// Under a screen of something Plus gives: that it comes with Plus, and the way to everything else it gives.
export function PlusIncluded({ className }: { className?: string }) {
  const t = useT();
  return (
    <p className={cn("flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 px-4 text-center text-[13px] text-muted-foreground", className)} data-plus-included>
      <Gem size={13} strokeWidth={2.2} aria-hidden className="shrink-0" />
      <span>{t("settings.plus.makeYoursLocked")}</span>
      <Link scroll={false} href="/settings/plus" className="font-semibold text-foreground underline-offset-2 hover:underline">
        {t("settings.plus.seeAll")}
      </Link>
    </p>
  );
}

// One thing Plus gives, on its own. `onGet`: what its button does for someone without Plus (on the Plus page, down to the
// plans); elsewhere it opens the Plus page. `member`: the account has Plus, and the button goes to the thing itself (`onOpen`).
// `getLabel`: the button's words for someone without Plus, when the Plus page has better ones (the free month).
export function PerkSheet({ perk, onClose, onGet, getLabel, member = false, onOpen }: { perk: PerkKey | null; onClose: () => void; onGet?: () => void; getLabel?: string; member?: boolean; onOpen?: (perk: PerkKey) => void }) {
  const t = useT();
  const router = useRouter();
  // Kept while the sheet slides away, so its words don't empty as it goes.
  const [shown, setShown] = useState<PerkKey | null>(perk);
  if (perk && perk !== shown) setShown(perk);
  const p = shown ? PERKS[shown] : null;
  return (
    <Sheet open={!!perk} onClose={onClose} bare>
      {p && shown && (
        <div className="relative flex flex-col items-center px-5 pb-6 text-center" data-plus-perk={shown}>
          <IconButton label={t("common.close")} icon={X} tone="bar" size="sm" className="absolute end-4 top-1 z-10" onClick={onClose} />
          {/* Pictures only, so hidden from screen readers; the ringtones' art holds real play buttons, so it stays reachable. */}
          <div className="relative flex h-[232px] w-full items-center justify-center overflow-hidden" aria-hidden={shown !== "ringtones" || undefined}>
            <PerkArt perk={shown} />
          </div>
          <p className="mt-3 text-[13.5px] font-semibold text-(--metal-mid) dark:text-(--metal-top)">{t("settings.plus.title")}</p>
          <h2 className="mt-1 text-[24px] leading-tight font-bold tracking-[-0.02em] text-balance">{t(p.row)}</h2>
          {/* Someone who has Plus already knows what it is: the drawer is the picture, the name and the way in. */}
          {!member && <p className="mt-2 max-w-[340px] text-[15px] leading-snug text-pretty text-muted-foreground">{t(p.text)}</p>}
          <Button
            className="mt-6 w-full"
            data-plus-perk-go
            onClick={() => {
              onClose();
              if (member) onOpen?.(shown);
              else if (onGet) onGet();
              else router.push("/settings/plus");
            }}
          >
            <Gem size={16} strokeWidth={2.2} aria-hidden />
            {member ? t("settings.plus.done") : (getLabel ?? t("settings.plus.getPlus"))}
          </Button>
        </div>
      )}
    </Sheet>
  );
}

// ----- The pictures -----
// Real artwork, not diagrams: the stickers and icons themselves, three ringtone covers to play, and for the rest a picture
// drawn for that benefit (plus-art.ts), moving while it can be seen. Each sits on a soft light of the app's colour.

export function PerkArt({ perk }: { perk: PerkKey }) {
  if (perk === "stickers") return <StickersArt />;
  if (perk === "icon") return <IconsArt />;
  if (perk === "ringtones") return <RingtonesArt />;
  if (perk === "moving") return <MovingArt />;
  return <RenderedArt id={perk} />;
}

// A moving profile picture as it is in a chat: the top of a phone in the portrait header, the picture in it moving smoothly
// (drawn by the page at the screen's own rate, not frames swapped).
function MovingArt() {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const reduce = usePrefersReducedMotion();
  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden [mask-image:linear-gradient(to_bottom,black_72%,transparent)]">
      <Glow />
      <div className="absolute top-3 left-1/2 origin-top -translate-x-1/2 scale-[0.9]">
        <LookPhone look={{ ...LOOKS[3], head: "portrait", moving: true }} on={on && !reduce} />
      </div>
    </div>
  );
}

function Glow({ className }: { className?: string }) {
  return <div className={cn("pointer-events-none absolute inset-0 bg-[radial-gradient(50%_55%_at_50%_55%,color-mix(in_oklab,var(--metal-mid)_24%,transparent),transparent_74%)]", className)} />;
}

function RenderedArt({ id }: { id: PerkKey }) {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const reduce = usePrefersReducedMotion();
  return (
    <div ref={ref} className="relative flex h-full w-full items-center justify-center">
      <Glow />
      <ArtSprite art={PERK_ART[id as PicturedPerk]} playing={on && !reduce} className="relative size-[210px]" />
    </div>
  );
}

// Three of the faces, the middle one bigger, each playing.
function StickersArt() {
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const reduce = usePrefersReducedMotion();
  const play = on && !reduce;
  return (
    <div ref={ref} className="relative flex h-full w-full items-center justify-center">
      <Glow />
      <div className="relative -me-5 mt-10 size-[112px] -rotate-[8deg]"><PlusStickerArt id="plus-laughing" playing={play} /></div>
      <div className="relative z-[1] size-[176px]"><PlusStickerArt id="plus-partyFace" playing={play} /></div>
      <div className="relative -ms-5 mt-10 size-[112px] rotate-[8deg]"><PlusStickerArt id="plus-inLove" playing={play} /></div>
    </div>
  );
}

export const iconSrc = (id: string) => (id === "default" ? "/icon-192.png" : `/plus-icons/${id}-192.png`);

// The icons fanned out like a hand of cards, the middle one on top.
function IconsArt() {
  const ids = ["clay", "nebula", "gloss", "neon", "velvet"] as const satisfies readonly (typeof PLUS_APP_ICONS)[number][];
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <Glow />
      <div className="perk-float relative h-[150px] w-[260px]">
        {ids.map((id, i) => {
          const k = i - 2;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={id}
              src={iconSrc(id)}
              alt=""
              width={100}
              height={100}
              draggable={false}
              className="absolute top-1/2 left-1/2 size-[100px] drop-shadow-[0_14px_20px_rgb(0_0_0/0.26)]"
              style={{ transform: `translate(-50%, -50%) translate(${k * 46}px, ${Math.abs(k) * 10}px) rotate(${k * 8}deg) scale(${1 - Math.abs(k) * 0.1})`, zIndex: 10 - Math.abs(k) }}
            />
          );
        })}
      </div>
    </div>
  );
}

// Three covers to try, the middle one bigger: a tap plays it, and its cover listens back (live bars).
function RingtonesArt() {
  const t = useT();
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const reduce = usePrefersReducedMotion();
  const [playing, setPlaying] = useState<RingtoneName | null>(null);
  useEffect(() => () => stopRingtonePreview(), []);
  const tries: RingtoneName[] = ["lantern", "marimba", "kite"];
  return (
    <div ref={ref} className="relative flex h-full w-full items-center justify-center gap-3">
      <Glow />
      {tries.map((id, i) => {
        const on = playing === id;
        const big = i === 1;
        return (
          <button
            key={id}
            type="button"
            aria-label={t("settings.notify.play", { tone: t(ringtoneKey(id)) })}
            aria-pressed={on}
            onClick={() => {
              if (on) {
                stopRingtonePreview();
                setPlaying(null);
                return;
              }
              setPlaying(id);
              void previewRingtone(id, () => setPlaying((p) => (p === id ? null : p)));
            }}
            className={cn("relative overflow-hidden rounded-[24px] shadow-[0_14px_30px_-16px_rgb(0_0_0/0.5)] transition-transform duration-200 active:scale-[0.95]", big ? "z-[1] size-[150px]" : "mt-8 size-[112px]", on && "shadow-[0_0_0_2.5px_var(--metal-mid),0_14px_30px_-16px_rgb(0_0_0/0.5)]")}
          >
            <CoverTile id={id} playing={seen && !reduce} />
            <span className={cn("absolute start-2 bottom-2 grid size-8 place-items-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-transform", on && "scale-110")}>
              {on ? <Square size={10} fill="currentColor" strokeWidth={0} /> : <Play size={12} fill="currentColor" strokeWidth={0} className="ms-0.5" />}
            </span>
          </button>
        );
      })}
    </div>
  );
}


// ----- The cards on the Plus page -----
// A small picture of each benefit for its card (plus.tsx PerkGrid): the same artwork as its sheet, still or quietly
// playing, without anything to tap inside it.
export function PerkThumb({ perk, wide = false }: { perk: PerkKey; wide?: boolean }) {
  const [ref, on] = useInView<HTMLSpanElement>(0.2);
  const reduce = usePrefersReducedMotion();
  const play = on && !reduce;
  let art: React.ReactNode;
  if (perk === "stickers") {
    art = (
      <span className="relative flex items-end justify-center">
        <span className="relative -me-3 mb-1 block size-[86px] -rotate-[8deg]"><PlusStickerArt id="plus-hi" playing={play} /></span>
        <span className="relative z-[1] block size-[118px]"><PlusStickerArt id="plus-starStruck" playing={play} /></span>
        <span className="relative -ms-3 mb-1 block size-[86px] rotate-[8deg]"><PlusStickerArt id="plus-cool" playing={play} /></span>
        {wide && <span className="relative -ms-1 mb-1 block size-[86px] rotate-[10deg]"><PlusStickerArt id="plus-inLove" playing={play} /></span>}
      </span>
    );
  } else if (perk === "icon") {
    const ids = ["neon", "gloss", "velvet"];
    art = (
      <span className="relative block h-[90px] w-[150px]">
        {ids.map((id, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={id} src={iconSrc(id)} alt="" draggable={false} className="absolute top-1/2 left-1/2 size-[72px] drop-shadow-[0_10px_14px_rgb(0_0_0/0.25)]" style={{ transform: `translate(-50%, -50%) translate(${(i - 1) * 40}px, ${Math.abs(i - 1) * 6}px) rotate(${(i - 1) * 10}deg) scale(${i === 1 ? 1 : 0.88})`, zIndex: i === 1 ? 2 : 1 }} />
        ))}
      </span>
    );
  } else if (perk === "ringtones") {
    const ids: RingtoneName[] = ["marimba", "lantern", "kite"];
    art = (
      <span className="relative block h-[90px] w-[150px]">
        {ids.map((id, i) => (
          <span key={id} className="absolute top-1/2 left-1/2 block size-[70px] overflow-hidden rounded-[18px] shadow-[0_10px_18px_-8px_rgb(0_0_0/0.45)]" style={{ transform: `translate(-50%, -50%) translate(${(i - 1) * 40}px, ${Math.abs(i - 1) * 6}px) rotate(${(i - 1) * 10}deg) scale(${i === 1 ? 1.05 : 0.88})`, zIndex: i === 1 ? 2 : 1 }}>
            <CoverTile id={id} playing={play} />
          </span>
        ))}
      </span>
    );
  } else {
    art = <ArtSprite art={PERK_ART[perk as PicturedPerk]} playing={play} className="size-[118px]" />;
  }
  return (
    <span ref={ref} className="relative flex size-full items-center justify-center">
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_60%,color-mix(in_oklab,var(--metal-mid)_18%,transparent),transparent_75%)]" />
      {art}
    </span>
  );
}

// A benefit as a picture on its own tile, for a list of them (the sheet of what Plus gives): the art of its sheet, still.
// `big`: the grid's size, the picture filling most of a 68 px tile.
export function PerkMini({ perk, big = false }: { perk: PerkKey; big?: boolean }) {
  let art: React.ReactNode;
  const box = big ? "size-[58px]" : "size-[38px]";
  if (perk === "stickers") art = <span className={cn("block", box)}><PlusStickerArt id="plus-hi" playing={false} /></span>;
  // eslint-disable-next-line @next/next/no-img-element
  else if (perk === "icon") art = <img src={iconSrc("gloss")} alt="" draggable={false} className={cn("shadow-[0_3px_8px_-3px_rgb(0_0_0/0.35)]", big ? "size-[50px] rounded-[13px]" : "size-[34px] rounded-[9px]")} />;
  else if (perk === "ringtones")
    art = (
      <span className={cn("relative block overflow-hidden shadow-[0_3px_8px_-3px_rgb(0_0_0/0.35)]", big ? "size-[50px] rounded-[13px]" : "size-[34px] rounded-[9px]")}>
        <CoverTile id="lantern" playing={false} />
      </span>
    );
  else art = <ArtSprite art={PERK_ART[perk as PicturedPerk]} playing={false} className={big ? "size-[62px]" : "size-[40px]"} />;
  return (
    // A solid tile with a hairline edge, as an app's icon sits in a settings list (it was a pale tint of the metal, which read as
    // a smudge behind the picture on the glass).
    <span aria-hidden className={cn("crisp-face grid shrink-0 place-items-center overflow-hidden", big ? "size-[68px] rounded-[20px]" : "size-11 rounded-[14px]")}>
      {art}
    </span>
  );
}

// The Plus page's pictures, fetched at a quiet moment before it opens (Settings, for an account that has Plus or is offered
// it), stills first: once kept (the browser's copy and the service worker's, sw-core.js), the page draws them with its first
// frame instead of filling in one by one. Once a visit.
let warmed = false;
export function warmPlusArt() {
  if (warmed || typeof window === "undefined") return;
  warmed = true;
  const stills = ["colours", "lists", "pins"].map((id) => `/plus-art/still/${id}.webp`);
  // The stack's first card plays these, one from each set.
  const stickers = ["plus-hi", "plus-bao-laughing", "plus-kiko-inLove", "plus-starStruck"];
  const covers: RingtoneName[] = ["marimba", "lantern", "kite"];
  const icons = ["neon", "gloss", "velvet", "sunset", "tide", "ember", "fern", "dusk", "rose"];
  const urls = [
    ...stills,
    ...stickers.map((id) => stickerSrc(id, true)),
    ...covers.map((id) => `/ringtones/still/${id}.webp`),
    ...icons.map((id) => iconSrc(id)),
    ...["colours", "lists", "pins"].map((id) => `/plus-art/${id}.webp`),
    ...stickers.map((id) => stickerSrc(id)),
    ...covers.map((id) => `/ringtones/${id}.webp`),
  ];
  for (const url of urls) {
    const img = new Image();
    img.decoding = "async";
    img.fetchPriority = "low";
    img.src = url;
  }
}
