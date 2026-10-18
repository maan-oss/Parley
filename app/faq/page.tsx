import type { Metadata } from "next";
import { FaqPage } from "@/components/marketing/faq-page";
import { PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Questions · Parley",
  description: "Answers about encryption, what the server sees, passwords, your data, finding people and languages.",
};

export default function FaqRoute() {
  return (
    <PageShell>
      <section className="px-5 pt-20 pb-24 md:pt-36">
        <div className="mx-auto max-w-[1180px]">
          <h1 className="max-w-[18ch] text-[clamp(2.6rem,5.4vw,4.4rem)] leading-[1.0] font-bold tracking-[-0.05em] text-balance">
            Questions people ask first.
          </h1>
          <p className="mt-6 max-w-[36rem] text-[17px] leading-relaxed text-muted-foreground">
            Short answers, with the limits written out. For the encryption in detail, read the privacy page.
          </p>
          <div className="mt-10 md:mt-14">
            <FaqPage />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
