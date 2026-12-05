import { OG_SIZE, siteCard } from "@/lib/og-card";
import { loadLanguage, t } from "@/lib/i18n";

// The picture a link to Parley shows when it's pasted into another app: the mark, the name and the welcome screen's line.
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Parley";

export default async function Image() {
  await loadLanguage("en");
  return siteCard(t("en", "auth.welcome.tagline"));
}
