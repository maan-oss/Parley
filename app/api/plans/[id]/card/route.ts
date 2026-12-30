import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { setPlanCardPicture } from "@/lib/server/plans";
import { answer, sameOrigin } from "@/lib/server/request";
import { takeAttempt } from "@/lib/server/security";
import { PLAN_CARD_BYTES } from "@/lib/plan-rules";

// The picture its maker chose for their plan's link in other apps (lib/og-plan.tsx): a JPEG, and not sealed, as whoever is sent the link sees it.
export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await currentUserId();
  if (!me || isGuestId(me)) return answer({ error: "session.signInAgain" }, 401);
  if (!(await takeAttempt(`plan:pic:${me}`, 80, 86_400_000))) return answer({ error: "billing.tooMany" }, 429);
  if (Number(req.headers.get("content-length") ?? "0") > PLAN_CARD_BYTES) return answer({ error: "badRequest" }, 413);
  const bytes = new Uint8Array(await req.arrayBuffer());
  const { id } = await params;
  const out = await setPlanCardPicture(me, id, bytes);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ at: out.value.at });
}
