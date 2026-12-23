import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { guestResponder, unwatchPlan, unwatchPlanOnPhone, watchPlan, watchPlanOnPhone } from "@/lib/server/plans";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { clientAddress, takeTurn } from "@/lib/server/security";
import { vapidPublicKey } from "@/lib/server/push";

// The key a browser's push subscription is made with: the same one Parley's own alerts use. Public by nature.
export async function GET() {
  return answer({ key: await vapidPublicKey() });
}

// A browser on a plan's page asks to be told about it (an update, a new time, calling it off), or stops. It answers as its
// account when signed in, else as the guest token it answered with, and must have answered.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  if (!takeTurn(`plan:watch:${clientAddress(req.headers)}`, 30, 10 * 60_000)) return answer({ error: "billing.tooMany" }, 429);
  const { id } = await params;
  const body = (await jsonBody(req, 4096)) as { endpoint?: unknown; p256dh?: unknown; auth?: unknown; lang?: unknown; guest?: unknown; phone?: unknown } | null;
  if (body?.phone === true) {
    const me = await currentUserId();
    if (!me || isGuestId(me)) return answer({ error: "network" }, 400);
    const out = await watchPlanOnPhone(id, me);
    return out.ok ? answer({ ok: true }) : answer({ error: out.code }, out.status);
  }
  if (!body || typeof body.endpoint !== "string" || typeof body.p256dh !== "string" || typeof body.auth !== "string") return answer({ error: "network" }, 400);
  const signedIn = await currentUserId();
  const responder = signedIn && !isGuestId(signedIn) ? signedIn : guestResponder(body.guest);
  if (!responder) return answer({ error: "network" }, 400);
  const out = await watchPlan(id, responder, { endpoint: body.endpoint, p256dh: body.p256dh, auth: body.auth }, body.lang);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ ok: true });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const { id } = await params;
  const body = (await jsonBody(req, 4096)) as { endpoint?: unknown; phone?: unknown } | null;
  const me = body?.phone === true ? await currentUserId() : null;
  if (me) await unwatchPlanOnPhone(id, me);
  else await unwatchPlan(id, body?.endpoint);
  return answer({ ok: true });
}
