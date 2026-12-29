import { randomUUID } from "node:crypto";
import Redis from "ioredis";
import type { ServerEvent } from "../protocol";
import { afterCommit, inTx } from "./pg";

// Open browser connections (one per tab) on this machine. Lives on globalThis so every route in this process sees it.
// Each one belongs to a signed-in session; `end` closes its stream, so a signed-out device stops receiving at once.
export interface Connection {
  id: string;
  userId: string;
  clientId: string;
  sessionId: string;
  // `id`: the event's number in this person's kept call events (missedSince), sent as the stream's event id.
  send: (event: ServerEvent, id?: string) => void;
  end: () => void;
  // When the tab last checked in: when its stream opened, or its latest ping.
  seen: number;
  // The tab said, at its latest check-in, that it is out of sight and can't show an alert itself: the app in the background,
  // or a phone's browser tab put away. Messages still reach it, but its person is alerted as if it were closed.
  away?: boolean;
}

// Indexed three ways, so a send visits only the tabs of the person it is for, not every tab on the server.
type Index = Map<string, Set<Connection>>;

// Across machines. With REDIS_URL set, every open tab is also written to Redis (who it belongs to, which session, which
// machine holds its stream, and when it last checked in). Then any machine can tell whether a person is online, and an
// event for a person goes to the machines holding their tabs, each on its own channel. Without REDIS_URL this is one
// machine, exactly as before. A machine that stops has its tabs dropped from Redis once its "alive" key runs out.
const STALE_MS = Number(process.env.PARLEY_STREAM_STALE_MS) || 120_000;
const KEY_TTL_S = 2 * 24 * 60 * 60;
const NODE_TTL_S = 60;
const NODE_BEAT_MS = 20_000;
// This machine's name in the registry: PARLEY_NODE_ID (on Fly, the machine id), or a random name per process.
const NODE = process.env.PARLEY_NODE_ID?.trim() || randomUUID();

// `a`: 1 while the tab is away (Connection.away).
type Entry = { n: string; c: string; s: string; u: string; t: number; a?: number };
// What one machine receives from another: an event for a person's tabs, or sessions to sign out.
// `xe`: what the tab named by `x` gets instead of `ev`.
type Wire = { k: "e"; u: string; x: string | null; ev: ServerEvent; xe?: ServerEvent } | { k: "d"; ss: string[] };
type Net = { pub: Redis; ready?: Promise<void> };
type Globals = typeof globalThis & {
  __parleyConns?: Map<string, Connection>;
  __parleyByUser?: Index;
  __parleyBySession?: Index;
  __parleyNet?: Net;
  __parleyKept?: Map<string, { n: number; list: Kept[] }>;
  __parleyEpoch?: string;
};
const g = globalThis as Globals;
const conns: Map<string, Connection> = (g.__parleyConns ??= new Map());
const byUser: Index = (g.__parleyByUser ??= new Map());
const bySession: Index = (g.__parleyBySession ??= new Map());

const userKey = (u: string) => `parley:pres:u:${u}`;
const sessKey = (s: string) => `parley:pres:s:${s}`;
const nodeKey = (n: string) => `parley:node:${n}`;
const nodeChannel = (n: string) => `parley:node:${n}:msg`;

function link(index: Index, key: string, c: Connection) {
  let set = index.get(key);
  if (!set) index.set(key, (set = new Set()));
  set.add(c);
}

function unlink(index: Index, key: string, c: Connection) {
  const set = index.get(key);
  if (!set) return;
  set.delete(c);
  if (set.size === 0) index.delete(key);
}

// ---- Redis ----------------------------------------------------------------------------------------------------------

// The Redis connection, made once per process, when REDIS_URL is set.
function net(): Net | null {
  const url = process.env.REDIS_URL?.trim();
  if (!url) return null;
  if (!g.__parleyNet) {
    const pub = new Redis(url, { maxRetriesPerRequest: 2 });
    pub.on("error", (err: Error) => console.error("bus: redis", err.message));
    g.__parleyNet = { pub };
  }
  return g.__parleyNet;
}

// Starts this machine's listening: its own channel, and its "alive" key, kept up while the machine runs.
function listen(n: Net): Promise<void> {
  n.ready ??= (async () => {
    const sub = n.pub.duplicate();
    sub.on("error", (err: Error) => console.error("bus: redis subscriber", err.message));
    sub.on("message", (_channel: string, raw: string) => onWire(raw));
    await sub.subscribe(nodeChannel(NODE));
    await n.pub.set(nodeKey(NODE), "1", "EX", NODE_TTL_S);
    const beat = setInterval(() => {
      n.pub.set(nodeKey(NODE), "1", "EX", NODE_TTL_S).catch((err: Error) => console.error("bus: alive key", err.message));
    }, NODE_BEAT_MS);
    beat.unref();
  })().catch((err: unknown) => {
    // Try again on the next use rather than staying broken.
    n.ready = undefined;
    throw err;
  });
  return n.ready;
}

function onWire(raw: string) {
  let msg: Wire;
  try {
    msg = JSON.parse(raw) as Wire;
  } catch {
    return;
  }
  if (msg.k === "e") deliverHere(msg.u, msg.ev, msg.x ?? undefined, msg.xe);
  else if (msg.k === "d") dropHere(msg.ss);
}

function parseEntry(raw: string): Entry | null {
  try {
    return JSON.parse(raw) as Entry;
  } catch {
    return null;
  }
}

// The machines, out of these names, that are up (their alive key is still there). This machine is left out.
async function aliveNodes(pub: Redis, names: string[]): Promise<Set<string>> {
  const unique = [...new Set(names)].filter((name) => name !== NODE);
  if (unique.length === 0) return new Set();
  const flags = await pub.mget(unique.map(nodeKey));
  return new Set(unique.filter((_, i) => flags[i] !== null));
}

// The entries under one key (a person's tabs, or a session's) that were checked in recently.
async function freshEntries(pub: Redis, key: string): Promise<Array<[string, Entry]>> {
  const now = Date.now();
  const out: Array<[string, Entry]> = [];
  for (const [field, value] of Object.entries(await pub.hgetall(key))) {
    const entry = parseEntry(value);
    if (entry && now - entry.t <= STALE_MS) out.push([field, entry]);
  }
  return out;
}

// Whether any tab under the key is open: on this machine, or on a machine that is up.
async function anyOpen(pub: Redis, key: string): Promise<boolean> {
  const entries = await freshEntries(pub, key);
  if (entries.length === 0) return false;
  const up = await aliveNodes(pub, entries.map(([, e]) => e.n));
  return entries.some(([, e]) => e.n === NODE || up.has(e.n));
}

// Sends one message to each other machine that holds a tab under the key.
async function routeTo(pub: Redis, key: string, wire: Wire): Promise<void> {
  const holders = (await freshEntries(pub, key)).map(([, e]) => e.n);
  const up = await aliveNodes(pub, holders);
  if (up.size === 0) return;
  const payload = JSON.stringify(wire);
  await Promise.all([...up].map((node) => pub.publish(nodeChannel(node), payload)));
}

// ---- Tabs -----------------------------------------------------------------------------------------------------------

// Most streams one person holds open at once: five devices with a few tabs each. Past it the oldest is let go, so a page that
// keeps opening them can't fill the server.
const MOST_STREAMS = 30;

export function addConnection(c: Connection) {
  const mine = byUser.get(c.userId);
  if (mine && mine.size >= MOST_STREAMS) [...mine].sort((a, b) => a.seen - b.seen)[0]?.end();
  conns.set(c.id, c);
  link(byUser, c.userId, c);
  link(bySession, c.sessionId, c);
  const n = net();
  if (!n) return;
  const entry: Entry = { n: NODE, c: c.clientId, s: c.sessionId, u: c.userId, t: c.seen, ...(c.away ? { a: 1 } : {}) };
  const value = JSON.stringify(entry);
  listen(n)
    .then(() =>
      n.pub
        .multi()
        .hset(userKey(c.userId), c.id, value)
        .expire(userKey(c.userId), KEY_TTL_S)
        .hset(sessKey(c.sessionId), c.id, value)
        .expire(sessKey(c.sessionId), KEY_TTL_S)
        .exec(),
    )
    .catch((err: unknown) => console.error("bus: registering a tab failed", err instanceof Error ? err.message : err));
}

// Forgets a tab on this machine. Its stream is closed by the caller.
export function removeConnection(id: string) {
  const c = conns.get(id);
  if (!c) return;
  conns.delete(id);
  unlink(byUser, c.userId, c);
  unlink(bySession, c.sessionId, c);
}

// Takes a tab out of Redis, so the other machines stop counting it. Awaited when a stream closes.
export async function forgetConnection(c: { id: string; userId: string; sessionId: string }): Promise<void> {
  const n = net();
  if (!n) return;
  try {
    await n.pub.multi().hdel(userKey(c.userId), c.id).hdel(sessKey(c.sessionId), c.id).exec();
  } catch (err) {
    console.error("bus: forgetting a tab failed", err instanceof Error ? err.message : err);
  }
}

// One round trip to Redis per check-in, whatever the number of tabs. It refreshes this machine's own entry for the tab
// (ARGV[7] and ARGV[8], when this machine holds the stream), and each entry held by another machine whose machine is still
// up. A tab's check-in is answered as found when either of those applies.
const CHECK_IN = `
local now = ARGV[3]
local refreshed = 0
if ARGV[7] ~= '' then
  redis.call('HSET', KEYS[1], ARGV[7], ARGV[8])
  refreshed = refreshed + 1
end
local fields = redis.call('HGETALL', KEYS[1])
for i = 1, #fields, 2 do
  local ok, e = pcall(cjson.decode, fields[i + 1])
  if ok and e.c == ARGV[1] and e.s == ARGV[2] and e.n ~= ARGV[4] then
    if redis.call('EXISTS', ARGV[5] .. e.n) == 1 then
      e.t = tonumber(now)
      e.a = tonumber(ARGV[9])
      redis.call('HSET', KEYS[1], fields[i], cjson.encode(e))
      refreshed = refreshed + 1
    end
  end
end
if refreshed > 0 then redis.call('EXPIRE', KEYS[1], ARGV[6]) end
return refreshed
`;

// A tab's check-in, and whether it is away (Connection.away). Returns whether that tab still has its stream open, on this
// machine or another.
export async function checkIn(userId: string, sessionId: string, clientId: string, away = false): Promise<boolean> {
  const now = Date.now();
  let open = false;
  const here: Connection[] = [];
  for (const c of byUser.get(userId) ?? []) {
    if (c.sessionId !== sessionId || c.clientId !== clientId) continue;
    c.seen = now;
    c.away = away;
    open = true;
    here.push(c);
  }
  const n = net();
  if (!n) return open;
  try {
    const own = here[0];
    const ownJson = own ? JSON.stringify({ n: NODE, c: clientId, s: sessionId, u: userId, t: now, a: away ? 1 : 0 }) : "";
    const refreshed = await n.pub.eval(
      CHECK_IN,
      1,
      userKey(userId),
      clientId,
      sessionId,
      String(now),
      NODE,
      "parley:node:",
      String(KEY_TTL_S),
      own ? own.id : "",
      ownJson,
      away ? "1" : "0",
    );
    if (Number(refreshed) > 0) open = true;
  } catch (err) {
    console.error("bus: check-in failed", err instanceof Error ? err.message : err);
  }
  return open;
}

// The last check-in time of one tab, as Redis has it (0 when unknown). A tab whose stream is held here uses this to
// notice that its pings are arriving at another machine.
export async function remoteSeen(userId: string, connId: string): Promise<number> {
  const n = net();
  if (!n) return 0;
  try {
    const value = await n.pub.hget(userKey(userId), connId);
    return value ? (parseEntry(value)?.t ?? 0) : 0;
  } catch {
    return 0;
  }
}

// Whether a person has a tab open on this machine (no waiting; for decisions that are local by nature).
export function isOnlineHere(userId: string): boolean {
  return (byUser.get(userId)?.size ?? 0) > 0;
}

// The same, for a tab that is in sight (not Connection.away).
export function isAttentiveHere(userId: string): boolean {
  for (const c of byUser.get(userId) ?? []) if (!c.away) return true;
  return false;
}

// Whether a person has a tab open anywhere.
export async function isOnline(userId: string): Promise<boolean> {
  if (isOnlineHere(userId)) return true;
  const n = net();
  if (!n) return false;
  try {
    return await anyOpen(n.pub, userKey(userId));
  } catch (err) {
    console.error("bus: online check failed", err instanceof Error ? err.message : err);
    return false;
  }
}

// Whether a person has a tab open anywhere that can show them an alert itself: one that isn't away (Connection.away). A
// message or a call to someone without one alerts their devices, even while a tab of theirs is still connected.
export async function isAttentive(userId: string): Promise<boolean> {
  for (const c of byUser.get(userId) ?? []) if (!c.away) return true;
  const n = net();
  if (!n) return false;
  try {
    const entries = (await freshEntries(n.pub, userKey(userId))).filter(([, e]) => !e.a && e.n !== NODE);
    if (entries.length === 0) return false;
    const up = await aliveNodes(n.pub, entries.map(([, e]) => e.n));
    return entries.some(([, e]) => up.has(e.n));
  } catch (err) {
    console.error("bus: attention check failed", err instanceof Error ? err.message : err);
    return true;
  }
}

// The person's signed-in sessions (one per browser or app they are signed in on) that have a tab which can show them an
// alert itself. An alert still goes to their other devices (lib/server/push.ts): a computer left on with Parley open is
// no reason for a phone to stay quiet.
export async function attentiveSessions(userId: string): Promise<Set<string>> {
  const out = new Set<string>();
  for (const c of byUser.get(userId) ?? []) if (!c.away) out.add(c.sessionId);
  const n = net();
  if (!n) return out;
  try {
    const entries = (await freshEntries(n.pub, userKey(userId))).filter(([, e]) => !e.a && e.n !== NODE);
    if (entries.length === 0) return out;
    const up = await aliveNodes(n.pub, entries.map(([, e]) => e.n));
    for (const [, e] of entries) if (up.has(e.n)) out.add(e.s);
  } catch (err) {
    console.error("bus: attention check failed", err instanceof Error ? err.message : err);
  }
  return out;
}

// Whether a signed-in session has a tab open anywhere.
export async function sessionOnline(sessionId: string): Promise<boolean> {
  if ((bySession.get(sessionId)?.size ?? 0) > 0) return true;
  const n = net();
  if (!n) return false;
  try {
    return await anyOpen(n.pub, sessKey(sessionId));
  } catch (err) {
    console.error("bus: session check failed", err instanceof Error ? err.message : err);
    return false;
  }
}

// Closes the streams of sessions that were signed out (or whose account is gone), here and on the other machines.
export async function dropSessions(sessionIds: string[]): Promise<void> {
  dropHere(sessionIds);
  const n = net();
  if (!n) return;
  for (const sessionId of sessionIds) {
    try {
      await routeTo(n.pub, sessKey(sessionId), { k: "d", ss: [sessionId] });
    } catch (err) {
      console.error("bus: dropping a session failed", err instanceof Error ? err.message : err);
    }
  }
}

function dropHere(sessionIds: string[]) {
  for (const sessionId of sessionIds) {
    for (const c of [...(bySession.get(sessionId) ?? [])]) {
      removeConnection(c.id);
      try {
        c.end();
      } catch {
        // The stream was already closed.
      }
    }
  }
}

// ---- Events ---------------------------------------------------------------------------------------------------------

// Sends an event to every tab of one person, here and on the machines holding their other tabs. Returns how many of
// this machine's tabs received it. `exceptClientId` skips the tab that made the change, since it already applied it; that
// tab gets `toExcepted` instead, when there is one (the delta-sync numbers of its own change, lib/sync.ts).
export function emit(userId: string, event: ServerEvent, exceptClientId?: string, toExcepted?: ServerEvent): number {
  // Inside a transaction the event waits for the commit: a retried transaction must not send twice, and no tab should
  // hear about a change that is then rolled back. The count is what this machine's tabs are about to receive.
  if (inTx()) {
    const tabs = [...(byUser.get(userId) ?? [])].filter((c) => c.clientId !== exceptClientId).length;
    afterCommit(() => void emitNow(userId, event, exceptClientId, toExcepted));
    return tabs;
  }
  return emitNow(userId, event, exceptClientId, toExcepted);
}

function emitNow(userId: string, event: ServerEvent, exceptClientId?: string, toExcepted?: ServerEvent): number {
  const sent = deliverHere(userId, event, exceptClientId, toExcepted);
  const n = net();
  if (n) {
    const wire: Wire = { k: "e", u: userId, x: exceptClientId ?? null, ev: event, ...(toExcepted ? { xe: toExcepted } : {}) };
    routeTo(n.pub, userKey(userId), wire).catch((err: unknown) => console.error("bus: sending to other machines failed", err instanceof Error ? err.message : err));
  }
  return sent;
}

function deliverHere(userId: string, event: ServerEvent, exceptClientId?: string, toExcepted?: ServerEvent): number {
  let sent = 0;
  const id = keep(userId, event, exceptClientId, toExcepted);
  for (const c of [...(byUser.get(userId) ?? [])]) {
    const ev = c.clientId === exceptClientId ? toExcepted : event;
    if (!ev) continue;
    try {
      c.send(ev, id);
      if (ev === event) sent += 1;
    } catch {
      removeConnection(c.id);
    }
  }
  return sent;
}

// ----- A call's events, kept for a moment for a tab whose stream drops -----
// A phone's connection can drop for a second or two without the server noticing, and whatever is sent to it meanwhile is lost.
// Most of that is fetched again when the tab is back (lib/sync.ts), but a call's moves can't be: an answer, a signal, someone
// joining a group call, the voice they start sending, their key. So those are kept here for a short while, numbered for each
// person, and each goes out with its number as the stream's event id. A tab that connects again says the last number it had
// (app/api/events/route.ts), and is sent what it missed since, in order. The numbers start again when the process does, so
// a number from before a restart (another `EPOCH`) gets nothing.
const KEEP_MS = 45_000;
const KEEP_MAX = 200;
// Kept on globalThis, as the events themselves are: the stream's route and the server actions that send most call events are
// bundled apart, and each bundle has its own copy of this module.
const EPOCH: string = (g.__parleyEpoch ??= randomUUID().slice(0, 8));
type Kept = { n: number; at: number; ev: ServerEvent; x: string | null; xe?: ServerEvent };
const kept: Map<string, { n: number; list: Kept[] }> = (g.__parleyKept ??= new Map());
// Rings and invitations aren't kept: a tab that connects is told of the calls going on anyway (liveGroupEventsFor,
// connectionBack), and a ring sent again after it stopped would ring for nothing.
const KEPT_CALL = new Set(["accepted", "declined", "ended", "signal", "handoff", "upgrade"]);
const KEPT_GROUP = new Set(["joined", "left", "producer", "producerClosed", "keys", "signal", "state", "mode", "ended", "removed", "moved"]);
let sweepIn = 500;

function keepable(ev: ServerEvent | undefined): boolean {
  if (!ev) return false;
  if (ev.type === "call") return KEPT_CALL.has(ev.event.kind);
  if (ev.type === "group") return KEPT_GROUP.has(ev.event.kind);
  return false;
}

// Keeps a call event for this person and returns its id, or undefined for an event that isn't kept.
function keep(userId: string, event: ServerEvent, exceptClientId?: string, toExcepted?: ServerEvent): string | undefined {
  if (!keepable(event) && !keepable(toExcepted)) return undefined;
  const now = Date.now();
  let box = kept.get(userId);
  if (!box) kept.set(userId, (box = { n: 0, list: [] }));
  box.n += 1;
  box.list.push({ n: box.n, at: now, ev: event, x: exceptClientId ?? null, ...(toExcepted ? { xe: toExcepted } : {}) });
  while (box.list.length > KEEP_MAX || (box.list.length > 0 && now - box.list[0].at > KEEP_MS)) box.list.shift();
  // Now and then, people whose kept events have all run out are let go.
  if (--sweepIn <= 0) {
    sweepIn = 500;
    for (const [u, b] of kept) if (b.list.length === 0 || now - b.list[b.list.length - 1].at > KEEP_MS) kept.delete(u);
  }
  return `${EPOCH}.${box.n}`;
}

// Where this person's kept call events are up to: the id of the latest. A stream starts with it (as its hello's id), so a tab
// that loses even the first call event sent to it can say where it was.
export function keptPosition(userId: string): string {
  return `${EPOCH}.${kept.get(userId)?.n ?? 0}`;
}

// The call events this person's tab (`clientId`) missed after the one numbered `after` (its stream's last event id), still
// kept, in order, each with its id. None when `after` is missing or from before this process started.
export function missedSince(userId: string, clientId: string, after: string | null): { event: ServerEvent; id: string }[] {
  const m = /^([0-9a-f]{8})\.(\d{1,12})$/.exec(after ?? "");
  if (!m || m[1] !== EPOCH) return [];
  const last = Number(m[2]);
  const now = Date.now();
  const out: { event: ServerEvent; id: string }[] = [];
  for (const k of kept.get(userId)?.list ?? []) {
    if (k.n <= last || now - k.at > KEEP_MS) continue;
    const ev = k.x === clientId ? k.xe : k.ev;
    if (ev && keepable(ev)) out.push({ event: ev, id: `${EPOCH}.${k.n}` });
  }
  return out;
}
