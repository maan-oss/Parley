import { connection } from "next/server";
import { currentUserId } from "@/lib/server/accounts";
import { contactLinkCard, contactLinkPreview } from "@/lib/server/contact-links";
import { isGuestId } from "@/lib/server/guests";
import { ContactLinkCard } from "@/components/parley/contact-link";

export const instant = false;

// A contact link, the address in someone's QR code (Settings → QR code). Signed in, it shows their card with Message.
// Signed out (or a guest in a call), it shows their name and asks to sign in or make an account, then comes back here.
export default async function AddContactPage({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const userId = await currentUserId();
  if (!userId || isGuestId(userId)) return <ContactLinkCard token={token} signedOut preview={await contactLinkPreview(token)} />;
  return <ContactLinkCard token={token} card={await contactLinkCard(userId, token)} />;
}
