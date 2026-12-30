import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { addPlanPhoto, guestResponder } from "@/lib/server/plans";
import { answer, sameOrigin } from "@/lib/server/request";
import { clientAddress, takeTurn } from "@/lib/server/security";
import { PLAN_MIDDLE_BYTES, PLAN_PHOTO_BYTES, PLAN_THUMB_BYTES } from "@/lib/plan-rules";

// A photo added to a plan, sealed in the browser: the bytes are its small copy and then the photo, the small copy's length in
// X-Thumb-Bytes; with X-Middle-Bytes, a middling copy that long stands between them, and X-Photo-Meta is what else its key opens.
// Someone without an account sends the guest token they answered with in X-Plan-Guest.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  // Many guests at once stand behind one address (a venue's Wi-Fi, a phone network): it is each person who is held to sixty.
  if (!takeTurn(`plan:photo:${clientAddress(req.headers)}`, 1200, 10 * 60_000)) return answer({ error: "billing.tooMany" }, 429);
  const { id } = await params;
  const max = PLAN_PHOTO_BYTES + PLAN_THUMB_BYTES + PLAN_MIDDLE_BYTES;
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (!Number.isFinite(declared) || declared > max) return answer({ error: "badRequest" }, 413);
  const thumbBytes = Number(req.headers.get("x-thumb-bytes") ?? "");
  if (!Number.isInteger(thumbBytes) || thumbBytes <= 0) return answer({ error: "badRequest" }, 400);
  const bytes = new Uint8Array(await req.arrayBuffer());
  const middleBytes = Number(req.headers.get("x-middle-bytes") ?? "0");
  if (!Number.isInteger(middleBytes) || middleBytes < 0) return answer({ error: "badRequest" }, 400);
  if (bytes.byteLength > max || thumbBytes + middleBytes >= bytes.byteLength) return answer({ error: "badRequest" }, 400);
  const signedIn = await currentUserId();
  const responder = signedIn && !isGuestId(signedIn) ? signedIn : guestResponder(req.headers.get("x-plan-guest"));
  if (!responder) return answer({ error: "network" }, 400);
  if (!takeTurn(`plan:photo:by:${responder}`, 60, 10 * 60_000)) return answer({ error: "billing.tooMany" }, 429);
  const out = await addPlanPhoto(id, responder, bytes.slice(0, thumbBytes), bytes.slice(thumbBytes + middleBytes), middleBytes ? bytes.slice(thumbBytes, thumbBytes + middleBytes) : null, req.headers.get("x-photo-meta"));
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ id: out.value.id });
}
