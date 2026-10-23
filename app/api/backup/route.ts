import { NextResponse } from "next/server";
import { backupCaller, backupStatus, patchBackupSettings, removeBackups, startBackup } from "@/lib/server/cloud-backup";

// The account's chat backup (lib/server/cloud-backup.ts): what there is (GET), a new one started (POST), its settings (PATCH),
// and turning it off (DELETE). Signed-in sessions only, never cached.
const NO_STORE = { "cache-control": "no-store" };
const unauthorised = () => NextResponse.json({ error: "session.signInAgain" }, { status: 401, headers: NO_STORE });

async function bodyOf(req: Request): Promise<unknown> {
  if (Number(req.headers.get("content-length") ?? "0") > 16_384) return null;
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export async function GET() {
  const caller = await backupCaller();
  if (!caller) return unauthorised();
  return NextResponse.json(await backupStatus(caller), { headers: NO_STORE });
}

export async function POST(req: Request) {
  const caller = await backupCaller();
  if (!caller) return unauthorised();
  const out = await startBackup(caller, await bodyOf(req));
  if (!out.ok) return NextResponse.json({ error: out.code }, { status: out.status, headers: NO_STORE });
  return NextResponse.json({ id: out.id }, { headers: NO_STORE });
}

export async function PATCH(req: Request) {
  const caller = await backupCaller();
  if (!caller) return unauthorised();
  const out = await patchBackupSettings(caller, await bodyOf(req));
  if (!out.ok) return NextResponse.json({ error: out.code }, { status: out.status, headers: NO_STORE });
  return NextResponse.json({ settings: out.settings }, { headers: NO_STORE });
}

export async function DELETE() {
  const caller = await backupCaller();
  if (!caller) return unauthorised();
  await removeBackups(caller.userId);
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
