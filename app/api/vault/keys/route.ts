import { NextResponse } from "next/server";
import { grantVault, vaultCaller } from "@/lib/server/vault";

// Sends the vault key to devices of the account that don't have it yet. Body: { cipher, to: [deviceId, ...] }.
export async function PUT(req: Request) {
  const caller = await vaultCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  let body: { cipher?: unknown; to?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "e2e.badKeys" }, { status: 400 });
  }
  if (typeof body.cipher !== "string" || !Array.isArray(body.to) || body.to.some((x) => typeof x !== "string")) {
    return NextResponse.json({ error: "e2e.badKeys" }, { status: 400 });
  }
  const out = await grantVault(caller.userId, caller.deviceId, body.cipher, body.to as string[]);
  if (!out.ok) return NextResponse.json({ error: out.code }, { status: out.status });
  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
