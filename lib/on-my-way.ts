import type { LiveDest, Message } from "./types";
import { findPlaces } from "./place-names";

const DAY = 24 * 60 * 60_000;
// Where they are meeting, from the chat's own last words: the newest place sent as a pin, or named ("Meet at the Ferry Building?").
// A name still has to be looked up, which happens only once Share ETA is tapped.
export function meetingPlace(messages: readonly Message[], now: number): { dest: LiveDest } | { name: string } | null {
  for (let i = messages.length - 1, seen = 0; i >= 0 && seen < 40; i--, seen++) {
    const m = messages[i];
    if (now - m.createdAt > DAY) return null;
    if (m.deleted) continue;
    if (m.kind === "location" && !m.meta.live && !m.meta.arrived && typeof m.meta.lat === "number" && typeof m.meta.lng === "number") {
      const place = m.meta.place;
      return { dest: { lat: m.meta.lat, lng: m.meta.lng, ...(place && place !== "My current location" ? { name: place } : {}) } };
    }
    if (m.kind === "text" && !m.meta.undecryptable) {
      const named = findPlaces(m.body).at(-1);
      if (named) return { name: named.name };
    }
  }
  return null;
}

// Roughly how long the way there takes, from the distance as the crow flies: there is no road map to ask, and asking a company for a
// route would tell it where someone is. On foot for a short way, by car for the rest, slower in a city than between two.
export function roughWay(meters: number): { minutes: number; car: boolean } {
  if (meters <= 1000) return { minutes: Math.max(1, Math.round(meters / 80)), car: false };
  const minutes = meters <= 10_000 ? meters / 500 + 2 : 22 + (meters - 10_000) / 1200;
  return { minutes: Math.max(1, Math.round(minutes)), car: true };
}
