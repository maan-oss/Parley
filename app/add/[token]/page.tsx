import type { Metadata } from "next";
import { connection } from "next/server";
import { loadLanguage, t } from "@/lib/i18n";
import { requestLanguage } from "@/lib/server/language";
import { currentUserId } from "@/lib/server/accounts";
import { contactLinkCard, contactLinkPreview } from "@/lib/server/contact-links";
import { isGuestId } from "@/lib/server/guests";
import { ContactLinkCard } from "@/components/parley/contact-link";

export const instant = false;

// What the link says when it's pasted into another app: "Message Maya on Parley", and that no phone number is needed. Its
// picture is opengraph-image.tsx beside this page.
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const lang = await requestLanguage();
  await loadLanguage(lang);
  const preview = await contactLinkPreview(token).catch(() => null);
  if (!preview) return {};
  const first = preview.name.split(" ")[0];
  const title = t(lang, "chats.contactLink.ogTitle", { name: preview.name });
  const description = t(lang, "chats.contactLink.ogText", { name: first });
  return { title, description, openGraph: { type: "website", siteName: "Parley", title, description }, twitter: { card: "summary_large_image", title, description } };
}

// A contact link, the address in someone's QR code (Settings → QR code). Signed in, it shows their card with Message.
// Signed out (or a guest in a call), it shows their name and asks to sign in or make an account, then comes back here.
export default async function AddContactPage({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const userId = await currentUserId();
  if (!userId || isGuestId(userId)) return <ContactLinkCard token={token} signedOut preview={await contactLinkPreview(token)} />;
  return <ContactLinkCard token={token} card={await contactLinkCard(userId, token)} />;
}
