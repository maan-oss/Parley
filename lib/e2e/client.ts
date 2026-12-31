// End-to-end encryption, the browser side. Each browser is a device with its own Olm account (vodozemac, through Parley's
// own binding: crypto/, lib/e2e/crypto-lib.ts). A message is encrypted once for each device that should read it, with Olm, and
// that ciphertext is sealed again under a key agreed with ML-KEM-1024 (lib/e2e/pq.ts), so reading it takes breaking both. Each
// device keeps the text it has read in its own store (lib/e2e/store.ts), because an Olm message key is used up once it has
// been read. Private keys never leave the browser. The server only holds public keys and one-time keys (lib/server/e2e.ts).
//
// A browser that used libolm before keeps its device: the binding reads what libolm kept (its account and sessions), and
// writes it back in vodozemac's form the next time each is saved.
import { isHeld, noteDeviceKeys } from "./key-notices";
import { KEPT_THROUGH_SIGN_OUT } from "../key-directory";
import { MAX_SIGNAL_CHARS } from "@/lib/protocol";
import { e2eAddKeys, e2eClaim, e2eClaimAndKem, e2eDevices, e2eKemKeys, e2eRegisterDevice, e2eRotateKem, e2eUnclaimed, statusAudienceDevices } from "@/app/actions";
import { loadCrypto, type CryptoLib } from "./crypto-lib";
import { KEM_ROTATE_MS, isPqBody, kemSignedText, needsEpoch, newKemKey, pqKey, pqUnwrap, pqWrap, rotatedKem, type KemOwn, type KemPublic, type PqPeer } from "./pq";
import { ENVELOPE_VERSION, MAX_HISTORY_CHARS, parseEnvelope, type Envelope, type HistoryBatch, type Payload } from "./envelope";
import { clearAll, deleteItem, getItem, getItems, sealStore, setItem, setItems, setTogether, type StoreWrite } from "./store";
import { clearDeviceCopy, unsealDeviceCopy } from "../device-store";
import { forgetKeptScreens } from "../sw-client";
import { knownAccounts, spaced } from "../account-space";
import { mediaRecordOf, rememberMediaKey, toBase64 } from "./media";
import { ctime } from "../client-timing";

// Topped up when the server holds fewer than this many one-time keys for this device.
const LOW_KEYS = 20;
const KEYS_PER_BATCH = 40;
const DEVICE_CACHE_MS = 60_000;

export class E2EError extends Error {
  constructor(public readonly code: string) {
    super(code);
  }
}

type Account = CryptoLib["OlmAccount"]["prototype"];
type Session = CryptoLib["OlmSession"]["prototype"];
// `kem`: the id of the device's current post-quantum key (lib/e2e/pq.ts).
export type Device = { deviceId: string; userId: string; curve25519: string; ed25519: string; kem?: string };

// Encryption work runs one piece at a time. Web Locks also keep it to one piece at a time across tabs, since
// every tab shares the same store. Code inside a piece must call the unlocked helpers, never the locked ones.
let chain: Promise<unknown> = Promise.resolve();
function exclusive<T>(work: () => Promise<T>): Promise<T> {
  const run: Promise<T> = chain.then(() => {
    ctime("lock.request");
    if (typeof navigator !== "undefined" && navigator.locks)
      return navigator.locks.request(spaced("parley-e2e"), () => {
        ctime("lock.held");
        return work();
      }) as Promise<T>;
    return work();
  });
  chain = run.catch(() => undefined);
  return run;
}

const loadOlm = loadCrypto;

function randomId(bytes: number): string {
  return toBase64(crypto.getRandomValues(new Uint8Array(bytes))).replace(/[+/=]/g, (c) => ({ "+": "-", "/": "_", "=": "" })[c] ?? "");
}

interface Identity {
  deviceId: string;
  pickleKey: string;
  curve25519: string;
  ed25519: string;
}

let identityCache: Identity | null = null;
// Set by sign-out and never cleared: the page goes to the sign-in page next (a full load), so it is not used again.
let leaving = false;
// Set by sign-out. Until the app mounts again (ownDevice, from the provider), nothing may create a device: work still in
// flight from the old session must not write a new identity into the store that sign-out just cleared.
let signedOut = false;
// Set when this browser has just registered its keys, so the account's other devices are asked for the messages from
// before it (lib/e2e/history.ts). Read once, by takeNewRegistration.
let newlyRegistered = false;
let registeredNow = false;
export function takeNewRegistration(): boolean {
  const was = newlyRegistered;
  newlyRegistered = false;
  return was;
}

// Makes sure this browser has a device, registered with the server and holding enough one-time keys.
// Unlocked: call only from inside exclusive().
async function identityUnlocked(): Promise<Identity> {
  if (identityCache) return identityCache;
  if (signedOut) throw new E2EError("session.signInAgain");
  const Olm = await loadOlm();
  let deviceId = await getItem<string>("kv", "deviceId");
  let pickleKey = await getItem<string>("kv", "pickleKey");
  let pickled = await getItem<string>("kv", "account");
  if (!deviceId || !pickleKey || !pickled) {
    deviceId = randomId(16);
    pickleKey = randomId(32);
    const fresh = new Olm.OlmAccount();
    try {
      pickled = fresh.pickle(pickleKey);
    } finally {
      fresh.free();
    }
    await setItem("kv", "pickleKey", pickleKey);
    await setItem("kv", "account", pickled);
    await setItem("kv", "deviceId", deviceId);
  }
  const account = Olm.OlmAccount.from_pickle(pickled, pickleKey);
  try {
    const id = JSON.parse(account.identity_keys()) as { curve25519: string; ed25519: string };
    // The device's post-quantum key (lib/e2e/pq.ts), made the first time and kept with the account. A browser from before it
    // existed has none yet, and registers again with one.
    let kem = await getItem<KemOwn>("kv", "kem");
    const hadKem = !!kem;
    if (!kem) {
      kem = { cur: newKemKey(Olm, deviceId, (text) => account.sign(text), Date.now()), old: [] };
      await setItem("kv", "kem", kem);
    }
    // The server forgets a device when its session ends, so a browser that signs in again registers afresh, even though
    // it remembers having registered before.
    const unclaimed = await e2eUnclaimed();
    if ((await getItem<string>("kv", "registered")) !== deviceId || unclaimed === null || !hadKem) {
      await registerUnlocked(account, pickleKey, deviceId, id, kem);
    } else {
      await topUpUnlocked(account, pickleKey, unclaimed);
      await rotateKemUnlocked(Olm, account, deviceId, kem);
    }
    identityCache = { deviceId, pickleKey, curve25519: id.curve25519, ed25519: id.ed25519 };
    return identityCache;
  } finally {
    account.free();
  }
}

// The app mounting (on a sign-in, or a page load while signed in) is what makes this browser a device again.
// The safety number for some people: 60 digits both sides can work out from the same devices, to compare in person.
// It covers every device of everyone listed (this browser included), so it changes when a device is added or removed.
export function safetyNumber(userIds: string[]): Promise<string> {
  return exclusive(async () => {
    const self = await identityUnlocked();
    const devices = await devicesUnlocked(userIds, true);
    const keys = [...new Set([self.ed25519, ...devices.map((d) => d.ed25519)])].sort();
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-512", new TextEncoder().encode(keys.join("\n"))));
    let digits = "";
    for (let i = 0; i < 60; i += 5) {
      // Five bytes make a number under 2^40, which JavaScript holds exactly; its last five digits are one group.
      let n = 0;
      for (let j = 0; j < 5; j++) n = n * 256 + digest[i + j];
      digits += String(n % 100000).padStart(5, "0");
    }
    return digits;
  });
}

// This browser's device, for the signed-in account. A device made for another account on this browser is not used: its
// keys and read text are cleared first, so one account never reads with another's keys.
// Resolves once ownDevice has set this browser's device up for the signed-in account, so work that reads the store for that
// account (the chat backup's start, components/parley/backup-boot.tsx) never runs before another account's store is cleared.
let deviceSet: () => void = () => {};
const deviceSetUp = new Promise<void>((resolve) => {
  deviceSet = resolve;
});
export function whenDeviceReady(): Promise<void> {
  return deviceSetUp;
}

export function ownDevice(userId: string): Promise<Identity> {
  // A page that has signed out is only left by going to the sign-in page (which loads the app again), so nothing here may
  // make a device or open the store again.
  if (leaving) return Promise.reject(new E2EError("session.signInAgain"));
  signedOut = false;
  sealStore(false);
  unsealDeviceCopy();
  return exclusive(async () => {
    const owner = await getItem<string>("kv", "owner");
    if (owner !== userId) {
      if (owner) {
        identityCache = null;
        deviceCache.clear();
        await clearAll(KEPT_THROUGH_SIGN_OUT);
        await clearDeviceKept();
      }
      await setItem("kv", "owner", userId);
    }
    const id = await identityUnlocked();
    deviceSet();
    return id;
  });
}

// True from the start of this browser's sign-out until the app mounts again. Work still in flight then must not send the
// page away before the wipe has finished.
export function signingOut(): boolean {
  return signedOut;
}

// Sign-out: this browser forgets its device and everything it has read, and the service worker drops the files it
// has decrypted, with the media this device keeps. The next sign-in on this browser starts a device of its own.
export function forgetDevice(): Promise<void> {
  leaving = true;
  signedOut = true;
  // Sealed at once, so nothing that is still decrypting can write after the wipe below.
  sealStore(true);
  // The copy of the account the app opens from (lib/device-store.ts), and the screens the service worker keeps for it, go
  // at once: they don't wait for the encryption work below, and without them nothing of the account opens here again. Only
  // this account's: other accounts signed in on this browser keep theirs (lib/account-space.ts).
  const copyGone = Promise.all([clearDeviceCopy().catch(() => {}), forgetKeptScreens(knownAccounts().length <= 1).catch(() => {})]);
  return exclusive(async () => {
    identityCache = null;
    deviceCache.clear();
    navigator.serviceWorker?.controller?.postMessage({ type: "forget" });
    await clearAll(KEPT_THROUGH_SIGN_OUT);
    await clearDeviceKept();
    await copyGone;
  });
}

// The other things this browser keeps for an account: imported chats, its own pictures (call backgrounds and
// stickers), Your GIFs, the media it keeps, the status archive and the copies of big files on their way out. Their
// stores load only for this, so opening the app doesn't download them.
async function clearDeviceKept(): Promise<void> {
  const [{ clearImports }, { clearOwnPhotos }, { clearStickers }, { clearGifs }, { clearMediaCache }, { clearStatusArchive }, { clearSavedSends }] = await Promise.all([
    import("@/lib/import/store"),
    import("@/lib/video-effects/own-photos"),
    import("@/lib/sticker-store"),
    import("@/lib/gif-store"),
    import("@/lib/media-cache"),
    import("@/lib/status-archive"),
    import("@/lib/outgoing-files"),
  ]);
  // The copies of files that were on their way out (their sends' records went with the encryption store).
  await clearSavedSends().catch(() => {});
  await clearImports();
  await clearOwnPhotos().catch(() => {});
  await clearStickers().catch(() => {});
  await clearGifs().catch(() => {});
  // The status archive is the account's own updates, as opened here.
  await clearStatusArchive().catch(() => {});
  // The media this device keeps (Manage storage) was the other account's too.
  await clearMediaCache().catch(() => {});
}

function publishable(account: Account): { keyId: string; publicKey: string; signature: string }[] {
  const keys = JSON.parse(account.one_time_keys()) as Record<string, string>;
  return Object.entries(keys).map(([keyId, publicKey]) => ({ keyId, publicKey, signature: account.sign(publicKey) }));
}

// Replaces this device's post-quantum key once it is a week old. The new key is kept here before the server hears of it,
// and the old one stays for a month, for messages still on their way to it. Unlocked: call only from inside exclusive().
async function rotateKemUnlocked(lib: CryptoLib, account: Account, deviceId: string, kem: KemOwn): Promise<void> {
  const now = Date.now();
  if (now - kem.cur.at < KEM_ROTATE_MS) return;
  const next = rotatedKem(kem, newKemKey(lib, deviceId, (text) => account.sign(text), now), now);
  await setItem("kv", "kem", next);
  const res = await e2eRotateKem({ keyId: next.cur.id, publicKey: next.cur.pub, signature: next.cur.sig }).catch(() => null);
  // Not taken by the server (no network just now): the old key stays the one published, and is still held here.
  if (!res?.ok) await setItem("kv", "kem", { cur: kem.cur, old: next.old.filter((k) => k.id !== kem.cur.id) } satisfies KemOwn);
}

async function registerUnlocked(account: Account, pickleKey: string, deviceId: string, id: { curve25519: string; ed25519: string }, kem: KemOwn) {
  account.generate_one_time_keys(KEYS_PER_BATCH);
  account.generate_fallback_key();
  // The new keys are kept on this browser before the server hears of them, so a message sealed with one of them finds
  // its private half here.
  await setItem("kv", "account", account.pickle(pickleKey));
  const fallbackKeys = JSON.parse(account.fallback_key()) as Record<string, string>;
  const [fallbackId, fallbackPublic] = Object.entries(fallbackKeys)[0] ?? [];
  if (!fallbackId || !fallbackPublic) throw new E2EError("e2e.badKeys");
  const res = await e2eRegisterDevice({
    deviceId,
    curve25519: id.curve25519,
    ed25519: id.ed25519,
    oneTimeKeys: publishable(account),
    fallbackKey: { keyId: fallbackId, publicKey: fallbackPublic, signature: account.sign(fallbackPublic) },
    kem: { keyId: kem.cur.id, publicKey: kem.cur.pub, signature: kem.cur.sig },
  });
  if (!res.ok) throw new E2EError(res.code ?? "e2e.badKeys");
  account.mark_keys_as_published();
  await setItem("kv", "account", account.pickle(pickleKey));
  await setItem("kv", "registered", deviceId);
  newlyRegistered = true;
  registeredNow = true;
}

async function topUpUnlocked(account: Account, pickleKey: string, unclaimed: number) {
  if (unclaimed >= LOW_KEYS) return;
  try {
    account.generate_one_time_keys(KEYS_PER_BATCH);
  } catch {
    // The account holds its maximum of unpublished keys already; nothing to add.
    return;
  }
  const fresh = publishable(account);
  if (fresh.length === 0) return;
  const res = await e2eAddKeys(fresh);
  if (res.ok) {
    account.mark_keys_as_published();
    await setItem("kv", "account", account.pickle(pickleKey));
  }
}

// The devices of some people, cached for a minute. `fresh` asks the server again.
const deviceCache = new Map<string, { at: number; list: Device[] }>();
// The safety number changes being noted from lists just read, by person.
const noting = new Map<string, Promise<void>>();

async function devicesUnlocked(userIds: string[], fresh = false, maxAge = DEVICE_CACHE_MS): Promise<Device[]> {
  const now = Date.now();
  const missing = [...new Set(userIds)].filter((id) => fresh || !deviceCache.has(id) || now - deviceCache.get(id)!.at > maxAge);
  if (missing.length) {
    const res = await e2eDevices(missing);
    if (!res.ok) throw new E2EError(res.code ?? "e2e.badKeys");
    for (const id of missing) {
      const list = res.devices.filter((d) => d.userId === id);
      deviceCache.set(id, { at: now, list });
      // A change in someone's devices is a change in the safety number with them (lib/e2e/key-notices.ts). Kept while it is
      // noted, so a message about to be sealed to a verified contact's new keys can wait for it and be held (sealUnlocked,
      // `guard`); nothing else waits.
      const note = noteDeviceKeys(id, list).catch(() => undefined);
      noting.set(id, note);
      void note.then(() => {
        if (noting.get(id) === note) noting.delete(id);
      });
    }
    directoryCheck(res.devices);
  }
  return userIds.flatMap((id) => deviceCache.get(id)?.list ?? []);
}

// Hands devices the server just listed to the key directory's background check (lib/e2e/key-directory.ts), which confirms
// each key is in Parley's public log. Nothing here waits for it: the check loads and runs once the page is idle, outside the
// encryption lock, so a message is sealed and sent with these keys at once and the check follows.
function directoryCheck(devices: Device[]): void {
  if (devices.length === 0 || typeof window === "undefined") return;
  void import("./key-directory").then((m) => m.queueChecks(devices)).catch(() => undefined);
}

// Asks for some people's devices when the list kept here is older than a few minutes, so a change in their safety number shows
// in the chat with them soon after it happens, even when nothing has been sent to them since.
// `maxAge` 0 asks for them now (a call ringing: its answer is then sealed without asking again). Resolves to whether it worked.
// Asked as a chat with someone new opens (thread.tsx), so the first message there doesn't wait for the list (bug 5).
export function warmDirect(userIds: string[]): Promise<boolean> {
  return checkDevices(userIds, DIRECT_DEVICES_MS);
}

export function checkDevices(userIds: string[], maxAge = 5 * 60_000): Promise<boolean> {
  return exclusive(async () => {
    await devicesUnlocked(userIds, maxAge <= 0, maxAge);
    return true;
  }).catch(() => false);
}

// Encrypts a payload for every device of the given people. This browser's own device is left out, since it keeps the
// text itself. Returns the envelope as a string, ready to send.
export function sealFor(payload: Payload, userIds: string[], noOthers = false): Promise<string> {
  return sealText(JSON.stringify(payload), userIds, undefined, false, noOthers);
}

// A one-to-one message, sealed for the devices this browser already knows of (up to half an hour old) rather than asking the
// server first: the server checks the envelope against the two people's devices as they are now and refuses it if one is
// missing (e2e.directDevices), and the message is sealed again with the list asked afresh (refresh). That saves a round
// trip on almost every message, and a new device still never misses one.
const DIRECT_DEVICES_MS = 30 * 60_000;
// `guard`: the other person, when messages to a verified contact wait while their safety number is new (Settings → Account →
// Security, lib/e2e/key-notices.ts). Sealing then stops with e2e.keyHeld instead of sealing to keys not checked yet.
export function sealForDirect(payload: Payload, userIds: string[], noOthers = false, refresh = false, guard?: string): Promise<string> {
  return sealText(JSON.stringify(payload), userIds, undefined, false, noOthers, undefined, null, refresh ? 0 : DIRECT_DEVICES_MS, guard);
}

// The sessions held with one device, most recently used first. A device can hold more than one. When two people send
// their first messages at once, each side opens a session with the other, and each side must keep the session it opened
// as well as the one the other side opened: the other side may still be sending with either (decryptUnlocked).
const MAX_SESSIONS = 4;

async function sessionsWith(deviceId: string): Promise<string[]> {
  const kept = await getItem<string | string[]>("sessions", deviceId);
  if (!kept) return [];
  return Array.isArray(kept) ? kept : [kept];
}

// Seals a text for every device of the given people, or only for the one device `onlyDevice` when it is given.
// Messages go through sealFor; a batch of earlier messages goes to one device (sealHistoryBatch).
// noOthers: the chat is the sender's own (message yourself). With no other device of theirs, an envelope with no entries is
// made, and the sender's own copy stands on this device.
function sealText(text: string, userIds: string[], onlyDevice?: string, fresh = false, noOthers = false, known?: Device[], group: { chatId: string | null } | null = null, listAge = 0, guard?: string): Promise<string> {
  return exclusive(() => sealUnlocked(text, userIds, onlyDevice, fresh, noOthers, known, group, listAge, guard));
}

// sealText's work. Unlocked: call only from inside exclusive(). The sessions held with every device are read in one go and the
// updated ones written in one go, so sealing to hundreds of devices (a group session's key, lib/e2e/sender-keys.ts) costs two
// store transactions, not two per device.
async function sealUnlocked(text: string, userIds: string[], onlyDevice?: string, fresh = false, noOthers = false, known?: Device[], group: { chatId: string | null } | null = null, listAge = 0, guard?: string): Promise<string> {
  const Olm = await loadOlm();
  const self = await identityUnlocked();
  ctime("seal.identity");
  // Asked of the server each time: a device that signed out or was replaced must not be sealed for, and a new one must be.
  // `known` is the device list already asked for (a status update's audience), used instead of the people's devices. A
  // one-to-one message may use a list up to `listAge` old, since the server checks it (sealForDirect).
  const listed = known ?? (await devicesUnlocked(userIds, listAge <= 0, listAge));
  // Once the list just read has noted any new safety number (devicesUnlocked), a hold it started stops this message here.
  if (guard) {
    await noting.get(guard);
    if (await isHeld(guard)) throw new E2EError("e2e.keyHeld");
  }
  // A list handed in (a group's key, a status update's audience) came from the server too, so its keys are checked the same way.
  if (known) directoryCheck(known);
  const targets = listed.filter((d) => d.deviceId !== self.deviceId && (onlyDevice === undefined || d.deviceId === onlyDevice));
  if (targets.length === 0 && !noOthers) throw new E2EError("e2e.noDevices");
  ctime("seal.devices");
  const heldBy = await sessionsOf(targets.map((d) => d.deviceId));
  const pqHeld = await getItems<PqPeer>("sessions", targets.map((d) => pqKey(d.deviceId)));
  ctime("seal.sessions");
  const now = Date.now();
  const account = Olm.OlmAccount.from_pickle((await getItem<string>("kv", "account"))!, self.pickleKey);
  const made: Session[] = [];
  try {
    ctime("seal.account");
    // A fresh session is made with each device sealed for, even where one is held (a copy sent again, lib/e2e/resend.ts).
    const needed = targets.filter((d) => fresh || (heldBy.get(d.deviceId) ?? []).length === 0);
    const claims = new Map<string, string>();
    // A first message needs both one-time keys and post-quantum keys: asked for in one trip (e2eClaimAndKem), not two.
    const epochs = targets.filter((d) => needsEpoch(pqHeld.get(pqKey(d.deviceId)), d.kem, now, fresh));
    const both = needed.length && epochs.length ? await e2eClaimAndKem(needed.map((d) => d.deviceId), epochs.map((d) => d.deviceId), group) : null;
    if (both && !both.ok) throw new E2EError(both.code ?? "e2e.noDevices");
    if (needed.length) {
      const res = both ?? (await e2eClaim(needed.map((d) => d.deviceId), group));
      if (!res.ok) throw new E2EError(res.code ?? "e2e.noDevices");
      for (const d of needed) {
        const claim = res.claims.find((c) => c.deviceId === d.deviceId);
        if (!claim) throw new E2EError("e2e.noDevices");
        // The one-time key must be signed by the device it was claimed for.
        try {
          Olm.ed25519_verify(d.ed25519, claim.publicKey, claim.signature);
        } catch {
          throw new E2EError("e2e.badKeys");
        }
        claims.set(d.deviceId, claim.publicKey);
      }
    }
    // The post-quantum keys of the devices a new epoch starts with (lib/e2e/pq.ts): asked for once, and each must be signed
    // by the device it is for. A device with no such key is never sealed to.
    const kems = new Map<string, KemPublic>();
    if (epochs.length) {
      const res = both ?? (await e2eKemKeys(epochs.map((d) => d.deviceId), group));
      if (!res.ok) throw new E2EError(res.code ?? "e2e.badKeys");
      for (const d of epochs) {
        const k = res.keys.find((x) => x.deviceId === d.deviceId);
        if (!k) throw new E2EError("e2e.badKeys");
        try {
          Olm.ed25519_verify(d.ed25519, kemSignedText(d.deviceId, k.keyId, k.publicKey), k.signature);
        } catch {
          throw new E2EError("e2e.badKeys");
        }
        kems.set(d.deviceId, { id: k.keyId, key: k.publicKey });
        // The list this device came from may be older than the key: it now names the key just used, so the next message
        // doesn't start another epoch over it.
        d.kem = k.keyId;
      }
    }
    ctime("seal.kem");
    const entries: Record<string, { t: 0 | 1; b: string }> = {};
    const updated: [string, unknown][] = [];
    for (const d of targets) {
      const held = heldBy.get(d.deviceId) ?? [];
      const claimed = claims.get(d.deviceId);
      // A new session goes first, so it is the one used to send; the sessions held stay for messages still to come on them.
      // Otherwise the most recent session is the one used to send.
      let session: Session;
      if (claimed !== undefined) session = account.create_outbound(d.curve25519, claimed);
      else if (held[0]) session = Olm.OlmSession.from_pickle(held[0], self.pickleKey);
      else throw new E2EError("e2e.noDevices");
      made.push(session);
      const out = session.encrypt(text);
      const t = out.type as 0 | 1;
      const body = out.body;
      out.free();
      // Sealed again under the key agreed with the device's post-quantum key.
      const kem = kems.get(d.deviceId) ?? null;
      const wrapped = await pqWrap(Olm, pqHeld.get(pqKey(d.deviceId)), kem, { sd: self.deviceId, rd: d.deviceId, t }, body, now, fresh).catch(() => {
        throw new E2EError("e2e.badKeys");
      });
      entries[d.deviceId] = { t, b: wrapped.b };
      updated.push([d.deviceId, [session.pickle(self.pickleKey), ...(claimed !== undefined ? held : held.slice(1))].slice(0, MAX_SESSIONS)]);
      updated.push([pqKey(d.deviceId), wrapped.peer]);
    }
    ctime("seal.encrypted");
    await setItems("sessions", updated);
    ctime("seal.saved");
    return JSON.stringify({ v: ENVELOPE_VERSION, sd: self.deviceId, c: entries });
  } finally {
    for (const session of made) session.free();
    account.free();
  }
}

// The sessions held with each of some devices, read in one go.
async function sessionsOf(deviceIds: string[]): Promise<Map<string, string[]>> {
  const kept = await getItems<string | string[]>("sessions", deviceIds);
  const out = new Map<string, string[]>();
  for (const [id, value] of kept) out.set(id, Array.isArray(value) ? value : [value]);
  return out;
}

// Seals a batch of earlier messages for the one device that asked for them (lib/e2e/history.ts). Made like a message,
// with the same keys and sessions, but only that device has an entry in it.
export function sealHistoryBatch(batch: HistoryBatch, userId: string, deviceId: string): Promise<string> {
  return sealText(JSON.stringify(batch), [userId], deviceId);
}

// Seals a payload for the given devices: an envelope with an entry for each of them except this browser's own. Used for a
// group's key (lib/e2e/group.ts), whose recipients the server checks one by one before the browser seals to them. An envelope
// with no entries is fine here: the key is kept on this browser when it is the only device.
export function sealKeyFor(payload: Payload, devices: Device[], chatId: string | null = null): Promise<string> {
  return sealText(JSON.stringify(payload), [], undefined, false, true, devices, { chatId });
}

// Seals a status update's key for everyone who may see the update: the devices the server lists for its audience, this person's
// own other devices included (lib/server/e2e.ts, audienceDevicesOf). An update with nobody else to see it is sealed to nothing.
// `own`, with the poster's id: what the poster's own other devices get instead of `payload` (the key of a poll sticker's results
// travels only to them, lib/e2e/status-poll.ts). The two are sealed apart and joined into one envelope, whose entries the server
// shares out by device as before, so each person keeps only the entries for their own devices.
// `circle`: "close" for a close friends update, sealed only to the devices of the people on that list; "group:<id>" or
// "channel:<id>" for one shared with a group's members or a channel's followers (and this person's own). The server checks each.
export async function sealForAudience(payload: Payload, own?: { payload: Payload; userId: string }, circle: string = "rule"): Promise<string> {
  const res = await statusAudienceDevices(circle);
  if (!res.ok) throw new E2EError(res.code ?? "e2e.badKeys");
  if (!own) return sealText(JSON.stringify(payload), [], undefined, false, true, res.devices);
  const others = res.devices.filter((d) => d.userId !== own.userId);
  const mine = res.devices.filter((d) => d.userId === own.userId);
  const a = JSON.parse(await sealText(JSON.stringify(payload), [], undefined, false, true, others)) as Envelope;
  const b = JSON.parse(await sealText(JSON.stringify(own.payload), [], undefined, false, true, mine)) as Envelope;
  return JSON.stringify({ v: a.v, sd: a.sd, c: { ...a.c, ...b.c } });
}

// Seals a payload for the devices the server listed for it (a person's profile key, lib/e2e/profile.ts): an entry for each but
// this browser's own. The server checked who they belong to before listing them.
export function sealToDevices(payload: Payload, devices: Device[]): Promise<string> {
  return sealText(JSON.stringify(payload), [], undefined, false, true, devices);
}

// Seals a status update's key for one person's devices, for a person added after the update was posted (lib/e2e/status-grant.ts).
export async function sealStatusFor(payload: Payload, userId: string): Promise<string> {
  const res = await e2eDevices([userId]);
  if (!res.ok) throw new E2EError(res.code ?? "e2e.badKeys");
  return sealText(JSON.stringify(payload), [], undefined, false, true, res.devices.filter((d) => d.userId === userId));
}

// Seals one message's text again for the one device that asked for it (lib/e2e/resend.ts), with a fresh session.
export function sealForDevice(payload: Payload, userId: string, deviceId: string): Promise<string> {
  return sealText(JSON.stringify(payload), [userId], deviceId, true);
}

// The text this browser has read or sent, by message id. Also keeps the keys of the files the text points to. A group message's
// binding and any group session key that came with an answer (lib/e2e/sender-keys.ts) are not part of the text, so they aren't kept.
export async function rememberPlain(messageId: string, payload: Payload): Promise<void> {
  const { v, body, meta, media } = payload;
  await setItem("plain", messageId, media === undefined ? { v, body, meta } : { v, body, meta, media });
  for (const [id, m] of Object.entries(payload.media ?? {})) {
    const record = mediaRecordOf(m);
    if (record) await rememberMediaKey(id, record);
  }
}

// What rememberPlain keeps, as writes to make together with the session that opened them (decryptUnlocked's `keep`).
function plainWrites(items: { id: string; p: Payload }[]): StoreWrite[] {
  const plain: [string, unknown][] = [];
  const keys: [string, unknown][] = [];
  for (const { id, p } of items) {
    const { v, body, meta, media } = p;
    plain.push([id, media === undefined ? { v, body, meta } : { v, body, meta, media }]);
    for (const [mediaId, m] of Object.entries(media ?? {})) {
      const record = mediaRecordOf(m);
      if (record) keys.push([mediaId, record]);
    }
  }
  return [
    { name: "plain", entries: plain },
    { name: "media", entries: keys },
  ];
}

// Keeps the text of many messages at once, from a chat backup (lib/e2e/cloud-backup.ts), with the keys of their files. Only
// messages this browser has no text for are written: what it has read itself, or was given by another device, is as new or
// newer. Two store transactions for the whole batch. Returns how many were new here.
export async function rememberPlainMany(entries: { id: string; p: Payload }[]): Promise<number> {
  const held = await getItems<Payload>("plain", entries.map((e) => e.id));
  const plain: [string, unknown][] = [];
  const keys: [string, unknown][] = [];
  for (const { id, p } of entries) {
    if (held.has(id)) continue;
    const { v, body, meta, media } = p;
    plain.push([id, media === undefined ? { v, body, meta } : { v, body, meta, media }]);
    for (const [mediaId, m] of Object.entries(media ?? {})) {
      const record = mediaRecordOf(m);
      if (record) keys.push([mediaId, record]);
    }
  }
  await setItems("media", keys, false);
  await setItems("plain", plain, false);
  return plain.length;
}

// Whether this browser registered its keys during this visit: a browser that has just signed in. Unlike takeNewRegistration it
// can be read any number of times (the chat backup's restore offer reads it, components/parley/backup-boot.tsx).
export function registeredThisVisit(): boolean {
  return registeredNow;
}

export async function plainFor(messageId: string): Promise<Payload | undefined> {
  return getItem<Payload>("plain", messageId);
}

// Forgets the text kept here for a message: a send the server refused, or a message deleted for everyone.
export function forgetPlain(messageId: string): Promise<void> {
  // And the words of its PDF, if it was asked about (lib/pdf-ask.ts).
  void deleteItem("kv", `pdf:${messageId}`);
  return deleteItem("plain", messageId);
}

// Drafts: the words typed in a chat and not sent yet. A draft is sealed to this person's own devices, the same way a message
// is (the server keeps only the envelope). The browser that wrote it keeps the words with the envelope it sent them in, under
// kv "draft:<chat>". So it can show them again, and an envelope it already read is not opened a second time (an Olm key is
// used up once read).
interface KeptDraft {
  cipher: string;
  body: string;
}
const draftKey = (chatId: string) => `draft:${chatId}`;

export function keptDraft(chatId: string): Promise<KeptDraft | undefined> {
  return getItem<KeptDraft>("kv", draftKey(chatId));
}

// Keeps the words of a draft in this browser, or forgets them when there are none (undefined).
export function keepDraft(chatId: string, kept: KeptDraft | undefined): Promise<void> {
  return kept ? setItem("kv", draftKey(chatId), kept) : deleteItem("kv", draftKey(chatId));
}

// Seals the words of a draft for this person's other devices, and keeps them here. Returns the envelope to send.
export async function sealDraft(chatId: string, body: string, userId: string): Promise<string> {
  const cipher = await sealFor({ v: ENVELOPE_VERSION, body, meta: {} }, [userId], true);
  await keepDraft(chatId, { cipher, body });
  return cipher;
}

// The words of a draft from its envelope as the server kept it. "" when the chat has no draft, or when this browser
// can't read it (a device that signed in after it was written, for one).
export async function openDraft(chatId: string, cipher: string, userId: string): Promise<string> {
  if (!cipher) return "";
  const kept = await keptDraft(chatId);
  if (kept && kept.cipher === cipher) return kept.body;
  const payload = await openSealed(cipher, userId);
  if (payload) {
    await keepDraft(chatId, { cipher, body: payload.body });
    return payload.body;
  }
  // An envelope this browser sealed, but not a copy it kept: an older draft, from before the newest one. The words kept
  // here are the newest, so they stand.
  const self = await thisDeviceId();
  const sealedHere = self !== null && parseEnvelope(cipher)?.sd === self;
  return sealedHere ? (kept?.body ?? "") : "";
}

// Opens a sealed draft. Its text is not kept in the message store, unlike openEnvelope. Null when this device can't read it.
function openSealed(cipher: string, userId: string): Promise<Payload | null> {
  return exclusive(async () => {
    const envelope = parseEnvelope(cipher);
    if (!envelope) return null;
    const text = await decryptUnlocked(envelope, userId);
    return text === null ? null : parsePayload(text);
  });
}

// Opens an envelope sent to this device. What is read is kept (rememberPlain), since a message key is used up once it
// has been read. `fresh` opens an edit, which replaces what was kept. Returns null when this device can't read it.
// Messages opened and shown while their text is still being written here, by id: whether the write went through. Only once it
// has may the server let go of this device's copy (lib/e2e/opened.ts).
const keeping = new Map<string, Promise<boolean>>();
export function whenKept(messageId: string): Promise<boolean> {
  return keeping.get(messageId) ?? Promise.resolve(true);
}

export function openEnvelope(messageId: string, senderId: string, cipher: string, fresh = false): Promise<Payload | null> {
  return new Promise((resolve, reject) => {
    // The message is shown the moment it is opened, not after its text and the session that opened it have been written
    // here: the lock stays held until they have, so the next message still opens with the session as it is now. A page
    // closed before the write is done keeps the session as it was, so the message opens again on its next delivery.
    let told = false;
    const tell = (p: Payload | null) => {
      if (told) return;
      told = true;
      resolve(p);
    };
    exclusive(async () => {
      if (!fresh) {
        const kept = await plainFor(messageId);
        ctime("open.plain");
        if (kept) return kept;
      }
      const envelope = parseEnvelope(cipher);
      if (!envelope) return null;
      // Kept with the session that opened it, in one write: a message key is used up once read.
      const text = await decryptUnlocked(
        envelope,
        senderId,
        async (opened) => {
          const p = parsePayload(opened);
          return p ? plainWrites([{ id: messageId, p }]) : [];
        },
        (opened, saved) => {
          const p = parsePayload(opened);
          if (!p) return;
          const ok = saved.then(
            () => true,
            () => false,
          );
          keeping.set(messageId, ok);
          void ok.then(() => setTimeout(() => keeping.get(messageId) === ok && keeping.delete(messageId), 30_000));
          tell(p);
        },
      );
      if (text === null) return null;
      return parsePayload(text);
    }).then(tell, (err: unknown) => {
      if (!told) reject(err);
    });
  });
}

// Decrypts an envelope sent to this device by one of the devices of `senderId`. Returns the text inside it, or null when
// this device can't read it. Unlocked: call only from inside exclusive().
// `keep`: what to keep from the text, written in the same transaction as the session and account that opened it. Reading a
// message uses up its key, so a page closed between the two (the app swiped away, a reload just as a message arrived) used to
// leave the key spent and the text never kept: on its next delivery the message couldn't be read, and showed as waiting.
// `shown`: told the text as soon as it is read, with the write that keeps it, so it can be shown while that write finishes.
async function decryptUnlocked(envelope: Envelope, senderId: string, keep?: (text: string) => Promise<StoreWrite[]>, shown?: (text: string, saved: Promise<void>) => void): Promise<string | null> {
  const Olm = await loadOlm();
  const self = await identityUnlocked();
  const mine = envelope.c[self.deviceId];
  if (!mine) return null;
  const sender = (await devicesUnlocked([senderId])).find((d) => d.deviceId === envelope.sd) ?? (await devicesUnlocked([senderId], true)).find((d) => d.deviceId === envelope.sd);
  if (!sender) return null;
  ctime("open.device");

  // The post-quantum layer comes off first (lib/e2e/pq.ts). A device that has sent with it is never read without it again,
  // so a message can't be passed off as one from before the layer existed.
  const peer = await getItem<PqPeer>("sessions", pqKey(envelope.sd));
  let body = mine.b;
  let peerNext: PqPeer | null = null;
  if (isPqBody(mine.b)) {
    const own = await getItem<KemOwn>("kv", "kem");
    const opened = own ? await pqUnwrap(Olm, peer, own, { sd: envelope.sd, rd: self.deviceId, t: mine.t }, mine.b, Date.now()) : null;
    if (!opened) return null;
    body = opened.body;
    peerNext = opened.peer;
  } else if (peer?.latest) {
    return null;
  }

  // The account is only needed to start a new session (a pre-key message); unpickling it for every message was most of the
  // work of reading one, and a burst of messages paid it each time.
  let account: Account | null = null;
  let session: Session | null = null;
  let text: string | null = null;
  let rest: string[] = [];
  // The account with the one-time key a new session used up, kept with that session (never one without the other).
  let spentAccount: string | null = null;
  ctime("open.peer");
  try {
    const held = await sessionsWith(envelope.sd);
    ctime("open.sessions");
    if (mine.t === 0) {
      // A pre-key message belongs to a session held already when one matches it (a repeat of the first message).
      // Otherwise it starts a new session. Sessions held are never replaced, since the other side may still be sending
      // with one of them.
      let matched = -1;
      for (let i = 0; i < held.length && !session; i++) {
        const candidate = Olm.OlmSession.from_pickle(held[i], self.pickleKey);
        if (candidate.matches_inbound(body)) {
          session = candidate;
          matched = i;
        } else {
          candidate.free();
        }
      }
      if (session) {
        text = session.decrypt(mine.t, body);
      } else {
        // Only a session with the device the server lists for the sender is accepted: the message must name that device's
        // key. Starting the session uses up the one-time key it was sealed to, and opens the message.
        account = Olm.OlmAccount.from_pickle((await getItem<string>("kv", "account"))!, self.pickleKey);
        const started = account.create_inbound(sender.curve25519, body);
        try {
          text = started.plaintext;
          session = started.take_session();
        } finally {
          started.free();
        }
        spentAccount = account.pickle(self.pickleKey);
      }
      rest = held.filter((_, i) => i !== matched);
    } else {
      // A normal message is read by whichever held session it was encrypted with. A session that fails is left as it was.
      for (let i = 0; i < held.length && !session; i++) {
        const candidate = Olm.OlmSession.from_pickle(held[i], self.pickleKey);
        try {
          text = candidate.decrypt(mine.t, body);
          session = candidate;
          rest = held.filter((_, j) => j !== i);
        } catch {
          candidate.free();
        }
      }
      if (!session) return null;
    }
    // The session that read the message goes first, so it is the one used to send next. Olm has now shown the message is
    // from that device, so what the post-quantum layer learned from it is kept too.
    ctime("open.decrypted");
    const kept = keep && text !== null ? await keep(text).catch(() => []) : [];
    ctime("open.sealed");
    const saved = setTogether([
      ...(spentAccount ? [{ name: "kv", entries: [["account", spentAccount]] } satisfies StoreWrite] : []),
      { name: "sessions", entries: [[envelope.sd, [session.pickle(self.pickleKey), ...rest].slice(0, MAX_SESSIONS)], ...(peerNext ? [[pqKey(envelope.sd), peerNext] as [string, unknown]] : [])] },
      ...kept,
    ]);
    if (text !== null && kept.length) shown?.(text, saved);
    await saved;
    ctime("open.saved");
  } catch {
    return null;
  } finally {
    session?.free();
    account?.free();
  }
  return text;
}

function isPayload(value: unknown): value is Payload {
  const p = value as Partial<Payload> | null;
  return !!p && typeof p === "object" && p.v === ENVELOPE_VERSION && typeof p.body === "string" && !!p.meta && typeof p.meta === "object";
}

function parsePayload(text: string): Payload | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  return isPayload(value) ? value : null;
}

// Seals the text of one call signal (lib/call-signal.ts) to every device of the other person, the way a message is sealed.
// Nothing is kept: a signal is set up and read on the two devices, and never stored as text here.
// `listAge`: how old a list of their devices may be used, from the one kept here, rather than asked for again (a call's later
// signals, sealed seconds after a list asked for at its start: each ask is a trip to the server, and a call's setup waits on it).
export function sealSignalText(userId: string, text: string, listAge = 0): Promise<string> {
  return sealText(text, [userId], undefined, false, false, undefined, null, listAge);
}

// Seals one text for every device of these people at once, in one envelope. Each device opens only its own part.
export function sealSignalTextFor(userIds: string[], text: string): Promise<string> {
  return sealText(text, userIds);
}

// Opens a call signal sealed to this device by one of the devices of `userId`. Returns its text, or null when this device
// can't read it. Not kept either.
export function openSignalText(userId: string, cipher: string): Promise<string | null> {
  return exclusive(async () => {
    const envelope = parseEnvelope(cipher, MAX_SIGNAL_CHARS);
    if (!envelope) return null;
    return decryptUnlocked(envelope, userId);
  });
}

// Opens a batch of earlier messages sealed for this device (lib/e2e/history.ts). The text of each message in it is kept,
// as openEnvelope keeps it. Returns the batch, or null when this device can't read it or it is malformed.
export function openHistoryBatch(cipher: string, userId: string): Promise<HistoryBatch | null> {
  return exclusive(async () => {
    const envelope = parseEnvelope(cipher, MAX_HISTORY_CHARS);
    if (!envelope) return null;
    // The batch's texts and keys are kept with the session that opened it, in one write (decryptUnlocked).
    const text = await decryptUnlocked(envelope, userId, async (opened) => {
      const batch = historyOf(opened);
      if (!batch) return [];
      return plainWrites([...batch.messages, ...(batch.keys ?? []).map((k) => ({ id: `group:${k.chatId}`, p: { v: ENVELOPE_VERSION, body: "", meta: { key: k.key } } as Payload }))]);
    });
    if (text === null) return null;
    return historyOf(text);
  });
}

// A batch of earlier messages as it was sealed, checked; null when it is malformed.
function historyOf(text: string): HistoryBatch | null {
  let value: Partial<HistoryBatch> | null;
  try {
    value = JSON.parse(text) as Partial<HistoryBatch> | null;
  } catch {
    return null;
  }
  if (!value || value.v !== ENVELOPE_VERSION || !Array.isArray(value.messages)) return null;
  const messages: HistoryBatch["messages"] = [];
  for (const m of value.messages) {
    if (!m || typeof m.id !== "string" || m.id.length === 0 || m.id.length > 100 || !isPayload(m.p)) return null;
    messages.push({ id: m.id, p: m.p });
  }
  const keys: NonNullable<HistoryBatch["keys"]> = [];
  for (const k of Array.isArray(value.keys) ? value.keys : []) {
    if (!k || typeof k.chatId !== "string" || k.chatId.length === 0 || k.chatId.length > 100 || typeof k.key !== "string") return null;
    keys.push({ chatId: k.chatId, key: k.key });
  }
  // A group's key is kept under its own id (lib/e2e/group.ts), so it is read back the same way (openHistoryBatch keeps both).
  return { v: ENVELOPE_VERSION, messages, ...(keys.length ? { keys } : {}) };
}

// This browser's device id, or null when it has none (signed out, or its keys couldn't be set up).
export async function thisDeviceId(): Promise<string | null> {
  return (await thisDevice())?.deviceId ?? null;
}

// This browser's device and its public identity keys, or null when it has none. The key directory's check of the account's
// own entries looks for these (lib/e2e/key-directory.ts).
export async function thisDevice(): Promise<{ deviceId: string; curve25519: string; ed25519: string } | null> {
  try {
    const { deviceId, curve25519, ed25519 } = await exclusive(() => identityUnlocked());
    return { deviceId, curve25519, ed25519 };
  } catch {
    return null;
  }
}

// What the group sessions (lib/e2e/sender-keys.ts) build on: the same lock, library and device, Olm sealing to a list of devices
// (an envelope with an entry for each, as sealKeyFor makes) and Olm opening. Everything but `exclusive` is unlocked: call it only
// from inside exclusive().
export const e2eCore = {
  exclusive,
  olm: loadOlm,
  device: identityUnlocked,
  sealTo: (text: string, devices: Device[], chatId: string) => sealUnlocked(text, [], undefined, false, true, devices, { chatId }),
  open: decryptUnlocked,
  payload: parsePayload,
};
