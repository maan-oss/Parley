import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { loadLanguage, t } from "@/lib/i18n";
import { requestLanguage } from "@/lib/server/language";
import { currentUserId } from "@/lib/server/accounts";
import { isGuestId } from "@/lib/server/guests";
import { PLAN_ID_RE } from "@/lib/plan-rules";
import { planCardOf } from "@/lib/server/plans";
import { planWords } from "@/lib/og-plan-words";
import { PlanPage } from "@/components/parley/plan-page";

export const instant = false;

// What the link says when it's pasted into another app. The plan itself is sealed with the key in the link, which the server
// never sees: the card says who invited you, and the plan's name and time only when its maker chose to show them
// (lib/plans.ts PlanLook). Not for search engines.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const lang = await requestLanguage();
  await loadLanguage(lang);
  const card = PLAN_ID_RE.test(id) ? await planCardOf(id).catch(() => null) : null;
  const words = card ? await planWords(card.host) : null;
  const title = card?.look.title ?? words?.invitedPlan ?? t(lang, "chats.plan.ogTitle");
  const description = card?.look.line ?? (card?.look.title && words ? words.invited : t(lang, "chats.plan.ogText"));
  return {
    title,
    description,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
    openGraph: { type: "website", siteName: "Parley", title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

// A plan anyone with its link can open and answer (components/parley/plan-page.tsx), signed in or not.
export default async function PlanRoute({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!PLAN_ID_RE.test(id)) notFound();
  const userId = await currentUserId();
  return <PlanPage id={id} signedIn={!!userId && !isGuestId(userId)} />;
}
