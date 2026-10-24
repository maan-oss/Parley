"use client";

import { pushPublicKey, removePushSubscription, savePushSubscription } from "@/app/actions";

// Alerts that arrive when Parley is closed. Each browser turns them on for itself.
// The service worker is public/sw-core.js (served as /sw.js); the server sends alerts to every subscribed device.

export type PushState = "unsupported" | "denied" | "off" | "on";

// Why alerts couldn't be turned on: a key under errors.push in the catalogue (t(`errors.push.${problem}`)).
export type PushProblem = "unsupported" | "blocked" | "notAllowed" | "signIn" | "failed";

// Whether this browser can get alerts while Parley is closed (a service worker with Web Push).
export function pushSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function keyBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64url.length % 4)) % 4);
  const base64 = (base64url + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export async function pushState(): Promise<PushState> {
  if (!pushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  return sub && Notification.permission === "granted" ? "on" : "off";
}

// Whether a subscription was made with this application server key already, so it can be kept as it is.
function sameKey(sub: PushSubscription, key: Uint8Array): boolean {
  const have = sub.options?.applicationServerKey;
  if (!have) return false;
  const bytes = new Uint8Array(have);
  return bytes.length === key.length && bytes.every((b, i) => b === key[i]);
}

// Returns null on success, or the reason it couldn't be turned on.
// The key is asked for while the permission prompt is up, and a subscription this build already made is kept rather than
// replaced, so turning alerts on takes one server round trip to save it, not one for each step in turn.
export async function enablePush(): Promise<PushProblem | null> {
  if (!pushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  const keyed = pushPublicKey().catch(() => null);
  if (Notification.permission === "default") {
    const answer = await Notification.requestPermission();
    if (answer !== "granted") return "notAllowed";
  }
  try {
    const reg = (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }));
    const key = await keyed;
    if (!key) return "signIn";
    const bytes = keyBytes(key);
    await navigator.serviceWorker.ready;
    // Replace only a subscription made with another key, so the server always has the key this build uses.
    const old = await reg.pushManager.getSubscription();
    const keep = old && sameKey(old, bytes) ? old : null;
    if (old && !keep) await Promise.all([removePushSubscription(old.endpoint), old.unsubscribe()]);
    const save = (s: PushSubscription) => {
      const json = s.toJSON();
      return savePushSubscription({ endpoint: s.endpoint, p256dh: json.keys?.p256dh ?? "", auth: json.keys?.auth ?? "" });
    };
    let sub = keep ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes }));
    let saved = await save(sub);
    // A subscription kept from before may belong to another account on the server; then this device gets a fresh one.
    if (!saved.ok && keep) {
      await keep.unsubscribe();
      sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes });
      saved = await save(sub);
    }
    if (!saved.ok) {
      await sub.unsubscribe();
      return saved.code === "session.signInAgain" ? "signIn" : "failed";
    }
    return null;
  } catch {
    return "failed";
  }
}

// Stops alerts on this browser and forgets its subscription on the server.
export async function disablePush(): Promise<void> {
  if (!pushSupported()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await Promise.all([removePushSubscription(sub.endpoint), sub.unsubscribe()]);
}

// The kinds of alert, and which of them this device wants. Set on the Alerts step of the first-run setup, kept on this device
// (localStorage, so it survives a reload), and sent to the account's settings when the person turns alerts on. A kind that is off
// is neither asked for nor sent: with none on, the browser isn't asked at all.
export type AlertKind = "messages" | "calls" | "reminders";
export type AlertChoice = Record<AlertKind, boolean>;

const CHOICE_KEY = "parley.alerts";

// Who is listening for changes to this device's choice (see subscribeAlertChoice).
const listeners = new Set<() => void>();

// What this device kept, as stored, or null when it kept nothing (or storage is blocked).
export function readAlertChoiceRaw(): string | null {
  try {
    return window.localStorage.getItem(CHOICE_KEY);
  } catch {
    return null;
  }
}

// Calls `onChange` when this device's choice changes, here or in another tab on this device.
export function subscribeAlertChoice(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === CHOICE_KEY) onChange();
  };
  listeners.add(onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

// The choice a stored value says, or the account's (`fallback`) for any kind it doesn't name.
export function parseAlertChoice(raw: string | null, fallback: AlertChoice): AlertChoice {
  if (!raw) return fallback;
  try {
    const kept = JSON.parse(raw) as Partial<Record<AlertKind, unknown>>;
    const pick = (k: AlertKind) => (typeof kept[k] === "boolean" ? (kept[k] as boolean) : fallback[k]);
    return { messages: pick("messages"), calls: pick("calls"), reminders: pick("reminders") };
  } catch {
    return fallback;
  }
}

// Keeps this device's choice. Blocked storage means it's simply not remembered for the next visit.
export function writeAlertChoice(choice: AlertChoice): void {
  try {
    window.localStorage.setItem(CHOICE_KEY, JSON.stringify(choice));
  } catch {
    // Nothing kept: the choice still applies for this visit.
  }
  listeners.forEach((notify) => notify());
}
