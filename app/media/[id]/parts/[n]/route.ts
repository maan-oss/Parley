import { currentUserId } from "@/lib/server/accounts";
import { fromOwnPage, partBytes, readExact, storePart, validUploadId, type Outcome } from "@/lib/server/uploads";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";

// One part of a file in parts (lib/e2e/chunks.ts): the sealed bytes as the body, Content-Type application/octet-stream.
// The body is read up to the part's exact stored length and no further, and a part of any other length is refused.
// Only the file's owner may send parts, and not once it is finished. Answers { ok } (with `complete` when this part finished
// the file) or a refusal, as the other uploads do.
function answer(body: { ok: true; complete?: true } | Failure, status: number): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

const STATUS: Partial<Record<ErrorCode, number>> = { "media.partWrongSize": 400, "media.uploadFinished": 409 };

export async function PUT(request: Request, { params }: { params: Promise<{ id: string; n: string }> }) {
  const viewer = await currentUserId();
  if (!viewer) return answer(failure("session.signInAgain"), 401);
  if (!fromOwnPage(request)) return answer(failure("sync.notAllowed"), 403);
  const { id, n } = await params;
  if (!validUploadId(id) || !/^\d{1,9}$/.test(n)) return answer(failure("media.fileType"), 400);
  const idx = Number(n);
  const type = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (type !== "application/octet-stream") return answer(failure("media.fileType"), 415);
  const want: Outcome<{ bytes: number }> = await partBytes(viewer, id, idx);
  if (!want.ok) return answer(want, want.code === "media.uploadFinished" ? 409 : 400);
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared !== want.bytes) return answer(failure("media.partWrongSize"), 400);
  const data = await readExact(request.body, want.bytes);
  if (!data) return answer(failure("media.partWrongSize"), 400);
  // ?finish=1: the part that completes the file finishes it (storePart).
  const out = await storePart(viewer, id, idx, data, new URL(request.url).searchParams.get("finish") === "1");
  return answer(out, out.ok ? 201 : (out.code && STATUS[out.code]) ?? 400);
}
