import { allow } from "@/lib/server/limits";
import { jsonBody } from "@/lib/server/request";
import { sessionForCheckIn } from "@/lib/server/accounts";
import { setTyping } from "@/lib/server/engine";
import { chatGuestOf, isGuestId } from "@/lib/server/guests";
import { fromOwnPage } from "@/lib/server/uploads";
import { TYPING_KINDS, type TypingKind } from "@/lib/protocol";

const KINDS: readonly TypingKind[] = TYPING_KINDS;

// "Typing…" and "Recording…": a hint the box sends every few seconds while it lasts, and once when it stops. It comes
// here rather than as a server action because the browser runs server actions one at a time, so a hint still on its way
// would hold up the message sent after it. Only the chat and the kind come in, never what is being typed. The session is
// read the way check-ins read it (cached for a minute), since this is asked for often.
export async function POST(request: Request) {
  if (!fromOwnPage(request)) return new Response(null, { status: 403 });
  const session = await sessionForCheckIn();
  if (!session) return new Response(null, { status: 401 });
  // A guest types only in their one chat (a guest chat from a contact link); a call's guest not at all.
  const guestChat = isGuestId(session.userId) ? await chatGuestOf(session.userId) : null;
  if (isGuestId(session.userId) && !guestChat) return new Response(null, { status: 401 });
  let body: { chatId?: unknown; kind?: unknown; seq?: unknown };
  try {
    body = ((await jsonBody(request)) ?? {}) as typeof body;
    if (!allow("typing", session.userId)) return new Response(null, { status: 429 });
  } catch {
    return new Response(null, { status: 400 });
  }
  if (guestChat && body.chatId !== guestChat.chatId) return new Response(null, { status: 403 });
  if (typeof body.chatId !== "string" || body.chatId.length > 200) return new Response(null, { status: 400 });
  const kind = KINDS.find((k) => k === body.kind) ?? null;
  // Each hint's place in the order its tab sent them, so one overtaken on the way is dropped (engine.ts setTyping).
  const seq = typeof body.seq === "number" && Number.isSafeInteger(body.seq) && body.seq > 0 ? body.seq : undefined;
  await setTyping(session.userId, body.chatId, kind, seq);
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
