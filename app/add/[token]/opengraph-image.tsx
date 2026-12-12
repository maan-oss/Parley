import { connection } from "next/server";
import { contactLinkPreview } from "@/lib/server/contact-links";
import { OG_SIZE, personCard } from "@/lib/og-card";
import { fixedCard } from "@/lib/og-cards";
import { loadLanguage, t } from "@/lib/i18n";

// The picture someone's link shows when it's pasted into another app: their colour, initials and name (what the page shows
// anyone who opens the link). A link that no longer works shows Parley's own.
export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Parley";

export default async function Image({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  await loadLanguage("en");
  const { token } = await params;
  const preview = /^[A-Za-z0-9_-]{8,200}$/.test(token) ? await contactLinkPreview(token).catch(() => null) : null;
  if (!preview) return fixedCard("site");
  const first = preview.name.split(" ")[0];
  return personCard(preview.name, preview.hue, { button: t("en", "chats.contactLink.message"), line: t("en", "chats.contactLink.ogText", { name: first }) });
}
