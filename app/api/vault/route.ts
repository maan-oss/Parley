import { NextResponse } from "next/server";
import { vaultCaller, vaultState } from "@/lib/server/vault";

// What this device needs to know about the account's imported chats (lib/e2e/vault.ts). Read-only, and never cached.
export async function GET() {
  const caller = await vaultCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  return NextResponse.json(await vaultState(caller.userId, caller.deviceId), { headers: { "cache-control": "no-store" } });
}
