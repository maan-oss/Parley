import { NextResponse } from "next/server";
import { claimVault, vaultCaller } from "@/lib/server/vault";

// Makes the account's vault, when there is none yet. Answers claimed: false when another device made it first.
export async function POST() {
  const caller = await vaultCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  return NextResponse.json({ claimed: await claimVault(caller.userId, caller.deviceId) }, { headers: { "cache-control": "no-store" } });
}
