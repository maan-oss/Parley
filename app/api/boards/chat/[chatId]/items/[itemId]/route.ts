import { allow } from "@/lib/server/limits";
import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { changeBoardItem, removeBoardItem } from "@/lib/server/boards";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { BOARD_BODY_MAX, BOARD_STATE_MAX } from "@/lib/board-rules";

async function viewer(): Promise<string | null> {
  const id = await currentUserId();
  return id && !isGuestId(id) ? id : null;
}

// A thing on a board changed: its words, the ticks on a list, or pinned to the top (lib/server/boards.ts says who may).
export async function PUT(req: Request, { params }: { params: Promise<{ chatId: string; itemId: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  if (!allow("board", me)) return answer({ error: "billing.tooMany" }, 429);
  const { chatId, itemId } = await params;
  const body = (await jsonBody(req, BOARD_BODY_MAX + BOARD_STATE_MAX + 512)) as { body?: unknown; state?: unknown; pinned?: unknown } | null;
  if (!body) return answer({ error: "network" }, 400);
  const out = await changeBoardItem(chatId, itemId, me, body);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer(out.value);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ chatId: string; itemId: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await viewer();
  if (!me) return answer({ error: "session.signInAgain" }, 401);
  if (!allow("board", me)) return answer({ error: "billing.tooMany" }, 429);
  const { chatId, itemId } = await params;
  const out = await removeBoardItem(chatId, itemId, me);
  if (!out.ok) return answer({ error: out.code }, out.status);
  return answer(out.value);
}
