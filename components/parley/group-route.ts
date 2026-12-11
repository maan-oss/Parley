// A group call's media steps, sent straight to the server (app/api/group-media) rather than as server actions, which the browser
// sends one at a time: the steps of joining that don't depend on each other then go side by side, and none of them waits behind
// a message or a sync. Should the route not be reached at all, the step goes as the action instead.
import { groupKey, groupMediaConnect, groupMediaConsume, groupMediaLayer, groupMediaProduce, groupMediaRestartIce, groupMediaRoom, groupMediaTransport, groupSignal, iceServers, screenShareCheck } from "@/app/actions";

// `within`: how long the step may take before it is given up (thrown), for a step that is tried again anyway: on a bad line a
// request can hang for a minute, and the next try waited behind it.
async function post<T>(body: Record<string, unknown>, fallback: () => Promise<T>, within?: number): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api/group-media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      credentials: "same-origin",
      signal: within ? AbortSignal.timeout(within) : undefined,
    });
  } catch (e) {
    if (within && e instanceof DOMException && (e.name === "TimeoutError" || e.name === "AbortError")) throw e;
    return fallback();
  }
  if (res.status === 404 || res.status >= 500) return fallback();
  try {
    return (await res.json()) as T;
  } catch {
    return fallback();
  }
}

export const fastMediaRoom: typeof groupMediaRoom = (callId) => post({ op: "room", callId }, () => groupMediaRoom(callId));
export const fastMediaTransport: typeof groupMediaTransport = (callId, direction) => post({ op: "transport", callId, direction }, () => groupMediaTransport(callId, direction));
export const fastMediaConnect: typeof groupMediaConnect = (callId, direction, dtlsParameters) => post({ op: "connect", callId, direction, dtlsParameters }, () => groupMediaConnect(callId, direction, dtlsParameters));
export const fastMediaRestartIce: typeof groupMediaRestartIce = (callId, direction) => post({ op: "restart", callId, direction }, () => groupMediaRestartIce(callId, direction), 6000);
export const fastMediaProduce: typeof groupMediaProduce = (callId, track, rtpParameters) => post({ op: "produce", callId, track, rtpParameters }, () => groupMediaProduce(callId, track, rtpParameters));
export const fastMediaConsume: typeof groupMediaConsume = (callId, producerIds, rtpCapabilities) => post({ op: "consume", callId, producerIds, rtpCapabilities }, () => groupMediaConsume(callId, producerIds, rtpCapabilities));
export const fastMediaLayer: typeof groupMediaLayer = (callId, consumerId, layer) => post({ op: "layer", callId, consumerId, layer }, () => groupMediaLayer(callId, consumerId, layer));
// A refusal (signed out meanwhile) is no list: the action answers it the way it always has.
export const fastGroupIce: typeof iceServers = async () => {
  const servers = await post<unknown>({ op: "ice" }, () => iceServers());
  return Array.isArray(servers) ? (servers as RTCIceServer[]) : iceServers();
};
// Who in a call wasn't a contact before it began (screen-share-guard.tsx): asked as a call starts, when the call's own steps are
// going too, so it doesn't hold them up.
export const fastScreenShareCheck: typeof screenShareCheck = (callId) => post({ op: "screen", callId }, () => screenShareCheck(callId));
// Keys, reactions and hands, and a mesh call's offers and answers: as soon as they are sealed, side by side.
export const fastGroupKey: typeof groupKey = (callId, to, cipher) => post({ op: "key", callId, to, cipher }, () => groupKey(callId, to, cipher));
export const fastGroupSignal: typeof groupSignal = (callId, to, cipher) => post({ op: "signal", callId, to, cipher }, () => groupSignal(callId, to, cipher));
