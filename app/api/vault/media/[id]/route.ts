import { NextResponse } from "next/server";
import { VAULT_FILE_MAX_BYTES, deleteVaultMedia, putVaultMedia, readVaultMedia, vaultCaller } from "@/lib/server/vault";

// One sealed file of an imported chat. The chat it belongs to is named by ?chat=, and must be stored first.
const NO_STORE = { "cache-control": "no-store" };

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const caller = await vaultCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  const bytes = await readVaultMedia(caller.userId, (await params).id);
  if (!bytes) return NextResponse.json({ error: "vault.noFile" }, { status: 404, headers: NO_STORE });
  return new Response(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "application/octet-stream" }), { headers: { ...NO_STORE, "content-type": "application/octet-stream" } });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const caller = await vaultCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  const chat = new URL(req.url).searchParams.get("chat") ?? "";
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > VAULT_FILE_MAX_BYTES) return NextResponse.json({ error: "vault.tooLarge" }, { status: 413, headers: NO_STORE });
  const sealed = new Uint8Array(await req.arrayBuffer());
  const out = await putVaultMedia(caller.userId, chat, (await params).id, sealed);
  if (!out.ok) return NextResponse.json({ error: out.code }, { status: out.status, headers: NO_STORE });
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const caller = await vaultCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401 });
  const gone = await deleteVaultMedia(caller.userId, (await params).id);
  if (!gone) return NextResponse.json({ error: "vault.noFile" }, { status: 404, headers: NO_STORE });
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
