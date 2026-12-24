import { currentUserId } from "@/lib/server/accounts";
import { commitOp } from "@/lib/server/engine";
import { chatGuestOf, guestMay, isGuestId } from "@/lib/server/guests";
import { allowChange } from "@/lib/server/limits";
import { readLimited } from "@/lib/server/request";
import { fromOwnPage } from "@/lib/server/uploads";
import { failure } from "@/lib/i18n/errors";
import type { Op } from "@/lib/ops";

// A change sent straight to the server (components/parley/commit-route.ts): a message, a reaction, a chat archived, anything the
// page commits. The same work as the commit action in app/actions.ts, without what a server action costs on the way: the
// browser sends actions one at a time, so a message waited behind a sync or a typing note, and the answer came back only
// after Next had made the page's response around it (the sender's tick a tenth of a second late).
// The body is the op as the page sealed it and the tab's id, as JSON. As large as an action may be (next.config.ts).
const MAX_BODY = 13 * 1024 * 1024;

export async function POST(request: Request) {
  // Only Parley's own pages: not another site, and not a page with no origin (a website open in the Parley browser).
  if (!fromOwnPage(request) || request.headers.get("origin") === "null") return new Response(null, { status: 403 });
  if (!(request.headers.get("content-type") ?? "").startsWith("application/json")) return new Response(null, { status: 415 });
  const userId = await currentUserId();
  if (!userId) return Response.json(failure("session.signInAgain"), { headers: { "Cache-Control": "no-store" } });
  // A guest in a chat from a contact link writes in that chat only, and only words (lib/server/guests.ts guestMay); a call's
  // guest commits nothing.
  const guestChat = isGuestId(userId) ? await chatGuestOf(userId) : null;
  if (isGuestId(userId) && !guestChat) return Response.json(failure("session.signInAgain"), { headers: { "Cache-Control": "no-store" } });
  let body: { op?: unknown; clientId?: unknown };
  try {
    const text = await readLimited(request, MAX_BODY);
    if (text === null) return new Response(null, { status: 413 });
    body = JSON.parse(text) as typeof body;
  } catch {
    return new Response(null, { status: 400 });
  }
  const op = body.op as Op | undefined;
  if (!op || typeof op !== "object" || typeof (op as { type?: unknown }).type !== "string") return new Response(null, { status: 400 });
  if (guestChat && !guestMay(op as unknown as { type: string } & Record<string, unknown>, guestChat.chatId)) return Response.json(failure("chats.guestLimited"), { headers: { "Cache-Control": "no-store" } });
  if (!allowChange(userId, op as { type?: unknown })) return new Response(null, { status: 429, headers: { "Retry-After": "20" } });
  const clientId = typeof body.clientId === "string" ? body.clientId.slice(0, 100) : "";
  const out = await commitOp(userId, op, clientId);
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
}
