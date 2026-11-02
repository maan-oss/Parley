// App lock: a PIN that opens Parley on this device. It is separate from the chat-lock PIN (which lives on the server and
// guards locked chats) and from the phone's own lock, which Parley doesn't read. The PIN is kept on this device only, as a
// salted PBKDF2 hash in localStorage. It locks the screen; it doesn't encrypt anything. Wrong tries wait, as the chat lock's do.
// Each account on this browser has its own lock (lib/account-space.ts): switching to a locked account asks for its PIN.
import { failure, type Failure } from "./i18n/errors";
import { spaced } from "./account-space";

export const APP_LOCK_KEY = "parley.appLock";
// How long Parley can be away before it asks for the PIN: right away, a minute, or five minutes.
export const LOCK_AFTER = [0, 60_000, 300_000] as const;
export type LockAfter = (typeof LOCK_AFTER)[number];

const PIN = /^\d{4,6}$/;
const ITERATIONS = 210_000;
const FREE_TRIES = 5;
const FIRST_WAIT = 30_000;
const LONGEST_WAIT = 5 * 60_000;

export interface AppLock {
  salt: string;
  hash: string;
  lockAfter: LockAfter;
  fails: number;
  retryAt: number | null;
  // Unlock with the face or fingerprint too (the Capacitor apps only). The PIN always works.
  biometric: boolean;
}

export type AppLockResult = { ok: true } | (Failure & { retryAt?: number });

function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  const s = atob(text);
  const out = new Uint8Array(new ArrayBuffer(s.length));
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

async function derive(pin: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS }, key, 256);
  return toBase64(new Uint8Array(bits));
}

// The stored lock, or null when there is none. A storage that can't be read (blocked, or a private window) means no lock.
export function readAppLock(): AppLock | null {
  try {
    const raw = window.localStorage.getItem(spaced(APP_LOCK_KEY));
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<AppLock>;
    if (typeof v.salt !== "string" || typeof v.hash !== "string") return null;
    const after = (LOCK_AFTER as readonly number[]).includes(v.lockAfter as number) ? (v.lockAfter as LockAfter) : 60_000;
    return { salt: v.salt, hash: v.hash, lockAfter: after, fails: Number(v.fails) || 0, retryAt: typeof v.retryAt === "number" ? v.retryAt : null, biometric: v.biometric === true };
  } catch {
    return null;
  }
}

// Returns whether the write was kept, so turning the lock on says so when the browser won't keep it.
function writeAppLock(lock: AppLock | null): boolean {
  try {
    if (lock) window.localStorage.setItem(spaced(APP_LOCK_KEY), JSON.stringify(lock));
    else window.localStorage.removeItem(spaced(APP_LOCK_KEY));
    return true;
  } catch {
    return false;
  }
}

const secs = (ms: number) => Math.max(1, Math.ceil(ms / 1000));

// Checks the PIN against the stored lock, counting misses. Five misses are free; each one after that waits longer.
export async function checkAppPin(pin: string): Promise<AppLockResult> {
  const lock = readAppLock();
  if (!lock) return { ok: true };
  const now = Date.now();
  if (lock.retryAt && lock.retryAt > now) return { ...failure("pin.wait", { count: secs(lock.retryAt - now) }), retryAt: lock.retryAt };
  if (!PIN.test(pin)) return failure("pin.digitsPin");
  if ((await derive(pin, fromBase64(lock.salt))) === lock.hash) {
    writeAppLock({ ...lock, fails: 0, retryAt: null });
    return { ok: true };
  }
  const fails = lock.fails + 1;
  const wait = fails > FREE_TRIES ? Math.min(LONGEST_WAIT, FIRST_WAIT * 2 ** (fails - FREE_TRIES - 1)) : 0;
  const retryAt = wait ? now + wait : null;
  writeAppLock({ ...lock, fails, retryAt });
  if (retryAt) return { ...failure("pin.wrongWait", { count: secs(wait) }), retryAt };
  return failure("pin.wrong", { count: FREE_TRIES - fails });
}

// Turns the lock on with a new PIN (4 to 6 digits), or replaces the PIN when it is already on.
export async function setAppPin(pin: string, lockAfter: LockAfter): Promise<AppLockResult> {
  if (!PIN.test(pin)) return failure("pin.digitsPin");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(pin, salt);
  // A new PIN keeps the choice of face or fingerprint that was already made.
  if (!writeAppLock({ salt: toBase64(salt), hash, lockAfter, fails: 0, retryAt: null, biometric: readAppLock()?.biometric ?? false })) return failure("appLock.storage");
  return { ok: true };
}

// Changes the PIN after the current one is checked.
export async function changeAppPin(current: string, next: string): Promise<AppLockResult> {
  const checked = await checkAppPin(current);
  if (!checked.ok) return checked;
  const lock = readAppLock();
  return setAppPin(next, lock?.lockAfter ?? 60_000);
}

// Turns the lock off after the PIN is checked.
export async function turnOffAppLock(pin: string): Promise<AppLockResult> {
  const checked = await checkAppPin(pin);
  if (!checked.ok) return checked;
  writeAppLock(null);
  return { ok: true };
}

export function setBiometricUnlock(on: boolean): void {
  const lock = readAppLock();
  if (lock) writeAppLock({ ...lock, biometric: on });
}

export function setLockAfter(lockAfter: LockAfter): void {
  const lock = readAppLock();
  if (lock) writeAppLock({ ...lock, lockAfter });
}
