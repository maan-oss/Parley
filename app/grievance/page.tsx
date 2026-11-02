import type { Metadata } from "next";
import { PageShell } from "@/components/marketing/page-shell";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Grievances · Parley",
  description: "Who answers complaints about Parley, how to report content or a privacy problem, and what happens next.",
};

const heading = "text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance";
const body = "mt-4 max-w-[42rem] text-[16.5px] leading-relaxed text-muted-foreground";
const list = "mt-4 flex max-w-[42rem] list-disc flex-col gap-2.5 ps-5 text-[16.5px] leading-relaxed text-muted-foreground";

export default function GrievanceRoute() {
  return (
    <PageShell>
      <section className="px-5 pt-20 pb-24 md:pt-36">
        <div className="mx-auto max-w-[760px]">
          <h1 className="text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] font-bold tracking-[-0.05em] text-balance">Grievances</h1>
          <p className={body}>
            If something on Parley is wrong, or you want us to act on it, tell our grievance officer. This page says who that is, how to write, and what
            happens next.
          </p>

          <section className="mt-16">
            <h2 className={heading}>Grievance officer</h2>
            <p className={body}>{LEGAL.grievanceOfficer} is Parley’s grievance officer.</p>
            {LEGAL.grievanceEmail ? (
              <p className={body}>
                Email:{" "}
                <a className="font-medium text-foreground underline underline-offset-4" href={`mailto:${LEGAL.grievanceEmail}`}>
                  {LEGAL.grievanceEmail}
                </a>
              </p>
            ) : (
              <p className={body}>The grievance email address is published before launch. Until then, report the content in the app, as described below.</p>
            )}
          </section>

          <section className="mt-14">
            <h2 className={heading}>How to report</h2>
            <ul className={list}>
              <li>In the app, use Report where it is offered, on a message, a channel, a community or a comment.</li>
              <li>By email, to the grievance officer address above, once it is published.</li>
            </ul>
            <p className={body}>Include what you can: who or what you are reporting, where it is, why it is a problem, and what you want us to do.</p>
          </section>

          <section className="mt-14">
            <h2 className={heading}>What happens next</h2>
            <ul className={list}>
              <li>We acknowledge every grievance within 24 hours.</li>
              <li>We decide on it within the time the law sets, and we tell you the decision and the reason.</li>
              <li>If you disagree, reply to the decision. The grievance officer reviews it again.</li>
            </ul>
          </section>

          <section className="mt-14">
            <h2 className={heading}>What we handle</h2>
            <ul className={list}>
              <li>Content you think is unlawful or breaks our terms, including a takedown request.</li>
              <li>Privacy requests: to see, correct or delete your personal data.</li>
              <li>Child safety. Child sexual abuse material is removed and reported to the authorities.</li>
              <li>Account problems, including a suspended account or an age concern.</li>
            </ul>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Other places to report</h2>
            <ul className={list}>
              <li>
                In Australia, the eSafety Commissioner handles image-based abuse, cyberbullying and illegal online content (esafety.gov.au).
              </li>
              <li>
                In the United States, the NCMEC CyberTipline takes reports of child sexual exploitation (report.cybertip.org).
              </li>
              <li>If someone is in danger, contact your local emergency number first.</li>
            </ul>
          </section>
        </div>
      </section>
    </PageShell>
  );
}
