// A one-to-one call's own steps, sent straight to the server (app/api/call) rather than as server actions, which the browser
// sends one at a time: the offer, the answer and each candidate of a call then go as soon as they are made, side by side, and
// none of them waits behind a message being sent. Should the route not be reached at all, the step goes as the action instead.
import { answerCall, hangUp, placeCall, signal } from "@/app/actions";
import type { SealedSignal } from "@/lib/protocol";
import type { CallMedia } from "@/lib/types";

async function post<T>(body: Record<string, unknown>, fallback: () => Promise<T>): Promise<T> {
  let res: Response;
  try {
    res = await fetch("/api/call", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store", credentials: "same-origin" });
  } catch {
    return fallback();
  }
  if (res.status === 404 || res.status >= 500) return fallback();
  try {
    return (await res.json()) as T;
  } catch {
    return fallback();
  }
}

export const fastPlaceCall: typeof placeCall = (otherId: string, media: CallMedia, tab?: string) => post({ op: "place", otherId, media, tab }, () => placeCall(otherId, media, tab));
export const fastAnswerCall: typeof answerCall = (callId: string, accept: boolean, tab?: string) => post({ op: "answer", callId, accept, tab }, () => answerCall(callId, accept, tab));
export const fastSignal: typeof signal = (callId: string, payload: SealedSignal) => post({ op: "signal", callId, payload }, () => signal(callId, payload));
export const fastHangUp: typeof hangUp = (callId: string) => post({ op: "hangup", callId }, () => hangUp(callId));
