import type { Metadata } from "next";
import { FeaturesPage } from "@/components/marketing/features-page";
import { PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Features · Parley",
  description: "Every part of Parley in four groups: chats and groups, calls, photos and updates, and the controls that go with them.",
};

export default function FeaturesRoute() {
  return (
    <PageShell>
      <FeaturesPage />
    </PageShell>
  );
}
