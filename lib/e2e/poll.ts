// Polls, the browser side. A poll's question, options and multi are sealed in its message (lib/e2e/flow.ts), under a content key
// the message carries (meta.key). A vote is the voter's whole ballot, sealed under that same key, and the server keeps it as
// meta.votes[voter] without reading it. The tally is worked out here, from each voter's opened ballot.
//
// What else a poll can be is sealed in it too, so the server never knows: a quiz (meta.quiz, its right answer and why), one that
// hides who voted (meta.hideVoters), and one people can add options to (meta.addable). An option someone adds travels in their
// own ballot, so it needs nothing new from the server: each voter's ballot carries the options they added, with the time they
// added each, and every browser lists them in that order after the poll's own options.
import type { Id, Meta } from "../types";
import { newKey, openWith, sealWith } from "./secret";

// The most options one person can add to a poll, and how long one can be.
export const ADDED_OPTIONS_MAX = 2;
export const OPTION_TEXT_MAX = 80;

// A new poll's meta, with its content key. The browser that makes the poll sets it, and it never leaves the browser in the clear.
export function pollMeta(meta: Meta | undefined): Meta {
  return { ...meta, key: newKey() };
}

// A voter's ballot: the poll's own options they picked (indexes), the added options they picked (by id, see addedId), and the
// options they added themselves.
export interface Ballot {
  choices: number[];
  extra: string[];
  added: AddedOption[];
}

export interface AddedOption {
  text: string;
  at: number;
}

export const EMPTY_BALLOT: Ballot = Object.freeze({ choices: [], extra: [], added: [] }) as Ballot;

// An added option's id: who added it, and which of theirs it is.
export function addedId(voter: Id, index: number): string {
  return `${voter}:${index}`;
}

export function sealBallot(key: string, ballot: Ballot): Promise<string> {
  const value: Record<string, unknown> = { choices: ballot.choices };
  if (ballot.extra.length) value.extra = ballot.extra;
  if (ballot.added.length) value.added = ballot.added;
  return sealWith(key, value);
}

// A voter's choices among the poll's own options only (a vote from before ballots carried anything else).
export function sealVote(key: string, choices: number[]): Promise<string> {
  return sealBallot(key, { choices, extra: [], added: [] });
}

function cleanAdded(raw: unknown): AddedOption[] {
  if (!Array.isArray(raw)) return [];
  const out: AddedOption[] = [];
  for (const item of raw.slice(0, ADDED_OPTIONS_MAX)) {
    if (!item || typeof item !== "object") continue;
    const { text, at } = item as { text?: unknown; at?: unknown };
    if (typeof text !== "string" || !text.trim() || typeof at !== "number" || !Number.isFinite(at)) continue;
    out.push({ text: text.trim().slice(0, OPTION_TEXT_MAX), at });
  }
  return out;
}

// Opens every voter's ballot. One that doesn't open, or isn't the right shape, is left out.
export async function openBallots(key: string, votes: Record<Id, string>): Promise<Record<Id, Ballot>> {
  const out: Record<Id, Ballot> = {};
  for (const [voter, cipher] of Object.entries(votes)) {
    const value = await openWith<{ choices?: unknown; extra?: unknown; added?: unknown }>(key, cipher);
    const choices = value?.choices;
    if (!Array.isArray(choices) || !choices.every((i) => Number.isInteger(i) && i >= 0)) continue;
    const extra = Array.isArray(value?.extra) ? value.extra.filter((x): x is string => typeof x === "string" && x.length <= 140) : [];
    out[voter] = { choices: [...new Set(choices as number[])], extra: [...new Set(extra)], added: cleanAdded(value?.added) };
  }
  return out;
}

// The options people added, in the order they were added (then by who, so every browser lists them the same way).
export function addedOptions(ballots: Record<Id, Ballot>): { id: string; text: string; by: Id; at: number }[] {
  const out: { id: string; text: string; by: Id; at: number }[] = [];
  for (const [voter, ballot] of Object.entries(ballots)) ballot.added.forEach((o, i) => out.push({ id: addedId(voter, i), text: o.text, by: voter, at: o.at }));
  return out.sort((a, b) => a.at - b.at || (a.by < b.by ? -1 : a.by > b.by ? 1 : 0) || (a.id < b.id ? -1 : 1));
}

// A voter's taps on one poll are sent one after another, and each tap builds on the ballot the last one sent, so a quick
// second tap keeps the first. Once everything sent has gone, the next tap starts again from what the poll shows.
const inFlight = new Map<Id, { ballot: Ballot; tail: Promise<void> }>();

// `current` is the voter's ballot as the poll shows it. `change` turns the ballot it builds on into the new one, and `send` seals
// and sends that new ballot.
export function castBallot(pollId: Id, current: Ballot, change: (ballot: Ballot) => Ballot, send: (ballot: Ballot) => Promise<void>): void {
  const before = inFlight.get(pollId);
  const next = change(before ? before.ballot : current);
  const ballot: Ballot = { choices: [...next.choices].sort((a, b) => a - b), extra: [...next.extra].sort(), added: next.added };
  const run = (before ? before.tail : Promise.resolve()).then(() => send(ballot));
  const tail: Promise<void> = run
    .catch((err) => console.error("[poll] a vote could not be sent:", err))
    .then(() => {
      if (inFlight.get(pollId)?.tail === tail) inFlight.delete(pollId);
    });
  inFlight.set(pollId, { ballot, tail });
}
