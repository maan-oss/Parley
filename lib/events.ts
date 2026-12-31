import type { Translate } from "./i18n";
import type { Meta } from "./types";

// Events: the reminders one can have, and Add to calendar (a Google Calendar link, or a calendar file in the iCalendar format,
// RFC 5545). Everything here runs in the browser of the person who asks: an event's name, time and place are sealed in its
// message, and leave Parley only for the calendar they pick.

// The reminders an event can have: at the time, or 15 minutes, an hour or a day before it starts.
export const EVENT_REMINDERS = [0, 15, 60, 1440] as const;

// The ones an event for the whole day has instead: 9 in the morning that day, or the day before (minutes before its midnight).
export const DAY_REMINDERS = [-540, 900] as const;

export function beforeLabel(before: number, t: Translate): string {
  if (before === -540) return t("chats.calendar.morningOf");
  if (before === 900) return t("chats.calendar.dayBefore");
  if (before === 0) return t("thread.event.remind.atTime");
  if (before === 15) return t("thread.event.remind.min15");
  if (before === 60) return t("thread.event.remind.hour1");
  return t("thread.event.remind.day1");
}

// An event with no end of its own gets an hour in a calendar.
export const EVENT_LENGTH_MS = 60 * 60_000;

// How an event can repeat: every day, week, month or year, on the same weekday or date, at the same time where its maker is.
export type EventRepeat = NonNullable<Meta["repeat"]>;

export { EVENT_GUESTS_MAX } from "./small";

const DAY = 86_400_000;

// An event's times, from its sealed meta: its first start, its length, how it repeats, and whether it is for the whole day.
type EventTimes = Pick<Meta, "startsAt" | "eventEnds" | "repeat" | "allDay" | "tz">;

// The date a moment falls on in a time zone, as midnight of that date here.
function dateHere(at: number, zone: string): number {
  try {
    const part = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(at).map((p) => [p.type, Number(p.value)]));
    return new Date(part.year, part.month - 1, part.day).getTime();
  } catch {
    return at;
  }
}

// The event's first start here. A birthday on the 5th is on the 5th everywhere, so a day's start is kept by its date.
function firstStart(meta: EventTimes): number {
  const at = meta.startsAt ?? 0;
  return meta.allDay && meta.tz && meta.tz !== deviceZone() ? dateHere(at, meta.tz) : at;
}

// How many days an event for the whole day lasts.
function daysOf(meta: EventTimes): number {
  return meta.eventEnds !== undefined && meta.startsAt !== undefined && meta.eventEnds > meta.startsAt ? Math.max(1, Math.round((meta.eventEnds - meta.startsAt) / DAY)) : 1;
}

function addDays(at: number, n: number): number {
  // Counted on the calendar, not in hours, so the time of day holds across a change of daylight saving.
  const d = new Date(at);
  d.setDate(d.getDate() + n);
  return d.getTime();
}

// The length of one occurrence.
export function eventLength(meta: EventTimes): number {
  if (meta.allDay) return daysOf(meta) * DAY;
  return meta.startsAt !== undefined && meta.eventEnds !== undefined && meta.eventEnds > meta.startsAt ? meta.eventEnds - meta.startsAt : EVENT_LENGTH_MS;
}

// When an occurrence that starts at `start` ends: for one that lasts the whole day, midnight after its last day.
export function eventEnd(meta: EventTimes, start: number): number {
  return meta.allDay ? addDays(start, daysOf(meta)) : start + eventLength(meta);
}

// The clock a repeating event keeps to: its maker's, when that isn't this device's. Nine every Monday in Sydney is nine there all
// year, whatever the clocks do here. (A whole day is kept by its date instead: firstStart.)
function zoneOf(meta: EventTimes): string | undefined {
  return !meta.allDay && meta.tz && meta.tz !== deviceZone() ? meta.tz : undefined;
}

const clocks = new Map<string, Intl.DateTimeFormat | null>();
// What a zone's clock reads at a moment, as if it were UTC. Null for a zone this device doesn't know.
function reads(at: number, zone: string): number | null {
  if (!clocks.has(zone)) {
    try {
      clocks.set(zone, new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }));
    } catch {
      clocks.set(zone, null);
    }
  }
  const p = clocks.get(zone)?.formatToParts(at);
  if (!p) return null;
  const n = (type: string) => Number(p.find((x) => x.type === type)?.value);
  return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute"), n("second"));
}
// The moment a zone's clock reads `wall`. (One the clocks jump over is moved on by the jump, as a clock on the wall would be.)
function whenReads(wall: number, zone: string): number {
  let at = wall;
  for (let i = 0; i < 3; i++) at += wall - (reads(at, zone) ?? wall);
  const off = (reads(at, zone) ?? wall) - wall;
  return off < 0 ? at - off : at;
}

// The start of the n-th occurrence (0 is the first). A monthly event on the 31st falls on the last day of a shorter month, and a
// yearly one on 29 February on the 28th.
function occurrence(startsAt: number, repeat: EventRepeat | undefined, n: number, zone?: string): number {
  if (!repeat || n === 0) return startsAt;
  const wall = zone ? reads(startsAt, zone) : null;
  if (zone && wall !== null) {
    const w = new Date(wall);
    if (repeat === "daily" || repeat === "weekly") w.setUTCDate(w.getUTCDate() + (repeat === "daily" ? 1 : 7) * n);
    else {
      const day = w.getUTCDate();
      w.setUTCDate(1);
      w.setUTCMonth(w.getUTCMonth() + (repeat === "yearly" ? 12 : 1) * n);
      w.setUTCDate(Math.min(day, new Date(Date.UTC(w.getUTCFullYear(), w.getUTCMonth() + 1, 0)).getUTCDate()));
    }
    return whenReads(w.getTime(), zone);
  }
  if (repeat === "daily" || repeat === "weekly") return addDays(startsAt, (repeat === "daily" ? 1 : 7) * n);
  const d = new Date(startsAt);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + (repeat === "yearly" ? 12 : 1) * n);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d.getTime();
}

// The least time between two of an event's occurrences: a rough jump close to a moment, then a step or two.
const STEP: Record<EventRepeat, number> = { daily: DAY, weekly: 7 * DAY, monthly: 31 * DAY, yearly: 366 * DAY };

// The first occurrence that ends after `from`, by its number.
function firstAfter(meta: EventTimes, first: number, from: number): number {
  let n = from > first ? Math.max(0, Math.floor((from - first) / STEP[meta.repeat!]) - 1) : 0;
  while (eventEnd(meta, occurrence(first, meta.repeat, n, zoneOf(meta))) <= from && n < 50_000) n++;
  return n;
}

// When the event next starts: its start, or for one that repeats, the first occurrence that hasn't ended yet.
export function eventStart(meta: EventTimes, now: number): number {
  const first = firstStart(meta);
  return meta.repeat ? occurrence(first, meta.repeat, firstAfter(meta, first, now), zoneOf(meta)) : first;
}

// Every time the event is on between two moments: [start, end) of each, soonest first.
export function eventTimes(meta: EventTimes, from: number, to: number): { start: number; end: number }[] {
  if (meta.startsAt === undefined) return [];
  const first = firstStart(meta);
  const out: { start: number; end: number }[] = [];
  for (let n = meta.repeat ? firstAfter(meta, first, from) : 0; out.length < 400; n++) {
    const start = occurrence(first, meta.repeat, n, zoneOf(meta));
    if (start >= to) break;
    const end = eventEnd(meta, start);
    if (end > from) out.push({ start, end });
    if (!meta.repeat) break;
  }
  return out;
}

// An event has passed when it has ended and doesn't repeat.
export function eventPast(meta: EventTimes, now: number): boolean {
  return !meta.repeat && meta.startsAt !== undefined && eventEnd(meta, firstStart(meta)) < now;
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
  allDay?: boolean;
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
  return repeat ? `RRULE:FREQ=${repeat.toUpperCase()}` : null;
}

// A time as iCalendar and Google write it in UTC: 20261023T183000Z.
function utc(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

// A date as they write a whole day: 20261023.
function day(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
}

// Google Calendar's page for a new event, filled in.
export function googleCalendarUrl(e: CalendarEvent): string {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: e.title,
    dates: e.allDay ? `${day(e.startsAt)}/${day(e.endsAt ?? addDays(e.startsAt, 1))}` : `${utc(e.startsAt)}/${utc(e.endsAt ?? e.startsAt + EVENT_LENGTH_MS)}`,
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
    ...(e.allDay
      ? [`DTSTART;VALUE=DATE:${day(e.startsAt)}`, `DTEND;VALUE=DATE:${day(e.endsAt ?? addDays(e.startsAt, 1))}`]
      : [`DTSTART:${utc(e.startsAt)}`, `DTEND:${utc(e.endsAt ?? e.startsAt + EVENT_LENGTH_MS)}`]),
    ...(rrule(e.repeat) ? [rrule(e.repeat)!] : []),
    `SUMMARY:${text(e.title)}`,
    ...(e.place ? [`LOCATION:${text(e.place)}`] : []),
    ...(e.callUrl ? [`URL:${e.callUrl}`] : []),
    `DESCRIPTION:${text(calendarNote(e))}`,
    ...(e.before !== undefined
      ? ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${text(e.title)}`, `TRIGGER:${e.before === 0 ? "PT0M" : e.before < 0 ? `PT${-e.before}M` : `-PT${e.before}M`}`, "END:VALARM"]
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
