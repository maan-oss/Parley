import type { Translate } from "./i18n";

// Events: the reminders one can have, and Add to calendar (a Google Calendar link, or a calendar file in the iCalendar format,
// RFC 5545). Everything here runs in the browser of the person who asks: an event's name, time and place are sealed in its
// message, and leave Parley only for the calendar they pick.

// The reminders an event can have: at the time, or 15 minutes, an hour or a day before it starts.
export const EVENT_REMINDERS = [0, 15, 60, 1440] as const;

export function beforeLabel(before: number, t: Translate): string {
  if (before === 0) return t("thread.event.remind.atTime");
  if (before === 15) return t("thread.event.remind.min15");
  if (before === 60) return t("thread.event.remind.hour1");
  return t("thread.event.remind.day1");
}

// An event with no end of its own gets an hour in a calendar.
export const EVENT_LENGTH_MS = 60 * 60_000;

// How an event can repeat: every week or every month, on the same weekday or date, at the same time where its maker is.
export type EventRepeat = "weekly" | "monthly";
export const EVENT_REPEATS: readonly EventRepeat[] = ["weekly", "monthly"];

// The most guests one person can bring to an event that allows them.
export const EVENT_GUESTS_MAX = 5;

// An event's times, from its sealed meta: its first start, its length, and how it repeats.
interface EventTimes {
  startsAt?: number;
  eventEnds?: number;
  repeat?: EventRepeat;
}

// The length of one occurrence.
export function eventLength(meta: EventTimes): number {
  return meta.startsAt !== undefined && meta.eventEnds !== undefined && meta.eventEnds > meta.startsAt ? meta.eventEnds - meta.startsAt : EVENT_LENGTH_MS;
}

// The start of the n-th occurrence (0 is the first). A monthly event on the 31st falls on the last day of a shorter month.
export function occurrence(startsAt: number, repeat: EventRepeat | undefined, n: number): number {
  if (!repeat || n === 0) return startsAt;
  if (repeat === "weekly") {
    // Counted on the calendar, not in hours, so the time of day holds across a change of daylight saving.
    const d = new Date(startsAt);
    d.setDate(d.getDate() + 7 * n);
    return d.getTime();
  }
  const d = new Date(startsAt);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d.getTime();
}

// When the event next starts: its start, or for one that repeats, the first occurrence that hasn't ended yet.
export function eventStart(meta: EventTimes, now: number): number {
  const first = meta.startsAt ?? 0;
  if (!meta.repeat) return first;
  const length = eventLength(meta);
  let n = 0;
  // A rough jump close to now first, then step: at most a few steps either way.
  const step = meta.repeat === "weekly" ? 7 * 86_400_000 : 28 * 86_400_000;
  if (now > first) n = Math.max(0, Math.floor((now - first) / step) - 1);
  while (occurrence(first, meta.repeat, n) + length <= now && n < 5000) n++;
  return occurrence(first, meta.repeat, n);
}

// An event has passed when it has ended and doesn't repeat.
export function eventPast(meta: EventTimes, now: number): boolean {
  return !meta.repeat && meta.startsAt !== undefined && meta.startsAt + eventLength(meta) < now;
}

// The city of a time zone, for "7:00 pm in Brisbane": the last part of its name, with spaces for underscores.
export function zoneCity(zone: string): string {
  return (zone.split("/").pop() ?? zone).replace(/_/g, " ");
}

// This device's time zone, which a new event carries so people elsewhere see the time where its maker is too.
export function deviceZone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

// Whether two time zones show a different time at this moment.
export function zonesDiffer(a: string | undefined, b: string | undefined, at: number): boolean {
  if (!a || !b || a === b) return false;
  try {
    const f = (zone: string) => new Intl.DateTimeFormat("en-US", { timeZone: zone, hour: "numeric", minute: "numeric", day: "numeric", hourCycle: "h23" }).format(at);
    return f(a) !== f(b);
  } catch {
    return false;
  }
}

export interface CalendarEvent {
  id: string;
  title: string;
  startsAt: number;
  // When it ends; an hour after it starts when it has no end of its own.
  endsAt?: number;
  repeat?: EventRepeat;
  place?: string;
  // What the event is about, and its call link, as its maker wrote them.
  details?: string;
  callUrl?: string;
  // A line about where the event comes from, in the person's language.
  note: string;
  // A reminder this many minutes before, when the person has one.
  before?: number;
}

function calendarNote(e: CalendarEvent): string {
  return [e.details, e.callUrl, e.note].filter(Boolean).join("\n\n");
}

function rrule(repeat: EventRepeat | undefined): string | null {
  return repeat === "weekly" ? "RRULE:FREQ=WEEKLY" : repeat === "monthly" ? "RRULE:FREQ=MONTHLY" : null;
}

// A time as iCalendar and Google write it in UTC: 20261023T183000Z.
function utc(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

// Google Calendar's page for a new event, filled in.
export function googleCalendarUrl(e: CalendarEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: `${utc(e.startsAt)}/${utc(e.endsAt ?? e.startsAt + EVENT_LENGTH_MS)}`,
    details: calendarNote(e),
  });
  if (e.place) params.set("location", e.place);
  const rule = rrule(e.repeat);
  if (rule) params.set("recur", rule);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

// A text value as iCalendar wants it: backslashes, semicolons, commas and line breaks escaped.
function text(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

// Lines of more than 75 bytes are folded: the rest goes on the next line after a space, never splitting a character.
function fold(line: string): string {
  const encoder = new TextEncoder();
  if (encoder.encode(line).length <= 75) return line;
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      out.push(current);
      current = "";
      bytes = 0;
    }
    current += ch;
    bytes += size;
  }
  out.push(current);
  return out.join("\r\n ");
}

// The event as a calendar file (.ics) that Apple Calendar, Outlook, Google Calendar and most calendar apps open.
export function icsFor(e: CalendarEvent, now = Date.now()): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Parley//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.id.replace(/[^A-Za-z0-9_-]/g, "")}@parley`,
    `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(e.startsAt)}`,
    `DTEND:${utc(e.endsAt ?? e.startsAt + EVENT_LENGTH_MS)}`,
    ...(rrule(e.repeat) ? [rrule(e.repeat)!] : []),
    `SUMMARY:${text(e.title)}`,
    ...(e.place ? [`LOCATION:${text(e.place)}`] : []),
    ...(e.callUrl ? [`URL:${e.callUrl}`] : []),
    `DESCRIPTION:${text(calendarNote(e))}`,
    ...(e.before !== undefined
      ? ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${text(e.title)}`, `TRIGGER:${e.before === 0 ? "PT0M" : `-PT${e.before}M`}`, "END:VALARM"]
      : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.map(fold).join("\r\n")}\r\n`;
}

// A file name for the event: its title with what a file system can't take left out.
export function icsName(title: string): string {
  const clean = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
  return `${clean || "event"}.ics`;
}
