// Parley's key directory, the browser side (lib/key-directory.ts says what the directory is; lib/server/key-directory.ts is
// the server's side). Two checks run here, both in the background:
// - A contact's keys. Each time the server lists someone's devices to encrypt to (lib/e2e/client.ts), this browser asks for
//   proofs that those exact keys are leaves of the directory's log, in a tree head signed with the server's key (pinned here
//   the first time it is seen). The safety number sheet shows the outcome, and runs the check again when it opens.
// - This account's own entries (auditOwn). On start and every few hours the app reads every leaf for its own account and
//   says so if the log lists a key that isn't one of the account's devices (components/parley/key-directory.tsx).
// Each new head this browser sees must only add to the last one it checked (a consistency proof). So the server can't rewrite
// the log for this browser later, and any key it shows this browser sits in the one log it has to show everyone, where the
// key's owner looks for it.
//
// None of it is on the way of a message: sending never waits for a check, and a check that can't reach the server (offline,
// a server error) leaves the last result as it was and is tried again later. Only a check that ran and failed says so.
import { e2eDevices } from "@/app/actions";
import { e2eCore, thisDevice, type Device } from "./client";
import { getItem, setItem } from "./store";
import { hashFromB64, leafInput, verifyConsistency, verifyInclusion, type Hash } from "../merkle";
import { DIRECTORY_EVENT, LAST_HEAD, PINNED_KEY, headText, isSignedHead, parseLeaf, type DirectoryLeaf, type EntriesAnswer, type ProofAnswer, type SignedHead, type TreeEntry } from "../key-directory";

// What a check found wrong.
// - signature: a tree head the pinned key didn't sign.
// - keyChanged: the server signs with a key other than the one this browser pinned. It is meant never to change.
// - fork: a head that isn't the same history as the last one checked here (the same size with another root, or a newer head
//   whose consistency proof fails).
// - missing: a key the server gave out to encrypt to isn't in the log.
// - mismatch: the log's leaf for that device holds other keys, or names another account.
// - proof: a proof that doesn't lead to the head's root.
// - unknownDevice: this account's entries list a key that isn't one of the account's devices.
// - ownMissing: this browser's own key isn't in the log, so other people's checks of it would fail.
export type DirectoryProblem = "signature" | "keyChanged" | "fork" | "missing" | "mismatch" | "proof" | "unknownDevice" | "ownMissing";

export interface ContactCheck {
  at: number;
  ok: boolean;
  // Which devices were checked (fingerprint): a result stands for those devices only.
  fp: string;
  problem?: DirectoryProblem;
}

export interface OwnAudit {
  at: number;
  ok: boolean;
  problem?: DirectoryProblem;
  // Devices the log lists as this account's that the account doesn't have.
  unknown: string[];
  // Whether this finding hasn't been told yet (the app raises an alert for it once).
  fresh: boolean;
}

// A device's keys checked in the background again after this long, unless they change first.
const AGAIN_MS = 6 * 60 * 60_000;
const checkKey = (userId: string) => `kt:check:${userId}`;
const OWN_AUDIT = "kt:own";
const OWN_TOLD = "kt:ownTold";

// The server couldn't be asked (no network, an error, an answer that doesn't parse): nothing was learned either way.
class Unreachable extends Error {}

// `refused` is what a 400 answer stands for, where one means something (a proof the server won't give); otherwise any answer
// but a good one is Unreachable.
async function getJson<T>(path: string): Promise<T>;
async function getJson<T, R>(path: string, refused: R): Promise<T | R>;
async function getJson<T, R>(path: string, ...refused: [R?]): Promise<T | R> {
  let res: Response;
  try {
    res = await fetch(path, { cache: "no-store", credentials: "same-origin" });
  } catch {
    throw new Unreachable(path);
  }
  if (res.status === 400 && refused.length) return refused[0] as R;
  if (!res.ok) throw new Unreachable(path);
  try {
    return (await res.json()) as T;
  } catch {
    throw new Unreachable(path);
  }
}

async function sha(data: Uint8Array): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", data as Uint8Array<ArrayBuffer>));
}

function fingerprint(devices: Pick<Device, "deviceId" | "ed25519" | "curve25519">[]): string {
  return devices
    .map((d) => `${d.deviceId}:${d.ed25519}:${d.curve25519}`)
    .sort()
    .join(",");
}

function announce(userId: string): void {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(DIRECTORY_EVENT, { detail: userId }));
}

// Checks run one at a time, and one at a time across tabs, since they share the last head checked. A lock of their own, not
// the encryption lock (lib/e2e/client.ts), so a check never holds up sealing or opening a message.
let chain: Promise<unknown> = Promise.resolve();
function serial<T>(work: () => Promise<T>): Promise<T> {
  const run: Promise<T> = chain.then(() => {
    if (typeof navigator !== "undefined" && navigator.locks) return navigator.locks.request("parley-kt", () => work()) as Promise<T>;
    return work();
  });
  chain = run.catch(() => undefined);
  return run;
}

function whenIdle(work: () => void): void {
  const w = window as Window & { requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number };
  if (w.requestIdleCallback) w.requestIdleCallback(work, { timeout: 5000 });
  else window.setTimeout(work, 1200);
}

// ----- Tree heads -----

// The directory's public key: pinned the first time this browser reads it, and the only key it accepts from then on. It is
// kept when the account signs out of this browser (lib/key-directory.ts, KEPT_THROUGH_SIGN_OUT).
async function pinnedKey(): Promise<string> {
  const kept = await getItem<string>("kv", PINNED_KEY);
  if (kept) return kept;
  const answer = await getJson<{ key?: unknown }>("/api/kt/key");
  if (typeof answer.key !== "string" || !/^[A-Za-z0-9+/]{43}$/.test(answer.key)) throw new Unreachable("key");
  await setItem("kv", PINNED_KEY, answer.key);
  return answer.key;
}

async function signedBy(key: string, head: SignedHead): Promise<boolean> {
  const Olm = await e2eCore.olm();
  const utility = new Olm.Utility();
  try {
    utility.ed25519_verify(key, headText(head), head.sig);
    return true;
  } catch {
    return false;
  } finally {
    utility.free();
  }
}

// Takes a head the server showed: signed with the pinned key, and the same history as the last head checked here, by a
// consistency proof between the two. A newer head is kept as the last one checked; an older one only has to fit. Returns
// what is wrong with it, or null.
async function accept(head: SignedHead): Promise<DirectoryProblem | null> {
  if (!isSignedHead(head) || !hashFromB64(head.root)) return "signature";
  const key = await pinnedKey();
  if (!(await signedBy(key, head))) {
    const now = await getJson<{ key?: unknown }>("/api/kt/key").catch(() => null);
    return now && typeof now.key === "string" && now.key !== key ? "keyChanged" : "signature";
  }
  const last = await getItem<SignedHead>("kv", LAST_HEAD);
  if (!last || !isSignedHead(last)) {
    await setItem("kv", LAST_HEAD, head);
    return null;
  }
  if (head.size === last.size) return head.root === last.root ? null : "fork";
  const [older, newer] = head.size < last.size ? [head, last] : [last, head];
  // The server refusing a proof between two heads it signed, such as a log now shorter than one this browser has seen, is
  // the same finding as a proof that fails.
  const answer = await getJson<{ path?: unknown }, null>(`/api/kt/consistency?from=${older.size}&to=${newer.size}`, null);
  const path = answer && Array.isArray(answer.path) ? answer.path.map(hashFromB64) : null;
  if (!path || path.some((p) => p === null)) return "fork";
  if (!(await verifyConsistency(sha, older.size, newer.size, hashFromB64(older.root)!, hashFromB64(newer.root)!, path as Hash[]))) return "fork";
  if (newer === head) await setItem("kv", LAST_HEAD, head);
  return null;
}

// Whether an entry's leaf sits in the head at the place it claims.
async function placed(entry: TreeEntry, head: SignedHead): Promise<boolean> {
  if (!entry || typeof entry.leaf !== "string" || !Number.isSafeInteger(entry.index) || !Array.isArray(entry.path)) return false;
  const path = entry.path.map(hashFromB64);
  if (path.some((p) => p === null)) return false;
  const leafHash = await sha(leafInput(new TextEncoder().encode(entry.leaf)));
  return verifyInclusion(sha, entry.index, head.size, leafHash, path as Hash[], hashFromB64(head.root)!);
}

// ----- A contact's keys -----

// The newest device list the server gave for each person this visit, and the background checks run this visit.
const lists = new Map<string, Device[]>();
const recent = new Map<string, { fp: string; at: number }>();
const waiting = new Map<string, Device[]>();
let draining = false;

// Called with devices just listed by the server (lib/e2e/client.ts). Each person's list waits for the page to be idle; one
// whose same keys were checked in the last few hours is left alone.
export function queueChecks(devices: Device[]): void {
  const byUser = new Map<string, Device[]>();
  for (const d of devices) byUser.set(d.userId, [...(byUser.get(d.userId) ?? []), d]);
  for (const [userId, list] of byUser) {
    lists.set(userId, list);
    const fp = fingerprint(list);
    const last = recent.get(userId);
    if (last && last.fp === fp && Date.now() - last.at < AGAIN_MS) continue;
    recent.set(userId, { fp, at: Date.now() });
    waiting.set(userId, list);
  }
  if (waiting.size && !draining) {
    draining = true;
    whenIdle(() => void drain());
  }
}

async function drain(): Promise<void> {
  try {
    while (waiting.size) {
      const [userId, list] = waiting.entries().next().value as [string, Device[]];
      waiting.delete(userId);
      // Checked on an earlier visit, with these same keys, not long ago: nothing new to learn.
      const kept = await getItem<ContactCheck>("kv", checkKey(userId));
      if (kept?.ok && kept.fp === fingerprint(list) && Date.now() - kept.at < AGAIN_MS) continue;
      // A check that couldn't reach the server is tried again the next time this person's devices are listed.
      if (!(await checkContact(userId, list))) recent.delete(userId);
      // A breath between people, so a long list (a status update's audience) doesn't take the page's time, or the server's
      // allowance for these requests, in one go.
      await new Promise((done) => window.setTimeout(done, 400));
    }
  } finally {
    draining = false;
  }
}

function checkContact(userId: string, devices: Device[]): Promise<ContactCheck | null> {
  return serial(async () => {
    // This account's own devices are covered by auditOwn, which reads every one of its entries.
    if ((await getItem<string>("kv", "owner")) === userId) return null;
    let problem: DirectoryProblem | null;
    try {
      problem = await prove(userId, devices);
    } catch (err) {
      if (!(err instanceof Unreachable)) console.error("[kt] a contact's keys could not be checked:", err);
      return null;
    }
    const result: ContactCheck = { at: Date.now(), ok: problem === null, fp: fingerprint(devices), ...(problem ? { problem } : {}) };
    await setItem("kv", checkKey(userId), result);
    announce(userId);
    return result;
  });
}

async function prove(userId: string, devices: Device[]): Promise<DirectoryProblem | null> {
  const ids = devices.map((d) => encodeURIComponent(d.deviceId)).join(",");
  const answer = await getJson<ProofAnswer>(`/api/kt/proof?user=${encodeURIComponent(userId)}&devices=${ids}`);
  if (!answer || !isSignedHead(answer.head) || !Array.isArray(answer.entries)) throw new Unreachable("proof");
  const bad = await accept(answer.head);
  if (bad) return bad;
  for (const d of devices) {
    const entry = answer.entries.find((e) => e && typeof e.leaf === "string" && parseLeaf(e.leaf)?.device === d.deviceId);
    if (!entry) return "missing";
    const leaf = parseLeaf(entry.leaf)!;
    if (leaf.account !== userId || leaf.op !== "add" || leaf.ed25519 !== d.ed25519 || leaf.curve25519 !== d.curve25519) return "mismatch";
    if (!(await placed(entry, answer.head))) return "proof";
  }
  return null;
}

// Checks one person's keys now (the safety number sheet, as it opens), with the device list the server gave last. For this
// account itself (the chat with yourself), its own entries are read instead.
export async function checkNow(userId: string): Promise<ContactCheck | null> {
  if ((await getItem<string>("kv", "owner")) === userId) {
    await auditOwn(userId);
    return null;
  }
  let list = lists.get(userId);
  if (!list) {
    const res = await e2eDevices([userId]).catch(() => null);
    if (!res?.ok) return null;
    list = res.devices.filter((d) => d.userId === userId);
    lists.set(userId, list);
  }
  if (list.length === 0) return null;
  recent.set(userId, { fp: fingerprint(list), at: Date.now() });
  return checkContact(userId, list);
}

// What the safety number sheet shows for a person: the last check of their devices as this browser knows them now. A check of
// an earlier set of their devices doesn't count once they have changed.
export async function directoryState(userId: string): Promise<{ phase: "ok"; at: number } | { phase: "failed"; problem: DirectoryProblem } | { phase: "unchecked" }> {
  if ((await getItem<string>("kv", "owner")) === userId) {
    const audit = await getItem<OwnAudit>("kv", OWN_AUDIT);
    if (!audit) return { phase: "unchecked" };
    return audit.ok ? { phase: "ok", at: audit.at } : { phase: "failed", problem: audit.problem ?? "proof" };
  }
  const kept = await getItem<ContactCheck>("kv", checkKey(userId));
  const list = lists.get(userId);
  if (!kept || (list && kept.fp !== fingerprint(list))) return { phase: "unchecked" };
  if (kept.ok) return { phase: "ok", at: kept.at };
  return { phase: "failed", problem: kept.problem ?? "proof" };
}

// ----- This account's own entries -----

// Reads every leaf the directory holds for this account and replays them in order, adds and removes, to the keys it lists
// now. Each must be one of the account's devices as the server lists them alongside: this browser itself, or another device
// signed in to the account (each shows in Linked devices). A key that is neither is how a key would look if the server added
// one to the account to read its messages: the server has to put it in the directory for anyone's check to accept it, and
// here it shows. Null when the check couldn't run.
export async function auditOwn(userId: string): Promise<OwnAudit | null> {
  const own = await thisDevice();
  if (!own) return null;
  return serial(async () => {
    if ((await getItem<string>("kv", "owner")) !== userId) return null;
    let found: { problem: DirectoryProblem | null; unknown: string[] };
    try {
      found = await replayOwn(userId, own);
    } catch (err) {
      if (!(err instanceof Unreachable)) console.error("[kt] this account's entries could not be checked:", err);
      return null;
    }
    // The same finding is told once. Once all is well again, a later one is told afresh.
    const said = found.problem ? `${found.problem}:${found.unknown.join(",")}` : "";
    const told = (await getItem<string>("kv", OWN_TOLD)) ?? "";
    await setItem("kv", OWN_TOLD, said);
    const result: OwnAudit = { at: Date.now(), ok: found.problem === null, unknown: found.unknown, fresh: said !== "" && said !== told, ...(found.problem ? { problem: found.problem } : {}) };
    await setItem("kv", OWN_AUDIT, { ...result, fresh: false });
    announce(userId);
    return result;
  });
}

async function replayOwn(userId: string, own: { deviceId: string; curve25519: string; ed25519: string }): Promise<{ problem: DirectoryProblem | null; unknown: string[] }> {
  const answer = await getJson<EntriesAnswer>("/api/kt/entries");
  if (!answer || !isSignedHead(answer.head) || !Array.isArray(answer.entries) || !Array.isArray(answer.devices)) throw new Unreachable("entries");
  const bad = await accept(answer.head);
  if (bad) return { problem: bad, unknown: [] };
  const active = new Map<string, DirectoryLeaf>();
  for (const entry of [...answer.entries].sort((a, b) => a.index - b.index)) {
    const leaf = typeof entry?.leaf === "string" ? parseLeaf(entry.leaf) : null;
    if (!leaf || leaf.account !== userId) return { problem: "mismatch", unknown: [] };
    if (!(await placed(entry, answer.head))) return { problem: "proof", unknown: [] };
    if (leaf.op === "add") active.set(leaf.device, leaf);
    else active.delete(leaf.device);
  }
  const listed = new Map(answer.devices.map((d) => [d.deviceId, d]));
  const unknown: string[] = [];
  for (const [deviceId, leaf] of active) {
    if (deviceId === own.deviceId) continue;
    const d = listed.get(deviceId);
    if (!d || d.ed25519 !== leaf.ed25519 || d.curve25519 !== leaf.curve25519) unknown.push(deviceId);
  }
  unknown.sort();
  if (unknown.length) return { problem: "unknownDevice", unknown };
  const mine = active.get(own.deviceId);
  if (!mine || mine.ed25519 !== own.ed25519 || mine.curve25519 !== own.curve25519) return { problem: "ownMissing", unknown: [] };
  return { problem: null, unknown };
}
