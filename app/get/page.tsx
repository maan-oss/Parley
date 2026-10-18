import type { Metadata } from "next";
import { GetPage } from "@/components/marketing/get-page";
import { PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Get Parley · Parley",
  description: "Steps for iPhone, Android and computers. Parley runs in a browser and can live on your Home Screen.",
};

export default function GetRoute() {
  return (
    <PageShell>
      <GetPage />
    </PageShell>
  );
}
