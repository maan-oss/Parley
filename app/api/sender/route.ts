import { jsonBody } from "@/lib/server/request";
import { currentUserId } from "@/lib/server/accounts";
import { requestFlags } from "@/lib/server/outreach";
import { takeTurn } from "@/lib/server/security";
import { fromOwnPage } from "@/lib/server/uploads";
import { failure } from "@/lib/i18n/errors";

// What a message request says about the person who sent it (lib/server/outreach.ts), asked again as the request is opened:
// the copy that came with the chat was worked out when it arrived, and someone writing to everyone they can find is seen
// more clearly an hour later. Only the person the request is for can ask, and only while it is a request. A route rather
// than a server action, so it never waits behind a message the page is sending.
export async function POST(request: Request) {
  if (!fromOwnPage(request) || request.headers.get("origin") === "null") return new Response(null, { status: 403 });
  const userId = await currentUserId();
  if (!userId) return Response.json(failure("session.signInAgain"), { headers: { "Cache-Control": "no-store" } });
  if (!takeTurn(`sender:${userId}`, 120, 60_000)) return Response.json(failure("billing.tooMany"), { status: 429 });
  let chatId = "";
  try {
    const body = (await jsonBody(request)) as { chatId?: unknown };
    chatId = typeof body.chatId === "string" && body.chatId.length <= 200 ? body.chatId : "";
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!chatId) return new Response(null, { status: 400 });
  return Response.json({ ok: true, sender: await requestFlags(userId, chatId) }, { headers: { "Cache-Control": "no-store" } });
}
