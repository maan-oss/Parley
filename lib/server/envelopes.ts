import { all, one, run, tx } from "./pg";
import { ciphersInMemory, clearedInMemory } from "./docs";
import { CLEARED_CIPHER, holdsEnvelope } from "../e2e/envelope";
import type { Message } from "../types";

// Clearing envelopes that have done their job. Each person's saved copy of an encrypted message holds an envelope with one
// entry per device of theirs (lib/server/engine.ts, copyFor), and that envelope is most of the row: about two thirds of it in
// the test database, more with several devices. A device opens it once, keeps what it read (lib/e2e/client.ts, rememberPlain)
// and can't open it again, since its message key is used up. So once every device has had its chance, the envelope only
// takes space on disk and in every copy held in memory (lib/server/docs.ts).
//
// After PARLEY_ENVELOPE_KEEP_DAYS (30 by default, the time WhatsApp keeps a message for a phone that is off) the envelope in
// a saved copy is replaced with CLEARED_CIPHER, and a group message's one sealed copy (group_messages) is dropped. The rest of
// the row stays: the chat, the sender, the time, ticks, reactions and stars, so everything the server does with a message
// still works. A device that was away longer shows "Ask again" for what it missed, and the sender's device seals it again
// (lib/server/resend.ts), as for any message a browser can't open; a new device gets earlier messages from another device
// (lib/server/history.ts), as before. "off" or 0 keeps every envelope.
//
// The rev of a cleared row stays as it was: nothing a device needs has changed, so delta sync (lib/server/sync.ts) has
// nothing to send.
//
// Most envelopes go much sooner than that. A device says which messages it has opened and kept (lib/e2e/opened.ts), and
// its entry comes out of the person's copy at once (stripOpened); when the last of their devices has opened it, the copy holds
// CLEARED_CIPHER. So a message to someone whose phone is on takes its full size on the server for seconds, not a month. The
// 30-day sweep is what is left for a device that never comes back.

const DAY = 24 * 60 * 60_000;
const BATCH = 2000;
// The most messages one call to stripOpened takes.
export const STRIP_MAX = 500;

// Takes `deviceId`'s entry out of this person's copies of `ids`: the device has opened them and kept what they said, and can't
// open them again. A copy left with no entry is cleared. Copies that hold no envelope, a group stub, or no entry for this
// device are left as they are. Returns how many copies changed.
export async function stripOpened(userId: string, deviceId: string, ids: readonly string[]): Promise<number> {
  const want = [...new Set(ids)].slice(0, STRIP_MAX);
  if (want.length === 0) return 0;
  const done = await tx(
    async () => {
      const rows = await all<{ id: string; json: string }>(
        "SELECT id, json FROM messages WHERE user_id = ? AND id = ANY(?::text[]) AND sealed_at IS NOT NULL FOR UPDATE",
        [userId, want],
      );
      const changed = new Map<string, string>();
      const ids: string[] = [];
      const json: string[] = [];
      const sealed: (number | null)[] = [];
      for (const r of rows) {
        let m: Message;
        try {
          m = JSON.parse(r.json) as Message;
        } catch {
          continue;
        }
        if (!holdsEnvelope(m)) continue;
        const cipher = withoutDevice(m.cipher!, deviceId);
        if (cipher === null) continue;
        changed.set(r.id, cipher);
        ids.push(r.id);
        json.push(JSON.stringify({ ...m, cipher }));
        sealed.push(cipher === CLEARED_CIPHER ? 1 : 0);
      }
      if (ids.length === 0) return changed;
      // The row's clock stays while other devices still have their entries in it, and stops when the last one is out.
      await run(
        "UPDATE messages m SET json = u.json, sealed_at = CASE WHEN u.cleared = 1 THEN NULL ELSE m.sealed_at END FROM unnest(?::text[], ?::text[], ?::int[]) AS u(id, json, cleared) WHERE m.user_id = ? AND m.id = u.id",
        [ids, json, sealed, userId],
      );
      return changed;
    },
    { readCommitted: true },
  );
  if (done.size) ciphersInMemory(userId, done);
  return done.size;
}

// stripOpened for the device this signed-in browser registered (one per session). Nothing for a session with no device.
export async function stripOpenedBy(userId: string, sessionId: string, ids: readonly string[]): Promise<number> {
  const device = await one<{ id: string }>("SELECT id FROM e2e_devices WHERE session_id = ? AND user_id = ?", [sessionId, userId]);
  return device ? stripOpened(userId, device.id, ids) : 0;
}

// The envelope without the device's entry, CLEARED_CIPHER when none is left, or null when it had no entry for the device (or
// isn't one). The other entries are kept exactly as they were written.
export function withoutDevice(cipher: string, deviceId: string): string | null {
  let envelope: { v?: unknown; sd?: unknown; c?: Record<string, unknown> };
  try {
    envelope = JSON.parse(cipher);
  } catch {
    return null;
  }
  if (!envelope || typeof envelope !== "object" || !envelope.c || typeof envelope.c !== "object" || !Object.hasOwn(envelope.c, deviceId)) return null;
  const rest = { ...envelope.c };
  delete rest[deviceId];
  return Object.keys(rest).length === 0 ? CLEARED_CIPHER : JSON.stringify({ ...envelope, c: rest });
}

// How long envelopes are kept, from the setting. 0: kept for good.
export function envelopeKeepMs(value = process.env.PARLEY_ENVELOPE_KEEP_DAYS): number {
  const v = value?.trim().toLowerCase();
  if (v === "off" || v === "0") return 0;
  const days = v ? Number(v) : NaN;
  return (Number.isFinite(days) && days > 0 ? days : 30) * DAY;
}

// Rows written before sealed_at existed get the time of the update that added it, so their envelopes are kept for the full
// time from then. Once.
async function clockOldRows(now: number): Promise<void> {
  if (await one("SELECT 1 FROM once_marks WHERE name = 'envelope-clock'")) return;
  await tx(async () => {
    if (await one("SELECT 1 FROM once_marks WHERE name = 'envelope-clock' FOR UPDATE")) return;
    // The envelope as it sits inside the row's JSON: a string that starts {"v":1. The cleared one starts the same way.
    await run("UPDATE messages SET sealed_at = ? WHERE sealed_at IS NULL AND strpos(json, ?) > 0 AND strpos(json, ?) = 0", [
      now,
      '"cipher":"{\\"v\\":1',
      `"cipher":${JSON.stringify(CLEARED_CIPHER)}`,
    ]);
    await run("INSERT INTO once_marks (name, at) VALUES ('envelope-clock', ?) ON CONFLICT (name) DO NOTHING", [now]);
  });
}

// Clears the envelopes past their time, a batch at a time, for at most `budgetMs`. Several server processes can run it side
// by side: each takes rows the others haven't locked. Returns how many rows it cleared.
export async function clearEnvelopes(now = Date.now(), budgetMs = 5000, keepMs = envelopeKeepMs()): Promise<number> {
  if (!keepMs) return 0;
  await clockOldRows(now);
  const started = Date.now();
  let total = 0;
  for (;;) {
    const done = await tx(
      async () => {
        const rows = await all<{ user_id: string; id: string; json: string }>(
          "SELECT user_id, id, json FROM messages WHERE sealed_at < ? ORDER BY sealed_at LIMIT ? FOR UPDATE SKIP LOCKED",
          [now - keepMs, BATCH],
        );
        if (rows.length === 0) return { count: 0, byUser: new Map<string, string[]>() };
        const users: string[] = [];
        const ids: string[] = [];
        const json: string[] = [];
        const byUser = new Map<string, string[]>();
        for (const r of rows) {
          let m: Message | null = null;
          try {
            m = JSON.parse(r.json) as Message;
          } catch {
            m = null;
          }
          users.push(r.user_id);
          ids.push(r.id);
          // A row that no longer holds one (or can't be read) only loses its clock.
          if (m && holdsEnvelope(m)) {
            json.push(JSON.stringify({ ...m, cipher: CLEARED_CIPHER }));
            byUser.set(r.user_id, [...(byUser.get(r.user_id) ?? []), r.id]);
          } else {
            json.push(r.json);
          }
        }
        await run(
          "UPDATE messages m SET json = u.json, sealed_at = NULL FROM unnest(?::text[], ?::text[], ?::text[]) AS u(user_id, id, json) WHERE m.user_id = u.user_id AND m.id = u.id",
          [users, ids, json],
        );
        return { count: rows.length, byUser };
      },
      { readCommitted: true },
    );
    // Only once the batch is in: a rollback leaves the copies in memory as the database still has them.
    for (const [userId, cleared] of done.byUser) clearedInMemory(userId, cleared, CLEARED_CIPHER);
    total += done.count;
    if (done.count < BATCH || Date.now() - started > budgetMs) return total;
  }
}

// A group message's one sealed copy, past the same time. Each person's copy keeps its stub; a browser that kept the text
// shows it, and one that didn't shows "Ask again". Returns how many went.
export async function clearGroupEnvelopes(now = Date.now(), keepMs = envelopeKeepMs()): Promise<number> {
  if (!keepMs) return 0;
  const res = await run(
    "DELETE FROM group_messages WHERE id IN (SELECT id FROM group_messages WHERE created_at < ? ORDER BY created_at LIMIT ?)",
    [now - keepMs, BATCH * 5],
  );
  return Number(res.changes);
}
