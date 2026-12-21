import { OG_SIZE } from "@/lib/og-card";
import { fixedCard } from "@/lib/og-cards";
import { planWords } from "@/lib/og-plan-words";
import { planCardFor } from "@/lib/og-plan";
import { PLAN_ID_RE } from "@/lib/plan-rules";
import { planCardOf } from "@/lib/server/plans";

// The picture a plan's link shows when it's pasted into another app: its own background, who invited you, and its name and
// time when its maker chose to show them (lib/og-plan.tsx). A plan that's gone, or one whose picture isn't drawn within a
// moment, gets the card every plan shares.
export const size = OG_SIZE;
export const contentType = "image/jpeg";
export const alt = "Parley";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = PLAN_ID_RE.test(id) ? await planCardOf(id).catch(() => null) : null;
  if (!card) return fixedCard("plan");
  const words = await planWords(card.host);
  const drawn = await Promise.race([planCardFor(id, card.look, card.host, card.hue, words), new Promise<null>((r) => setTimeout(() => r(null), 2500))]);
  if (!drawn) return fixedCard("plan");
  return new Response(new Uint8Array(drawn), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=600, stale-while-revalidate=86400" } });
}
