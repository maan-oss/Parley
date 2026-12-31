import type { Meta } from "./types";

// What an event says of itself, all of it sealed in its message, and so what its maker can change later (an "edit" of the
// message). Its key and everyone's answers are not among them: they stay as they were.
const KEYS = ["title", "startsAt", "eventEnds", "allDay", "repeat", "tz", "place", "details", "remind", "guests", "callUrl"] as const;

export type EventDetails = Pick<Meta, (typeof KEYS)[number]>;

export function eventDetails(meta: Meta): EventDetails {
  return Object.fromEntries(KEYS.filter((k) => meta[k] !== undefined).map((k) => [k, meta[k]])) as EventDetails;
}

// An event's meta with its new details in place of the ones it had.
export function withDetails(meta: Meta, next: EventDetails): Meta {
  const kept: Meta = { ...meta };
  for (const k of KEYS) delete kept[k];
  return { ...kept, ...eventDetails(next) };
}
