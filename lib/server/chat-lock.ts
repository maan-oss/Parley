import { run, tx } from "./pg";
import { userRow } from "./accounts";
import { readDoc } from "./docs";
import { send, type Result } from "./engine";
import { hashPassword, verifyPassword } from "./security";
import { failure, type Failure } from "../i18n/errors";

// Chat lock: one PIN of 4 to 6 digits per account guards every locked chat. The server keeps only a
// salted scrypt hash of it. Locking hides a chat on this person's screens; it isn't encryption, and the
// messages stay readable on the server like any others.

const PIN = /^\d{4,6}$/;
// Wrong PINs allowed before a wait. The wait then doubles with each further miss, up to five minutes.
const FREE_TRIES = 5;
const FIRST_WAIT = 30_000;
const LONGEST_WAIT = 5 * 60_000;

// A refusal carries a code (errors.pin.*), so it shows in the person's language; a wait says when it ends.
export type PinResult = { ok: true } | (Failure & { retryAt?: number });

const seconds = (ms: number) => Math.max(1, Math.ceil(ms / 1000));

export async function lockState(userId: string): Promise<{ hasPin: boolean; retryAt: number | null }> {
  const row = await userRow(userId);
  const retryAt = row?.lock_retry_at && row.lock_retry_at > Date.now() ? row.lock_retry_at : null;
  return { hasPin: !!row?.lock_pin, retryAt };
}

// One PIN check at a time per person. The check is slow (scrypt), so without this a burst of tries could all read the
// miss count before any of them records a miss, and get past the wait together.
const queues = new Map<string, Promise<unknown>>();
function oneAtATime<T>(userId: string, job: () => Promise<T>): Promise<T> {
  const turn = (queues.get(userId) ?? Promise.resolve()).then(job, job);
  queues.set(userId, turn.catch(() => undefined));
  return turn;
}

// Checks a PIN, counting misses. After five in a row, further tries wait a little longer each time.
export function checkPin(userId: string, pin: string): Promise<PinResult> {
  return oneAtATime(userId, () => checkPinNow(userId, pin));
}

// The read, the check and the miss count are one write, so two tries can't both read the same count.
// Must not be called from inside another tx(): the queue above waits on the write lock.
async function checkPinNow(userId: string, pin: string): Promise<PinResult> {
  return tx(async () => {
    const row = await userRow(userId);
    if (!row) return failure("session.signInAgain");
    if (!row.lock_pin) return failure("pin.notSet");
    const now = Date.now();
    if (row.lock_retry_at && row.lock_retry_at > now) {
      return { ...failure("pin.wait", { count: seconds(row.lock_retry_at - now) }), retryAt: row.lock_retry_at };
    }
    if (PIN.test(pin) && (await verifyPassword(pin, row.lock_pin))) {
      await run("UPDATE users SET lock_fails = 0, lock_retry_at = NULL WHERE id = ?", [userId]);
      return { ok: true };
    }
    const fails = (row.lock_fails ?? 0) + 1;
    const wait = fails >= FREE_TRIES ? Math.min(LONGEST_WAIT, FIRST_WAIT * 2 ** (fails - FREE_TRIES)) : 0;
    const retryAt = wait ? now + wait : null;
    await run("UPDATE users SET lock_fails = ?, lock_retry_at = ? WHERE id = ?", [fails, retryAt, userId]);
    if (retryAt) return { ...failure("pin.wrongWait", { count: seconds(wait) }), retryAt };
    return failure("pin.wrong", { count: FREE_TRIES - fails });
  });
}

async function storePin(userId: string, pin: string): Promise<Result> {
  if (!PIN.test(pin)) return failure("pin.digitsPin");
  await run("UPDATE users SET lock_pin = ?, lock_fails = 0, lock_retry_at = NULL WHERE id = ?", [await hashPassword(pin), userId]);
  return { ok: true };
}

async function ownChat(userId: string, chatId: string) {
  return (await readDoc(userId))?.chats.find((c) => c.id === chatId) ?? null;
}

// Locks one chat. The first lock also sets the PIN; after that, locking needs no PIN (it only hides more).
export async function lockChat(userId: string, chatId: string, newPin?: string): Promise<Result> {
  // The check for a PIN and setting it are one write, so two first locks can't set different PINs.
  return tx(async () => {
    const chat = await ownChat(userId, chatId);
    if (!chat) return failure("chats.notInList");
    if (!(await userRow(userId))?.lock_pin) {
      const set = await storePin(userId, newPin ?? "");
      if (!set.ok) return set;
    }
    // A locked chat lives in Locked chats, so it leaves Archived and the shortcuts row.
    await send(userId, [{ type: "chat", chatId, patch: { locked: true, archived: false } }, { type: "shortcut", chatId, value: false }]);
    return { ok: true };
  });
}

export async function unlockChat(userId: string, chatId: string, pin: string): Promise<PinResult> {
  if (!(await ownChat(userId, chatId))) return failure("chats.notInList");
  const check = await checkPin(userId, pin);
  if (!check.ok) return check;
  await send(userId, [{ type: "chat", chatId, patch: { locked: false } }]);
  return { ok: true };
}

export async function changePin(userId: string, current: string, next: string): Promise<PinResult> {
  if (!PIN.test(next)) return failure("pin.digitsNew");
  const check = await checkPin(userId, current);
  if (!check.ok) return check;
  return storePin(userId, next);
}

// Turns chat lock off: every locked chat goes back to Chats and the PIN is forgotten.
export async function removeChatLock(userId: string, pin: string): Promise<PinResult> {
  const check = await checkPin(userId, pin);
  if (!check.ok) return check;
  // Reading the locked chats and clearing the PIN is one write.
  await tx(async () => {
    const locked = (await readDoc(userId))?.chats.filter((c) => c.locked) ?? [];
    await send(userId, locked.map((c) => ({ type: "chat" as const, chatId: c.id, patch: { locked: false } })));
    await run("UPDATE users SET lock_pin = NULL, lock_fails = 0, lock_retry_at = NULL WHERE id = ?", [userId]);
  });
  return { ok: true };
}
