"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ChevronDown, Globe, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { LANGUAGES, languageInfo, type Lang } from "@/lib/i18n";
import { useI18n } from "./i18n";
import { Row, SectionLabel, Sheet, Tick } from "./ui";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";

// Every language is shown written in itself, so someone can find theirs without reading the one on screen.
// <bdi> keeps a right-to-left name from pulling a left-to-right row around it, and the other way round.

// The list is in order of the English names, the same on the server and in the browser, so it never shifts when the
// page takes over from the server's copy.
const BY_NAME = [...LANGUAGES].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

// The Parley languages a browser asks for, in the order it asks: "fr-CA" → fr, "en-GB" → en, "ar-EG" → ar.
function suggestedLanguages(tags: readonly string[]): Lang[] {
  const out: Lang[] = [];
  for (const tag of tags) {
    const t = tag.toLowerCase();
    const exact = LANGUAGES.find((l) => l.code.toLowerCase() === t);
    const base = LANGUAGES.find((l) => l.code.toLowerCase() === t.split("-")[0]);
    const code = (exact ?? base)?.code as Lang | undefined;
    if (code && !out.includes(code)) out.push(code);
  }
  return out;
}

// Accents and case don't count when searching: "francais" finds Français.
function fold(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

// The languages the browser asks for. The server draws none; the browser reads its own list once the page takes over,
// so the server's copy and the browser's agree.
const NO_LANGUAGES: Lang[] = [];
function subscribeNothing() {
  return () => {};
}
function useSuggested(): Lang[] {
  const tags = useSyncExternalStore(
    subscribeNothing,
    () => (navigator.languages?.length ? navigator.languages : [navigator.language]).join(","),
    () => "",
  );
  return useMemo(() => (tags ? suggestedLanguages(tags.split(",")) : NO_LANGUAGES), [tags]);
}

// One language as a row: its name in itself, and its name in the current language under it when those differ.
function LanguageRow({ code, native, here, locale, on, onPick }: { code: Lang; native: string; here: string; locale: string; on: boolean; onPick: (lang: Lang) => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      data-lang={code}
      onClick={() => onPick(code)}
      className="focus-inset flex w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.05] md:py-2.5"
    >
      <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] transition-[background-color]", on ? "metal border-transparent" : "border-foreground/30")}>
        <Tick on={on} size={13} strokeWidth={2.6} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15.5px] font-medium">
          <bdi lang={locale}>{native}</bdi>
        </span>
        {here !== native && <span className="mt-0.5 block text-[13px] text-muted-foreground">{here}</span>}
      </span>
    </button>
  );
}

// The rows: the languages the browser asks for first, then the rest, or only the matches when something is typed.
function LanguageOptions({ value, query, onPick, still = false }: { value: Lang; query: string; onPick: (lang: Lang) => void; still?: boolean }) {
  const { t } = useI18n();
  const suggested = useSuggested();
  const q = fold(query.trim());
  const shown = BY_NAME.filter((l) => {
    if (!q) return true;
    return [l.native, l.name, t(`common.languageName.${l.code}`), l.code].some((s) => fold(s).includes(q));
  });
  const top = q ? [] : suggested.map((c) => shown.find((l) => l.code === c)).filter((l): l is (typeof shown)[number] => Boolean(l));
  const rest = shown.filter((l) => !top.includes(l));
  // A row keeps its place while the search runs: rows that come or go fade, and the list eases to its new height,
  // so typing never snaps the list open or shut.
  const row = (l: (typeof shown)[number]) => (
    <motion.div key={l.code} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}>
      <LanguageRow code={l.code} native={l.native} here={t(`common.languageName.${l.code}`)} locale={l.locale} on={l.code === value} onPick={onPick} />
    </motion.div>
  );

  if (shown.length === 0) {
    return <p className="px-5 py-8 text-center text-[14px] text-muted-foreground">{t("common.languageNone", { query: query.trim() })}</p>;
  }
  return (
    <motion.div layout={!still} role="radiogroup" aria-label={t("common.language")} className="pb-2" transition={{ layout: { duration: 0.22, ease: [0.22, 1, 0.36, 1] } }}>
      <AnimatePresence initial={false}>
        {top.length > 0 && (
          <motion.div key="suggested" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }}>
            <SectionLabel className="px-4 pb-1 pt-2">{t("common.languageSuggested")}</SectionLabel>
            <div className="divide-y divide-foreground/[0.07]">
              <AnimatePresence initial={false}>{top.map(row)}</AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence initial={false}>
        {top.length > 0 && rest.length > 0 && (
          <motion.div key="all" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.14 }}>
            <SectionLabel className="px-4 pb-1 pt-4">{t("common.languageAll")}</SectionLabel>
          </motion.div>
        )}
      </AnimatePresence>
      {/* The full list leaves out the suggested rows. Settings draws the list before the browser's languages are known,
          so English moves from here to the suggested list after the page loads. Under AnimatePresence that row stayed on
          screen (English showed twice on a first visit), so this list isn't wrapped in it: a row leaving it goes at once. */}
      <div className="divide-y divide-foreground/[0.07]">{rest.map(row)}</div>
    </motion.div>
  );
}

// The search field and the list. Used in Settings and in the sheet on the sign-in screen.
// `fit`: the picker sits inside a card, so the field fills the card's width with corners that follow the card's.
// `scroll`: the picker fills a box of its own height (a sheet that keeps one size) with the field pinned at its top and only the
// list scrolling under it, so typing narrows the list in place and nothing around it grows or shrinks.
export function LanguagePicker({ value, onPick, fit = false, scroll = false }: { value: Lang; onPick: (lang: Lang) => void; fit?: boolean; scroll?: boolean }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  return (
    <div className={scroll ? "flex min-h-0 flex-1 flex-col" : undefined}>
      <div className={cn(fit ? "px-1.5 pt-1.5 pb-1" : "px-4 pb-2 pt-1", scroll && "shrink-0")}>
        <div className="relative">
          <Search aria-hidden size={16} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("common.languageSearch")}
            aria-label={t("common.languageSearch")}
            autoComplete="off"
            spellCheck={false}
            data-search-field
            className={cn(
              "search-field w-full ps-10 pe-4 text-[15px] outline-none placeholder:text-muted-foreground focus:border-foreground/15 focus:bg-(--surface)",
              fit ? "h-11 rounded-full" : "h-10 rounded-full",
              // The browser's own clear button is replaced by one drawn like the app's.
              "pe-11 [&::-webkit-search-cancel-button]:appearance-none",
            )}
          />
          {query && (
            <button
              type="button"
              aria-label={t("chats.search.clear")}
              onClick={() => setQuery("")}
              className="hit-area absolute end-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-foreground/[0.08] text-muted-foreground transition-colors hover:bg-foreground/[0.12] hover:text-foreground"
            >
              <X size={14} strokeWidth={2.2} />
            </button>
          )}
        </div>
      </div>
      {scroll ? (
        <div className="scroll-edge min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <LanguageOptions value={value} query={query} onPick={onPick} still />
        </div>
      ) : (
        <LanguageOptions value={value} query={query} onPick={onPick} />
      )}
    </div>
  );
}

// The size of a sheet that holds the whole list: the same however much a search leaves in it.
export const LANGUAGE_SHEET = "h-[min(86dvh,720px)] md:h-[min(620px,calc(100dvh-48px))]";

// Settings → Appearance → Language: the list, always open. Picking a row changes the language at once.
export function LanguageList() {
  const { lang, setLang } = useI18n();
  return (
    <LanguagePicker
      fit
      value={lang}
      onPick={(code) => {
        if (code !== lang) setLang(code);
      }}
    />
  );
}

// Appearance's Language: one row with the language in use, which opens the full list in a sheet, rather than sixty-eight
// languages making the page as long as the list.
export function LanguageSetting() {
  const { t, lang, setLang } = useI18n();
  const [open, setOpen] = useState(false);
  const current = languageInfo(lang);
  return (
    <>
      <Row icon={Globe} title={t("common.language")} subtitle={current.native} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("common.language")} className={LANGUAGE_SHEET} bodyClassName="flex flex-col overflow-hidden">
        <LanguagePicker
          scroll
          value={lang}
          onPick={(code) => {
            if (code !== lang) setLang(code);
            setOpen(false);
          }}
        />
      </Sheet>
    </>
  );
}

// The sign-in screen: one control with the current language's name, which opens the full list in a sheet. Thirty
// languages in a row of chips would take the whole screen, and this way the list still fits a phone.
export function LanguageButton({ value, onChange, className }: { value: Lang; onChange: (lang: Lang) => void; className?: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const current = languageInfo(value);
  const name = t(`common.languageName.${value}`);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={t("common.languageButton", { name })}
        className={cn("focus-inset mx-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground", className)}
      >
        <Globe aria-hidden size={15} />
        <bdi lang={current.locale}>{current.native}</bdi>
        <ChevronDown aria-hidden size={14} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("common.language")} className={LANGUAGE_SHEET} bodyClassName="flex flex-col overflow-hidden">
        <LanguagePicker
          scroll
          value={value}
          onPick={(code) => {
            onChange(code);
            setOpen(false);
          }}
        />
      </Sheet>
    </>
  );
}
