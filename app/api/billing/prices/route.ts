import { publicPrices } from "@/lib/server/billing";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// The Plus prices Stripe reports, in the smallest unit of their currency. Public, and shared for five minutes.
export async function GET() {
  let prices: Awaited<ReturnType<typeof publicPrices>> = null;
  try {
    prices = await publicPrices();
  } catch (err) {
    console.error("billing: prices route", err instanceof Error ? err.message : "");
  }
  return NextResponse.json(prices ?? { unavailable: true }, { headers: { "cache-control": "public, max-age=300" } });
}
