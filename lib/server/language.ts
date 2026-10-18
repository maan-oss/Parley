import { cache } from "react";
import { cookies } from "next/headers";
import { one } from "./pg";
import { cookieSecure, currentUserId } from "./accounts";
import { DEFAULT_LANG, LANG_COOKIE, LANG_COOKIE_MAX_AGE, isLang, parseLang, type Lang } from "../i18n/languages";

// The language an account has chosen. Accounts saved before languages existed read as English,
// as they do in the browser (normaliseState in lib/defaults.ts).
export async function accountLanguage(userId: string): Promise<Lang> {
  const row = await one<{ json: string }>("SELECT json FROM docs WHERE user_id = ?", [userId]);
  const lang = row ? (JSON.parse(row.json) as { settings?: { language?: unknown } | null }).settings?.language : undefined;
  return isLang(lang) ? lang : DEFAULT_LANG;
}

// The language this request is drawn in: the signed-in account's setting, else the choice made on the
// welcome screen (the cookie), else English. The root layout uses it for <html lang dir> and the first paint,
// so nothing flashes in English or left to right first.
// Worked out once per request, however many places ask (the layout and its metadata both do).
export const requestLanguage = cache(async (): Promise<Lang> => {
  const userId = await currentUserId();
  if (userId) return await accountLanguage(userId);
  return parseLang((await cookies()).get(LANG_COOKIE)?.value);
});

// Keeps the cookie in step with the account, so signing out leaves the welcome screen in the same language.
// Server actions only: a cookie can't be set while a page renders. The browser writes the same cookie
// when the choice changes on screen (components/parley/i18n.tsx), so it is not httpOnly.
export async function rememberLanguage(lang: Lang) {
  (await cookies()).set(LANG_COOKIE, lang, { path: "/", sameSite: "lax", secure: await cookieSecure(), httpOnly: false, maxAge: LANG_COOKIE_MAX_AGE });
}
