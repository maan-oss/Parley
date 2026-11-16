import { NextResponse } from "next/server";
import { currentSession } from "@/lib/server/accounts";
import { vaultCaller, vaultState } from "@/lib/server/vault";

// What this device needs to know about the account's imported chats (lib/e2e/vault.ts). Read-only, and never cached.
export async function GET() {
  const caller = await vaultCaller();
  if (!caller) {
    // Signed in, but this browser hasn't registered its device yet (a new account's first seconds). That is not an error, so
    // it isn't answered as one: the sync stops quietly and runs again once the stream connects.
    if (await currentSession()) return NextResponse.json({ device: false }, { headers: { "cache-control": "no-store" } });
    return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  }
  return NextResponse.json(await vaultState(caller.userId, caller.deviceId), { headers: { "cache-control": "no-store" } });
}
