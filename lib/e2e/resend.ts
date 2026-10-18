// Asking again for a message this browser can't read (lib/server/resend.ts is the server's part). The sender's devices that
// still hold the text answer: they seal it again for the device that asked, with a fresh session, so a pairing that
// failed is replaced. The asking device opens the answer and keeps the text, the same as any message it reads.
import { answerAgain, fetchResend } from "@/app/actions";
import type { ResendEvent } from "../protocol";
import { openEnvelope, plainFor, sealForDevice } from "./client";

// Another device asked for a message this device sent: this device answers, if it still holds the text.
export async function answerAskedAgain(event: Extract<ResendEvent, { kind: "request" }>): Promise<void> {
  const kept = await plainFor(event.messageId);
  if (!kept) return;
  const cipher = await sealForDevice(kept, event.requester, event.device);
  const res = await answerAgain(event.id, cipher);
  if (!res.ok) throw new Error(res.error);
}

// This device's answer arrived: it is fetched and the text kept. Returns whether the text could be read.
export async function takeAnswer(event: Extract<ResendEvent, { kind: "answer" }>): Promise<boolean> {
  const res = await fetchResend(event.id);
  if (!res.ok) return false;
  const payload = await openEnvelope(res.messageId, res.sender, res.cipher, true);
  return payload !== null;
}
