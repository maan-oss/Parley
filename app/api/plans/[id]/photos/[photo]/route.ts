import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { guestResponder, planPhotoBytes, removePlanPhoto } from "@/lib/server/plans";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";

// A plan's photo, sealed (?small for the grid's copy, ?middle for one big enough to find faces in). Anyone with the link may fetch it; only the key in the link opens it.
// A photo never changes once added, so the browser keeps it.
export async function GET(req: Request, { params }: { params: Promise<{ id: string; photo: string }> }) {
  const { id, photo } = await params;
  const asked = new URL(req.url).searchParams;
  const bytes = await planPhotoBytes(id, photo, asked.has("small") ? "small" : asked.has("middle") ? "middle" : "full");
  if (!bytes) return answer({ error: "gone" }, 404);
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "application/octet-stream", "Cache-Control": "private, max-age=31536000, immutable" } });
}

// Taken off by whoever added it, or by the plan's maker.
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string; photo: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const { id, photo } = await params;
  const body = (await jsonBody(req, 512)) as { guest?: unknown } | null;
  const signedIn = await currentUserId();
  const responder = signedIn && !isGuestId(signedIn) ? signedIn : guestResponder(body?.guest);
  if (!responder) return answer({ error: "network" }, 400);
  const out = await removePlanPhoto(id, photo, responder);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ ok: true });
}
