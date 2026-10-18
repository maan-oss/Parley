import type { Metadata } from "next";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "How a message travels · Parley",
  description: "Follow one message from your phone to theirs: what is sealed on the device, what the server carries, and what isn't covered yet.",
};

export default function HowItWorksRoute() {
  return (
    <PageShell>
      <HowItWorks />
    </PageShell>
  );
}
