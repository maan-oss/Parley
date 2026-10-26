"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import { Check, Clock3, ExternalLink, Forward, Hand, Heart, Leaf, Lightbulb, MapPin, MapPinOff, Pizza, Plane, Search, Plus, Minus, Radio, Send, Smile, Timer, Trophy, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { ARTWORK_WALLPAPERS, STATUS_BACKGROUNDS, STATUS_BACKGROUND_IDS, customParts, type StatusBackground, type Wallpaper } from "@/lib/look";
import { DEFAULT_BUBBLE, DEFAULT_BUBBLE_COLOUR, bubbleColour, bubbleColourStyle, chatBubble, hexToHsv, hsvToHex } from "@/lib/bubbles";
import { EMOJI, EMOJI_CATEGORIES, SKIN_TONES, searchEmoji, withTone, type EmojiCategory } from "@/lib/emoji";
import { canAdd, forwardLimit } from "@/lib/forwarding";
import { mayInGroup } from "@/lib/groups";
import type { Chat, Id, Message, Meta, SettingsPatch, State, User } from "@/lib/types";
import { findPeople, placeAtSpot, saveGif, searchGifs, type GifResult } from "@/app/actions";
import { LIVE_DURATIONS } from "@/lib/message-meta";
import { roundCoord } from "@/lib/meet";
import { mapsEnabled, mapsLink, placeCoords, suggestPlaces, type LatLng, type PlaceOption } from "@/lib/google-maps";
import { useApp } from "./provider";
import { Avatar, Button, ForwardedManyIcon, Segmented, Sheet, Spinner, Switch, spring, useLayer, useReduceMotion, Tick } from "./ui";

// The emoji tab and category highlights glide in a fraction of a second, so switching tabs never feels slow.
const quick = { type: "tween", duration: 0.12, ease: [0.22, 1, 0.36, 1] } as const;
import { MapArt, PinMark, mapSeed } from "./messages";
import { GoogleMap, usePlaceName } from "./google-map";
import { nameList } from "./activity";
import { StickerPanel, type StickerPick } from "./sticker-panel";
import { useI18n } from "./i18n";
import type { Key, Translate } from "@/lib/i18n";
import { LocateFixed } from "lucide-react";
// The chat-theme sheet's own pieces: a photo of the person's own as a theme, uploaded like a profile photo.
import { ImagePlus, Trash2 } from "lucide-react";
import { findWallpaper, photoWallpaperId, photoWallpapers, wallpaperPhoto } from "@/lib/look";
import { bubbleName } from "./theme-bubbles";
import { uid } from "./provider";
import { canvasToJpeg, uploadBlob } from "./upload";
import { DateTimeCard } from "./schedule";
import { AlarmClock } from "lucide-react";
import { EVENT_REMINDERS, beforeLabel } from "@/lib/events";

// How long disappearing messages last, in the language's own words: "24 hours", "7 days" (or "24h", "7d").
export function disappearingLength(value: Exclude<Chat["disappearing"], "off">, locale: string, display: "long" | "narrow" = "long"): string {
  const [n, unit] = value === "24h" ? [24, "hour"] : value === "7d" ? [7, "day"] : [90, "day"];
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: display }).format(n);
}

// The themes' names. The artwork and the live pictures are offered; doodles and the colours offered before are still named
// for a chat set to one (lib/look.ts keeps drawing them).
const WALLPAPER_NAMES: Record<string, Key> = {
  "sleepy-otter": "thread.wallpaper.sleepyOtter",
  "paper-boats": "thread.wallpaper.paperBoats",
  "moss-hillside": "thread.wallpaper.mossHillside",
  "tangerine-dunes": "thread.wallpaper.tangerineDunes",
  "blue-tiles": "thread.wallpaper.blueTiles",
  "cherry-blossom": "thread.wallpaper.cherryBlossom",
  "night-harbour": "thread.wallpaper.nightHarbour",
  "lavender-clouds": "thread.wallpaper.lavenderClouds",
  "misty-pines": "thread.wallpaper.mistyPines",
  "open-ocean": "thread.wallpaper.openOcean",
  "cream-marble": "thread.wallpaper.creamMarble",
  "linen-paper": "thread.wallpaper.linenPaper",
  "rainy-night": "thread.wallpaper.rainyNight",
  "desert-dunes": "thread.wallpaper.desertDunes",
  "ink-mountains": "thread.wallpaper.inkMountains",
  "plum-silk": "thread.wallpaper.plumSilk",
  "watercolour-wash": "thread.wallpaper.watercolourWash",
  "milky-way-lake": "thread.wallpaper.milkyWayLake",
  "northern-lights": "thread.wallpaper.northernLights",
  "autumn-birches": "thread.wallpaper.autumnBirches",
  "pastel-terrazzo": "thread.wallpaper.pastelTerrazzo",
  "monstera-shadow": "thread.wallpaper.monsteraShadow",
  leaves: "thread.wallpaper.leaves",
  fern: "thread.wallpaper.fern",
  olive: "thread.wallpaper.olive",
  sunset: "thread.wallpaper.dusk",
  tide: "thread.wallpaper.tide",
  bands: "thread.wallpaper.bands",
  arches: "thread.wallpaper.arches",
  blocks: "thread.wallpaper.blocks",
  monstera: "thread.wallpaper.monstera",
  garden: "thread.wallpaper.garden",
  scribbles: "thread.wallpaper.scribbles",
  bars: "thread.wallpaper.bars",
  moon: "thread.wallpaper.moon",
  orbit: "thread.wallpaper.orbit",
  poppy: "thread.wallpaper.poppy",
  reeds: "thread.wallpaper.reeds",
  wheat: "thread.wallpaper.wheat",
  dots: "thread.wallpaper.dots",
  grid: "thread.wallpaper.grid",
  waves: "thread.wallpaper.waves",
  rings: "thread.wallpaper.rings",
  circles: "thread.wallpaper.circles",
  triangles: "thread.wallpaper.triangles",
  diamonds: "thread.wallpaper.diamonds",
  cream: "thread.wallpaper.cream",
  stone: "thread.wallpaper.stone",
  coral: "thread.wallpaper.coral",
  teal: "thread.wallpaper.teal",
  rose: "thread.wallpaper.rose",
  fog: "thread.wallpaper.fog",
  sand: "thread.wallpaper.sand",
  pearl: "thread.wallpaper.pearl",
  doodles: "thread.wallpaper.doodles",
  aurora: "thread.wallpaper.aurora",
  sage: "thread.wallpaper.sage",
  mint: "thread.wallpaper.mint",
  sky: "thread.wallpaper.sky",
  iris: "thread.wallpaper.iris",
  lavender: "thread.wallpaper.lavender",
  blush: "thread.wallpaper.blush",
  peach: "thread.wallpaper.peach",
  butter: "thread.wallpaper.butter",
  paper: "thread.wallpaper.paper",
  dusk: "thread.wallpaper.dusk",
  ocean: "thread.wallpaper.ocean",
  ember: "thread.wallpaper.ember",
  moss: "thread.wallpaper.moss",
};


// A chat theme's name, as a row's value (Settings → Chats, a chat's info). The built-in "default" theme is called Plain
// there, so the row doesn't read "Chat theme: Default"; a photo is "Your photo". One not listed reads as Plain.
export function wallpaperName(id: string, t: Translate): string {
  if (wallpaperPhoto(id)) return t("settings.wallpaper.photo");
  if (customParts(id)) return t("thread.wallpaper.custom");
  const key = WALLPAPER_NAMES[id];
  return key ? t(key) : t("settings.wallpaper.plain");
}

const STATUS_BACKGROUND_NAMES: Record<StatusBackground, Key> = {
  teal: "status.bg.teal",
  green: "status.bg.green",
  blue: "status.bg.blue",
  indigo: "status.bg.indigo",
  violet: "status.bg.violet",
  magenta: "status.bg.magenta",
  rose: "status.bg.rose",
  coral: "status.bg.coral",
  orange: "status.bg.orange",
  amber: "status.bg.amber",
  slate: "status.bg.slate",
  midnight: "status.bg.midnight",
  cream: "status.bg.cream",
};

// A bottom sheet on phones, a dialog on desktop. Every picker in the thread uses it.
export function PickerSheet({ open, onClose, title, children, footer, layer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; layer?: string }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} bodyClassName="flex flex-col" layer={layer}>
      <div className="flex-1 px-5 pb-5">{children}</div>
      {footer && <div className="border-t border-foreground/[0.08] px-5 py-3">{footer}</div>}
    </Sheet>
  );
}

interface GifPick {
  src: string;
  w: number;
  h: number;
}

// What the emoji picker remembers in this browser: the tab it was last on, the emoji used lately and the skin
// tone. Per-viewer conveniences only, so a browser that won't store them simply starts fresh.
const PICKER_TAB = "parley.picker.tab";
const RECENT_KEY = "parley.emoji.recent";
const TONE_KEY = "parley.emoji.tone";
type PickerTab = "emoji" | "gif" | "stickers";
function readStore(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function writeStore(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private windows and blocked storage: the picker just won't remember.
  }
}
// Kept in memory too, so reopening the panel in the same visit lands where it was even without storage.
const memory: { tab: PickerTab | null; category: EmojiCategory | "recent" | null } = { tab: null, category: null };
function rememberTab(tab: PickerTab) {
  memory.tab = tab;
  writeStore(PICKER_TAB, tab);
}
function rememberCategory(category: EmojiCategory | "recent") {
  memory.category = category;
}

// Where a section starts in a scrolling list, as the list's scrollTop that brings it to the top.
function offsetIn(list: HTMLElement, el: HTMLElement): number {
  return el.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
}

const CATEGORY_ICONS: Record<EmojiCategory | "recent", typeof Smile> = {
  recent: Clock3,
  smileys: Smile,
  gestures: Hand,
  hearts: Heart,
  nature: Leaf,
  food: Pizza,
  travel: Plane,
  activities: Trophy,
  objects: Lightbulb,
};
const CATEGORY_NAMES: Record<EmojiCategory | "recent", Key> = {
  recent: "thread.emoji.recent",
  smileys: "thread.emoji.smileys",
  gestures: "thread.emoji.gestures",
  hearts: "thread.emoji.hearts",
  nature: "thread.emoji.nature",
  food: "thread.emoji.food",
  travel: "thread.emoji.travel",
  activities: "thread.emoji.activities",
  objects: "thread.emoji.objects",
};

// Emoji, GIFs and stickers in one panel, as in WhatsApp. Emoji: a search, the ones used lately, a skin tone, and
// the categories in one scrolling list that the bar along the top follows and jumps through. Stickers: see
// sticker-panel.tsx. GIFs and stickers get their tabs only where they can be sent, and GIFs only when this server
// can search GIPHY. The panel keeps its tab between openings. Picking an emoji doesn't take the focus from the
// message box, so several can go in one after another.
export function EmojiPanel({
  onPick,
  onGif,
  onSticker,
  onCreateSticker,
}: {
  onPick: (emoji: string) => void;
  onGif?: (gif: GifPick) => void;
  onSticker?: (pick: StickerPick) => void;
  onCreateSticker?: () => void;
}) {
  const { t } = useI18n();
  const tabs: PickerTab[] = ["emoji", ...(onGif ? (["gif"] as const) : []), ...(onSticker ? (["stickers"] as const) : [])];
  const [tab, setTabState] = useState<PickerTab>(() => {
    const saved = (memory.tab ?? readStore(PICKER_TAB)) as PickerTab | null;
    return saved && tabs.includes(saved) ? saved : "emoji";
  });
  // The tabs opened so far. Each stays mounted once opened, and is only hidden while another shows, so switching is at once:
  // the emoji grid is not laid out again, and a sticker pack or a GIF search keeps what it had.
  const [opened, setOpened] = useState<ReadonlySet<PickerTab>>(() => new Set([tab]));
  const setTab = (next: PickerTab) => {
    rememberTab(next);
    setTabState(next);
    setOpened((o) => (o.has(next) ? o : new Set(o).add(next)));
  };
  return (
    // Nearly solid, so a bright photo behind it doesn't tint the emoji.
    // The blur is off: the surface is nearly solid already, and a blurred panel is what made it slow to open.
    <div className="glass-strong flex flex-col overflow-hidden rounded-[22px] bg-[color-mix(in_oklab,var(--card)_96%,transparent)]! [backdrop-filter:none]! [-webkit-backdrop-filter:none]! shadow-[0_18px_44px_-22px_rgb(0_0_0/0.5)]" data-emoji-panel>
      {tabs.length > 1 && (
        <div role="tablist" aria-label={t("thread.composer.emoji")} className="flex gap-1 border-b border-foreground/[0.07] p-1.5">
          {tabs.map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onMouseDown={keep}
              onClick={() => setTab(k)}
              className={cn("relative h-8 flex-1 rounded-full text-[13px] font-medium transition-colors", tab === k ? "text-(--metal-text)" : "text-muted-foreground hover:text-foreground")}
            >
              {tab === k && <motion.span layoutId="picker-tab" className="metal absolute inset-0 rounded-full" transition={quick} />}
              <span className="relative">{k === "emoji" ? t("thread.emoji.tab") : k === "gif" ? t("thread.emoji.gifs") : t("thread.emoji.stickers")}</span>
            </button>
          ))}
        </div>
      )}
      {/* A little taller where stickers can be picked, so a pack shows more than two rows. */}
      <div className={onSticker ? "h-[320px] md:h-[340px]" : "h-[296px] md:h-[312px]"}>
        {opened.has("emoji") && <div hidden={tab !== "emoji"} className="h-full"><EmojiGrid onPick={onPick} /></div>}
        {onGif && opened.has("gif") && (
          <div hidden={tab !== "gif"} className="h-full">
            <GifPanel onPick={onGif} />
          </div>
        )}
        {onSticker && opened.has("stickers") && (
          <div hidden={tab !== "stickers"} className="h-full">
            <StickerPanel onPick={onSticker} onCreate={() => onCreateSticker?.()} />
          </div>
        )}
      </div>
    </div>
  );
}

const keep = (e: { preventDefault: () => void }) => e.preventDefault();

function EmojiGrid({ onPick }: { onPick: (emoji: string) => void }) {
  const { t, dir } = useI18n();
  const [q, setQ] = useState("");
  // The latest onPick, read at the moment of a pick, so the grid doesn't need to be drawn again when it changes.
  const onPickRef = useRef(onPick);
  useLayoutEffect(() => {
    onPickRef.current = onPick;
  });
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      const list = JSON.parse(readStore(RECENT_KEY) ?? "[]");
      return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string").slice(0, 24) : [];
    } catch {
      return [];
    }
  });
  const [tone, setToneState] = useState(() => Math.min(5, Math.max(0, Number(readStore(TONE_KEY)) || 0)));
  const [toneOpen, setToneOpen] = useState(false);
  const sections = useMemo<(EmojiCategory | "recent")[]>(() => [...(recent.length ? (["recent"] as const) : []), ...EMOJI_CATEGORIES], [recent.length]);
  const [active, setActive] = useState<EmojiCategory | "recent">(() => (memory.category && sections.includes(memory.category) ? memory.category : sections[0]));
  const listRef = useRef<HTMLDivElement>(null);
  const results = useMemo(() => (q.trim() ? searchEmoji(q) : null), [q]);

  // Back where it was last time: the section the bar shows as current.
  useLayoutEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-section="${memory.category ?? ""}"]`);
    if (list && el) list.scrollTop = offsetIn(list, el);
  }, []);

  const pick = useCallback((e: string) => {
    onPickRef.current(e);
    setRecent((r) => {
      const next = [e, ...r.filter((x) => x !== e)].slice(0, 24);
      writeStore(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  const setTone = (n: number) => {
    setToneState(n);
    writeStore(TONE_KEY, String(n));
    setToneOpen(false);
  };
  const jump = (c: EmojiCategory | "recent") => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-section="${c}"]`);
    if (!list || !el) return;
    rememberCategory(c);
    setActive(c);
    // Jump at once: a smooth scroll through a long grid of emoji reads as lag, and the highlight still glides over.
    list.scrollTo({ top: offsetIn(list, el), behavior: "auto" });
  };
  // Scroll events arrive far faster than the highlight needs them, so the check runs at most once a frame.
  const scrollFrame = useRef(0);
  const onScroll = () => {
    if (scrollFrame.current) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = 0;
      const list = listRef.current;
      if (!list) return;
      let current = sections[0];
      for (const el of list.querySelectorAll<HTMLElement>("[data-section]")) {
        if (offsetIn(list, el) <= list.scrollTop + 12) current = el.dataset.section as EmojiCategory | "recent";
      }
      if (current !== active) {
        rememberCategory(current);
        setActive(current);
      }
    });
  };
  const tonedHand = withTone({ char: "👋", words: "", tone: true }, tone);
  // The emoji themselves. Drawn once per change of search, skin tone or recent list, not per tab highlight: switching
  // the category re-renders only the bar above, never every emoji.
  const grid = useMemo(() => {
    const cell = (e: string, key: string) => (
      <button
        key={key}
        type="button"
        onMouseDown={keep}
        onClick={() => pick(e)}
        className="grid aspect-square place-items-center rounded-xl text-[24px] leading-none transition-transform duration-100 hover:bg-foreground/[0.07] active:scale-[0.82]"
        aria-label={t("thread.emoji.insert", { emoji: e })}
      >
        {e}
      </button>
    );
    if (results) {
      return results.length ? (
        <div className="grid grid-cols-8 gap-0.5 pt-2 md:grid-cols-9">{results.map((e) => cell(withTone(e, tone), e.char))}</div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
          <p className="text-[14px] font-medium">{t("thread.emoji.noResults", { query: q.trim() })}</p>
          <p className="text-[12.5px] text-muted-foreground">{t("thread.emoji.searchNote")}</p>
        </div>
      );
    }
    return sections.map((c) => (
      // Only the sections on screen are laid out and painted (content-visibility), so opening the panel is quick.
      <section key={c} data-section={c} aria-label={t(CATEGORY_NAMES[c])} className="[content-visibility:auto] [contain-intrinsic-size:auto_240px]">
        <h4 className="sticky top-0 z-[1] bg-[color-mix(in_oklab,var(--glass-strong)_96%,transparent)] px-1.5 pt-2 pb-1 text-[11.5px] font-semibold tracking-wide text-muted-foreground uppercase backdrop-blur-sm">
          {t(CATEGORY_NAMES[c])}
        </h4>
        <div className="grid grid-cols-8 gap-0.5 md:grid-cols-9">
          {c === "recent" ? recent.map((e, i) => cell(e, `r-${i}-${e}`)) : EMOJI[c].map((e) => cell(withTone(e, tone), e.char))}
        </div>
      </section>
    ));
  }, [results, sections, recent, tone, pick, q, t]);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1.5 px-2 pt-2">
        <label className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full bg-foreground/[0.06] px-3 transition-colors focus-within:bg-foreground/[0.09]">
          <Search size={15} className="shrink-0 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && q) {
                e.stopPropagation();
                e.nativeEvent.stopImmediatePropagation();
                setQ("");
              }
            }}
            placeholder={t("thread.emoji.search")}
            aria-label={t("thread.emoji.search")}
            className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
          />
          {q && (
            <button type="button" aria-label={t("chats.search.clear")} onClick={() => setQ("")} className="hit-area relative grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.08]">
              <X size={14} />
            </button>
          )}
        </label>
        <button
          type="button"
          onMouseDown={keep}
          onClick={() => setToneOpen((v) => !v)}
          aria-label={t("thread.emoji.skinTone")}
          aria-expanded={toneOpen}
          title={t("thread.emoji.skinTone")}
          className={cn("hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-[19px] transition-colors", toneOpen ? "bg-foreground/[0.1]" : "hover:bg-foreground/[0.06]")}
        >
          {tonedHand}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {toneOpen && (
          <motion.div key="tones" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
            <div role="radiogroup" aria-label={t("thread.emoji.skinTone")} className="flex justify-between gap-1 px-3 pt-2">
              {SKIN_TONES.map((_, n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={tone === n}
                  aria-label={t(`thread.emoji.tone${n as 0 | 1 | 2 | 3 | 4 | 5}`)}
                  onMouseDown={keep}
                  onClick={() => setTone(n)}
                  className={cn("hit-area relative grid size-10 place-items-center rounded-full text-[22px] transition-[background-color,transform] active:scale-90", tone === n ? "bg-foreground/[0.1] ring-1 ring-foreground/20" : "hover:bg-foreground/[0.06]")}
                >
                  {withTone({ char: "👋", words: "", tone: true }, n)}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {!results && (
        <div className="relative flex items-center justify-between gap-0.5 border-b border-foreground/[0.07] px-1.5 pt-1.5 pb-1" role="toolbar" aria-label={t("thread.composer.emoji")}>
          {sections.map((c) => {
            const Icon = CATEGORY_ICONS[c];
            const on = active === c;
            return (
              <button
                key={c}
                type="button"
                onMouseDown={keep}
                onClick={() => jump(c)}
                aria-label={t(CATEGORY_NAMES[c])}
                aria-pressed={on}
                title={t(CATEGORY_NAMES[c])}
                className={cn("relative grid h-8 min-w-0 flex-1 place-items-center rounded-full transition-colors", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {on && <motion.span layoutId="emoji-category" className="absolute inset-0 rounded-full bg-foreground/[0.08]" transition={quick} />}
                <Icon size={17} strokeWidth={1.9} className="relative" />
              </button>
            );
          })}
        </div>
      )}
      <div ref={listRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5 pb-2" dir={dir}>
        {grid}
      </div>
    </div>
  );
}

// The GIF results already fetched, by search, for this page: opening the tab again shows the last ones at once.
const gifsFetched = new Map<string, { configured: boolean; gifs: GifResult[] }>();

// Search GIPHY. The tab is there only when the server has a GIPHY_API_KEY (components/parley/features.tsx).
function GifPanel({ onPick }: { onPick: (gif: GifPick) => void }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ key: string; configured: boolean; gifs: GifResult[] } | null>(() => {
    const last = gifsFetched.get("");
    return last ? { key: "", ...last } : null;
  });
  const [sending, setSending] = useState<string | null>(null);
  const query = q.trim();

  useEffect(() => {
    let alive = true;
    const timer = window.setTimeout(() => {
      void searchGifs(query).then((r) => {
        if (gifsFetched.size > 30) gifsFetched.clear();
        gifsFetched.set(query, r);
        if (alive) setFound({ key: query, ...r });
      });
    }, query ? 300 : 0);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  const current = found && found.key === query ? found : null;
  const pick = async (gif: GifResult) => {
    setSending(gif.id);
    const res = await saveGif(gif.url);
    setSending(null);
    if (!res.ok) return toast(errorText(res));
    onPick({ src: res.src, w: gif.w, h: gif.h });
  };

  return (
    <div className="flex h-full flex-col gap-2 p-2">
      <label className="flex h-9 items-center gap-2 rounded-full bg-foreground/[0.06] px-3 transition-colors focus-within:bg-foreground/[0.09]">
        <Search size={15} className="shrink-0 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("thread.gif.search")} aria-label={t("thread.gif.search")} className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground" />
      </label>
      {/* While the results come, the area is simply empty: no placeholder pulses on open. */}
      {!current ? (
        <div className="flex-1" aria-busy="true">
          <span className="sr-only">{t("common.loading")}</span>
        </div>
      ) : current.gifs.length === 0 ? (
        <p className="grid flex-1 place-items-center px-2 text-center text-[13.5px] text-muted-foreground">{t("thread.gif.none")}</p>
      ) : (
        <div className="grid flex-1 auto-rows-[92px] grid-cols-3 gap-1.5 overflow-y-auto overscroll-contain md:grid-cols-4">
          {current.gifs.map((g) => (
            <button key={g.id} type="button" disabled={!!sending} onClick={() => void pick(g)} className="relative overflow-hidden rounded-[12px] bg-foreground/[0.05] transition-transform active:scale-95 disabled:opacity-60" aria-label={t("thread.gif.send")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.preview} alt="" loading="lazy" className="size-full object-cover" />
              {sending === g.id && <span className="absolute inset-0 grid place-items-center bg-black/35 text-white"><Spinner size={20} /></span>}
            </button>
          ))}
        </div>
      )}
      <p className="px-1 text-[11px] text-muted-foreground">{t("thread.gif.powered")}</p>
    </div>
  );
}

// Search the whole directory by name, username or phone. Results come from the server and are shown only for the current query.
export function useDirectory(query: string) {
  const trimmed = query.trim();
  const active = trimmed.length >= 2 || trimmed.replace(/\D/g, "").length >= 4;
  const [found, setFound] = useState<{ key: string; results: User[] }>({ key: "", results: [] });
  useEffect(() => {
    if (!active) return;
    let alive = true;
    const timer = window.setTimeout(() => {
      // A search that can't reach the server finds nobody, rather than leaving the list waiting.
      void findPeople(trimmed).then(
        (list) => {
          if (alive) setFound({ key: trimmed, results: list });
        },
        () => {
          if (alive) setFound({ key: trimmed, results: [] });
        },
      );
    }, 220);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [active, trimmed]);
  const current = active && found.key === trimmed;
  return { results: current ? found.results : [], searching: active && !current };
}

// Pick one person: from contacts first, then anyone on Parley who matches the search.
export function ContactSheet({
  open,
  onClose,
  onPick,
  title,
  exclude = [],
  emptyText,
}: {
  open: boolean;
  onClose: () => void;
  // The person comes too, for one found on Parley who isn't among the people this account knows yet.
  onPick: (userId: Id, person: User) => void;
  title?: string;
  exclude?: Id[];
  emptyText?: string;
}) {
  const { state } = useApp();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const { results, searching } = useDirectory(q);
  const needle = q.trim().toLowerCase();
  const contacts = Object.values(state.users).filter((u) => !u.isMe && !exclude.includes(u.id) && (!needle || u.name.toLowerCase().includes(needle) || u.handle.includes(needle)));
  const contactIds = new Set(Object.keys(state.users));
  const others = results.filter((u) => !u.isMe && !exclude.includes(u.id) && !contactIds.has(u.id));
  const nothing = contacts.length === 0 && others.length === 0;
  return (
    <PickerSheet open={open} onClose={onClose} title={title ?? t("thread.contactSheet.title")}>
      <SearchField value={q} onChange={setQ} placeholder={t("thread.contactSheet.search")} />
      {contacts.length > 0 && <h4 className="mt-4 mb-1 px-1 text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">{t("thread.contactSheet.contacts")}</h4>}
      <ul role="list" className="flex flex-col">
        {contacts.map((u) => (
          <PersonButton key={u.id} u={u} onClick={() => onPick(u.id, u)} />
        ))}
      </ul>
      {others.length > 0 && <h4 className="mt-4 mb-1 px-1 text-[12px] font-semibold tracking-wide text-muted-foreground uppercase">{t("chats.new.onParley")}</h4>}
      <ul role="list" className="flex flex-col">
        {others.map((u) => (
          <PersonButton key={u.id} u={u} onClick={() => onPick(u.id, u)} />
        ))}
      </ul>
      {searching && <p className="px-1 pt-3 text-[13px] text-muted-foreground">{t("common.searching")}</p>}
      {!searching && nothing && <p className="px-1 pt-6 text-center text-[14px] text-muted-foreground">{needle ? (emptyText ?? t("thread.contactSheet.noMatch")) : t("thread.contactSheet.empty")}</p>}
    </PickerSheet>
  );
}

function PersonButton({ u, onClick }: { u: User; onClick: () => void }) {
  return (
    <li>
      <button onClick={onClick} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.07]">
        <Avatar name={u.name} hue={u.hue} photo={u.photo} size={42} />
        <span className="min-w-0">
          <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{u.about || <bdi dir="ltr">@{u.handle}</bdi>}</span>
        </span>
      </button>
    </li>
  );
}

export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="glass flex h-11 items-center gap-2.5 rounded-full px-4">
      <Search size={17} className="text-muted-foreground" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" aria-label={placeholder} />
    </label>
  );
}

export function PollSheet({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (meta: Meta) => void }) {
  const { t } = useI18n();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [multi, setMulti] = useState(false);
  const valid = question.trim() && options.filter((o) => o.trim()).length >= 2;
  const reset = () => {
    setQuestion("");
    setOptions(["", ""]);
    setMulti(false);
  };
  return (
    <PickerSheet
      open={open}
      onClose={() => {
        onClose();
        reset();
      }}
      title={t("thread.poll.new")}
      footer={
        <Button className="w-full" disabled={!valid} onClick={() => {
          onCreate({ question: question.trim(), multi, options: options.filter((o) => o.trim()).map((text) => ({ text: text.trim(), votes: [] })) });
          onClose();
          reset();
        }}>
          <Send size={16} className="rtl:-scale-x-100" /> {t("thread.poll.send")}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={t("thread.poll.question")} aria-label={t("thread.poll.question")} maxLength={120} className="glass h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground" />
        {options.map((o, i) => (
          <div key={i} className="glass flex h-12 items-center gap-2 rounded-2xl ps-4 pe-2">
            <input
              value={o}
              onChange={(e) => setOptions((arr) => arr.map((x, j) => (j === i ? e.target.value : x)))}
              placeholder={t("thread.poll.option", { n: i + 1 })}
              aria-label={t("thread.poll.option", { n: i + 1 })}
              className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
            />
            {options.length > 2 && (
              <button aria-label={t("thread.poll.removeOption")} onClick={() => setOptions((arr) => arr.filter((_, j) => j !== i))} className="hit-area relative grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.07]">
                <Minus size={15} />
              </button>
            )}
          </div>
        ))}
        {options.length < 4 && (
          <button onClick={() => setOptions((arr) => [...arr, ""])} className="flex h-11 items-center justify-center gap-2 rounded-2xl text-[14px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground">
            <Plus size={16} /> {t("thread.poll.addOption")}
          </button>
        )}
        <div className="glass flex items-center justify-between rounded-2xl px-4 py-3">
          <span className="text-[15px]">{t("thread.poll.multiple")}</span>
          <Switch checked={multi} onChange={setMulti} label={t("thread.poll.multiple")} />
        </div>
      </div>
    </PickerSheet>
  );
}

// A group event: what it is, the day and time it starts (the same date and time card as Schedule message, in the
// device's own formats), and where (optional). The time is this device's, which is the time the people in the group see.
const HOUR = 3_600_000;
// The server takes an event up to two years ahead (checkEvent in lib/server/engine.ts); the calendar stops a day short.
const EVENT_AHEAD = 2 * 365 * 24 * HOUR - 24 * HOUR;

export function EventSheet({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (meta: Meta) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.event.new")}>
      <EventForm
        onSend={(meta) => {
          onCreate(meta);
          onClose();
        }}
      />
    </Sheet>
  );
}

// Mounted as the sheet opens, so each new event starts from now: the next whole hour at least half an hour away.
function EventForm({ onSend }: { onSend: (meta: Meta) => void }) {
  const { t } = useI18n();
  const [opened] = useState(() => Date.now());
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const [at, setAt] = useState(() => Math.ceil((opened + HOUR / 2) / HOUR) * HOUR);
  // The reminder for everyone who answers Going, in minutes before it starts, or null for none. An hour before by default.
  const [remind, setRemind] = useState<number | null>(60);
  const past = at < opened;
  const valid = title.trim().length > 0 && !past;
  const send = () => {
    if (!valid) return;
    onSend({ title: title.trim(), startsAt: at, ...(place.trim() ? { place: place.trim() } : {}), ...(remind !== null ? { remind } : {}) });
  };
  const choices: { value: number | null; label: string }[] = [{ value: null, label: t("thread.event.remind.none") }, ...EVENT_REMINDERS.map((m) => ({ value: m, label: beforeLabel(m, t) }))];
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-3 px-5 pb-4 md:px-6">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t("thread.event.title")}
          aria-label={t("thread.event.title")}
          maxLength={120}
          className="glass h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground"
        />
        <DateTimeCard value={at} min={opened} max={opened + EVENT_AHEAD} onChange={setAt} />
        <label className="glass flex h-12 items-center gap-3 rounded-2xl ps-4 pe-4">
          <MapPin size={18} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
          <input
            value={place}
            onChange={(e) => setPlace(e.target.value)}
            placeholder={t("thread.event.place")}
            aria-label={t("thread.event.place")}
            maxLength={120}
            className="min-w-0 flex-1 bg-transparent text-[15.5px] outline-none placeholder:text-muted-foreground"
          />
        </label>
        {/* A reminder for everyone going: a row of choices, the picked one in metal. */}
        <div className="glass rounded-[22px] px-4 pt-3 pb-3.5">
          <p id="event-remind" className="flex items-center gap-2 text-[15px]">
            <AlarmClock size={17} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
            {t("thread.event.remind.form")}
          </p>
          <div role="radiogroup" aria-labelledby="event-remind" className="no-scrollbar -mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4">
            {choices.map((c) => {
              const on = remind === c.value;
              return (
                <button
                  key={String(c.value)}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setRemind(c.value)}
                  className={cn("h-9 shrink-0 rounded-full px-3.5 text-[13.5px] font-medium transition-[background-color,color] duration-150", on ? "metal" : "bg-foreground/[0.06] text-foreground/80 hover:bg-foreground/[0.09]")}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[12.5px] leading-snug text-muted-foreground">{t("thread.event.remind.formHint")}</p>
        </div>
      </div>
      <div className="sticky bottom-0 mt-auto flex flex-col gap-2 border-t border-foreground/[0.06] bg-[color-mix(in_oklab,var(--card)_86%,transparent)] px-5 pt-3 pb-4 backdrop-blur-xl md:px-6">
        {past && (
          <p role="alert" className="text-center text-[12.5px] leading-snug text-(--danger)">
            {t("thread.event.past")}
          </p>
        )}
        <Button className="w-full" disabled={!valid} onClick={send}>
          <Send size={16} className="rtl:-scale-x-100" /> {t("thread.event.send")}
        </Button>
      </div>
    </div>
  );
}

// The chats something can be sent on to: open ones you can write in, leaving out archived and (until opened) locked chats,
// message requests and groups still on their safety card (lib/requests.ts), newest first.
function sendableChats(state: State, lockedOpen: boolean, except: Id[]): Chat[] {
  const me = state.me.id;
  return state.chats
    .filter((c) => {
      if (c.exited || c.archived || except.includes(c.id) || c.screen || (c.locked && !lockedOpen)) return false;
      if (c.kind === "announcement") return c.admins.includes(me);
      if (c.kind === "group") return mayInGroup(c, me, "send");
      const other = c.memberIds.find((id) => id !== me);
      return !other || !state.blocked.includes(other);
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.lastAt - a.lastAt);
}

export function ForwardSheet({ open, onClose, chatIds, onPick, title }: { open: boolean; onClose: () => void; chatIds: Id[]; onPick: (chatId: Id) => void; title?: string }) {
  const { state, lockedOpen } = useApp();
  const { t } = useI18n();
  const list = sendableChats(state, lockedOpen, chatIds);
  return (
    <PickerSheet open={open} onClose={onClose} title={title ?? t("thread.forward.title")}>
      <ul role="list" className="flex flex-col">
        {list.map((c) => (
          <li key={c.id}>
            <button onClick={() => onPick(c.id)} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.07]">
              <Avatar name={c.name} hue={c.hue} photo={c.photo} size={42} />
              <span className="min-w-0 truncate text-[15.5px] font-medium">{c.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </PickerSheet>
  );
}

// Forwarding messages: tick the chats to send them to, then Send. A forward goes to at most five chats; messages forwarded
// before go to one group at a time, and a message forwarded many times to one chat at a time (lib/forwarding.ts). Where only
// one chat may be picked, picking another moves the tick. The note at the top says why when the limit is lower.
export function ForwardMessagesSheet({ open, onClose, messages, except, onSend }: { open: boolean; onClose: () => void; messages: Message[]; except: Id[]; onSend: (chatIds: Id[]) => void }) {
  const { state, lockedOpen, toast } = useApp();
  const { t, format, locale } = useI18n();
  const [picked, setPicked] = useState<Id[]>([]);
  const [q, setQ] = useState("");
  const limit = forwardLimit(messages);
  const chats = sendableChats(state, lockedOpen, except);
  const needle = q.trim().toLowerCase();
  const shown = needle ? chats.filter((c) => c.name.toLowerCase().includes(needle)) : chats;
  const pickedChats = picked.map((id) => chats.find((c) => c.id === id)).filter((c): c is Chat => !!c);
  const close = () => {
    onClose();
    setPicked([]);
    setQ("");
  };
  const toggle = (c: Chat) => {
    if (picked.includes(c.id)) return setPicked((p) => p.filter((id) => id !== c.id));
    // One chat at a time: the tick moves.
    if (limit.chats === 1) return setPicked([c.id]);
    if (canAdd(pickedChats, c, limit)) return setPicked((p) => [...p, c.id]);
    if (pickedChats.length >= limit.chats) toast(t("thread.forward.limitChats", { count: limit.chats }));
    else toast(t("thread.forward.limitGroups"));
  };
  const send = () => {
    if (!pickedChats.length) return;
    onSend(pickedChats.map((c) => c.id));
    setPicked([]);
    setQ("");
  };
  const full = (c: Chat) => limit.chats > 1 && !picked.includes(c.id) && !canAdd(pickedChats, c, limit);
  const names = nameList(pickedChats.map((c) => c.name), locale);

  return (
    <PickerSheet
      open={open}
      onClose={close}
      title={t("thread.forward.title")}
      footer={
        <div className="flex items-center gap-3">
          <p className="min-w-0 flex-1 truncate text-[14px]" aria-live="polite" dir="auto">
            {pickedChats.length ? (
              <span className="font-medium">{names}</span>
            ) : (
              <span className="text-muted-foreground">{limit.chats === 1 ? t("thread.forward.pickOne") : t("thread.forward.pickUpTo", { count: limit.chats })}</span>
            )}
          </p>
          <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">{t("thread.forward.count", { n: format.number(pickedChats.length), max: format.number(limit.chats) })}</span>
          <button
            type="button"
            onClick={send}
            disabled={!pickedChats.length}
            aria-label={t("thread.forward.send")}
            className="metal-sheen hit-area relative grid size-11 shrink-0 place-items-center rounded-full transition-[transform,filter,opacity] duration-base active:scale-[0.94] disabled:opacity-40"
          >
            <Send size={18} className="rtl:-scale-x-100" />
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {/* The note, the search and the chosen chats stay in view while the list scrolls under them. */}
        <div className="sticky top-0 z-10 flex flex-col gap-3 bg-[color-mix(in_oklab,var(--card)_88%,transparent)] px-5 pb-1 backdrop-blur-xl">
        {limit.reason && (
          <p data-forward-limit={limit.reason} className="flex items-start gap-2.5 rounded-2xl bg-foreground/[0.04] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
            {limit.reason === "many" ? <ForwardedManyIcon size={15} className="mt-0.5 shrink-0 rtl:-scale-x-100" /> : <Forward size={15} aria-hidden className="mt-0.5 shrink-0 rtl:-scale-x-100" />}
            {limit.reason === "many" ? t("thread.forward.manyNote") : t("thread.forward.forwardedNote")}
          </p>
        )}
        <SearchField value={q} onChange={setQ} placeholder={t("thread.forward.search")} />
        <AnimatePresence initial={false}>
          {pickedChats.length > 0 && limit.chats > 1 && (
            <motion.ul
              key="chips"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={spring}
              aria-label={t("thread.forward.picked")}
              className="no-scrollbar -mx-1 flex shrink-0 gap-3 overflow-x-auto px-1"
            >
              {pickedChats.map((c) => (
                <motion.li key={c.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="w-[58px] shrink-0">
                  <button type="button" onClick={() => toggle(c)} aria-label={t("thread.forward.unpick", { name: c.name })} className="group flex w-full flex-col items-center gap-1">
                    <span className="relative">
                      <Avatar name={c.name} hue={c.hue} photo={c.photo} size={46} />
                      <span className="absolute -end-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full bg-foreground text-background ring-2 ring-background transition-transform group-active:scale-90">
                        <X size={11} strokeWidth={3} />
                      </span>
                    </span>
                    <span className="w-full truncate text-center text-[11.5px] font-medium">{c.name.split(" ")[0]}</span>
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
        </div>
        <ul role="list" aria-label={t("thread.forward.chats")} className="-mx-2 flex flex-col">
          {shown.map((c) => {
            const on = picked.includes(c.id);
            const off = full(c);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  role={limit.chats === 1 ? "radio" : "checkbox"}
                  aria-checked={on}
                  aria-disabled={off || undefined}
                  onClick={() => toggle(c)}
                  className={cn("focus-inset flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-[background-color,opacity] duration-150 hover:bg-foreground/[0.05] active:bg-foreground/[0.07]", off && "opacity-45")}
                >
                  <Avatar name={c.name} hue={c.hue} photo={c.photo} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-medium" dir="auto">{c.name}</span>
                    {c.kind !== "direct" && <span className="block truncate text-[12.5px] text-muted-foreground">{t("chats.palette.group")}</span>}
                  </span>
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200", on ? "metal border-transparent" : "border-foreground/25")}>
                    <Tick on={on} size={13} strokeWidth={3} />
                  </span>
                </button>
              </li>
            );
          })}
          {shown.length === 0 && <li className="px-2 py-6 text-center text-[14px] text-muted-foreground">{needle ? t("thread.forward.noMatch", { query: q.trim() }) : t("thread.forward.noChats")}</li>}
        </ul>
      </div>
    </PickerSheet>
  );
}

// The line of colours in the Chat tab, after the default: the rainbow at its end opens a square for any other colour.
// Twenty-two colours, each a different tone (not a basic hue): the line is three rows of eight, the default first and the
// rainbow last, which opens the colour square for any other colour.
const SET_COLOURS: readonly string[] = [
  "#1d2a44", "#3d5a80", "#0f4c5c", "#1b7078", "#5f8f7a", "#6b8f71", "#4a5d3a", "#6b6a2e",
  "#8f9e5d", "#c9a77c", "#b08a6a", "#b5573a", "#5c1a2a", "#8a2f5b", "#6b2d5c", "#d6a0a0",
  "#8e7cc3", "#3b3f8f", "#3d2a1e", "#4a4f57", "#262626", "#4b2360",
];
const RAINBOW = "conic-gradient(from 90deg, #ff5f6d, #ffb347, #f7f35b, #5be39a, #4fc3f7, #8f7cff, #f06ac8, #ff5f6d)";
// The selection ring: one element, shared by layout id, so it glides from the colour picked before to this one.
const COLOUR_RING = "pointer-events-none absolute -inset-[4px] rounded-[calc(var(--bubble-radius)+4px)] border-[1.5px] border-foreground";
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// One colour, drawn as a single bubble in it: ringed and ticked when it is the one picked.
function BubbleColourTile({ id, hex, on, name, onPick }: { id: string; hex: string; on: boolean; name: string; onPick: () => void }) {
  const reduce = useReduceMotion();
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={on}
      data-bubble-colour={id}
      onClick={onPick}
      className="group flex min-w-0 justify-center rounded-2xl focus-visible:outline-none"
    >
      <span
        style={bubbleColourStyle(`${DEFAULT_BUBBLE}@${hex}`)}
        className="relative grid h-10 w-full place-items-center rounded-(--bubble-radius) bg-(--bubble-out) text-(--bubble-out-text) transition-transform duration-base group-active:scale-[0.94]"
      >
        {on && (
          <>
            <motion.span layoutId="colour-ring" transition={spring} aria-hidden className={COLOUR_RING} />
            <motion.span initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={spring} aria-hidden className="relative grid place-items-center">
              <Check size={14} strokeWidth={2.8} />
            </motion.span>
          </>
        )}
      </span>
    </button>
  );
}

// The colour square is this big, in CSS pixels, and keeps this far from the screen's edges and from its tile.
const SQUARE_W = 248;
const SQUARE_H = 304;
const EDGE = 8;

// Where the square opens from its tile. It grows from the tile's right corner: upward on a phone, where the sheet sits at
// the bottom of the screen, and downward on a computer. Either way it takes the side that has room when the first is short.
function squareSpot(r: DOMRect): { left: number; top: number; origin: string } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const roomAbove = r.top - EDGE;
  const roomBelow = vh - r.bottom - EDGE;
  const up = vw < 640 ? roomAbove >= SQUARE_H || roomAbove >= roomBelow : roomBelow < SQUARE_H && roomAbove > roomBelow;
  const top = up ? r.top - EDGE - SQUARE_H : r.bottom + EDGE;
  return {
    left: Math.min(Math.max(r.right - SQUARE_W, EDGE), vw - SQUARE_W - EDGE),
    top: Math.min(Math.max(top, EDGE), vh - SQUARE_H - EDGE),
    origin: up ? "100% 100%" : "100% 0%",
  };
}

// The rainbow tile. A press opens the colour square out of it, and the square stays until it is pressed again, pressed
// outside, or Escape is pressed. The colour is saved when the press on the square ends, not on every move.
function CustomColourTile({ hex, on, name, onPick }: { hex: string; on: boolean; name: string; onPick: (hex: string) => void }) {
  const reduce = useReduceMotion();
  const tile = useRef<HTMLButtonElement>(null);
  const square = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<ReturnType<typeof squareSpot> | null>(null);
  const close = useCallback(() => setSpot(null), []);
  useLayer(spot !== null, close);

  useEffect(() => {
    if (!spot) return;
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (tile.current?.contains(target) || square.current?.contains(target)) return;
      close();
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [spot, close]);

  const toggle = () => {
    if (spot) return close();
    const r = tile.current?.getBoundingClientRect();
    if (r) setSpot(squareSpot(r));
  };

  return (
    <>
      <button
        ref={tile}
        type="button"
        aria-label={name}
        aria-haspopup="dialog"
        aria-expanded={spot !== null}
        data-bubble-colour="custom"
        onClick={toggle}
        className="group flex min-w-0 justify-center rounded-2xl focus-visible:outline-none"
      >
        <span style={{ background: RAINBOW }} className="relative grid h-10 w-full place-items-center rounded-(--bubble-radius) transition-transform duration-base group-active:scale-[0.94]">
          {on && (
            <>
              <motion.span layoutId="colour-ring" transition={spring} aria-hidden className={COLOUR_RING} />
              <motion.span initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={spring} aria-hidden className="relative grid place-items-center text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.45)]">
                <Check size={14} strokeWidth={2.8} />
              </motion.span>
            </>
          )}
        </span>
      </button>
      <AnimatePresence>{spot && <ColourSquarePopover key="square" ref={square} spot={spot} name={name} hex={hex} reduce={reduce} onPick={onPick} />}</AnimatePresence>
    </>
  );
}

// The square as a layer over the page. It grows out of its tile when it opens and shrinks back into it when it closes.
function ColourSquarePopover({
  ref,
  spot,
  name,
  hex,
  reduce,
  onPick,
}: {
  ref: Ref<HTMLDivElement>;
  spot: ReturnType<typeof squareSpot>;
  name: string;
  hex: string;
  reduce: boolean;
  onPick: (hex: string) => void;
}) {
  return createPortal(
    <motion.div
      ref={ref}
      role="dialog"
      aria-label={name}
      initial={reduce ? false : { opacity: 0, scale: 0.35 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.35, transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] } }}
      transition={spring}
      style={{ position: "fixed", left: spot.left, top: spot.top, width: SQUARE_W, height: SQUARE_H, transformOrigin: spot.origin, zIndex: 60 }}
      className="rounded-[22px] bg-background p-3 shadow-[0_10px_24px_-10px_rgb(31_29_26/0.35)] ring-1 ring-foreground/10"
    >
      <ColourSquare hex={hex} onCommit={onPick} />
    </motion.div>,
    document.body,
  );
}

// The square and the hue strip under it. A drag in the square sets saturation and brightness; the strip sets hue. The
// colour is saved when the press ends, so a drag does not save a colour on every move.
function ColourSquare({ hex, onCommit }: { hex: string; onCommit: (hex: string) => void }) {
  const { t } = useI18n();
  const pad = useRef<HTMLDivElement>(null);
  const [hsv, setHsv] = useState(() => hexToHsv(hex));
  const current = hsvToHex(hsv.h, hsv.s, hsv.v);

  const reach = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = pad.current?.getBoundingClientRect();
    if (!r) return;
    const s = clamp01((e.clientX - r.left) / r.width);
    const v = clamp01(1 - (e.clientY - r.top) / r.height);
    setHsv((p) => ({ ...p, s, v }));
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div
        ref={pad}
        role="application"
        aria-label={t("thread.wallpaper.shade")}
        tabIndex={0}
        className="relative aspect-square w-full cursor-crosshair touch-none rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          reach(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) reach(e);
        }}
        onPointerUp={(e) => {
          e.currentTarget.releasePointerCapture(e.pointerId);
          onCommit(current);
        }}
        // A cancelled press (the system took the pointer) still keeps the colour it reached.
        onPointerCancel={() => onCommit(current)}
        // The arrow keys move through the square from the keyboard, a step at a time (a larger one with Shift).
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.02;
          const move: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
          const m = move[e.key];
          if (!m) return;
          e.preventDefault();
          setHsv((p) => ({ ...p, s: clamp01(p.s + m[0]), v: clamp01(p.v + m[1]) }));
        }}
        onKeyUp={(e) => {
          if (e.key.startsWith("Arrow")) onCommit(current);
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_2px_6px_rgb(0_0_0/0.35)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: current }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={359}
        step={1}
        value={Math.round(hsv.h)}
        aria-label={t("thread.wallpaper.hue")}
        onChange={(e) => setHsv((p) => ({ ...p, h: Number(e.target.value) }))}
        onPointerUp={() => onCommit(current)}
        onKeyUp={() => onCommit(current)}
        className="h-3.5 w-full cursor-pointer appearance-none rounded-full bg-[linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)] [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:-mt-[3px] [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-transparent [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_1px_4px_rgb(0_0_0/0.3)]"
      />
      <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <span aria-hidden className="size-4 rounded-full ring-1 ring-foreground/15" style={{ background: current }} />
        <span className="tabular-nums">{current}</span>
      </div>
    </div>
  );
}

export function WallpaperSheet({
  open,
  onClose,
  chat,
  current,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  chat?: Chat;
  current?: string;
  onPick?: (id: string) => void;
}) {
  const { state, act, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const reduce = useReduceMotion();
  const [tab, setTab] = useState<"background" | "chat">("background");
  const [busy, setBusy] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  // What the last pick did, in one reserved line under the tabs: it takes no room over the tiles, and it clears itself.
  const [note, setNote] = useState<{ id: number; text: string } | null>(null);
  const noteTimer = useRef(0);
  // Each line the picker says gets its own number, so a repeated line still animates in again.
  const noteSeq = useRef(0);
  const say = (text: string) => {
    window.clearTimeout(noteTimer.current);
    noteSeq.current += 1;
    setNote({ id: noteSeq.current, text });
    noteTimer.current = window.setTimeout(() => setNote(null), 1800);
  };

  // What is saved for this chat (or, in Settings, the default).
  const active = current ?? chat?.wallpaper ?? "default";
  const bubbleActive = chat ? (chat.bubble ?? "default") : state.settings.bubbleDefault;
  // The person's photos, in the order added. A photo a chat or the default uses is listed too, so none goes missing.
  const photos = photoWallpapers(state.settings.wallpaperPhotos, [state.settings.wallpaperDefault, ...state.chats.map((c) => c.wallpaper)]);

  // Picking a background changes only the background; the bubble is the person's own colour.
  const setWall = (id: string) => {
    if (onPick) onPick(id);
    else if (chat) act({ type: "chat", chatId: chat.id, patch: { wallpaper: id } });
    else act({ type: "settings", patch: { wallpaperDefault: id } });
  };
  // A picked look takes effect at once. The chat's picture fades into the new one where it is drawn (StageWallpaper,
  // thread.tsx), and the bubble colour blends (lib/bubbles.ts, app/globals.css), so no page-wide transition is needed.
  const pickWall = (id: string, message: string) => {
    setWall(id);
    if (message) say(message);
  };
  const pickBubble = (id: string) => {
    if (chat) act({ type: "chat", chatId: chat.id, patch: { bubble: id } });
    else act({ type: "settings", patch: { bubbleDefault: id } });
    say(t("thread.wallpaper.bubbleApplied", { name: id === "default" ? t("thread.wallpaper.default") : (bubbleColour(id) ?? bubbleName(id, t)) }));
  };

  // The photo is turned upright, scaled down and sent as a JPEG, as a profile photo is. It joins the list, then becomes the theme.
  const addPhoto = async (file: File | undefined) => {
    if (!file || busy) return;
    if (!file.type.startsWith("image/")) return toast(t("errors.media.choosePhoto"));
    if (file.size > WALLPAPER_SOURCE_BYTES) return toast(t("errors.media.photoTooLarge", { size: t("common.size.megabytes", { n: format.number(WALLPAPER_SOURCE_BYTES / 1024 / 1024) }) }));
    setBusy(true);
    try {
      const blob = await wallpaperJpeg(file);
      if (!blob) return toast(t("errors.media.photoUnreadableTry"));
      const media = uid();
      const res = await uploadBlob(media, blob);
      if (!res.ok) return toast(errorText(res));
      const id = photoWallpaperId(media);
      act({ type: "settings", patch: { wallpaperPhotos: [...photos.filter((p) => p !== id), id] } });
      pickWall(id, t("settings.wallpaper.photoSet"));
    } finally {
      setBusy(false);
    }
  };
  const picker = useFileInput("image/*", false, (files) => void addPhoto(files[0]));

  // Removing photos: they leave the list, and anything that drew one (Settings, or a chat) goes back to plain.
  const removePicked = () => {
    const gone = new Set(picked);
    if (gone.size === 0) return;
    const patch: SettingsPatch = { wallpaperPhotos: photos.filter((id) => !gone.has(id)) };
    if (gone.has(state.settings.wallpaperDefault)) patch.wallpaperDefault = "default";
    act({ type: "settings", patch });
    for (const c of state.chats) if (gone.has(c.wallpaper)) act({ type: "chat", chatId: c.id, patch: { wallpaper: "default" } });
    toast(t("thread.wallpaper.photosDeleted"));
    setPicked([]);
    setSelecting(false);
  };
  const stopSelecting = () => {
    setSelecting(false);
    setPicked([]);
  };
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  // In a chat, the first theme means "the one in Settings", and its picture shows that one. In Settings it is plain.
  const look = (id: string) => {
    const w = findWallpaper(id === "default" && chat ? state.settings.wallpaperDefault : id);
    return w && w.css !== "none" ? `${w.preview ?? w.css}, var(--background)` : "var(--background)";
  };
  const label = (id: string) => (id === "default" && chat ? t("thread.wallpaper.default") : wallpaperName(id, t));
  // The background tab is one continuous grid: your photos, then the tile that uploads one, then the plain background and
  // the generated pictures. The select and delete controls for the photos sit on the line above the grid.
  const gridItem = "min-w-0";
  const wallTile = (w: Wallpaper) => (
    <div key={w.id} className={gridItem}>
      <ThemeTile label={label(w.id)} on={active === w.id} background={look(w.id)} data={w.id} disabled={selecting} onClick={() => pickWall(w.id, t("thread.wallpaper.applied", { name: label(w.id) }))}>
      </ThemeTile>
    </div>
  );
  const photosHead = selecting ? (
    <>
      <span className="min-w-0 flex-1 text-[13px] text-muted-foreground" aria-live="polite">
        {t("thread.wallpaper.selected", { n: format.number(picked.length) })}
      </span>
      <Button variant="ghost" size="sm" onClick={stopSelecting}>
        {t("thread.wallpaper.cancel")}
      </Button>
      <Button variant="danger" size="sm" disabled={picked.length === 0 || busy} onClick={removePicked}>
        <Trash2 size={15} strokeWidth={1.9} /> {t("thread.wallpaper.deleteSelected", { n: format.number(picked.length) })}
      </Button>
    </>
  ) : (
    photos.length > 0 && (
      <Button variant="glass" size="sm" className="ms-auto" onClick={() => setSelecting(true)}>
        {t("thread.wallpaper.select")}
      </Button>
    )
  );
  const background = (
    <>
      {(selecting || photos.length > 0) && <div className="mb-2 flex min-h-8 items-center gap-2">{photosHead}</div>}
      <div role="group" aria-label={t("thread.wallpaper.tabBackground")} className="grid grid-cols-3 gap-x-3 gap-y-4 pt-1">
        <AnimatePresence initial={false}>
          {photos.map((id, i) => {
            const src = wallpaperPhoto(id) ?? "";
            return (
              <motion.div key={id} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring} className={gridItem}>
                <ThemeTile
                  label={t("settings.wallpaper.photo")}
                  ariaLabel={t("thread.wallpaper.photoN", { n: format.number(i + 1) })}
                  on={active === id}
                  data={id}
                  picked={selecting ? picked.includes(id) : undefined}
                  background={`url("${src}") center / cover no-repeat, var(--background)`}
                  onClick={() => (selecting ? toggle(id) : pickWall(id, t("settings.wallpaper.photoSet")))}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
        <motion.div layout className={gridItem}>
          <ThemeTile
            label={t("thread.wallpaper.uploadTile")}
            ariaLabel={t("settings.wallpaper.upload")}
            on={false}
            dashed
            data="photo"
            disabled={selecting || busy}
            onClick={() => !busy && picker.open()}
          >
            {busy ? (
              <span className="absolute inset-0 grid place-items-center bg-background/40 backdrop-blur-[2px]">
                <Spinner size={20} />
                <span className="sr-only">{t("settings.wallpaper.uploading")}</span>
              </span>
            ) : (
              <span className="absolute inset-0 grid place-items-center text-foreground/80">
                <span className="grid size-9 place-items-center rounded-full bg-foreground/[0.08] transition-colors duration-base group-hover:bg-foreground/[0.12]">
                  <ImagePlus size={18} strokeWidth={1.8} />
                </span>
              </span>
            )}
          </ThemeTile>
        </motion.div>
        {ARTWORK_WALLPAPERS.map(wallTile)}
      </div>
    </>
  );

  // The chat's bubble is one plain bubble in a colour the person picks, as WhatsApp's are. "Default" is the plain colour: in a
  // chat it is the one in Settings, and in Settings it is the app's own.
  const bubbleEffective = bubbleActive === "default" ? chatBubble(undefined, state.settings.bubbleDefault) : bubbleActive;
  const bubbleHex = bubbleColour(bubbleEffective);
  const defaultOn = (chat ? bubbleActive === "default" : bubbleActive === DEFAULT_BUBBLE) || bubbleHex === DEFAULT_BUBBLE_COLOUR;
  // One line: the default, a set of colours, then the rainbow, which opens a square for any colour at all.
  const bubbles = (
    <div role="group" aria-label={t("thread.wallpaper.bubbleColours")} className="grid grid-cols-8 gap-1.5 pt-1.5">
      <BubbleColourTile id="default" hex={DEFAULT_BUBBLE_COLOUR} on={defaultOn} name={t("thread.wallpaper.default")} onPick={() => pickBubble(chat ? "default" : DEFAULT_BUBBLE)} />
      {SET_COLOURS.map((hex) => (
        <BubbleColourTile key={hex} id={hex} hex={hex} on={bubbleHex === hex} name={hex} onPick={() => pickBubble(`${DEFAULT_BUBBLE}@${hex}`)} />
      ))}
      <CustomColourTile
        hex={bubbleHex ?? DEFAULT_BUBBLE_COLOUR}
        on={bubbleHex !== undefined && bubbleHex !== DEFAULT_BUBBLE_COLOUR && !SET_COLOURS.includes(bubbleHex)}
        name={t("thread.wallpaper.customColour")}
        onPick={(hex) => pickBubble(`${DEFAULT_BUBBLE}@${hex}`)}
      />
    </div>
  );

  return (
    <PickerSheet
      open={open}
      onClose={() => {
        stopSelecting();
        onClose();
      }}
      title={t("thread.wallpaper.title")}
    >
      {picker.input}
      <div className="mb-2">
        <Segmented
          id="theme-tab"
          label={t("thread.wallpaper.tabs")}
          value={tab}
          onChange={setTab}
          options={[
            { value: "background", label: t("thread.wallpaper.tabBackground") },
            { value: "chat", label: t("thread.wallpaper.tabChat") },
          ]}
        />
      </div>
      <div role="status" aria-live="polite" className="relative mb-1 h-5">
        <AnimatePresence initial={false}>
          {note && (
            <motion.p
              key={note.id}
              initial={reduce ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-0 flex items-center justify-center gap-1.5 text-center text-[12.5px] font-medium text-muted-foreground"
            >
              <Check size={13} strokeWidth={2.6} aria-hidden />
              {note.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.16 }}>
          {tab === "background" ? background : bubbles}
        </motion.div>
      </AnimatePresence>
      <p className="mt-4 text-center text-[12.5px] leading-relaxed text-muted-foreground">{chat ? t("thread.wallpaper.chatOnly") : t("thread.wallpaper.defaultHint")}</p>
    </PickerSheet>
  );
}

// A photo for a chat theme may start this big; it is saved at most this many pixels on its longer side.
const WALLPAPER_SOURCE_BYTES = 30 * 1024 * 1024;
const WALLPAPER_SIDE = 1920;

// The photo upright, scaled down to WALLPAPER_SIDE, as a JPEG. Null when the browser can't read it.
async function wallpaperJpeg(file: File): Promise<Blob | null> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, WALLPAPER_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bmp.close();
      return null;
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    return await canvasToJpeg(canvas, 0.86);
  } catch {
    return null;
  }
}

// One theme in the chat-theme sheet: its picture and its name. The picked one is ringed inside its own edge (so nothing
// is cut by the sheet) and carries a tick. While several are being chosen (`picked` is set), it carries a check circle instead.
// The mark on an animated theme's tile (WhatsApp's Live icon).
function ThemeTile({
  label,
  ariaLabel,
  on,
  dashed = false,
  background,
  data,
  bubble = false,
  disabled = false,
  picked,
  onClick,
  children,
}: {
  label: string;
  ariaLabel?: string;
  on: boolean;
  dashed?: boolean;
  background?: string;
  // The theme's id, on the button (data-theme-tile, or data-bubble-tile for a bubble style), for tests.
  data?: string;
  bubble?: boolean;
  disabled?: boolean;
  picked?: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  const selecting = picked !== undefined;
  return (
    <button
      type="button"
      aria-pressed={selecting ? picked : dashed ? undefined : on}
      aria-label={ariaLabel}
      disabled={disabled}
      data-theme-tile={bubble ? undefined : data}
      data-bubble-tile={bubble ? data : undefined}
      onClick={onClick}
      className={cn("group flex w-full min-w-0 flex-col items-center gap-2 rounded-[18px] disabled:cursor-default", disabled && "opacity-45")}
    >
      <span
        className={cn(
          "relative block w-full overflow-hidden rounded-[16px] border transition-transform duration-base group-active:scale-[0.94]",
          bubble ? "aspect-square" : "aspect-[3/4]",
          dashed ? "border-dashed border-foreground/25 bg-foreground/[0.025]" : "border-foreground/10",
        )}
        style={background ? { background } : undefined}
      >
        {children}
        {on && !selecting && (
          <>
            {/* The ring is shared by layout id, so it glides from the tile picked before to this one. */}
            <motion.span
              layoutId={bubble ? "bubble-ring" : "theme-ring"}
              transition={spring}
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[15px] shadow-[inset_0_0_0_2px_var(--foreground),inset_0_0_0_4px_var(--background)]"
            />
            <motion.span
              aria-hidden
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={spring}
              className="absolute end-2 top-2 grid size-5 place-items-center rounded-full bg-foreground text-background shadow-[0_1px_4px_rgb(0_0_0/0.25)]"
            >
              <Check size={12} strokeWidth={2.8} />
            </motion.span>
          </>
        )}
        {selecting && (
          <>
            {picked && <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[15px] shadow-[inset_0_0_0_2px_var(--foreground),inset_0_0_0_4px_var(--background)]" />}
            <span
              aria-hidden
              className={cn("absolute end-2 top-2 grid size-5 place-items-center rounded-full border-2 transition-colors duration-base", picked ? "metal border-transparent text-(--metal-text)" : "border-white bg-black/25")}
            >
              {picked && <Check size={12} strokeWidth={2.8} />}
            </span>
          </>
        )}
      </span>
      <span className={cn("line-clamp-2 w-full text-center text-[12.5px] leading-tight", on ? "font-medium text-foreground" : "text-muted-foreground")}>{label}</span>
    </button>
  );
}

export function DisappearingSheet({ open, onClose, chat }: { open: boolean; onClose: () => void; chat: Chat }) {
  const { act, toast } = useApp();
  const { t, locale } = useI18n();
  const options: { value: Chat["disappearing"]; label: string; hint: string }[] = [
    { value: "off", label: t("thread.disappearing.off"), hint: t("thread.disappearing.offHint") },
    { value: "24h", label: disappearingLength("24h", locale), hint: t("thread.disappearing.dayHint") },
    { value: "7d", label: disappearingLength("7d", locale), hint: t("thread.disappearing.weekHint") },
    { value: "90d", label: disappearingLength("90d", locale), hint: t("thread.disappearing.monthsHint") },
  ];
  return (
    <PickerSheet open={open} onClose={onClose} title={t("thread.disappearing.title")}>
      <div className="mb-3 flex items-center gap-3 rounded-2xl bg-foreground/[0.04] p-3.5 text-[13px] text-muted-foreground">
        <Timer size={18} className="shrink-0" /> {t("thread.disappearing.note")}
      </div>
      <ul role="list" className="glass overflow-hidden rounded-[22px] divide-y divide-foreground/[0.07]">
        {options.map((o) => (
          <li key={o.value}>
            <button
              onClick={() => {
                act({ type: "chat", chatId: chat.id, patch: { disappearing: o.value } });
                toast(o.value === "off" ? t("thread.disappearing.offToast") : t("thread.disappearing.onToast", { length: o.label }));
                onClose();
              }}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-start hover:bg-foreground/[0.04]"
            >
              <span className="flex-1">
                <span className="block text-[15px] font-medium">{o.label}</span>
                <span className="block text-[12.5px] text-muted-foreground">{o.hint}</span>
              </span>
              <Tick on={chat.disappearing === o.value} size={18} strokeWidth={2} />
            </button>
          </li>
        ))}
      </ul>
    </PickerSheet>
  );
}

// The colours for a text update, as a row of swatches on the update itself. The chosen one is ringed in the update's
// own ink: white, or near-black on the light colour. On a phone the row is wider than the screen: it scrolls, its edges
// fade where there is more to see, and the chosen swatch is brought to the middle.
export function StatusPicker({ value, onChange, light = false }: { value: string; onChange: (v: string) => void; light?: boolean }) {
  const { t, dir } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ before: false, after: false });
  const measure = (el: HTMLElement) => {
    // scrollLeft runs negative in a right-to-left row, so its size is what counts.
    const gone = Math.abs(el.scrollLeft);
    const next = { before: gone > 2, after: gone < el.scrollWidth - el.clientWidth - 2 };
    setMore((m) => (m.before === next.before && m.after === next.after ? m : next));
  };
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => measure(el));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [value]);
  const side = dir === "rtl" ? "left" : "right";
  const mask = `linear-gradient(to ${side}, ${more.before ? "transparent" : "#000"}, #000 28px, #000 calc(100% - 28px), ${more.after ? "transparent" : "#000"})`;
  return (
    <div
      ref={ref}
      role="group"
      aria-label={t("status.compose.backgrounds")}
      data-status-swatches
      onScroll={(e) => measure(e.currentTarget)}
      className="no-scrollbar flex gap-3 overflow-x-auto px-1.5 py-1.5"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      {STATUS_BACKGROUND_IDS.map((key) => {
        const on = value === key;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            aria-label={t("thread.background.label", { name: t(STATUS_BACKGROUND_NAMES[key]) })}
            data-status-bg={key}
            onClick={() => onChange(key)}
            className="hit-area relative size-8 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.32),0_4px_10px_-4px_rgb(0_0_0/0.45)] transition-transform duration-200 hover:scale-105 active:scale-90 [--focus-offset:4px] focus-light"
            style={{ background: STATUS_BACKGROUNDS[key] }}
          >
            {on && <motion.span layoutId="status-bg-ring" aria-hidden className={cn("absolute -inset-[5px] rounded-full border-2", light ? "border-[#1d1b18]" : "border-white")} transition={spring} />}
          </button>
        );
      })}
    </div>
  );
}

export function useFileInput(accept: string, multiple: boolean, onFiles: (files: FileList) => void) {
  const ref = useRef<HTMLInputElement>(null);
  const input = (
    <input
      ref={ref}
      type="file"
      accept={accept}
      multiple={multiple}
      className="hidden"
      onChange={(e) => {
        if (e.target.files?.length) onFiles(e.target.files);
        e.target.value = "";
      }}
    />
  );
  return { input, open: () => ref.current?.click() };
}

// ----- Location -----

// "15 minutes", "1 hour", "8 hours", for the lengths a live location can be shared for.
function liveLength(ms: number, locale: string): string {
  const minutes = Math.round(ms / 60_000);
  const [n, unit] = minutes % 60 === 0 ? [minutes / 60, "hour"] : [minutes, "minute"];
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).format(n);
}

type Fix = { status: "locating" } | { status: "ok"; lat: number; lng: number; accuracy: number } | { status: "denied" } | { status: "unavailable" };

// How close a position is, in plain words: to the nearest 5 m when close, 10 or 50 m further out, then kilometres.
function roughDistance(meters: number, locale: string): string {
  if (meters >= 1000) {
    return new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer", unitDisplay: "short", maximumFractionDigits: meters >= 10_000 ? 0 : 1 }).format(meters / 1000);
  }
  const step = meters < 50 ? 5 : meters < 200 ? 10 : 50;
  return new Intl.NumberFormat(locale, { style: "unit", unit: "meter", unitDisplay: "short" }).format(Math.max(step, Math.round(meters / step) * step));
}

// The place name is looked up once for each square of about a kilometre (the server rounds to that anyway).
const placeKey = (lat: number, lng: number) => `${lat.toFixed(2)},${lng.toFixed(2)}`;

// Share where you are: a pin of your current position, or your live location for 15 minutes, 1 hour or
// 8 hours. Only the real position is used. If the browser won't give it, the sheet says why.
export function LocationSheet({
  open,
  onClose,
  onSendPin,
  onShareLive,
}: {
  open: boolean;
  onClose: () => void;
  onSendPin: (pos: { lat: number; lng: number; place?: string }) => void;
  onShareLive: (pos: { lat: number; lng: number }, ms: number) => void;
}) {
  const { t } = useI18n();
  return (
    <PickerSheet open={open} onClose={onClose} title={t("thread.location.share")}>
      <LocationBody onSendPin={onSendPin} onShareLive={onShareLive} />
    </PickerSheet>
  );
}

// The position comes from watching it for a little while: a phone's first answer is often rough (a few hundred
// metres from Wi-Fi), and it sharpens as GPS settles. The best answer so far is shown; the watch stops once it is
// within 20 m or after 20 seconds. What's shared is one of: where you are now, a live share, a place found by search,
// or a spot the map is dragged to. The map and the names come from Google when there is a key; without one, the drawn
// map and the server's place name are used, and only the first two options show.
const LOCATION_MODES = ["current", "live", "search", "pin"] as const;
type LocationMode = (typeof LOCATION_MODES)[number];
const MODE_LABEL = {
  current: "thread.location.mode.current",
  live: "thread.location.mode.live",
  search: "thread.location.mode.search",
  pin: "thread.location.mode.pin",
} as const satisfies Record<LocationMode, Key>;
const SAME_SPOT = 1e-7;

function LocationBody({ onSendPin, onShareLive }: { onSendPin: (pos: { lat: number; lng: number; place?: string }) => void; onShareLive: (pos: { lat: number; lng: number }, ms: number) => void }) {
  const { t, locale, lang } = useI18n();
  const still = useReduceMotion();
  const [fix, setFix] = useState<Fix>({ status: "locating" });
  const [attempt, setAttempt] = useState(0);
  const [length, setLength] = useState<number>(LIVE_DURATIONS[0].ms);
  const [mode, setMode] = useState<LocationMode>("current");
  // The name found by the server for a square, by its key (no Maps key). A key that doesn't match the current spot's means it's being looked up.
  const [place, setPlace] = useState<{ key: string; label: string | null } | null>(null);
  // Where the pin is in pinned-spot mode: wherever the map was last left. Until the map is moved, it is where you are.
  const [pinSpot, setPinSpot] = useState<LatLng | null>(null);
  const [query, setQuery] = useState("");
  // Places found for the typed text: null before a search, [] when nothing matched.
  const [found, setFound] = useState<PlaceOption[] | null>(null);
  const [searchFailed, setSearchFailed] = useState(false);
  const [chosen, setChosen] = useState<{ id: string; name: string; at: LatLng } | null>(null);
  const [picking, setPicking] = useState<string | null>(null);
  const nearRef = useRef<LatLng | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      const timer = window.setTimeout(() => setFix({ status: "unavailable" }), 0);
      return () => window.clearTimeout(timer);
    }
    let alive = true;
    let watch: number | null = null;
    let best: number = Infinity;
    const stop = () => {
      if (watch !== null) navigator.geolocation.clearWatch(watch);
      watch = null;
    };
    const locate = () => {
      watch = navigator.geolocation.watchPosition(
        (p) => {
          if (!alive) return;
          const accuracy = p.coords.accuracy || 0;
          // A fresh answer replaces the shown one when it is at least as sharp, or much newer and still useful.
          if (accuracy <= best * 1.2) {
            best = Math.min(best, accuracy);
            setFix({ status: "ok", lat: p.coords.latitude, lng: p.coords.longitude, accuracy });
          }
          if (accuracy <= 20) stop();
        },
        (err) => {
          if (!alive) return;
          if (err.code === err.PERMISSION_DENIED) {
            stop();
            setFix({ status: "denied" });
          } else if (best === Infinity) {
            stop();
            setFix({ status: "unavailable" });
          }
        },
        { enableHighAccuracy: true, timeout: 15_000, maximumAge: 10_000 },
      );
    };
    const giveUp = window.setTimeout(stop, 20_000);
    // A browser that has already been told no says so at once, without asking again.
    if (navigator.permissions) {
      navigator.permissions.query({ name: "geolocation" as PermissionName }).then(
        (p) => alive && (p.state === "denied" ? setFix({ status: "denied" }) : locate()),
        () => alive && locate(),
      );
    } else {
      locate();
    }
    return () => {
      alive = false;
      window.clearTimeout(giveUp);
      stop();
    };
  }, [attempt]);

  const pos = fix.status === "ok" ? { lat: fix.lat, lng: fix.lng } : null;
  const key = pos ? placeKey(pos.lat, pos.lng) : null;
  useEffect(() => {
    nearRef.current = pos;
  });

  // Without a Maps key: the place's name, from the server (app/actions.ts placeAtSpot, which is rate limited). The spot is
  // rounded to 0.01 degrees here, before it leaves the browser, so the server never receives the exact position for a name.
  useEffect(() => {
    if (!key || !pos || mapsEnabled) return;
    let alive = true;
    placeAtSpot(roundCoord(pos.lat), roundCoord(pos.lng)).then(
      (res) => alive && setPlace({ key, label: res.ok ? (res.place?.label ?? null) : null }),
      () => alive && setPlace({ key, label: null }),
    );
    return () => {
      alive = false;
    };
    // Looked up again only when the spot moves to another square.
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  // With a Maps key: the names come from Google's geocoder, in the reader's language (google-map.tsx).
  const pinAt = pinSpot ?? pos;
  const hereGoogle = usePlaceName(pos);
  const pinGoogle = usePlaceName(mode === "pin" ? pinAt : null);
  const serverName = key && place?.key === key ? place.label : null;
  const here = mapsEnabled ? (hereGoogle ?? null) : serverName;
  const naming = !!pos && (mapsEnabled ? hereGoogle === undefined : place?.key !== key);
  const shown: LatLng | null = mode === "search" ? (chosen?.at ?? pos) : mode === "pin" ? pinAt : pos;
  const modes = mapsEnabled ? LOCATION_MODES : LOCATION_MODES.filter((m) => m === "current" || m === "live");

  // Places search as someone types: two letters or more, a short pause, then the newest answer only.
  useEffect(() => {
    if (!mapsEnabled) return;
    const q = query.trim();
    let alive = true;
    const timer = window.setTimeout(() => {
      if (q.length < 2) {
        setFound(null);
        setSearchFailed(false);
        return;
      }
      suggestPlaces(q, lang, nearRef.current).then(
        (list) => {
          if (!alive) return;
          setFound(list);
          setSearchFailed(false);
        },
        () => {
          if (!alive) return;
          setFound([]);
          setSearchFailed(true);
        },
      );
    }, q.length < 2 ? 0 : 250);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [query, lang]);

  const relocate = () => {
    setFix({ status: "locating" });
    setAttempt((a) => a + 1);
  };

  const pick = (option: PlaceOption) => {
    setPicking(option.id);
    placeCoords(option.id).then(
      (at) => {
        setPicking(null);
        setChosen(at ? { id: option.id, name: option.name, at } : null);
      },
      () => setPicking(null),
    );
  };

  const moveTo = (at: LatLng) => setPinSpot((prev) => (prev && Math.abs(prev.lat - at.lat) < SAME_SPOT && Math.abs(prev.lng - at.lng) < SAME_SPOT ? prev : at));

  if (fix.status === "denied" || fix.status === "unavailable") {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 px-2 pt-4 pb-2 text-center">
        <span className="glass grid size-14 place-items-center rounded-[20px] text-muted-foreground">
          <MapPinOff size={24} strokeWidth={1.6} />
        </span>
        <p className="text-[16px] font-semibold">{fix.status === "denied" ? t("thread.location.blockedTitle") : t("thread.location.unavailableTitle")}</p>
        <p className="max-w-[34ch] text-[14px] leading-relaxed text-muted-foreground">
          {fix.status === "denied" ? t("thread.location.blockedBody") : t("thread.location.unavailableBody")}
        </p>
        <Button variant="glass" onClick={relocate}>{t("common.tryAgain")}</Button>
      </div>
    );
  }

  const title = !shown
    ? t("thread.location.finding")
    : mode === "search"
      ? (chosen?.name ?? t("thread.location.searchTitle"))
      : mode === "pin"
        ? pinGoogle === undefined ? t("media.location.naming") : (pinGoogle ?? t("thread.location.pinned"))
        : naming ? t("media.location.naming") : (here ?? t("thread.location.current"));
  const sendHere = () => pos && onSendPin({ ...pos, ...(here ? { place: here } : {}) });
  const sendChosen = () => chosen && onSendPin({ lat: chosen.at.lat, lng: chosen.at.lng, place: chosen.name });
  const sendSpot = () => pinAt && onSendPin({ ...pinAt, ...(pinGoogle ? { place: pinGoogle } : {}) });

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[176px]">
        {mapsEnabled && shown ? (
          <GoogleMap key={mode === "pin" ? "pin" : "view"} center={shown} interactive movable={mode === "pin"} onMoved={moveTo} className="h-full w-full" />
        ) : (
          <MapArt id="share-location" seed={shown ? mapSeed(shown.lat, shown.lng) : undefined} className="h-full">
            {!shown && !still && (
              <motion.span
                aria-hidden
                className="absolute top-1/2 left-1/2 -mt-6 -ml-6 size-12 rounded-full bg-foreground/20"
                animate={{ scale: [0.6, 1.8], opacity: [0.6, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <PinMark waiting={!shown} />
          </MapArt>
        )}
        <button
          type="button"
          onClick={relocate}
          disabled={!pos}
          aria-label={t("media.location.relocate")}
          title={t("media.location.relocate")}
          className="glass-strong hit-area absolute end-2 top-2 grid size-9 place-items-center rounded-full text-foreground transition-[transform,opacity] active:scale-[0.92] disabled:opacity-0"
        >
          <LocateFixed size={18} strokeWidth={1.8} />
        </button>
        {mapsEnabled && shown && (
          <a
            href={mapsLink(shown)}
            target="_blank"
            rel="noreferrer"
            className="glass-strong absolute start-2 top-2 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-[transform] active:scale-[0.96]"
          >
            {t("thread.location.openGoogle")} <ExternalLink size={12} className="rtl:-scale-x-100" />
          </a>
        )}
        <span className="glass-strong absolute start-2 end-2 bottom-2 flex h-8 items-center justify-center gap-2 rounded-full px-3 text-[13px] font-medium" aria-live="polite">
          {(!shown || (mode === "pin" ? pinGoogle === undefined : mode !== "search" && naming)) && <Spinner size={13} className="shrink-0 opacity-70" />}
          <span dir="auto" className="min-w-0 truncate">{title}</span>
        </span>
      </div>

      {modes.length > 1 && (
        <div role="radiogroup" aria-label={t("thread.location.modes")} className="grid gap-1 rounded-full bg-foreground/[0.05] p-1" style={{ gridTemplateColumns: `repeat(${modes.length}, minmax(0, 1fr))` }}>
          {modes.map((m) => {
            const on = mode === m;
            return (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setMode(m)}
                className={cn("relative h-9 rounded-full text-[13.5px] font-medium transition-colors", on ? "text-(--metal-text)" : "text-muted-foreground hover:text-foreground")}
              >
                {on && <motion.span layoutId="location-mode" className="metal absolute inset-0 rounded-full" transition={quick} />}
                <span className="relative">{t(MODE_LABEL[m])}</span>
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={mode} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={quick}>
          {mode === "current" && (
            <button
              type="button"
              disabled={!pos}
              onClick={sendHere}
              className="glass flex w-full items-center gap-3.5 rounded-[20px] px-4 py-3 text-start transition-colors hover:bg-foreground/[0.05] disabled:opacity-50"
            >
              <span className="metal grid size-10 shrink-0 place-items-center rounded-full"><MapPin size={18} strokeWidth={1.8} /></span>
              <span className="min-w-0">
                <span className="block text-[15px] font-medium">{t("thread.location.sendCurrent")}</span>
                <span className="block text-[12.5px] text-muted-foreground">
                  {fix.status === "ok" ? t("media.location.accuracy", { distance: roughDistance(Math.max(1, fix.accuracy), locale) }) : t("thread.location.waiting")}
                </span>
              </span>
            </button>
          )}

          {mode === "live" && (
            <section className="glass rounded-[20px] p-4" aria-labelledby="live-heading">
              <div className="flex items-center gap-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--fresh) text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]"><Radio size={18} strokeWidth={1.8} /></span>
                <span className="min-w-0">
                  <span id="live-heading" className="block text-[15px] font-medium">{t("thread.location.shareLive")}</span>
                  <span className="block text-[12.5px] leading-snug text-muted-foreground">{t("thread.location.liveHint")}</span>
                </span>
              </div>
              <div role="radiogroup" aria-label={t("thread.location.liveFor")} className="mt-3.5 grid grid-cols-3 gap-2">
                {LIVE_DURATIONS.map((d) => (
                  <button
                    key={d.ms}
                    type="button"
                    role="radio"
                    aria-checked={length === d.ms}
                    onClick={() => setLength(d.ms)}
                    className={cn("h-10 rounded-full text-[13.5px] font-medium transition-colors", length === d.ms ? "metal" : "bg-foreground/[0.06] text-foreground hover:bg-foreground/[0.1]")}
                  >
                    {liveLength(d.ms, locale)}
                  </button>
                ))}
              </div>
              <Button className="mt-3 w-full" disabled={!pos} onClick={() => pos && onShareLive(pos, length)}>
                {t("thread.location.shareLive")}
              </Button>
            </section>
          )}

          {mode === "search" && (
            <div className="flex flex-col gap-2.5">
              <SearchField value={query} onChange={setQuery} placeholder={t("thread.location.searchPlaceholder")} />
              <div className="flex max-h-[204px] flex-col gap-1 overflow-y-auto overscroll-contain">
                {query.trim().length < 2 && <p className="px-1 py-2 text-[13px] text-muted-foreground">{t("thread.location.searchHint")}</p>}
                {query.trim().length >= 2 && searchFailed && <p className="px-1 py-2 text-[13px] text-muted-foreground" role="status">{t("thread.location.searchFailed")}</p>}
                {query.trim().length >= 2 && !searchFailed && found?.length === 0 && (
                  <p className="px-1 py-2 text-[13px] text-muted-foreground" role="status">{t("thread.location.searchEmpty", { query: query.trim() })}</p>
                )}
                {found?.map((option) => {
                  const on = chosen?.id === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => pick(option)}
                      className={cn("flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-start transition-colors", on ? "bg-foreground/[0.08]" : "hover:bg-foreground/[0.05]")}
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-foreground/[0.06]"><MapPin size={16} strokeWidth={1.8} /></span>
                      <span className="min-w-0 flex-1">
                        <span dir="auto" className="block truncate text-[14.5px] font-medium">{option.name}</span>
                        {option.detail && <span dir="auto" className="block truncate text-[12.5px] text-muted-foreground">{option.detail}</span>}
                      </span>
                      {picking === option.id ? <Spinner size={14} className="shrink-0 opacity-70" /> : on && <Check size={16} strokeWidth={2} className="shrink-0" />}
                    </button>
                  );
                })}
              </div>
              <Button className="w-full" disabled={!chosen} onClick={sendChosen}>{t("thread.location.sendPlace")}</Button>
            </div>
          )}

          {mode === "pin" && (
            <div className="flex flex-col gap-3">
              <p className="px-1 text-[13px] leading-snug text-muted-foreground">{t("thread.location.pinHint")}</p>
              <Button className="w-full" disabled={!pinAt} onClick={sendSpot}>{t("thread.location.sendSpot")}</Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
