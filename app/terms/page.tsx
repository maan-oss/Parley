import type { Metadata } from "next";
import { LegalShell } from "@/components/parley/legal-shell";
import { LEGAL } from "@/lib/legal";
import { MINIMUM_AGE } from "@/lib/age";

export const metadata: Metadata = {
  title: "Terms · Parley",
  description: "The terms for using Parley: who runs it, who may use it, what you may not do, and how to end your account.",
};

const heading = "text-[21px] leading-[1.2] font-bold tracking-[-0.015em] text-balance";
const body = "mt-4 max-w-[42rem] text-[15.5px] leading-relaxed text-muted-foreground";
const list = "mt-4 flex max-w-[42rem] list-disc flex-col gap-2.5 ps-5 text-[15.5px] leading-relaxed text-muted-foreground";
const link = "font-medium text-foreground underline underline-offset-4";

export default function TermsRoute() {
  return (
    <LegalShell>
      <section className="legal-wrap">
        <div className="legal-parts">
          <h1 className="text-[32px] leading-[1.08] font-bold tracking-[-0.025em] md:text-[38px] text-balance">Terms of use</h1>
          <p className="mt-3 text-[14px] text-muted-foreground">Last updated {LEGAL.updated}</p>
          <p className={body}>These terms are the agreement between you and Parley. By making an account you agree to them. A right that the law in your country gives you, and that terms can’t take away, stays yours.</p>

          <section>
            <h2 className={heading}>Who runs Parley</h2>
            <p className={body}>Parley is run by {LEGAL.operator}. Write to <a className={link} href={`mailto:${LEGAL.grievanceEmail}`}>{LEGAL.grievanceEmail}</a>. Complaints go to the grievance officer on the <a className={link} href="/grievance">Grievances page</a>.</p>
          </section>

          <section>
            <h2 className={heading}>Who may use Parley</h2>
            <ul className={list}>
              <li>You must be at least {MINIMUM_AGE} years old. Sign-up asks for your date of birth to check this, and doesn’t keep it.</li>
              <li>Where your country sets an older age for a service like this, or asks for a parent’s permission, you must meet that.</li>
              <li>If we learn an account belongs to someone under {MINIMUM_AGE}, we close it.</li>
            </ul>
          </section>

          <section>
            <h2 className={heading}>Your account</h2>
            <ul className={list}>
              <li>Use a name and username that don’t pretend to be someone else.</li>
              <li>Keep your password and recovery code safe. Anyone who has them can sign in as you, and Parley can’t read or reset your messages.</li>
              <li>Tell us if you think someone else is using your account.</li>
            </ul>
          </section>

          <section id="sim">
            <h2 className={heading}>Indian phone numbers</h2>
            <p className={body}>India asks messaging apps to tie an account to the SIM that carries its number. For an account with an Indian mobile number:</p>
            <ul className={list}>
              <li>It is made in the Parley app for Android, on the phone with that SIM in it.</li>
              <li>The app looks for that SIM when it opens and about once a day. If it is missing, the app says so, and after three days it stays closed until the SIM is back. Nothing is deleted.</li>
              <li>If your number moves to a new SIM, pick the new one in the app and enter your password.</li>
              <li>A browser is signed in by a link from that phone, and is signed out if the phone’s SIM has been missing for three days.</li>
            </ul>
            <p className={body}>Accounts with any other number, or none, are not affected.</p>
          </section>

          <section>
            <h2 className={heading}>Your content</h2>
            <p className={body}>What you write and share stays yours. You let Parley do only what is needed to run the service: store it, deliver it, and show public posts to the people they are meant for.</p>
            <p className={body}>Messages and calls between people are end-to-end encrypted, so Parley can’t read them. Channels and business profiles are public.</p>
          </section>

          <section>
            <h2 className={heading}>What you may not do</h2>
            <p className={body}>Do not use Parley to make, share or store anything that:</p>
            <ul className={list}>
              <li>sexually abuses, exploits or endangers a child, in any form, including drawn or AI-made</li>
              <li>shows someone’s intimate images without their consent, including altered or AI-made ones</li>
              <li>is obscene, invades someone’s privacy, or harasses or insults someone for their gender, race, religion, caste or origin</li>
              <li>threatens or encourages violence, terrorism, or self-harm, or stirs up hatred between groups</li>
              <li>pretends to be another person, company or public body, or passes off an AI-made or altered picture, voice or video as real to mislead people</li>
              <li>defrauds people, or spreads something you know is false and harmful</li>
              <li>belongs to someone else and that you have no right to share</li>
              <li>sells or advertises something illegal, or online gambling that the law does not permit</li>
              <li>threatens the unity, security or public order of a country, or breaks any other law</li>
              <li>carries malware, spam or phishing, or tries to break into accounts or the service, scrape it, or get round its age, SIM or security checks</li>
            </ul>
          </section>

          <section>
            <h2 className={heading}>If you break these terms</h2>
            <p className={body}>We may remove what you posted, limit your account, or close it, at once where it is serious. Some of the things above are crimes, and the law may require us to report them. We remind you of this in the app every three months.</p>
            <p className={body}>If you think we got it wrong, the grievance officer will look again.</p>
          </section>

          <section id="child-safety">
            <h2 className={heading}>Child safety</h2>
            <p className={body}>Child sexual abuse and exploitation is banned on Parley, always. Report it in the app, or to <a className={link} href={`mailto:${LEGAL.grievanceEmail}`}>{LEGAL.grievanceEmail}</a> with “Child safety” in the subject. We remove it, close the account and report it to the authorities. More is on the <a className={link} href="/grievance#child-safety">Grievances page</a>.</p>
          </section>

          <section>
            <h2 className={heading}>Parley Plus</h2>
            <p className={body}>Parley Plus is paid for on the website. The price and how often it is charged are shown before you pay. You can cancel a subscription at any time, and it then runs to the end of the time you paid for. Stripe takes the payment; Parley never sees your card number.</p>
            <p className={body}>Refunds follow the law where you live, including the Australian Consumer Law.</p>
          </section>

          <section>
            <h2 className={heading}>Money between friends</h2>
            <p className={body}>Shared bills and who-owes-who are notes you keep with each other. Parley doesn’t hold or move money, and isn’t a party to what you agree.</p>
          </section>

          <section>
            <h2 className={heading}>Imported chats</h2>
            <p className={body}>You may bring in chats from an export you made yourself, if you have the right to. The other people in them may not have agreed, so keep those chats private. They are kept on your devices, and copied end-to-end encrypted to your other devices.</p>
          </section>

          <section>
            <h2 className={heading}>The service</h2>
            <p className={body}>Parley may change, and may sometimes be unavailable. It is not for emergencies: it can’t call emergency services. We’ll tell you in the app before an important change to these terms takes effect.</p>
          </section>

          <section>
            <h2 className={heading}>Responsibility</h2>
            <p className={body}>As far as the law allows, Parley is provided as it is, and isn’t responsible for what people say or do on it, or for indirect loss. Nothing here limits a right that can’t be excluded, such as the guarantees in the Australian Consumer Law.</p>
          </section>

          <section>
            <h2 className={heading}>Leaving</h2>
            <p className={body}>You can delete your account at any time in Settings, then Account. The <a className={link} href="/privacy#delete">Privacy page</a> says what goes and what the law makes us keep.</p>
          </section>

          <section>
            <h2 className={heading}>Which law applies</h2>
            <p className={body}>These terms follow the laws of India. If you live somewhere else, you keep the consumer protections of your own country, and may use its courts where its law says so.</p>
          </section>
        </div>
      </section>
    </LegalShell>
  );
}
