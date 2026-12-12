import { OG_SIZE } from "@/lib/og-card";
import { fixedCard } from "@/lib/og-cards";

// The picture a link to Parley shows when it's pasted into another app: the mark, the name and the welcome screen's line
// (drawn once and kept, lib/og-cards.ts).
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Parley";

export default function Image() {
  return fixedCard("site");
}
