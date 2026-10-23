import { all, one, run } from "./pg";

// Recent messages shared with people just added to a group (the browser side is lib/e2e/member-share.ts; the checks and the
// messages' rows are in engine.ts, shareRecentHistory). A share is one sealed batch, kept once, and for each new member the
// envelope of the batch's key to their devices and the devices still to take it. Each device takes the share once and then
// says so; the member's row goes when all their devices have, and the share goes with its last member. Nothing here can be
// read by the server.

// A share nobody has taken for this long is forgotten.
const KEEP_MS = 30 * 86_400_000;

export interface StoredShare {
  id: string;
  chatId: string;
  from: string;
  batch: string;
  ids: string[];
  keys: { to: string; key: string; devices: string[] }[];
  at: number;
}

export async function storeShare(share: StoredShare): Promise<void> {
  await run("INSERT INTO group_shares (id, chat_id, from_id, batch, ids, created_at) VALUES (?, ?, ?, ?, ?, ?)", [share.id, share.chatId, share.from, share.batch, JSON.stringify(share.ids), share.at]);
  for (const k of share.keys) {
    await run("INSERT INTO group_share_targets (share_id, to_id, key_cipher, devices) VALUES (?, ?, ?, ?)", [share.id, k.to, k.key, JSON.stringify(k.devices)]);
  }
}

// The device a signed-in session registered, or null when it has none.
async function deviceOf(userId: string, sessionId: string): Promise<string | null> {
  const row = await one<{ id: string }>("SELECT id FROM e2e_devices WHERE session_id = ? AND user_id = ?", [sessionId, userId]);
  return row?.id ?? null;
}

export interface ShareForDevice {
  id: string;
  chatId: string;
  from: string;
  key: string;
  batch: string;
  ids: string[];
}

// The shares waiting for this device, oldest first, at most a few at a time. Plain objects, as a server action returns them.
export async function sharesFor(userId: string, sessionId: string): Promise<ShareForDevice[]> {
  const device = await deviceOf(userId, sessionId);
  if (!device) return [];
  await run("DELETE FROM group_shares WHERE created_at < ?", [Date.now() - KEEP_MS]);
  const rows = await all<{ id: string; chat_id: string; from_id: string; key_cipher: string; batch: string; ids: string; devices: string }>(
    "SELECT s.id, s.chat_id, s.from_id, t.key_cipher, s.batch, s.ids, t.devices FROM group_share_targets t JOIN group_shares s ON s.id = t.share_id WHERE t.to_id = ? ORDER BY s.created_at LIMIT 20",
    [userId],
  );
  const out: ShareForDevice[] = [];
  for (const r of rows) {
    const devices = JSON.parse(r.devices) as string[];
    if (!devices.includes(device)) continue;
    out.push({ id: r.id, chatId: r.chat_id, from: r.from_id, key: r.key_cipher, batch: r.batch, ids: JSON.parse(r.ids) as string[] });
    if (out.length >= 4) break;
  }
  return out;
}

// This device has taken a share (or can never open it): it is no longer offered to it.
export async function ackShare(userId: string, sessionId: string, shareId: string): Promise<void> {
  const device = await deviceOf(userId, sessionId);
  if (!device || typeof shareId !== "string") return;
  const row = await one<{ devices: string }>("SELECT devices FROM group_share_targets WHERE share_id = ? AND to_id = ?", [shareId, userId]);
  if (!row) return;
  const left = (JSON.parse(row.devices) as string[]).filter((d) => d !== device);
  if (left.length) await run("UPDATE group_share_targets SET devices = ? WHERE share_id = ? AND to_id = ?", [JSON.stringify(left), shareId, userId]);
  else await run("DELETE FROM group_share_targets WHERE share_id = ? AND to_id = ?", [shareId, userId]);
  await run("DELETE FROM group_shares WHERE id = ? AND NOT EXISTS (SELECT 1 FROM group_share_targets WHERE share_id = ?)", [shareId, shareId]);
}
