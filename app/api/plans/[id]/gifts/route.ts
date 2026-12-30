import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { giveGift, guestResponder, removeGift, replyGift } from "@/lib/server/plans";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { clientAddress, takeTurn } from "@/lib/server/security";
import { PLAN_NOTE_MAX } from "@/lib/plan-rules";
import { GIFT_SEALED_MAX } from "@/lib/plan-gifts";

// Someone signed in gives as themselves; anyone else as the guest token their browser keeps, as they answer (../answer).
async function giver(guest: unknown): Promise<{ who: string; userId: string | null } | null> {
  const id = await currentUserId();
  const userId = id && !isGuestId(id) ? id : null;
  const who = userId ?? guestResponder(guest);
  return who ? { who, userId } : null;
}

// An envelope, sealed by whoever gives it (lib/plan-gifts.ts). A wedding's guests share the venue's address, so the limit that counts is
// each one's own (GIFTS_EACH, in giveGift).
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  if (!takeTurn(`plan:gift:${clientAddress(req.headers)}`, 400, 10 * 60_000)) return answer({ error: "billing.tooMany" }, 429);
  const { id } = await params;
  const body = (await jsonBody(req, GIFT_SEALED_MAX + PLAN_NOTE_MAX + 512)) as { sealed?: unknown; guest?: unknown; note?: unknown } | null;
  const by = body && (await giver(body.guest));
  if (!by) return answer({ error: "network" }, 400);
  const out = await giveGift(id, by.who, by.userId, body.sealed, body.note);
  return out.ok ? answer(out.value) : answer({ error: out.code }, out.status);
}

// The plan's maker opens it, ticks it as received, or writes back.
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await currentUserId();
  if (!me || isGuestId(me)) return answer({ error: "session.signInAgain" }, 401);
  const { id } = await params;
  const body = (await jsonBody(req, GIFT_SEALED_MAX + 512)) as { gift?: unknown; reply?: unknown } | null;
  const out = await replyGift(me, id, body?.gift, body?.reply);
  return out.ok ? answer(out.value) : answer({ error: out.code }, out.status);
}

// Whoever gave it takes it back (one sent by mistake), or the plan's maker takes it out of their book.
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const { id } = await params;
  const body = (await jsonBody(req, 1024)) as { gift?: unknown; guest?: unknown } | null;
  const by = body && (await giver(body.guest));
  if (!by) return answer({ error: "network" }, 400);
  const out = await removeGift(id, by.who, body.gift);
  return out.ok ? answer(out.value) : answer({ error: out.code }, out.status);
}
