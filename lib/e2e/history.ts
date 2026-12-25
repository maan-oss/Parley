// Earlier messages for a new device, the browser side (lib/server/history.ts is the server's part). A browser that has just
// registered its keys asks the account's other devices for the messages from before it. Once a person approves the request
// on one of them, that device seals the messages it can read to the new device alone, in batches (shareEarlier). The new
// device opens each batch, keeps the text in its own store, and deletes the batch from the server (takeEarlier). Nothing is
// shared without that approval.
import { ackHistoryBatch, earlierSource, fetchHistoryBatches, historyRequestScope, requestHistory, sendHistoryBatch } from "@/app/actions";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";
import type { State } from "../types";
import { ENVELOPE_VERSION, type HistoryBatch } from "./envelope";
import { groupKeyOf, isEncryptedGroup } from "./group";
import { E2EError, openHistoryBatch, plainFor, sealHistoryBatch, takeNewRegistration, thisDeviceId } from "./client";
import { SERVER_META } from "./flow";
import { spaced } from "../account-space";

type Item = HistoryBatch["messages"][number];

// A batch holds at most this many messages and this many bytes of text, before sealing (which makes it a little larger).
const BATCH_MESSAGES = 200;
const BATCH_BYTES = 512 * 1024;

// The messages this browser can read, with their text and details as it shows them now (an edit has changed the text).
// Deleted messages, and those this browser has no text for, are left out.
// `since`: only messages from then on (how far back the new device asked for); 0 for all. `chats`: only these; none for all.
// Newest first, so the chats at the top of the new device's list fill in before old ones do.
async function readableHistory(state: State, since = 0, chats: string[] = []): Promise<Item[]> {
  const out: Item[] = [];
  const only = chats.length ? new Set(chats) : null;
  const lists = Object.entries(state.messages).filter(([id]) => !only || only.has(id)).map(([, list]) => list);
  for (const m of lists.flat().sort((a, b) => b.createdAt - a.createdAt)) {
    if (m.deleted || m.createdAt < since) continue;
    const kept = await plainFor(m.id);
    if (!kept) continue;
    // What the server keeps for each person is not part of the text, so it is left out.
    const meta: Record<string, unknown> = { ...kept.meta };
    for (const [key, value] of Object.entries(m.meta)) {
      if (key !== "undecryptable" && !(SERVER_META as readonly string[]).includes(key)) meta[key] = value;
    }
    out.push({ id: m.id, p: { v: ENVELOPE_VERSION, body: m.body, meta, media: kept.media } });
  }
  return out;
}

// Splits the messages into batches of at most BATCH_MESSAGES, and BATCH_BYTES of UTF-8 text. There is always at least one
// batch, which may be empty, so the device that asked learns that the share is over.
function batchesOf(items: Item[]): Item[][] {
  const encoder = new TextEncoder();
  const out: Item[][] = [];
  let current: Item[] = [];
  let bytes = 0;
  for (const item of items) {
    const size = encoder.encode(JSON.stringify(item)).length;
    if (current.length > 0 && (current.length >= BATCH_MESSAGES || bytes + size > BATCH_BYTES)) {
      out.push(current);
      current = [];
      bytes = 0;
    }
    current.push(item);
    bytes += size;
  }
  out.push(current);
  return out;
}

// The keys of the encrypted groups this browser holds, so the device that asked can read their names (lib/e2e/group.ts).
async function groupKeysOf(state: State): Promise<{ chatId: string; key: string }[]> {
  const out: { chatId: string; key: string }[] = [];
  for (const chat of state.chats) {
    if (!isEncryptedGroup(chat)) continue;
    const key = await groupKeyOf(chat).catch(() => null);
    if (key) out.push({ chatId: chat.id, key });
  }
  return out;
}

// Shares this browser's readable history with the device that asked. Call only once a person has approved the request.
// Returns null when every batch went, or the refusal when the share was stopped.
export async function shareEarlier(state: State, requestId: string, requester: string): Promise<Failure | null> {
  try {
    const scope = await historyRequestScope(requestId);
    const batches = batchesOf(await readableHistory(state, scope.since, scope.chats));
    // The first batch also carries the groups' keys (sealed to the device like the rest of it).
    const keys = await groupKeysOf(state);
    for (let seq = 0; seq < batches.length; seq++) {
      const batch: HistoryBatch = { v: ENVELOPE_VERSION, messages: batches[seq], ...(seq === 0 && keys.length ? { keys } : {}) };
      const cipher = await sealHistoryBatch(batch, state.me.id, requester);
      const res = await sendHistoryBatch(requestId, cipher, seq, seq === batches.length - 1, batches.length);
      if (!res.ok) return res;
    }
    return null;
  } catch (err) {
    return failure(err instanceof E2EError ? (err.code as ErrorCode) : "e2e.historyFailed");
  }
}

// Takes one batch at a time, in order, across every tab of this browser.
let queue: Promise<unknown> = Promise.resolve();

// Stores the earlier messages waiting for this device: each batch is opened, its text kept, and the batch deleted from
// the server. Returns how many messages were stored, so the caller can show them.
export function takeEarlier(userId: string): Promise<number> {
  const run = queue.then(() => locked(() => storeWaiting(userId)));
  queue = run.catch(() => undefined);
  return run;
}

function locked<T>(work: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) return navigator.locks.request("parley-history", () => work()) as Promise<T>;
  return work();
}

async function storeWaiting(userId: string): Promise<number> {
  let stored = 0;
  for (;;) {
    const res = await fetchHistoryBatches();
    if (!res.ok || res.batches.length === 0) return stored;
    for (const b of res.batches) {
      try {
        const batch = await openHistoryBatch(b.cipher, userId);
        if (batch) stored += batch.messages.length;
      } catch (err) {
        // Kept on the server, so the next visit tries it again.
        console.error("[e2e] an earlier batch could not be opened:", err);
        return stored;
      }
      // A batch this device can't read never will be, so it goes with the rest.
      const acked = await ackHistoryBatch(b.requestId, b.seq);
      if (!acked.ok) return stored;
    }
  }
}

// What this new device has asked its other devices for, while it waits: the request, and the other device it names
// (components/parley/history-share.tsx, EarlierNotice, which shows it). Kept for the tab (sessionStorage), since a page
// that has just signed in can load again before the answer comes, and only while a request can still be answered.
export interface EarlierAsk {
  id: string;
  from: string;
}
const ASKED_KEY = "parley.earlierAsked";
const ASK_LASTS_MS = 2 * 3_600_000;
// A device's last batch of earlier messages is stored (the event's detail is that device's id).
export const EARLIER_STORED = "parley:earlier-stored";
let asked: EarlierAsk | null | undefined;
const askedListeners = new Set<() => void>();
function readAsked(): EarlierAsk | null {
  try {
    const v: unknown = JSON.parse(sessionStorage.getItem(spaced(ASKED_KEY)) ?? "null");
    if (!v || typeof v !== "object") return null;
    const { id, from, at } = v as Record<string, unknown>;
    if (typeof id !== "string" || typeof from !== "string" || typeof at !== "number" || Date.now() - at > ASK_LASTS_MS) return null;
    return { id, from };
  } catch {
    return null;
  }
}
export function earlierAsked(): EarlierAsk | null {
  if (asked === undefined) asked = typeof window === "undefined" ? null : readAsked();
  return asked;
}
export function onEarlierAsked(listener: () => void): () => void {
  askedListeners.add(listener);
  return () => askedListeners.delete(listener);
}
// The note is done with (put away, or the messages are here): a later load doesn't bring it back.
export function forgetEarlierAsk() {
  try {
    sessionStorage.removeItem(spaced(ASKED_KEY));
  } catch {
    // Storage is blocked: nothing was kept.
  }
}
// Asks the other devices (again, with `again`), and says so to the note.
// `since`: how far back (ms since 1970); 0 for everything. `chats`: only these; none for all of them. Asked again, the same ones.
let lastPick: { since: number; chats: string[] } = { since: 0, chats: [] };
export async function askForEarlier(again = false, pick = lastPick): Promise<boolean> {
  lastPick = pick;
  const res = await requestHistory(again, pick.since, pick.chats);
  if (!res.ok) {
    console.error("[e2e] earlier messages could not be asked for:", res.error);
    return false;
  }
  if (res.requested && res.id) {
    asked = { id: res.id, from: res.from };
    try {
      sessionStorage.setItem(spaced(ASKED_KEY), JSON.stringify({ ...asked, at: Date.now() }));
    } catch {
      // Storage is blocked: the note lasts this load only.
    }
    for (const l of askedListeners) l();
  }
  return res.requested;
}

// The offer a browser that has just signed in makes, before anything is asked of the other devices: bring the earlier
// messages here (history-share.tsx, EarlierOffer). `from` names the other device, as the ask does. Kept for the tab a few
// minutes, since a page that has just signed in can load again before the person answers.
export interface EarlierOffer {
  from: string;
}
const OFFER_KEY = "parley.earlierOffer";
const OFFER_LASTS_MS = 10 * 60_000;
let offer: EarlierOffer | null | undefined;
const offerListeners = new Set<() => void>();
function readOffer(): EarlierOffer | null {
  try {
    const v: unknown = JSON.parse(sessionStorage.getItem(spaced(OFFER_KEY)) ?? "null");
    if (!v || typeof v !== "object") return null;
    const { from, at } = v as Record<string, unknown>;
    if (typeof from !== "string" || typeof at !== "number" || Date.now() - at > OFFER_LASTS_MS) return null;
    return { from };
  } catch {
    return null;
  }
}
export function earlierOffer(): EarlierOffer | null {
  if (offer === undefined) offer = typeof window === "undefined" ? null : readOffer();
  return offer;
}
export function onEarlierOffer(listener: () => void): () => void {
  offerListeners.add(listener);
  return () => offerListeners.delete(listener);
}
function setOffer(next: EarlierOffer | null) {
  offer = next;
  try {
    if (next) sessionStorage.setItem(spaced(OFFER_KEY), JSON.stringify({ ...next, at: Date.now() }));
    else sessionStorage.removeItem(spaced(OFFER_KEY));
  } catch {
    // Storage is blocked: the offer lasts this load only.
  }
  for (const l of offerListeners) l();
}
// Answered or put away: it doesn't come back.
export function closeEarlierOffer() {
  if (earlierOffer()) setOffer(null);
}

// A chat backup is offered on this new device instead. Whichever of the two is ready first, only the backup's sheet shows: this
// offer used to come up over it when it was found a moment later.
let backupInstead = false;
export function offerBackupInstead() {
  backupInstead = true;
  closeEarlierOffer();
}

// On start: offers to bring the earlier messages here if this browser has just registered its keys and another device of the
// account could share them, then stores whatever is waiting.
export async function earlierOnStart(userId: string): Promise<number> {
  if (takeNewRegistration()) {
    const source = await earlierSource().catch(() => null);
    if (source?.ok && source.other && !backupInstead) setOffer({ from: source.from });
  }
  const stored = await takeEarlier(userId);
  // Batches that came while the page was loading again: the note hears that they're here.
  if (stored > 0 && earlierAsked()) {
    const me = await thisDeviceId();
    if (me) window.dispatchEvent(new CustomEvent(EARLIER_STORED, { detail: me }));
  }
  return stored;
}

// The server says a batch is waiting for the device `to`: only that device takes it.
export async function takeEarlierFor(to: string, userId: string): Promise<number> {
  if ((await thisDeviceId()) !== to) return 0;
  return takeEarlier(userId);
}
