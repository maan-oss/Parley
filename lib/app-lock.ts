// App lock: what opens Parley on this device. Either the face (lib/face: the camera, checked on this device), with the
// device's own lock as the way in when the face can't be seen (lib/face/device-lock.ts) or a PIN where the device has none; or
// a PIN alone. It is separate from the chat-lock PIN (which lives on the server and guards locked chats). The PIN is kept on
// this device only, as a salted PBKDF2 hash in localStorage; the face as sealed numbers (lib/face/template.ts). It locks the
// screen; it doesn't encrypt anything. Wrong tries wait, as the chat lock's do. Each account on this browser has its own lock
// (lib/account-space.ts): switching to a locked account asks for it.
import { failure, type Failure } from "./i18n/errors";
import { spaced } from "./account-space";
import { easyPin } from "./password-rule";
import type { PasskeyLock } from "./face/device-lock";

const APP_LOCK_KEY = "parley.appLock";
// How long Parley can be away before it asks for the PIN: right away, a minute, or five minutes.
export const LOCK_AFTER = [0, 60_000, 300_000] as const;
export type LockAfter = (typeof LOCK_AFTER)[number];

// A new PIN has six digits. One from before that was asked for may have four or five, and goes on opening the lock.
const PIN = /^\d{4,6}$/;
const NEW_PIN = /^\d{6}$/;
const ITERATIONS = 210_000;
const FREE_TRIES = 5;
const FIRST_WAIT = 30_000;
const LONGEST_WAIT = 5 * 60_000;

export interface AppLock {
  // The PIN's salt and hash: "" for a face lock whose way in is the device's own lock.
  salt: string;
  hash: string;
  // How many digits the PIN has, once it is known: set with the PIN, or learnt the first time an older one opens the lock.
  digits?: number;
  // What opens it: the face, or the PIN. Locks from before the face are the PIN's.
  method: "pin" | "face";
  // A face lock's way in when the face can't be seen: the device's own lock, or the PIN.
  backup: "device" | "pin";
  // The passkey that stands for the device's lock in a browser (none in the apps, which ask the phone directly).
  passkey?: PasskeyLock;
  // Faces not recognized in a row. After FACE_TRIES the face is not tried again until the way in is used.
  faceFails: number;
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
    const method = v.method === "face" ? "face" : "pin";
    const backup = v.backup === "device" ? "device" : "pin";
    const salt = typeof v.salt === "string" ? v.salt : "";
    const hash = typeof v.hash === "string" ? v.hash : "";
    const hasPin = salt !== "" && hash !== "";
    if ((method === "pin" || backup === "pin") && !hasPin) return null;
    const passkey = v.passkey && typeof v.passkey.id === "string" && typeof v.passkey.key === "string" && (v.passkey.alg === -7 || v.passkey.alg === -257) ? v.passkey : undefined;
    const after = (LOCK_AFTER as readonly number[]).includes(v.lockAfter as number) ? (v.lockAfter as LockAfter) : 60_000;
    return {
      salt,
      hash,
      digits: v.digits === 4 || v.digits === 5 || v.digits === 6 ? v.digits : undefined,
      method,
      backup,
      passkey,
      faceFails: Number(v.faceFails) || 0,
      lockAfter: after,
      fails: Number(v.fails) || 0,
      retryAt: typeof v.retryAt === "number" ? v.retryAt : null,
      biometric: v.biometric === true,
    };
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
  if (!lock.hash) return failure("pin.wrong", { count: 0 });
  const now = Date.now();
  if (lock.retryAt && lock.retryAt > now) return { ...failure("pin.wait", { count: secs(lock.retryAt - now) }), retryAt: lock.retryAt };
  if (!PIN.test(pin)) return failure("pin.digitsPin");
  if ((await derive(pin, fromBase64(lock.salt))) === lock.hash) {
    writeAppLock({ ...lock, digits: pin.length, fails: 0, retryAt: null, faceFails: 0 });
    return { ok: true };
  }
  const fails = lock.fails + 1;
  const wait = fails > FREE_TRIES ? Math.min(LONGEST_WAIT, FIRST_WAIT * 2 ** (fails - FREE_TRIES - 1)) : 0;
  const retryAt = wait ? now + wait : null;
  writeAppLock({ ...lock, fails, retryAt });
  if (retryAt) return { ...failure("pin.wrongWait", { count: secs(wait) }), retryAt };
  return failure("pin.wrong", { count: FREE_TRIES - fails });
}

// Turns the lock on with a new PIN (six digits), or replaces the PIN when it is already on.
export async function setAppPin(pin: string, lockAfter: LockAfter): Promise<AppLockResult> {
  if (!NEW_PIN.test(pin)) return failure("pin.digitsPin");
  if (easyPin(pin)) return failure("auth.passwordGuess");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(pin, salt);
  // A new PIN keeps the choice of fingerprint that was already made. It makes the lock the PIN's.
  if (!writeAppLock({ salt: toBase64(salt), hash, digits: pin.length, method: "pin", backup: "pin", faceFails: 0, lockAfter, fails: 0, retryAt: null, biometric: readAppLock()?.biometric ?? false })) return failure("appLock.storage");
  return { ok: true };
}

// Turns the lock on (or over) to the face. Its way in is the device's own lock (with the passkey that stands for it in a
// browser) or a PIN, made here from `pin`.
export async function setFaceLock(way: { kind: "device"; passkey?: PasskeyLock } | { kind: "pin"; pin: string }): Promise<AppLockResult> {
  const before = readAppLock();
  const lockAfter = before?.lockAfter ?? 60_000;
  let salt = "";
  let hash = "";
  if (way.kind === "pin") {
    if (!NEW_PIN.test(way.pin)) return failure("pin.digitsPin");
    if (easyPin(way.pin)) return failure("auth.passwordGuess");
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    salt = toBase64(bytes);
    hash = await derive(way.pin, bytes);
  }
  const lock: AppLock = { salt, hash, digits: way.kind === "pin" ? way.pin.length : undefined, method: "face", backup: way.kind, passkey: way.kind === "device" ? way.passkey : undefined, faceFails: 0, lockAfter, fails: 0, retryAt: null, biometric: false };
  if (!writeAppLock(lock)) return failure("appLock.storage");
  return { ok: true };
}

// The most faces not recognized in a row before only the way in opens Parley, as on an iPhone.
export const FACE_TRIES = 5;

export function noteFace(recognized: boolean): number {
  const lock = readAppLock();
  if (!lock) return 0;
  const faceFails = recognized ? 0 : lock.faceFails + 1;
  writeAppLock({ ...lock, faceFails, ...(recognized ? { fails: 0, retryAt: null } : {}) });
  return faceFails;
}

// The way in was used (the device's lock said yes): the face may be tried again next time.
export function clearFaceFails(): void {
  const lock = readAppLock();
  if (lock) writeAppLock({ ...lock, faceFails: 0, fails: 0, retryAt: null });
}

// A face lock with a PIN becomes the PIN's alone (the face is forgotten by the caller, lib/face/template.ts). False when the
// lock has no PIN to fall back to: a new one is set instead (setAppPin).
export function dropFace(): boolean {
  const lock = readAppLock();
  if (!lock || !lock.hash) return false;
  return writeAppLock({ ...lock, method: "pin", backup: "pin", passkey: undefined, faceFails: 0 });
}

// Turns the lock off once the person has been checked another way (their face or the device's lock).
export function turnOffAppLockChecked(): void {
  writeAppLock(null);
}

// Changes the PIN after the current one is checked. A face lock's PIN stays the face's way in.
export async function changeAppPin(current: string, next: string): Promise<AppLockResult> {
  const checked = await checkAppPin(current);
  if (!checked.ok) return checked;
  const lock = readAppLock();
  if (lock?.method === "face") return setFaceLock({ kind: "pin", pin: next });
  return setAppPin(next, lock?.lockAfter ?? 60_000);
}

// Turns the lock off after the PIN is checked.
export async function turnOffAppLock(pin: string): Promise<AppLockResult> {
  const checked = await checkAppPin(pin);
  if (!checked.ok) return checked;
  writeAppLock(null);
  return { ok: true };
}

// Face ID, Touch ID or a fingerprint as a way in beside the PIN. In a browser it is a passkey made for this alone
// (lib/face/device-lock.ts), kept with the lock; in the apps the phone is asked directly.
export function setBiometricUnlock(on: boolean, passkey?: PasskeyLock): void {
  const lock = readAppLock();
  if (lock) writeAppLock({ ...lock, biometric: on, ...(passkey ? { passkey } : {}) });
}

export function setLockAfter(lockAfter: LockAfter): void {
  const lock = readAppLock();
  if (lock) writeAppLock({ ...lock, lockAfter });
}

// On a computer, going to another window (alt-tab, another browser tab) hides the page, but the person is still at their
// desk: the lock there waits at least a quarter of an hour, counted from when Parley was last open and unlocked, so switching
// windows never asks for the PIN again. Phones keep the time the person chose.
const COMPUTER_AWAY = 15 * 60_000;
const SEEN_KEY = "parley.appLock.seen";
// A computer: a mouse that hovers, or a desktop browser with no touch at all (some report no pointer). An iPad asks for the
// desktop site but has touch, so it stays a tablet; the phone apps are never one.
export function onComputer(): boolean {
  try {
    if ((window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.() === true) return false;
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return true;
    return !/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) && (navigator.maxTouchPoints ?? 0) === 0;
  } catch {
    return false;
  }
}
export function awayLimit(lock: AppLock): number {
  return onComputer() ? Math.max(lock.lockAfter, COMPUTER_AWAY) : lock.lockAfter;
}
// When this account's Parley was last open and unlocked on this browser, so a page opened again soon after (a new tab, the
// browser opened again, a reload) on a computer isn't locked.
export function noteSeen(): void {
  try {
    window.localStorage.setItem(spaced(SEEN_KEY), String(Date.now()));
  } catch {}
}
export function seenWithin(lock: AppLock): boolean {
  if (!onComputer()) return false;
  try {
    const at = Number(window.localStorage.getItem(spaced(SEEN_KEY)) || 0);
    return at > 0 && Date.now() - at < awayLimit(lock);
  } catch {
    return false;
  }
}

// Signing in with the account's password is a stronger check than the app lock, so the page it opens isn't locked again
// (auth-screen.tsx notes it; app-lock-gate.tsx reads it once, at the start). It lasts the next minute only.
const SIGNED_IN_KEY = "parley.signedInAt";
export function noteSignedIn(): void {
  try {
    sessionStorage.setItem(SIGNED_IN_KEY, String(Date.now()));
  } catch {}
}
export function justSignedIn(): boolean {
  try {
    const at = Number(sessionStorage.getItem(SIGNED_IN_KEY) || 0);
    sessionStorage.removeItem(SIGNED_IN_KEY);
    return Date.now() - at < 60_000;
  } catch {
    return false;
  }
}
