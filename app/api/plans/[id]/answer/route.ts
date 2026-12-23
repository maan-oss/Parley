import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { answerPlan, guestResponder, letIn, removeAnswer } from "@/lib/server/plans";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { clientAddress, takeTurn } from "@/lib/server/security";
import { PLAN_ANSWER_MAX } from "@/lib/plan-rules";

// Someone's answer to a plan, sealed, or null to take it back. Someone signed in answers as themselves; anyone else as the
// guest token their browser keeps (lib/plans.ts), so only that browser can change it.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  if (!takeTurn(`plan:answer:${clientAddress(req.headers)}`, 90, 10 * 60_000)) return answer({ error: "billing.tooMany" }, 429);
  const { id } = await params;
  const body = (await jsonBody(req, PLAN_ANSWER_MAX + 256)) as { sealed?: unknown; guest?: unknown } | null;
  if (!body || !("sealed" in body)) return answer({ error: "network" }, 400);
  const signedIn = await currentUserId();
  const userId = signedIn && !isGuestId(signedIn) ? signedIn : null;
  const responder = userId ?? guestResponder(body.guest);
  if (!responder) return answer({ error: "network" }, 400);
  const out = await answerPlan(id, responder, userId, body.sealed ?? null);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ version: out.value.version, you: responder });
}

// The plan's maker takes someone's answer off it.
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await currentUserId();
  if (!me || isGuestId(me)) return answer({ error: "session.signInAgain" }, 401);
  const { id } = await params;
  const body = (await jsonBody(req, 512)) as { who?: unknown } | null;
  const out = await removeAnswer(me, id, body?.who);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ version: out.value.version });
}

// The plan's maker lets in someone who was waiting.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await currentUserId();
  if (!me || isGuestId(me)) return answer({ error: "session.signInAgain" }, 401);
  const { id } = await params;
  const body = (await jsonBody(req, 512)) as { who?: unknown } | null;
  const out = await letIn(me, id, body?.who);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ version: out.value.version });
}
