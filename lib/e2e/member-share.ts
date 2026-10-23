// "Share recent messages" with people added to a group, the browser side (lib/server/member-share.ts and engine.ts's
// shareRecentHistory are the server's part). It works as earlier messages for a new device do (lib/e2e/history.ts), but for
// another person: the browser of whoever adds them gathers the messages it can read, seals them as one batch under a fresh key
// of the share's own, and seals that key to each new member's devices, one by one (a pairwise envelope, as a message to them
// would be). The server relays both without reading them, and gives each new member's copy the messages' rows. Each of their
// devices opens the key, then the batch, and keeps the text of the messages it was given; nothing is overwritten.
//
// Isolated on purpose: this uses only the pairwise sealing every message already uses (sealSignalTextFor and openSignalText in
// client.ts) and the store, so a change to how groups seal their messages leaves it alone.
import { ackGroupShare, groupShares, shareGroupHistory } from "@/app/actions";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";
import type { Id, Message, State } from "../types";
import { ENVELOPE_VERSION, type Payload } from "./envelope";
import { E2EError, openSignalText, plainFor, rememberPlain, sealSignalTextFor } from "./client";
import { SERVER_META } from "./flow";
import { newKey, openWith, sealWith } from "./secret";

// How much to share: nothing, the last day, the last seven days, or the last 100 messages. At most SHARE_MAX of them go.
export type ShareSpan = "none" | "day" | "week" | "hundred";
export const SHARE_MAX = 500;
const DAY = 86_400_000;
// The server takes nothing older than this.
const MAX_AGE = 90 * DAY;

interface Batch {
  v: typeof ENVELOPE_VERSION;
  chatId: string;
  messages: { id: string; p: Payload }[];
}

// What a message can be shared as: its text and details as this browser shows them, with the keys of its files. Deleted
// messages, system lines, view once media, and messages this browser has no text for are left out. A message from before
// encryption (nothing kept for it here, though it reads) shares its row alone: the server already has its words.
async function payloadOf(m: Message): Promise<Payload | null | "plain"> {
  if (m.deleted || m.kind === "system" || m.meta.viewOnce || m.meta.undecryptable || m.meta.callLog) return null;
  const kept = await plainFor(m.id);
  if (!kept) return "plain";
  const meta: Record<string, unknown> = { ...kept.meta };
  for (const [key, value] of Object.entries(m.meta)) {
    if (key !== "undecryptable" && !(SERVER_META as readonly string[]).includes(key)) meta[key] = value;
  }
  return { v: ENVELOPE_VERSION, body: m.body, meta, media: kept.media };
}

// The messages a span covers in a chat, oldest first, as this browser has them.
export function messagesInSpan(state: State, chatId: Id, span: ShareSpan, now = Date.now()): Message[] {
  if (span === "none") return [];
  const list = (state.messages[chatId] ?? []).filter((m) => !m.deleted && m.kind !== "system" && !m.meta.viewOnce && !m.meta.callLog && !m.meta.undecryptable && m.ticks !== "sending" && m.createdAt >= now - MAX_AGE);
  const from = span === "day" ? now - DAY : span === "week" ? now - 7 * DAY : 0;
  const inSpan = list.filter((m) => m.createdAt >= from);
  return (span === "hundred" ? inSpan.slice(-100) : inSpan).slice(-SHARE_MAX);
}

// Shares a span of a group's recent messages with people who have just been added to it. Returns how many people it reached,
// or why it couldn't.
export async function shareRecent(state: State, chatId: Id, to: Id[], span: ShareSpan): Promise<{ ok: true; shared: number; count: number } | Failure> {
  const picked = messagesInSpan(state, chatId, span);
  if (picked.length === 0 || to.length === 0) return { ok: true, shared: 0, count: 0 };
  try {
    const items: Batch["messages"] = [];
    const ids: string[] = [];
    for (const m of picked) {
      const p = await payloadOf(m);
      if (p === null) continue;
      ids.push(m.id);
      if (p !== "plain") items.push({ id: m.id, p });
    }
    if (ids.length === 0) return { ok: true, shared: 0, count: 0 };
    const key = newKey();
    const batch = await sealWith(key, { v: ENVELOPE_VERSION, chatId, messages: items } satisfies Batch);
    const sealedKey = await sealSignalTextFor(to, JSON.stringify({ v: ENVELOPE_VERSION, key }));
    const res = await shareGroupHistory({ chatId, to, ids, key: sealedKey, batch });
    return res.ok ? { ok: true, shared: res.shared, count: ids.length } : res;
  } catch (err) {
    return failure(err instanceof E2EError ? (err.code as ErrorCode) : "groups.shareUnavailable");
  }
}

// The share's key once this device has opened its envelope, kept so a share interrupted half-way can be finished: an
// envelope opens only once.
const keyId = (shareId: string) => `share:${shareId}`;

async function shareKey(shareId: string, from: Id, cipher: string): Promise<string | null> {
  const kept = await plainFor(keyId(shareId));
  if (typeof kept?.meta.key === "string") return kept.meta.key;
  const text = await openSignalText(from, cipher);
  if (!text) return null;
  let key: unknown;
  try {
    key = (JSON.parse(text) as { key?: unknown }).key;
  } catch {
    return null;
  }
  if (typeof key !== "string") return null;
  await rememberPlain(keyId(shareId), { v: ENVELOPE_VERSION, body: "", meta: { key } });
  return key;
}

// One run at a time, across this browser's tabs.
let queue: Promise<unknown> = Promise.resolve();

// Takes the shares waiting for this device: each one's text is kept here (only for the messages the server says were shared,
// in the chat it was shared in, and never over text this device already has), and the server is told it has been taken.
// Returns how many shares were taken, so the caller can read its copy again (the shared messages' rows are in it).
export function takeShares(): Promise<number> {
  const locked = (): Promise<number> => (typeof navigator !== "undefined" && navigator.locks ? (navigator.locks.request("parley-member-share", () => takeAll()) as unknown as Promise<number>) : takeAll());
  const run = queue.then(locked);
  queue = run.catch(() => undefined);
  return run;
}

async function takeAll(): Promise<number> {
  let taken = 0;
  for (let round = 0; round < 10; round++) {
    const res = await groupShares();
    if (!res.ok || res.shares.length === 0) return taken;
    for (const s of res.shares) {
      taken += 1;
      const key = await shareKey(s.id, s.from, s.key);
      const batch = key ? await openWith<Batch>(key, s.batch) : null;
      if (batch && batch.v === ENVELOPE_VERSION && batch.chatId === s.chatId && Array.isArray(batch.messages)) {
        const allowed = new Set(s.ids);
        for (const m of batch.messages) {
          if (!m || typeof m.id !== "string" || !allowed.has(m.id) || !isPayload(m.p)) continue;
          if (await plainFor(m.id)) continue;
          await rememberPlain(m.id, m.p);
        }
      }
      // A share this device can't open never will be, so it is let go too.
      await ackGroupShare(s.id);
    }
  }
  return taken;
}

function isPayload(value: unknown): value is Payload {
  const p = value as Partial<Payload> | null;
  return !!p && typeof p === "object" && p.v === ENVELOPE_VERSION && typeof p.body === "string" && !!p.meta && typeof p.meta === "object";
}
