import { OG_SIZE, planCard } from "@/lib/og-card";
import { loadLanguage, t } from "@/lib/i18n";

// The picture a plan's link shows when it's pasted into another app. The plan is sealed with the key in the link's fragment,
// which the server never sees, so it shows what a plan looks like and says it's an invitation.
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Parley";

export default async function Image() {
  await loadLanguage("en");
  return planCard({
    title: t("en", "chats.plan.ogTitle"),
    button: t("en", "chats.plan.open"),
    line: t("en", "chats.plan.ogText"),
    going: t("en", "thread.event.going"),
    maybe: t("en", "thread.event.maybe"),
    cantGo: t("en", "thread.event.cantGo"),
    count: t("en", "chats.plan.going", { count: 4 }),
  });
}
