import type { Metadata } from "next";
import { t } from "@/lib/i18n";
import { requestLanguage } from "@/lib/server/language";
import { NotFoundView } from "@/components/parley/status-pages";

// Any link that goes nowhere, and any notFound() in a route: a designed page with the way back to the chats.
export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLanguage();
  return { title: t(lang, "common.title.page", { page: t(lang, "common.notFound.docTitle") }) };
}

export default function NotFound() {
  return <NotFoundView />;
}
