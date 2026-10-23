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

// An event has a start and no end, so a calendar gets an hour.
export const EVENT_LENGTH_MS = 60 * 60_000;

export interface CalendarEvent {
  id: string;
  title: string;
  startsAt: number;
  place?: string;
  // A line about where the event comes from, in the person's language.
  note: string;
  // A reminder this many minutes before, when the person has one.
  before?: number;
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
    dates: `${utc(e.startsAt)}/${utc(e.startsAt + EVENT_LENGTH_MS)}`,
    details: e.note,
  });
  if (e.place) params.set("location", e.place);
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
    `DTEND:${utc(e.startsAt + EVENT_LENGTH_MS)}`,
    `SUMMARY:${text(e.title)}`,
    ...(e.place ? [`LOCATION:${text(e.place)}`] : []),
    `DESCRIPTION:${text(e.note)}`,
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
