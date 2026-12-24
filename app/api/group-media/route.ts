import { readLimited } from "@/lib/server/request";
import { currentUserId } from "@/lib/server/accounts";
import { groupKey, groupSignal, mediaConnect, mediaConsume, mediaLayer, mediaProduce, mediaRestartIce, mediaRoom, mediaTransport, screenShareRisk } from "@/lib/server/calls";
import { iceServersFor } from "@/lib/server/ice";
import { takeTurn } from "@/lib/server/security";
import { fromOwnPage } from "@/lib/server/uploads";
import { failure } from "@/lib/i18n/errors";

// A group call's media steps on the media server (lib/server/sfu.ts): the room, the two transports, connecting them, sending
// and receiving tracks. A route of their own rather than server actions, which the browser sends one at a time: joining takes
// several of them, and the ones that don't depend on each other (the two transports, sending and receiving) then go side by
// side instead of one after another, and none of them waits behind a message or a sync the page is sending. Guests in a call
// through a link use it too, as they use the actions (requireCaller in app/actions.ts).
const MAX_BODY = 256 * 1024;

export async function POST(request: Request) {
  // Only Parley's own pages: not another site, and not a page with no origin (a website open in the Parley browser).
  if (!fromOwnPage(request) || request.headers.get("origin") === "null") return new Response(null, { status: 403 });
  const userId = await currentUserId();
  if (!userId) return Response.json(failure("session.signInAgain"), { headers: { "Cache-Control": "no-store" } });
  if (!takeTurn(`group-media:${userId}`, 1200, 60_000)) return Response.json(failure("billing.tooMany"), { status: 429 });
  let body: Record<string, unknown>;
  try {
    const text = await readLimited(request, MAX_BODY);
    if (text === null) return new Response(null, { status: 413 });
    body = JSON.parse(text) as Record<string, unknown>;
  } catch {
    return new Response(null, { status: 400 });
  }
  const callId = typeof body.callId === "string" ? body.callId : "";
  const direction = body.direction === "send" ? "send" : "recv";
  const out = await (async () => {
    switch (body.op) {
      case "room":
        return mediaRoom(userId, callId);
      case "transport":
        return mediaTransport(userId, callId, direction);
      case "connect":
        return mediaConnect(userId, callId, direction, body.dtlsParameters);
      case "restart":
        return mediaRestartIce(userId, callId, direction);
      case "produce":
        return mediaProduce(userId, callId, body.track === "video" ? "video" : "audio", body.rtpParameters);
      case "consume":
        return mediaConsume(userId, callId, Array.isArray(body.producerIds) ? body.producerIds.filter((id): id is string => typeof id === "string") : [], body.rtpCapabilities);
      case "layer":
        return mediaLayer(userId, callId, String(body.consumerId), Number(body.layer));
      case "ice":
        return iceServersFor(userId);
      // A sealed key (or reaction, hand, ask) for some people in the call, and a sealed offer or answer for one person in a mesh
      // call: carried as ciphertext, as the actions do (app/actions.ts groupKey, groupSignal).
      case "key":
        return groupKey(userId, callId, Array.isArray(body.to) ? body.to.filter((id): id is string => typeof id === "string") : [], typeof body.cipher === "string" ? body.cipher : "");
      case "signal":
        return groupSignal(userId, callId, typeof body.to === "string" ? body.to : "", typeof body.cipher === "string" ? body.cipher : "");
      // Who in a call (one-to-one or group) wasn't this person's contact before it began, asked ahead of Share screen.
      case "screen":
        return callId.length > 100 ? failure("calls.ended") : screenShareRisk(userId, callId);
      default:
        return null;
    }
  })();
  if (!out) return new Response(null, { status: 400 });
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
}
