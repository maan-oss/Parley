import { randomBytes } from "node:crypto";
import { all, one, run, tx } from "./pg";
import { sha256 } from "./security";
import { PLAN_ANSWER_MAX, PLAN_BODY_MAX, PLAN_ID_RE, PLAN_KEEP_MAX_MS, PLAN_PEOPLE_MAX } from "../plan-rules";

// Plans: a plan anyone with its link can open and answer (app/plan/[id], components/parley/plan-page.tsx). The plan itself and
// each answer are sealed in the browser with the plan's key, which travels only in the link after the "#" and so never
// reaches the server. What is kept here is who made it, when it runs out, and text this server can't read.
//
// Someone signed in answers as their account; someone without one (a guest) as a hash of a random token their browser keeps,
// so only that browser can change their answer. A guest's name is in their sealed answer, like everything else they say.

export interface PlanRow {
  id: string;
  creator_id: string;
  body: string;
  version: number;
  updated_at: number;
  expires_at: number;
  cancelled_at: number | null;
}

export interface PlanView {
  id: string;
  version: number;
  body: string;
  cancelled: boolean;
  creator: { id: string; name: string; hue: number };
  answers: { who: string; sealed: string; at: number }[];
  // The one asking, as the answers name them: their account, when they are signed in.
  me: { id: string; name: string } | null;
}

export type PlanResult<T> = { ok: true; value: T } | { ok: false; status: number; code: "gone" | "full" | "forbidden" | "badRequest" };

const fail = <T>(status: number, code: "gone" | "full" | "forbidden" | "badRequest"): PlanResult<T> => ({ ok: false, status, code });

// A guest's name in the answers: "g_" and a hash of the token only their browser has.
export function guestResponder(token: unknown): string | null {
  if (typeof token !== "string" || !/^[A-Za-z0-9_-]{32,64}$/.test(token)) return null;
  return `g_${sha256(token).slice(0, 32)}`;
}

function sealedOk(text: unknown, max: number): text is string {
  return typeof text === "string" && text.length > 0 && text.length <= max && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(text);
}

// How long a plan is kept: until a month after its last time, as its maker's browser says, and never more than a year and a
// bit from now. A plan still finding a time says its latest option.
function keepUntil(expiresAt: unknown, now: number): number | null {
  if (typeof expiresAt !== "number" || !Number.isFinite(expiresAt)) return null;
  if (expiresAt < now + 60 * 60_000) return null;
  return Math.min(expiresAt, now + PLAN_KEEP_MAX_MS);
}

async function live(id: string): Promise<PlanRow | undefined> {
  if (!PLAN_ID_RE.test(id)) return undefined;
  const row = await one<PlanRow>("SELECT id, creator_id, body, version, updated_at, expires_at, cancelled_at FROM plans WHERE id = ?", [id]);
  if (!row || Number(row.expires_at) < Date.now()) return undefined;
  return row;
}

export async function createPlan(userId: string, body: unknown, expiresAt: unknown): Promise<PlanResult<{ id: string }>> {
  const now = Date.now();
  const until = keepUntil(expiresAt, now);
  if (!sealedOk(body, PLAN_BODY_MAX) || until === null) return fail(400, "badRequest");
  const id = randomBytes(16).toString("base64url");
  await run("INSERT INTO plans (id, creator_id, body, version, created_at, updated_at, expires_at) VALUES (?, ?, ?, 1, ?, ?, ?)", [id, userId, body, now, now, until]);
  return { ok: true, value: { id } };
}

// Its maker changes it (a time picked, a place added) or calls it off. Each change moves its version on, so every open page
// sees it at its next look.
export async function updatePlan(userId: string, id: string, body: unknown, expiresAt: unknown): Promise<PlanResult<{ version: number }>> {
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.creator_id !== userId) return fail(403, "forbidden");
  if (row.cancelled_at) return fail(410, "gone");
  const now = Date.now();
  const until = keepUntil(expiresAt, now);
  if (!sealedOk(body, PLAN_BODY_MAX) || until === null) return fail(400, "badRequest");
  const out = await one<{ version: number }>("UPDATE plans SET body = ?, expires_at = ?, updated_at = ?, version = version + 1 WHERE id = ? RETURNING version", [body, until, now, id]);
  return { ok: true, value: { version: Number(out?.version ?? row.version) } };
}

export async function cancelPlan(userId: string, id: string): Promise<PlanResult<{ version: number }>> {
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.creator_id !== userId) return fail(403, "forbidden");
  const now = Date.now();
  // Kept a week once it's off, so people who open the link then see that it was called off rather than nothing.
  const out = await one<{ version: number }>("UPDATE plans SET cancelled_at = COALESCE(cancelled_at, ?), expires_at = LEAST(expires_at, ?), updated_at = ?, version = version + 1 WHERE id = ? RETURNING version", [now, now + 7 * 86_400_000, now, id]);
  return { ok: true, value: { version: Number(out?.version ?? row.version) } };
}

// An answer, or (sealed null) taking one back. A plan takes so many people at most; someone already in it can always change
// their answer.
export async function answerPlan(id: string, responder: string, userId: string | null, sealed: unknown): Promise<PlanResult<{ version: number }>> {
  if (sealed !== null && !sealedOk(sealed, PLAN_ANSWER_MAX)) return fail(400, "badRequest");
  const row = await live(id);
  if (!row) return fail(404, "gone");
  if (row.cancelled_at) return fail(410, "gone");
  const now = Date.now();
  return tx(async () => {
    // The plan's row first, locked, so two answers at once count against the limit one after the other.
    await one("SELECT id FROM plans WHERE id = ? FOR UPDATE", [id]);
    if (sealed === null) {
      await run("DELETE FROM plan_answers WHERE plan_id = ? AND responder = ?", [id, responder]);
    } else {
      const there = await one("SELECT 1 FROM plan_answers WHERE plan_id = ? AND responder = ?", [id, responder]);
      if (!there) {
        const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM plan_answers WHERE plan_id = ?", [id]);
        if (Number(count?.n ?? 0) >= PLAN_PEOPLE_MAX) return fail<{ version: number }>(409, "full");
      }
      await run(
        `INSERT INTO plan_answers (plan_id, responder, user_id, sealed, at) VALUES (?, ?, ?, ?, ?)
           ON CONFLICT (plan_id, responder) DO UPDATE SET sealed = EXCLUDED.sealed, at = EXCLUDED.at`,
        [id, responder, userId, sealed, now],
      );
    }
    const out = await one<{ version: number }>("UPDATE plans SET version = version + 1, updated_at = ? WHERE id = ? RETURNING version", [now, id]);
    return { ok: true as const, value: { version: Number(out?.version ?? 0) } };
  });
}

// The plan's version alone, for a page asking whether anything changed (an ETag of it answers 304).
export async function planVersion(id: string): Promise<number | null> {
  const row = await live(id);
  return row ? Number(row.version) : null;
}

export async function readPlan(id: string, viewerId: string | null): Promise<PlanView | null> {
  const row = await live(id);
  if (!row) return null;
  const creator = await one<{ id: string; name: string; hue: number }>("SELECT id, name, hue FROM users WHERE id = ?", [row.creator_id]);
  if (!creator) return null;
  const answers = await all<{ responder: string; sealed: string; at: number }>("SELECT responder, sealed, at FROM plan_answers WHERE plan_id = ? ORDER BY at", [id]);
  const me = viewerId ? await one<{ id: string; name: string }>("SELECT id, name FROM users WHERE id = ?", [viewerId]) : undefined;
  return {
    id: row.id,
    version: Number(row.version),
    body: row.body,
    cancelled: row.cancelled_at !== null,
    creator: { id: creator.id, name: creator.name, hue: Number(creator.hue) },
    answers: answers.map((a) => ({ who: a.responder, sealed: a.sealed, at: Number(a.at) })),
    me: me ? { id: me.id, name: me.name } : null,
  };
}

// For a link's preview (app/plan/[id]): only who made it, never what it is.
export async function planHost(id: string): Promise<{ name: string; userId: string; cancelled: boolean } | null> {
  const row = await live(id);
  if (!row) return null;
  const creator = await one<{ name: string }>("SELECT name FROM users WHERE id = ?", [row.creator_id]);
  return creator ? { name: creator.name, userId: row.creator_id, cancelled: row.cancelled_at !== null } : null;
}

// Plans past their time go, with their answers (scheduler.ts, every ten minutes).
export async function sweepPlans(): Promise<void> {
  await run("DELETE FROM plans WHERE expires_at < ?", [Date.now()]);
}
