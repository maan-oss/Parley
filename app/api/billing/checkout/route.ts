import { currentUserId } from "@/lib/server/accounts";
import { startCheckout } from "@/lib/server/billing";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { isInterval } from "@/lib/billing-rules";
import { NextResponse } from "next/server";

// Starts a Plus subscription: the person chooses monthly or yearly, and the server answers with Stripe's checkout page.
// The browser then goes there (a full-page visit, not a popup).
export async function POST(req: Request) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  const body = await jsonBody(req);
  const plan = (body as { plan?: unknown } | null)?.plan;
  if (!isInterval(plan)) return answer({ error: "billing.badRequest" }, 400);
  const out = await startCheckout(userId, plan);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer({ url: out.url });
}
