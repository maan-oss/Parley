"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Suspense, lazy, startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Clock3, Delete, Hand, Heart, Leaf, Lightbulb, Pizza, Plane, Search, Smile, Trophy, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { EMOJI, EMOJI_CATEGORIES, SKIN_TONES, searchEmoji, withTone, type EmojiCategory } from "@/lib/emoji";
import { Unfold, useReduceMotion } from "./ui";
import { useSlidingPill } from "./sliding-pill";
import { useTuck } from "./panel-tuck";
import type { StickerPick } from "./sticker-panel";
import { useI18n } from "./i18n";
import { FADE_TOP, SectionHeading, useSectionHeading } from "./section-heading";
import { useFeatures } from "./features";
import type { Key } from "@/lib/i18n";
import type { GifSend } from "./gif-panel";
import { spaced } from "@/lib/account-space";

// How long a tap on the section bar holds its highlight while the list scrolls there (see jump).
function holdFor(hold: { current: number }, ms: number) {
  hold.current = performance.now() + ms;
}
function held(hold: { current: number }): boolean {
  return performance.now() < hold.current;
}

// The emoji, GIF and sticker panel (the composer, reactions, status). Kept apart from the other pickers, so a screen that
// only needs a sheet or a contact list doesn't load the emoji, the sticker packs and GIF search. The GIF tab's own code
// loads the first time it opens (gif-panel.tsx).
const GifPanel = lazy(() => import("./gif-panel").then((m) => ({ default: m.GifPanel })));
// The sticker tab's code loads as the panel opens (it is drawn 700 ms later), so the composer doesn't carry it.
const loadStickers = () => import("./sticker-panel");
const StickerPanel = lazy(() => loadStickers().then((m) => ({ default: m.StickerPanel })));

// The first time a device draws a few hundred emoji it looks each one up in its emoji font and draws it, which made the
// panel's first opening stutter (on Windows especially). Once the app has settled, the first sections are drawn once, out of
// sight, on a canvas at the grid's size, so the font is loaded and the glyphs are ready before the panel is ever opened.
let warmed = false;
function warmEmoji() {
  if (warmed || typeof window === "undefined") return;
  warmed = true;
  const run = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.font = '24px "Parley Emoji", "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Android Emoji", "Twemoji Mozilla", sans-serif';
      for (const c of EMOJI_CATEGORIES.slice(0, 3)) for (const e of EMOJI[c]) ctx.fillText(e.char, 0, 40);
    } catch {
      // Nothing to warm: the panel draws them as it opens, as before.
    }
  };
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
  window.setTimeout(() => (idle ? idle(run, { timeout: 3000 }) : run()), 2500);
}
warmEmoji();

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
// The emoji picked lately, newest first (at most 24).
function readRecent(): string[] {
  try {
    const list = JSON.parse(readStore(spaced(RECENT_KEY)) ?? "[]");
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string").slice(0, 24) : [];
  } catch {
    return [];
  }
}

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
// sticker-panel.tsx. GIFs and stickers get their tabs only where they can be sent. The GIF tab works on any server: its
// search needs GIPHY on the server, and the person's own GIFs need nothing (gif-panel.tsx). The panel keeps its tab
// between openings. Picking an emoji doesn't take the focus from the
// message box, so several can go in one after another.
export function EmojiPanel({
  onPick,
  onDelete,
  onGif,
  onMakeGif,
  onSticker,
  onCreateSticker,
  onSharePack,
  surface = true,
  fill = false,
  ahead = false,
  onBrowse,
}: {
  onPick: (emoji: string) => void;
  // Takes out what stands before the caret, where the panel writes into a box: the key at the panel's foot.
  onDelete?: () => void;
  onGif?: (gif: GifSend) => void;
  onMakeGif?: () => void;
  onSticker?: (pick: StickerPick) => void;
  onCreateSticker?: () => void;
  // Sends Your stickers to the chat as one pack (sticker-pack.tsx).
  onSharePack?: () => void;
  // Off where the panel sits on a card of its own (the composer's, which grows out of the emoji button).
  surface?: boolean;
  // Filling whatever holds it (on a touch screen the composer's keyboard-high dock), square-cornered, rather than at the
  // card's own height.
  fill?: boolean;
  // Built ahead, out of sight, before it has ever been opened (the composer does, so its first opening is only a move).
  // Until it is really opened it fetches nothing: the GIF list with its pictures and the sticker packs, fetched as the
  // first chat of a visit opened, were a dozen downloads and a build landing in the chat's first seconds.
  ahead?: boolean;
  // Scrolled on down through the emoji: where it can, what holds the panel gives it more room (the composer's dock grows).
  onBrowse?: () => void;
}) {
  const { t, dir } = useI18n();
  const { giphy } = useFeatures();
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
  // The GIF tab's code and its first list are fetched as the panel opens, so the first slide over to it finds them ready.
  const hasGifs = !!onGif;
  useEffect(() => {
    if (!hasGifs || ahead) return;
    const id = window.setTimeout(() => void import("./gif-panel").then((m) => m.prefetchGifs(!!giphy)).catch(() => {}), 250);
    return () => window.clearTimeout(id);
  }, [hasGifs, giphy, ahead]);
  // Stickers are built a moment after the panel opens, so the first slide over to them doesn't wait on building them.
  const hasStickers = !!onSticker;
  useEffect(() => {
    if (!hasStickers || ahead) return;
    void loadStickers().catch(() => {});
    const id = window.setTimeout(() => startTransition(() => setOpened((o) => (o.has("stickers") ? o : new Set(o).add("stickers")))), 700);
    return () => window.clearTimeout(id);
  }, [hasStickers, ahead]);
  const index = Math.max(0, tabs.indexOf(tab));
  // The highlights under the tabs and the categories slide on the compositor (sliding-pill.ts): the category one follows the
  // grid as it scrolls, where a measured, script-run glide would stutter.
  const still = useReduceMotion();
  const { row: tabRowRef, pill: tabPillRef } = useSlidingPill<HTMLDivElement, HTMLSpanElement>(tab, still);
  return (
    // Plain and solid (menu-surface), so nothing behind it shows through; no blur, which is what made it slow to open.
    <div
      className={cn(
        "relative flex flex-col overflow-hidden",
        tabs.length > 1 && "picker-tabs",
        fill ? "h-full" : "rounded-[22px]",
        surface && "menu-surface",
      )}
      data-emoji-panel
    >
      {/* A little taller where stickers can be picked, so a pack shows more than two rows. */}
      <div className={cn("overflow-hidden", fill ? "min-h-0 flex-1" : onSticker ? "h-[320px] md:h-[340px]" : "h-[296px] md:h-[312px]")}>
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
                    <EmojiGrid onPick={onPick} onBrowse={onBrowse} />
                  ) : k === "gif" && onGif ? (
                    <Suspense fallback={null}>
                      <GifPanel giphy={giphy} onPick={onGif} onMake={() => onMakeGif?.()} />
                    </Suspense>
                  ) : k === "stickers" && onSticker ? (
                    <Suspense fallback={null}>
                      <StickerPanel onPick={onSticker} onCreate={() => onCreateSticker?.()} onSharePack={onSharePack} onBrowse={onBrowse} />
                    </Suspense>
                  ) : null)}
              </div>
            );
          })}
        </motion.div>
      </div>
      {/* Emoji, GIFs and stickers on a glass pill floating over the foot of the panel, as Telegram has them. */}
      {tabs.length > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] flex justify-center pb-2.5">
          <div ref={tabRowRef} role="tablist" aria-label={t("thread.composer.emoji")} className="menu-glass pointer-events-auto relative flex rounded-full p-1">
            <span ref={tabPillRef} aria-hidden className="pointer-events-none absolute top-0 left-0 rounded-full bg-foreground/[0.1] opacity-0" />
            {tabs.map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                data-pill-on={tab === k ? "" : undefined}
                onMouseDown={keep}
                onClick={() => setTab(k)}
                className={cn("relative h-9 rounded-full px-4 text-[14px] font-semibold transition-colors", tab === k ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {k === "emoji" ? t("thread.emoji.tab") : k === "gif" ? t("thread.emoji.gifs") : t("thread.emoji.stickers")}
              </button>
            ))}
          </div>
        </div>
      )}
      {onDelete && <DeleteKey shown={tab === "emoji"} onDelete={onDelete} />}
    </div>
  );
}

// The delete key at the end of the panel's foot, level with the pill: a press takes one out, held it keeps on, faster after a
// moment, as a keyboard's does.
function DeleteKey({ shown, onDelete }: { shown: boolean; onDelete: () => void }) {
  const { t } = useI18n();
  const latest = useRef(onDelete);
  useLayoutEffect(() => {
    latest.current = onDelete;
  });
  const timer = useRef(0);
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => stop, []);
  const press = () => {
    stop();
    let n = 0;
    const again = () => {
      haptic("selection");
      latest.current();
      n += 1;
      timer.current = window.setTimeout(again, n === 1 ? 420 : n < 12 ? 95 : 55);
    };
    again();
  };
  return (
    <button
      type="button"
      aria-label={t("common.delete")}
      data-emoji-delete
      inert={!shown || undefined}
      onMouseDown={keep}
      onContextMenu={keep}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        press();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        latest.current();
      }}
      className={cn("menu-glass absolute end-3 bottom-2.5 z-[3] grid size-11 touch-none place-items-center rounded-full text-foreground transition-[scale,opacity] duration-150 select-none [-webkit-touch-callout:none] active:scale-[0.92]", !shown && "pointer-events-none scale-75 opacity-0")}
    >
      <Delete size={21} strokeWidth={2} aria-hidden className="-translate-x-px rtl:-scale-x-100" />
    </button>
  );
}

const keep = (e: { preventDefault: () => void }) => e.preventDefault();
// The tabs slide as pages do: quick, with no give.
const PAGE = { type: "spring", visualDuration: 0.36, bounce: 0 } as const;

function EmojiGrid({ onPick, onBrowse }: { onPick: (emoji: string) => void; onBrowse?: () => void }) {
  "use memo";
  const { t, dir } = useI18n();
  const [q, setQ] = useState("");
  // The latest onPick, read at the moment of a pick, so the grid doesn't need to be drawn again when it changes.
  const onPickRef = useRef(onPick);
  useLayoutEffect(() => {
    onPickRef.current = onPick;
  });
  const [recent, setRecent] = useState<string[]>(readRecent);
  const [tone, setToneState] = useState(() => Math.min(5, Math.max(0, Number(readStore(TONE_KEY)) || 0)));
  const [toneOpen, setToneOpen] = useState(false);
  // Scrolled down through the emoji by hand, what holds the panel gives it more room (panel-tuck.ts, onBrowse).
  const shelf = useTuck(onBrowse);
  const searchRef = useRef<HTMLInputElement>(null);
  const sections = useMemo<(EmojiCategory | "recent")[]>(() => [...(recent.length ? (["recent"] as const) : []), ...EMOJI_CATEGORIES], [recent.length]);
  const [active, setActive] = useState<EmojiCategory | "recent">(() => (memory.category && sections.includes(memory.category) ? memory.category : sections[0]));
  const { row: catRowRef, pill: catPillRef } = useSlidingPill<HTMLDivElement, HTMLSpanElement>(active, useReduceMotion());
  const listRef = useRef<HTMLDivElement>(null);
  const heading = useSectionHeading(listRef);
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
    // Put back where it was is not scrolled by anyone.
    if (list) shelf.restore(list, performance.now());
    // Only as the panel is built.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = useCallback((e: string) => {
    onPickRef.current(e);
    setRecent((r) => {
      const next = [e, ...r.filter((x) => x !== e)].slice(0, 24);
      writeStore(spaced(RECENT_KEY), JSON.stringify(next));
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
    // The highlight stays on the one picked until the jump's scroll has landed, even where the list can't bring a short
    // last section to the top (it would read the section above as current and slide back to it). A finger or wheel on
    // the list lets go of it.
    holdFor(holdUntil, 600);
    list.addEventListener("scrollend", () => window.setTimeout(() => (holdUntil.current = 0), 60), { once: true });
    // Jump at once: a smooth scroll through a long grid of emoji reads as lag, and the highlight still glides over.
    list.scrollTo({ top: offsetIn(list, el), behavior: "auto" });
  };
  const holdUntil = useRef(0);
  const letGo = () => (holdUntil.current = 0);
  // A finger or a wheel on the list: its scrolling for the next moment is theirs (a flick carries on after the finger lifts).
  const byHand = (e: { timeStamp: number }) => {
    letGo();
    shelf.byHand(e);
  };
  // Scroll events arrive far faster than the highlight needs them, so the check runs at most once a frame.
  const scrollFrame = useRef(0);
  const onScroll = (e: { timeStamp: number }) => {
    if (listRef.current) shelf.follow(listRef.current, e.timeStamp, !!results || toneOpen || !!q || document.activeElement === searchRef.current);
    if (scrollFrame.current) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = 0;
      const list = listRef.current;
      if (!list || held(holdUntil)) return;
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
        className="emoji-text grid aspect-square place-items-center rounded-xl text-[24px] leading-none transition-transform duration-100 hover:bg-foreground/[0.07] active:scale-[0.82]"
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
        </div>
      );
    }
    return sections.map((c, at) =>
      !filled && at >= firstCount ? (
        // About the height the section will have: its rows of emoji (eight a row on a phone, about 42 px each) and its title.
        <section key={c} data-section={c} aria-label={t(CATEGORY_NAMES[c])} style={{ height: Math.ceil((c === "recent" ? recent.length : EMOJI[c].length) / 8) * 42 + 30 }} />
      ) : (
        // Past the first few, a section off screen is not laid out or painted (content-visibility), so opening is quick. Never
        // the ones the panel opens on: inside a sheet still sliding in, Chrome took those as off screen and left them blank.
        <section key={c} data-section={c} aria-label={t(CATEGORY_NAMES[c])} className={at >= firstCount ? "[content-visibility:auto] [contain-intrinsic-size:auto_240px]" : undefined}>
          <h4 className="px-1.5 pt-2 pb-1 text-[11.5px] font-semibold text-muted-foreground">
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
      {!results && (
        <div ref={catRowRef} className="relative flex shrink-0 items-center justify-between gap-0.5 border-b border-foreground/[0.07] px-1.5 py-1.5" role="toolbar" aria-label={t("thread.composer.emoji")}>
          <span ref={catPillRef} aria-hidden className="pointer-events-none absolute top-0 left-0 rounded-full bg-foreground/[0.08] opacity-0" />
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
                data-pill-on={on ? "" : undefined}
                title={t(CATEGORY_NAMES[c])}
                className={cn("relative grid h-8 min-w-0 flex-1 place-items-center rounded-full transition-colors", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                <Icon size={17} strokeWidth={1.9} className="relative" />
              </button>
            );
          })}
        </div>
      )}
      <div className="relative flex min-h-0 flex-1 flex-col">
        <SectionHeading state={heading} className="px-3 pt-2 pb-1" />
        <div ref={listRef} onScroll={onScroll} onWheel={byHand} onTouchStart={byHand} onTouchMove={byHand} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-2" dir={dir} style={heading.on ? FADE_TOP : undefined}>
          {/* The search is the first thing in the list, and goes up with it. */}
      <div className="flex items-center gap-1.5 pt-2 pb-1">
        <label data-search-field className="search-field flex h-9 min-w-0 flex-1 items-center gap-2 rounded-full px-3">
          <Search size={15} className="shrink-0 text-muted-foreground" />
          <input
            ref={searchRef}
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
            <button type="button" aria-label={t("chats.search.clear")} onClick={() => setQ("")} className="hit-area relative -me-1.5 grid size-8 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground active:scale-90">
              <X size={19} strokeWidth={2} />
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
          className={cn("emoji-text hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-[19px] transition-colors", toneOpen ? "bg-foreground/[0.1]" : "hover:bg-foreground/[0.06]")}
        >
          {tonedHand}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {toneOpen && (
          <Unfold key="tones" className="overflow-hidden">
            <div role="radiogroup" aria-label={t("thread.emoji.skinTone")} className="flex justify-between gap-1 px-2 pt-1 pb-1">
              {SKIN_TONES.map((_, n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={tone === n}
                  aria-label={t(`thread.emoji.tone${n as 0 | 1 | 2 | 3 | 4 | 5}`)}
                  onMouseDown={keep}
                  onClick={() => setTone(n)}
                  className={cn("emoji-text hit-area relative grid size-10 place-items-center rounded-full text-[22px] transition-[background-color,transform] active:scale-[0.92]", tone === n ? "bg-foreground/[0.1] ring-1 ring-foreground/20" : "hover:bg-foreground/[0.06]")}
                >
                  {withTone({ char: "👋", words: "", tone: true }, n)}
                </button>
              ))}
            </div>
          </Unfold>
        )}
      </AnimatePresence>
          {grid}
        </div>
      </div>
    </div>
  );
}
