import { handleWebhook } from "@/lib/server/billing";
import { NO_STORE, readLimited } from "@/lib/server/request";
import { WEBHOOK_MAX_BYTES } from "@/lib/server/stripe-signature";
import { NextResponse } from "next/server";

// Stripe's events. No session and no origin: the signature is the only check, over the exact bytes sent (lib/server/billing.ts).
export async function POST(req: Request) {
  const raw = await readLimited(req, WEBHOOK_MAX_BYTES);
  if (raw === null) return new NextResponse(null, { status: 413, headers: NO_STORE });
  const status = await handleWebhook(raw, req.headers.get("stripe-signature"));
  return new NextResponse(null, { status, headers: NO_STORE });
}
