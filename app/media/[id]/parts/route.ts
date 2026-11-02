import { currentUserId } from "@/lib/server/accounts";
import { cancelChunked, fromOwnPage, listParts, validUploadId, type Outcome } from "@/lib/server/uploads";
import { failure } from "@/lib/i18n/errors";

function answer(body: object, status: number): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

// Which parts of a file in parts the server has received, so a send that stopped (a lost network, a reload, a browser
// closed and opened again) carries on from the next missing part. Only the file's owner may ask. Answers
// { ok, parts, have, complete, keptUntil }: the indexes it holds, whether the file is finished, and until when an
// unfinished one's parts are kept (a day after the last one arrived), as ms since 1970.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentUserId();
  if (!viewer) return answer(failure("session.signInAgain"), 401);
  const { id } = await params;
  const out: Outcome<{ parts: number; have: number[] }> = validUploadId(id) ? await listParts(viewer, id) : failure("media.fileType");
  return answer(out, out.ok ? 200 : 404);
}

// Cancel on a file still going up: its parts are cleared now, not after a day. Only its owner may, from Parley's own pages,
// and only while it is unfinished. Answers { ok } or a refusal.
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentUserId();
  if (!viewer) return answer(failure("session.signInAgain"), 401);
  if (!fromOwnPage(request)) return answer(failure("sync.notAllowed"), 403);
  const { id } = await params;
  if (!validUploadId(id)) return answer(failure("media.fileType"), 400);
  const out = await cancelChunked(viewer, id);
  return answer(out, out.ok ? 200 : out.code === "media.uploadFinished" ? 409 : 404);
}
