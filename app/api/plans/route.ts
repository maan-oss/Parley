import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { createPlan } from "@/lib/server/plans";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { takeAttempt } from "@/lib/server/security";
import { PLAN_BODY_MAX } from "@/lib/plan-rules";

// A new plan (lib/server/plans.ts): its sealed body and how long to keep it. Only someone signed in makes one.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const userId = await currentUserId();
  if (!userId || isGuestId(userId)) return answer({ error: "session.signInAgain" }, 401);
  if (!(await takeAttempt(`plan:new:${userId}`, 40, 86_400_000))) return answer({ error: "billing.tooMany" }, 429);
  const body = (await jsonBody(req, PLAN_BODY_MAX + 1024)) as { body?: unknown; expiresAt?: unknown; look?: unknown; approve?: unknown } | null;
  if (!body) return answer({ error: "network" }, 400);
  const out = await createPlan(userId, body.body, body.expiresAt, body.look, body.approve);
  if (!out.ok) return answer({ error: "network" }, out.status);
  return answer({ id: out.value.id });
}
