import { one, run } from "./pg";
import type { SenderFlags } from "../types";

// What happened when someone wrote to people who didn't have them as a contact (a message request). A request is noted at
// its first message (engine.ts, deliverToMembers), and then whether that person wrote back or accepted it (endScreen),
// blocked the sender, or reported the chat. From these rows alone come the two things a message request can say about the
// person who sent it (lib/types.ts, SenderFlags):
// - flagged: how many of the people they started a chat with in the last 30 days blocked or reported them. Only people they
//   wrote to first count, so nobody can be flagged by others ganging up on someone who never wrote to them.
// - reached: how many people they wrote to in the last 7 days, counting only those written to over a day ago (who have had
//   time to answer), when that is a lot of people and few of them wrote back.
// A count is sent only past its mark, so an ordinary person's numbers never reach anyone. Being a new account, or not being
// in someone's contacts, says nothing here.

const DAY = 86_400_000;
const FLAGGED_DAYS = 30;
const REACH_DAYS = 7;
const KEEP_DAYS = 60;
// Three different people who were written to and blocked or reported: more than one falling-out.
export const FLAGGED_AT = 3;
// Twenty new people a week, with at most one in five writing back: someone sending to whoever they can find. Only people
// written to at least a day ago count, so a teacher who has just written to a class's parents isn't "not answered" yet.
export const IGNORED_AT = 20;
const IGNORED_REPLY_SHARE = 0.2;
const ANSWER_TIME = DAY;

export async function noteOutreach(sender: string, recipient: string, at = Date.now()): Promise<void> {
  if (sender === recipient) return;
  await run("INSERT INTO outreach (sender_id, recipient_id, at) VALUES (?, ?, ?) ON CONFLICT (sender_id, recipient_id) DO NOTHING", [sender, recipient, at]);
}

// The recipient accepted the request or wrote back.
export async function outreachAnswered(sender: string, recipient: string): Promise<void> {
  await run("UPDATE outreach SET answered_at = ? WHERE sender_id = ? AND recipient_id = ? AND answered_at IS NULL", [Date.now(), sender, recipient]);
}

// The recipient blocked the sender, or unblocked them (which takes the block back out of the count).
export async function outreachBlocked(sender: string, recipient: string, value: boolean): Promise<void> {
  if (value) await run("UPDATE outreach SET blocked_at = ? WHERE sender_id = ? AND recipient_id = ? AND blocked_at IS NULL", [Date.now(), sender, recipient]);
  else await run("UPDATE outreach SET blocked_at = NULL WHERE sender_id = ? AND recipient_id = ?", [sender, recipient]);
}

export async function outreachReported(sender: string, recipient: string): Promise<void> {
  await run("UPDATE outreach SET reported_at = ? WHERE sender_id = ? AND recipient_id = ? AND reported_at IS NULL", [Date.now(), sender, recipient]);
}

// What a message request from `sender` says about them, or undefined when there's nothing to say.
export async function senderFlags(sender: string, now = Date.now()): Promise<SenderFlags | undefined> {
  const row = await one<{ reached: number; answered: number; flagged: number }>(
    `SELECT
       count(*) FILTER (WHERE at > ? AND at <= ?)::int AS reached,
       count(*) FILTER (WHERE at > ? AND at <= ? AND answered_at IS NOT NULL)::int AS answered,
       count(*) FILTER (WHERE GREATEST(COALESCE(blocked_at, 0), COALESCE(reported_at, 0)) > ?)::int AS flagged
     FROM outreach WHERE sender_id = ? AND at > ?`,
    [now - REACH_DAYS * DAY, now - ANSWER_TIME, now - REACH_DAYS * DAY, now - ANSWER_TIME, now - FLAGGED_DAYS * DAY, sender, now - KEEP_DAYS * DAY],
  );
  if (!row) return undefined;
  const flagged = Number(row.flagged);
  const reached = Number(row.reached);
  const ignored = reached >= IGNORED_AT && Number(row.answered) <= reached * IGNORED_REPLY_SHARE;
  if (flagged < FLAGGED_AT && !ignored) return undefined;
  return { ...(flagged >= FLAGGED_AT ? { flagged } : {}), ...(ignored ? { reached } : {}) };
}

// For the chat a person is looking at: what its request says about the one who started it, when it is still a request.
export async function requestFlags(viewer: string, chatId: string): Promise<SenderFlags | null> {
  const row = await one<{ screen_by: string | null }>("SELECT screen_by FROM chat_members WHERE chat_id = ? AND user_id = ? AND screen = 'request'", [chatId, viewer]);
  if (!row?.screen_by) return null;
  return (await senderFlags(row.screen_by)) ?? null;
}

// Rows older than anything the counts look at.
export async function sweepOutreach(now = Date.now()): Promise<void> {
  await run("DELETE FROM outreach WHERE at < ?", [now - KEEP_DAYS * DAY]);
}

