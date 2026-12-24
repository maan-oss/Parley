import { allow } from "@/lib/server/limits";
import { currentUserId } from "@/lib/server/accounts";
import { syncCheckout } from "@/lib/server/billing";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { NextResponse } from "next/server";

// Called by the success page with the checkout session id Stripe sent back. Checked with Stripe, for this account only.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  if (!allow("billing", userId)) return answer({ error: "billing.tooMany" }, 429);
  const session = (await jsonBody(req) as { session?: unknown } | null)?.session;
  if (typeof session !== "string") return answer({ error: "billing.sessionInvalid" }, 400);
  const out = await syncCheckout(userId, session);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ plus: out.plus, pending: out.pending });
}
