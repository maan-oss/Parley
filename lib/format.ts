// Dates, times and sizes as the screens show them. Each takes the language last and defaults to English,
// so screens not yet converted keep their output; converted screens pass the person's language, or use
// useFormat() from components/parley/i18n.tsx. The work is done in lib/i18n/format.ts.

import { formatters } from "./i18n/format";
import { DEFAULT_LANG, type Lang } from "./i18n/languages";

function startOfDay(ts: number) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function clock(ts: number, lang: Lang = DEFAULT_LANG) {
  return formatters(lang).clock(ts);
}

export function sameDay(a: number, b: number) {
  return startOfDay(a) === startOfDay(b);
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
