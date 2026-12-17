import { gunzipSync } from "node:zlib";
import { currentSession } from "@/lib/server/accounts";
import { markDeliveredFor } from "@/lib/server/engine";
import { chatGuestOf, isGuestId } from "@/lib/server/guests";
import { takeTurn } from "@/lib/server/security";
import { readHave, syncFor } from "@/lib/server/sync";
import { fromOwnPage } from "@/lib/server/uploads";
import { SYNC_VERSION } from "@/lib/sync";

// Delta sync (lib/sync.ts): a browser with a copy of Parley on the device asks what changed since it last synced. A route
// of its own rather than a server action: the browser runs server actions one at a time, and a sync shouldn't wait behind
// a message that is sending (or hold one up). The request may come gzipped, since its list of hashes is most of its size.
// 401 means the session is over: the browser clears its copy and goes to the sign-in page.
const MAX_BODY = 4 * 1024 * 1024;

export async function POST(request: Request) {
  if (!fromOwnPage(request)) return new Response(null, { status: 403 });
  const session = await currentSession();
  // A call's guest has nothing to sync; a guest in a chat from a contact link has that chat.
  if (!session || (isGuestId(session.userId) && !(await chatGuestOf(session.userId)))) return new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } });
  // The account the page belongs to. Another tab may have switched this browser to another account since (lib/server/wallet.ts):
  // that account's changes are never handed to a page of this one (409), which loads again instead.
  const as = request.headers.get("x-parley-account");
  if (as && as !== session.userId) return new Response(null, { status: 409, headers: { "Cache-Control": "no-store" } });
  if (!takeTurn(`sync:${session.userId}`, 120, 60_000)) return new Response(null, { status: 429, headers: { "Retry-After": "30" } });
  let body: { v?: unknown; cursor?: unknown; have?: unknown };
  try {
    const raw = Buffer.from(await request.arrayBuffer());
    if (raw.byteLength > MAX_BODY) return new Response(null, { status: 413 });
    const text = request.headers.get("content-encoding") === "gzip" ? gunzipSync(raw, { maxOutputLength: MAX_BODY * 4 }).toString("utf8") : raw.toString("utf8");
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const have = readHave(body.have);
  // A browser speaking another version of sync loads everything instead.
  if (body.v !== SYNC_VERSION || !have) return Response.json({ v: SYNC_VERSION, cursor: "", reset: true }, { headers: { "Cache-Control": "no-store" } });
  const delta = await syncFor(session.userId, body.cursor, have);
  if (!delta) return new Response(null, { status: 401, headers: { "Cache-Control": "no-store" } });
  // A device that synced has the messages: their senders get the second tick now, as they do when a stream opens. This is
  // also how a phone that only woke for an alert (lib/alert-view.ts reads through here) says they arrived, so a message to
  // someone whose app is closed no longer sits on one tick until they open it.
  void markDeliveredFor(session.userId).catch((err: unknown) => console.error("sync: marking delivered failed", err));
  return Response.json(delta, { headers: { "Cache-Control": "no-store" } });
}
