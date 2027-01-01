import type { Metadata } from "next";
import { LegalShell } from "@/components/parley/legal-shell";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Grievances · Parley",
  description: "Who answers complaints about Parley, how to report content or a privacy problem, and how fast.",
};

const heading = "text-[21px] leading-[1.2] font-bold tracking-[-0.015em] text-balance";
const body = "mt-4 max-w-[42rem] text-[15.5px] leading-relaxed text-muted-foreground";
const list = "mt-4 flex max-w-[42rem] list-disc flex-col gap-2.5 ps-5 text-[15.5px] leading-relaxed text-muted-foreground";
const link = "font-medium text-foreground underline underline-offset-4";

export default function GrievanceRoute() {
  return (
    <LegalShell>
      <section className="legal-wrap">
        <div className="legal-parts">
          <h1 className="text-[32px] leading-[1.08] font-bold tracking-[-0.025em] md:text-[38px] text-balance">Grievances</h1>
          <p className="mt-3 text-[14px] text-muted-foreground">Last updated {LEGAL.updated}</p>
          <p className={body}>If something on Parley is wrong, or you want us to act on it, tell our grievance officer.</p>

          <section>
            <h2 className={heading}>Grievance officer</h2>
            <p className={body}>{LEGAL.grievanceOfficer}, Grievance Officer, Parley</p>
            <p className={body}>Email: <a className={link} href={`mailto:${LEGAL.grievanceEmail}`}>{LEGAL.grievanceEmail}</a></p>
          </section>

          <section>
            <h2 className={heading}>How to report</h2>
            <ul className={list}>
              <li>In the app: hold a message or open a chat, channel or comment, then choose Report.</li>
              <li>By email: say who or what it is, where it is, what is wrong, and what you want done. Say so if it is about you.</li>
            </ul>
            <p className={body}>Messages are end-to-end encrypted, so we can only see what you send us. A screenshot helps. Never send an image of child abuse: tell us where it is instead.</p>
          </section>

          <section id="times">
            <h2 className={heading}>How fast we act</h2>
            <ul className={list}>
              <li>We tell you we have it within 24 hours.</li>
              <li>Intimate images shared without consent, or someone pretending to be you: within 2 hours of the person, or someone for them, telling us.</li>
              <li>Content the rules list as harmful or illegal: within 36 hours.</li>
              <li>Everything else: within 7 days, with the decision and the reason.</li>
              <li>A court or government order to remove something: within 3 hours.</li>
            </ul>
          </section>

          <section>
            <h2 className={heading}>If you disagree</h2>
            <p className={body}>Reply, and the grievance officer will look again.</p>
            <p className={body}>In India you can also appeal to the Grievance Appellate Committee at <a className={link} href="https://gac.gov.in">gac.gov.in</a>, within 30 days of our decision, or if we did not answer in time.</p>
          </section>

          <section id="child-safety">
            <h2 className={heading}>Child safety</h2>
            <p className={body}>Parley does not allow child sexual abuse or exploitation of any kind: images, text, drawings, AI-made material, grooming, sextortion or trafficking.</p>
            <ul className={list}>
              <li>Report it in the app, or by email with “Child safety” in the subject. {LEGAL.grievanceOfficer} is the contact for it.</li>
              <li>We remove it, close the account, keep the evidence the law asks for, and report it to the authorities.</li>
              <li>In India: <a className={link} href="https://cybercrime.gov.in">cybercrime.gov.in</a> or call 1930, and Childline on 1098.</li>
              <li>In Australia: the <a className={link} href="https://www.accce.gov.au/report">Australian Centre to Counter Child Exploitation</a>. In the United States: <a className={link} href="https://report.cybertip.org">NCMEC CyberTipline</a>.</li>
            </ul>
          </section>

          <section>
            <h2 className={heading}>Privacy requests</h2>
            <p className={body}>To see, correct or delete your personal data, or to complain about how it is handled, write to the same address. Most of it you can do yourself: Settings, then Account.</p>
          </section>

          <section>
            <h2 className={heading}>Police and government requests</h2>
            <p className={body}>Send them to the same address, from an official address, with the legal power you rely on. We check every one and give only what the law requires. We can’t give the words of messages or calls, because we don’t have them.</p>
          </section>

          <section>
            <h2 className={heading}>Other places that can help</h2>
            <ul className={list}>
              <li>If someone is in danger, call your local emergency number first.</li>
              <li>Online fraud in India: call 1930 or go to <a className={link} href="https://cybercrime.gov.in">cybercrime.gov.in</a>.</li>
              <li>Online abuse in Australia: <a className={link} href="https://www.esafety.gov.au/report">eSafety Commissioner</a>.</li>
            </ul>
          </section>
        </div>
      </section>
    </LegalShell>
  );
}
