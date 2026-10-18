import type { Metadata } from "next";
import { LanguagesPage } from "@/components/marketing/languages-page";
import { PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Languages · Parley",
  description: "Parley's menus and labels come in English, Hindi, Spanish, French, Portuguese (Brazil) and Arabic. Messages are never translated.",
};

export default function LanguagesRoute() {
  return (
    <PageShell>
      <LanguagesPage />
    </PageShell>
  );
}
