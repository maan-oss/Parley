import { allow } from "@/lib/server/limits";
import { currentUserId } from "@/lib/server/accounts";
import { portalFor } from "@/lib/server/billing";
import { answer, sameOrigin } from "@/lib/server/request";
import { NextResponse } from "next/server";

// Opens Stripe's Billing Portal for this account: change the card, see invoices, or cancel.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  if (!allow("billing", userId)) return answer({ error: "billing.tooMany" }, 429);
  const out = await portalFor(userId);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ url: out.url });
}
