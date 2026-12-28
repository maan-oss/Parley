"use client";

// The GIF tab of the emoji panel, loaded the first time the tab opens (emoji-panel.tsx), so the composer's own code
// doesn't carry it. With GIF search on this server (lib/server/giphy.ts) it has a search, then three lists to switch
// between: Your GIFs, Trending and GIPHY's Categories. Without it, Your GIFs alone, which works with nothing but this
// device: Recent, Favourites and Made by you (lib/gif-store.ts), with the tile that makes a GIF from a video.
//
// Every GIF on screen comes from Parley (/api/gifs/...), never from GIPHY, and plays only while it's on screen; under
// reduced motion or power saving each shows its first frame. A long press (or right click) on a GIF offers Add to
// favourites, and Delete for one made here. Search results lay out as two columns (three on a computer) at their own
// shapes, and the next page comes as the list nears its end.

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Clapperboard, Flame, Heart, HeartOff, LayoutGrid, RotateCw, Search, Trash2, X, type LucideIcon } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import { tinyThumb } from "@/lib/media/image";
import type { GifCategory, GifItem, GifPage, GifQuery } from "@/lib/gifs";
import { gifsSnapshot, isGifFavourite, removeOwnGif, serverGifs, setGifFavourite, subscribeGifs, type GifShelf, type KeptGif } from "@/lib/gif-store";
import { useI18n } from "./i18n";
import { FADE_TOP, SectionHeading, useSectionHeading } from "./section-heading";
import { useApp, useCalmMotion } from "./provider";
import { spring, useIsDesktop, useReduceMotion, revealWhenLoaded } from "./ui";

// What the composer is given when a GIF is picked (composer.tsx, sendGif).
export interface GifSend {
  // Where it shows at once, while it goes: the GIF's file through Parley, or a kept GIF's own copy.
  src: string;
  type: string;
  w: number;
  h: number;
  thumb?: string;
  // The file itself, for the sealed upload.
  load: (signal: AbortSignal) => Promise<Blob>;
  // The id it is kept under in Your GIFs (Recent).
  keepAs: string;
}

type View = "yours" | "trending" | "categories";

const LONG_PRESS_MS = 450;
const MAX_PAGES = 6;

// The panel's place between openings, and what it has fetched this visit, so coming back shows the last list at once.
const memory: { view: View | null; q: string } = { view: null, q: "" };
function rememberView(view: View) {
  memory.view = view;
  memory.q = "";
}
function rememberWords(q: string) {
  memory.q = q;
}
const fetched = new Map<string, { pages: GifPage[] } | { categories: GifCategory[] }>();

type Answer = GifPage | { categories: GifCategory[] } | "error";

async function askGifs(query: GifQuery): Promise<Answer> {
  try {
    const res = await fetch("/api/gifs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(query), credentials: "same-origin", cache: "no-store" });
    if (!res.ok) return "error";
    return (await res.json()) as GifPage | { categories: GifCategory[] };
  } catch {
    return "error";
  }
}

// Fetched ahead, as the emoji panel opens (emoji-panel.tsx): the list the GIF tab will open on, and the first tiles' pictures,
// so the first visit to the tab finds them there rather than an empty area filling in.
let prefetching = false;
export function prefetchGifs(giphy: boolean) {
  if (!giphy || prefetching) return;
  const view = memory.q ? null : (memory.view ?? "trending");
  if (view !== "trending" && view !== "categories") return;
  if (fetched.has(view)) return;
  prefetching = true;
  void askGifs(view === "categories" ? { list: "categories" } : { list: "trending" })
    .then((answer) => {
      if (answer === "error" || fetched.has(view)) return;
      const value = "categories" in answer ? answer : { pages: [answer] };
      fetched.set(view, value);
      const first = "categories" in answer ? answer.categories.flatMap((c) => (c.gif ? [c.gif] : [])) : answer.gifs;
      for (const g of first.slice(0, 12)) {
        const img = new Image();
        img.decoding = "async";
        img.src = g.preview;
      }
    })
    .finally(() => {
      prefetching = false;
    });
}

function useShelf(): GifShelf {
  return useSyncExternalStore(subscribeGifs, gifsSnapshot, serverGifs);
}

// The GIF's file, read through Parley's proxy.
async function fileOf(item: GifItem, signal?: AbortSignal): Promise<Blob> {
  const res = await fetch(item.send.src, { credentials: "same-origin", signal });
  if (!res.ok) throw new Error(`GIF ${res.status}`);
  const blob = await res.blob();
  return blob.type ? blob : new Blob([blob], { type: item.send.type });
}

// A tiny picture of a tile that has loaded, sent sealed with the GIF so it shows blurred before it downloads.
function thumbOfTile(tile: HTMLElement | null): string | undefined {
  const img = tile?.querySelector("img");
  if (!img || !img.complete || !img.naturalWidth) return undefined;
  return tinyThumb(img, img.naturalWidth, img.naturalHeight);
}

function sendOfItem(item: GifItem, thumb: string | undefined): GifSend {
  return { src: item.send.src, type: item.send.type, w: item.w, h: item.h, thumb, load: (signal) => fileOf(item, signal), keepAs: `g-${item.id}` };
}

function sendOfKept(g: KeptGif): GifSend {
  return { src: g.url, type: g.blob.type, w: g.w, h: g.h, thumb: g.thumb, load: async () => g.blob, keepAs: g.id };
}

// Plays while on screen. One observer for every tile on the page.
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
    { rootMargin: "40px" },
  );
  watched.set(el, onChange);
  observer.observe(el);
  return () => {
    watched.delete(el);
    observer?.unobserve(el);
  };
}
function useOnScreen<T extends Element>(): [(el: T | null) => void, boolean] {
  const [el, setEl] = useState<T | null>(null);
  const [on, setOn] = useState(false);
  useEffect(() => (el ? watch(el, setOn) : undefined), [el]);
  return [setEl, on];
}

interface MenuFor {
  key: string;
  x: number;
  y: number;
  below: boolean;
  scrollTop: number;
  favourite: boolean;
  own: boolean;
  // Keeps it among the favourites, or takes it out.
  toggle: () => Promise<boolean>;
  remove?: () => Promise<void>;
}

export function GifPanel({ giphy, onPick, onMake }: { giphy: boolean; onPick: (gif: GifSend) => void; onMake: () => void }) {
  const { t, lang } = useI18n();
  const { toast } = useApp();
  const shelf = useShelf();
  const desktop = useIsDesktop();
  const reduce = useReduceMotion();
  const calm = useCalmMotion();
  const still = reduce || calm;
  const [view, setView] = useState<View>(() => (giphy ? (memory.view ?? "trending") : "yours"));
  const [q, setQ] = useState(giphy ? memory.q : "");
  const words = q.trim();
  const shown: View = giphy ? view : "yours";
  // The list as it stands: its pages, or the categories, by what it is.
  const listKey = words ? `search:${lang}:${words.toLocaleLowerCase()}` : shown === "yours" ? "" : shown;
  const [lists, setLists] = useState<Record<string, { pages: GifPage[] } | { categories: GifCategory[] } | "error">>(() => {
    const out: Record<string, { pages: GifPage[] } | { categories: GifCategory[] }> = {};
    for (const [k, v] of fetched) out[k] = v;
    return out;
  });
  const [loadingMore, setLoadingMore] = useState(false);
  const [menu, setMenu] = useState<MenuFor | null>(null);
  const [retry, setRetry] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const floating = useSectionHeading(listRef, 18);
  const press = useRef<{ timer: number; x: number; y: number; fired: boolean } | null>(null);
  const dismissing = useRef(false);

  const setViewTo = (v: View) => {
    rememberView(v);
    setView(v);
    setQ("");
    listRef.current?.scrollTo({ top: 0 });
  };
  const setWords = (value: string) => {
    rememberWords(value);
    setQ(value);
  };

  // The first page of the list being shown, fetched once per visit (a search waits for the typing to pause).
  useEffect(() => {
    if (!listKey || lists[listKey]) return;
    let alive = true;
    const query: GifQuery = words ? { list: "search", q: words, lang } : shown === "categories" ? { list: "categories" } : { list: "trending" };
    const timer = window.setTimeout(() => {
      void askGifs(query).then((answer) => {
        if (!alive) return;
        const value = answer === "error" ? "error" : "categories" in answer ? answer : { pages: [answer] };
        if (value !== "error") {
          if (fetched.size > 40) fetched.clear();
          fetched.set(listKey, value);
        }
        setLists((l) => ({ ...l, [listKey]: value }));
      });
    }, words ? 320 : 0);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [listKey, lists, words, shown, lang, retry]);

  const current = listKey ? lists[listKey] : undefined;
  const pages = current && current !== "error" && "pages" in current ? current.pages : null;
  const gifs = useMemo(() => {
    if (!pages) return [];
    const seen = new Set<string>();
    return pages.flatMap((p) => p.gifs).filter((g) => (seen.has(g.id) ? false : (seen.add(g.id), true)));
  }, [pages]);

  const loadMore = () => {
    if (!pages || loadingMore || pages.length >= MAX_PAGES) return;
    const next = pages.at(-1)?.next;
    if (next === null || next === undefined) return;
    setLoadingMore(true);
    const query: GifQuery = words ? { list: "search", q: words, lang, offset: next } : { list: "trending", offset: next };
    const key = listKey;
    void askGifs(query).then((answer) => {
      setLoadingMore(false);
      if (answer === "error" || "categories" in answer) return;
      setLists((l) => {
        const was = l[key];
        if (!was || was === "error" || !("pages" in was)) return l;
        const value = { pages: [...was.pages, answer] };
        fetched.set(key, value);
        return { ...l, [key]: value };
      });
    });
  };

  const onScroll = () => {
    const list = listRef.current;
    if (!list) return;
    if (menu && Math.abs(list.scrollTop - menu.scrollTop) > 6) setMenu(null);
    if (list.scrollHeight - list.scrollTop - list.clientHeight < 420) loadMore();
  };

  useEffect(() => () => window.clearTimeout(press.current?.timer), []);

  // ----- Picking, and the long-press menu -----

  const openMenu = (target: HTMLElement, m: Omit<MenuFor, "x" | "y" | "below" | "scrollTop">) => {
    const root = rootRef.current;
    if (!root) return;
    const box = root.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const below = r.top - box.top < 112;
    const x = Math.min(Math.max(r.left + r.width / 2 - box.left, 112), box.width - 112);
    setMenu({ ...m, x, y: below ? Math.min(r.bottom, box.bottom - 60) - box.top + 4 : r.top - box.top - 4, below, scrollTop: listRef.current?.scrollTop ?? 0 });
  };

  // The handlers every tile shares: a tap sends, a long press or a right click opens the menu.
  const tileHandlers = (send: (tile: HTMLElement) => void, menuFor: () => Omit<MenuFor, "x" | "y" | "below" | "scrollTop">): Handlers => ({
    onClick: (e: { currentTarget: HTMLElement }) => {
      if (press.current?.fired) {
        press.current = null;
        return;
      }
      if (dismissing.current) {
        dismissing.current = false;
        return;
      }
      send(e.currentTarget);
    },
    onContextMenu: (e: { preventDefault: () => void; currentTarget: HTMLElement }) => {
      e.preventDefault();
      openMenu(e.currentTarget, menuFor());
    },
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (e.pointerType === "mouse") return;
      const target = e.currentTarget;
      window.clearTimeout(press.current?.timer);
      const timer = window.setTimeout(() => {
        if (!press.current) return;
        press.current.fired = true;
        haptic("light");
        openMenu(target, menuFor());
      }, LONG_PRESS_MS);
      press.current = { timer, x: e.clientX, y: e.clientY, fired: false };
    },
    onPointerMove: (e: ReactPointerEvent) => {
      const p = press.current;
      if (p && !p.fired && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) {
        window.clearTimeout(p.timer);
        press.current = null;
      }
    },
    onPointerUp: () => {
      const p = press.current;
      if (p && !p.fired) {
        window.clearTimeout(p.timer);
        press.current = null;
      }
    },
  });

  const giphyTile = (item: GifItem) => {
    const id = `g-${item.id}`;
    return tileHandlers(
      (tile) => onPick(sendOfItem(item, thumbOfTile(tile))),
      () => ({
        key: id,
        favourite: isGifFavourite(id),
        own: false,
        toggle: () => setGifFavourite(id, !isGifFavourite(id), async () => ({ id, blob: await fileOf(item), w: item.w, h: item.h, thumb: thumbOfTile(rootRef.current?.querySelector(`[data-gif-tile="${id}"]`) ?? null) })),
      }),
    );
  };
  const keptTile = (g: KeptGif) =>
    tileHandlers(
      () => onPick(sendOfKept(g)),
      () => ({
        key: g.id,
        favourite: isGifFavourite(g.id),
        own: g.own,
        toggle: () => setGifFavourite(g.id, !isGifFavourite(g.id)),
        remove: g.own ? () => removeOwnGif(g.id) : undefined,
      }),
    );

  const closeMenu = (focusBack = false) => {
    const key = menu?.key;
    setMenu(null);
    if (focusBack && key) rootRef.current?.querySelector<HTMLElement>(`[data-gif-tile="${CSS.escape(key)}"]`)?.focus();
  };
  const onMenuKey = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
    }
  };

  // ----- Drawing -----

  const columns = desktop ? 3 : 2;
  const searching = !!words;
  const onGiphy = giphy && (searching || shown !== "yours");

  let body: ReactNode;
  if (!onGiphy) {
    body = <YourGifs shelf={shelf} still={still} onMake={onMake} tile={keptTile} />;
  } else if (current === "error") {
    body = (
      <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-[13.5px] text-muted-foreground">{t("thread.gif.unreachable")}</p>
        <button
          type="button"
          onClick={() => {
            setLists((l) => {
              const rest = { ...l };
              delete rest[listKey];
              return rest;
            });
            setRetry((n) => n + 1);
          }}
          className="glass inline-flex h-9 items-center gap-2 rounded-full px-4 text-[13.5px] font-medium transition-transform active:scale-[0.96]"
        >
          <RotateCw size={15} strokeWidth={1.9} />
          {t("thread.gif.tryAgain")}
        </button>
      </div>
    );
  } else if (!current) {
    // While the results come, the area is simply empty: no placeholder pulses on open.
    body = (
      <div className="h-full" aria-busy="true">
        <span className="sr-only">{t("common.loading")}</span>
      </div>
    );
  } else if ("categories" in current) {
    body = (
      <div className="grid grid-cols-2 gap-1.5 p-1.5 md:grid-cols-3" data-gif-categories>
        {current.categories.map((c) => (
          <CategoryTile key={c.name} category={c} still={still} onOpen={() => setWords(c.name)} />
        ))}
      </div>
    );
  } else if (gifs.length === 0) {
    body = <p className="grid h-full place-items-center px-4 text-center text-[13.5px] text-muted-foreground">{t("thread.gif.none")}</p>;
  } else {
    body = (
      <>
        <Masonry items={gifs} columns={columns} render={(g) => <GiphyTile key={g.id} item={g} still={still} handlers={giphyTile(g)} active={menu?.key === `g-${g.id}`} />} />
        {loadingMore && <span className="sr-only">{t("common.loading")}</span>}
      </>
    );
  }

  return (
    <div
      ref={rootRef}
      className="relative flex h-full flex-col"
      data-gif-panel={giphy ? "giphy" : "device"}
      // While a GIF's menu is open, Escape is the menu's (composer.tsx leaves it alone, as for stickers).
      data-sticker-menu-open={menu ? "" : undefined}
      onPointerDown={(e) => {
        dismissing.current = false;
        if (menu && !(e.target as HTMLElement).closest("[data-gif-menu]")) {
          dismissing.current = true;
          setMenu(null);
        }
      }}
    >
      {giphy && (
        <div className="flex flex-col gap-1.5 px-2 pt-2 pb-1.5">
          <label data-search-field className="search-field flex h-9 items-center gap-2 rounded-full px-3">
            <Search size={15} className="shrink-0 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setWords(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && q) {
                  e.stopPropagation();
                  e.nativeEvent.stopImmediatePropagation();
                  setWords("");
                }
              }}
              placeholder={t("thread.gif.search")}
              aria-label={t("thread.gif.search")}
              enterKeyHint="search"
              className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
            />
            {q && (
              <button type="button" aria-label={t("chats.search.clear")} onClick={() => setWords("")} className="hit-area relative -me-1.5 grid size-8 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground active:scale-90">
                <X size={19} strokeWidth={2} />
              </button>
            )}
          </label>
          <div role="toolbar" aria-label={t("thread.gif.views")} className="flex gap-1">
            <ViewChip icon={Heart} label={t("thread.gif.yours")} on={!searching && shown === "yours"} onClick={() => setViewTo("yours")} />
            <ViewChip icon={Flame} label={t("thread.gif.trending")} on={!searching && shown === "trending"} onClick={() => setViewTo("trending")} />
            <ViewChip icon={LayoutGrid} label={t("thread.gif.categories")} on={!searching && shown === "categories"} onClick={() => setViewTo("categories")} />
          </div>
        </div>
      )}
      <div className={cn("relative flex min-h-0 flex-1 flex-col", giphy && "border-t border-foreground/[0.07]")}>
        <SectionHeading state={floating} className="px-3 pt-2.5 pb-1.5" />
        <div ref={listRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain" style={floating.on ? FADE_TOP : undefined} data-gif-list>
          {body}
        </div>
      </div>
      {onGiphy && (
        // GIPHY's terms ask for its name wherever its GIFs are searched and shown.
        <p className="flex h-7 shrink-0 items-center justify-center border-t border-foreground/[0.07] text-[10.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase" data-giphy-credit>
          {t("thread.gif.powered")}
        </p>
      )}

      <AnimatePresence>
        {menu && (
          <motion.div
            key={menu.key}
            data-gif-menu
            role="menu"
            aria-label={t("thread.gif.menu")}
            onKeyDown={onMenuKey}
            className={cn("menu-glass absolute z-10 w-[256px] max-w-[calc(100%-16px)] -translate-x-1/2 rounded-[32px] p-1.5", !menu.below && "-translate-y-full")}
            style={{ left: menu.x, top: menu.y }}
            initial={{ opacity: 0, transform: "scale(0.94)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{ opacity: 0, transform: "scale(0.96)", transition: { duration: 0.12 } }}
            transition={spring}
          >
            <MenuButton
              autoFocus
              icon={menu.favourite ? HeartOff : Heart}
              label={menu.favourite ? t("thread.sticker.removeFavourite") : t("thread.sticker.addFavourite")}
              onClick={() => {
                const was = menu.favourite;
                const toggle = menu.toggle;
                closeMenu(true);
                void toggle().then((ok) => toast(ok ? (was ? t("thread.gif.unfavourited") : t("thread.gif.favourited")) : t("thread.gif.favouriteFailed")));
              }}
            />
            {menu.own && menu.remove && (
              <MenuButton
                danger
                icon={Trash2}
                label={t("thread.gif.delete")}
                onClick={() => {
                  const remove = menu.remove;
                  closeMenu();
                  void remove?.().then(() => toast(t("thread.gif.deleted")));
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ViewChip({ icon: Icon, label, on, onClick }: { icon: LucideIcon; label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "relative inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-medium transition-colors",
        on ? "text-(--metal-text)" : "text-muted-foreground hover:bg-foreground/[0.065] hover:text-foreground",
      )}
    >
      {on && <motion.span layoutId="gif-view" className="metal absolute inset-0 rounded-full" transition={{ type: "tween", duration: 0.12, ease: [0.22, 1, 0.36, 1] }} />}
      <Icon size={14} strokeWidth={2} className="relative shrink-0" />
      <span className="relative truncate">{label}</span>
    </button>
  );
}

// Search results at their own shapes: each GIF goes to the shortest column, so adding a page never moves the ones above.
function Masonry({ items, columns, render }: { items: GifItem[]; columns: number; render: (g: GifItem) => ReactNode }) {
  const cols = useMemo(() => {
    const out: GifItem[][] = Array.from({ length: columns }, () => []);
    const heights = new Array<number>(columns).fill(0);
    for (const g of items) {
      let at = 0;
      for (let i = 1; i < columns; i++) if (heights[i] < heights[at] - 0.01) at = i;
      out[at].push(g);
      heights[at] += shapeOf(g.w, g.h) + 0.04;
    }
    return out;
  }, [items, columns]);
  return (
    <div className="flex gap-1.5 p-1.5" data-gif-results>
      {cols.map((col, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col gap-1.5">
          {col.map(render)}
        </div>
      ))}
    </div>
  );
}

// A tile's height for its width, kept between a wide strip and a tall card so the columns stay even.
function shapeOf(w: number, h: number): number {
  const r = w > 0 && h > 0 ? h / w : 0.75;
  return Math.min(1.5, Math.max(0.5, r));
}

// What a tile does with a tap, a long press and a right click (GifPanel, tileHandlers).
interface Handlers {
  onClick: (e: { currentTarget: HTMLElement }) => void;
  onContextMenu: (e: { preventDefault: () => void; currentTarget: HTMLElement }) => void;
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove: (e: ReactPointerEvent) => void;
  onPointerUp: () => void;
}

const tileClass =
  "group/gif relative block w-full touch-manipulation overflow-hidden rounded-[12px] bg-foreground/[0.06] transition-transform duration-150 select-none [-webkit-touch-callout:none] active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-foreground/40";

// The full-size animation, once it has loaded behind the preview: the tile is never blank while it comes.
function useSharp(item: GifItem, on: boolean) {
  const [ready, setReady] = useState<string | null>(null);
  const want = item.sharp;
  useEffect(() => {
    if (!on || !want || ready === want) return;
    const img = new Image();
    img.onload = () => setReady(want);
    const wait = setTimeout(() => (img.src = want), 260);
    return () => {
      clearTimeout(wait);
      img.onload = null;
    };
  }, [on, want, ready]);
  return ready === want ? (want ?? null) : null;
}

function GiphyTile({ item, still, handlers, active }: { item: GifItem; still: boolean; handlers: Handlers; active: boolean }) {
  const { t } = useI18n();
  const [ref, on] = useOnScreen<HTMLButtonElement>();
  const [loaded, setLoaded] = useState(false);
  // The animation only while it can be seen; its first frame otherwise, and always under reduced motion.
  const sharp = useSharp(item, on && !still);
  const src = still || !on ? item.still : (sharp ?? item.preview);
  return (
    <button
      ref={ref}
      type="button"
      data-gif-tile={`g-${item.id}`}
      data-flight-tile
      aria-label={item.title ? t("thread.gif.sendNamed", { title: item.title }) : t("thread.gif.send")}
      title={item.title || undefined}
      className={cn(tileClass, active && "ring-2 ring-foreground/30")}
      style={{ aspectRatio: `1 / ${shapeOf(item.w, item.h)}` }}
      onClick={handlers.onClick}
      onContextMenu={handlers.onContextMenu}
      onPointerDown={handlers.onPointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
      onPointerCancel={handlers.onPointerUp}
      onPointerLeave={handlers.onPointerUp}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        draggable={false}
        decoding="async"
        data-playing={src !== item.still ? "" : undefined}
        onLoad={() => setLoaded(true)}
        className={cn("absolute inset-0 size-full object-cover transition-opacity duration-200 group-hover/gif:scale-[1.03]", loaded ? "opacity-100" : "opacity-0")}
      />
    </button>
  );
}

function CategoryTile({ category, still, onOpen }: { category: GifCategory; still: boolean; onOpen: () => void }) {
  const { t } = useI18n();
  const [ref, on] = useOnScreen<HTMLButtonElement>();
  const gif = category.gif;
  const src = gif ? (still || !on ? gif.still : gif.preview) : null;
  return (
    <button ref={ref} type="button" onClick={onOpen} aria-label={t("thread.gif.categoryLabel", { name: category.name })} className={cn(tileClass, "aspect-[16/10]")} data-gif-category={category.name}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={revealWhenLoaded} src={src} alt="" draggable={false} decoding="async" className="absolute inset-0 size-full object-cover" />
      )}
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
      <span className="absolute inset-x-2 bottom-1.5 truncate text-start text-[13px] font-semibold text-white capitalize" dir="auto">
        {category.name}
      </span>
    </button>
  );
}

// ----- Your GIFs -----

function YourGifs({ shelf, still, onMake, tile }: { shelf: GifShelf; still: boolean; onMake: () => void; tile: (g: KeptGif) => Handlers }) {
  const { t } = useI18n();
  const pick = (ids: string[]) => ids.map((id) => shelf.gifs[id]).filter((g): g is KeptGif => !!g);
  const recent = pick(shelf.recent);
  // What is kept, the latest first: those made here and those saved, together, after the tile that makes one.
  const saved = pick([...new Set([...shelf.own, ...shelf.favourites])]).sort((a, b) => (b.added ?? 0) - (a.added ?? 0));
  const grid = "grid grid-cols-3 gap-1.5 md:grid-cols-4";
  // Each section's own title scrolls away under the one over the list (section-heading.tsx), which takes its name.
  const heading = "px-1.5 pt-2.5 pb-1.5 text-[11.5px] font-semibold text-muted-foreground";
  return (
    <div className="px-1.5 pb-2" data-your-gifs>
      {recent.length > 0 && (
        <section data-section="recent" aria-label={t("thread.gif.recent")}>
          <h4 className={heading}>{t("thread.gif.recent")}</h4>
          {/* One row: three on a phone, four on a computer. */}
          <div className={grid}>{recent.slice(0, 4).map((g, i) => <KeptTile key={`r-${g.id}`} gif={g} still={still} handlers={tile(g)} className={i === 3 ? "max-md:hidden" : undefined} />)}</div>
        </section>
      )}
      <section data-section="yours" aria-label={t("thread.gif.yours")}>
        <h4 className={heading}>{t("thread.gif.yours")}</h4>
        <div className={grid}>
          <button
            type="button"
            onClick={onMake}
            data-gif-make
            aria-label={t("thread.gif.makeLabel")}
            title={t("thread.gif.makeLabel")}
            className="group/make flex aspect-square min-w-0 flex-col items-center justify-center gap-1.5 rounded-[12px] bg-foreground/[0.05] text-foreground/75 transition-[background-color,color,transform] duration-150 hover:bg-foreground/[0.08] hover:text-foreground active:scale-[0.92]"
          >
            <Clapperboard size={24} strokeWidth={1.6} className="transition-transform duration-200 group-hover/make:scale-[1.06]" />
            <span className="px-1 text-center text-[11.5px] leading-tight font-medium">{t("thread.gif.make")}</span>
          </button>
          {saved.map((g) => <KeptTile key={`o-${g.id}`} gif={g} still={still} handlers={tile(g)} />)}
        </div>
      </section>
    </div>
  );
}

// A GIF kept on this device: a clip that plays while on screen (paused on its first frame otherwise), or a picture.
function KeptTile({ gif, still, handlers, className }: { gif: KeptGif; still: boolean; handlers: Handlers; className?: string }) {
  const { t } = useI18n();
  const [ref, on] = useOnScreen<HTMLButtonElement>();
  const videoRef = useRef<HTMLVideoElement>(null);
  const isClip = gif.blob.type.startsWith("video/");
  const play = on && !still;
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (play) void v.play().catch(() => {});
    else v.pause();
  }, [play]);
  return (
    <button
      ref={ref}
      type="button"
      data-gif-tile={gif.id}
      data-flight-tile
      aria-label={t("thread.gif.send")}
      className={cn(tileClass, "aspect-square", className)}
      onClick={handlers.onClick}
      onContextMenu={handlers.onContextMenu}
      onPointerDown={handlers.onPointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
      onPointerCancel={handlers.onPointerUp}
      onPointerLeave={handlers.onPointerUp}
    >
      {gif.thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={revealWhenLoaded} src={gif.thumb} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover blur-md" />
      )}
      {isClip ? (
        <video ref={videoRef} src={gif.url} muted loop playsInline preload="metadata" disablePictureInPicture className="absolute inset-0 size-full object-cover" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={revealWhenLoaded} src={gif.url} alt="" draggable={false} decoding="async" className="absolute inset-0 size-full object-cover" />
      )}
    </button>
  );
}

function MenuButton({ icon: Icon, label, onClick, danger = false, autoFocus = false }: { icon: LucideIcon; label: string; onClick: () => void; danger?: boolean; autoFocus?: boolean }) {
  return (
    <button
      type="button"
      role="menuitem"
      autoFocus={autoFocus}
      onClick={onClick}
      className={cn(
        "focus-inset flex min-h-[44px] w-full items-center gap-3.5 rounded-[22px] px-3.5 py-[5px] text-start text-[17px] leading-[22px] tracking-[-0.025em] transition-colors hover:bg-foreground/[0.06] focus-visible:bg-foreground/[0.08]",
        danger && "text-(--danger)",
      )}
    >
      <Icon size={21} strokeWidth={1.9} className="shrink-0" />
      {label}
    </button>
  );
}
