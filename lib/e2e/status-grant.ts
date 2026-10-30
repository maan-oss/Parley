// A status update of this person's that someone added since (or let back in) may now see, but who has no copy of its key yet. The
// server lists them in `keyless` on this person's copy (lib/server/statuses.ts, resync). Only a browser that holds the update's key
// can give it: this one does, for its own update (or any of this person's devices, through its own envelope). The key is sealed to
// each of their devices here, and the server keeps the first copy it gets for each person.
import { grantStatusKey } from "@/app/actions";
import { openEnvelope, sealStatusFor } from "./client";
import { ENVELOPE_VERSION, type Payload } from "./envelope";
import type { Status } from "../types";

// Each person a copy is being sent to right now, so a repeated arrival of the same update doesn't send it twice at once.
const sending = new Set<string>();

export async function grantKeylessStatus(s: Status, me: string): Promise<void> {
  if (s.userId !== me || !s.keyless?.length || s.cipher === undefined) return;
  const kept = await openEnvelope(s.id, me, s.envelope ?? "");
  const key = kept?.meta.key;
  if (typeof key !== "string") return;
  const payload: Payload = { v: ENVELOPE_VERSION, body: "", meta: { key } };
  for (const userId of s.keyless) {
    const slot = `${s.id}:${userId}`;
    if (sending.has(slot)) continue;
    sending.add(slot);
    try {
      await grantStatusKey(s.id, userId, await sealStatusFor(payload, userId));
    } catch {
      // Left as it is: the update keeps listing them, and the next time it arrives they are sent it again.
    } finally {
      sending.delete(slot);
    }
  }
}
