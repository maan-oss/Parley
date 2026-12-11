import { MAX_SIGNAL_CHARS, isCallReaction, type SealedSignal, type SignalPayload } from "./protocol";
import { openSignalText, sealSignalText } from "./e2e/client";

// The setup messages of a one-to-one call, sealed for the other person's devices. The server relays them as ciphertext,
// so it can't read an SDP or a candidate, or put its own in place of one: the connection's keys are then set up between
// the two devices alone. A signal that doesn't read as one of the four known kinds is dropped.

// An SDP is a few kilobytes. Anything much larger is not a real one.
const MAX_SDP_CHARS = 100_000;

// Checks what came out of a sealed signal before the call uses it.
function parseSignal(value: unknown): SignalPayload | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  switch (v.kind) {
    case "offer":
      return typeof v.sdp === "string" && v.sdp.length > 0 && v.sdp.length <= MAX_SDP_CHARS ? { kind: "offer", sdp: v.sdp } : null;
    case "answer":
      if (!(typeof v.sdp === "string" && v.sdp.length > 0 && v.sdp.length <= MAX_SDP_CHARS)) return null;
      return typeof v.of === "string" && v.of.length <= 300 ? { kind: "answer", sdp: v.sdp, of: v.of } : { kind: "answer", sdp: v.sdp };
    case "ice": {
      const c = v.candidate as Record<string, unknown> | null | undefined;
      if (!c || typeof c !== "object" || typeof c.candidate !== "string") return null;
      if (c.sdpMid != null && typeof c.sdpMid !== "string") return null;
      if (c.sdpMLineIndex != null && typeof c.sdpMLineIndex !== "number") return null;
      return { kind: "ice", candidate: c as RTCIceCandidateInit };
    }
    case "video":
      return typeof v.on === "boolean" && typeof v.screen === "boolean" ? { kind: "video", on: v.on, screen: v.screen } : null;
    case "mic":
      return typeof v.muted === "boolean" ? { kind: "mic", muted: v.muted } : null;
    case "react":
      return isCallReaction(v.emoji) ? { kind: "react", emoji: v.emoji } : null;
    case "hand":
      return typeof v.up === "boolean" ? { kind: "hand", up: v.up } : null;
    case "restart":
      return { kind: "restart" };
    case "reason":
      return typeof v.text === "string" && v.text.length > 0 && v.text.length <= 300 ? { kind: "reason", text: v.text } : null;
    default:
      return null;
  }
}

// Seals a signal for the other person's devices. Throws (with the reason as its code) when that person can't receive it yet.
// `listAge`: how old the list of their devices kept here may be (sealSignalText); 0 asks the server for it.
export async function sealCallSignal(userId: string, payload: SignalPayload, listAge = 0): Promise<SealedSignal> {
  const cipher = await sealSignalText(userId, JSON.stringify(payload), listAge);
  if (cipher.length > MAX_SIGNAL_CHARS) throw Object.assign(new Error("signal too large"), { code: "calls.badSignal" });
  return { kind: "sealed", cipher };
}

// Opens a signal sent by the other person. Null when this device can't read it, or it isn't a signal.
export async function openCallSignal(userId: string, sealed: SealedSignal): Promise<SignalPayload | null> {
  if (sealed?.kind !== "sealed" || typeof sealed.cipher !== "string") return null;
  const text = await openSignalText(userId, sealed.cipher);
  if (text === null) return null;
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  return parseSignal(value);
}
