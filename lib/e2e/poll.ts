// Polls, the browser side. A poll's question, options and multi are sealed in its message (lib/e2e/flow.ts), under a content key
// the message carries (meta.key). A vote is the voter's whole selection of options, sealed under that same key, and the server
// keeps it as meta.votes[voter] without reading it. The tally is worked out here, from each voter's opened selection.
import type { Id, Meta } from "../types";
import { newKey, openWith, sealWith } from "./secret";

// A new poll's meta, with its content key. The browser that makes the poll sets it, and it never leaves the browser in the clear.
export function pollMeta(meta: Meta | undefined): Meta {
  return { ...meta, key: newKey() };
}

// A voter's whole selection, sealed. The numbers are option indexes (one number for a single-choice poll).
export function sealVote(key: string, choices: number[]): Promise<string> {
  return sealWith(key, { choices });
}

// Opens every voter's selection. A selection that doesn't open, or isn't a list of option indexes, is left out.
export async function openVotes(key: string, votes: Record<Id, string>): Promise<Record<Id, number[]>> {
  const out: Record<Id, number[]> = {};
  for (const [voter, cipher] of Object.entries(votes)) {
    const value = await openWith<{ choices?: unknown }>(key, cipher);
    const choices = value?.choices;
    if (Array.isArray(choices) && choices.every((i) => Number.isInteger(i) && i >= 0)) out[voter] = [...new Set(choices as number[])];
  }
  return out;
}

// A voter's taps on one poll are sent one after another, and each tap builds on the selection the last one sent, so a quick
// second tap keeps the first. Once everything sent has gone, the next tap starts again from what the poll shows.
const inFlight = new Map<Id, { picks: number[]; tail: Promise<void> }>();

// `current` is the voter's selection as the poll shows it. `pick` turns the selection it builds on into the new one, and
// `send` seals and sends that new selection.
export function castVote(pollId: Id, current: number[], pick: (picks: number[]) => number[], send: (choices: number[]) => Promise<void>): void {
  const before = inFlight.get(pollId);
  const choices = pick(before ? before.picks : current).slice().sort((a, b) => a - b);
  const run = (before ? before.tail : Promise.resolve()).then(() => send(choices));
  const tail: Promise<void> = run
    .catch((err) => console.error("[poll] a vote could not be sent:", err))
    .then(() => {
      if (inFlight.get(pollId)?.tail === tail) inFlight.delete(pollId);
    });
  inFlight.set(pollId, { picks: choices, tail });
}
