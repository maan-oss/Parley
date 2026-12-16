"use client";

import { useCallback, useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Bike, Building2, CarFront, Check, Download, Eye, Footprints, Globe2, Heart, Info, Languages, LocateFixed, MapPin, Plus, Search, ShieldCheck, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { languageInfo, type Key, type Lang, type Translate } from "@/lib/i18n";
import {
  AREA_RANGES,
  INTERESTS,
  MAX_INTERESTS,
  MAX_LANGUAGES,
  WORLD_LANGUAGES,
  englishName,
  nativeName,
  roundCoord,
  type Area,
  type AreaRange,
  type MeetProfile,
} from "@/lib/meet";
import type { Visibility } from "@/lib/types";
import { findPlace, placeAtSpot } from "@/app/actions";
import { AutoHeight, Button, Folding, Group, Row, Sheet, Spinner, Unfold, fadeFast, popSpring, spring, stagger, useDragScroll, useReduceMotion } from "./ui";
import { swapIn, swapShift, useSlidingPill } from "./sliding-pill";
import { useI18n } from "./i18n";
import { answered } from "@/lib/i18n/errors";

// One lookup of a place by name.
const lookUpPlace = (q: string) => answered(() => findPlace(q));

// The pickers Meet people uses, shared by the setup steps and Settings → Meet people. Each one is controlled: it
// shows the value it's given and reports a new one. Whoever holds the value decides when it's saved.

// Languages people often speak, offered before they search.
const QUICK_LANGUAGES = ["en", "hi", "bn", "ta", "te", "mr", "gu", "pa", "kn", "ml", "ur", "es", "fr", "pt", "ar"];
const LANGUAGE_ORDER = [...QUICK_LANGUAGES, ...WORLD_LANGUAGES.map((l) => l.code).filter((code) => !QUICK_LANGUAGES.includes(code))];

type Place = { label: string; lat: number; lng: number };

// The look every chip shares: a pill you press. Picked chips take the metal finish.
const CHIP =
  "focus-inset inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium select-none transition-[transform,background-color,opacity,filter] duration-base active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40";

// A chip you press to pick something. Picked chips take the metal finish.
// `slid`: the row draws one highlight that slides from the picked chip to the next (sliding-pill.ts), so the picked chip itself
// only takes its words' colour.
export function Chip({ selected = false, slid = false, className, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean; slid?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-pill-on={slid && selected ? "" : undefined}
      className={cn(CHIP, selected ? (slid ? "relative text-(--metal-text)" : "metal text-(--metal-text) metal-hover") : "glass text-foreground hover:bg-foreground/[0.065]", className)}
      {...rest}
    >
      {children}
    </button>
  );
}

// The small heading over one part of a picker: "Quick picks", "How far to look", an interest theme.
export function PartLabel({ id, children, className }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <p id={id} className={cn("px-1 pb-2.5 text-[13px] font-semibold text-muted-foreground", className)}>
      {children}
    </p>
  );
}

// "Hindi, English and Urdu", in the reader's language and its way of joining a list.
export function joinNames(items: string[], lang: Lang): string {
  return new Intl.ListFormat(languageInfo(lang).locale, { style: "long", type: "conjunction" }).format(items);
}

export function interestLabel(t: Translate, key: string): string {
  return t(`meet.interest.${key}` as Key);
}

// Searching a picker: letters compared without their accents and case ("espanol" finds Español), and a name ranked by how it
// matches: a word of it starting with what was typed first, then anywhere in it, then a near miss (one letter wrong, missing or
// extra, for a word of four letters or more), so a slip of the thumb still finds it. 0 is no match.
function plain(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
}
function nearMiss(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let slips = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++slips > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else {
      i++;
      j++;
    }
  }
  return slips + (a.length - i) + (b.length - j) <= 1;
}
export function matchRank(query: string, ...names: string[]): number {
  const q = plain(query.trim());
  if (!q) return 1;
  let best = 0;
  for (const name of names) {
    const n = plain(name);
    if (n === q) return 4;
    const words = n.split(/[\s,()/-]+/).filter(Boolean);
    if (n.startsWith(q) || words.some((w) => w.startsWith(q))) best = Math.max(best, 3);
    else if (n.includes(q)) best = Math.max(best, 2);
    else if (q.length >= 4 && words.some((w) => nearMiss(w.slice(0, q.length + 1), q) || nearMiss(w, q))) best = Math.max(best, 1);
  }
  return best;
}
function matchesLanguage(query: string, code: string, english: string, native: string): number {
  const q = query.trim().toLowerCase();
  return code === q ? 4 : matchRank(q, english, native);
}

// How a row of results rises in, the same as the chat list's search results: up a little and in, a short step
// apart. A row that goes slides out toward the start of the line. Under reduced motion only the fade is left.
function rise(i: number, sign: number) {
  return {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0, transition: { ...spring, delay: stagger(i, 0.022, 12) } },
    exit: { opacity: 0, x: -32 * sign, transition: fadeFast },
    transition: spring,
  };
}

// Arrow keys move the choice in a group of radios, following the reading direction, as in any radio group.
function radioKeys<T>(e: KeyboardEvent<HTMLElement>, values: readonly T[], current: T, pick: (v: T) => void, rtl: boolean) {
  const forward = e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight");
  const back = e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft");
  if (!forward && !back) return;
  e.preventDefault();
  const at = Math.max(0, values.indexOf(current));
  const to = (at + (forward ? 1 : -1) + values.length) % values.length;
  pick(values[to]);
  e.currentTarget.querySelectorAll<HTMLElement>("[role=radio]")[to]?.focus();
}

// A search box, the same shape as every other search field (search-field in globals.css).
// Given `onLift`, a press on it lifts it (meet-setup.tsx): the field draws in and Cancel comes in at its end, where the clear
// key was, with the room its word needs.
function SearchBox({ value, onChange, placeholder, clearLabel, trailing, lifted, onLift }: { value: string; onChange: (v: string) => void; placeholder: string; clearLabel?: string; trailing?: ReactNode; lifted?: boolean; onLift?: (on: boolean) => void }) {
  const { t } = useI18n();
  if (onLift)
    return (
      <div className="flex items-center">
        <div data-search-field onPointerDown={() => onLift(true)} onFocus={() => onLift(true)} className="search-field flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full ps-4 pe-3">
          <Search size={17} strokeWidth={1.9} aria-hidden className="shrink-0 text-muted-foreground" />
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            enterKeyHint="search"
            autoComplete="off"
            dir="auto"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="grid transition-[grid-template-columns,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]" style={{ gridTemplateColumns: lifted ? "1fr" : "0fr", opacity: lifted ? 1 : 0 }}>
          <button
            type="button"
            tabIndex={lifted ? undefined : -1}
            aria-hidden={!lifted || undefined}
            onClick={() => {
              onChange("");
              onLift(false);
              (document.activeElement as HTMLElement | null)?.blur?.();
            }}
            className="overflow-hidden ps-3 text-[15px] font-medium whitespace-nowrap"
          >
            {t("common.cancel")}
          </button>
        </div>
      </div>
    );
  return (
    <div data-search-field className="search-field flex h-11 items-center gap-2.5 rounded-full ps-4 pe-1">
      <Search size={17} strokeWidth={1.9} aria-hidden className="shrink-0 text-muted-foreground" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        enterKeyHint="search"
        autoComplete="off"
        dir="auto"
        className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
      />
      {clearLabel && value && (
        <button
          type="button"
          aria-label={clearLabel}
          title={clearLabel}
          onClick={() => onChange("")}
          className="hit-area relative grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors duration-fast hover:bg-foreground/[0.06] hover:text-foreground"
        >
          <X size={16} strokeWidth={2} />
        </button>
      )}
      {trailing}
    </div>
  );
}

// A lifted search's rows (Connect's set-up): the mark and the words in a row, and at the end a plus, or, once picked, a
// round metal tick in the picked colour. Pressing one picks it or puts it back, and the row stays where it is.
function LiftRow({ on, onClick, disabled, children }: { on: boolean; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick} className="focus-inset flex w-full items-center gap-3 px-4 py-3 text-start transition-colors duration-fast hover:bg-foreground/[0.065] active:bg-foreground/[0.1] disabled:opacity-50">
      <span className="flex min-w-0 flex-1 items-center gap-3">{children}</span>
      <span className={cn("grid size-8 shrink-0 place-items-center rounded-full transition-[background-color,color,scale] duration-200", on ? "metal text-(--metal-text)" : "bg-foreground/[0.06] text-muted-foreground")}>
        {on ? <Check size={16} strokeWidth={2.6} aria-hidden /> : <Plus size={16} strokeWidth={2} aria-hidden />}
      </span>
    </button>
  );
}

// ---------- Languages ----------

// The languages a person speaks, as a plain list of codes. The order is the order they were added. Picked ones
// are metal chips at the top; under them, a search, and quick picks while nothing is typed.
export function LanguagesEditor({ value, onChange, lifted = false, onLift }: { value: string[]; onChange: (languages: string[]) => void; lifted?: boolean; onLift?: (on: boolean) => void }) {
  const { t, dir } = useI18n();
  const [query, setQuery] = useState("");
  const sign = dir === "rtl" ? -1 : 1;
  const taken = new Set(value);
  const full = value.length >= MAX_LANGUAGES;
  const add = (code: string) => {
    if (full || taken.has(code)) return;
    onChange([...value, code]);
    setQuery("");
  };
  const remove = (code: string) => {
    onChange(value.filter((c) => c !== code));
  };
  const q = query.trim();
  const [wasLifted, setWasLifted] = useState(lifted);
  if (wasLifted !== lifted) {
    setWasLifted(lifted);
    if (!lifted) setQuery("");
  }
  // Lifted: every language in rows, the picked ones marked where they stand, the search narrowing it.
  const liftRows = lifted
    ? q
      ? LANGUAGE_ORDER.map((code, i) => ({ code, i, rank: matchesLanguage(q, code, englishName(code), nativeName(code)) }))
          .filter((r) => r.rank > 0)
          .sort((a, b) => b.rank - a.rank || a.i - b.i)
          .map((r) => r.code)
      : LANGUAGE_ORDER
    : [];
  // Every language is in the list from the start, the common ones first; the search narrows it in place, the best matches
  // first (a name starting with what was typed before one that only has it inside, and a near miss last).
  const rows = q
    ? LANGUAGE_ORDER.map((code, i) => ({ code, i, rank: taken.has(code) ? 0 : matchesLanguage(q, code, englishName(code), nativeName(code)) }))
        .filter((r) => r.rank > 0)
        .sort((a, b) => b.rank - a.rank || a.i - b.i)
        .map((r) => r.code)
    : LANGUAGE_ORDER.filter((code) => !taken.has(code));

  return (
    <div>
      {/* The languages picked: the block grows and shrinks with them (a chip starting a new line, the last one going), so what
          is under it moves down and back up with them rather than jumping. Folded away while a search is lifted. */}
      <Folding show={!lifted} id="language-chips">
      <AutoHeight>
      <ul role="list" aria-label={value.length ? t("meet.speak.yours") : undefined} className={cn("relative flex flex-wrap gap-2", value.length > 0 && "pb-5")}>
        <AnimatePresence mode="popLayout" initial={false}>
          {value.map((code, i) => (
            <motion.li key={code} layout="position" {...rise(i, sign)}>
              <button
                type="button"
                onClick={() => remove(code)}
                aria-label={t("meet.speak.remove", { language: englishName(code) })}
                title={englishName(code)}
                className={cn(CHIP, "metal h-10 gap-2 pe-3 text-(--metal-text) metal-hover")}
              >
                <span dir="auto">{nativeName(code)}</span>
                <X size={14} strokeWidth={2.4} aria-hidden className="opacity-70" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      </AutoHeight>
      </Folding>

      {full && !lifted ? (
        <p className="px-1 text-[13px] leading-relaxed text-muted-foreground">{t("meet.speak.limit", { max: MAX_LANGUAGES })}</p>
      ) : (
        <>
          <SearchBox value={query} onChange={setQuery} placeholder={t("meet.speak.search")} clearLabel={onLift ? undefined : t("meet.speak.clear")} lifted={lifted} onLift={onLift} />
          {lifted ? (
        <div className="pt-3" data-lift-list>
            {liftRows.length > 0 ? (
              <ul role="list" className="glass overflow-hidden rounded-[20px]">
                {liftRows.map((code) => {
                  const on = taken.has(code);
                  return (
                    <li key={code} className="border-t border-foreground/[0.07] first:border-t-0">
                      <LiftRow on={on} disabled={!on && full} onClick={() => (on ? remove(code) : onChange([...value, code]))}>
                        <Languages size={18} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
                        <span className="min-w-0 flex-1">
                          <span dir="auto" className="block truncate text-[15px] font-medium">{nativeName(code)}</span>
                          {englishName(code) !== nativeName(code) && <span className="block truncate text-[13px] text-muted-foreground">{englishName(code)}</span>}
                        </span>
                      </LiftRow>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-1 text-[13.5px] leading-relaxed text-muted-foreground">{t("meet.speak.noMatch", { query: q })}</p>
            )}
          </div>
          ) : (
          <div className="pt-4">
            {rows.length > 0 ? (
              // The whole list, in the page's own scroll: a short box scrolling inside the page left the rest of the sheet empty.
              // A language added folds out of the list as its chip rises in above, and one taken off folds back in where it
              // belongs; a new search swaps the whole list at once (the list is keyed by it), with nothing folding.
              <ul key={q} role="list" className="glass overflow-hidden rounded-[20px]">
                <AnimatePresence initial={false}>
                {rows.map((code) => (
                  <Unfold as="li" key={code} className="border-t border-foreground/[0.07] first:border-t-0">
                    <button type="button" onClick={() => add(code)} className="focus-inset flex w-full items-center gap-3 px-4 py-3 text-start transition-colors duration-fast hover:bg-foreground/[0.065] active:bg-foreground/[0.1]">
                      <span className="min-w-0 flex-1">
                        <span dir="auto" className="block truncate text-[15px] font-medium">{nativeName(code)}</span>
                        {englishName(code) !== nativeName(code) && <span className="block truncate text-[13px] text-muted-foreground">{englishName(code)}</span>}
                      </span>
                      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/[0.06] text-muted-foreground">
                        <Plus size={16} strokeWidth={2} aria-hidden />
                      </span>
                    </button>
                  </Unfold>
                ))}
                </AnimatePresence>
              </ul>
            ) : (
              <p className="px-1 text-[13.5px] leading-relaxed text-muted-foreground">{t("meet.speak.noMatch", { query: q })}</p>
            )}
          </div>
          )}
        </>
      )}
    </div>
  );
}

// A row of chips that scrolls sideways (a mouse wheel or a mouse drag move it too), with one highlight that slides from the
// picked chip to the next, as the chat list's filters do: the metal one under Connect's filters, a quiet glass one under the
// interests' themes. The picked chip is marked with data-pill-on.
export function ChipRow({ chosen, label, className, pill = "metal", children }: { chosen: string; label: string; className?: string; pill?: "metal" | "glass"; children: ReactNode }) {
  const { ref: scrollRef, ...scroll } = useDragScroll<HTMLDivElement>();
  const still = useReduceMotion();
  const { row: rowRef, pill: shapeRef } = useSlidingPill<HTMLDivElement, HTMLSpanElement>(chosen, still);
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      scrollRef.current = el;
      rowRef.current = el;
    },
    [scrollRef, rowRef],
  );
  return (
    <div ref={ref} {...scroll} role="group" aria-label={label} className={cn("relative flex cursor-grab overflow-x-auto select-none active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}>
      <span ref={shapeRef} aria-hidden className={cn("pointer-events-none absolute top-0 left-0 rounded-full opacity-0", pill === "metal" ? "metal" : "bg-foreground/[0.08]")} />
      {children}
    </div>
  );
}

// A strip that scrolls sideways with a finger, a mouse wheel or a mouse drag.
export function SideScroll({ ref: outerRef, className, children }: { ref: RefObject<HTMLDivElement | null>; className?: string; children: ReactNode }) {
  const { ref: scrollRef, ...scroll } = useDragScroll<HTMLDivElement>();
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      scrollRef.current = el;
      outerRef.current = el;
    },
    [scrollRef, outerRef],
  );
  return (
    <div ref={ref} {...scroll} className={cn("cursor-grab overflow-x-auto select-none active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", className)}>
      {children}
    </div>
  );
}

// ---------- Interests ----------

// Interests grouped the way people think of them, each with its picture. Only the ones the server accepts
// (lib/meet.ts INTERESTS) are offered; one it accepts that no theme names goes at the end of the last theme.
const INTEREST_THEMES: { label: Key; items: [key: string, emoji: string][] }[] = [
  {
    label: "meet.interestGroup.sport",
    items: [["cricket", "🏏"], ["football", "⚽"], ["kabaddi", "🤼"], ["badminton", "🏸"], ["basketball", "🏀"], ["tennis", "🎾"], ["running", "🏃"], ["swimming", "🏊"], ["fitness", "💪"], ["yoga", "🧘"], ["meditation", "🪷"], ["martialArts", "🥋"], ["hiking", "🥾"], ["cycling", "🚴"]],
  },
  { label: "meet.interestGroup.screen", items: [["music", "🎵"], ["singing", "🎤"], ["instruments", "🎸"], ["dance", "💃"], ["movies", "🎬"], ["tv", "📺"], ["anime", "🌸"], ["comedy", "😂"], ["theatre", "🎭"], ["podcasts", "🎧"], ["gaming", "🎮"]] },
  { label: "meet.interestGroup.create", items: [["art", "🎨"], ["photography", "📷"], ["design", "📐"], ["crafts", "🧶"], ["writing", "✍️"], ["poetry", "🪶"], ["books", "📚"], ["fashion", "👗"]] },
  { label: "meet.interestGroup.home", items: [["cooking", "🍳"], ["baking", "🧁"], ["food", "🍜"], ["coffee", "☕"], ["gardening", "🌱"], ["diy", "🔨"], ["pets", "🐾"], ["parenting", "👶"]] },
  {
    label: "meet.interestGroup.learn",
    items: [["coding", "💻"], ["business", "💼"], ["investing", "📈"], ["science", "🔭"], ["space", "🚀"], ["psychology", "🧠"], ["philosophy", "💭"], ["history", "🏛️"], ["learnLanguages", "🗣️"], ["chess", "♟️"]],
  },
  { label: "meet.interestGroup.world", items: [["travel", "✈️"], ["nature", "🌿"], ["camping", "🏕️"], ["cars", "🚗"], ["motorbikes", "🏍️"], ["environment", "♻️"], ["volunteering", "🤝"], ["faith", "🙏"]] },
];

const EMOJI = new Map<string, string>(INTEREST_THEMES.flatMap((theme) => theme.items));

const THEMES: { label: Key; items: string[] }[] = (() => {
  const accepted = new Set<string>(INTERESTS);
  const out = INTEREST_THEMES.map((theme) => ({ label: theme.label, items: theme.items.map(([key]) => key).filter((key) => accepted.has(key)) }));
  const rest = INTERESTS.filter((key) => !EMOJI.has(key));
  out[out.length - 1].items.push(...rest);
  return out.filter((theme) => theme.items.length > 0);
})();

// Every interest the server accepts, in the order the themes show them (for the People screen's filter).
export const INTEREST_ORDER: string[] = THEMES.flatMap((theme) => theme.items);
// The themes themselves, for the People screen's filter, which shows one theme's interests at a time.
export const INTEREST_GROUPS: readonly { label: Key; items: string[] }[] = THEMES;

export function interestEmoji(key: string): string {
  return EMOJI.get(key) ?? "✨";
}

// Sixty-odd interests in six themes, one theme at a time so the picker stays short: the themes in a row (each with how many
// of its interests are picked), the chosen theme's interests under it, and a search over all of them, whose matches show
// together. Picking never moves the chips around it: a picked chip only takes the metal finish.
export function InterestsEditor({ value, onChange, lifted = false, onLift }: { value: string[]; onChange: (interests: string[]) => void; lifted?: boolean; onLift?: (on: boolean) => void }) {
  const { t, dir } = useI18n();
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState(() => Math.max(0, THEMES.findIndex((x) => x.items.some((k) => value.includes(k)))));
  const full = value.length >= MAX_INTERESTS;
  const toggle = (key: string) => {
    if (value.includes(key)) onChange(value.filter((k) => k !== key));
    else if (!full) onChange([...value, key]);
  };
  const q = query.trim().toLocaleLowerCase();
  // A search finds an interest by its name (accents and case aside, a slip of the thumb forgiven), and every interest of a
  // theme whose name it matches ("sport" finds them all), the closest matches first. With nothing found, the themes stay so
  // there is still something to pick from.
  const found = q
    ? (() => {
        const ranked = new Map<string, number>();
        INTEREST_ORDER.forEach((key) => {
          const r = matchRank(q, interestLabel(t, key), key);
          if (r) ranked.set(key, r * 10);
        });
        for (const th of THEMES) {
          const r = matchRank(q, t(th.label));
          if (r >= 2) for (const key of th.items) if (!ranked.has(key)) ranked.set(key, r);
        }
        return [...ranked].sort((a, b) => b[1] - a[1] || INTEREST_ORDER.indexOf(a[0]) - INTEREST_ORDER.indexOf(b[0])).map(([key]) => key);
      })()
    : null;
  const shown = found?.length ? found : (THEMES[theme]?.items ?? []);
  // A theme picked comes in from its side, as a filter's list does (sliding-pill.ts); a search's matches only fade.
  const searching = !!found?.length;
  const showing = searching ? `q:${q}` : `t:${theme}`;
  const [seen, setSeen] = useState({ showing, theme, dx: 0, n: 0 });
  if (seen.showing !== showing) setSeen({ showing, theme, dx: searching || seen.showing.startsWith("q:") ? 0 : swapShift(seen.theme, theme, dir === "rtl"), n: seen.n + 1 });
  const block = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (seen.n) swapIn(block.current, seen.dx);
  }, [seen]);
  const [wasLifted, setWasLifted] = useState(lifted);
  if (wasLifted !== lifted) {
    setWasLifted(lifted);
    if (!lifted) setQuery("");
  }
  // Lifted: every interest (or what the search finds) in rows, its picture and its name, picked ones marked at the end.
  if (onLift && lifted) {
    const list = found ?? INTEREST_ORDER;
    return (
      <div>
        <SearchBox value={query} onChange={setQuery} placeholder={t("meet.speak.interests.search")} lifted onLift={onLift} />
        <div className="pt-3" data-lift-list>
          {list.length > 0 ? (
            <ul role="list" className="glass overflow-hidden rounded-[20px]">
              {list.map((key) => {
                const on = value.includes(key);
                return (
                  <li key={key} className="border-t border-foreground/[0.07] first:border-t-0">
                    <LiftRow on={on} disabled={!on && full} onClick={() => toggle(key)}>
                      <span aria-hidden className="w-6 shrink-0 text-center text-[18px] leading-none">
                        {interestEmoji(key)}
                      </span>
                      <span className="block min-w-0 flex-1 truncate text-[15px] font-medium">{interestLabel(t, key)}</span>
                    </LiftRow>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-1 text-[13.5px] leading-relaxed text-muted-foreground">{t("meet.speak.interests.noMatch", { query: query.trim() })}</p>
          )}
        </div>
      </div>
    );
  }
  return (
    <div>
      <SearchBox value={query} onChange={setQuery} placeholder={t("meet.speak.interests.search")} clearLabel={onLift ? undefined : t("meet.speak.clear")} lifted={lifted} onLift={onLift} />
      <Folding show={!searching} id="interest-themes">
        <div className="-mx-1 flex items-center gap-2 pt-3">
          <ChipRow chosen={String(theme)} label={t("meet.section.interests")} pill="glass" className="min-w-0 flex-1 gap-0.5 px-1">
            {THEMES.map((x, i) => {
              const on = i === theme;
              const picked = x.items.filter((k) => value.includes(k)).length;
              return (
                <button
                  key={x.label}
                  type="button"
                  aria-pressed={on}
                  data-pill-on={on ? "" : undefined}
                  onClick={() => setTheme(i)}
                  className={cn("relative flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold transition-[color,scale] duration-base active:scale-[0.95]", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                >
                  {t(x.label)}
                  {picked > 0 && <span className="min-w-[1.05rem] rounded-full bg-foreground/[0.1] px-1 text-center text-[11px] leading-[1.05rem] font-semibold tabular-nums">{picked}</span>}
                </button>
              );
            })}
          </ChipRow>
        </div>
      </Folding>
      <div className="flex justify-end px-1 pt-2">
        <span aria-live="polite" className="text-[12.5px] font-medium text-muted-foreground tabular-nums">
          {value.length > 0 ? t("meet.speak.interests.count", { count: value.length, max: MAX_INTERESTS }) : "\u00a0"}
        </span>
      </div>
      <Folding show={!!found && !found.length} id="interest-none">
        <p className="px-1 pt-1 pb-2 text-[13.5px] leading-relaxed text-muted-foreground">{t("meet.speak.interests.noMatch", { query: query.trim() })}</p>
      </Folding>
      <AutoHeight>
        {shown.length === 0 ? null : (
          <div ref={block} key={showing} className="flex flex-wrap gap-2 pt-1 pb-1">
            {shown.map((key) => {
              const on = value.includes(key);
              return (
                <Chip key={key} selected={on} disabled={!on && full} onClick={() => toggle(key)} className="ps-3 pe-3.5">
                  <span aria-hidden className="text-[15px] leading-none">
                    {interestEmoji(key)}
                  </span>
                  {interestLabel(t, key)}
                </Chip>
              );
            })}
          </div>
        )}
      </AutoHeight>
    </div>
  );
}

// ---------- Area and how far to look ----------

// What each distance means, in plain words. A distance with no words of its own says "Within N km".
const RANGE_WORDS: Partial<Record<number, Key>> = { 2: "meet.range.2", 10: "meet.range.10", 25: "meet.range.25", 50: "meet.range.50" };
const DEFAULT_RANGE: AreaRange = AREA_RANGES.find((km) => km === 10) ?? AREA_RANGES[0];
type Reach = AreaRange | "any";

// A distance drawn as how you'd get there: a walk for your neighbourhood, a ride across your part of town, the city's
// buildings, a drive to the towns around it, and the globe for anywhere. Each its own picture, so they read apart at a glance.
const REACH_ICONS: Record<Reach, LucideIcon> = { 2: Footprints, 10: Bike, 25: Building2, 50: CarFront, any: Globe2 };
function ReachMark({ reach, on }: { reach: Reach; on: boolean }) {
  const Icon = REACH_ICONS[reach];
  return <Icon size={24} strokeWidth={1.7} aria-hidden className={cn("mt-0.5 shrink-0", on ? "text-(--metal-text)" : "text-muted-foreground")} />;
}

// Where a person is, as a neighbourhood and a point about 1 km wide, and how far to look from there. Their
// browser's exact position is rounded by the server before anything is kept, and a typed place is never stored.
// "Anywhere" keeps no area at all: people are then found by language and interests only.
export function AreaEditor({ value, onChange }: { value: Area | null; onChange: (area: Area | null) => void }) {
  const { t, errorText, dir } = useI18n();
  const sign = dir === "rtl" ? -1 : 1;
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<"locate" | null>(null);
  const [searching, setSearching] = useState(false);
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  // The last place picked here, so Anywhere and then a distance again doesn't ask for the place a second time.
  const [kept, setKept] = useState<Area | null>(value);
  // A distance picked before any place: it's used as soon as a place is.
  const [want, setWant] = useState<AreaRange | null>(null);
  const reach: Reach = value ? value.range : (want ?? "any");
  const titleId = useId();

  const save = (area: Area | null) => {
    if (area) setKept(area);
    onChange(area);
  };

  // A place found keeps the distance already chosen: it is never changed for the person.
  const choose = (place: Place) => {
    save({ label: place.label, lat: place.lat, lng: place.lng, range: value?.range ?? want ?? kept?.range ?? DEFAULT_RANGE });
    setWant(null);
    setPlaces(null);
    setQuery("");
    setSearching(false);
    setNotice(null);
    setEditing(false);
  };

  const pickReach = (next: Reach) => {
    if (next === "any") {
      setWant(null);
      setEditing(false);
      if (value) onChange(null);
      return;
    }
    if (value) save({ ...value, range: next });
    else if (kept) save({ ...kept, range: next });
    else setWant(next);
  };

  // Places appear as the person types, like a search box's suggestions: a short pause after the last key, then one
  // lookup. The last results stay up until the new ones land, so the list changes in place instead of blinking out.
  const q = query.trim();
  // Runs when the query changes; the translator and error text are read as each lookup lands.
  const landed = useEffectEvent((res: Awaited<ReturnType<typeof lookUpPlace>>, asked: string) => {
    setSearching(false);
    if (!res.ok) {
      setPlaces(null);
      setNotice(errorText(res));
      return;
    }
    setNotice(res.places.length === 0 ? t("meet.nearby.noResults", { query: asked }) : null);
    setPlaces(res.places.length > 0 ? res.places : null);
  });
  useEffect(() => {
    if (q.length < 2) return;
    let live = true;
    const timer = window.setTimeout(() => {
      setSearching(true);
      void lookUpPlace(q).then((res) => {
        if (live) landed(res, q);
      });
    }, 260);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [q]);

  // Typing changes the query; a query too short to search clears what it was showing. The lookup itself is the effect above.
  const changeQuery = (value: string) => {
    setQuery(value);
    if (value.trim().length < 2) {
      setSearching(false);
      setPlaces(null);
      setNotice(null);
    }
  };

  const locate = () => {
    if (busy) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setNotice(t("meet.nearby.failed"));
      return;
    }
    setBusy("locate");
    setNotice(null);
    setPlaces(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        placeAtSpot(roundCoord(pos.coords.latitude), roundCoord(pos.coords.longitude)).then(
          (res) => {
            setBusy(null);
            if (!res.ok) setNotice(errorText(res));
            else if (!res.place) setNotice(t("meet.nearby.failed"));
            else choose(res.place);
          },
          () => {
            setBusy(null);
            setNotice(t("meet.nearby.failed"));
          },
        );
      },
      (err) => {
        setBusy(null);
        setNotice(t(err.code === err.PERMISSION_DENIED ? "meet.nearby.denied" : "meet.nearby.failed"));
      },
      { timeout: 12_000, maximumAge: 10 * 60_000 },
    );
  };

  const stopEditing = () => {
    setEditing(false);
    setPlaces(null);
    setNotice(null);
    setSearching(false);
    setQuery("");
  };

  const reaches: { value: Reach; title: string; text: string }[] = [
    ...AREA_RANGES.map((km) => {
      const words = RANGE_WORDS[km];
      return { value: km, title: t("meet.range.km", { km }), text: words ? t(words) : t("meet.within", { km }) };
    }),
    { value: "any", title: t("meet.range.any"), text: t("meet.range.anyText") },
  ];

  // Anywhere needs no place, so nothing about a place shows: how far to look comes first, and a distance that needs a place
  // opens the place finder under it (your location, or a town typed in), which folds away again for Anywhere.
  const needsPlace = reach !== "any";
  return (
    <div>
      <PartLabel id={titleId}>{t("meet.nearby.range")}</PartLabel>
      <div role="radiogroup" aria-labelledby={titleId} onKeyDown={(e) => radioKeys(e, reaches.map((r) => r.value), reach, pickReach, dir === "rtl")} className="grid grid-cols-2 gap-2.5">
        {reaches.map((r) => {
          const on = r.value === reach;
          return (
            <button
              key={r.value}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              onClick={() => pickReach(r.value)}
              className={cn(
                "flex min-h-[78px] flex-col items-start justify-start rounded-[20px] ps-4 pe-3 py-3 text-start transition-[transform,background-color,filter] duration-base active:scale-[0.98] [&:last-child:nth-child(odd)]:col-span-2",
                on ? "metal metal-hover" : "glass hover:bg-foreground/[0.065]",
              )}
            >
              <span className="flex w-full items-start gap-2">
                <span className="min-w-0 flex-1">
                  <span className="block text-[17px] leading-tight font-semibold tracking-[-0.01em]">{r.title}</span>
                  <span className={cn("mt-1 block text-[12.5px] leading-snug", on ? "opacity-75" : "text-muted-foreground")}>{r.text}</span>
                </span>
                <ReachMark reach={r.value} on={on} />
              </span>
            </button>
          );
        })}
      </div>

      <Folding show={needsPlace} id="area-place">
        <div className="pt-7">
          <PartLabel>{t("meet.nearby.yourArea")}</PartLabel>
          {value && !editing ? (
            <div className="glass flex items-center gap-3 rounded-[22px] p-3 ps-3.5">
              <span className="metal grid size-11 shrink-0 place-items-center rounded-[14px]">
                <MapPin size={19} strokeWidth={1.9} aria-hidden />
              </span>
              <span dir="auto" className="min-w-0 flex-1 truncate text-[16px] font-semibold">
                {value.label}
              </span>
              <Button variant="glass" size="sm" onClick={() => setEditing(true)}>
                {t("meet.nearby.change")}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {want !== null && !value && (
                <p className="flex items-center gap-1.5 px-1 text-[13px] text-muted-foreground">
                  <MapPin size={14} strokeWidth={1.9} aria-hidden className="shrink-0" />
                  {t("meet.nearby.needPlace")}
                </p>
              )}
              <Button variant="glass" onClick={locate} disabled={!!busy} className="h-12 w-full">
                <LocateFixed size={17} strokeWidth={1.9} aria-hidden />
                {busy === "locate" ? t("meet.nearby.locating") : t("meet.nearby.useLocation")}
              </Button>
              {/* Enter has nothing to submit: the places are already showing. */}
              <form role="search" onSubmit={(e) => e.preventDefault()}>
                <SearchBox
                  value={query}
                  onChange={changeQuery}
                  placeholder={t("meet.nearby.placeholder")}
                  trailing={
                    searching ? (
                      <span role="status" className="grid size-9 shrink-0 place-items-center text-muted-foreground">
                        <Spinner size={16} />
                        <span className="sr-only">{t("meet.nearby.searching")}</span>
                      </span>
                    ) : undefined
                  }
                />
              </form>
              <p role="status" aria-live="polite" className={notice ? "px-1 text-[13px] leading-relaxed text-muted-foreground" : "sr-only"}>
                {notice}
              </p>
              {places && places.length > 0 && (
                <ul role="list" className="glass relative overflow-hidden rounded-[20px]">
                  <AnimatePresence mode="popLayout">
                    {places.map((p, i) => (
                      <motion.li key={`${p.label}-${p.lat}-${p.lng}`} layout="position" {...rise(i, sign)} className="border-t border-foreground/[0.07] first:border-t-0">
                        <button type="button" onClick={() => choose(p)} className="focus-inset flex w-full items-center gap-3 px-4 py-3 text-start transition-colors duration-fast hover:bg-foreground/[0.065] active:bg-foreground/[0.1]">
                          <MapPin size={16} strokeWidth={1.9} className="shrink-0 text-muted-foreground" aria-hidden />
                          <span dir="auto" className="min-w-0 flex-1 truncate text-[15px] font-medium">
                            {p.label}
                          </span>
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
              {editing && (
                <div className="flex justify-end">
                  <Button variant="ghost" size="sm" onClick={stopEditing}>
                    {t("common.cancel")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </Folding>
    </div>
  );
}

// ---------- Who can find you ----------

const VISIBILITY: { value: Visibility; label: Key; text: Key }[] = [
  { value: "everyone", label: "meet.visibility.everyone", text: "meet.visibility.everyoneText" },
  { value: "contacts", label: "meet.visibility.contacts", text: "meet.visibility.contactsText" },
  { value: "nobody", label: "meet.visibility.nobody", text: "meet.visibility.nobodyText" },
];

// Three choices, one under another, each saying in a line what it means. Every line is always there, so picking another
// changes only the mark: nothing opens or closes, and the sheet around it keeps its size.
export function VisibilityChoice({ id, value, onChange }: { id: string; value: Visibility; onChange: (v: Visibility) => void }) {
  const { t, dir } = useI18n();
  return (
    <div
      role="radiogroup"
      aria-label={t("meet.visibility.label")}
      onKeyDown={(e) => radioKeys(e, VISIBILITY.map((o) => o.value), value, onChange, dir === "rtl")}
      className="glass overflow-hidden rounded-[22px]"
    >
      {VISIBILITY.map((o, i) => {
        const on = o.value === value;
        const textId = `${id}-${o.value}`;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={t(o.label)}
            aria-describedby={textId}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            className={cn(
              "focus-inset flex w-full items-start gap-3.5 px-4 py-3.5 text-start transition-colors duration-fast hover:bg-foreground/[0.065] active:bg-foreground/[0.1]",
              i > 0 && "border-t border-foreground/[0.07]",
            )}
          >
            <span aria-hidden className={cn("mt-px grid size-[22px] shrink-0 place-items-center rounded-full transition-[background-color] duration-base", on ? "metal" : "border-[1.5px] border-foreground/25")}>
              {on && <motion.span initial={{ transform: "scale(0.3)" }} animate={{ transform: "scale(1)" }} transition={popSpring} className="size-2 rounded-full bg-(--metal-text)" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] leading-snug font-medium">{t(o.label)}</span>
              <span id={textId} className={cn("block pt-1 text-[13.5px] leading-snug transition-colors duration-base", on ? "text-muted-foreground" : "text-muted-foreground/75")}>
                {t(o.text)}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ---------- What others see, and what Parley keeps ----------

// `bare` leaves out the card and heading, for when the caller already has a heading (a sheet's title).
export function TransparencyPanel({ footer, bare = false }: { footer?: ReactNode; bare?: boolean }) {
  const { t } = useI18n();
  const items: { icon: LucideIcon; title: Key; text: Key }[] = [
    { icon: Eye, title: "meet.transparency.shows", text: "meet.transparency.showsText" },
    { icon: ShieldCheck, title: "meet.transparency.keeps", text: "meet.transparency.keepsText" },
    { icon: Info, title: "meet.transparency.why", text: "meet.transparency.whyText" },
  ];
  const body = (
    <>
      <ul className={cn("space-y-4", !bare && "mt-3")}>
        {items.map((item) => (
          <li key={item.title} className="flex gap-3">
            <span className="metal grid size-8 shrink-0 place-items-center rounded-[10px]">
              <item.icon size={16} strokeWidth={1.9} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[14.5px] font-medium">{t(item.title)}</span>
              <span className="mt-0.5 block text-[13.5px] leading-relaxed text-muted-foreground">{t(item.text)}</span>
            </span>
          </li>
        ))}
      </ul>
      {footer ? <div className="mt-4 border-t border-foreground/[0.08] pt-3 text-[13px] leading-relaxed text-muted-foreground">{footer}</div> : null}
    </>
  );
  if (bare) return <div>{body}</div>;
  return (
    <section aria-labelledby="meet-transparency" className="glass rounded-[22px] p-4">
      <h3 id="meet-transparency" className="text-[15px] font-semibold tracking-tight">
        {t("meet.transparency.title")}
      </h3>
      {body}
    </section>
  );
}

// ---------- Settings → Meet people ----------

type MeetSheet = "languages" | "interests" | "area" | "visibility" | "about";

// The Meet people profile as four rows that say what's set, each opening its picker in a sheet, and one row for
// what others see and what Parley keeps. Each change is saved as it's made, the way the switches in Privacy are.
export function MeetSettings({ value, onChange, onDownload }: { value: MeetProfile; onChange: (patch: Partial<MeetProfile>) => void; onDownload: () => void }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState<MeetSheet | null>(null);
  const close = () => setOpen(null);
  const none = t("meet.section.none");
  const rows: { key: Exclude<MeetSheet, "about">; icon: LucideIcon; title: string; value: string }[] = [
    { key: "languages", icon: Languages, title: t("meet.section.languages"), value: value.languages.length ? joinNames(value.languages.map(nativeName), lang) : none },
    { key: "interests", icon: Heart, title: t("meet.section.interests"), value: value.interests.length ? joinNames(value.interests.map((k) => interestLabel(t, k)), lang) : none },
    { key: "area", icon: MapPin, title: t("meet.section.area"), value: value.area ? `${value.area.label} · ${t("meet.within", { km: value.area.range })}` : t("meet.range.any") },
    { key: "visibility", icon: Eye, title: t("meet.visibility.label"), value: t(VISIBILITY.find((o) => o.value === value.visibility)?.label ?? "meet.visibility.everyone") },
  ];
  const editors: Record<Exclude<MeetSheet, "about">, ReactNode> = {
    languages: <LanguagesEditor value={value.languages} onChange={(languages) => onChange({ languages })} />,
    interests: <InterestsEditor value={value.interests} onChange={(interests) => onChange({ interests })} />,
    area: <AreaEditor value={value.area} onChange={(area) => onChange({ area })} />,
    visibility: <VisibilityChoice id="meet-visibility" value={value.visibility} onChange={(visibility) => onChange({ visibility })} />,
  };
  return (
    <>
      <Group>
        {rows.map((r) => (
          <Row key={r.key} icon={r.icon} title={r.title} subtitle={<span dir="auto">{r.value}</span>} onClick={() => setOpen(r.key)} />
        ))}
      </Group>
      <Group>
        <Row icon={ShieldCheck} title={t("meet.transparency.title")} onClick={() => setOpen("about")} />
      </Group>

      {/* The pickers with a search or a list keep one size, the list scrolling inside it and Done pinned under it, so a search
          that narrows the list never shrinks the sheet; who can find you is three rows and fits its sheet to them. */}
      {rows.map((r) =>
        r.key === "visibility" ? (
          <Sheet key={r.key} open={open === r.key} onClose={close} title={r.title} bodyClassName="px-5 pt-3.5 pb-6">
            {editors[r.key]}
            <Button className="mt-7 w-full" onClick={close}>
              {t("common.done")}
            </Button>
          </Sheet>
        ) : (
          <Sheet key={r.key} open={open === r.key} onClose={close} title={r.title} className="foot-off-searching h-[min(88dvh,740px)] md:h-[min(660px,calc(100dvh-48px))]" bodyClassName="flex flex-col overflow-hidden">
            <div className="scroll-edge min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-3.5 pb-5">{editors[r.key]}</div>
            <div data-sheet-pinned className="shrink-0 border-t border-foreground/[0.06] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pb-6">
              <Button className="w-full" onClick={close}>
                {t("common.done")}
              </Button>
            </div>
          </Sheet>
        ),
      )}
      <Sheet open={open === "about"} onClose={close} title={t("meet.transparency.title")} bodyClassName="px-5 pt-2 pb-6">
        <TransparencyPanel bare />
        <Button variant="glass" className="mt-6 w-full" onClick={onDownload}>
          <Download size={17} strokeWidth={1.9} aria-hidden />
          {t("meet.transparency.export")}
        </Button>
      </Sheet>
    </>
  );
}
