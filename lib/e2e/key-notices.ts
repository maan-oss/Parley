// Safety numbers over time, the browser side. Each time this browser learns a person's devices from the server it keeps a
// fingerprint of their keys. When the fingerprint changes (they signed in on a new phone or browser, or one was removed), the
// chat with them gets a line saying their safety number changed, and a check made against the old number no longer counts.
// A person this browser has marked verified (by scanning their code, or comparing the digits) is kept here as the number that
// was verified, so the chat can say whether it still stands. All of it stays on this device.
import { deleteItem, getItem, setItem } from "./store";

export const KEYS_EVENT = "parley:keys";
const MAX_NOTICES = 20;

type Keyed = { ed25519: string };

function fingerprint(devices: Keyed[]): string {
  return [...new Set(devices.map((d) => d.ed25519))].sort().join(",");
}

// Called with a person's devices as the server lists them now. The first list only sets the starting point.
export async function noteDeviceKeys(userId: string, devices: Keyed[]): Promise<void> {
  if (devices.length === 0) return;
  const owner = await getItem<string>("kv", "owner");
  if (owner === userId) return;
  const now = fingerprint(devices);
  const before = await getItem<string>("kv", `keys:${userId}`);
  if (before === now) return;
  await setItem("kv", `keys:${userId}`, now);
  if (before === undefined) return;
  const list = (await getItem<number[]>("kv", `keyNotices:${userId}`)) ?? [];
  await setItem("kv", `keyNotices:${userId}`, [...list, Date.now()].slice(-MAX_NOTICES));
  await deleteItem("kv", `verified:${userId}`);
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(KEYS_EVENT, { detail: userId }));
}

// When a person's safety number changed, as this browser saw it.
export async function keyNoticesOf(userId: string): Promise<number[]> {
  return (await getItem<number[]>("kv", `keyNotices:${userId}`)) ?? [];
}

// The safety number this browser verified with a person, if it still stands.
export async function verifiedNumber(userId: string): Promise<string | null> {
  return (await getItem<string>("kv", `verified:${userId}`)) ?? null;
}

export async function setVerified(userId: string, digits: string | null): Promise<void> {
  if (digits) await setItem("kv", `verified:${userId}`, digits);
  else await deleteItem("kv", `verified:${userId}`);
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(KEYS_EVENT, { detail: userId }));
}

// What a safety number's QR code holds: a short tag and the 60 digits. Both phones show the same code for the same two people.
const QR_PREFIX = "parley-safety:1:";
export function safetyQr(digits: string): string {
  return `${QR_PREFIX}${digits}`;
}
export function digitsFromQr(text: string): string | null {
  const t = text.trim();
  if (!t.startsWith(QR_PREFIX)) return null;
  const digits = t.slice(QR_PREFIX.length);
  return /^\d{60}$/.test(digits) ? digits : null;
}
