import { timingSafeEqual } from "node:crypto";

// The live node. Calls (and the media server they use) and bump pairing keep their state in one process's memory, so
// that state lives on one machine. Every other web server sends those requests to it over HTTPS, and the live node does
// the work and returns the answer. Events still reach people on any server through the bus (lib/server/bus.ts).
//
// PARLEY_LIVE_URL:    the live node's address, for example https://live.example.com. Set on every other web server.
//                     Unset: this process runs the calls itself, as it always did.
// PARLEY_LIVE_NODE:   "true" on the live node itself.
// PARLEY_LIVE_SECRET: shared by every machine. The live node refuses requests that don't carry it.

const BASE = process.env.PARLEY_LIVE_URL?.trim().replace(/\/+$/, "") || "";
const SECRET = process.env.PARLEY_LIVE_SECRET?.trim() || "";
const IS_LIVE = process.env.PARLEY_LIVE_NODE === "true";
const TIMEOUT_MS = 20_000;

const registry = new Map<string, (...args: unknown[]) => unknown>();

// Wraps a function that keeps live state. On the live node (or with no live node configured) it runs here. Elsewhere it
// runs on the live node. Either way the caller gets a promise.
export function liveFn<A extends unknown[], R>(name: string, impl: (...args: A) => R): (...args: A) => Promise<Awaited<R>> {
  registry.set(name, impl as (...args: unknown[]) => unknown);
  const run = async (...args: A): Promise<Awaited<R>> => {
    if (!BASE || IS_LIVE) return (await impl(...args)) as Awaited<R>;
    if (!SECRET) throw new Error("PARLEY_LIVE_SECRET is not set, so the live node can't be reached");
    const res = await fetch(`${BASE}/api/live/${encodeURIComponent(name)}`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-parley-live": SECRET },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`the live node failed ${name} with ${res.status}`);
    return (await res.json()) as Awaited<R>;
  };
  return run;
}

// Runs a registered live function. Called by the live node's route with the arguments it was sent.
export async function runLive(name: string, args: unknown): Promise<unknown> {
  const fn = registry.get(name);
  if (!fn) throw new Error(`no live function named ${name}`);
  if (!Array.isArray(args)) throw new Error("the arguments must be a list");
  return fn(...args);
}

// Checks the shared secret in constant time.
export function liveAllowed(header: string | null): boolean {
  if (!SECRET || header === null) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(SECRET);
  return a.length === b.length && timingSafeEqual(a, b);
}
