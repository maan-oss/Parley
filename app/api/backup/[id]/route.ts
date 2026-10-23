import { NextResponse } from "next/server";
import { abortBackup, backupCaller, finishBackup } from "@/lib/server/cloud-backup";

// One backup on its way: finished once every part is in (POST), or dropped (DELETE).
const NO_STORE = { "cache-control": "no-store" };

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const caller = await backupCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401, headers: NO_STORE });
  let body: unknown = null;
  try {
    body = await req.json();
  } catch {
    // Refused below.
  }
  const out = await finishBackup(caller, (await params).id, body);
  if (!out.ok) return NextResponse.json({ error: out.code }, { status: out.status, headers: NO_STORE });
  return NextResponse.json({ backup: out.backup }, { headers: NO_STORE });
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const caller = await backupCaller();
  if (!caller) return NextResponse.json({ error: "session.signInAgain" }, { status: 401, headers: NO_STORE });
  const gone = await abortBackup(caller, (await params).id);
  return NextResponse.json({ ok: gone }, { status: gone ? 200 : 404, headers: NO_STORE });
}
