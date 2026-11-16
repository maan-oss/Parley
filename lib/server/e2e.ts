import { createPublicKey, verify } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { emit } from "./bus";
import type { ServerEvent } from "../protocol";
import { audienceOf, statusReaches, type UpdateCircle } from "./status-audience";
import { sharesCall } from "./calls";
import { mayAddToGroups } from "./contacts";
import { MAX_ENVELOPE_CHARS, parseEnvelope, type Envelope } from "../e2e/envelope";

// End-to-end encryption, server side (lib/e2e/client.ts is the browser side). The server keeps each device's
// public keys and hands out one-time keys so someone can start a session with it. It never holds a private key,
// and it never reads a message's text: an envelope's entries are only sorted by device and trimmed per person.

const DEVICE_ID = /^[A-Za-z0-9_-]{8,64}$/;
// Key ids are short base64 counters, which can include + and /.
const KEY_ID = /^[A-Za-z0-9+/_-]{1,64}$/;
// Ed25519 and Curve25519 public keys are 43 characters of unpadded base64; signatures are 86.
const PUBLIC_KEY = /^[A-Za-z0-9+/]{40,50}$/;
const SIGNATURE = /^[A-Za-z0-9+/]{80,96}$/;

// An ML-KEM-1024 public key is 1568 bytes: 2091 characters of unpadded base64.
const KEM_KEY = /^[A-Za-z0-9+/]{2091}$/;
const KEM_KEY_ID = /^[A-Za-z0-9_-]{8,32}$/;

const MAX_KEYS_PER_UPLOAD = 100;
// Unclaimed one-time keys a device may hold. The browser tops them up when it runs low.
const MAX_UNCLAIMED_KEYS = 200;

export interface PublicKeyInput {
  keyId: string;
  publicKey: string;
  signature: string;
}

export interface DeviceRegistration {
  deviceId: string;
  curve25519: string;
  ed25519: string;
  oneTimeKeys: PublicKeyInput[];
  fallbackKey: PublicKeyInput;
  // The device's post-quantum key (ML-KEM-1024), signed with its Ed25519 key (lib/e2e/pq.ts).
  kem: PublicKeyInput;
}

export interface DeviceInfo {
  deviceId: string;
  userId: string;
  curve25519: string;
  ed25519: string;
  // The id of the device's current post-quantum key. The key itself is asked for when it is needed (kemKeysOf).
  kem: string;
}

// A device's post-quantum key as it is handed out: the key, and the device's signature over it.
export interface KemKey extends PublicKeyInput {
  deviceId: string;
}

// The columns a device is listed with, and the row they come back as.
export const DEVICE_COLUMNS = "id, user_id, curve25519, ed25519, kem_id";
export interface DeviceRow {
  id: string;
  user_id: string;
  curve25519: string;
  ed25519: string;
  kem_id: string;
}
export function deviceInfo(row: DeviceRow): DeviceInfo {
  return { deviceId: row.id, userId: row.user_id, curve25519: row.curve25519, ed25519: row.ed25519, kem: row.kem_id };
}

// What a device signs to vouch for its post-quantum key: the key, bound to the device and the key's id. The browser builds
// the same text (lib/e2e/pq.ts, kemSignedText).
export function kemSignedText(deviceId: string, keyId: string, publicKey: string): string {
  return `parley-kem-v1\n${deviceId}\n${keyId}\n${publicKey}`;
}

// Whether a post-quantum key has the right shape and is signed by the device's Ed25519 key. Other devices check the signature
// themselves before they use the key; the server checks too, so a key nobody could use is never listed.
function validKem(deviceId: string, ed25519: string, k: unknown): k is PublicKeyInput {
  if (!k || typeof k !== "object") return false;
  const x = k as PublicKeyInput;
  if (typeof x.keyId !== "string" || !KEM_KEY_ID.test(x.keyId) || typeof x.publicKey !== "string" || !KEM_KEY.test(x.publicKey) || typeof x.signature !== "string" || !SIGNATURE.test(x.signature)) return false;
  try {
    const key = createPublicKey({ key: { kty: "OKP", crv: "Ed25519", x: Buffer.from(ed25519, "base64").toString("base64url") }, format: "jwk" });
    return verify(null, Buffer.from(kemSignedText(deviceId, x.keyId, x.publicKey)), key, Buffer.from(x.signature, "base64"));
  } catch {
    return false;
  }
}

export interface KeyClaim extends PublicKeyInput {
  deviceId: string;
  // A fallback key is kept for a device that has run out of one-time keys. It isn't used up by a claim.
  fallback: boolean;
}

type Outcome = { ok: true } | { ok: false; code: "e2e.badKeys" | "e2e.notRegistered" | "e2e.notAllowed" | "e2e.badEnvelope" | "e2e.noDevices" };

function validKey(k: unknown): k is PublicKeyInput {
  if (!k || typeof k !== "object") return false;
  const x = k as PublicKeyInput;
  return typeof x.keyId === "string" && KEY_ID.test(x.keyId) && typeof x.publicKey === "string" && PUBLIC_KEY.test(x.publicKey) && typeof x.signature === "string" && SIGNATURE.test(x.signature);
}

async function insertKeys(deviceId: string, keys: PublicKeyInput[], fallback: boolean): Promise<void> {
  for (const k of keys) {
    await run("INSERT INTO e2e_keys (device_id, key_id, public_key, signature, fallback, claimed_at) VALUES (?, ?, ?, ?, ?, NULL)", [deviceId, k.keyId, k.publicKey, k.signature, fallback ? 1 : 0]);
  }
}

// Sets up a browser's device for its session. A session has one device: registering again replaces it.
export async function registerDevice(userId: string, sessionId: string, input: DeviceRegistration): Promise<Outcome> {
  if (!input || typeof input !== "object") return { ok: false, code: "e2e.badKeys" };
  if (typeof input.deviceId !== "string" || !DEVICE_ID.test(input.deviceId)) return { ok: false, code: "e2e.badKeys" };
  if (typeof input.curve25519 !== "string" || !PUBLIC_KEY.test(input.curve25519) || typeof input.ed25519 !== "string" || !PUBLIC_KEY.test(input.ed25519)) {
    return { ok: false, code: "e2e.badKeys" };
  }
  if (!Array.isArray(input.oneTimeKeys) || input.oneTimeKeys.length > MAX_KEYS_PER_UPLOAD || !input.oneTimeKeys.every(validKey)) return { ok: false, code: "e2e.badKeys" };
  if (!validKey(input.fallbackKey)) return { ok: false, code: "e2e.badKeys" };
  if (!validKem(input.deviceId, input.ed25519, input.kem)) return { ok: false, code: "e2e.badKeys" };
  // The check that the device id is free (or already this person's) and the write are one transaction, so two people
  // can't register the same device id between them.
  const out = await tx<Outcome>(async () => {
    const taken = await one<{ user_id: string }>("SELECT user_id FROM e2e_devices WHERE id = ?", [input.deviceId]);
    if (taken && taken.user_id !== userId) return { ok: false, code: "e2e.badKeys" };
    await run("DELETE FROM e2e_devices WHERE session_id = ?", [sessionId]);
    await run(
      "INSERT INTO e2e_devices (id, user_id, session_id, curve25519, ed25519, created_at, kem_id, kem_key, kem_sig, kem_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET user_id = EXCLUDED.user_id, session_id = EXCLUDED.session_id, curve25519 = EXCLUDED.curve25519, ed25519 = EXCLUDED.ed25519, created_at = EXCLUDED.created_at, kem_id = EXCLUDED.kem_id, kem_key = EXCLUDED.kem_key, kem_sig = EXCLUDED.kem_sig, kem_at = EXCLUDED.kem_at",
      [input.deviceId, userId, sessionId, input.curve25519, input.ed25519, Date.now(), input.kem.keyId, input.kem.publicKey, input.kem.signature, Date.now()],
    );
    await run("DELETE FROM e2e_keys WHERE device_id = ?", [input.deviceId]);
    await insertKeys(input.deviceId, input.oneTimeKeys, false);
    await insertKeys(input.deviceId, [input.fallbackKey], true);
    return { ok: true };
  });
  // A new device may need the account's imported chats' key: the other devices of the account are told, and one of them sends it.
  if (out.ok) emit(userId, { type: "vault" } satisfies ServerEvent);
  return out;
}

// Adds one-time keys to this session's device. Returns how many are unclaimed afterwards.
export async function addKeys(userId: string, sessionId: string, keys: PublicKeyInput[]): Promise<Outcome & { unclaimed?: number }> {
  if (!Array.isArray(keys) || keys.length > MAX_KEYS_PER_UPLOAD || !keys.every(validKey)) return { ok: false, code: "e2e.badKeys" };
  // Counting the unclaimed keys and adding up to the limit are one transaction, so two uploads can't both fill the same room.
  return tx<Outcome & { unclaimed?: number }>(async () => {
    const device = await one<{ id: string }>("SELECT id FROM e2e_devices WHERE session_id = ? AND user_id = ?", [sessionId, userId]);
    if (!device) return { ok: false, code: "e2e.notRegistered" };
    const unclaimed = await unclaimedCount(device.id);
    const room = Math.max(0, MAX_UNCLAIMED_KEYS - unclaimed);
    await insertKeys(device.id, keys.slice(0, room), false);
    return { ok: true, unclaimed: await unclaimedCount(device.id) };
  });
}

export async function unclaimedFor(sessionId: string): Promise<number | null> {
  const device = await one<{ id: string }>("SELECT id FROM e2e_devices WHERE session_id = ?", [sessionId]);
  return device ? unclaimedCount(device.id) : null;
}

async function unclaimedCount(deviceId: string): Promise<number> {
  const row = await one<{ n: number }>("SELECT COUNT(*) AS n FROM e2e_keys WHERE device_id = ? AND fallback = 0 AND claimed_at IS NULL", [deviceId]);
  return row?.n ?? 0;
}

// Whether two people share a chat, or one may see the other's status updates, which is what lets one see the other's devices
// and start a session with them. A status update's key is sealed to the devices of the people who may see it.
async function mayReach(viewer: string, other: string): Promise<boolean> {
  if (viewer === other) return true;
  const row = await one("SELECT 1 FROM chat_members a JOIN chat_members b ON a.chat_id = b.chat_id WHERE a.user_id = ? AND b.user_id = ? LIMIT 1", [viewer, other]);
  if (row) return true;
  if (await statusReaches(viewer, other)) return true;
  // People in the same call now, a call link's call among strangers (or with guests) included: the call's keys are
  // sealed to each other's devices.
  return sharesCall(viewer, other);
}

// Whether a group's key may be claimed for this device, as groupDevicesOf lists it: for a chat, the viewer must be a member
// and the owner a member or join request; for a new group, the owner must allow being added to groups by the viewer.
async function mayClaimForGroup(viewer: string, owner: string, chatId: string | null): Promise<boolean> {
  if (chatId === null) return mayAddToGroups(owner, viewer);
  if (!(await one("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, viewer]))) return false;
  const known =
    (await one("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, owner])) !== undefined ||
    (await one("SELECT 1 FROM join_requests WHERE chat_id = ? AND user_id = ?", [chatId, owner])) !== undefined;
  return known || (await mayAddToGroups(owner, viewer));
}

// The devices a status update is sealed to: this person's own, and those of everyone who may see their updates of that circle
// now (their status privacy, or their close friends list).
export async function audienceDevicesOf(owner: string, circle: UpdateCircle = "rule"): Promise<DeviceInfo[]> {
  return devicesOf(owner, [owner, ...(await audienceOf(owner, circle))]);
}

// The devices of the given people, for those the viewer may reach.
export async function devicesOf(viewer: string, userIds: string[]): Promise<DeviceInfo[]> {
  const out: DeviceInfo[] = [];
  for (const id of new Set(userIds)) {
    if (typeof id !== "string" || !(await mayReach(viewer, id))) continue;
    const rows = await all<DeviceRow>(`SELECT ${DEVICE_COLUMNS} FROM e2e_devices WHERE user_id = ?`, [id]);
    for (const row of rows) out.push(deviceInfo(row));
  }
  return out;
}

// One key for each device, to start a session with it. A one-time key is used up by the claim; when none is left,
// the device's fallback key is given instead, and it is not used up. A group's key (group) may also be claimed where
// groupDevicesOf would list the device: the chat's members and join requests, or anyone the viewer may add to groups
// (a new group has no shared chat yet).
export async function claimKeys(viewer: string, deviceIds: string[], group: { chatId: string | null } | null = null): Promise<{ ok: true; claims: KeyClaim[] } | Extract<Outcome, { ok: false }>> {
  const claims: KeyClaim[] = [];
  for (const deviceId of new Set(deviceIds)) {
    if (typeof deviceId !== "string" || !DEVICE_ID.test(deviceId)) return { ok: false, code: "e2e.badKeys" };
    // The owner check, the chat check and the claim are one transaction: a key is handed out once, and not to someone
    // who has just left the chat.
    const claim = await tx<KeyClaim | "notAllowed" | null>(async () => {
      const row = await one<{ user_id: string }>("SELECT user_id FROM e2e_devices WHERE id = ?", [deviceId]);
      if (!row) return "notAllowed";
      if (!(await mayReach(viewer, row.user_id)) && !(group && (await mayClaimForGroup(viewer, row.user_id, group.chatId)))) return "notAllowed";
      const key = await one<{ id: number; key_id: string; public_key: string; signature: string }>(
        "SELECT id, key_id, public_key, signature FROM e2e_keys WHERE device_id = ? AND fallback = 0 AND claimed_at IS NULL ORDER BY id LIMIT 1",
        [deviceId],
      );
      if (key) {
        await run("UPDATE e2e_keys SET claimed_at = ? WHERE id = ?", [Date.now(), key.id]);
        return { deviceId, keyId: key.key_id, publicKey: key.public_key, signature: key.signature, fallback: false };
      }
      const last = await one<{ key_id: string; public_key: string; signature: string }>(
        "SELECT key_id, public_key, signature FROM e2e_keys WHERE device_id = ? AND fallback = 1 ORDER BY id DESC LIMIT 1",
        [deviceId],
      );
      return last ? { deviceId, keyId: last.key_id, publicKey: last.public_key, signature: last.signature, fallback: true } : null;
    });
    if (claim === "notAllowed") return { ok: false, code: "e2e.notAllowed" };
    if (!claim) return { ok: false, code: "e2e.noDevices" };
    claims.push(claim);
  }
  return { ok: true, claims };
}

// Replaces this session's device's post-quantum key with a new one it has signed. Devices rotate the key on a schedule
// (lib/e2e/pq.ts); the old key's secret stays on the device for a while, for messages already sealed to it.
export async function rotateKem(userId: string, sessionId: string, kem: PublicKeyInput): Promise<Outcome> {
  const device = await one<{ id: string; ed25519: string }>("SELECT id, ed25519 FROM e2e_devices WHERE session_id = ? AND user_id = ?", [sessionId, userId]);
  if (!device) return { ok: false, code: "e2e.notRegistered" };
  if (!validKem(device.id, device.ed25519, kem)) return { ok: false, code: "e2e.badKeys" };
  await run("UPDATE e2e_devices SET kem_id = ?, kem_key = ?, kem_sig = ?, kem_at = ? WHERE id = ?", [kem.keyId, kem.publicKey, kem.signature, Date.now(), device.id]);
  return { ok: true };
}

// The post-quantum keys of some devices, for the viewer to seal to. The rule is the one for claiming a one-time key: the
// viewer may reach the device's owner, or the device is one a group's key may go to.
export async function kemKeysOf(viewer: string, deviceIds: string[], group: { chatId: string | null } | null = null): Promise<{ ok: true; keys: KemKey[] } | Extract<Outcome, { ok: false }>> {
  const ids = [...new Set(deviceIds)];
  if (ids.some((id) => typeof id !== "string" || !DEVICE_ID.test(id))) return { ok: false, code: "e2e.badKeys" };
  const keys: KemKey[] = [];
  const allowed = new Map<string, boolean>();
  for (let i = 0; i < ids.length; i += 500) {
    const chunk = ids.slice(i, i + 500);
    const rows = await all<{ id: string; user_id: string; kem_id: string; kem_key: string; kem_sig: string }>(
      `SELECT id, user_id, kem_id, kem_key, kem_sig FROM e2e_devices WHERE id IN (${chunk.map(() => "?").join(",")})`,
      chunk,
    );
    for (const row of rows) {
      let ok = allowed.get(row.user_id);
      if (ok === undefined) {
        ok = (await mayReach(viewer, row.user_id)) || (!!group && (await mayClaimForGroup(viewer, row.user_id, group.chatId)));
        allowed.set(row.user_id, ok);
      }
      if (!ok) return { ok: false, code: "e2e.notAllowed" };
      keys.push({ deviceId: row.id, keyId: row.kem_id, publicKey: row.kem_key, signature: row.kem_sig });
    }
  }
  if (keys.length !== ids.length) return { ok: false, code: "e2e.noDevices" };
  return { ok: true, keys };
}

// Who owns each of the given devices.
export async function ownersOf(deviceIds: string[]): Promise<Map<string, string>> {
  const owners = new Map<string, string>();
  const ids = [...new Set(deviceIds)].filter((id) => DEVICE_ID.test(id));
  for (let i = 0; i < ids.length; i += 500) {
    const chunk = ids.slice(i, i + 500);
    const rows = await all<{ id: string; user_id: string }>(`SELECT id, user_id FROM e2e_devices WHERE id IN (${chunk.map(() => "?").join(",")})`, chunk);
    for (const r of rows) owners.set(r.id, r.user_id);
  }
  return owners;
}

// Checks a message's envelope as the sender sent it: it must come from one of the sender's devices, and it must
// hold at least one entry. Entries for devices that don't exist are dropped.
// allowEmpty: a message to yourself alone (the chat of one person) may carry no entries, since the sender keeps its own text.
export async function checkEnvelope(
  sender: string,
  raw: string,
  limit = MAX_ENVELOPE_CHARS,
  allowEmpty = false,
): Promise<{ ok: true; envelope: Envelope; owners: Map<string, string> } | Extract<Outcome, { ok: false }>> {
  if (typeof raw !== "string" || raw.length > limit) return { ok: false, code: "e2e.badEnvelope" };
  const parsed = parseEnvelope(raw, limit);
  if (!parsed || (!allowEmpty && Object.keys(parsed.c).length === 0)) return { ok: false, code: "e2e.badEnvelope" };
  const owners = await ownersOf([parsed.sd, ...Object.keys(parsed.c)]);
  if (owners.get(parsed.sd) !== sender) return { ok: false, code: "e2e.badEnvelope" };
  const c: Envelope["c"] = {};
  for (const [device, entry] of Object.entries(parsed.c)) if (owners.has(device)) c[device] = entry;
  if (!allowEmpty && Object.keys(c).length === 0) return { ok: false, code: "e2e.badEnvelope" };
  return { ok: true, envelope: { ...parsed, c }, owners };
}

// The copy of an envelope one person keeps: only the entries for their own devices.
export function envelopeFor(envelope: Envelope, owners: Map<string, string>, userId: string): string {
  const c: Envelope["c"] = {};
  for (const [device, entry] of Object.entries(envelope.c)) if (owners.get(device) === userId) c[device] = entry;
  return JSON.stringify({ v: envelope.v, sd: envelope.sd, c });
}

// The copy of an envelope one person keeps, or null when it holds none of their devices (they then have no copy yet).
export function copyOrNull(envelope: Envelope, owners: Map<string, string>, userId: string): string | null {
  const copy = envelopeFor(envelope, owners, userId);
  return Object.keys((JSON.parse(copy) as Envelope).c).length > 0 ? copy : null;
}

// The devices a group's key may be sealed to, for the browser to seal it to (lib/e2e/group.ts). The actor must be in the group
// when there is one (chatId; null for a group not made yet). Each person must be in the group, be waiting to join it, or be
// someone the adding rule (lib/server/contacts.ts) lets the actor add: anyone else is left out.
export async function groupDevicesOf(actor: string, chatId: string | null, userIds: string[]): Promise<DeviceInfo[] | null> {
  if (chatId !== null && !(await one("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, actor]))) return null;
  if (!Array.isArray(userIds) || userIds.some((id) => typeof id !== "string")) return null;
  const out: DeviceInfo[] = [];
  for (const id of new Set(userIds)) {
    const known =
      chatId !== null &&
      ((await one("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, id])) !== undefined ||
        (await one("SELECT 1 FROM join_requests WHERE chat_id = ? AND user_id = ?", [chatId, id])) !== undefined);
    if (!known && !(await mayAddToGroups(id, actor))) continue;
    const rows = await all<DeviceRow>(`SELECT ${DEVICE_COLUMNS} FROM e2e_devices WHERE user_id = ?`, [id]);
    for (const row of rows) out.push(deviceInfo(row));
  }
  return out;
}
