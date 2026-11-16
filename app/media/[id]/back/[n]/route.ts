import { currentUserId } from "@/lib/server/accounts";
import { fromOwnPage, readExact, validUploadId } from "@/lib/server/uploads";
import { backBytes, storeBack } from "@/lib/server/file-supply";
import { failure, type Failure } from "@/lib/i18n/errors";

// One part of a message's file whose bytes have left the server, sent back by a device that kept it (lib/server/file-supply.ts).
// The body is the part's sealed bytes, exactly as first sent: read up to the part's length and no further, and checked
// against the hash kept when it was first sent. Answers { ok, whole } or a refusal, as the other uploads do.
function answer(body: { ok: true; whole?: boolean } | Failure, status: number): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  const viewer = await currentUserId();
  if (!viewer) return answer(failure("session.signInAgain"), 401);
  if (!fromOwnPage(request)) return answer(failure("sync.notAllowed"), 403);
  const { id, n } = await params;
  if (!validUploadId(id) || !/^\d{1,9}$/.test(n)) return answer(failure("media.fileType"), 400);
  const type = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (type !== "application/octet-stream") return answer(failure("media.fileType"), 415);
  const idx = Number(n);
  const bytes = await backBytes(id, idx);
  if (bytes === "whole") return answer({ ok: true, whole: true }, 200);
  if (bytes === null) return answer(failure("media.fileGone"), 404);
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared !== bytes) return answer(failure("media.partWrongSize"), 400);
  const data = await readExact(request.body, bytes);
  if (!data) return answer(failure("media.partWrongSize"), 400);
  const out = await storeBack(viewer, id, idx, data);
  return answer(out, out.ok ? 201 : 400);
}
