import { OG_SIZE } from "@/lib/og-card";
import { fixedCard } from "@/lib/og-cards";

// The picture a board's link shows when it's pasted into another app. What's on the board is sealed with the key in the
// link's fragment, which the server never sees, so it shows what a board looks like (drawn once and kept, lib/og-cards.ts).
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Parley";

export default function Image() {
  return fixedCard("board");
}
