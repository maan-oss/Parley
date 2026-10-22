import { randomInt, randomUUID } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { forgetDoc, writeDoc } from "./docs";
import { dropSessions } from "./bus";
import { randomToken, sha256 } from "./security";
import { addGuest, type CallLinkRow } from "./call-links";
import { emptyState, defaultSettings } from "../defaults";
import type { User } from "../types";

// Guests: people without a Parley account who join a call through a call link, as WhatsApp's guest calls let anyone do.
// A guest types a name and gets a short-lived account of their own, so the rest of Parley (sessions, the live connection,
// end-to-end keys for the call) works for them unchanged. A guest account:
//   - has an id starting "gu_", which is how the server and the browser tell it apart;
//   - can't sign in (no password) and can't be found in the directory or by phone;
//   - can only do what a call needs (app/actions.ts refuses it everything else, and the app shows it nothing else);
//   - always waits for the link's maker to let it in (lib/server/calls.ts);
//   - is deleted when the guest leaves, and swept away within a day otherwise.

export const GUEST_PREFIX = "gu_";
// How long a guest account lasts at most, whether or not the guest leaves properly.
export const GUEST_HOURS = 24;
const NAME_MAX = 40;

export function isGuestId(id: string | null | undefined): boolean {
  return typeof id === "string" && id.startsWith(GUEST_PREFIX);
}

// A guest's name as typed: trimmed, one line, not empty.
export function guestName(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const name = input.replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
  return name.length > 0 ? name : null;
}

// Makes the guest's account and lets it hold the link (a guest of the link, as anyone who opens it is).
export async function createGuest(name: string, link: CallLinkRow): Promise<string> {
  const id = `${GUEST_PREFIX}${randomUUID()}`;
  // A handle no one can type: guests are never looked up by handle.
  const handle = `${GUEST_PREFIX}${randomToken().slice(0, 20).toLowerCase()}`;
  const hue = randomInt(0, 360);
  await tx(async () => {
    // "!" is not a hash any password matches, and the recovery hash is of a secret nobody has: the account can't be signed into.
    await run(
      `INSERT INTO users (id, handle, phone, name, about, hue, password_hash, recovery_hash, totp_enabled, created_at)
         VALUES (?, ?, NULL, ?, '', ?, '!', ?, 0, ?)`,
      [id, handle, name, hue, sha256(randomToken()), Date.now()],
    );
    const me: User = { id, name, handle, phone: "", hue, about: "", photo: "", banner: "", online: true, lastSeen: null, isMe: true, guest: true };
    await writeDoc(id, emptyState(me, defaultSettings()));
    await addGuest(link, id);
  });
  return id;
}

// The call link a guest came in through (a guest holds exactly one).
export async function guestLinkOf(guestId: string): Promise<string | null> {
  if (!isGuestId(guestId)) return null;
  const row = await one<{ link_id: string }>("SELECT link_id FROM call_link_guests WHERE user_id = ? ORDER BY joined_at DESC LIMIT 1", [guestId]);
  return row?.link_id ?? null;
}

// Removes a guest's account: its sessions end, its keys go, and nothing of it is kept.
export async function deleteGuest(guestId: string): Promise<void> {
  if (!isGuestId(guestId)) return;
  const sessions = await tx(async () => {
    const ids = (await all<{ id: string }>("SELECT id FROM sessions WHERE user_id = ?", [guestId])).map((r) => r.id);
    await run("DELETE FROM users WHERE id = ?", [guestId]);
    return ids;
  });
  forgetDoc(guestId);
  await dropSessions(sessions);
}

// Guest accounts older than GUEST_HOURS, swept by the scheduler. `inCall` keeps one that is still in a call.
export async function sweepGuests(inCall: (id: string) => boolean): Promise<number> {
  const old = await all<{ id: string }>("SELECT id FROM users WHERE id LIKE 'gu\\_%' ESCAPE '\\' AND created_at < ?", [Date.now() - GUEST_HOURS * 3_600_000]);
  let swept = 0;
  for (const { id } of old) {
    if (inCall(id)) continue;
    await deleteGuest(id);
    swept += 1;
  }
  return swept;
}
