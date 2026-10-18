import { currentUserId } from "@/lib/server/accounts";
import { listParts, validUploadId, type Outcome } from "@/lib/server/uploads";
import { failure } from "@/lib/i18n/errors";

// Which parts of a file in parts the server has received, so an upload that stopped resends only what's missing.
// Only the file's owner may ask. Answers { ok, parts, have } with the indexes it holds.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentUserId();
  if (!viewer) return Response.json(failure("session.signInAgain"), { status: 401, headers: { "Cache-Control": "no-store" } });
  const { id } = await params;
  const out: Outcome<{ parts: number; have: number[] }> = validUploadId(id) ? await listParts(viewer, id) : failure("media.fileType");
  return Response.json(out, { status: out.ok ? 200 : 404, headers: { "Cache-Control": "no-store" } });
}
