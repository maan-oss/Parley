"use client";

// The Stickers tab of the composer's emoji panel. From the top: a search over the stickers' names, a bar of the
// sections to jump between, then one scrolling list: Recent (one row), Favourites, Your stickers (with the tile that
// makes one from a photo, a video or a GIF, and Send as pack), the packs added from chats, Parley's four packs
// (lib/stickers.ts), and last Parley Plus's, locked for anyone it's offered to. Every sticker plays while it can be seen
// (sticker-art.tsx). A long press, or a right click, on a
// sticker offers Add to favourites, and Delete for one's own. The lists live on this device only (lib/sticker-store.ts).

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Clock3, Gem, Heart, HeartOff, ImagePlus, Lock, PackagePlus, Search, Sticker as StickerIcon, Trash2, X, type LucideIcon } from "lucide-react";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import { ALL_PACK_STICKERS, PLUS_SETS, STICKER_PACKS, packSticker, stickerSrc, type PackSticker, type PlusSetId, type StickerPackId } from "@/lib/stickers";
import { pictureIdOf, pictureRef, removeOwnSticker, removePack, serverShelf, setFavourite, shelfSnapshot, subscribeShelf, type Shelf } from "@/lib/sticker-store";
import { useI18n } from "./i18n";
import { FADE_TOP, SectionHeading, useSectionHeading } from "./section-heading";
import { useApp } from "./provider";
import { spring } from "./ui";
import { useTuck } from "./panel-tuck";
import { OwnSticker, PackStickerImage, PlusSticker, stickerName } from "./sticker-art";
import { inPhoneApp } from "@/lib/native/plugin";
import { lazyPart } from "./lazy";

const PerkSheet = lazyPart(() => import("./plus-perks").then((m) => m.PerkSheet));

// How long a tap on the section bar holds its highlight while the list scrolls there (see jump).
function holdFor(hold: { current: number }, ms: number) {
  hold.current = performance.now() + ms;
}
function held(hold: { current: number }): boolean {
  return performance.now() < hold.current;
}

export type StickerPick = { kind: "pack"; id: string } | { kind: "picture"; id: string } | { kind: "plus"; id: string };

// An added pack's section is "added-<its id>".
type Section = "recent" | "favourites" | "yours" | `plus-${PlusSetId}` | StickerPackId | `added-${string}`;

const SECTION_ICONS: Partial<Record<Section, LucideIcon>> = { recent: Clock3, favourites: Heart, yours: StickerIcon };
const plusSetFor = (s: Section) => PLUS_SETS.find((set) => `plus-${set.id}` === s);

// A sticker as the panel lists it: a built-in one, or a picture kept on this device (a looping clip when `clip`).
type Cell = { ref: string; pack: PackSticker; url?: undefined; own: false; clip?: undefined } | { ref: string; pack?: undefined; url: string; own: boolean; clip: boolean };

function useShelf(): Shelf {
  return useSyncExternalStore(subscribeShelf, shelfSnapshot, serverShelf);
}

function cellOf(ref: string, shelf: Shelf): Cell | null {
  const pid = pictureIdOf(ref);
  if (pid) {
    const url = shelf.urls[pid];
    return url ? { ref, url, own: shelf.own.includes(pid), clip: !!shelf.clips[pid] } : null;
  }
  const pack = packSticker(ref);
  return pack ? { ref, pack, own: false } : null;
}

// A list of kept stickers as cells, each sticker once: an old sticker's id kept from before Parley's own packs finds the one
// that means the same (lib/stickers.ts), which may be in the list already.
function cellsOf(refs: string[], shelf: Shelf): Cell[] {
  const seen = new Set<string>();
  return refs
    .map((r) => cellOf(r, shelf))
    .filter((c): c is Cell => {
      const key = c ? (c.pack?.id ?? c.ref) : "";
      if (!c || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

const LONG_PRESS_MS = 450;

// Where a section starts in the list, as the scrollTop that brings it to the top.
function offsetIn(list: HTMLElement, el: HTMLElement): number {
  return el.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
}

export function StickerPanel({ onPick, onCreate, onSharePack, onBrowse }: { onPick: (pick: StickerPick) => void; onCreate: () => void; onSharePack?: () => void; onBrowse?: () => void }) {
  const { t, dir } = useI18n();
  const { toast, state } = useApp();
  // Parley Plus's stickers, where Plus has a place: an account with Plus sends them; anyone else's tap opens what Plus is.
  // Left out where Plus isn't sold and the account hasn't got it (the phone app).
  const member = !!state.plusOn && !!state.plus?.plus;
  const [perk, setPerk] = useState(false);
  const plus = member || (!!state.plusOn && !inPhoneApp()) ? { member, onLocked: () => setPerk(true) } : undefined;
  const shelf = useShelf();
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState<{ cell: Cell; x: number; y: number; below: boolean; scrollTop: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const floating = useSectionHeading(listRef, 18);
  // Scrolled down by hand, the search tucks away (panel-tuck.ts), as the emoji's does.
  const tuckShelf = useTuck(onBrowse);
  const searchRef = useRef<HTMLInputElement>(null);
  const press = useRef<{ timer: number; x: number; y: number; fired: boolean } | null>(null);
  // A tap outside an open menu only closes it: the sticker under that tap isn't sent.
  const dismissing = useRef(false);

  const recent = cellsOf(shelf.recent, shelf);
  const favourites = cellsOf(shelf.favourites, shelf);
  const own = shelf.own.map((id) => cellOf(pictureRef(id), shelf)).filter((c): c is Cell => !!c);
  const added = shelf.packs
    .map((p) => ({ pack: p, cells: p.pictures.map((id) => cellOf(pictureRef(id), shelf)).filter((c): c is Cell => !!c) }))
    .filter((p) => p.cells.length > 0);
  const sections: Section[] = [
    ...(recent.length ? (["recent"] as const) : []),
    ...(favourites.length ? (["favourites"] as const) : []),
    "yours",
    ...added.map((p) => `added-${p.pack.id}` as const),
    ...STICKER_PACKS.map((p) => p.id),
    // Plus's three sets come last, a member's as much as anyone's, each with a tab of its own to switch between them.
    ...(plus ? PLUS_SETS.map((set) => `plus-${set.id}` as const) : []),
  ];
  // The list always opens at its top, so Recent is the first thing seen.
  const [active, setActive] = useState<Section>(sections[0]);
  const shownActive = sections.includes(active) ? active : sections[0];

  const needle = q.trim().toLocaleLowerCase();
  const results = needle
    ? ALL_PACK_STICKERS.filter((s) => `${stickerName(s, t)} ${s.name} ${s.tags}`.toLocaleLowerCase().includes(needle))
    : null;

  useEffect(() => () => window.clearTimeout(press.current?.timer), []);

  // A tap on the bar holds its highlight on the section picked until the scroll there has finished: the sections passed
  // on the way (or the one the list stops at, when the last is too short to reach the top) never pull it back and forth.
  // A finger or wheel on the list lets go of it.
  const holdUntil = useRef(0);
  const jump = (s: Section) => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>(`[data-section="${s}"]`);
    if (!list || !el) return;
    setActive(s);
    holdFor(holdUntil, 1200);
    list.addEventListener("scrollend", () => (holdUntil.current = 0), { once: true });
    list.scrollTo({ top: offsetIn(list, el), behavior: "smooth" });
  };
  const letGo = () => (holdUntil.current = 0);
  const byHand = (e: { timeStamp: number }) => {
    letGo();
    tuckShelf.byHand(e);
  };

  const onScroll = (e: { timeStamp: number }) => {
    const list = listRef.current;
    if (!list) return;
    tuckShelf.follow(list, e.timeStamp, !!q || !!menu || document.activeElement === searchRef.current);
    // The list moving away from under an open menu closes it (a scroll that was still arriving as it opened doesn't).
    if (menu && Math.abs(list.scrollTop - menu.scrollTop) > 6) setMenu(null);
    if (held(holdUntil)) return;
    let current = sections[0];
    for (const el of list.querySelectorAll<HTMLElement>("[data-section]")) {
      if (offsetIn(list, el) <= list.scrollTop + 12) current = el.dataset.section as Section;
    }
    if (current !== active) setActive(current);
  };

  const pick = (cell: Cell) => {
    if (cell.pack) onPick({ kind: "pack", id: cell.pack.id });
    else onPick({ kind: "picture", id: pictureIdOf(cell.ref) ?? "" });
  };

  // The menu opens over the sticker (under it near the top of the panel), inside the panel's edges.
  const openMenu = (cell: Cell, target: HTMLElement) => {
    const root = rootRef.current;
    if (!root) return;
    const box = root.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    const below = r.top - box.top < 112;
    const x = Math.min(Math.max(r.left + r.width / 2 - box.left, 112), box.width - 112);
    setMenu({ cell, x, y: below ? r.bottom - box.top + 4 : r.top - box.top - 4, below, scrollTop: listRef.current?.scrollTop ?? 0 });
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLButtonElement>, cell: Cell) => {
    if (e.pointerType === "mouse") return;
    const target = e.currentTarget;
    window.clearTimeout(press.current?.timer);
    const timer = window.setTimeout(() => {
      if (!press.current) return;
      press.current.fired = true;
      haptic("light");
      openMenu(cell, target);
    }, LONG_PRESS_MS);
    press.current = { timer, x: e.clientX, y: e.clientY, fired: false };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const p = press.current;
    if (p && !p.fired && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) {
      window.clearTimeout(p.timer);
      press.current = null;
    }
  };
  const onPointerEnd = () => {
    const p = press.current;
    if (p && !p.fired) {
      window.clearTimeout(p.timer);
      press.current = null;
    }
  };

  const cellButton = (cell: Cell, key: string, className?: string) => {
    const label = cell.pack ? t("thread.sticker.sendNamed", { name: stickerName(cell.pack, t) }) : t("thread.sticker.sendPicture");
    return (
      <button
        key={key}
        type="button"
        data-sticker={cell.ref}
        data-flight-tile
        aria-label={label}
        title={cell.pack ? stickerName(cell.pack, t) : undefined}
        onClick={() => {
          // A long press opened the menu: the finger lifting isn't a pick.
          if (press.current?.fired) {
            press.current = null;
            return;
          }
          if (dismissing.current) {
            dismissing.current = false;
            return;
          }
          pick(cell);
        }}
        onContextMenu={(e) => {
          e.preventDefault();
          openMenu(cell, e.currentTarget);
        }}
        onPointerDown={(e) => onPointerDown(e, cell)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onPointerLeave={onPointerEnd}
        className={cn(
          "group/sticker relative grid aspect-square min-w-0 touch-manipulation place-items-center rounded-[18px] p-[8%] transition-[background-color,transform] duration-150 select-none [-webkit-touch-callout:none] hover:bg-foreground/[0.065] focus-visible:bg-foreground/[0.06] active:scale-[0.92]",
          menu?.cell.ref === cell.ref && "bg-foreground/[0.07]",
          className,
        )}
      >
        {cell.pack ? (
          <PackStickerImage id={cell.pack.id} className="size-full transition-transform duration-200 group-hover/sticker:scale-[1.06]" />
        ) : (
          <OwnSticker src={cell.url} clip={cell.clip} alt="" className="transition-transform duration-200 group-hover/sticker:scale-[1.06]" />
        )}
      </button>
    );
  };

  const grid = "grid grid-cols-4 gap-1 md:grid-cols-5";
  // Each section's own title scrolls away under the one over the list (section-heading.tsx), which takes its name.
  const heading = "px-1.5 pt-2.5 pb-1.5 text-[11.5px] font-semibold text-muted-foreground";
  const sectionName = (s: Section): string =>
    s === "recent"
      ? t("thread.sticker.recent")
      : s === "favourites"
        ? t("thread.sticker.favourites")
        : s === "yours"
          ? t("thread.sticker.yours")
          : plusSetFor(s)
            ? plusSetFor(s)!.title
          : s.startsWith("added-")
            ? (added.find((p) => `added-${p.pack.id}` === s)?.pack.name ?? "")
            : (STICKER_PACKS.find((p) => p.id === s)?.title ?? "");

  const favourite = menu ? shelf.favourites.includes(menu.cell.ref) : false;
  const closeMenu = (focusBack = false) => {
    const ref = menu?.cell.ref;
    setMenu(null);
    if (focusBack && ref) rootRef.current?.querySelector<HTMLElement>(`[data-sticker="${CSS.escape(ref)}"]`)?.focus();
  };
  const onMenuKey = (e: ReactKeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      closeMenu(true);
    }
  };

  // Each of Plus's sets on its own ground, the set's name over it with Plus's mark; locked tiles for anyone without Plus.
  const plusSection =
    plus &&
    PLUS_SETS.map((set) => (
      <section key={set.id} data-section={`plus-${set.id}`} aria-label={sectionName(`plus-${set.id}`)} data-plus-stickers={plus.member ? "member" : "locked"} data-plus-set={set.id}>
        <h4 className={cn(heading, "flex items-center gap-1.5")}>
          <Gem size={12} strokeWidth={2.2} aria-hidden />
          {sectionName(`plus-${set.id}`)}
        </h4>
        <div className={cn(grid, "rounded-[22px] p-1")} style={{ background: set.bg }}>
          {set.stickers.map((st) => {
            const name = stickerName(st, t);
            return (
              <button
                key={st.id}
                type="button"
                data-sticker={st.id}
                data-flight-tile
                aria-label={plus.member ? t("thread.sticker.sendNamed", { name }) : t("settings.plus.lockedLabel", { name })}
                title={name}
                onClick={() => (plus.member ? onPick({ kind: "plus", id: st.id }) : plus.onLocked())}
                className="group/sticker relative grid aspect-square min-w-0 touch-manipulation place-items-center rounded-[18px] p-[6%] transition-[background-color,transform] duration-150 select-none [-webkit-touch-callout:none] hover:bg-white/30 focus-visible:bg-white/30 active:scale-[0.92]"
              >
                <PlusSticker id={st.id} className="size-full transition-transform duration-200 group-hover/sticker:scale-[1.06]" />
                {!plus.member && (
                  <span aria-hidden className="absolute end-1.5 bottom-1.5 grid size-5 place-items-center rounded-full bg-(--surface) text-muted-foreground shadow-[0_1px_3px_rgb(0_0_0/0.18)]">
                    <Lock size={10} strokeWidth={2.4} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    ));
  return (
    <div
      ref={rootRef}
      // While a sticker's menu is open, Escape is the menu's (composer.tsx leaves it alone).
      data-sticker-menu-open={menu ? "" : undefined}
      className="tuck-col relative flex flex-col"
      data-tucked={tuckShelf.tucked || undefined}
      onPointerDown={(e) => {
        dismissing.current = false;
        if (menu && !(e.target as HTMLElement).closest("[data-sticker-menu]")) {
          dismissing.current = true;
          setMenu(null);
        }
      }}
    >
      <div inert={tuckShelf.tucked || undefined} className="tuck-row px-2 pt-2">
        <label data-search-field className="search-field flex h-9 items-center gap-2 rounded-full px-3">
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
            placeholder={t("thread.sticker.search")}
            aria-label={t("thread.sticker.search")}
            className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
          />
          {q && (
            <button type="button" aria-label={t("chats.search.clear")} onClick={() => setQ("")} className="hit-area relative -me-1.5 grid size-8 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground active:scale-90">
              <X size={19} strokeWidth={2} />
            </button>
          )}
        </label>
      </div>

      {!results && (
        <div
          role="toolbar"
          aria-label={t("thread.sticker.sections")}
          // With added packs the bar can hold more than fits: it then scrolls sideways, each button keeping its size.
          className="flex items-center justify-between gap-0.5 overflow-x-auto overscroll-x-contain border-b border-foreground/[0.07] px-1.5 pt-1.5 pb-1 [scrollbar-width:none]"
        >
          {sections.map((s) => {
            const on = shownActive === s;
            const Icon = SECTION_ICONS[s];
            const pack = STICKER_PACKS.find((p) => p.id === s) ?? plusSetFor(s);
            const mine = s.startsWith("added-") ? added.find((p) => `added-${p.pack.id}` === s)?.cells[0] : undefined;
            return (
              <button
                key={s}
                type="button"
                onClick={() => jump(s)}
                aria-label={sectionName(s)}
                aria-pressed={on}
                title={sectionName(s)}
                className={cn("relative grid h-8 min-w-[32px] flex-1 shrink-0 place-items-center rounded-full transition-colors", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {on && <motion.span layoutId="sticker-section" className="absolute inset-0 rounded-full bg-foreground/[0.08]" transition={spring} />}
                {Icon ? (
                  <Icon size={17} strokeWidth={1.9} className="relative" />
                ) : pack ? (
                  <span className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={stickerSrc(pack.icon, true)} alt="" draggable={false} className={cn("relative size-[22px] transition-[filter,opacity] duration-200", !on && "opacity-75 grayscale-[35%]")} />
                    {plusSetFor(s) && (
                      <span aria-hidden className="absolute -end-1 -bottom-0.5 grid size-3 place-items-center rounded-full bg-(--surface) text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.2)]">
                        <Gem size={7} strokeWidth={2.6} />
                      </span>
                    )}
                  </span>
                ) : mine?.url && !mine.clip ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mine.url} alt="" draggable={false} className={cn("relative size-[22px] object-contain transition-opacity duration-200", !on && "opacity-75")} />
                ) : (
                  <StickerIcon size={17} strokeWidth={1.9} className="relative" />
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 flex-col">
      <SectionHeading state={floating} className="px-3 pt-2.5 pb-1.5" />
      <div ref={listRef} onScroll={onScroll} onWheel={byHand} onTouchStart={byHand} onTouchMove={byHand} className="tuck-list relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-1.5" dir={dir} style={floating.on ? FADE_TOP : undefined}>
        {results ? (
          results.length ? (
            <div className={cn(grid, "pt-2")}>{results.map((s) => cellButton({ ref: s.id, pack: s, own: false }, `q-${s.id}`))}</div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
              <p className="text-[14px] font-medium">{t("thread.sticker.noResults", { query: q.trim() })}</p>
            </div>
          )
        ) : (
          <>
            {recent.length > 0 && (
              <section data-section="recent" aria-label={sectionName("recent")}>
                <h4 className={heading}>{sectionName("recent")}</h4>
                {/* One row: four on a phone, five on a computer. */}
                <div className={grid}>{recent.slice(0, 5).map((c, i) => cellButton(c, `r-${c.ref}`, i === 4 ? "max-md:hidden" : undefined))}</div>
              </section>
            )}
            {favourites.length > 0 && (
              <section data-section="favourites" aria-label={sectionName("favourites")}>
                <h4 className={heading}>{sectionName("favourites")}</h4>
                <div className={grid}>{favourites.map((c) => cellButton(c, `f-${c.ref}`))}</div>
              </section>
            )}
            <section data-section="yours" aria-label={sectionName("yours")}>
              <h4 className={cn(heading, "flex items-center justify-between gap-2")}>
                {sectionName("yours")}
                {/* Your stickers go to this chat as one pack (sticker-pack-sheet.tsx), from two of them up. */}
                {onSharePack && own.length >= 2 && (
                  <button
                    type="button"
                    onClick={onSharePack}
                    data-sticker-share-pack
                    className="hit-area relative -my-1 inline-flex h-7 items-center gap-1 rounded-full px-2 text-[11.5px] font-semibold text-foreground/80 transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                  >
                    <PackagePlus size={14} strokeWidth={2} />
                    {t("thread.stickerPack.send")}
                  </button>
                )}
              </h4>
              <div className={grid}>
                <button
                  type="button"
                  onClick={onCreate}
                  data-sticker-create
                  aria-label={t("thread.sticker.createLabel")}
                  title={t("thread.sticker.createLabel")}
                  // A tile like the stickers beside it: a soft square with the picture-and-plus mark, and its name under.
                  className="group/create m-[3px] flex aspect-square min-w-0 flex-col items-center justify-center gap-1.5 rounded-[18px] bg-foreground/[0.05] text-foreground/75 transition-[background-color,color,transform] duration-150 hover:bg-foreground/[0.08] hover:text-foreground active:scale-[0.92]"
                >
                  <ImagePlus size={26} strokeWidth={1.6} className="transition-transform duration-200 group-hover/create:scale-[1.06]" />
                  <span className="text-[11.5px] leading-none font-medium">{t("thread.sticker.create")}</span>
                </button>
                {own.map((c) => cellButton(c, `o-${c.ref}`))}
              </div>
            </section>
            {added.map(({ pack, cells }) => (
              <section key={pack.id} data-section={`added-${pack.id}`} data-added-pack={pack.from} aria-label={pack.name}>
                <h4 className={cn(heading, "flex items-center justify-between gap-2")}>
                  <span className="min-w-0 truncate" dir="auto">{pack.name}</span>
                  <button
                    type="button"
                    aria-label={t("thread.stickerPack.removeNamed", { name: pack.name })}
                    title={t("thread.stickerPack.remove")}
                    onClick={() => void removePack(pack.id).then(() => toast(t("thread.stickerPack.removed")))}
                    className="hit-area relative -my-1 grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                  >
                    <Trash2 size={14} strokeWidth={1.9} />
                  </button>
                </h4>
                <div className={grid}>{cells.map((c) => cellButton(c, `a-${pack.id}-${c.ref}`))}</div>
              </section>
            ))}
            {STICKER_PACKS.map((p) => (
              <section key={p.id} data-section={p.id} aria-label={sectionName(p.id)}>
                <h4 className={heading}>{sectionName(p.id)}</h4>
                <div className={grid}>{p.stickers.map((s) => cellButton({ ref: s.id, pack: s, own: false }, s.id))}</div>
              </section>
            ))}
            {plusSection}
            <div aria-hidden className="h-3" />
          </>
        )}
      </div>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.div
            key={menu.cell.ref}
            data-sticker-menu
            role="menu"
            aria-label={menu.cell.pack ? stickerName(menu.cell.pack, t) : t("thread.sticker.yours")}
            onKeyDown={onMenuKey}
            className={cn(
              "menu-surface absolute z-10 w-[208px] -translate-x-1/2 rounded-[16px] p-1",
              !menu.below && "-translate-y-full",
            )}
            style={{ left: menu.x, top: menu.y }}
            initial={{ opacity: 0, transform: "scale(0.94)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{ opacity: 0, transform: "scale(0.96)", transition: { duration: 0.12 } }}
            transition={spring}
          >
            <MenuButton
              autoFocus
              icon={favourite ? HeartOff : Heart}
              label={favourite ? t("thread.sticker.removeFavourite") : t("thread.sticker.addFavourite")}
              onClick={() => {
                setFavourite(menu.cell.ref, !favourite);
                toast(favourite ? t("thread.sticker.unfavourited") : t("thread.sticker.favourited"));
                closeMenu(true);
              }}
            />
            {menu.cell.own && (
              <MenuButton
                danger
                icon={Trash2}
                label={t("thread.sticker.delete")}
                onClick={() => {
                  const id = pictureIdOf(menu.cell.ref);
                  closeMenu();
                  if (id) void removeOwnSticker(id).then(() => toast(t("thread.sticker.deleted")));
                }}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {plus && !plus.member && <PerkSheet perk={perk ? "stickers" : null} onClose={() => setPerk(false)} />}
    </div>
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
        "focus-inset flex w-full items-center gap-2.5 rounded-[12px] px-2.5 py-2 text-start text-[14px] font-medium transition-colors hover:bg-foreground/[0.06] focus-visible:bg-foreground/[0.08]",
        danger && "text-(--danger)",
      )}
    >
      <Icon size={17} strokeWidth={1.9} className="shrink-0" />
      {label}
    </button>
  );
}
