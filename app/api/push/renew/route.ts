import { jsonBody } from "@/lib/server/request";
import { currentSession } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { deleteSubscription, saveSubscription } from "@/lib/server/push";

// The service worker's own renewal (public/sw-core.js, pushsubscriptionchange): the push service replaced this browser's
// subscription, so the worker saves the new one for the signed-in account, and forgets the old one, without waiting for
// Parley to be opened. Only from Parley's own pages: the worker's request carries its origin.
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const session = await currentSession();
  if (!session || isGuestId(session.userId)) return new Response(null, { status: 401 });
  const body = (await jsonBody(request, 8192)) as { old?: unknown; endpoint?: unknown; p256dh?: unknown; auth?: unknown } | null;
  if (!body || typeof body.endpoint !== "string" || typeof body.p256dh !== "string" || typeof body.auth !== "string") return new Response(null, { status: 400 });
  if (typeof body.old === "string" && body.old !== body.endpoint) await deleteSubscription(session.userId, body.old);
  const saved = await saveSubscription(session.userId, session.sessionId, { endpoint: body.endpoint, p256dh: body.p256dh, auth: body.auth });
  return new Response(null, { status: saved ? 204 : 400, headers: { "Cache-Control": "no-store" } });
}
