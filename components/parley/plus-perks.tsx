"use client";

// What Parley Plus gives, as WhatsApp Plus lists it: one row each, an outline icon, the thing it lets you do, and a chevron.
// Each opens its own sheet (PerkSheet): a moving picture of that one thing, "Parley Plus" over its name, a line on what it
// does, and the way to get it (or, for someone who has Plus, the way to it). The first six are WhatsApp Plus's own; the rest
// are Parley's looks for a chat. Pictures draw words as bars, so they read the same in every language.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BellRing, Film, PhoneIncoming, Folders, Gem, MessageCircle, Palette, PanelTop, Pin, Play, Shapes, Sparkles, Square, Sticker, Wallpaper, X, type LucideIcon } from "lucide-react";
import type { Key } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { THEME_DOTS } from "@/lib/plus-colours";
import { PLUS_APP_ICONS, PLUS_PINNED_CHATS, FREE_PINNED_CHATS } from "@/lib/billing-rules";
import type { RingtoneName } from "@/lib/ringtones";
import { inPhoneApp } from "@/lib/native/plugin";
import { useT } from "./i18n";
import { Button, IconButton, Sheet, usePrefersReducedMotion } from "./ui";
import { PerkPreview, useCycle, useInView, type PhonePerk } from "./plus-showcase";
import { PlusStickerArt } from "./plus-sticker-art";
import { previewRingtone, stopRingtonePreview } from "./tones";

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
export function PerkSheet({ perk, onClose, onGet, member = false, onOpen }: { perk: PerkKey | null; onClose: () => void; onGet?: () => void; member?: boolean; onOpen?: (perk: PerkKey) => void }) {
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
          <p className="mt-2 max-w-[340px] text-[15px] leading-snug text-pretty text-muted-foreground">{t(p.text)}</p>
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
            {member ? t("settings.plus.done") : t("settings.plus.getPlus")}
          </Button>
        </div>
      )}
    </Sheet>
  );
}

// ----- The pictures -----

export function PerkArt({ perk }: { perk: PerkKey }) {
  if (perk === "stickers") return <StickersArt />;
  if (perk === "icon") return <IconsArt />;
  if (perk === "colours") return <ColoursArt />;
  if (perk === "ringtones") return <RingtonesArt />;
  if (perk === "lists") return <ListsArt />;
  if (perk === "pins") return <PinsArt />;
  return <PhoneArt perk={perk as PhonePerk} />;
}

// Parley's looks on the phone (plus-showcase.tsx), small enough for the sheet: the top of the phone, fading out below.
function PhoneArt({ perk }: { perk: PhonePerk }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center [mask-image:linear-gradient(to_bottom,black_70%,transparent)]">
      <div className="origin-top scale-[0.62]">
        <PerkPreview perk={perk} />
      </div>
    </div>
  );
}

function Glow({ className }: { className?: string }) {
  return <div className={cn("pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_50%_50%,color-mix(in_oklab,var(--metal-mid)_22%,transparent),transparent_72%)]", className)} />;
}

// Boo in three moods, the middle one bigger, playing.
function StickersArt() {
  const reduce = usePrefersReducedMotion();
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const play = on && !reduce;
  return (
    <div ref={ref} className="relative flex h-full w-full items-end justify-center gap-0 pb-3">
      <Glow />
      <div className="relative -me-4 size-[118px] -rotate-6"><PlusStickerArt id="plus-hi" playing={play} /></div>
      <div className="relative z-[1] size-[168px]"><PlusStickerArt id="plus-partyFace" playing={play} /></div>
      <div className="relative -ms-4 size-[118px] rotate-6"><PlusStickerArt id="plus-inLove" playing={play} /></div>
    </div>
  );
}

const iconSrc = (id: string) => (id === "default" ? "/icon-192.png" : `/plus-icons/${id}-192.png`);

// The icons, a ring of light moving from one to the next.
function IconsArt() {
  const reduce = usePrefersReducedMotion();
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const ids = ["gloss", "neon", "nebula", "candy", "clay", "glitter", "sunset", "velvet", "mono"] as const satisfies readonly (typeof PLUS_APP_ICONS)[number][];
  const at = useCycle(ids.length, 1100, on && !reduce);
  return (
    <div ref={ref} className="relative grid grid-cols-3 gap-3.5">
      <Glow className="-inset-10" />
      {ids.map((id, i) => (
        // A 192 px picture at 58: crisp on any screen.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={id}
          src={iconSrc(id)}
          alt=""
          draggable={false}
          className={cn(
            "relative size-[58px] rounded-[15px] transition-[transform,box-shadow,opacity] duration-500 ease-out",
            i === at ? "scale-[1.12] shadow-[0_14px_26px_-12px_rgb(0_0_0/0.5),0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground)]" : "opacity-90 shadow-[0_6px_14px_-8px_rgb(0_0_0/0.35)]",
          )}
        />
      ))}
    </div>
  );
}

// A small screen of the app (a title bar's buttons, a filter, two chats, a send button) taking each colour in turn, with the
// dots under it.
function ColoursArt() {
  const reduce = usePrefersReducedMotion();
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const shown = ["ocean", "emerald", "coral", "lavender", "gold", "crimson", "tide", "graphite"] as const;
  const at = useCycle(shown.length, 1400, on && !reduce);
  const id = shown[at];
  return (
    <div ref={ref} className="relative flex flex-col items-center gap-4">
      <div data-plus-theme={id} className="w-[236px] rounded-[22px] bg-(--surface) p-3 shadow-[0_18px_40px_-22px_rgb(0_0_0/0.45),0_0_0_1px_var(--glass-line)]">
        <div className="flex items-center gap-2">
          <span className="h-3 w-16 rounded-full bg-foreground/70" />
          <span className="metal ms-auto size-7 rounded-full transition-[background] duration-700" />
          <span className="metal size-7 rounded-full transition-[background] duration-700" />
        </div>
        <div className="mt-3 flex gap-1.5">
          <span className="metal h-6 w-12 rounded-full transition-[background] duration-700" />
          <span className="h-6 w-14 rounded-full bg-foreground/[0.07]" />
          <span className="h-6 w-10 rounded-full bg-foreground/[0.07]" />
        </div>
        {[0.7, 0.5].map((w, i) => (
          <div key={i} className="mt-3 flex items-center gap-2.5">
            <span className="size-9 rounded-full bg-foreground/[0.1]" />
            <span className="flex flex-1 flex-col gap-1.5">
              <span className="h-2.5 rounded-full bg-foreground/45" style={{ width: `${w * 100}%` }} />
              <span className="h-2 w-[80%] rounded-full bg-foreground/15" />
            </span>
            {i === 0 && <span className="metal grid h-5 min-w-5 place-items-center rounded-full text-[10px] font-bold transition-[background] duration-700">2</span>}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {shown.map((c, i) => (
          <span key={c} className={cn("size-4 rounded-full transition-transform duration-300", i === at ? "scale-125 shadow-[0_0_0_2px_var(--background),0_0_0_3.5px_var(--foreground)]" : "opacity-80")} style={{ background: THEME_DOTS[c] }} />
        ))}
      </div>
    </div>
  );
}

// Rings going out from a bell, and three of the ringtones to try, each playing when tapped.
function RingtonesArt() {
  const t = useT();
  const [playing, setPlaying] = useState<RingtoneName | null>(null);
  useEffect(() => () => stopRingtonePreview(), []);
  const tries: RingtoneName[] = ["marimba", "carnival", "kite"];
  return (
    <div className="relative flex w-full items-center justify-center gap-6">
      <div className="relative grid size-[120px] shrink-0 place-items-center" aria-hidden>
        <span className="plr absolute inset-0 rounded-full border-2 border-(--metal-mid)/40" />
        <span className="plr absolute inset-0 rounded-full border-2 border-(--metal-mid)/40" style={{ animationDelay: ".7s" }} />
        <span className="plr absolute inset-0 rounded-full border-2 border-(--metal-mid)/40" style={{ animationDelay: "1.4s" }} />
        <span className="metal relative grid size-16 place-items-center rounded-full">
          <BellRing size={28} strokeWidth={1.9} className="plr-bell" />
        </span>
        <style>{`.plr{animation:plr 2.1s cubic-bezier(.2,.7,.3,1) infinite}@keyframes plr{0%{transform:scale(.55);opacity:.9}100%{transform:scale(1.35);opacity:0}}.plr-bell{animation:plr-b 2.1s ease-in-out infinite;transform-origin:50% 15%}@keyframes plr-b{0%,30%,100%{transform:rotate(0)}6%{transform:rotate(14deg)}12%{transform:rotate(-12deg)}18%{transform:rotate(8deg)}24%{transform:rotate(-4deg)}}html[data-reduce-motion="true"] .plr,html[data-reduce-motion="true"] .plr-bell{animation:none}@media (prefers-reduced-motion: reduce){.plr,.plr-bell{animation:none}}`}</style>
      </div>
      <ul className="pointer-events-auto flex w-[150px] flex-col gap-1.5">
        {tries.map((id) => {
          const on = playing === id;
          return (
            <li key={id}>
              <button
                type="button"
                aria-label={t("settings.notify.play", { tone: t(ringtoneKey(id)) })}
                onClick={() => {
                  if (on) {
                    stopRingtonePreview();
                    setPlaying(null);
                    return;
                  }
                  setPlaying(id);
                  void previewRingtone(id, () => setPlaying((p) => (p === id ? null : p)));
                }}
                className="glass flex h-10 w-full items-center gap-2.5 rounded-full ps-1.5 pe-3 text-start transition-transform duration-150 active:scale-[0.97]"
              >
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", on ? "metal" : "bg-foreground/[0.07]")}>
                  {on ? <Square size={10} fill="currentColor" strokeWidth={0} /> : <Play size={12} fill="currentColor" strokeWidth={0} className="ms-px" />}
                </span>
                <span className="truncate text-[14px] font-medium">{t(ringtoneKey(id))}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ringtoneKey(id: RingtoneName): Key {
  return `settings.ringtone.${id}` as Key;
}

// A folder's chips across the top, one of them lit, and under it the three things a folder can set for all its chats.
function ListsArt() {
  const reduce = usePrefersReducedMotion();
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const at = useCycle(3, 1600, on && !reduce);
  return (
    <div ref={ref} className="relative flex w-[250px] flex-col gap-3">
      <div className="flex gap-1.5">
        <span className="h-7 w-10 rounded-full bg-foreground/[0.07]" />
        <span className="h-7 w-14 rounded-full bg-foreground/[0.07]" />
        <span className="metal flex h-7 items-center gap-1.5 rounded-full px-3"><Folders size={13} strokeWidth={2.2} /><span className="h-2 w-9 rounded-full bg-current opacity-70" /></span>
        <span className="h-7 w-12 rounded-full bg-foreground/[0.07]" />
      </div>
      <div className="glass flex flex-col rounded-[18px] px-3 py-1.5">
        {[
          { icon: Wallpaper, end: <span className="block size-6 rounded-[7px] bg-[linear-gradient(150deg,#ffd6a8,#ff8a7a_55%,#7a5cff)]" /> },
          { icon: BellRing, end: <span className="block h-2 w-12 rounded-full bg-foreground/25" /> },
          { icon: PhoneIncoming, end: <span className="block h-2 w-10 rounded-full bg-foreground/25" /> },
        ].map(({ icon: Icon, end }, i) => (
          <div key={i} className={cn("flex h-11 items-center gap-3 transition-colors duration-500", i > 0 && "border-t border-foreground/[0.07]")}>
            <Icon size={17} strokeWidth={1.9} className={cn("transition-colors duration-500", i === at ? "text-(--metal-mid) dark:text-(--metal-top)" : "text-foreground/60")} />
            <span className={cn("block h-2.5 rounded-full transition-[width,background-color] duration-500", i === at ? "w-20 bg-foreground/55" : "w-16 bg-foreground/30")} />
            <span className="ms-auto block">{end}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Chats moving up to the top one after another, each with a pin, as the count passes three.
function PinsArt() {
  const reduce = usePrefersReducedMotion();
  const [ref, on] = useInView<HTMLDivElement>(0.3);
  const rows = 5;
  const at = useCycle(rows + 2, 750, on && !reduce);
  const pinned = reduce ? rows : Math.min(at, rows);
  const hues = [210, 28, 150, 330, 265];
  return (
    <div ref={ref} className="relative flex w-[240px] flex-col">
      <div className="glass flex flex-col overflow-hidden rounded-[20px] px-3">
        {hues.map((h, i) => (
          <div key={i} className={cn("flex h-9 items-center gap-2.5", i > 0 && "border-t border-foreground/[0.06]")}>
            <span className="size-6 shrink-0 rounded-full" style={{ background: `linear-gradient(150deg, hsl(${h} 70% 72%), hsl(${h} 60% 48%))` }} />
            <span className="flex flex-1 flex-col gap-1">
              <span className="h-2 rounded-full bg-foreground/45" style={{ width: `${55 + ((i * 17) % 30)}%` }} />
              <span className="h-1.5 w-[70%] rounded-full bg-foreground/15" />
            </span>
            <Pin size={14} strokeWidth={2} className={cn("shrink-0 rotate-45 fill-current transition-[opacity,transform] duration-300", i < pinned ? "opacity-70" : "scale-50 opacity-0")} />
          </div>
        ))}
      </div>
      <p className="mt-2 flex items-center justify-center gap-2 text-[13px] font-semibold tabular-nums text-muted-foreground">
        <span className={cn("transition-opacity duration-300", pinned > FREE_PINNED_CHATS && "line-through opacity-50")}>{FREE_PINNED_CHATS}</span>
        <ArrowRight size={13} strokeWidth={2.4} aria-hidden className="rtl:-scale-x-100" />
        <span className="text-foreground">{PLUS_PINNED_CHATS}</span>
      </p>
    </div>
  );
}
