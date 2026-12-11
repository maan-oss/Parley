import { cache } from "react";
import { cookies } from "next/headers";
import { one } from "./pg";
import { cookieSecure, currentUserId } from "./accounts";
import { DEFAULT_LANG, LANG_COOKIE, LANG_COOKIE_MAX_AGE, isLang, parseLang, type Lang } from "../i18n/languages";
import { THEME_COOKIE, isThemeMode, parseTheme } from "../theme";
import type { ThemeMode } from "../types";

// The language an account has chosen. Accounts saved before languages existed read as English,
// as they do in the browser (normaliseState in lib/defaults.ts).
export async function accountLanguage(userId: string): Promise<Lang> {
  const row = await one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [userId]);
  const lang = row ? (JSON.parse(row.json) as { settings?: { language?: unknown } | null }).settings?.language : undefined;
  return isLang(lang) ? lang : DEFAULT_LANG;
}

// The text sizes Settings → Appearance offers (Settings["textScale"]).
const TEXT_SCALES: readonly number[] = [1, 1.12, 1.25];

// The language, theme and text size this request is drawn in: the signed-in account's settings, else the choices this browser made
// before (the cookies: the language picked on the welcome screen, the theme the app last drew in), else English and light.
// The root layout uses them for <html lang dir class> and the first paint, so nothing flashes in English, left to right, or
// in the other theme first. Worked out once per request, however many places ask (the layout, its metadata and its
// viewport all do), from one read of the account.
const requestLook = cache(async (): Promise<{ lang: Lang; theme: ThemeMode; textScale: number; userId: string | null }> => {
  const userId = await currentUserId();
  const jar = await cookies();
  const theme = parseTheme(jar.get(THEME_COOKIE)?.value);
  if (!userId) return { lang: parseLang(jar.get(LANG_COOKIE)?.value), theme, textScale: 1, userId };
  const row = await one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [userId]);
  const settings = row ? (JSON.parse(row.json) as { settings?: { language?: unknown; theme?: unknown; textScale?: unknown } | null }).settings : undefined;
  const textScale = TEXT_SCALES.includes(settings?.textScale as number) ? (settings?.textScale as number) : 1;
  return { lang: isLang(settings?.language) ? settings.language : DEFAULT_LANG, theme: isThemeMode(settings?.theme) ? settings.theme : theme, textScale, userId };
});

// The account's text size, for <html> (app/layout.tsx), so a page is drawn at it from the first paint. Set only once the app
// had started, every page opened at a larger size drew its words small and then grew them, and a chat opened by its address
// was left part way up once its messages grew, instead of at the newest.
export async function requestTextScale(): Promise<number> {
  return (await requestLook()).textScale;
}

// The account this request is drawn for, from the same read: the root layout writes it into the page, so everything the page
// keeps on the device goes under that account's names (lib/account-space.ts).
export async function requestAccount(): Promise<string | null> {
  return (await requestLook()).userId;
}

export async function requestLanguage(): Promise<Lang> {
  return (await requestLook()).lang;
}

export async function requestTheme(): Promise<ThemeMode> {
  return (await requestLook()).theme;
}

// Keeps the cookie in step with the account, so signing out leaves the welcome screen in the same language.
// Server actions only: a cookie can't be set while a page renders. The browser writes the same cookie
// when the choice changes on screen (components/parley/i18n.tsx), so it is not httpOnly.
export async function rememberLanguage(lang: Lang) {
  (await cookies()).set(LANG_COOKIE, lang, { path: "/", sameSite: "lax", secure: await cookieSecure(), httpOnly: false, maxAge: LANG_COOKIE_MAX_AGE });
}
