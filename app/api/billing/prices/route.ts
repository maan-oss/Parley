import { publicPrices } from "@/lib/server/billing";
import { connection, NextResponse } from "next/server";

// The Plus prices Stripe reports, in the smallest unit of their currency. Public, and shared for five minutes.
export async function GET() {
  // Rendered per request, never at build time: the prices depend on the server's configuration and on Stripe.
  await connection();
  let prices: Awaited<ReturnType<typeof publicPrices>> = null;
  try {
    prices = await publicPrices();
  } catch (err) {
    console.error("billing: prices route", err instanceof Error ? err.message : "");
  }
  return NextResponse.json(prices ?? { unavailable: true }, { headers: { "cache-control": "public, max-age=300" } });
}
