import { currentSession } from "./accounts";
import { blobKey, deleteBlob, putBlob, readBlob } from "./blobs";
import { emit } from "./bus";
import { all, one, run, tx } from "./pg";
import type { ServerEvent } from "../protocol";

// Imported chats for every device of one account (lib/e2e/vault.ts is the browser side). The server keeps only sealed bytes:
// a chat's document is one blob, and each file of a chat is another. Neither the chat's name nor a file's name reaches the
// server, and the key that opens the bytes is sealed to each device of the account (vault_keys). The server can't read it.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// The sealed chat document (JSON, sealed in one piece). A chat with a very long history stays well under this.
export const VAULT_CHAT_MAX_BYTES = 64 * 1024 * 1024;
// One sealed file: its 12-byte nonce, the ciphertext and the 16-byte tag. Files over 100 MB stay on the device that has them.
export const VAULT_FILE_MAX_BYTES = 100 * 1024 * 1024 + 64;
// The envelope that carries the key to a device. Each device of the account has one entry in it.
const VAULT_KEY_MAX_CHARS = 256 * 1024;
// Most devices one envelope can be sent to in one request.
const MAX_GRANT_DEVICES = 500;

export type VaultFailure = { ok: false; status: 400 | 403 | 404 | 409 | 413; code: string };

export type VaultState = {
  // The account the vault belongs to (the envelope's sender is one of its devices).
  user: string;
  // Whether a vault exists for the account yet.
  root: boolean;
  // The key sealed to this device, when one has been sent to it.
  key: { cipher: string; from: string | null } | null;
  // Devices of the account that still need the key. Any device that holds it can send it to them.
  grant: string[];
  chats: { id: string; rev: number; size: number; media: { id: string; size: number }[] }[];
};

// The account and the device making a request. A request from a session with no device yet is refused.
export async function vaultCaller(): Promise<{ userId: string; deviceId: string } | null> {
  const session = await currentSession();
  if (!session) return null;
  const device = await one<{ id: string }>("SELECT id FROM e2e_devices WHERE session_id = ? AND user_id = ?", [session.sessionId, session.userId]);
  return device ? { userId: session.userId, deviceId: device.id } : null;
}

// What this device needs to know: the key sent to it (if any), the devices still waiting for the key, and the chats.
export async function vaultState(userId: string, deviceId: string): Promise<VaultState> {
  const root = await one<{ user_id: string }>("SELECT user_id FROM vault_roots WHERE user_id = ?", [userId]);
  const mine = await one<{ cipher: string; from_device: string | null }>("SELECT cipher, from_device FROM vault_keys WHERE user_id = ? AND device_id = ?", [userId, deviceId]);
  const grant = await all<{ id: string }>(
    "SELECT d.id FROM e2e_devices d WHERE d.user_id = ? AND d.id <> ? AND NOT EXISTS (SELECT 1 FROM vault_keys k WHERE k.user_id = d.user_id AND k.device_id = d.id AND k.cipher <> '')",
    [userId, deviceId],
  );
  const chats = await all<{ id: string; rev: number; size: number }>("SELECT id, rev, size FROM vault_chats WHERE user_id = ? ORDER BY updated_at", [userId]);
  const media = await all<{ id: string; chat_id: string; size: number }>("SELECT id, chat_id, size FROM vault_media WHERE user_id = ?", [userId]);
  const byChat = new Map<string, { id: string; size: number }[]>();
  for (const m of media) byChat.set(m.chat_id, [...(byChat.get(m.chat_id) ?? []), { id: m.id, size: m.size }]);
  return {
    user: userId,
    root: !!root,
    key: mine && mine.cipher !== "" ? { cipher: mine.cipher, from: mine.from_device } : null,
    grant: grant.map((g) => g.id),
    chats: chats.map((c) => ({ id: c.id, rev: Number(c.rev), size: Number(c.size), media: byChat.get(c.id) ?? [] })),
  };
}

// Makes the account's vault, if there isn't one yet. This device then holds the key it made. Two devices that try at once:
// one wins, and the other gets false and waits for the key.
export async function claimVault(userId: string, deviceId: string): Promise<boolean> {
  const claimed = await tx(async () => {
    const root = await run("INSERT INTO vault_roots (user_id, device_id, created_at) VALUES (?, ?, ?) ON CONFLICT (user_id) DO NOTHING", [userId, deviceId, Date.now()]);
    if (root.changes === 0) return false;
    // A row with an empty key: this device holds the key without an envelope. It stays here until another device sends one.
    await run("INSERT INTO vault_keys (user_id, device_id, cipher, from_device, created_at) VALUES (?, ?, '', NULL, ?) ON CONFLICT (user_id, device_id) DO NOTHING", [userId, deviceId, Date.now()]);
    return true;
  });
  return claimed;
}

// Sends the key to devices of the account that don't have it: one envelope, with an entry for each of them. The first copy a
// device gets is the one it keeps, so a key that is already sent is never replaced.
export async function grantVault(userId: string, deviceId: string, cipher: string, targets: string[]): Promise<{ ok: true } | VaultFailure> {
  if (typeof cipher !== "string" || cipher.length === 0 || cipher.length > VAULT_KEY_MAX_CHARS) return { ok: false, status: 400, code: "e2e.badKeys" };
  const ids = [...new Set(targets)];
  if (ids.length === 0 || ids.length > MAX_GRANT_DEVICES || ids.some((id) => typeof id !== "string" || id.length === 0 || id.length > 64)) {
    return { ok: false, status: 400, code: "e2e.badKeys" };
  }
  // This device must hold the key itself, and every target must be a device of this account.
  let holder = await one<{ device_id: string }>("SELECT device_id FROM vault_keys WHERE user_id = ? AND device_id = ?", [userId, deviceId]);
  if (!holder) {
    // The device that made the account's key holds it, even when its row here has gone: a device that registers again (its
    // keys kept, its old row of keys dropped) took its row of the vault with it, and then could give the key to no one, so
    // the account's other devices never got it (and with it, their own profile picture and banner as set elsewhere).
    const root = await one<{ device_id: string | null }>("SELECT device_id FROM vault_roots WHERE user_id = ?", [userId]);
    if (root?.device_id !== deviceId) return { ok: false, status: 403, code: "vault.notHolder" };
    await run("INSERT INTO vault_keys (user_id, device_id, cipher, from_device, created_at) VALUES (?, ?, '', NULL, ?) ON CONFLICT (user_id, device_id) DO NOTHING", [userId, deviceId, Date.now()]);
    holder = { device_id: deviceId };
  }
  const owned = await all<{ id: string }>(`SELECT id FROM e2e_devices WHERE user_id = ? AND id IN (${ids.map(() => "?").join(",")})`, [userId, ...ids]);
  if (owned.length !== ids.length) return { ok: false, status: 403, code: "e2e.notAllowed" };
  const now = Date.now();
  await tx(async () => {
    for (const id of ids) {
      await run(
        "INSERT INTO vault_keys (user_id, device_id, cipher, from_device, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (user_id, device_id) DO UPDATE SET cipher = EXCLUDED.cipher, from_device = EXCLUDED.from_device, created_at = EXCLUDED.created_at WHERE vault_keys.cipher = ''",
        [userId, id, cipher, deviceId, now],
      );
    }
  });
  emit(userId, { type: "vault" } satisfies ServerEvent);
  return { ok: true };
}

// Stores a chat's sealed document. Its revision goes up by one each time. The chat must be the account's, or a new one.
export async function putVaultChat(userId: string, chatId: string, sealed: Uint8Array): Promise<{ ok: true; rev: number } | VaultFailure> {
  if (!UUID.test(chatId)) return { ok: false, status: 400, code: "vault.badId" };
  if (sealed.byteLength === 0 || sealed.byteLength > VAULT_CHAT_MAX_BYTES) return { ok: false, status: 413, code: "vault.tooLarge" };
  const existing = await one<{ user_id: string }>("SELECT user_id FROM vault_chats WHERE id = ?", [chatId]);
  if (existing && existing.user_id !== userId) return { ok: false, status: 403, code: "vault.notYours" };
  // The blob is written before the row names it, so a row never points at a missing blob.
  const blob = blobKey(`vault-c-${chatId}`);
  await putBlob(blob, sealed);
  const now = Date.now();
  const row = await one<{ rev: number }>(
    "INSERT INTO vault_chats (id, user_id, rev, size, blob, updated_at) VALUES (?, ?, 1, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET rev = vault_chats.rev + 1, size = EXCLUDED.size, updated_at = EXCLUDED.updated_at WHERE vault_chats.user_id = EXCLUDED.user_id RETURNING rev",
    [chatId, userId, sealed.byteLength, blob, now],
  );
  if (!row) return { ok: false, status: 403, code: "vault.notYours" };
  emit(userId, { type: "vault" } satisfies ServerEvent);
  return { ok: true, rev: Number(row.rev) };
}

export async function readVaultChat(userId: string, chatId: string): Promise<Uint8Array | null> {
  if (!UUID.test(chatId)) return null;
  const row = await one<{ blob: string }>("SELECT blob FROM vault_chats WHERE id = ? AND user_id = ?", [chatId, userId]);
  return row ? readBlob(row.blob) : null;
}

// Removes a chat and every file of it. Other devices of the account are told, and remove it too.
export async function deleteVaultChat(userId: string, chatId: string): Promise<boolean> {
  if (!UUID.test(chatId)) return false;
  const row = await one<{ blob: string }>("SELECT blob FROM vault_chats WHERE id = ? AND user_id = ?", [chatId, userId]);
  if (!row) return false;
  const files = await all<{ blob: string }>("SELECT blob FROM vault_media WHERE chat_id = ? AND user_id = ?", [chatId, userId]);
  await run("DELETE FROM vault_chats WHERE id = ? AND user_id = ?", [chatId, userId]);
  await deleteBlob(row.blob);
  for (const f of files) await deleteBlob(f.blob);
  emit(userId, { type: "vault" } satisfies ServerEvent);
  return true;
}

// Stores one sealed file of a chat. The chat has to be stored first, so no file is left without its chat.
export async function putVaultMedia(userId: string, chatId: string, mediaId: string, sealed: Uint8Array): Promise<{ ok: true } | VaultFailure> {
  if (!UUID.test(chatId) || !UUID.test(mediaId)) return { ok: false, status: 400, code: "vault.badId" };
  if (sealed.byteLength === 0 || sealed.byteLength > VAULT_FILE_MAX_BYTES) return { ok: false, status: 413, code: "vault.tooLarge" };
  const chat = await one<{ id: string }>("SELECT id FROM vault_chats WHERE id = ? AND user_id = ?", [chatId, userId]);
  if (!chat) return { ok: false, status: 404, code: "vault.noChat" };
  const existing = await one<{ user_id: string }>("SELECT user_id FROM vault_media WHERE id = ?", [mediaId]);
  if (existing && existing.user_id !== userId) return { ok: false, status: 403, code: "vault.notYours" };
  const blob = blobKey(`vault-m-${mediaId}`);
  await putBlob(blob, sealed);
  const row = await one<{ id: string }>(
    "INSERT INTO vault_media (id, chat_id, user_id, size, blob, created_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET size = EXCLUDED.size, blob = EXCLUDED.blob WHERE vault_media.user_id = EXCLUDED.user_id RETURNING id",
    [mediaId, chatId, userId, sealed.byteLength, blob, Date.now()],
  );
  if (!row) return { ok: false, status: 403, code: "vault.notYours" };
  return { ok: true };
}

export async function readVaultMedia(userId: string, mediaId: string): Promise<Uint8Array | null> {
  if (!UUID.test(mediaId)) return null;
  const row = await one<{ blob: string }>("SELECT blob FROM vault_media WHERE id = ? AND user_id = ?", [mediaId, userId]);
  return row ? readBlob(row.blob) : null;
}

// Removes one file (after its chat has stopped listing it, so nothing points at it).
export async function deleteVaultMedia(userId: string, mediaId: string): Promise<boolean> {
  if (!UUID.test(mediaId)) return false;
  const row = await one<{ blob: string }>("DELETE FROM vault_media WHERE id = ? AND user_id = ? RETURNING blob", [mediaId, userId]);
  if (!row) return false;
  await deleteBlob(row.blob);
  emit(userId, { type: "vault" } satisfies ServerEvent);
  return true;
}

// Removes the account's vault from storage, when the account is deleted. The rows go with the account; the blobs don't.
export async function purgeVault(userId: string): Promise<void> {
  const blobs = [
    ...(await all<{ blob: string }>("SELECT blob FROM vault_chats WHERE user_id = ?", [userId])),
    ...(await all<{ blob: string }>("SELECT blob FROM vault_media WHERE user_id = ?", [userId])),
  ];
  for (const b of blobs) await deleteBlob(b.blob);
}
