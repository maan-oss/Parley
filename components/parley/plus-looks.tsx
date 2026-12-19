"use client";

// Complete looks (Settings, Parley Plus): six ways the whole app can look, and Parley's own. A look tints every surface of the
// app towards its colour (app/globals.css, data-plus-look; scripts/plus-looks.mjs), and sets the rest with it: the colours of
// the controls and sent bubbles, the wallpaper every chat without its own uses, the bubbles' shape, Parley's icon and the
// ringtone. Each is shown as a small phone in that look, whatever the page around it wears, and taken on in one tap: the new
// look opens out over the page from the one tapped.

import { startTransition, useEffect, useRef, useState } from "react";
import { lazyPart } from "./lazy";
import { Lock, Mic, Music2 } from "lucide-react";
import { DEFAULT_APP_ICON, DEFAULT_APP_THEME, NO_LOOK, isPlusLook, type PlusLook } from "@/lib/billing-rules";
import { DEFAULT_BUBBLE } from "@/lib/bubbles";
import { DEFAULT_RINGTONE } from "@/lib/ringtones";
import { applyPlusLook } from "@/lib/plus-look";
import { findWallpaper } from "@/lib/look";
import type { Key } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { useT } from "./i18n";
import { useApp } from "./provider";
import { SectionLabel } from "./ui";
import { ringtoneName } from "./ringtone-name";

const LivingStill = lazyPart(() => import("./living-wallpaper").then((m) => m.LivingStill));
const iconSrc = (id: string) => (id === DEFAULT_APP_ICON ? "/icon-192.png" : `/plus-icons/${id}-192.png`);

type LookId = PlusLook | "classic";
type LookDef = { id: LookId; name: Key; colour: string; wallpaper: string; icon: string; bubble: string; ringtone: string };

// Each look's parts. Every one is still changed on its own elsewhere on the page.
const LOOKS: LookDef[] = [
  { id: "classic", name: "settings.plus.chatStyle.classic", colour: DEFAULT_APP_THEME, wallpaper: "default", icon: DEFAULT_APP_ICON, bubble: DEFAULT_BUBBLE, ringtone: DEFAULT_RINGTONE },
  { id: "dawn", name: "settings.plus.wallpaper.dawn", colour: "coral", wallpaper: "plus-dawn", icon: "sunset", bubble: DEFAULT_BUBBLE, ringtone: "murmur" },
  { id: "tide", name: "settings.plus.colour.tide", colour: "tide", wallpaper: "plus-lagoon", icon: "tide", bubble: DEFAULT_BUBBLE, ringtone: "harbour" },
  { id: "ember", name: "settings.plus.colour.ember", colour: "ember", wallpaper: "plus-ember", icon: "ember", bubble: DEFAULT_BUBBLE, ringtone: "lantern" },
  { id: "fern", name: "settings.plus.colour.fern", colour: "fern", wallpaper: "plus-moss", icon: "fern", bubble: DEFAULT_BUBBLE, ringtone: "marimba" },
  { id: "dusk", name: "settings.plus.colour.dusk", colour: "dusk", wallpaper: "plus-nocturne", icon: "dusk", bubble: DEFAULT_BUBBLE, ringtone: "orbit" },
  { id: "rose", name: "settings.plus.colour.rose", colour: "rose", wallpaper: "plus-blossom", icon: "rose", bubble: DEFAULT_BUBBLE, ringtone: "carnival" },
];

// A ringtone someone picked themselves stays when they change look; Parley's own, or one a look set, goes with the look.
const lookRingtone = (id: string) => id === DEFAULT_RINGTONE || LOOKS.some((l) => l.ringtone === id);

// The chat on each little phone: who sent each line (true: you) and how much of the width it takes.
// The little phone's chat: the app's own sample lines, without their emoji, received and sent in turn.
const LINES: [boolean, Key][] = [
  [false, "settings.appearance.previewIn"],
  [true, "settings.appearance.previewOut"],
  [false, "settings.plus.previewIn"],
  [true, "settings.plus.previewOut"],
];
const plainLine = (s: string) => s.replace(/\p{Extended_Pictographic}\uFE0F?/gu, "").trim();

// The new look taken on at once, every colour in the same frame (lib/plus-look.ts). It used to open out in a circle from the
// card (a View Transition): on a phone that showed the new look, then a picture of the old one over it, then the new again,
// with the cards' icons gone from the picture.
function reveal(change: () => void) {
  change();
}

export function PlusLooks({ premium }: { premium: boolean }) {
  const t = useT();
  const { act, state } = useApp();
  const settings = state.settings;
  const saved: LookId = isPlusLook(settings.plusLook) ? settings.plusLook : "classic";
  const [chosen, setChosen] = useState<{ v: LookId } | null>(null);
  if (chosen && chosen.v === saved) setChosen(null);
  const current = chosen ? chosen.v : saved;
  const row = useRef<HTMLDivElement>(null);

  // The look worn, in the middle of the row when the page opens.
  useEffect(() => {
    const el = row.current?.querySelector<HTMLElement>(`[data-look="${saved}"]`);
    const box = row.current;
    if (el && box) box.scrollLeft = el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2;
    // Only as the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const apply = (look: LookDef) => {
    if (!premium || look.id === current) return;
    const id = look.id === "classic" ? NO_LOOK : look.id;
    reveal(() => applyPlusLook(look.colour, look.icon, id));
    setChosen({ v: look.id });
    startTransition(() =>
      act({
        type: "settings",
        patch: {
          plusLook: id,
          plusTheme: look.colour,
          appIcon: look.icon,
          wallpaperDefault: look.wallpaper,
          bubbleDefault: look.bubble,
          ...(lookRingtone(settings.ringtone) ? { ringtone: look.ringtone } : {}),
        },
      }),
    );
  };

  return (
    <section aria-labelledby="plus-look-set" className="flex flex-col gap-3" data-plus-looks>
      <div className="flex flex-col gap-1 px-1">
        <SectionLabel id="plus-look-set" className="px-3 pb-0">
          {t("settings.plus.looks")}
        </SectionLabel>
        {!premium && <p className="px-3 text-[13.5px] leading-snug text-pretty text-muted-foreground">{t("settings.plus.makeYoursLocked")}</p>}
      </div>
      <div ref={row} role="radiogroup" aria-labelledby="plus-look-set" className="-mx-4 flex snap-x snap-proximity scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain px-4 pt-2.5 pb-4 [scrollbar-width:none] md:-mx-5 md:scroll-px-5 md:px-5 [&::-webkit-scrollbar]:hidden">
        {LOOKS.map((look) => {
          const on = look.id === current;
          const name = t(look.name);
          return (
            <button
              key={look.id}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={name}
              data-look={look.id}
              disabled={!premium}
              onClick={() => apply(look)}
              className="group w-[150px] shrink-0 snap-start rounded-[30px] text-start outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <LookScreen look={look} on={on} />
              <span className="mt-2.5 flex items-center justify-between gap-1 px-1.5">
                <span className="truncate text-[14.5px] font-semibold">{name}</span>
                {!premium && <Lock size={13} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" />}
              </span>
              <span className="mt-0.5 flex items-center gap-1 px-1.5 text-[12.5px] text-muted-foreground">
                <Music2 size={12} strokeWidth={2} aria-hidden className="shrink-0" />
                <span className="truncate">{ringtoneName(look.ringtone, t)}</span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// The bubbles' shape on the little phone, as the look's bubble style draws them in a chat.
function shapeOf(bubble: string, mine: boolean): React.CSSProperties {
  if (bubble === "pill") return { borderRadius: 999 };
  if (bubble === "pop") return { borderRadius: 12, ...(mine ? { boxShadow: "0 2px 0 rgb(0 0 0 / 0.16)" } : { boxShadow: "0 2px 0 rgb(0 0 0 / 0.07)" }) };
  return mine ? { borderRadius: "10px 3px 10px 10px" } : { borderRadius: "3px 10px 10px 10px" };
}

// One look on a small phone: its page colour on the header and the message bar, its icon, its wallpaper, its bubbles, and its
// metal on the send button. Drawn in the look itself (data-plus-look on the phone), so it shows true inside any other look.
function LookScreen({ look, on }: { look: LookDef; on: boolean }) {
  const t = useT();
  const wall = findWallpaper(look.wallpaper);
  return (
    <span
      aria-hidden
      data-plus-look={look.id}
      data-plus-theme={look.colour === DEFAULT_APP_THEME ? undefined : look.colour}
      className={cn(
        "relative flex h-[288px] flex-col overflow-hidden rounded-[28px] bg-background text-foreground transition-[box-shadow,transform] duration-300 group-active:scale-[0.97]",
        // Both states list the same shadows in the same order, so the ring grows out evenly as it comes: with different lists
        // the browser eased one kind of shadow into another, and the ring rose up the card's sides from its foot.
        on
          ? "shadow-[0_0_0_2.5px_var(--background),0_0_0_4.5px_var(--foreground),0_18px_34px_-20px_rgb(0_0_0/0.55)]"
          : "shadow-[0_0_0_1px_var(--border),0_0_0_0_var(--foreground),0_14px_28px_-20px_rgb(0_0_0/0.45)]",
      )}
    >
      <span className="relative z-[1] flex items-center gap-2 bg-(--chrome-fill) px-3 pt-3.5 pb-2.5 shadow-[0_1px_0_var(--glass-line)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={iconSrc(look.icon)} alt="" width={28} height={28} draggable={false} className="size-7 shrink-0 rounded-[8px] shadow-[0_2px_6px_-2px_rgb(0_0_0/0.4)]" />
        <span className="flex min-w-0 flex-col leading-none">
          <span className="truncate text-[11px] font-semibold">Maya Chen</span>
          <span className="mt-[3px] truncate text-[9px] text-muted-foreground">{t("common.presence.online")}</span>
        </span>
      </span>
      <span className={cn("relative flex-1 overflow-hidden", look.wallpaper === "default" && "chat-paper")} style={wall && wall.css !== "none" ? { background: wall.css } : undefined}>
        {look.wallpaper !== "default" && <LivingStill id={look.wallpaper} className="absolute inset-0 size-full object-cover" />}
        <span className="absolute inset-x-2.5 bottom-2.5 flex flex-col gap-1.5">
          {LINES.map(([mine, line], i) => (
            <span
              key={i}
              className={cn("block max-w-[86%] truncate px-2 py-[5px] text-[9.5px] leading-[1.2]", mine ? "self-end text-(--metal-text)" : "self-start text-foreground shadow-[0_1px_1px_rgb(0_0_0/0.06)]")}
              style={{ background: mine ? "var(--look-sheen)" : "var(--look-in)", ...shapeOf(look.bubble, mine) }}
            >
              {plainLine(t(line))}
            </span>
          ))}
        </span>
      </span>
      <span className="flex items-center gap-1.5 bg-(--chrome-fill) px-2.5 py-2.5 shadow-[0_-1px_0_var(--glass-line)]">
        <span className="flex h-7 min-w-0 flex-1 items-center truncate rounded-full bg-(--field) px-2.5 text-[9.5px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)]">{t("thread.composer.placeholder")}</span>
        <span className="metal grid size-7 shrink-0 place-items-center rounded-full">
          <Mic size={12} strokeWidth={2.3} aria-hidden />
        </span>
      </span>
    </span>
  );
}
