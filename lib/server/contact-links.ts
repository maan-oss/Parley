import { randomBytes, randomInt } from "node:crypto";
import { failure, type Failure } from "../i18n/errors";
import { one, run, tx } from "./pg";
import { userFor, userRow } from "./accounts";
import { mayGuestMessage, mayMessageByLink, messageGate } from "./contacts";
import { endScreen, ensureDirectChat, isBlocked } from "./engine";
import { createChatGuest } from "./guests";
import type { User } from "../types";

// Contact links: each account's own link, /add/<token>, which its QR code holds (Settings → QR code). Opening it shows
// the person's card, and Message opens a one-to-one chat with them. The token is random and kept as it is (as a group's
// invite link is), so the owner sees the same code each time; Reset replaces it, and the old code and link stop working
// at once.
//
// The owner shared the code, so a working one lets its holder open a chat with them even when their "Who can message
// you" is My contacts. Never when it is Nobody, and never when either has blocked the other (README, QR code).

const TOKEN = /^[A-Za-z0-9_-]{8,64}$/;

// The link people pass on is a short one: eight letters and numbers (about 47 bits), looked up beside the long token, which the
// QR code and links already sent keep. It is not a secret: it opens the card of someone who shared it, and Reset replaces it.
const SHORT = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
export async function shortLinkFor(userId: string): Promise<string> {
  const token = await contactLinkFor(userId, false);
  const row = await one<{ short: string | null }>("SELECT short FROM contact_links WHERE user_id = ?", [userId]);
  if (row?.short) return row.short;
  for (let tries = 0; tries < 5; tries++) {
    const short = Array.from({ length: 8 }, () => SHORT[randomInt(SHORT.length)]).join("");
    const { changes } = await run("UPDATE contact_links SET short = ? WHERE user_id = ? AND short IS NULL AND NOT EXISTS (SELECT 1 FROM contact_links x WHERE x.short = ?)", [short, userId, short]);
    if (changes > 0) return short;
    const now = await one<{ short: string | null }>("SELECT short FROM contact_links WHERE user_id = ?", [userId]);
    if (now?.short) return now.short;
  }
  return token;
}

// This person's link token, made the first time it is asked for. `reset` makes a new one in place of the old.
export async function contactLinkFor(userId: string, reset: boolean): Promise<string> {
  return tx(async () => {
    const row = await one<{ token: string }>("SELECT token FROM contact_links WHERE user_id = ?", [userId]);
    if (row && !reset) return row.token;
    // A reset also ends any screen code still running, so nothing made before it opens the card.
    if (reset) await run("DELETE FROM contact_codes WHERE user_id = ?", [userId]);
    const token = randomBytes(18).toString("base64url");
    await run(
      "INSERT INTO contact_links (user_id, token, created_at) VALUES (?, ?, ?) ON CONFLICT (user_id) DO UPDATE SET token = excluded.token, created_at = excluded.created_at, short = NULL",
      [userId, token, Date.now()],
    );
    return token;
  });
}

// The code on the QR screen: a token of its own that opens the same card for two minutes. Asked again while one still has
// a while to run (the screen opened again, another device), it is the same one; with less than that left the screen is
// about to swap it, so a new one is made. A person's spent ones are cleared as the next is made.
export const CODE_LIFE_MS = 2 * 60_000;
const CODE_REUSE_MS = 20_000;
export async function contactCodeFor(userId: string, fresh = false): Promise<{ token: string; expiresAt: number }> {
  const now = Date.now();
  // Opening the screen asks for a fresh one; the earlier ones stop working as it is made.
  if (fresh) await run("DELETE FROM contact_codes WHERE user_id = ?", [userId]);
  const live = await one<{ token: string; expires_at: number | string }>("SELECT token, expires_at FROM contact_codes WHERE user_id = ? AND expires_at > ? ORDER BY expires_at DESC LIMIT 1", [userId, now + CODE_REUSE_MS]);
  if (live) return { token: live.token, expiresAt: Number(live.expires_at) };
  const token = randomBytes(18).toString("base64url");
  const expiresAt = now + CODE_LIFE_MS;
  await run("DELETE FROM contact_codes WHERE user_id = ? AND expires_at < ?", [userId, now]);
  await run("INSERT INTO contact_codes (token, user_id, expires_at) VALUES (?, ?, ?)", [token, userId, expiresAt]);
  return { token, expiresAt };
}

// Whose link (or unexpired screen code) this is, while it works.
export async function contactLinkOwner(token: string): Promise<string | undefined> {
  if (typeof token !== "string" || !TOKEN.test(token)) return undefined;
  const link = await one<{ user_id: string }>("SELECT user_id FROM contact_links WHERE token = ? OR short = ?", [token, token]);
  if (link) return link.user_id;
  return (await one<{ user_id: string }>("SELECT user_id FROM contact_codes WHERE token = ? AND expires_at > ?", [token, Date.now()]))?.user_id;
}

// What the card says can happen: "open" offers Message. The rest say why not.
type ContactLinkState = "open" | "self" | "youBlocked" | "unreachable" | "refused";

export interface ContactLinkCard {
  user: User;
  state: ContactLinkState;
}

async function stateFor(viewer: string, owner: string): Promise<ContactLinkState> {
  if (viewer === owner) return "self";
  if (await isBlocked(viewer, owner)) return "youBlocked";
  if (await isBlocked(owner, viewer)) return "unreachable";
  // A supervised teen whose parent says yes to new people first: Message is offered, and the chat waits for the parent.
  if ((await messageGate(owner, viewer)) === "hold") return "open";
  if (!(await mayMessageByLink(owner, viewer))) return "refused";
  return "open";
}

// The card behind a link, as this person may see it: the photo and the about line follow the owner's privacy choices
// (userFor). Null when the link is wrong or has been reset.
export async function contactLinkCard(viewer: string, token: string): Promise<ContactLinkCard | null> {
  const owner = await contactLinkOwner(token);
  const user = owner ? await userFor(viewer, owner) : null;
  if (!owner || !user) return null;
  return { user, state: await stateFor(viewer, owner) };
}

// For someone not signed in: the name and its colour, nothing the owner's privacy choices cover.
export async function contactLinkPreview(token: string): Promise<{ name: string; hue: number } | null> {
  const owner = await contactLinkOwner(token);
  const row = owner ? await userRow(owner) : undefined;
  return row ? { name: row.name, hue: row.hue } : null;
}

// Message on the card: the one-to-one chat with the link's owner, made if it isn't there yet. The link is checked and the
// chat made in one write, so a reset at the same moment can't let an old link through.
// Someone without an account writing from a contact link (a guest, lib/server/guests.ts): the same checks as anyone's, but the
// chat reaches the owner as a message request, which they accept before the guest is anyone they talk with.
export async function openGuestChat(token: string, name: string): Promise<{ ok: true; guestId: string; chatId: string } | Failure> {
  const owner = await contactLinkOwner(token);
  const row = owner ? await userRow(owner) : undefined;
  if (!owner || !row) return failure("qr.invalid");
  if (!(await mayGuestMessage(owner))) return failure("contacts.messagesRefused", { name: row.name });
  const { id, chatId } = await createChatGuest(name, owner, (guestId) => ensureDirectChat(guestId, owner));
  return { ok: true, guestId: id, chatId };
}

export async function openByContactLink(actor: string, token: string): Promise<{ ok: true; chatId: string } | Failure> {
  return tx(async (): Promise<{ ok: true; chatId: string } | Failure> => {
    const owner = await contactLinkOwner(token);
    const row = owner ? await userRow(owner) : undefined;
    if (!owner || !row) return failure("qr.invalid");
    if (owner === actor) return failure("qr.ownCode");
    if (await isBlocked(actor, owner)) return failure("contacts.youBlocked");
    if (await isBlocked(owner, actor)) return failure("contacts.unreachable");
    // A supervised teen's code doesn't get round their family rules (lib/family.ts): a code can travel further than the teen
    // meant it to. Under "approve" the chat is made and waits for the parent, as any new chat with the teen does.
    if ((await messageGate(owner, actor)) === "hold") return { ok: true, chatId: await ensureDirectChat(actor, owner) };
    if (!(await mayMessageByLink(owner, actor))) return failure("contacts.messagesRefused", { name: row.name });
    // The owner shared the code, which is their own invitation: the chat is an ordinary one for them, not a message
    // request (lib/server/screening.ts), and one that was waiting as a request stops waiting.
    const chatId = await ensureDirectChat(actor, owner, true);
    await endScreen(owner, chatId);
    return { ok: true, chatId };
  });
}
