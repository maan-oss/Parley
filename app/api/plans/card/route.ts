import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { accountCard, planCardPicture, planMakerIs } from "@/lib/server/plans";
import { answer, jsonBody, sameOrigin } from "@/lib/server/request";
import { takeTurn } from "@/lib/server/security";
import { PLAN_CARD_BYTES, PLAN_ID_RE } from "@/lib/plan-rules";
import { planLookFrom } from "@/lib/plans";
import { drawPlanCard, framed } from "@/lib/og-plan";
import { planWords } from "@/lib/og-plan-words";

// A plan's link picture as it would be, for its maker to see while they choose how it looks: drawn by the very code that draws the real
// one, and kept nowhere. `picture`: one of their own not yet saved (a JPEG, base64); `plan`: the plan whose saved picture to use.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return answer({ error: "billing.forbidden" }, 403);
  const me = await currentUserId();
  if (!me || isGuestId(me)) return answer({ error: "session.signInAgain" }, 401);
  if (!takeTurn(`plan:look:${me}`, 240, 10 * 60_000)) return answer({ error: "billing.tooMany" }, 429);
  const body = (await jsonBody(req, Math.ceil(PLAN_CARD_BYTES * 1.4) + 4096)) as { look?: unknown; picture?: unknown; plan?: unknown } | null;
  const look = planLookFrom(body?.look);
  const who = await accountCard(me);
  if (!look || !who) return answer({ error: "badRequest" }, 400);
  let picture: Buffer | null = null;
  if (typeof body?.picture === "string") picture = await framed(Buffer.from(body.picture, "base64"));
  else if (look.pic && typeof body?.plan === "string" && PLAN_ID_RE.test(body.plan) && (await planMakerIs(body.plan, me))) picture = await planCardPicture(body.plan);
  const drawn = await drawPlanCard(look, who.name, who.hue, await planWords(who.name), picture).catch(() => null);
  if (!drawn) return answer({ error: "network" }, 500);
  return new Response(new Uint8Array(drawn), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" } });
}
