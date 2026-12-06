import { groupCard, OG_SIZE } from "@/lib/og-card";
import { loadLanguage, t } from "@/lib/i18n";

// The picture a group's invite link shows when it's pasted into another app. The group's name is sealed with the key in the
// link's fragment, which the server never sees, so it says only that it's an invitation.
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Parley";

export default async function Image() {
  await loadLanguage("en");
  return groupCard({ title: t("en", "groups.invite.ogTitle"), button: t("en", "groups.join.join"), line: t("en", "groups.invite.ogText") });
}
