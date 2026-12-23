"use client";

import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, useIsPresent } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { IconButton, Sheet, SheetLive, useIsDesktop, useIsComputer, useLayer, useMounted, usePrefersReducedMotion } from "./ui";
import { settleSpring, spring } from "./motion";

// Parley's own date picker, drawn the same in every browser. A phone gets it as a sheet from the bottom of the screen; a
// computer gets it as a card under the button that opened it. Inside, a month at a time (swiped or stepped), and the month's
// name opens the years, then the months of the year picked, so a date long ago (a birthday) is three taps away.
// Dates go in and out as "YYYY-MM-DD", in local time.

type Iso = string;
type View = "days" | "months" | "years";

const pad = (n: number) => String(n).padStart(2, "0");
export const isoOf = (d: Date): Iso => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function dateOf(iso: Iso | undefined): Date | null {
  const m = iso ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso) : null;
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}
const monthKey = (d: Date) => d.getFullYear() * 12 + d.getMonth();
const fromKey = (k: number) => new Date(Math.floor(k / 12), k % 12, 1);

// The day a week starts on in the person's locale (1 Monday … 7 Sunday), from Intl where the browser knows it.
function firstWeekday(locale: string): number {
  try {
    const loc = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const info = loc.getWeekInfo?.() ?? loc.weekInfo;
    if (info?.firstDay) return info.firstDay;
  } catch {
    // An older browser: the usual answer below.
  }
  return /^en(-US)?$/i.test(locale) || /-(US|CA|BR|IN|JP)$/i.test(locale) || locale === "pt" ? 7 : 1;
}

// The calendar itself, for a page or a sheet of its own (a call reminder's date sits in a sheet already, so it opens there).
export function Calendar({
  value,
  min,
  max,
  start,
  startView = "days",
  onPick,
  className,
}: {
  value: Iso;
  min?: Iso;
  max?: Iso;
  // The month shown first when there is no date yet.
  start?: Iso;
  startView?: View;
  onPick: (iso: Iso) => void;
  className?: string;
}) {
  const { t, locale, format, dir } = useI18n();
  // A finger (a phone's or a tablet's) turns the month with a swipe; a mouse has the arrows.
  const desktop = useIsComputer();
  const still = usePrefersReducedMotion();
  const chosen = dateOf(value);
  const lo = dateOf(min);
  const hi = dateOf(max);
  const [today] = useState(() => isoOf(new Date()));
  const [month, setMonth] = useState(() => monthKey(chosen ?? dateOf(start) ?? new Date()));
  const [view, setView] = useState<View>(startView);
  // Which way the month moved, for the slide: 1 on to a later month, -1 back.
  const [way, setWay] = useState(1);
  // A day moved to with the arrow keys in another month: it takes focus once that month is drawn.
  const focusNext = useRef<Iso | null>(null);
  // The calendar, to find a day in by its date (the month on its way out may still be on screen beside the new one).
  const grid = useRef<HTMLDivElement>(null);
  const loKey = lo ? monthKey(lo) : -Infinity;
  const hiKey = hi ? monthKey(hi) : Infinity;
  const go = (to: number) => {
    const next = Math.min(hiKey, Math.max(loKey, to));
    if (next === month) return;
    setWay(next > month ? 1 : -1);
    setMonth(next);
  };

  const shown = fromKey(month);
  const first = firstWeekday(locale);
  const fmt = useMemo(
    () => ({
      title: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      head: new Intl.DateTimeFormat(locale, { weekday: "narrow" }),
      long: new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      monthShort: new Intl.DateTimeFormat(locale, { month: "short" }),
      year: new Intl.NumberFormat(locale, { useGrouping: false }),
    }),
    [locale],
  );
  // Jan 4 2026 is a Sunday: weekday n (1 Monday … 7 Sunday) is Jan 4 + n.
  const heads = Array.from({ length: 7 }, (_, i) => fmt.head.format(new Date(2026, 0, 4 + (((first - 1 + i) % 7) + 1))));
  const lead = (shown.getDay() + 7 - (first % 7)) % 7;
  const daysIn = new Date(shown.getFullYear(), shown.getMonth() + 1, 0).getDate();
  // Always six weeks, so the card keeps its height from month to month.
  const cells = Array.from({ length: 42 }, (_, i) => {
    const n = i - lead + 1;
    return n >= 1 && n <= daysIn ? new Date(shown.getFullYear(), shown.getMonth(), n) : null;
  });
  const outside = (d: Date) => (lo !== null && d < lo) || (hi !== null && d > hi);
  const chosenHere = chosen !== null && monthKey(chosen) === month;
  const todayHere = monthKey(dateOf(today) ?? new Date()) === month;

  useLayoutEffect(() => {
    const day = focusNext.current;
    if (!day) return;
    focusNext.current = null;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)?.focus({ preventScroll: true });
  }, [month]);

  const onGridKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const at = dateOf((e.target as HTMLElement).dataset?.day);
    if (!at) return;
    const rtl = dir === "rtl" ? -1 : 1;
    const step =
      e.key === "ArrowRight" ? rtl : e.key === "ArrowLeft" ? -rtl : e.key === "ArrowDown" ? 7 : e.key === "ArrowUp" ? -7 : e.key === "PageDown" ? 0 : e.key === "PageUp" ? 0 : null;
    if (step === null) return;
    e.preventDefault();
    const next = new Date(at);
    if (e.key === "PageDown") next.setMonth(next.getMonth() + 1);
    else if (e.key === "PageUp") next.setMonth(next.getMonth() - 1);
    else next.setDate(next.getDate() + step);
    if (outside(next)) return;
    if (monthKey(next) !== month) {
      focusNext.current = isoOf(next);
      go(monthKey(next));
    } else grid.current?.querySelector<HTMLButtonElement>(`[data-day="${isoOf(next)}"]`)?.focus({ preventScroll: true });
  };

  const slide = still ? 0 : 56;
  const turn = still ? { duration: 0.12 } : settleSpring;
  const s = dir === "rtl" ? -1 : 1;

  return (
    <div ref={grid} className={cn("select-none", className)}>
      <div className="flex items-center gap-1 px-1 pb-1.5">
        <button
          type="button"
          aria-expanded={view !== "days"}
          onClick={() => setView((v) => (v === "days" ? "years" : "days"))}
          className="focus-light flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[15.5px] font-semibold tracking-[-0.01em] transition-colors hover:bg-foreground/[0.065]"
        >
          <span className="truncate" aria-live="polite">
            {view === "days" ? fmt.title.format(shown) : fmt.year.format(shown.getFullYear())}
          </span>
          <ChevronDown size={16} strokeWidth={2.2} aria-hidden className={cn("shrink-0 text-muted-foreground transition-transform duration-200", view !== "days" && "rotate-180")} />
        </button>
        <span className="flex-1" />
        <div className={cn("flex items-center gap-0.5 transition-opacity duration-150", view !== "days" && "pointer-events-none opacity-0")}>
          <IconButton label={t("thread.schedule.prevMonth")} icon={ChevronLeft} mirror tone="ghost" size="sm" disabled={month <= loKey} onClick={() => go(month - 1)} />
          <IconButton label={t("thread.schedule.nextMonth")} icon={ChevronRight} mirror tone="ghost" size="sm" disabled={month >= hiKey} onClick={() => go(month + 1)} />
        </div>
      </div>

      <div className="relative h-[300px] overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          {view === "days" ? (
            <motion.div key="days" initial={{ opacity: 0, transform: "scale(0.98)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.98)" }} transition={turn} className="absolute inset-0">
              <div className="grid grid-cols-7 text-center" aria-hidden>
                {heads.map((h, i) => (
                  <span key={i} className="py-1.5 text-[11.5px] font-semibold text-muted-foreground">
                    {h}
                  </span>
                ))}
              </div>
              <div className="relative">
                <AnimatePresence initial={false} mode="popLayout" custom={way}>
                  <motion.div
                    key={month}
                    custom={way}
                    variants={{
                      enter: (w: number) => ({ x: w * slide * s, opacity: 0 }),
                      center: { x: 0, opacity: 1 },
                      leave: (w: number) => ({ x: -w * slide * s, opacity: 0 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="leave"
                    transition={turn}
                    role="grid"
                    aria-label={fmt.title.format(shown)}
                    onKeyDown={onGridKey}
                    // A finger turns the month with a swipe across the days.
                    drag={desktop ? false : "x"}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.3}
                    dragSnapToOrigin
                    onDragEnd={(_, info) => {
                      const by = info.offset.x * s;
                      if (by < -48 || info.velocity.x * s < -500) go(month + 1);
                      else if (by > 48 || info.velocity.x * s > 500) go(month - 1);
                    }}
                    className="grid touch-pan-y grid-cols-7 gap-y-0.5"
                  >
                    {cells.map((d, i) => {
                      if (!d) return <span key={`b-${i}`} className="h-10" />;
                      const iso = isoOf(d);
                      const on = iso === value;
                      const off = outside(d);
                      const isToday = iso === today;
                      // One day in the month takes Tab: the chosen one, else today, else the first.
                      const tabStop = chosenHere ? on : todayHere ? isToday : d.getDate() === 1;
                      return (
                        <span key={iso} className="grid place-items-center">
                          <button
                            type="button"
                            data-day={iso}
                            disabled={off}
                            tabIndex={tabStop ? 0 : -1}
                            aria-pressed={on}
                            aria-label={fmt.long.format(d)}
                            aria-current={isToday ? "date" : undefined}
                            onClick={() => onPick(iso)}
                            className={cn(
                              "focus-light relative grid size-10 place-items-center rounded-full text-[15px] tabular-nums transition-[background-color,color,transform] duration-150 active:scale-[0.92] disabled:pointer-events-none",
                              on ? "font-semibold text-(--metal-text)" : off ? "text-muted-foreground/35" : "hover:bg-foreground/[0.07]",
                              isToday && !on && "font-semibold text-(--fresh)",
                            )}
                          >
                            {on && <motion.span layoutId="calendar-day" aria-hidden className="metal absolute inset-0 rounded-full" transition={still ? { duration: 0 } : spring} />}
                            <span className="relative">{format.number(d.getDate())}</span>
                          </button>
                        </span>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          ) : view === "years" ? (
            <motion.div key="years" initial={{ opacity: 0, transform: "scale(1.02)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(1.02)" }} transition={turn} className="absolute inset-0">
              <Years
                from={lo ? lo.getFullYear() : new Date().getFullYear() - 120}
                to={hi ? hi.getFullYear() : new Date().getFullYear() + 10}
                current={shown.getFullYear()}
                show={(y) => fmt.year.format(y)}
                onPick={(y) => {
                  setMonth(Math.min(hiKey, Math.max(loKey, y * 12 + shown.getMonth())));
                  setView("months");
                }}
              />
            </motion.div>
          ) : (
            <motion.div key="months" initial={{ opacity: 0, transform: "scale(1.02)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.98)" }} transition={turn} className="absolute inset-0 grid grid-cols-3 content-start gap-2 px-1 pt-2">
              {Array.from({ length: 12 }, (_, m) => {
                const key = shown.getFullYear() * 12 + m;
                const off = key < loKey || key > hiKey;
                const on = chosen ? monthKey(chosen) === key : key === month;
                return (
                  <button
                    key={m}
                    type="button"
                    disabled={off}
                    onClick={() => {
                      setWay(key >= month ? 1 : -1);
                      setMonth(key);
                      setView("days");
                    }}
                    className={cn(
                      "focus-light h-14 rounded-2xl text-[15px] font-medium capitalize transition-[background-color,transform] duration-150 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-35",
                      on ? "metal font-semibold" : "bg-foreground/[0.045] hover:bg-foreground/[0.08]",
                    )}
                  >
                    {fmt.monthShort.format(new Date(2026, m, 1))}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Every year that can be picked, four across, opening on the one shown in the middle of the list.
function Years({ from, to, current, show, onPick }: { from: number; to: number; current: number; show: (y: number) => string; onPick: (y: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const years = useMemo(() => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i), [from, to]);
  useLayoutEffect(() => {
    const el = box.current?.querySelector<HTMLElement>(`[data-year="${current}"]`);
    const root = box.current;
    if (el && root) root.scrollTop = el.offsetTop - root.clientHeight / 2 + el.offsetHeight / 2;
    // Only as the years open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={box} className="no-scrollbar relative h-full overflow-y-auto overscroll-contain px-1 pt-1 pb-2 [mask-image:linear-gradient(to_bottom,transparent,black_18px,black_calc(100%-18px),transparent)]">
      <div className="grid grid-cols-4 gap-2">
        {years.map((y) => (
          <button
            key={y}
            type="button"
            data-year={y}
            onClick={() => onPick(y)}
            className={cn(
              "focus-light h-11 rounded-full text-[15px] tabular-nums transition-[background-color,transform] duration-150 active:scale-[0.96]",
              y === current ? "metal font-semibold" : "hover:bg-foreground/[0.07]",
            )}
          >
            {show(y)}
          </button>
        ))}
      </div>
    </div>
  );
}

// The picker over the page: a sheet on a phone, a card under the button on a computer. Picking a day closes it a moment
// later, once the day has been seen to light.
export function DatePicker({
  open,
  onClose,
  anchor,
  title,
  value,
  min,
  max,
  start,
  startView,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  anchor: RefObject<HTMLElement | null>;
  title: string;
  value: Iso;
  min?: Iso;
  max?: Iso;
  start?: Iso;
  startView?: View;
  onPick: (iso: Iso) => void;
}) {
  const desktop = useIsDesktop();
  const [picked, setPicked] = useState(value);
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) setPicked(value);
  }
  const closing = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(closing.current), []);
  const pick = (iso: Iso) => {
    setPicked(iso);
    onPick(iso);
    window.clearTimeout(closing.current);
    closing.current = window.setTimeout(onClose, 220);
  };
  const body = <Calendar value={picked} min={min} max={max} start={start} startView={value ? "days" : startView} onPick={pick} />;
  if (!desktop)
    return (
      // Over everything, as the screen it opens from can itself be over the app (adding an account).
      <Sheet open={open} onClose={onClose} title={title} layer="z-[70]">
        <div className="px-3 pb-5">{body}</div>
      </Sheet>
    );
  return (
    <Popover open={open} onClose={onClose} anchor={anchor} title={title} width={CARD_W} height={CARD_H}>
      {body}
    </Popover>
  );
}

// A card under its button (above it, where there is no room below), at its end edge, as a computer's own pickers open. Also
// the time picker's card (time-field.tsx), on a phone too: it is small, and often opens from inside a sheet.
// It floats over everything, the sheet it was opened from included. Only one is ever open: opening one closes any other, and a
// press on another picker's button (data-popover-anchor) while one is open goes straight to that one. It closes as the sheet
// it was opened from starts to go.
let openCard: { close: () => void } | null = null;
export function Popover({ open, onClose, anchor, title, width, height, children }: { open: boolean; onClose: () => void; anchor: RefObject<HTMLElement | null>; title: string; width: number; height: number; children: ReactNode }) {
  const mounted = useMounted();
  const live = useContext(SheetLive);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    if (open && !live) close.current();
  }, [open, live]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && live && (
        <PopoverCard key="card" onClose={onClose} anchor={anchor} title={title} width={width} height={height}>
          {children}
        </PopoverCard>
      )}
    </AnimatePresence>,
    document.body,
  );
}

const GAP = 12;
// A card's outline, 26 round, with a tip 11 high that flows out of its edge at `x` (none: no tip), on its foot when `up`; `y`: how
// far down the box it is drawn in the card starts.
function cardOutline(w: number, h: number, x: number | null, up: boolean, y = 0): string {
  const r = 26;
  const b = y + h;
  const at = x === null ? 0 : Math.max(r + 14, Math.min(w - r - 14, x));
  const head = x !== null && !up ? `H${at - 14}C${at - 7} ${y} ${at - 5} ${y - 11} ${at} ${y - 11}C${at + 5} ${y - 11} ${at + 7} ${y} ${at + 14} ${y}` : "";
  const foot = x !== null && up ? `H${at + 14}C${at + 7} ${b} ${at + 5} ${b + 11} ${at} ${b + 11}C${at - 5} ${b + 11} ${at - 7} ${b} ${at - 14} ${b}` : "";
  return `M${r} ${y}${head}H${w - r}A${r} ${r} 0 0 1 ${w} ${y + r}V${b - r}A${r} ${r} 0 0 1 ${w - r} ${b}${foot}H${r}A${r} ${r} 0 0 1 0 ${b - r}V${y + r}A${r} ${r} 0 0 1 ${r} ${y}Z`;
}

const CARD_W = 340;
const CARD_H = 392;

// The click that ends a press which has already done its work (closed a card) on `el`, dropped. Gone after a moment either way.
export function swallowClickOn(el: HTMLElement) {
  const drop = (e: MouseEvent) => {
    if (!(e.target instanceof Node) || !el.contains(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    window.removeEventListener("click", drop, true);
  };
  window.addEventListener("click", drop, true);
  window.setTimeout(() => window.removeEventListener("click", drop, true), 700);
}

function PopoverCard({ onClose, anchor, title, width: CARD_W, height: CARD_H, children }: { onClose: () => void; anchor: RefObject<HTMLElement | null>; title: string; width: number; height: number; children: ReactNode }) {
  const card = useRef<HTMLDivElement>(null);
  const { dir } = useI18n();
  useLayer(true, onClose, card);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });
  // The one open card: another one still up closes as this one opens. A card already on its way out (closed by a press on
  // another picker's button, which opens that one next) is no longer the open one: closing it again would run its onClose
  // after the next card had opened, and a form that keeps one "which is open" (Schedule a call's day and time) shut the new
  // card with the old one's close.
  const me = useRef({ close: () => closeRef.current() });
  const present = useIsPresent();
  useEffect(() => {
    const mine = me.current;
    if (!present) {
      if (openCard === mine) openCard = null;
      return;
    }
    const other = openCard;
    openCard = mine;
    if (other && other !== mine) other.close();
    return () => {
      if (openCard === mine) openCard = null;
    };
  }, [present]);
  // A press outside closes it; on another picker's button, that one opens in its place in the same press.
  const outside = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const shade = e.currentTarget;
    const under = document.elementsFromPoint(e.clientX, e.clientY).find((el) => el !== shade && !shade.contains(el));
    const next = under instanceof HTMLElement ? under.closest<HTMLElement>("[data-popover-anchor]") : null;
    if (openCard === me.current) openCard = null;
    onClose();
    // A press on this card's own button closes it, and that is all: the shade lets presses through as it goes, so the tap's
    // click would land on the button and open the card again (a second tap on Schedule a call's day closed it and it came
    // straight back).
    const own = anchor.current;
    if (own && under instanceof Node && own.contains(under)) swallowClickOn(own);
    if (next && next !== anchor.current && !next.matches(":disabled")) {
      e.preventDefault();
      requestAnimationFrame(() => next.click());
    }
  };
  const [at] = useState(() => {
    const r = anchor.current?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (!r) return { left: Math.max(12, (vw - CARD_W) / 2), top: Math.max(12, (vh - CARD_H) / 2), up: false, ox: CARD_W / 2, foot: 0, tip: false };
    const up = r.bottom + GAP + CARD_H > vh - 12 && r.top - GAP - CARD_H > 12;
    const edge = dir === "rtl" ? r.left : r.right - CARD_W;
    const left = Math.max(12, Math.min(vw - CARD_W - 12, edge));
    // It grows out of its button: from the button's middle, on the side the button is.
    const ox = Math.max(16, Math.min(Math.min(CARD_W, vw - 24) - 16, r.left + r.width / 2 - left));
    const top = Math.min(vh - CARD_H - 12, r.bottom + GAP);
    // Over its own button there is nothing for a tip to point at.
    return { left, top, up, ox, foot: vh - r.top + GAP, tip: up || top >= r.bottom + GAP - 1 };
  });
  // The card and the tip that points at its button are one piece of glass, cut to one outline (as the Android app's Popover.kt).
  const pane = useRef<HTMLDivElement>(null);
  const lines = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const el = card.current;
    if (!el) return;
    const cut = () => {
      const d = cardOutline(el.offsetWidth, el.offsetHeight, at.tip ? at.ox : null, at.up);
      // The pane reaches past the card at both ends, as a pane paints nothing outside its own box and the tip stands out of it.
      if (pane.current) pane.current.style.clipPath = `path("${cardOutline(el.offsetWidth, el.offsetHeight, at.tip ? at.ox : null, at.up, GAP)}")`;
      lines.current?.querySelectorAll("path").forEach((p) => p.setAttribute("d", d));
    };
    cut();
    const sizes = new ResizeObserver(cut);
    sizes.observe(el);
    return () => sizes.disconnect();
  }, [at]);
  const seen = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };
  return (
    // On its way out it lets presses through, so the next one lands on what is under it.
    <div className={cn("fixed inset-0 z-[300]", !present && "pointer-events-none")} onPointerDown={outside}>
      <motion.div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        data-date-picker
        // From its button's middle, 0.16 of its size, on a spring of 0.38 s with a little give; what is in it comes in once the
        // glass is nearly there (react/panel-transition.ts of @moerat/liquid-glass, MIT).
        initial={{ transform: "scale(0.16)" }}
        animate={{ transform: "scale(1)", transition: { type: "spring", visualDuration: 0.32, bounce: 0.18 } }}
        exit={{ transform: "scale(0.16)", transition: { type: "spring", visualDuration: 0.22, bounce: 0 } }}
        style={{ left: at.left, ...(at.up ? { bottom: at.foot } : { top: at.top }), width: Math.min(CARD_W, window.innerWidth - 24), transformOrigin: `${at.ox}px ${at.up ? `calc(100% + ${GAP}px)` : `-${GAP}px`}` }}
        className="absolute p-3 outline-none"
      >
        <motion.div aria-hidden className="pointer-events-none absolute inset-0" {...seen} transition={{ duration: 0.12 }}>
          <svg ref={lines} className="absolute inset-0 size-full overflow-visible">
            <filter id="popover-out" filterUnits="userSpaceOnUse" x="-60" y="-60" width="520" height="620">
              <feGaussianBlur in="SourceAlpha" stdDeviation="18" />
              <feOffset dy="10" />
              <feComposite in2="SourceAlpha" operator="out" />
              <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.2 0" />
            </filter>
            <path fill="#000" filter="url(#popover-out)" />
            <path className="menu-melt-edge" />
          </svg>
        </motion.div>
        <motion.div ref={pane} aria-hidden className="menu-melt-glass" style={{ inset: `${-GAP}px 0` }} {...seen} transition={{ duration: 0.12 }} />
        <motion.div className="relative" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.16, delay: 0.1 } }} exit={{ opacity: 0, transition: { duration: 0.08 } }}>
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}
