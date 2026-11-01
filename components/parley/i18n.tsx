"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useReducer, useState, type ReactNode } from "react";
import { DEFAULT_LANG, LANG_COOKIE, addStrings, isLoaded, languageInfo, loadLanguage, translator, type Direction, type Lang, type Strings, type Translate } from "@/lib/i18n";
import { LANG_COOKIE_MAX_AGE } from "@/lib/i18n/languages";
import { formatters, isTimeZone, TZ_COOKIE, type Formatters } from "@/lib/i18n/format";
import type { Failure } from "@/lib/i18n/errors";

// The language every screen is drawn in, and the tools to draw it:
//
//   const t = useT();             t("common.save"), t("errors.auth.tooManyAttempts", { count: 15 })
//   const f = useFormat();        f.clock(ts), f.listTime(ts), f.bytes(n)
//   const { lang, dir, errorText, setLang } = useI18n();
//
// Before sign-in the language comes from the parley_lang cookie (chosen on the welcome screen). Signed in,
// it is the account's Language setting, and setLang changes that setting. See lib/i18n/CONVENTIONS.md.

interface I18n {
  lang: Lang;
  dir: Direction;
  // The Intl locale, for anything formatted by hand.
  locale: string;
  t: Translate;
  format: Formatters;
  // A refusal from the server in this language: its code when it has one, else the English it came with.
  errorText: (failure: Pick<Failure, "error" | "code" | "vars">) => string;
  setLang: (lang: Lang) => void;
  // The zone times are drawn in: the browser's, once the page is up.
  timeZone?: string;
}

const Ctx = createContext<I18n | null>(null);

function makeI18n(lang: Lang, setLang: (lang: Lang) => void, timeZone?: string): I18n {
  const info = languageInfo(lang);
  const t = translator(lang);
  return {
    lang,
    dir: info.dir,
    locale: info.locale,
    t,
    format: formatters(lang, timeZone),
    errorText: (f) => (f.code ? t(`errors.${f.code}`, f.vars) : f.error),
    setLang,
    timeZone,
  };
}

// After the first paint: the browser's own zone. When the server drew the page in another one (no cookie yet, or
// the person travelled), the times are drawn again in this one, and the cookie remembers it.
function useBrowserTimeZone(initial: string | undefined) {
  const [zone, setZone] = useState(initial);
  useEffect(() => {
    let mine: string | undefined;
    try {
      mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return;
    }
    if (!isTimeZone(mine)) return;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    if (!document.cookie.split("; ").includes(`${TZ_COOKIE}=${encodeURIComponent(mine)}`)) {
      document.cookie = `${TZ_COOKIE}=${encodeURIComponent(mine)}; Path=/; Max-Age=${LANG_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
    }
    if (mine !== initial) {
      const tz = mine;
      // A frame later, so the page hydrates as the server drew it first.
      const id = requestAnimationFrame(() => setZone(tz));
      return () => cancelAnimationFrame(id);
    }
  }, [initial]);
  return zone;
}

// Turns the page to a language now (<html lang dir>) and keeps it in the cookie for the next page load.
function applyLanguage(lang: Lang) {
  const { locale, dir } = languageInfo(lang);
  const root = document.documentElement;
  if (root.lang !== locale) root.lang = locale;
  if (root.dir !== dir) root.dir = dir;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const cookie = `${LANG_COOKIE}=${lang}`;
  if (!document.cookie.split("; ").includes(cookie)) document.cookie = `${cookie}; Path=/; Max-Age=${LANG_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
}

// At the root of every page (app/layout.tsx). `initial` is the language the server drew the page in
// (lib/server/language.ts), so the first paint and hydration agree.
// `strings` are the page's language, sent by the server with the page (English too), so the first paint is in that language
// without another download. A language switched to later loads first, then the page turns to it.
export function I18nProvider({ initial, strings, timeZone, children }: { initial: Lang; strings?: Strings; timeZone?: string; children: ReactNode }) {
  if (strings) addStrings(initial, strings);
  const [lang, setLangState] = useState(initial);
  const zone = useBrowserTimeZone(timeZone);
  const setLang = useCallback((next: Lang) => {
    loadLanguage(next).then(
      () => {
        setLangState(next);
        applyLanguage(next);
      },
      (err: unknown) => console.error("loading a language failed", err),
    );
  }, []);
  const value = useMemo(() => makeI18n(lang, setLang, zone), [lang, setLang, zone]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// Inside the signed-in app (AppProvider): the account's setting is the language, and changing it saves the
// setting, which reaches the person's other devices. The page-level language, the cookie and <html lang dir>
// follow it before paint, so a change made anywhere turns the whole app at once.
export function AccountLanguage({ lang, onChange, children }: { lang: Lang; onChange: (lang: Lang) => void; children: ReactNode }) {
  const page = useContext(Ctx);
  const pageLang = page?.lang;
  const setPageLang = page?.setLang;
  // A language the account chose on another device may not be loaded here yet. The page draws in English until
  // it is, then redraws in that language.
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const ready = isLoaded(lang);
  useEffect(() => {
    if (!ready) loadLanguage(lang).then(redraw, () => {});
  }, [lang, ready]);
  useLayoutEffect(() => {
    if (setPageLang && pageLang !== lang) setPageLang(lang);
    else applyLanguage(lang);
  }, [lang, pageLang, setPageLang]);
  // A new value once the language is in place, so everything under it draws with its words.
  const zone = page?.timeZone;
  const value = useMemo(() => ({ ...makeI18n(lang, onChange, zone), ready }), [lang, onChange, ready, zone]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const ENGLISH = makeI18n(DEFAULT_LANG, () => {});

export function useI18n(): I18n {
  return useContext(Ctx) ?? ENGLISH;
}

export function useT(): Translate {
  return useI18n().t;
}

export function useFormat(): Formatters {
  return useI18n().format;
}
