import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { cancelPlan, notePlan, planVersion, readPlan, updatePlan } from "@/lib/server/plans";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { PLAN_BODY_MAX, PLAN_NOTE_MAX } from "@/lib/plan-rules";

async function viewer(): Promise<string | null> {
  const id = await currentUserId();
  return id && !isGuestId(id) ? id : null;
}

// What a plan read sends has changed shape (photos came, then gifts): kept in the ETag, so a page's copy from before is never "the same".
const SHAPE = "w4";

// A plan as its page reads it: the sealed plan and the sealed answers. Anyone who has the link may ask (they can only open it
// with the key the link carries). A page that already has this version is told so with a 304 and nothing else.
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await viewer();
  // Who a page with no account answers as (a hash only that browser can answer under): it is sent its own answer while it waits.
  const as = new URL(req.url).searchParams.get("as");
  const guest = !me && as && /^g_[0-9a-f]{32}$/.test(as) ? as : null;
  const version = await planVersion(id);
  if (version === null) return answer({ error: "gone" }, 404);
  // The version, who is asking, and the shape of what's sent (SHAPE): a page signed in as someone else shouldn't be told it
  // has what it needs, and nor should one holding a plan as it was sent before the plan grew new parts (photos).
  const tag = `"${version}-${me ?? guest ?? "-"}-${SHAPE}"`;
  const headers = { ETag: tag, "Cache-Control": "private, no-cache" };
  if (req.headers.get("if-none-match") === tag) return new Response(null, { status: 304, headers });
  const plan = await readPlan(id, me, guest);
  if (!plan) return answer({ error: "gone" }, 404);
  return Response.json(plan, { headers: { ...headers, ETag: `"${plan.version}-${me ?? guest ?? "-"}-${SHAPE}"` } });
}

// Its maker changes it. With `note` (an update posted, the time changed), the browsers that asked to hear about the plan are
// told, in words sealed by the maker's browser (lib/server/plans.ts, notePlan).
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  const { id } = await params;
  const body = (await jsonBody(req, PLAN_BODY_MAX + PLAN_NOTE_MAX + 1024)) as { body?: unknown; expiresAt?: unknown; note?: unknown; look?: unknown; approve?: unknown } | null;
  if (!body) return answer({ error: "network" }, 400);
  const out = await updatePlan(me, id, body.body, body.expiresAt, body.look, body.approve);
  if (!out.ok) return answer({ error: out.code }, out.status);
  if (body.note !== undefined) void notePlan(id, me, body.note).catch((err) => console.error("plan note failed", err));
  return answer({ version: out.value.version });
}

// Its maker calls it off (and, with `note`, tells the browsers watching it).
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  const { id } = await params;
  const body = (await jsonBody(req, PLAN_NOTE_MAX + 256)) as { note?: unknown } | null;
  const out = await cancelPlan(me, id);
  if (!out.ok) return answer({ error: out.code }, out.status);
  if (body?.note !== undefined) void notePlan(id, me, body.note).catch((err) => console.error("plan note failed", err));
  return answer({ version: out.value.version });
}
