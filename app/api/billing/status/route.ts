import { currentUserId } from "@/lib/server/accounts";
import { statusFor } from "@/lib/server/billing";
import { answer, NO_STORE } from "@/lib/server/request";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Whether this account has Parley Plus, and what it has (signed-in only, never cached).
export async function GET() {
  const userId = await currentUserId();
  if (!userId) return NextResponse.json({ error: "session.signInAgain" }, { status: 401, headers: NO_STORE });
  return answer(await statusFor(userId));
}
