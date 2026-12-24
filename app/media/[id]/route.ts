import { allowUpload } from "@/lib/server/limits";
import { currentUserId } from "@/lib/server/accounts";
import { visibleTo } from "@/lib/server/contacts";
import { one } from "@/lib/server/pg";
import { docPrivacy } from "@/lib/server/docs";
import { statusMediaAllowed } from "@/lib/server/statuses";
import { isMember } from "@/lib/server/engine";
import { claimServe, viewOnceAccess } from "@/lib/server/view-once";
import { SINGLE_UPLOAD_BYTES, chunkedFile, fromOwnPage, readCapped, storeUpload, streamSealed, tooBig, uploadType, validUploadId, type ChunkedFile } from "@/lib/server/uploads";
import { blobKey, readBlob, readBlobRange } from "@/lib/server/blobs";
import { noteRead } from "@/lib/server/cold-media";
import { sealedBytes } from "@/lib/e2e/chunks";
import { failure, type Failure } from "@/lib/i18n/errors";

// A profile photo follows its owner's privacy choice, and a group photo is for the people in the group
// (or holding its invite link, whose preview shows it). Status files are checked below. Other files are
// served to anyone signed in.
async function photoAllowed(viewer: string, id: string): Promise<boolean> {
  const owner = await one<{ id: string }>("SELECT id FROM users WHERE photo = ? OR banner = ?", [id, id]);
  if (owner && !(await visibleTo((await docPrivacy(owner.id)).photo, owner.id, viewer))) return false;
  // A channel's post picture is for its owner and followers only.
  const post = await one<{ channel_id: string }>("SELECT channel_id FROM channel_posts WHERE media = ?", [id]);
  if (post) {
    const allowed = await one(
      "SELECT 1 FROM channels c WHERE c.id = ? AND (c.owner_id = ? OR EXISTS (SELECT 1 FROM channel_follows f WHERE f.channel_id = c.id AND f.user_id = ?))",
      [post.channel_id, viewer, viewer],
    );
    if (!allowed) return false;
  }
  // A picture on a channel post that hasn't gone out yet is for the channel's owner and admins only.
  const booked = await one<{ channel_id: string }>("SELECT channel_id FROM channel_scheduled WHERE media = ?", [id]);
  if (booked) {
    const allowed = await one(
      "SELECT 1 FROM channels c WHERE c.id = ? AND (c.owner_id = ? OR EXISTS (SELECT 1 FROM channel_admins a WHERE a.channel_id = c.id AND a.user_id = ?))",
      [booked.channel_id, viewer, viewer],
    );
    if (!allowed) return false;
  }
  // A channel's own picture is seen by anyone who can see the channel (its name is, by anyone with its address).
  const chat = await one<{ id: string }>("SELECT id FROM chats WHERE photo = ?", [id]);
  if (chat) {
    const member = await one("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?", [chat.id, viewer]);
    const invite = await one("SELECT 1 FROM invites WHERE chat_id = ?", [chat.id]);
    if (!member && !invite) return false;
  }
  return true;
}

// Pictures, video and sound open in the page; any other file is downloaded, so a document can't run in Parley's own page.
function disposition(mime: string): Record<string, string> {
  return /^(image|video|audio)\//.test(mime) ? {} : { "Content-Disposition": "attachment" };
}

// A file opened on its own (its address typed or followed) is a sandboxed document that can run nothing, whatever is in it,
// as the service worker serves it too (public/sw-core.js). A PDF is left out: the browser's PDF viewer doesn't run sandboxed.
function sandbox(mime: string): Record<string, string> {
  return mime === "application/pdf" ? {} : { "Content-Security-Policy": "sandbox; default-src 'none'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'unsafe-inline'" };
}

function common(mime: string) {
  return {
    "Content-Type": mime,
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
    ...disposition(mime),
    ...sandbox(mime),
  };
}

// The bytes a request asks for: the whole file, or one byte range of it ("unsatisfiable" when the range is past its end).
type Span = { start: number; end: number; partial: boolean };
function spanOf(header: string | null, size: number): Span | "unsatisfiable" {
  const range = /^bytes=(\d*)-(\d*)$/.exec(header ?? "");
  if (!range || (range[1] === "" && range[2] === "")) return { start: 0, end: size - 1, partial: false };
  let start: number;
  let end: number;
  if (range[1] === "") {
    // Suffix range: the last N bytes.
    start = Math.max(0, size - Number(range[2]));
    end = size - 1;
  } else {
    start = Number(range[1]);
    end = range[2] === "" ? size - 1 : Math.min(Number(range[2]), size - 1);
  }
  if (start >= size || start > end) return "unsatisfiable";
  return { start, end, partial: true };
}

// A file in parts is served as the ciphertext it is stored as (the server holds no key). The service worker opens it
// (public/sw-core.js), asking for the byte ranges of the parts it needs. Parts are read one at a time as the body goes out.
function serveChunked(request: Request, id: string, file: ChunkedFile): Response {
  if (!file.complete) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  // A message's file whose bytes have left the server (lib/server/file-supply.ts). Not a refusal: a device that kept the file
  // goes on opening its own copy, and one that didn't asks the chat for it (public/sw-core.js).
  if (file.gone_at !== null && file.gone_at !== undefined) {
    return Response.json({ gone: true }, { status: 202, headers: { "Cache-Control": "no-store", "X-Parley-Gone": "1" } });
  }
  const total = sealedBytes(file.size);
  const span = spanOf(request.headers.get("range"), total);
  if (span === "unsatisfiable") return new Response(null, { status: 416, headers: { ...common("application/octet-stream"), "Content-Range": `bytes */${total}` } });
  const headers: Record<string, string> = { ...common("application/octet-stream"), "Content-Length": String(span.end - span.start + 1) };
  if (span.partial) headers["Content-Range"] = `bytes ${span.start}-${span.end}/${total}`;
  return new Response(streamSealed(id, span.start, span.end), { status: span.partial ? 206 : 200, headers });
}

// Files are served only to signed-in people. Ids are random, so they can't be guessed.
// Byte ranges are honoured so video can seek and play on Safari and iOS.
// A view once photo or video goes to its sender, and to each other person in the chat exactly once: in the
// minute after they open it (lib/server/view-once.ts), whole, never cached. Every later request is refused,
// after a reload or from another device too.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentUserId();
  if (!viewer) return new Response("Sign in first.", { status: 401 });
  const { id } = await params;
  if (!(await photoAllowed(viewer, id))) return new Response("Not found", { status: 404 });
  // A status update's photo, clip or still frame follows the update: only people who may see it, while it lasts.
  if ((await statusMediaAllowed(viewer, id)) === false) return new Response("Not found", { status: 404 });
  const once = await viewOnceAccess(viewer, id, isMember);
  if (once === "refused") return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
  // Read lately, so it stays in the main store (lib/server/cold-media.ts). Not waited for.
  void noteRead(id);
  const file = await chunkedFile(id);
  if (file) return serveChunked(request, id, file);
  const row = await one<{ mime: string; size: number }>("SELECT mime, size FROM media WHERE id = ?", [id]);
  if (!row) return new Response("Not found", { status: 404 });
  if (once !== null) {
    if (once === "once" && !(await claimServe(id, viewer))) return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
    const whole = await readBlob(blobKey(id));
    if (!whole) return new Response("Not found", { status: 404 });
    return new Response(new Uint8Array(whole), {
      headers: { "Content-Type": row.mime, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Length": String(whole.byteLength), ...disposition(row.mime), ...sandbox(row.mime) },
    });
  }

  const size = row.size;
  const span = spanOf(request.headers.get("range"), size);
  if (span === "unsatisfiable") return new Response(null, { status: 416, headers: { ...common(row.mime), "Content-Range": `bytes */${size}` } });
  const bytes = await readBlobRange(blobKey(id), span.start, span.end);
  if (!bytes) return new Response("Not found", { status: 404 });
  if (span.partial) {
    return new Response(new Uint8Array(bytes), {
      status: 206,
      headers: { ...common(row.mime), "Content-Range": `bytes ${span.start}-${span.end}/${size}`, "Content-Length": String(span.end - span.start + 1) },
    });
  }
  return new Response(new Uint8Array(bytes), { headers: { ...common(row.mime), "Content-Length": String(size) } });
}

function answer(body: { ok: true } | Failure, status: number): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

// Uploading one file in one request (view once files, and the profile and status photos): the bytes themselves as the
// body (not text, not a form), its type in Content-Type, and a fresh random id in the address. The browser shows the
// upload's progress as it goes. Signed-in people only, from Parley's own pages. Over 12 MB is refused before anything is
// stored, from Content-Length when the browser gives it and otherwise as soon as the body runs over. Larger files go in
// parts (app/media/[id]/parts). Answers with the same { ok } or refusal as an action.
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const viewer = await currentUserId();
  if (!viewer) return answer(failure("session.signInAgain"), 401);
  if (!fromOwnPage(request)) return answer(failure("sync.notAllowed"), 403);
  const { id } = await params;
  if (!validUploadId(id)) return answer(failure("media.fileType"), 400);
  const type = uploadType(request.headers.get("content-type"));
  if (!type) return answer(failure("media.fileType"), 415);
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > SINGLE_UPLOAD_BYTES) return answer(tooBig(SINGLE_UPLOAD_BYTES), 413);
  const data = await readCapped(request.body, SINGLE_UPLOAD_BYTES);
  if (data === "too-big") return answer(tooBig(SINGLE_UPLOAD_BYTES), 413);
  if (!allowUpload(viewer, data.byteLength)) return answer(failure("channels.tooMany"), 429);
  const out = await storeUpload(viewer, id, type, data);
  return answer(out, out.ok ? 201 : 400);
}
