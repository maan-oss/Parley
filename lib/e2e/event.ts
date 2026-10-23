// Events, the browser side. An event's name, start time, place and suggested reminder are sealed in its message (lib/e2e/flow.ts),
// under a content key the message carries (meta.key), as a poll's are. Each person's answer (Going, Maybe, Can't go, or taken
// back) is sealed under that same key, and the server keeps it as meta.answers[person] without reading it. The counts are
// worked out here, from each answer that opens. An event from before events were sealed keeps its plain answers (meta.rsvps).
import type { Id, Meta, RsvpChoice } from "../types";
import { newKey, openWith, sealWith } from "./secret";

const CHOICES: RsvpChoice[] = ["yes", "maybe", "no"];

// A new event's meta, with its content key. The browser that makes the event sets it; it never leaves the browser in the clear.
export function eventMeta(meta: Meta | undefined): Meta {
  return { ...meta, key: newKey() };
}

// A person's answer, sealed. null takes their answer back.
export function sealAnswer(key: string, choice: RsvpChoice | null): Promise<string> {
  return sealWith(key, { choice });
}

// Opens every person's answer. One that doesn't open, or isn't one of the choices, is left out; so is an answer taken back.
export async function openAnswers(key: string, answers: Record<Id, string>): Promise<Record<Id, RsvpChoice>> {
  const out: Record<Id, RsvpChoice> = {};
  for (const [who, cipher] of Object.entries(answers)) {
    const value = await openWith<{ choice?: unknown }>(key, cipher);
    const choice = value?.choice;
    if (typeof choice === "string" && (CHOICES as string[]).includes(choice)) out[who] = choice as RsvpChoice;
  }
  return out;
}

// One person's taps on one event go one after another, so a quick change of mind lands in the order it was made.
const inFlight = new Map<Id, Promise<void>>();

export function castAnswer(eventId: Id, choice: RsvpChoice | null, send: (choice: RsvpChoice | null) => Promise<void>): void {
  const before = inFlight.get(eventId) ?? Promise.resolve();
  const run = before.then(() => send(choice));
  const tail: Promise<void> = run
    .catch((err) => console.error("[event] an answer could not be sent:", err))
    .then(() => {
      if (inFlight.get(eventId) === tail) inFlight.delete(eventId);
    });
  inFlight.set(eventId, tail);
}
