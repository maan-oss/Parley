import { OG_SIZE } from "@/lib/og-card";
import { fixedCard } from "@/lib/og-cards";

// The picture a group's invite link shows when it's pasted into another app. The group's name is sealed with the key in the
// link's fragment, which the server never sees, so it says only that it's an invitation (drawn once and kept, lib/og-cards.ts).
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Parley";

export default function Image() {
  return fixedCard("group");
}
