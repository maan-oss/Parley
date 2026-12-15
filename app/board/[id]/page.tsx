import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { loadLanguage, t } from "@/lib/i18n";
import { requestLanguage } from "@/lib/server/language";
import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { BOARD_ID_RE } from "@/lib/board-rules";
import { OpenBoardPage } from "@/components/parley/board-page";

export const instant = false;

// What the link says when it's pasted into another app. The board is sealed with the key in the link, which the server never
// sees, so the card says only that it's a group's board. Not for search engines.
export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLanguage();
  await loadLanguage(lang);
  const title = t(lang, "groups.board.ogTitle");
  const description = t(lang, "groups.board.ogText");
  return {
    title,
    description,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
    openGraph: { type: "website", siteName: "Parley", title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

// A group's board that its admins opened to anyone with the link (components/parley/board-page.tsx), signed in or not.
export default async function BoardRoute({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!BOARD_ID_RE.test(id)) notFound();
  const userId = await currentUserId();
  return <OpenBoardPage id={id} signedIn={!!userId && !isGuestId(userId)} />;
}
