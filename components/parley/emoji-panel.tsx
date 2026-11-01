"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Clock3, Hand, Heart, Leaf, Lightbulb, Pizza, Plane, Search, Smile, Trophy, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { EMOJI, EMOJI_CATEGORIES, SKIN_TONES, searchEmoji, withTone, type EmojiCategory } from "@/lib/emoji";
import { saveGif, searchGifs, type GifResult } from "@/app/actions";
import { useApp } from "./provider";
import { Spinner, spring } from "./ui";
import { StickerPanel, type StickerPick } from "./sticker-panel";
import { useI18n } from "./i18n";
import type { Key } from "@/lib/i18n";

// The tab and mode highlights glide in a fraction of a second, so switching never feels slow.
const quick = { type: "tween", duration: 0.12, ease: [0.22, 1, 0.36, 1] } as const;

// The emoji, GIF and sticker panel (the composer, reactions, status). Kept apart from the other pickers, so a screen that
// only needs a sheet or a contact list doesn't load the emoji, the sticker packs and GIF search.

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
  surface = true,
}: {
  onPick: (emoji: string) => void;
  onGif?: (gif: GifPick) => void;
  onSticker?: (pick: StickerPick) => void;
  onCreateSticker?: () => void;
  // Off where the panel sits on a card of its own (the composer's, which grows out of the emoji button).
  surface?: boolean;
}) {
  const { t, dir } = useI18n();
  const tabs: PickerTab[] = ["emoji", ...(onGif ? (["gif"] as const) : []), ...(onSticker ? (["stickers"] as const) : [])];
  const [tab, setTabState] = useState<PickerTab>(() => {
    const saved = (memory.tab ?? readStore(PICKER_TAB)) as PickerTab | null;
    return saved && tabs.includes(saved) ? saved : "emoji";
  });
  // The tabs opened so far. Each stays mounted once opened, and is only hidden while another shows, so switching is at once:
  // the emoji grid is not laid out again, and a sticker pack or a GIF search keeps what it had.
  const [opened, setOpened] = useState<ReadonlySet<PickerTab>>(() => new Set([tab]));
  // The tabs sit side by side and slide like pages, the old one out as the new one comes in. Only the one shown (and,
  // while sliding, the one leaving) is visible; the rest are out of sight and out of the tab order.
  const [showing, setShowing] = useState<ReadonlySet<PickerTab>>(() => new Set([tab]));
  const setTab = (next: PickerTab) => {
    if (next === tab) return;
    rememberTab(next);
    setTabState(next);
    setShowing(new Set([tab, next]));
    setOpened((o) => (o.has(next) ? o : new Set(o).add(next)));
  };
  // Stickers are built a moment after the panel opens, so the first slide over to them doesn't wait on building them.
  const hasStickers = !!onSticker;
  useEffect(() => {
    if (!hasStickers) return;
    const id = window.setTimeout(() => startTransition(() => setOpened((o) => (o.has("stickers") ? o : new Set(o).add("stickers")))), 700);
    return () => window.clearTimeout(id);
  }, [hasStickers]);
  const index = Math.max(0, tabs.indexOf(tab));
  return (
    // Nearly solid, so a bright photo behind it doesn't tint the emoji.
    // The blur is off: the surface is nearly solid already, and a blurred panel is what made it slow to open.
    <div
      className={cn(
        "flex flex-col overflow-hidden rounded-[22px]",
        surface && "glass-strong bg-[color-mix(in_oklab,var(--card)_96%,transparent)]! [backdrop-filter:none]! [-webkit-backdrop-filter:none]! shadow-[0_18px_44px_-22px_rgb(0_0_0/0.5)]",
      )}
      data-emoji-panel
    >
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
      <div className={cn("overflow-hidden", onSticker ? "h-[320px] md:h-[340px]" : "h-[296px] md:h-[312px]")}>
        <motion.div
          className="flex h-full"
          initial={false}
          animate={{ x: `${index * (dir === "rtl" ? 100 : -100)}%` }}
          transition={PAGE}
          onAnimationComplete={() => setShowing(new Set([tab]))}
        >
          {tabs.map((k) => {
            const on = showing.has(k);
            return (
              <div key={k} data-picker-page={k} aria-hidden={k !== tab || undefined} inert={k !== tab || undefined} className={cn("h-full w-full shrink-0", !on && "invisible")}>
                {opened.has(k) &&
                  (k === "emoji" ? (
                    <EmojiGrid onPick={onPick} />
                  ) : k === "gif" && onGif ? (
                    <GifPanel onPick={onGif} />
                  ) : k === "stickers" && onSticker ? (
                    <StickerPanel onPick={onSticker} onCreate={() => onCreateSticker?.()} />
                  ) : null)}
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

const keep = (e: { preventDefault: () => void }) => e.preventDefault();
// The tabs slide as pages do: quick, with no give.
const PAGE = { type: "spring", visualDuration: 0.36, bounce: 0 } as const;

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
  // The panel opens with the sections it shows first: up to the one it was last on, and the one after. The rest are drawn
  // once the panel is open, in a transition that yields to taps and scrolling, so opening the panel doesn't wait for every emoji.
  // Until then each is a placeholder of about its height, so the list scrolls the same and the bar can jump to it.
  const [filled, setFilled] = useState(false);
  const firstCount = useMemo(() => {
    const at = memory.category ? sections.indexOf(memory.category) : -1;
    return Math.max(2, at + 2);
  }, [sections]);
  // After the panel has finished opening, so drawing them doesn't hold up its frames.
  useEffect(() => {
    const id = window.setTimeout(() => startTransition(() => setFilled(true)), 420);
    return () => window.clearTimeout(id);
  }, []);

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
    // A jump before the rest is drawn draws it first, so the section lands where it will stay.
    if (!filled) flushSync(() => setFilled(true));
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
    return sections.map((c, at) =>
      !filled && at >= firstCount ? (
        // About the height the section will have: its rows of emoji (eight a row on a phone, about 42 px each) and its title.
        <section key={c} data-section={c} aria-label={t(CATEGORY_NAMES[c])} style={{ height: Math.ceil((c === "recent" ? recent.length : EMOJI[c].length) / 8) * 42 + 30 }} />
      ) : (
        // Only the sections on screen are laid out and painted (content-visibility), so opening the panel is quick.
        <section key={c} data-section={c} aria-label={t(CATEGORY_NAMES[c])} className="[content-visibility:auto] [contain-intrinsic-size:auto_240px]">
          <h4 className="sticky top-0 z-[1] bg-[color-mix(in_oklab,var(--glass-strong)_96%,transparent)] px-1.5 pt-2 pb-1 text-[11.5px] font-semibold text-muted-foreground backdrop-blur-sm">
            {t(CATEGORY_NAMES[c])}
          </h4>
          <div className="grid grid-cols-8 gap-0.5 md:grid-cols-9">
            {c === "recent" ? recent.map((e, i) => cell(e, `r-${i}-${e}`)) : EMOJI[c].map((e) => cell(withTone(e, tone), e.char))}
          </div>
        </section>
      ),
    );
  }, [results, sections, recent, tone, pick, q, t, filled, firstCount]);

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
            <button key={g.id} type="button" data-flight-tile disabled={!!sending} onClick={() => void pick(g)} className="relative overflow-hidden rounded-[12px] bg-foreground/[0.05] transition-transform active:scale-95 disabled:opacity-60" aria-label={t("thread.gif.send")}>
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
