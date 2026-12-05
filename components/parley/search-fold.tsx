"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { useIsSplit } from "./ui";
import { motionReduced, springCss } from "./spring-css";

// Searching on a phone, as an iPhone's search bar does it: tapping the field lifts it to the top of the screen while the title
// above slides up and fades, the list under it rising with it on the same curve as the keyboard comes up, and Cancel slides in
// at the end of the field as the field draws in to make room. Cancel (or Escape, or leaving an empty field) puts it all back.
// Everything that moves is moved on the compositor: the new places are laid out at once, and each part glides from where it
// was (FLIP), so nothing below is laid out again frame after frame. On a computer the field just takes the typing.

// The curve and length of the lift: the same spring the blocks that fold away for it run on (ui.tsx, flipFold), so the field,
// the list under it and the shortcuts folding out of its way all land together, with nothing settling after the rest.
const LIFT = springCss(0.3, 0);
const CURVE = LIFT.easing;
const LONG = LIFT.duration;

// The field itself, not its row: the row gains the status bar's room as it lifts, and the field is what the eye follows.
const fieldOf = (row: HTMLElement | null) => row?.querySelector<HTMLElement>("[data-search-field]") ?? row;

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
  const change = useCallback(
    (next: boolean) => {
      if (split) return;
      // Where the field is now, so it can glide from here once the new places are laid out.
      from.current = fieldOf(bar.current)?.getBoundingClientRect().top ?? null;
      setLifted(next);
    },
    [split],
  );
  const enter = useCallback(() => change(true), [change]);
  const leave = useCallback(() => change(false), [change]);
  useLayoutEffect(() => {
    const start = from.current;
    from.current = null;
    const row = bar.current;
    if (start === null || !row || motionReduced()) return;
    const shift = start - (fieldOf(row) ?? row).getBoundingClientRect().top;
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
  // Room kept at the field's end while it isn't lifted (a sheet's close beside it, once its title has tucked away).
  reserve?: number;
};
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
}: BarProps & { on: boolean; onLift: () => void; onDrop: () => void; rowRef: RefObject<HTMLDivElement | null> }) {
  const { t } = useI18n();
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
  const leaveSoon = () =>
    window.setTimeout(() => {
      if (!latest.current && document.activeElement !== field.current) onDrop();
    }, 140);
  const stop = () => {
    onValue("");
    field.current?.blur();
    onDrop();
  };
  return (
    <div ref={rowRef} className={cn("relative z-[1] shrink-0", className, on && liftPad)}>
      <div className="relative flex items-center">
        <label
          data-search-field
          className="search-field flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full px-4 transition-[margin] duration-[380ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
          style={{ marginInlineEnd: on ? room : reserve }}
        >
          <Search size={17} className="shrink-0 text-muted-foreground" />
          <input
            ref={field}
            value={value}
            onChange={(e) => onValue(e.target.value)}
            onFocus={onLift}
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
            className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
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
                className="hit-area relative grid size-6 shrink-0 place-items-center rounded-full bg-foreground/10 text-muted-foreground transition-colors hover:bg-foreground/15 hover:text-foreground"
              >
                <X size={13} />
              </motion.button>
            )}
          </AnimatePresence>
        </label>
        {/* Pressing it keeps the field's focus until its own click, so the field doesn't put itself down first and slide the
            button away from under the finger. */}
        <button
          ref={cancel}
          type="button"
          tabIndex={on ? 0 : -1}
          aria-hidden={!on || undefined}
          onPointerDown={(e) => e.preventDefault()}
          onClick={stop}
          // It slides in on the field's own curve as the field draws in to make room, and its words come up only as that room
          // opens (a beat later, never over the field's end); going, they fade at once, before the field grows back over them.
          className={cn(
            "absolute end-0 h-11 px-0.5 text-[16px] font-medium whitespace-nowrap text-foreground transition-[opacity,translate] duration-[380ms] ease-[cubic-bezier(0.32,0.72,0,1)] split:hidden",
            on ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-4 opacity-0 rtl:-translate-x-4",
          )}
          style={{ transitionDuration: on ? "300ms, 380ms" : "140ms, 380ms", transitionDelay: on ? "110ms, 0ms" : "0ms, 0ms" }}
        >
          {t("common.cancel")}
        </button>
      </div>
    </div>
  );
}
