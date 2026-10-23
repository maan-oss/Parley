import { NextResponse } from "next/server";
import { BACKUP_PART_MAX, backupCaller, putBackupPart, readBackupPart } from "@/lib/server/cloud-backup";

// One sealed part of a backup: sent while the backup is made (PUT), read back for a restore (GET). The bytes are sealed in the
// browser; the server stores and returns them as they are.
const NO_STORE = { "cache-control": "no-store" };

function indexOf(raw: string): number {
  return /^[0-9]{1,6}$/.test(raw) ? Number(raw) : -1;
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  const caller = await backupCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401, headers: NO_STORE });
  const { id, n } = await params;
  const out = await readBackupPart(caller, id, indexOf(n));
  if (!(out instanceof Uint8Array)) return NextResponse.json({ error: out.code }, { status: out.status, headers: NO_STORE });
  return new Response(new Blob([out as Uint8Array<ArrayBuffer>], { type: "application/octet-stream" }), {
    headers: { ...NO_STORE, "content-type": "application/octet-stream", "content-length": String(out.byteLength) },
  });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  const caller = await backupCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401, headers: NO_STORE });
  if (Number(req.headers.get("content-length") ?? "0") > BACKUP_PART_MAX) return NextResponse.json({ error: "cloudBackup.tooLarge" }, { status: 413, headers: NO_STORE });
  const bytes = new Uint8Array(await req.arrayBuffer());
  const { id, n } = await params;
  const out = await putBackupPart(caller, id, indexOf(n), bytes);
  if (!out.ok) return NextResponse.json({ error: out.code }, { status: out.status, headers: NO_STORE });
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
