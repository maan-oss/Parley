"use client";

import { hasPushSubscription, pushPublicKey, removePushSubscription, savePushSubscription } from "@/app/actions";
import { knownAccounts, spaced } from "@/lib/account-space";

// Alerts that arrive when Parley is closed. Each browser turns them on for itself.
// The service worker is public/sw-core.js (served as /sw.js); the server sends alerts to every subscribed device.
//
// A browser has one push subscription, whichever accounts are signed in on it. With more than one account here
// (components/parley/accounts.tsx) the server keeps the subscription once for each account that wants alerts, so every account's
// alerts keep coming while another is open. Turning alerts off for one account then forgets only that account's copy, and the
// browser's subscription stays for the others.

// Whether other accounts share this browser, as far as it knows.
function sharedBrowser(): boolean {
  return knownAccounts().length > 1;
}

// Set when this account turned this browser's alerts off while other accounts here kept theirs, so it isn't signed up for them
// again by itself (joinBrowserAlerts). Each account's own (lib/account-space.ts).
const OFF_KEY = "parley.pushOff";
function markOff(off: boolean) {
  try {
    if (off) localStorage.setItem(spaced(OFF_KEY), "1");
    else localStorage.removeItem(spaced(OFF_KEY));
  } catch {
    // Not kept: at worst the account's alerts come back on with the browser's.
  }
}
function turnedOff(): boolean {
  try {
    return localStorage.getItem(spaced(OFF_KEY)) === "1";
  } catch {
    return false;
  }
}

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
  if (!sub || Notification.permission !== "granted") return "off";
  // The browser's subscription may be another account's: this account's alerts are on only when the server has it for this one.
  if (sharedBrowser()) return (await hasPushSubscription(sub.endpoint).catch(() => true)) ? "on" : "off";
  return "on";
}

// With more than one account here, the account that opens saves the browser's subscription for itself too, when it wants
// alerts and the browser already has them on (another account turned them on), so its alerts come without asking again.
export async function joinBrowserAlerts(): Promise<void> {
  if (!pushSupported() || Notification.permission !== "granted" || !sharedBrowser() || turnedOff()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub || (await hasPushSubscription(sub.endpoint).catch(() => true))) return;
  const json = sub.toJSON();
  await savePushSubscription({ endpoint: sub.endpoint, p256dh: json.keys?.p256dh ?? "", auth: json.keys?.auth ?? "" }).catch(() => undefined);
}

// Keeps this browser's alerts coming for this account. A push service can replace or drop a subscription after a while (and
// the server forgets one it is told has gone, or whose session ended), so each time Parley opens with alerts allowed here it
// saves the subscription again, or makes a new one when the browser has none. Not when the person turned them off here, and
// at most twice a day.
const RENEWED_KEY = "parley.pushRenewed";
const RENEW_EVERY_MS = 12 * 60 * 60 * 1000;
export async function renewBrowserAlerts(): Promise<void> {
  if (!pushSupported() || Notification.permission !== "granted" || turnedOff()) return;
  try {
    if (Date.now() - Number(localStorage.getItem(spaced(RENEWED_KEY)) ?? 0) < RENEW_EVERY_MS) return;
  } catch {
    // Not kept: renewed each time Parley opens, which costs one small request.
  }
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) return;
    let sub = await reg.pushManager.getSubscription();
    const key = await pushPublicKey().catch(() => null);
    if (!key) return;
    const bytes = keyBytes(key);
    // One made with another server key (an older one) is refused by the push service for every alert: replaced.
    // (A browser that doesn't say which key it was made with keeps its own.)
    if (sub?.options?.applicationServerKey && !sameKey(sub, bytes)) {
      await Promise.all([removePushSubscription(sub.endpoint).catch(() => undefined), sub.unsubscribe()]);
      sub = null;
    }
    sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes });
    const json = sub.toJSON();
    const saved = await savePushSubscription({ endpoint: sub.endpoint, p256dh: json.keys?.p256dh ?? "", auth: json.keys?.auth ?? "" }).catch(() => null);
    if (saved?.ok) localStorage.setItem(spaced(RENEWED_KEY), String(Date.now()));
  } catch {
    // Tried again the next time Parley opens.
  }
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
    markOff(false);
    return null;
  } catch {
    return "failed";
  }
}

// Stops alerts on this browser and forgets its subscription on the server. With other accounts here, only this account's copy
// goes (`everyone` ends the browser's own subscription too: signing out of every account).
export async function disablePush(everyone = false): Promise<void> {
  if (!pushSupported()) return;
  // Kept off: renewBrowserAlerts doesn't turn them back on by itself.
  if (!everyone) markOff(true);
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  if (sharedBrowser() && !everyone) {
    await removePushSubscription(sub.endpoint);
    return;
  }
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
    return window.localStorage.getItem(spaced(CHOICE_KEY));
  } catch {
    return null;
  }
}

// Calls `onChange` when this device's choice changes, here or in another tab on this device.
export function subscribeAlertChoice(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === spaced(CHOICE_KEY)) onChange();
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
    window.localStorage.setItem(spaced(CHOICE_KEY), JSON.stringify(choice));
  } catch {
    // Nothing kept: the choice still applies for this visit.
  }
  listeners.forEach((notify) => notify());
}
