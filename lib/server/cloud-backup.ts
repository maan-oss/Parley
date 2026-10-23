import { randomUUID } from "node:crypto";
import { currentSession } from "./accounts";
import { blobKey, deleteBlob, putBlob, readBlob } from "./blobs";
import { emit } from "./bus";
import { all, one, run, tx } from "./pg";
import { limitFromEnv, takeTurn } from "./security";
import type { ServerEvent } from "../protocol";

// Chat backup, the server's part (lib/e2e/cloud-backup.ts is the browser's). The browser seals the backup before any of it
// leaves the device, and the server keeps only the sealed parts (one blob each, through lib/server/blobs.ts, on disk or R2)
// with what isn't secret: the format version, sizes, times, the device that made it, how it is protected (a recovery key or a
// passkey, with the passkey's credential id), the salts and the key check. It never sees the recovery key, a passkey's PRF
// output, the master key or any data key, so it can't open a backup.
//
// One current backup per account. A new one is 'pending' while its parts arrive and replaces the current one only once every
// part is in, so a backup cut off halfway never costs the one before it. Each sealed part is bound to the account, the backup
// and its place (lib/e2e/cloud-backup-crypto.ts), so the server can't move parts between backups or accounts without the
// browser noticing.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const B64 = /^[A-Za-z0-9+/]+={0,2}$/;
const B64URL = /^[A-Za-z0-9_-]+$/;
// A sealed part: 1 MiB of plaintext with its 16-byte tag (lib/e2e/cloud-backup-crypto.ts, SEALED_PART_MAX).
export const BACKUP_PART_MAX = (1 << 20) + 16;
// The most one backup may take on the server. A backup holds text, the keys of files and group session keys, never the files
// themselves, so even years of chats come to far less.
export const BACKUP_MAX_BYTES = limitFromEnv("PARLEY_BACKUP_MAX_MB", 512) * 1024 * 1024;
const MAX_PARTS = Math.ceil(BACKUP_MAX_BYTES / (1 << 20)) + 1;
// A backup whose parts stop arriving for this long is cleared.
const STALE_MS = Number(process.env.PARLEY_STALE_BACKUP_MS) || 24 * 60 * 60_000;
// New backups an account may start in an hour (automatic ones are daily at most; the rest are taps on Back up now), and parts
// it may download in an hour (a restore of the largest backup is a few hundred).
const STARTS_PER_HOUR = limitFromEnv("PARLEY_BACKUP_STARTS_PER_HOUR", 12);
const READS_PER_HOUR = limitFromEnv("PARLEY_BACKUP_READS_PER_HOUR", 4000);
const SETTINGS_PER_HOUR = 120;
const FREQUENCIES = ["daily", "weekly", "monthly", "off"] as const;
export type BackupFrequency = (typeof FREQUENCIES)[number];

export type BackupFailure = { ok: false; status: 400 | 403 | 404 | 409 | 413 | 429; code: string };
const refuse = (status: BackupFailure["status"], code: string): BackupFailure => ({ ok: false, status, code });

export interface BackupCaller {
  userId: string;
  sessionId: string;
  // This browser's encryption device, when it has registered one.
  deviceId: string | null;
  // How the browser is named under Linked devices ("Chrome on Android").
  device: string;
}

// What the browser needs to restore a backup, or to show it. Nothing in it opens the backup.
export interface BackupMeta {
  id: string;
  version: number;
  mode: "key" | "passkey";
  salt: string;
  check: string;
  prf: { id: string; salt: string } | null;
  dataSalt: string;
  compression: "gzip" | "none";
  device: string;
  deviceId: string | null;
  // The making device's clock, also sealed inside the backup; the server's own times beside it.
  madeAt: number;
  createdAt: number;
  completedAt: number | null;
  parts: number;
  size: number;
}

export interface BackupSettings {
  frequency: BackupFrequency;
  videos: boolean;
  wifiOnly: boolean;
  // The device that makes the backups, its name, and whether it is still signed in.
  deviceId: string | null;
  device: string | null;
  deviceLive: boolean;
}

export interface BackupStatus {
  backup: BackupMeta | null;
  settings: BackupSettings | null;
  // This browser's device, so it can tell whether it is the one that makes the backups.
  device: string | null;
  maxBytes: number;
}

type BackupRow = {
  id: string;
  user_id: string;
  state: string;
  version: number;
  mode: string;
  key_salt: string;
  key_check: string;
  prf_id: string | null;
  prf_salt: string | null;
  data_salt: string;
  compression: string;
  device_id: string | null;
  device: string;
  made_at: number;
  created_at: number;
  completed_at: number | null;
  parts: number;
  size: number;
};

const partKey = (id: string, n: number) => blobKey(`bk-${id}`, n);

export async function backupCaller(): Promise<BackupCaller | null> {
  const session = await currentSession();
  if (!session) return null;
  const row = await one<{ device: string; device_id: string | null }>(
    "SELECT s.device, d.id AS device_id FROM sessions s LEFT JOIN e2e_devices d ON d.session_id = s.id WHERE s.id = ?",
    [session.sessionId],
  );
  if (!row) return null;
  return { userId: session.userId, sessionId: session.sessionId, deviceId: row.device_id ?? null, device: row.device };
}

function metaOf(r: BackupRow): BackupMeta {
  return {
    id: r.id,
    version: Number(r.version),
    mode: r.mode === "passkey" ? "passkey" : "key",
    salt: r.key_salt,
    check: r.key_check,
    prf: r.prf_id && r.prf_salt ? { id: r.prf_id, salt: r.prf_salt } : null,
    dataSalt: r.data_salt,
    compression: r.compression === "gzip" ? "gzip" : "none",
    device: r.device,
    deviceId: r.device_id,
    madeAt: Number(r.made_at),
    createdAt: Number(r.created_at),
    completedAt: r.completed_at === null ? null : Number(r.completed_at),
    parts: Number(r.parts),
    size: Number(r.size),
  };
}

async function settingsOf(userId: string): Promise<BackupSettings | null> {
  const row = await one<{ frequency: string; videos: number; wifi_only: number; device_id: string | null; device: string | null }>(
    "SELECT b.frequency, b.videos, b.wifi_only, b.device_id, s.device FROM backup_settings b LEFT JOIN e2e_devices d ON d.id = b.device_id LEFT JOIN sessions s ON s.id = d.session_id WHERE b.user_id = ?",
    [userId],
  );
  if (!row) return null;
  return {
    frequency: (FREQUENCIES as readonly string[]).includes(row.frequency) ? (row.frequency as BackupFrequency) : "daily",
    videos: Number(row.videos) === 1,
    wifiOnly: Number(row.wifi_only) === 1,
    deviceId: row.device_id,
    device: row.device,
    deviceLive: row.device !== null,
  };
}

export async function backupStatus(caller: BackupCaller): Promise<BackupStatus> {
  const row = await one<BackupRow>("SELECT * FROM backups WHERE user_id = ? AND state = 'complete' ORDER BY completed_at DESC LIMIT 1", [caller.userId]);
  return { backup: row ? metaOf(row) : null, settings: await settingsOf(caller.userId), device: caller.deviceId, maxBytes: BACKUP_MAX_BYTES };
}

function isB64(value: unknown, bytes: number): value is string {
  if (typeof value !== "string" || value.length > 128 || !B64.test(value)) return false;
  return Buffer.from(value, "base64").length === bytes;
}

function settingsPatch(value: unknown): { frequency?: BackupFrequency; videos?: boolean; wifiOnly?: boolean } | null {
  if (value === undefined) return {};
  const v = value as Record<string, unknown> | null;
  if (!v || typeof v !== "object") return null;
  const out: { frequency?: BackupFrequency; videos?: boolean; wifiOnly?: boolean } = {};
  if (v.frequency !== undefined) {
    if (!(FREQUENCIES as readonly unknown[]).includes(v.frequency)) return null;
    out.frequency = v.frequency as BackupFrequency;
  }
  if (v.videos !== undefined) {
    if (typeof v.videos !== "boolean") return null;
    out.videos = v.videos;
  }
  if (v.wifiOnly !== undefined) {
    if (typeof v.wifiOnly !== "boolean") return null;
    out.wifiOnly = v.wifiOnly;
  }
  return out;
}

// Saves the settings, and when `deviceId` is given, makes that device the one that backs up. Unlocked: inside a transaction or alone.
async function writeSettings(userId: string, patch: { frequency?: BackupFrequency; videos?: boolean; wifiOnly?: boolean }, deviceId?: string | null): Promise<void> {
  const now = Date.now();
  await run(
    "INSERT INTO backup_settings (user_id, frequency, videos, wifi_only, device_id, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (user_id) DO NOTHING",
    [userId, patch.frequency ?? "daily", patch.videos === false ? 0 : 1, patch.wifiOnly ? 1 : 0, deviceId ?? null, now],
  );
  const sets: [string, unknown][] = [];
  if (patch.frequency !== undefined) sets.push(["frequency = ?", patch.frequency]);
  if (patch.videos !== undefined) sets.push(["videos = ?", patch.videos ? 1 : 0]);
  if (patch.wifiOnly !== undefined) sets.push(["wifi_only = ?", patch.wifiOnly ? 1 : 0]);
  if (deviceId !== undefined) sets.push(["device_id = ?", deviceId]);
  if (sets.length === 0) return;
  const params = sets.map(([, value]) => value);
  await run(`UPDATE backup_settings SET ${sets.map(([column]) => column).join(", ")}, updated_at = ? WHERE user_id = ?`, [...params, now, userId]);
}

// The blobs of some backups, removed once their rows are gone (a blob without a row is never read).
async function partsOf(ids: string[]): Promise<{ id: string; idx: number }[]> {
  if (ids.length === 0) return [];
  return (await all<{ backup_id: string; idx: number }>(`SELECT backup_id, idx FROM backup_parts WHERE backup_id IN (${ids.map(() => "?").join(",")})`, ids)).map((r) => ({
    id: r.backup_id,
    idx: Number(r.idx),
  }));
}

async function dropBlobs(parts: { id: string; idx: number }[]): Promise<void> {
  for (const p of parts) await deleteBlob(partKey(p.id, p.idx)).catch(() => undefined);
}

// Starts a new backup. Any other backup of the account still on its way is dropped (this device starts again), and the account's
// current backup stays until this one is finished. The device that starts it becomes the one that makes the backups.
export async function startBackup(caller: BackupCaller, body: unknown): Promise<{ ok: true; id: string } | BackupFailure> {
  const b = body as Record<string, unknown> | null;
  if (!b || typeof b !== "object") return refuse(400, "cloudBackup.failed");
  const version = b.version;
  if (typeof version !== "number" || !Number.isInteger(version) || version < 1 || version > 99) return refuse(400, "cloudBackup.failed");
  if (b.mode !== "key" && b.mode !== "passkey") return refuse(400, "cloudBackup.failed");
  if (!isB64(b.salt, 16) || !isB64(b.check, 16) || !isB64(b.dataSalt, 16)) return refuse(400, "cloudBackup.failed");
  if (b.compression !== "gzip" && b.compression !== "none") return refuse(400, "cloudBackup.failed");
  if (typeof b.madeAt !== "number" || !Number.isSafeInteger(b.madeAt) || b.madeAt <= 0) return refuse(400, "cloudBackup.failed");
  let prf: { id: string; salt: string } | null = null;
  if (b.mode === "passkey") {
    const p = b.prf as { id?: unknown; salt?: unknown } | null;
    if (!p || typeof p.id !== "string" || p.id.length === 0 || p.id.length > 1400 || !B64URL.test(p.id) || !isB64(p.salt, 32)) return refuse(400, "cloudBackup.failed");
    prf = { id: p.id, salt: p.salt as string };
  }
  const settings = settingsPatch(b.settings);
  if (!settings) return refuse(400, "cloudBackup.failed");
  if (!takeTurn(`backup-start:${caller.userId}`, STARTS_PER_HOUR, 3_600_000)) return refuse(429, "cloudBackup.tooMany");
  const id = randomUUID();
  const now = Date.now();
  const dropped = await tx(async () => {
    const pending = (await all<{ id: string }>("SELECT id FROM backups WHERE user_id = ? AND state = 'pending'", [caller.userId])).map((r) => r.id);
    const parts = await partsOf(pending);
    if (pending.length) await run(`DELETE FROM backups WHERE id IN (${pending.map(() => "?").join(",")})`, pending);
    await run(
      "INSERT INTO backups (id, user_id, state, version, mode, key_salt, key_check, prf_id, prf_salt, data_salt, compression, device_id, device, made_at, created_at, completed_at, parts, size, touched_at) VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, 0, 0, ?)",
      [id, caller.userId, version, b.mode, b.salt, b.check, prf?.id ?? null, prf?.salt ?? null, b.dataSalt, b.compression, caller.deviceId, caller.device, b.madeAt, now, now],
    );
    await writeSettings(caller.userId, settings, caller.deviceId);
    return parts;
  });
  await dropBlobs(dropped);
  return { ok: true, id };
}

async function pendingOf(caller: BackupCaller, id: string): Promise<BackupRow | null> {
  if (!UUID.test(id)) return null;
  const row = await one<BackupRow>("SELECT * FROM backups WHERE id = ?", [id]);
  return row && row.user_id === caller.userId && row.state === "pending" ? row : null;
}

// Keeps one sealed part of a backup on its way. A part sent again (a retry) replaces the first copy.
export async function putBackupPart(caller: BackupCaller, id: string, n: number, bytes: Uint8Array): Promise<{ ok: true } | BackupFailure> {
  if (!Number.isInteger(n) || n < 0 || n >= MAX_PARTS) return refuse(400, "cloudBackup.failed");
  if (bytes.byteLength === 0 || bytes.byteLength > BACKUP_PART_MAX) return refuse(413, "cloudBackup.tooLarge");
  const row = await pendingOf(caller, id);
  if (!row) return refuse(404, "cloudBackup.none");
  const kept = await one<{ total: number }>("SELECT COALESCE(SUM(size), 0) AS total FROM backup_parts WHERE backup_id = ? AND idx <> ?", [id, n]);
  if (Number(kept?.total ?? 0) + bytes.byteLength > BACKUP_MAX_BYTES) return refuse(413, "cloudBackup.tooLarge");
  // The bytes are written before the row names them, so a row never points at a missing blob.
  await putBlob(partKey(id, n), bytes);
  try {
    await run("INSERT INTO backup_parts (backup_id, idx, size) VALUES (?, ?, ?) ON CONFLICT (backup_id, idx) DO UPDATE SET size = EXCLUDED.size", [id, n, bytes.byteLength]);
    await run("UPDATE backups SET touched_at = ? WHERE id = ?", [Date.now(), id]);
  } catch {
    // The backup was dropped meanwhile (a newer one started, or backup was turned off): its part goes too.
    await deleteBlob(partKey(id, n)).catch(() => undefined);
    return refuse(404, "cloudBackup.none");
  }
  return { ok: true };
}

// Finishes a backup once all its parts are in: it becomes the account's backup, and the one before it is removed.
export async function finishBackup(caller: BackupCaller, id: string, body: unknown): Promise<{ ok: true; backup: BackupMeta } | BackupFailure> {
  const b = body as { parts?: unknown; size?: unknown } | null;
  const parts = b?.parts;
  const size = b?.size;
  if (typeof parts !== "number" || !Number.isInteger(parts) || parts < 1 || parts > MAX_PARTS) return refuse(400, "cloudBackup.failed");
  if (typeof size !== "number" || !Number.isSafeInteger(size) || size < 1) return refuse(400, "cloudBackup.failed");
  const out = await tx(async () => {
    const row = await pendingOf(caller, id);
    if (!row) return refuse(404, "cloudBackup.none");
    const got = await one<{ count: number; low: number | null; high: number | null; total: number }>(
      "SELECT COUNT(*) AS count, MIN(idx) AS low, MAX(idx) AS high, COALESCE(SUM(size), 0) AS total FROM backup_parts WHERE backup_id = ?",
      [id],
    );
    if (!got || Number(got.count) !== parts || Number(got.low) !== 0 || Number(got.high) !== parts - 1 || Number(got.total) !== size) return refuse(409, "cloudBackup.damaged");
    const now = Date.now();
    await run("UPDATE backups SET state = 'complete', completed_at = ?, parts = ?, size = ?, touched_at = ? WHERE id = ?", [now, parts, size, now, id]);
    const older = (await all<{ id: string }>("SELECT id FROM backups WHERE user_id = ? AND state = 'complete' AND id <> ?", [caller.userId, id])).map((r) => r.id);
    const dropped = await partsOf(older);
    if (older.length) await run(`DELETE FROM backups WHERE id IN (${older.map(() => "?").join(",")})`, older);
    const done = await one<BackupRow>("SELECT * FROM backups WHERE id = ?", [id]);
    return { ok: true as const, backup: metaOf(done!), dropped };
  });
  if (!out.ok) return out;
  await dropBlobs(out.dropped);
  emit(caller.userId, { type: "backup" } satisfies ServerEvent);
  return { ok: true, backup: out.backup };
}

// One sealed part of the account's current backup, for a restore.
export async function readBackupPart(caller: BackupCaller, id: string, n: number): Promise<Uint8Array | BackupFailure> {
  if (!UUID.test(id) || !Number.isInteger(n) || n < 0) return refuse(404, "cloudBackup.none");
  const row = await one<{ user_id: string; state: string; parts: number }>("SELECT user_id, state, parts FROM backups WHERE id = ?", [id]);
  if (!row || row.user_id !== caller.userId || row.state !== "complete" || n >= Number(row.parts)) return refuse(404, "cloudBackup.none");
  if (!takeTurn(`backup-read:${caller.userId}`, READS_PER_HOUR, 3_600_000)) return refuse(429, "cloudBackup.tooMany");
  const bytes = await readBlob(partKey(id, n));
  return bytes ?? refuse(404, "cloudBackup.damaged");
}

// Drops a backup still on its way (the device stopped it).
export async function abortBackup(caller: BackupCaller, id: string): Promise<boolean> {
  const row = await pendingOf(caller, id);
  if (!row) return false;
  const parts = await partsOf([id]);
  await run("DELETE FROM backups WHERE id = ?", [id]);
  await dropBlobs(parts);
  return true;
}

// Changes the settings. `takeOver` makes this device the one that backs up.
export async function patchBackupSettings(caller: BackupCaller, body: unknown): Promise<{ ok: true; settings: BackupSettings } | BackupFailure> {
  const b = body as Record<string, unknown> | null;
  if (!b || typeof b !== "object") return refuse(400, "cloudBackup.failed");
  const patch = settingsPatch({ frequency: b.frequency, videos: b.videos, wifiOnly: b.wifiOnly });
  if (!patch || (b.takeOver !== undefined && typeof b.takeOver !== "boolean")) return refuse(400, "cloudBackup.failed");
  if (!takeTurn(`backup-settings:${caller.userId}`, SETTINGS_PER_HOUR, 3_600_000)) return refuse(429, "cloudBackup.tooMany");
  const exists = await one("SELECT 1 FROM backup_settings WHERE user_id = ?", [caller.userId]);
  if (!exists && !b.takeOver) return refuse(404, "cloudBackup.none");
  await writeSettings(caller.userId, patch, b.takeOver ? caller.deviceId : undefined);
  emit(caller.userId, { type: "backup" } satisfies ServerEvent);
  return { ok: true, settings: (await settingsOf(caller.userId))! };
}

// Turns backup off for the account: every backup it has on the server, finished or not, and its settings, go now.
export async function removeBackups(userId: string): Promise<void> {
  const ids = (await all<{ id: string }>("SELECT id FROM backups WHERE user_id = ?", [userId])).map((r) => r.id);
  const parts = await partsOf(ids);
  await tx(async () => {
    await run("DELETE FROM backups WHERE user_id = ?", [userId]);
    await run("DELETE FROM backup_settings WHERE user_id = ?", [userId]);
  });
  await dropBlobs(parts);
  emit(userId, { type: "backup" } satisfies ServerEvent);
}

// When the account is deleted: the rows go with the account, so only the stored parts are removed here.
export async function purgeBackups(userId: string): Promise<void> {
  const ids = (await all<{ id: string }>("SELECT id FROM backups WHERE user_id = ?", [userId])).map((r) => r.id);
  await dropBlobs(await partsOf(ids));
}

// Clears backups whose parts stopped arriving a day ago. Returns how many.
export async function sweepStaleBackups(now = Date.now()): Promise<number> {
  const stale = (await all<{ id: string }>("SELECT id FROM backups WHERE state = 'pending' AND touched_at < ?", [now - STALE_MS])).map((r) => r.id);
  if (stale.length === 0) return 0;
  const parts = await partsOf(stale);
  await run(`DELETE FROM backups WHERE id IN (${stale.map(() => "?").join(",")})`, stale);
  await dropBlobs(parts);
  return stale.length;
}
