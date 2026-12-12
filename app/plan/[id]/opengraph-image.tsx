import { OG_SIZE } from "@/lib/og-card";
import { fixedCard } from "@/lib/og-cards";

// The picture a plan's link shows when it's pasted into another app. The plan is sealed with the key in the link's fragment,
// which the server never sees, so it shows what a plan looks like and says it's an invitation (the same for every plan:
// drawn once and kept, lib/og-cards.ts).
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Parley";

export default function Image() {
  return fixedCard("plan");
}
