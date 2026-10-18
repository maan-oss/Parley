"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { currentUserId } from "@/lib/server/accounts";
import { run } from "@/lib/server/pg";
import { takeTurn } from "@/lib/server/security";

// What people send the Parley team from the app, kept in the feedback table (lib/server/db.ts):
//   - a bug report from the feedback sheet (FeedbackSheet in chat-controls.tsx), and
//   - the reason and note that go with a chat report (ReportSheet in chat-controls.tsx). The report itself is the
//     "report" op, which the reports review page reads; this row says why.
// Neither carries message text. The screen the person was on, their browser and window size come along with a bug,
// so it can be found again.

export type FeedbackCategory = "messages" | "calls" | "chats" | "groups" | "looks" | "slow" | "other";
export type ReportReason = "spam" | "scam" | "harassment" | "violence" | "hate" | "sexual" | "other";

export type FeedbackResult = { ok: true } | { ok: false; reason: "signedOut" | "limit" | "invalid" };

const CATEGORIES: readonly FeedbackCategory[] = ["messages", "calls", "chats", "groups", "looks", "slow", "other"];
const REASONS: readonly ReportReason[] = ["spam", "scam", "harassment", "violence", "hate", "sexual", "other"];

// The sheets hold the same limits (FEEDBACK_MAX and NOTE_MAX in chat-controls.tsx). A "use server" file exports
// only its actions, so they are written twice.
const FEEDBACK_MAX = 2000;
const NOTE_MAX = 1000;

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\u0000/g, "").trim().slice(0, max) : "");

export async function sendFeedback(input: { text: string; category: FeedbackCategory | null; where: string; screen: string }): Promise<FeedbackResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, reason: "signedOut" };
  const text = clean(input?.text, FEEDBACK_MAX);
  if (text.length < 4) return { ok: false, reason: "invalid" };
  const category = CATEGORIES.includes(input?.category as FeedbackCategory) ? (input.category as FeedbackCategory) : null;
  // A handful an hour is plenty for a person; more is someone leaning on the button.
  if (!takeTurn(`feedback:${userId}`, 8, 60 * 60_000)) return { ok: false, reason: "limit" };
  const agent = ((await headers()).get("user-agent") ?? "").slice(0, 300);
  const context = JSON.stringify({ where: clean(input?.where, 200), screen: clean(input?.screen, 40), agent });
  await run("INSERT INTO feedback (id, user_id, kind, category, body, chat_id, context, created_at) VALUES (?, ?, 'bug', ?, ?, NULL, ?, ?)", [randomUUID(), userId, category, text, context, Date.now()]);
  return { ok: true };
}

// Why a chat was reported, and what the person did with it at the same time (blocked, left, deleted).
export async function sendReportReason(input: { chatId: string; reason: ReportReason; note: string; then: string[] }): Promise<FeedbackResult> {
  const userId = await currentUserId();
  if (!userId) return { ok: false, reason: "signedOut" };
  const chatId = clean(input?.chatId, 80);
  const reason = REASONS.includes(input?.reason) ? input.reason : null;
  if (!chatId || !reason) return { ok: false, reason: "invalid" };
  if (!takeTurn(`report-reason:${userId}`, 30, 60 * 60_000)) return { ok: false, reason: "limit" };
  const then = Array.isArray(input?.then) ? input.then.filter((x): x is string => typeof x === "string").map((x) => x.slice(0, 20)).slice(0, 4) : [];
  await run("INSERT INTO feedback (id, user_id, kind, category, body, chat_id, context, created_at) VALUES (?, ?, 'report', ?, ?, ?, ?, ?)", [
    randomUUID(),
    userId,
    reason,
    clean(input?.note, NOTE_MAX),
    chatId,
    JSON.stringify({ then }),
    Date.now(),
  ]);
  return { ok: true };
}
