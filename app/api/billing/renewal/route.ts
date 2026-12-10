import { currentUserId } from "@/lib/server/accounts";
import { setRenewal } from "@/lib/server/billing";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { NextResponse } from "next/server";

// Cancels a monthly subscription at the end of its period ({ renew: false }), or keeps it going after all ({ renew: true }).
export async function POST(req: Request) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  const body = await jsonBody(req);
  const renew = (body as { renew?: unknown } | null)?.renew;
  if (typeof renew !== "boolean") return answer({ error: "billing.badRequest" }, 400);
  const out = await setRenewal(userId, renew);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ cancelAtEnd: out.cancelAtEnd, endsAt: out.endsAt });
}
