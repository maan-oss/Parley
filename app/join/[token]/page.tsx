import type { Metadata } from "next";
import { connection } from "next/server";
import { loadLanguage, t } from "@/lib/i18n";
import { requestLanguage } from "@/lib/server/language";
import { currentUserId } from "@/lib/server/accounts";
import { invitePreview } from "@/lib/server/engine";
import { JoinCard, SignInFirst } from "@/components/parley/join";

export const instant = false;

// What the link says when it's pasted into another app. The group's name is sealed with the key in the link's fragment, so
// it only says it's an invitation. Its picture is opengraph-image.tsx beside this page.
export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLanguage();
  await loadLanguage(lang);
  const title = t(lang, "groups.invite.ogTitle");
  const description = t(lang, "groups.invite.ogText");
  return { title, description, openGraph: { type: "website", siteName: "Parley", title, description }, twitter: { card: "summary_large_image", title, description } };
}

// An invite link to a group. Signed-out visitors sign in first, then come back here. That hop is made in the browser, so the
// link's key in the address's fragment (which the server never sees) goes along and comes back with it.
export default async function JoinPage({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const userId = await currentUserId();
  if (!userId) return <SignInFirst next={`/join/${token}`} />;
  return <JoinCard token={token} preview={await invitePreview(userId, token)} />;
}
