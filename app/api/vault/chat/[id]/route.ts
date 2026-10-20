import { NextResponse } from "next/server";
import { VAULT_CHAT_MAX_BYTES, deleteVaultChat, putVaultChat, readVaultChat, vaultCaller } from "@/lib/server/vault";

// One imported chat's sealed document. Read, stored, or removed by any device of its account.
const NO_STORE = { "cache-control": "no-store" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const caller = await vaultCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  const bytes = await readVaultChat(caller.userId, (await params).id);
  if (!bytes) return NextResponse.json({ error: "vault.noChat" }, { status: 404, headers: NO_STORE });
  return new Response(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "text/plain" }), { headers: { ...NO_STORE, "content-type": "text/plain; charset=utf-8" } });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const caller = await vaultCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > VAULT_CHAT_MAX_BYTES) return NextResponse.json({ error: "vault.tooLarge" }, { status: 413, headers: NO_STORE });
  const sealed = new Uint8Array(await req.arrayBuffer());
  const out = await putVaultChat(caller.userId, (await params).id, sealed);
  if (!out.ok) return NextResponse.json({ error: out.code }, { status: out.status, headers: NO_STORE });
  return NextResponse.json({ rev: out.rev }, { headers: NO_STORE });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const caller = await vaultCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  const gone = await deleteVaultChat(caller.userId, (await params).id);
  if (!gone) return NextResponse.json({ error: "vault.noChat" }, { status: 404, headers: NO_STORE });
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
