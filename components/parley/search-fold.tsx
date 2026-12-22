"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useIsSplit } from "./ui";
import { motionReduced, springCss } from "./spring-css";
import { tabMoves } from "./tab-moves";

// Searching on a phone, as an iPhone's search bar does it: tapping the field lifts it to the top of the screen while the title
// above slides up and fades, the list under it rising with it on the same curve as the keyboard comes up (back at its top, for
// the results, and with what steps aside for a search fading as the rest rises into its place), and Cancel slides in at the
// end of the field as the field draws in to make room. Cancel (or Escape, or leaving an empty field) puts it all back.
// Everything that moves is moved on the compositor: the new places are laid out at once, and each part glides from where it
// was (FLIP), so nothing below is laid out again frame after frame. On a computer the field just takes the typing.

// The curve and length of the lift: the same spring the blocks that fold away for it run on (ui.tsx, flipFold), so the field,
// the list under it and the shortcuts folding out of its way all land together, with nothing settling after the rest.
const LIFT = springCss(0.3, 0);
const CURVE = LIFT.easing;
const LONG = LIFT.duration;

// The field itself, not its row: the row gains the status bar's room as it lifts, and the field is what the eye follows.
const fieldOf = (row: HTMLElement | null) => row?.querySelector<HTMLElement>("[data-search-field]") ?? row;

// What scrolls under the field (the list): the first of the row's siblings marked data-search-moves that scrolls, or the
// page that scrolls inside one.
function listOf(row: HTMLElement | null): HTMLElement | null {
  for (const m of Array.from(row?.parentElement?.querySelectorAll<HTMLElement>(":scope > [data-search-moves]") ?? [])) {
    if (/auto|scroll/.test(getComputedStyle(m).overflowY)) return m;
    const inner = m.querySelector<HTMLElement>("[data-scroll-page], [data-page-scroll]");
    if (inner) return inner;
  }
  return null;
}

// The list as the field starts to move: how far it was scrolled, where each block in it stood, and the blocks that step aside
// for a search (data-search-aside: Calls' shortcuts and call link, Chats' tiles), where they stood in it.
type ListSnap = { list: HTMLElement; scrolled: number; at: Map<HTMLElement, number>; asides: Map<HTMLElement, number> };
function snapList(row: HTMLElement | null): ListSnap | null {
  const list = listOf(row);
  if (!list) return null;
  const top = list.getBoundingClientRect().top;
  const at = new Map<HTMLElement, number>();
  const asides = new Map<HTMLElement, number>();
  for (const el of Array.from(list.children) as HTMLElement[]) {
    const r = el.getBoundingClientRect();
    if (!r.height && !r.width) continue;
    at.set(el, r.top);
    if (el.matches("[data-search-aside]")) asides.set(el, r.top - top + list.scrollTop - (parseFloat(list.style.paddingTop) || 0));
  }
  return { list, scrolled: list.scrollTop, at, asides };
}

// The list's part of the lift, run once the new places are laid out. Lifting, the list starts at the top for the results
// (wherever it was scrolled to), and what steps aside for the search (data-search-aside, hidden by its screen as the search
// lifts) fades where it stood while what was under it rises into its place, on the field's own curve: one move, landing
// with the field, nothing settling after. Putting the search down, they come back and what is under them comes down to make
// room as they fade in. `shift` is how far the field (and everything that moves with it) has just been moved, so each block
// in the list is moved only by the rest. A list scrolled far down doesn't race back up through everything in it: what is at
// its top comes in fading, from a little below.
function moveList(snap: ListSnap, lifting: boolean, shift: number) {
  const { list } = snap;
  if (lifting && snap.scrolled > 0) list.scrollTop = 0;
  const far = lifting && snap.scrolled > list.clientHeight * 0.8;
  const going: HTMLElement[] = [];
  if (lifting && !far) {
    for (const [el, top] of snap.asides) {
      if (!el.matches("[data-aside-away]")) continue;
      el.setAttribute("data-aside-going", "");
      el.style.top = `${top}px`;
      going.push(el);
    }
    if (going.length && getComputedStyle(list).position === "static") {
      list.style.position = "relative";
      window.setTimeout(() => {
        if (!list.querySelector(":scope > [data-aside-going]")) list.style.position = "";
      }, LONG + 50);
    }
  }
  for (const el of Array.from(list.children) as HTMLElement[]) {
    const r = el.getBoundingClientRect();
    if (!r.height && !r.width) continue;
    const was = snap.at.get(el);
    if (far) {
      el.animate([{ opacity: 0, translate: "0 24px" }, { opacity: 1, translate: "0 0" }], { duration: LONG, easing: CURVE });
      continue;
    }
    if (going.includes(el)) {
      // Covered from its foot up by what rises into its place, exactly as fast (the same curve and distance), and fading as
      // it goes, so nothing of it shows through what passes over it and nothing of it is left at the end.
      const dy = (was ?? r.top) - r.top - shift;
      const slide = el.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], { duration: LONG, easing: CURVE });
      const cover = el.animate(
        [
          { clipPath: "inset(0 -48px 0 -48px)", opacity: 1 },
          { clipPath: `inset(0 -48px ${r.height}px -48px)`, opacity: 0 },
        ],
        { duration: LONG, easing: CURVE, fill: "forwards" },
      );
      cover.onfinish = () => {
        slide.cancel();
        el.removeAttribute("data-aside-going");
        el.style.top = "";
        cover.cancel();
      };
      continue;
    }
    if (was === undefined) {
      // Back from stepping aside: uncovered from its top down as what was under it comes down to make room, coming in as it is.
      if (!lifting && el.matches("[data-search-aside]"))
        el.animate(
          [
            { clipPath: `inset(0 -48px ${r.height}px -48px)`, opacity: 0 },
            { clipPath: "inset(0 -48px 0 -48px)", opacity: 1 },
          ],
          { duration: LONG, easing: CURVE },
        );
      continue;
    }
    const dy = was - r.top - shift;
    if (Math.abs(dy) >= 0.5) el.animate([{ translate: `0 ${dy}px` }, { translate: "0 0" }], { duration: LONG, easing: CURVE, composite: "add" });
  }
}

// Typing keeps the results starting at the top: a list scrolled down among the last results goes back to the top for the next.
function listToTop(row: HTMLElement | null) {
  const list = listOf(row);
  if (list && list.scrollTop > 0) list.scrollTop = 0;
}

export type SearchFold = {
  // Lifted (a phone only).
  on: boolean;
  enter: () => void;
  leave: () => void;
  // The field's row; what moves with it are its siblings marked data-search-moves.
  bar: RefObject<HTMLDivElement | null>;
  // The title row that folds away above it.
  title: RefObject<HTMLDivElement | null>;
};

export function useSearchFold(): SearchFold {
  const split = useIsSplit();
  const [lifted, setLifted] = useState(false);
  const on = lifted && !split;
  const bar = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const from = useRef<number | null>(null);
  const snap = useRef<ListSnap | null>(null);
  // When the places above were taken. The move runs in the commit right after; a commit held back (the screen hidden by a tab
  // change before it was drawn, React then drawing it as the screen comes back) is far later, and its old places would send
  // the list sliding from where it stood back then (Calls: search, Cancel, Settings and straight back).
  const takenAt = useRef({ at: 0, moves: 0 });
  const change = useCallback(
    (next: boolean) => {
      if (split) return;
      // Where the field is now, so it can glide from here once the new places are laid out, and the list under it.
      from.current = fieldOf(bar.current)?.getBoundingClientRect().top ?? null;
      snap.current = snapList(bar.current);
      takenAt.current = { at: performance.now(), moves: tabMoves() };
      setLifted(next);
    },
    [split],
  );
  const enter = useCallback(() => change(true), [change]);
  const leave = useCallback(() => change(false), [change]);
  useLayoutEffect(() => {
    const start = from.current;
    const list = snap.current;
    from.current = null;
    snap.current = null;
    const row = bar.current;
    if (start === null || !row) return;
    // Held back (see takenAt): the new places simply stand, as they would have long since.
    if (tabMoves() !== takenAt.current.moves || performance.now() - takenAt.current.at > 900) {
      if (on && list && list.scrolled > 0) list.list.scrollTop = 0;
      return;
    }
    if (motionReduced()) {
      if (on && list && list.scrolled > 0) list.list.scrollTop = 0;
      return;
    }
    const shift = start - (fieldOf(row) ?? row).getBoundingClientRect().top;
    if (list) moveList(list, on, shift);
    if (Math.abs(shift) < 0.5) return;
    const movers = [row, ...Array.from(row.parentElement?.querySelectorAll<HTMLElement>(":scope > [data-search-moves]") ?? [])].filter((el, i, all) => all.indexOf(el) === i);
    for (const el of movers) el.animate([{ transform: `translateY(${shift}px)` }, { transform: "translateY(0px)" }], { duration: LONG, easing: CURVE });
    // The title goes up (or comes down) with the field, by as much and on the same curve, fading as it goes, so the field never
    // passes over it: the two stay one above the other the whole way, as an iPhone's large title and search bar do.
    const head = title.current?.firstElementChild as HTMLElement | null;
    if (head) {
      head.animate(on ? [{ transform: "translateY(0px)" }, { transform: `translateY(${-shift}px)` }] : [{ transform: `translateY(${shift}px)` }, { transform: "translateY(0px)" }], { duration: LONG, easing: CURVE });
      // Faded over the same time and curve as everything else that moves (the field, Cancel, the list), so nothing arrives early.
      head.animate(on ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], { duration: LONG, easing: CURVE });
    }
  }, [on]);
  return { on, enter, leave, bar, title };
}

// The title row, folded away while the search is lifted: it keeps no room, can't be pressed, and is out of the reader's view.
export function FoldTitle({ fold, children }: { fold: SearchFold; children: ReactNode }) {
  return <FoldTitleView on={fold.on} titleRef={fold.title}>{children}</FoldTitleView>;
}
function FoldTitleView({ on, titleRef, children }: { on: boolean; titleRef: RefObject<HTMLDivElement | null>; children: ReactNode }) {
  return (
    <div ref={titleRef} className={cn("relative shrink-0", on && "pointer-events-none h-0 [&>*]:opacity-0")} inert={on || undefined} aria-hidden={on || undefined}>
      {children}
    </div>
  );
}

// The field itself, with Cancel beside it while it is lifted. `className` pads its row.
type BarProps = {
  value: string;
  onValue: (v: string) => void;
  placeholder: string;
  label?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  className?: string;
  autoFocus?: boolean;
  // The room above the lifted field: the status bar's on a screen, a little in a sheet.
  liftPad?: string;
  // Stays put when the list scrolls (a sheet whose field takes the title's place).
  stays?: boolean;
  // What stands beside a search key at rest (the list's filters): the field is then only a round key, and opened it stretches
  // across as the filters fold up into its close.
  filters?: ReactNode;
  // Room kept at the field's end while it isn't lifted (a sheet's close beside it, once its title has tucked away).
  reserve?: number;
};
// The field under a phone's large title goes away as an iPhone's does: it is part of what scrolls. The list runs up under the
// row with the row's height as room at its top, and the row moves with the list's own scrolling for just that height, slipping
// under the title, so the first thing a scroll does is take the search away, and only a list back at its top brings it back.
// There is nothing to be in the wrong state: where the row stands is only ever where the list is. Let go halfway, it settles
// one way or the other. A computer keeps it there.
function useScrollsAway(row: RefObject<HTMLDivElement | null>, live: boolean) {
  useLayoutEffect(() => {
    const el = row.current;
    const list = listOf(el);
    const under = el?.parentElement?.querySelector<HTMLElement>(":scope > [data-search-moves]");
    if (!live || !el || !list || !under) return;
    let height = 0;
    let settle = 0;
    let touching = false;
    const place = () => {
      const s = Math.min(list.scrollTop, height);
      el.style.transform = s ? `translate3d(0, ${-s}px, 0)` : "";
      el.style.clipPath = s > 0 ? `inset(${s}px 0 -20px 0)` : "";
      el.style.opacity = s > 0 ? String(Math.max(0, 1 - (s / height) * 1.25)) : "";
      el.style.pointerEvents = s > height * 0.6 ? "none" : "";
      el.inert = height > 0 && s >= height;
    };
    const measure = () => {
      if (!el.offsetHeight) return;
      height = el.offsetHeight;
      under.style.marginTop = `${-height}px`;
      list.style.paddingTop = `${height}px`;
      list.style.scrollPaddingTop = `${height}px`;
      place();
    };
    const rest = () => {
      const s = list.scrollTop;
      if (touching || s <= 0 || s >= height) return;
      list.scrollTo({ top: s > height / 2 ? height : 0, behavior: motionReduced() ? "auto" : "smooth" });
    };
    const onScroll = () => {
      place();
      window.clearTimeout(settle);
      settle = window.setTimeout(rest, 110);
    };
    const down = () => {
      touching = true;
    };
    const up = () => {
      touching = false;
      window.clearTimeout(settle);
      settle = window.setTimeout(rest, 110);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    list.addEventListener("scroll", onScroll, { passive: true });
    list.addEventListener("touchstart", down, { passive: true });
    list.addEventListener("touchend", up, { passive: true });
    list.addEventListener("touchcancel", up, { passive: true });
    return () => {
      ro.disconnect();
      window.clearTimeout(settle);
      list.removeEventListener("scroll", onScroll);
      list.removeEventListener("touchstart", down);
      list.removeEventListener("touchend", up);
      list.removeEventListener("touchcancel", up);
      under.style.marginTop = "";
      list.style.paddingTop = "";
      list.style.scrollPaddingTop = "";
      el.style.transform = el.style.clipPath = el.style.opacity = el.style.pointerEvents = "";
      el.inert = false;
    };
  }, [live, row]);
}

export function SearchBar({ fold, ...rest }: BarProps & { fold: SearchFold }) {
  return <SearchBarView {...rest} on={fold.on} onLift={fold.enter} onDrop={fold.leave} rowRef={fold.bar} />;
}
function SearchBarView({
  on,
  onLift,
  onDrop,
  rowRef,
  value,
  onValue,
  placeholder,
  label,
  inputRef,
  onKeyDown,
  className,
  autoFocus,
  liftPad = "pt-[calc(env(safe-area-inset-top)+8px)]",
  reserve = 0,
  stays = false,
  filters,
}: BarProps & { on: boolean; onLift: () => void; onDrop: () => void; rowRef: RefObject<HTMLDivElement | null> }) {
  const { t, dir } = useI18n();
  const own = useRef<HTMLInputElement>(null);
  const field = inputRef ?? own;
  const cancel = useRef<HTMLButtonElement>(null);
  const [room, setRoom] = useState(0);
  // Cancel's width in this language, so the field draws in by just that much.
  useLayoutEffect(() => {
    const el = cancel.current;
    if (el) setRoom(el.offsetWidth + 10);
  }, [t]);
  // An empty field left (the keyboard put away, a tap elsewhere) puts the search down; one with words in it stays up.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  });
  // A computer's field opens too, though nothing lifts there.
  const [typing, setTyping] = useState(false);
  const leaveSoon = () =>
    window.setTimeout(() => {
      if (!latest.current && document.activeElement !== field.current) {
        setTyping(false);
        onDrop();
      }
    }, 140);
  const stop = () => {
    onValue("");
    setTyping(false);
    field.current?.blur();
    onDrop();
  };
  const split = useIsSplit();
  useScrollsAway(rowRef, !split && !on && !value && !stays);
  const morphs = filters !== undefined;
  const open = !morphs || on || typing || !!value;
  return (
    <div ref={rowRef} className={cn("relative z-[1] shrink-0", className, on && liftPad)}>
      <div className={cn("relative flex items-center overflow-x-clip [overflow-clip-margin:4px]", morphs && "search-morph gap-2 [overflow-clip-margin:14px]")} data-search-open={morphs ? (open ? "true" : "false") : undefined}>
        <label
          data-search-field
          className={cn("search-field flex h-11 min-w-0 items-center gap-2.5 rounded-full", morphs ? "search-morph-field relative shrink-0 overflow-hidden" : "flex-1 px-4")}
          style={morphs ? undefined : { marginInlineEnd: on ? room : reserve, transition: `margin ${LONG}ms ${CURVE}` }}
        >
          <Search size={morphs ? 19 : 17} strokeWidth={morphs ? 1.9 : 2} className={cn("shrink-0", morphs ? "search-morph-mark" : "text-muted-foreground")} />
          <input
            ref={field}
            value={value}
            onChange={(e) => {
              if (on) listToTop(rowRef.current);
              onValue(e.target.value);
            }}
            onFocus={() => {
              setTyping(true);
              onLift();
            }}
            onBlur={leaveSoon}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                stop();
                return;
              }
              onKeyDown?.(e);
            }}
            placeholder={placeholder}
            aria-label={label ?? placeholder}
            enterKeyHint="search"
            autoComplete="off"
            autoFocus={autoFocus}
            className={cn("min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground", morphs && "search-morph-input")}
          />
          <AnimatePresence>
            {value && (
              <motion.button
                type="button"
                initial={{ opacity: 0, transform: "scale(0.6)" }}
                animate={{ opacity: 1, transform: "scale(1)" }}
                exit={{ opacity: 0, transform: "scale(0.6)" }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                aria-label={t("chats.search.clear")}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => {
                  onValue("");
                  field.current?.focus();
                }}
                className="hit-area relative -me-2 grid size-8 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground active:scale-90"
              >
                <X size={20} strokeWidth={2} />
              </motion.button>
            )}
          </AnimatePresence>
        </label>
        {morphs && (
          <div className="search-morph-rest glass relative h-11 min-w-0 overflow-hidden rounded-full">
            <div className="search-morph-filters h-full" inert={open || undefined}>
              {filters}
            </div>
            <button
              type="button"
              aria-label={t("common.cancel")}
              tabIndex={open ? 0 : -1}
              aria-hidden={!open || undefined}
              onPointerDown={(e) => e.preventDefault()}
              onClick={stop}
              className="search-morph-close absolute inset-0 grid place-items-center"
            >
              <X size={20} strokeWidth={2.1} />
            </button>
          </div>
        )}
        {/* Pressing it keeps the field's focus until its own click, so the field doesn't put itself down first and slide the
            button away from under the finger. */}
        {!morphs && <button
          ref={cancel}
          type="button"
          tabIndex={on ? 0 : -1}
          aria-hidden={!on || undefined}
          onPointerDown={(e) => e.preventDefault()}
          onClick={stop}
          // It rides on the field's own end: as the field draws in by just its width, it comes in from the edge beside it, on the
          // same curve, and goes back out the same way.
          className={cn("absolute end-0 h-11 px-0.5 text-[16px] font-medium whitespace-nowrap text-foreground split:hidden", !on && "pointer-events-none")}
          style={{ transform: `translateX(${on ? 0 : (dir === "rtl" ? -1 : 1) * (room + 6)}px)`, opacity: on ? 1 : 0, transition: `transform ${LONG}ms ${CURVE}, opacity ${LONG}ms ${CURVE}` }}
        >
          {t("common.cancel")}
        </button>}
      </div>
    </div>
  );
}
