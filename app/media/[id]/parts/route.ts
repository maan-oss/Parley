import { readLimited } from "@/lib/server/request";
import { currentUserId } from "@/lib/server/accounts";
import { cancelChunked, fromOwnPage, listParts, startAndList, validUploadId, type Outcome } from "@/lib/server/uploads";
import { isGuestId } from "@/lib/server/guests";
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

// Starts a file in parts, or finds it started, and answers what GET does, in one request (lib/server/uploads.ts startAndList):
// a send's first step, which otherwise took a start and then a look. Body { size, purpose?: "message", finish?: true }; with
// `finish`, a file whose parts all went up ahead is finished here. Only from Parley's own pages, by a signed-in person.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentUserId();
  if (!viewer || isGuestId(viewer)) return answer(failure("session.signInAgain"), 401);
  if (!fromOwnPage(request)) return answer(failure("sync.notAllowed"), 403);
  const { id } = await params;
  if (!validUploadId(id)) return answer(failure("media.fileType"), 400);
  let body: { size?: unknown; purpose?: unknown; finish?: unknown };
  try {
    const text = await readLimited(request, 1024);
    if (text === null) return answer(failure("media.fileType"), 413);
    body = JSON.parse(text) as typeof body;
  } catch {
    return answer(failure("media.fileType"), 400);
  }
  const out = await startAndList(viewer, id, Number(body.size), body.purpose === "message" ? "message" : undefined, body.finish === true);
  return answer(out, out.ok ? 200 : 400);
}
