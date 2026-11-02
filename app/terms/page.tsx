import type { Metadata } from "next";
import { PageShell } from "@/components/marketing/page-shell";
import { LEGAL } from "@/lib/legal";
import { MINIMUM_AGE } from "@/lib/age";

export const metadata: Metadata = {
  title: "Terms · Parley",
  description: "The terms for using Parley: who runs it, who may use it, what you may not do, and how to end your account.",
};

const heading = "text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.1] font-bold tracking-[-0.03em] text-balance";
const body = "mt-4 max-w-[42rem] text-[16.5px] leading-relaxed text-muted-foreground";
const list = "mt-4 flex max-w-[42rem] list-disc flex-col gap-2.5 ps-5 text-[16.5px] leading-relaxed text-muted-foreground";

export default function TermsRoute() {
  return (
    <PageShell>
      <section className="px-5 pt-20 pb-24 md:pt-36">
        <div className="mx-auto max-w-[760px]">
          <p className="inline-flex h-7 items-center rounded-full border border-[var(--glass-line)] px-3 text-[13px] font-medium text-muted-foreground">
            Draft, pending legal review
          </p>
          <h1 className="mt-6 text-[clamp(2.4rem,5vw,4rem)] leading-[1.02] font-bold tracking-[-0.05em] text-balance">Terms of use</h1>
          <p className={body}>
            These terms are the agreement between you and Parley. Read them before you create an account. Where a law in your country gives you a right
            that these terms can’t take away, that right stays.
          </p>

          <section className="mt-16">
            <h2 className={heading}>Who runs Parley</h2>
            <p className={body}>
              Parley is operated by {LEGAL.operator}. Complaints and legal notices go to the grievance officer, {LEGAL.grievanceOfficer}, as set out on the
              grievances page.
            </p>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Who may use Parley</h2>
            <ul className={list}>
              <li>You must be at least {MINIMUM_AGE} years old to create an account.</li>
              <li>
                When you sign up, Parley asks for your date of birth and checks it against that age. The date is not kept with your account.
              </li>
              <li>Some places set an older age for agreeing to online services. Where your local law does, you must meet that age.</li>
              <li>If we learn that an account belongs to someone under {MINIMUM_AGE}, we close it.</li>
            </ul>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Your account</h2>
            <ul className={list}>
              <li>Use your own name and a username that is yours. One person, one account.</li>
              <li>Keep your password and recovery code safe. Anyone with them can sign in as you.</li>
              <li>You are responsible for what happens on your account.</li>
            </ul>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Your content</h2>
            <p className={body}>
              You keep the rights to what you post. You give Parley the permission it needs to deliver your messages, keep them for your devices, and show
              public content to the people it is meant for.
            </p>
            <p className={body}>
              Direct messages and calls between people are end-to-end encrypted, so Parley can’t read them. Channels, communities and status updates are
              public to the people who can see them, and they can be read, reported and removed.
            </p>
          </section>

          <section className="mt-14">
            <h2 className={heading}>What you may not do</h2>
            <ul className={list}>
              <li>Post content that is unlawful, or that sexualises children. Child sexual abuse material is removed and reported to the authorities.</li>
              <li>Share intimate images of someone without their consent, including altered or AI-made images.</li>
              <li>Impersonate someone, or claim to be a company or public body you are not.</li>
              <li>Harass, threaten or target a private person, or share their private information.</li>
              <li>Send spam, phishing links, or malware, or try to break into accounts or the service.</li>
              <li>Scrape the service, or bypass its age, bot or security checks.</li>
            </ul>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Removing content and accounts</h2>
            <p className={body}>
              We may remove content, limit or close an account when these terms or the law require it, including when an authority gives a lawful order. If
              you think a decision is wrong, the grievance officer will review it.
            </p>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Imported chats</h2>
            <p className={body}>
              You can bring in chats from an export you made yourself, from WhatsApp, Telegram, Messenger, Instagram or iMessage. You confirm that you may
              bring them in. The other people in those chats may not have agreed to it, so keep them private and do not share them without their consent.
              Imported chats are kept on your devices and copied, end to end encrypted, to your other devices.
            </p>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Your data</h2>
            <p className={body}>
              The privacy details explain what is encrypted and what the server can see. You can download your data, and delete your account from settings.
            </p>
          </section>

          <section className="mt-14">
            <h2 className={heading}>The service</h2>
            <p className={body}>
              Parley is provided as it is and may change. We work to keep it running, but we don’t promise it will always be available. We will tell you in
              the app before a material change to these terms takes effect.
            </p>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Liability</h2>
            <p className={body}>
              To the extent the law allows, Parley is not liable for indirect loss. Nothing in these terms limits a consumer right that cannot be excluded, such
              as the Australian Consumer Law guarantees where they apply.
            </p>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Ending your use</h2>
            <p className={body}>
              You can delete your account at any time. We can suspend or close an account that breaks these terms, and we will say why where we can.
            </p>
          </section>

          <section className="mt-14">
            <h2 className={heading}>Governing law</h2>
            <p className={body}>These terms are governed by the laws of India. Consumer protections in your own country still apply.</p>
          </section>
        </div>
      </section>
    </PageShell>
  );
}
