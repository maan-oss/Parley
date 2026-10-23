// Payment cards and your UPI details, the browser side (lib/pay.ts holds the rules).
//
// A card's details (amount, note, the UPI ID to pay) are sealed in its message like any message. What each person then says on
// it is their whole entry, sealed under a content key the card carries (meta.key, as a poll does), and the server keeps it as
// meta.payStates[person] without reading it. Each browser opens the entries and works out where the card stands.
//
// Your own UPI ID, the name shown with it and whether to show its QR code (Settings → Payments) are sealed under the
// account's vault key (lib/import/vault.ts), which only your own devices hold, a device that signs in later included once one
// of the others has sent it the key. The sealed value is kept in your settings (settings.payCipher), so a change reaches your
// other devices at once. It reaches other people only inside the cards you send them.
import type { Id } from "../types";
import { cleanText, isVpa, NAME_MAX, readEntry, type PayEntry } from "../pay";
import { accountKey, onVaultKey } from "../import/vault";
import { openWith, sealWith } from "./secret";

export function sealPayEntry(key: string, entry: PayEntry): Promise<string> {
  return sealWith(key, entry);
}

// Opens every person's entry. One that doesn't open, or doesn't read as an entry, is left out.
export async function openPayStates(key: string, states: Record<Id, string>): Promise<Record<Id, PayEntry>> {
  const out: Record<Id, PayEntry> = {};
  for (const [who, cipher] of Object.entries(states)) {
    const entry = readEntry(await openWith(key, cipher));
    if (entry) out[who] = entry;
  }
  return out;
}

// A person's taps on one card go one after another, each building on the entry the last one sent, so two quick taps (Received
// for two people of a split) both count. Once everything sent has gone, the next tap starts again from what the card shows.
const inFlight = new Map<Id, { entry: PayEntry; tail: Promise<void> }>();

export function changePayEntry(messageId: Id, current: PayEntry | undefined, change: (entry: PayEntry) => PayEntry, send: (entry: PayEntry) => Promise<void>): void {
  const before = inFlight.get(messageId);
  const base: PayEntry = before?.entry ?? current ?? { v: 1, at: Date.now() };
  const entry: PayEntry = { ...change({ ...base, got: base.got && { ...base.got }, missed: base.missed && { ...base.missed } }), v: 1, at: Date.now() };
  const run = (before ? before.tail : Promise.resolve()).then(() => send(entry));
  const tail: Promise<void> = run
    .catch((err) => console.error("[pay] an update could not be sent:", err))
    .then(() => {
      if (inFlight.get(messageId)?.tail === tail) inFlight.delete(messageId);
    });
  inFlight.set(messageId, { entry, tail });
}

// ----- Your UPI details -----

export interface PayProfile {
  v: 1;
  vpa: string;
  // The name the payer's UPI app shows next to your UPI ID.
  name: string;
  // Show my UPI QR in Settings → Payments.
  qr: boolean;
}

function readProfile(value: unknown): PayProfile | null {
  if (!value || typeof value !== "object") return null;
  const p = value as Record<string, unknown>;
  if (p.v !== 1 || !isVpa(p.vpa)) return null;
  return { v: 1, vpa: p.vpa, name: cleanText(p.name, NAME_MAX), qr: p.qr === true };
}

// What this device makes of the sealed details: none saved, saved but this device can't open them yet ("locked": it hasn't
// been sent the account's vault key), or the details.
export type ProfileState = { kind: "none" } | { kind: "locked" } | { kind: "ready"; profile: PayProfile };

const opened = new Map<string, PayProfile>();

export async function openPayProfile(cipher: string | undefined): Promise<ProfileState> {
  if (!cipher) return { kind: "none" };
  const known = opened.get(cipher);
  if (known) return { kind: "ready", profile: known };
  const key = await accountKey(false);
  if (!key) return { kind: "locked" };
  const profile = readProfile(await openWith(key, cipher));
  if (!profile) return { kind: "locked" };
  opened.set(cipher, profile);
  return { kind: "ready", profile };
}

// The details sealed for your own devices, as the settings value to save. Null when this device can't seal them: the account's
// vault was made on another device that hasn't sent this one its key yet.
export async function sealPayProfile(profile: PayProfile): Promise<string | null> {
  const key = await accountKey(true);
  if (!key) return null;
  const clean: PayProfile = { v: 1, vpa: profile.vpa, name: cleanText(profile.name, NAME_MAX), qr: profile.qr };
  const cipher = await sealWith(key, clean);
  opened.set(cipher, clean);
  return cipher;
}

// Told when this device gets the key the details are sealed under.
export const onPayKey = onVaultKey;
