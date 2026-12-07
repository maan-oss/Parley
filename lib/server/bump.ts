// Bump to share: two phones held close, with the app open on both, swap contact cards.
//
// A listening phone is given a channel, one of CHANNELS tones it plays quietly, and it hears the others. Each report
// it sends lists the channels it can hear now. Two phones are matched when each reports hearing the other's channel,
// both reports are recent, and both are still listening. Only phones close enough to hear each other's tone can make
// that happen, so distance is what pairs them. Network, place and identity are never compared, except that people
// who have blocked each other never pair.
//
// Two phones on the same channel hear nothing from each other. So a phone that hears nothing for a few seconds asks
// for another channel (rechannel). Free channels are handed out first, so phones rarely share one.
//
// Nothing is stored: the state lives in memory for a minute at most, and the server runs as one process (README,
// Limits), so one map is the whole truth.
import { randomInt, randomUUID } from "node:crypto";
import { liveFn } from "./live";
import { failure, type Failure } from "../i18n/errors";
import { userFor } from "./accounts";
import { emit } from "./bus";
import { ensureDirectChat, isBlocked, makeContact } from "./engine";
import type { Id } from "../types";
import type { BumpEvent } from "../protocol";

// The tones a phone can play. components/parley/bump-sound.ts has the same list, in the same order.
export const CHANNELS = 12;
export const LISTEN_MS = 60_000;
// A report older than this no longer counts toward a match.
const REPORT_MS = 2_500;
// Two phones touched together each feel the knock at the same moment (bump-motion.ts) and say so straight away; the two
// arrive within this much of each other, whatever the networks (two phones on different networks reaching Mumbai from
// Australia differ by more than the 900 ms first allowed).
const KNOCK_MS = 1_500;

interface Listener {
  channel: number;
  until: number;
  heard: number[];
  heardAt: number;
  knockedAt: number;
}
interface Match {
  a: Id;
  b: Id;
  until: number;
}

// On globalThis, as the calls in progress are (lib/server/calls.ts): each of Next's server bundles has its own copy of this
// module, and two phones bumping must meet in the same lists whichever page each sent from.
type BumpGlobals = typeof globalThis & { __parleyBump?: { listeners: Map<Id, Listener>; onChannel: Map<number, Set<Id>>; matches: Map<string, Match> } };
const bumpState = ((globalThis as BumpGlobals).__parleyBump ??= { listeners: new Map(), onChannel: new Map(), matches: new Map() });
const listeners = bumpState.listeners;
// Who is listening on each channel. Normally one phone; two only when every channel is already taken.
const onChannel = bumpState.onChannel;
const matches = bumpState.matches;

function seat(userId: Id, channel: number) {
  let owners = onChannel.get(channel);
  if (!owners) onChannel.set(channel, (owners = new Set()));
  owners.add(userId);
}

function leaveSeat(userId: Id, channel: number) {
  const owners = onChannel.get(channel);
  owners?.delete(userId);
  if (owners && owners.size === 0) onChannel.delete(channel);
}

function unlist(userId: Id) {
  const me = listeners.get(userId);
  if (!me) return;
  listeners.delete(userId);
  leaveSeat(userId, me.channel);
}

function prune(now: number) {
  for (const [id, l] of listeners) if (l.until <= now) unlist(id);
  for (const [id, m] of matches) if (m.until <= now) matches.delete(id);
}

// A channel nobody who is listening is using, when there is one. `avoid` is the channel the phone is leaving.
function pickChannel(avoid = -1): number {
  const free: number[] = [];
  for (let c = 0; c < CHANNELS; c++) if (c !== avoid && !onChannel.get(c)?.size) free.push(c);
  if (free.length > 0) return free[randomInt(free.length)];
  const any: number[] = [];
  for (let c = 0; c < CHANNELS; c++) if (c !== avoid) any.push(c);
  return any[randomInt(any.length)];
}

// Starts listening for a minute. Returns the channel this phone plays.
function listen$impl(userId: Id): number {
  const now = Date.now();
  prune(now);
  unlist(userId);
  const channel = pickChannel();
  listeners.set(userId, { channel, until: now + LISTEN_MS, heard: [], heardAt: 0, knockedAt: 0 });
  seat(userId, channel);
  return channel;
}

// Moves a listening phone to another channel, without extending its minute. Returns the new channel, or null when the
// phone isn't listening.
function rechannel$impl(userId: Id): number | null {
  const now = Date.now();
  prune(now);
  const me = listeners.get(userId);
  if (!me) return null;
  leaveSeat(userId, me.channel);
  me.channel = pickChannel(me.channel);
  me.heard = [];
  me.heardAt = 0;
  seat(userId, me.channel);
  return me.channel;
}

function stopListening$impl(userId: Id): void {
  unlist(userId);
}

// A phone's report of the channels it hears now. Pairs it with a listening phone that hears it back, or waits.
async function report$impl(userId: Id, heard: readonly number[]): Promise<void> {
  const now = Date.now();
  prune(now);
  const me = listeners.get(userId);
  if (!me) return;
  me.heard = [...new Set(heard)].filter((c) => Number.isInteger(c) && c >= 0 && c < CHANNELS && c !== me.channel);
  me.heardAt = now;
  for (const c of me.heard) {
    for (const otherId of onChannel.get(c) ?? []) {
      if (otherId === userId) continue;
      const other = listeners.get(otherId);
      if (!other || now - other.heardAt > REPORT_MS || !other.heard.includes(me.channel)) continue;
      if ((await isBlocked(userId, otherId)) || (await isBlocked(otherId, userId))) continue;
      // The awaits above let another report run: pair only if both phones are still listening as they were.
      if (listeners.get(userId) !== me || listeners.get(otherId) !== other) return;
      await pair(userId, otherId, now);
      return;
    }
  }
}

// A phone felt a knock: touched against another (bump-motion.ts). It pairs with the one other listening phone that felt one at the
// same moment. A knock alone, or three phones knocking at once, pairs nobody, and the phones just try again.
async function knock$impl(userId: Id): Promise<void> {
  const now = Date.now();
  prune(now);
  const me = listeners.get(userId);
  if (!me) return;
  me.knockedAt = now;
  const near = [...listeners].filter(([id, l]) => id !== userId && l.knockedAt > 0 && Math.abs(now - l.knockedAt) <= KNOCK_MS);
  if (near.length !== 1) return;
  const [otherId, other] = near[0];
  if ((await isBlocked(userId, otherId)) || (await isBlocked(otherId, userId))) return;
  if (listeners.get(userId) !== me || listeners.get(otherId) !== other) return;
  await pair(userId, otherId, now);
}

async function pair(a: Id, b: Id, now: number): Promise<void> {
  unlist(a);
  unlist(b);
  const id = randomUUID();
  matches.set(id, { a, b, until: now + LISTEN_MS });
  for (const [viewer, who] of [
    [a, b],
    [b, a],
  ] as const) {
    const person = await userFor(viewer, who);
    if (person) emit(viewer, { type: "bump", event: { kind: "matched", id, person, at: now } satisfies BumpEvent });
  }
}

// Saves the other person as a contact. The match must be this person's and still open. Both people can save: a
// match stays open until it expires, so the second save works too.
async function acceptMatch$impl(userId: Id, matchId: string): Promise<{ ok: true } | Failure> {
  const now = Date.now();
  prune(now);
  const m = matches.get(matchId);
  if (!m || (m.a !== userId && m.b !== userId)) return failure("bump.gone");
  const other = m.a === userId ? m.b : m.a;
  const res = await makeContact(userId, other);
  if (!res.ok) return res;
  // Saved, they are in the chat list straight away, a chat with nothing in it yet, for both: they met on purpose, so it is no
  // message request for the other.
  await ensureDirectChat(userId, other, true);
  return { ok: true };
}

// Reached from the other machines through the live node (lib/server/live.ts). Each runs where its state is.
export const listen = liveFn("bump.listen", listen$impl);
export const rechannel = liveFn("bump.rechannel", rechannel$impl);
export const stopListening = liveFn("bump.stopListening", stopListening$impl);
export const report = liveFn("bump.report", report$impl);
export const knock = liveFn("bump.knock", knock$impl);
export const acceptMatch = liveFn("bump.acceptMatch", acceptMatch$impl);
