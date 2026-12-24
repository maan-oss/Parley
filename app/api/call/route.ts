import { readLimited } from "@/lib/server/request";
import { currentUserId } from "@/lib/server/accounts";
import { endCall, relaySignal, respondCall, startCall } from "@/lib/server/calls";
import { isGuestId } from "@/lib/server/guests";
import { iceServersFor } from "@/lib/server/ice";
import { takeTurn } from "@/lib/server/security";
import { fromOwnPage } from "@/lib/server/uploads";
import { failure } from "@/lib/i18n/errors";
import { MAX_SIGNAL_CHARS, type SealedSignal } from "@/lib/protocol";
import type { CallMedia } from "@/lib/types";

// A one-to-one call's own steps: placing it, answering it, its setup signals and hanging up. A route of their own rather than
// server actions, which the browser sends one at a time: a call's offer, its answer and each of its candidates would otherwise
// wait behind one another and behind whatever else the page was sending (a message, a sync), and the call would come up only
// once the last of them had been through.
export async function POST(request: Request) {
  // Only Parley's own pages: not another site, and not a page with no origin (a website open in the Parley browser).
  if (!fromOwnPage(request) || request.headers.get("origin") === "null") return new Response(null, { status: 403 });
  const userId = await currentUserId();
  if (!userId || isGuestId(userId)) return Response.json(failure("session.signInAgain"), { headers: { "Cache-Control": "no-store" } });
  if (!takeTurn(`call:${userId}`, 900, 60_000)) return Response.json(failure("billing.tooMany"), { status: 429 });
  let body: Record<string, unknown>;
  try {
    const text = await readLimited(request, MAX_SIGNAL_CHARS + 4096);
    if (text === null) return new Response(null, { status: 413 });
    body = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return new Response(null, { status: 400 });
  }
  const callId = typeof body.callId === "string" ? body.callId : "";
  const tab = typeof body.tab === "string" ? body.tab : undefined;
  const out = await (async () => {
    switch (body.op) {
      case "signal":
        return relaySignal(userId, callId, body.payload as SealedSignal);
      case "answer":
        return respondCall(userId, callId, body.accept === true, tab, body.answer);
      case "place": {
        const otherId = typeof body.otherId === "string" ? body.otherId : "";
        if (isGuestId(otherId)) return failure("calls.notOnParley");
        return startCall(userId, otherId, (body.media === "video" ? "video" : "voice") as CallMedia, tab);
      }
      case "hangup":
        return endCall(userId, callId);
      case "ice":
        return iceServersFor(userId);
      default:
        return null;
    }
  })();
  if (!out) return new Response(null, { status: 400 });
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
}
