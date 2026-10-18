import type { Chat } from "./types";
import { t } from "./i18n";
import { formatters } from "./i18n/format";
import { DEFAULT_LANG, languageInfo, type Lang } from "./i18n/languages";

const HOUR = 3_600_000;

// The lengths offered when muting a chat, as in WhatsApp. `label` is the English; screens use muteChoiceLabel.
export const MUTE_CHOICES: { key: "8h" | "1w" | "always"; label: string }[] = [
  { key: "8h", label: "8 hours" },
  { key: "1w", label: "1 week" },
  { key: "always", label: "Always" },
];

// "8 hours", "1 week", "Always", in the language's own words.
export function muteChoiceLabel(key: "8h" | "1w" | "always", lang: Lang = DEFAULT_LANG): string {
  if (key === "always") return t(lang, "info.mute.always");
  const locale = languageInfo(lang).locale;
  const unit = new Intl.NumberFormat(locale, { style: "unit", unit: key === "8h" ? "hour" : "week", unitDisplay: "long" });
  return unit.format(key === "8h" ? 8 : 1);
}

export function muteUntil(key: "8h" | "1w" | "always", now = Date.now()): Chat["mutedUntil"] {
  if (key === "always") return "always";
  return now + (key === "8h" ? 8 : 7 * 24) * HOUR;
}

// Whether alerts and sounds for this chat are off right now. A timed mute simply runs out.
export function isMuted(chat: Pick<Chat, "mutedUntil">, now = Date.now()): boolean {
  return chat.mutedUntil === "always" || (typeof chat.mutedUntil === "number" && chat.mutedUntil > now);
}

// Time left on a timed mute, short enough for the chat list: "45m", "7h", "6d" (in the language's own short
// units). Null when not timed.
export function muteLeftShort(chat: Pick<Chat, "mutedUntil">, now = Date.now(), lang: Lang = DEFAULT_LANG): string | null {
  if (typeof chat.mutedUntil !== "number" || chat.mutedUntil <= now) return null;
  // The screen's clock can lag by up to a minute, so a fresh 8-hour mute still reads "8h", not "9h".
  const left = Math.max(0, chat.mutedUntil - now - 60_000);
  const locale = languageInfo(lang).locale;
  const short = (unit: "minute" | "hour" | "day", n: number) => new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "narrow" }).format(n);
  if (left < HOUR) return short("minute", Math.max(1, Math.ceil(left / 60_000)));
  if (left < 24 * HOUR) return short("hour", Math.ceil(left / HOUR));
  return short("day", Math.ceil(left / (24 * HOUR)));
}

// The same, written out for the info screen, short enough for a phone: "Muted always",
// "Muted until 9:40 pm", "Muted until Sat 9:40 pm", "Muted until 19 Oct".
export function muteSummary(chat: Pick<Chat, "mutedUntil">, now = Date.now(), lang: Lang = DEFAULT_LANG): string {
  if (chat.mutedUntil === "always") return t(lang, "info.mute.summaryAlways");
  if (!isMuted(chat, now)) return t(lang, "info.mute.summaryOff");
  const until = new Date(chat.mutedUntil as number);
  const locale = languageInfo(lang).locale;
  const time = formatters(lang).clock(until.getTime());
  if (until.toDateString() === new Date(now).toDateString()) return t(lang, "info.mute.summaryUntil", { time });
  if (until.getTime() - now < 6 * 24 * HOUR) {
    return t(lang, "info.mute.summaryUntilDay", { day: new Intl.DateTimeFormat(locale, { weekday: "short" }).format(until), time });
  }
  return t(lang, "info.mute.summaryUntilDate", { date: new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(until) });
}
