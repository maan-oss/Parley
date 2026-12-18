// Dates, times, durations, sizes and counts in a language's own way, with Intl.
// English (en-AU) gives exactly what Parley showed before it had languages.
//
// In components: const f = useFormat(); f.clock(message.createdAt). Outside React: formatters(lang).

import { t } from "./index";
import { languageInfo, type Lang } from "./languages";

export interface Formatters {
  // "3:05 pm"
  clock(ts: number): string;
  // The chat list's time: the clock today, "Yesterday", a weekday this week, else a date.
  listTime(ts: number): string;
  // The divider between days in a chat: "Today", "Yesterday", a weekday, else a date.
  dayLabel(ts: number): string;
  // "online", "last seen today at 3:05 pm", "last seen 12 Oct", or "" when it's hidden.
  lastSeenText(online: boolean, lastSeen: number | null): string;
  // "1:05", "1:02:03", or "" for nothing.
  callDuration(seconds: number): string;
  // "512 B", "12 KB", "1.5 MB".
  bytes(n: number): string;
  // "12 Oct 2026"
  date(ts: number): string;
  // "12 Oct 2026, 3:05 pm": a moment to the minute (when a device was linked, or last used).
  dateTime(ts: number): string;
  // A count with the language's digits and grouping: "1,234", "1 234", "1.234".
  number(n: number): string;
  // "in 5 minutes", "2 hours ago", "tomorrow".
  relative(value: number, unit: Intl.RelativeTimeFormatUnit): string;
  // A straight-line distance as people say it: "40 m", "350 m", "1.2 km", "18 km". Close by to the nearest 10 m, then
  // 50 m, then kilometres with one decimal under 10 km.
  distance(meters: number): string;
}

// Times are drawn in the person's own time zone (the browser's). The server draws the first paint in the zone the
// browser told it last time (the parley_tz cookie, see components/parley/i18n.tsx); without one it uses its own,
// and the browser redraws in its zone once the page is up.
export const TZ_COOKIE = "parley_tz";

export function isTimeZone(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 64 || !/^[A-Za-z0-9_+\-/]+$/.test(value)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

function build(lang: Lang, timeZone?: string): Formatters {
  const locale = languageInfo(lang).locale;
  const zone = timeZone ? { timeZone } : {};
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", ...zone });
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "long", ...zone });
  const shortWeekday = new Intl.DateTimeFormat(locale, { weekday: "short", ...zone });
  const fullDate = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", ...zone });
  const dayMonth = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", ...zone });
  const fullDateTime = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", ...zone });
  // Which day a moment falls on, in that zone: days since 1970.
  const ymd = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", ...zone });
  const dayIndex = (ts: number) => {
    const [y, m, d] = ymd.format(ts).split("-").map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
  };
  const daysAgo = (ts: number) => dayIndex(Date.now()) - dayIndex(ts);
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const count = new Intl.NumberFormat(locale);
  const whole = new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 0 });
  const tenths = new Intl.NumberFormat(locale, { useGrouping: false, minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const twoDigits = new Intl.NumberFormat(locale, { useGrouping: false, minimumIntegerDigits: 2 });
  const metres = new Intl.NumberFormat(locale, { style: "unit", unit: "meter", unitDisplay: "short", maximumFractionDigits: 0 });
  const nearKm = new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer", unitDisplay: "short", maximumFractionDigits: 1 });
  const farKm = new Intl.NumberFormat(locale, { style: "unit", unit: "kilometer", unitDisplay: "short", maximumFractionDigits: 0 });

  // "today" and "yesterday" as labels start with a capital where the script has one.
  const label = (s: string) => s.charAt(0).toLocaleUpperCase(locale) + s.slice(1);
  const today = label(relative.format(0, "day"));
  const yesterday = label(relative.format(-1, "day"));

  return {
    clock: (ts) => time.format(ts),
    listTime(ts) {
      if (!ts) return "";
      const days = daysAgo(ts);
      if (days <= 0) return time.format(ts);
      if (days === 1) return yesterday;
      if (days < 7) return shortWeekday.format(ts);
      // This year's dates leave the year off ("9 Nov"), so a list's time column stays short.
      return new Date(ts).getFullYear() === new Date().getFullYear() ? dayMonth.format(ts) : fullDate.format(ts);
    },
    dayLabel(ts) {
      const days = daysAgo(ts);
      if (days <= 0) return today;
      if (days === 1) return yesterday;
      if (days < 7) return weekday.format(ts);
      return fullDate.format(ts);
    },
    lastSeenText(online, lastSeen) {
      if (online) return t(lang, "common.presence.online");
      if (!lastSeen) return "";
      const days = daysAgo(lastSeen);
      if (days <= 0) return t(lang, "common.presence.lastSeenToday", { time: time.format(lastSeen) });
      if (days === 1) return t(lang, "common.presence.lastSeenYesterday", { time: time.format(lastSeen) });
      return t(lang, "common.presence.lastSeenOn", { date: dayMonth.format(lastSeen) });
    },
    callDuration(seconds) {
      if (!seconds) return "";
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      return h ? `${whole.format(h)}:${twoDigits.format(m)}:${twoDigits.format(s)}` : `${whole.format(m)}:${twoDigits.format(s)}`;
    },
    bytes(n) {
      // A unit moves up at 1,000 of it, not 1,024: never "1,021 MB", which reads as a gigabyte that forgot to say so.
      if (n < 1000) return t(lang, "common.size.bytes", { n: whole.format(n) });
      if (n < 1000 * 1024) return t(lang, "common.size.kilobytes", { n: whole.format(n / 1024) });
      if (n < 1000 * 1024 * 1024) return t(lang, "common.size.megabytes", { n: tenths.format(n / 1024 / 1024) });
      return t(lang, "common.size.gigabytes", { n: tenths.format(n / 1024 / 1024 / 1024) });
    },
    date: (ts) => fullDate.format(ts),
    dateTime: (ts) => fullDateTime.format(ts),
    number: (n) => count.format(n),
    relative: (value, unit) => relative.format(value, unit),
    distance(meters) {
      const m = Math.max(0, meters);
      const step = m < 200 ? 10 : 50;
      const near = Math.max(step, Math.round(m / step) * step);
      if (near < 1000) return metres.format(near);
      return m >= 9_950 ? farKm.format(m / 1000) : nearKm.format(m / 1000);
    },
  };
}

const cache = new Map<string, Formatters>();

export function formatters(lang: Lang, timeZone?: string): Formatters {
  const key = `${lang}|${timeZone ?? ""}`;
  let f = cache.get(key);
  if (!f) cache.set(key, (f = build(lang, timeZone)));
  return f;
}
