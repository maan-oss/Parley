import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { cancelPlan, planVersion, readPlan, updatePlan } from "@/lib/server/plans";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { PLAN_BODY_MAX } from "@/lib/plan-rules";

async function viewer(): Promise<string | null> {
  const id = await currentUserId();
  return id && !isGuestId(id) ? id : null;
}

// A plan as its page reads it: the sealed plan and the sealed answers. Anyone who has the link may ask (they can only open it
// with the key the link carries). A page that already has this version is told so with a 304 and nothing else.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await viewer();
  const version = await planVersion(id);
  if (version === null) return answer({ error: "gone" }, 404);
  // The version and who is asking: a page signed in as someone else shouldn't be told it has what it needs.
  const tag = `"${version}-${me ?? "-"}"`;
  const headers = { ETag: tag, "Cache-Control": "private, no-cache" };
  if (req.headers.get("if-none-match") === tag) return new Response(null, { status: 304, headers });
  const plan = await readPlan(id, me);
  if (!plan) return answer({ error: "gone" }, 404);
  return Response.json(plan, { headers: { ...headers, ETag: `"${plan.version}-${me ?? "-"}"` } });
}

// Its maker changes it.
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  const { id } = await params;
  const body = (await jsonBody(req, PLAN_BODY_MAX + 512)) as { body?: unknown; expiresAt?: unknown } | null;
  if (!body) return answer({ error: "network" }, 400);
  const out = await updatePlan(me, id, body.body, body.expiresAt);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ version: out.value.version });
}

// Its maker calls it off.
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  const { id } = await params;
  const out = await cancelPlan(me, id);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ version: out.value.version });
}
