import { all, one, run } from "./pg";
import { contactListOf, isContact } from "./contacts";
import { senderFlags } from "./outreach";
import type { ChatScreen } from "../types";

// Message requests and the group safety card: the chats a person hasn't said yes to yet.
//
// - A one-to-one chat someone outside your contacts starts is a message request for you. It sits under Message requests
//   at the top of Chats, makes no sound or alert (the server sends no push for it) and keeps your read receipts and typing
//   to yourself, until you accept it or reply. Opening a chat with them yourself, from New chat, or answering their call
//   accepts it too.
// - A group someone outside your contacts adds you to opens on a safety card (who added you, how many are in it, when it
//   was made, whether any of your contacts are in it) and stays quiet until you choose Stay. Exit group leaves it without
//   showing what was said.
// Until then the chat doesn't make its people your contacts (lib/server/contacts.ts), so they get only what you show
// everyone. A chat opened with your own QR code, or after you accepted a Meet people request, is your own invitation
// and starts as an ordinary chat. "Who can message you: Nobody" still refuses the chat outright (contacts.ts, mayMessage).
//
// What is kept is one column on your own membership (chat_members.screen), so it is the server's to say and a browser can't
// clear it except through accepting, replying or staying (engine.ts, endScreen). Each person's copy of the chat carries it
// as `screen` (lib/types.ts), which this file works out.

export type ScreenKind = ChatScreen["kind"];

interface ScreenRow {
  screen: string | null;
  screen_by: string | null;
  screen_at: number | null;
}

// Whether this person's membership of the chat is still waiting for them, and what kind.
export async function screenKindOf(chatId: string, userId: string): Promise<ScreenKind | null> {
  const row = await one<{ screen: string | null }>("SELECT screen FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, userId]);
  return row?.screen === "request" || row?.screen === "group" ? row.screen : null;
}

// Whether a new member should start screened: they didn't ask for this chat, and whoever brought them in isn't their contact.
// Asked before the member's row is written, so the chat itself doesn't count.
export async function startsScreened(member: string, by: string): Promise<boolean> {
  return member !== by && !(await isContact(member, by));
}

// The values a member's row is written with: the screen, who brought them in and when, or nothing.
export function screenColumns(kind: ScreenKind | null, by: string, at: number): [string | null, string | null, number | null] {
  return kind ? [kind, by, at] : [null, null, null];
}

// The member said yes. screen_at keeps when, so a call can tell a chat accepted before it began from one accepted by
// answering it (contacts.ts, knownBefore).
export async function clearScreen(chatId: string, userId: string): Promise<void> {
  await run("UPDATE chat_members SET screen = NULL, screen_by = NULL, screen_at = ? WHERE chat_id = ? AND user_id = ?", [Date.now(), chatId, userId]);
}

// The screen as this person's copy of the chat carries it, or undefined when there is none. A request also gets what Parley
// has seen its sender do, when that is worth saying (lib/server/outreach.ts). A group's card gets when the group was made,
// which of the person's contacts are in it (not counting whoever added them), and its community.
export async function screenFor(chatId: string, userId: string): Promise<ChatScreen | undefined> {
  const row = await one<ScreenRow>("SELECT screen, screen_by, screen_at FROM chat_members WHERE chat_id = ? AND user_id = ?", [chatId, userId]);
  if (!row || (row.screen !== "request" && row.screen !== "group")) return undefined;
  const by = row.screen_by ?? "";
  const at = Number(row.screen_at ?? 0);
  if (row.screen === "request") {
    const sender = by ? await senderFlags(by) : undefined;
    return { kind: "request", by, at, ...(sender ? { sender } : {}) };
  }
  const chat = await one<{ created_at: number; community_id: string | null }>("SELECT created_at, community_id FROM chats WHERE id = ?", [chatId]);
  const members = new Set((await all<{ user_id: string }>("SELECT user_id FROM chat_members WHERE chat_id = ?", [chatId])).map((r) => r.user_id));
  const contacts = (await contactListOf(userId)).filter((id) => id !== by && id !== userId && members.has(id)).slice(0, 12);
  const community = chat?.community_id ? (await one<{ name: string }>("SELECT name FROM communities WHERE id = ?", [chat.community_id]))?.name : undefined;
  return { kind: "group", by, at, made: Number(chat?.created_at ?? at), contacts, ...(community ? { community } : {}) };
}

// Every chat this person hasn't decided about, with its screen: for a fresh copy (lib/server/projection.ts).
export async function screensOf(userId: string): Promise<Map<string, ChatScreen>> {
  const rows = await all<{ chat_id: string }>("SELECT chat_id FROM chat_members WHERE user_id = ? AND screen IS NOT NULL", [userId]);
  const out = new Map<string, ChatScreen>();
  for (const r of rows) {
    const screen = await screenFor(r.chat_id, userId);
    if (screen) out.set(r.chat_id, screen);
  }
  return out;
}
