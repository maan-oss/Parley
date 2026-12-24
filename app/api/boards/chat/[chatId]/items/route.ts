import { allow } from "@/lib/server/limits";
import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { addBoardItem } from "@/lib/server/boards";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { BOARD_BODY_MAX } from "@/lib/board-rules";

// Something added to a group's board, sealed with the board's key (lib/server/boards.ts).
export async function POST(req: Request, { params }: { params: Promise<{ chatId: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await currentUserId();
  if (!me || isGuestId(me)) return answer({ error: "session.signInAgain" }, 401);
  if (!allow("board", me)) return answer({ error: "billing.tooMany" }, 429);
  const { chatId } = await params;
  const body = (await jsonBody(req, BOARD_BODY_MAX + 256)) as { body?: unknown } | null;
  if (!body) return answer({ error: "network" }, 400);
  const out = await addBoardItem(chatId, me, body.body);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer(out.value);
}
