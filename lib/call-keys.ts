import { openSignalText, sealSignalText, sealSignalTextFor } from "./e2e/client";
import { isCallReaction } from "./protocol";

// Group call media keys (public/call-frames-core.mjs has the frame format). Each person in a group call, or in a call
// link's room, makes a key of their own for their media and sends it to each other person in the room, sealed to that
// person's devices (the same sealing as a one-to-one call's setup). The server carries the sealed messages and can't
// read them. Frames are encrypted with the sender's key, so the other people in the room can decrypt them, and the media
// server can't. Nobody's key is ever kept on the server.
//
// Two kinds of message go this way for the media: "key", the sender's current key for a call, and "ask", which asks the
// sender to send its key again (a receiver asks when frames from them can't be decrypted). The call's small moments go
// the same sealed way, so the server can't read them either: "react", a reaction someone sent (one of CALL_REACTIONS);
// "hand", someone raising or lowering their hand; and "mute", someone asking this person's microphone to go quiet. In a group's
// voice chat its admins also send "speak", asking someone listening to open their microphone, and "lower", putting someone's
// hand down once they've had their turn.
// A hand carries when it went up (`at`, the sender's clock) on the copy sent to someone who joins later (`replay`), so they
// see the hands in the order they went up; a hand that comes as it happens goes in the order it arrives.

export type CallKeyMessage =
  | { kind: "key"; callId: string; keyId: number; key: string }
  | { kind: "ask"; callId: string }
  | { kind: "react"; callId: string; emoji: string }
  | { kind: "hand"; callId: string; up: boolean; at?: number; replay?: boolean }
  | { kind: "mute"; callId: string }
  | { kind: "speak"; callId: string }
  | { kind: "lower"; callId: string };

const KEY_BYTES = 32;
// 32 bytes in base64, with padding.
const KEY_BASE64_LENGTH = 44;

// Can this browser encrypt call media through the media server? It needs encoded-frame transforms in a worker. Firefox has
// them, but video that goes through them doesn't come out decodable on the other side (tested with Firefox 142: the
// receiver gets packets it can't turn into frames), while its audio is fine. Until that works, a Firefox call takes the
// mesh path, where each pair of people connects directly with WebRTC's own encryption. Without either, a call still
// starts, in mesh mode.
export function frameCryptoSupported(): boolean {
  if (typeof navigator !== "undefined" && /Firefox\//.test(navigator.userAgent)) return false;
  return (
    typeof RTCRtpScriptTransform === "function" &&
    "transform" in RTCRtpSender.prototype &&
    "transform" in RTCRtpReceiver.prototype &&
    typeof Worker === "function" &&
    typeof crypto !== "undefined" &&
    !!crypto.subtle
  );
}

// A new key for one sender's media, with a random id for it. The id is never zero.
export function newFrameKey(): { keyId: number; raw: Uint8Array } {
  const raw = crypto.getRandomValues(new Uint8Array(KEY_BYTES));
  let keyId = 0;
  while (keyId === 0) keyId = crypto.getRandomValues(new Uint32Array(1))[0];
  return { keyId, raw };
}

export function toBase64(bytes: Uint8Array): string {
  let text = "";
  for (const b of bytes) text += String.fromCharCode(b);
  return btoa(text);
}

export function fromBase64(text: string): Uint8Array {
  const bin = atob(text);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

// Seals a message for one person's devices. Throws if that person has no device that can receive it.
export function sealCallKey(userId: string, msg: CallKeyMessage): Promise<string> {
  return sealSignalText(userId, JSON.stringify(msg));
}

// The same, for several people at once: one sealed message that each of their devices can open.
export function sealCallKeyFor(userIds: string[], msg: CallKeyMessage): Promise<string> {
  return sealSignalTextFor(userIds, JSON.stringify(msg));
}

// Opens a message sent by `userId`. Null when this device can't read it, or it isn't a key message.
export async function openCallKey(userId: string, cipher: string): Promise<CallKeyMessage | null> {
  const text = await openSignalText(userId, cipher);
  if (text === null) return null;
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  return parseCallKey(value);
}

// Checks what came out of a sealed message before a call uses it.
export function parseCallKey(value: unknown): CallKeyMessage | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.callId !== "string" || v.callId.length === 0) return null;
  if (v.kind === "ask") return { kind: "ask", callId: v.callId };
  if (v.kind === "react") return isCallReaction(v.emoji) ? { kind: "react", callId: v.callId, emoji: v.emoji } : null;
  if (v.kind === "hand") {
    if (typeof v.up !== "boolean") return null;
    const at = typeof v.at === "number" && Number.isFinite(v.at) && v.at > 0 ? v.at : undefined;
    return { kind: "hand", callId: v.callId, up: v.up, ...(at !== undefined ? { at } : {}), ...(v.replay === true ? { replay: true } : {}) };
  }
  if (v.kind === "mute") return { kind: "mute", callId: v.callId };
  if (v.kind === "speak") return { kind: "speak", callId: v.callId };
  if (v.kind === "lower") return { kind: "lower", callId: v.callId };
  if (v.kind === "key" && typeof v.keyId === "number" && Number.isInteger(v.keyId) && v.keyId > 0 && v.keyId <= 0xffffffff && typeof v.key === "string" && v.key.length === KEY_BASE64_LENGTH) {
    return { kind: "key", callId: v.callId, keyId: v.keyId, key: v.key };
  }
  return null;
}
