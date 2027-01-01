import type { Metadata } from "next";
import { Check, Minus, ShieldCheck } from "lucide-react";
import { LegalShell } from "@/components/parley/legal-shell";
import { LEGAL } from "@/lib/legal";
import { MINIMUM_AGE } from "@/lib/age";
import { PRIVACY_CONTROLS, PRIVACY_ENCRYPTED, PRIVACY_NOT_YET, PRIVACY_SERVER_KNOWS } from "@/components/marketing/content";

export const metadata: Metadata = {
  title: "Privacy · Parley",
  description: "What Parley encrypts, what the server can see, the controls you have, and every cookie the site sets.",
};

const heading = "text-[22px] leading-[1.2] font-bold tracking-[-0.015em] text-balance";

export default function PrivacyRoute() {
  return (
    <LegalShell>
      <section className="legal-wrap">
        <div className="contents">
          <div className="legal-parts">
            <h1 className="max-w-[20ch] text-[32px] leading-[1.08] font-bold tracking-[-0.025em] md:text-[38px] text-balance">
              What stays private, and what the server keeps readable.
            </h1>
            <p className="mt-3 text-[14px] text-muted-foreground">Last updated {LEGAL.updated}</p>
            <p className="mt-6 max-w-[36rem] text-[15.5px] leading-relaxed text-muted-foreground">
              What Parley seals, what its server can see, and the controls you have, each with its limits written next to it.
            </p>

            <section id="encryption">
              <h2 className={heading}>Encryption</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                Each message is sealed separately for every device in the chat, your own devices included. Here is what that covers, and what stays readable, and why.
              </p>
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                <div className="h-full">
                  <div className="h-full rounded-[20px] glass-tile p-5">
                    <p className="flex items-center gap-2.5 text-[18px] font-semibold">
                      <ShieldCheck className="size-5" aria-hidden /> Encrypted end to end
                    </p>
                    <ul className="mt-6 flex flex-col gap-4">
                      {PRIVACY_ENCRYPTED.map((item) => (
                        <li key={item} className="flex gap-3 text-[16px] leading-relaxed">
                          <Check className="mt-1 size-4 shrink-0" aria-hidden />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="h-full">
                  <div className="h-full rounded-[20px] glass-tile p-5">
                    <p className="flex items-center gap-2.5 text-[18px] font-semibold">
                      <Minus className="size-5" aria-hidden /> Kept readable, and why
                    </p>
                    <ul className="mt-6 flex flex-col gap-4">
                      {PRIVACY_NOT_YET.map((item) => (
                        <li key={item} className="flex gap-3 text-[16px] leading-relaxed">
                          <Minus className="mt-1 size-4 shrink-0 text-muted-foreground" aria-hidden />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>

            <section id="server">
              <h2 className={heading}>What the server sees</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">{PRIVACY_SERVER_KNOWS}</p>
            </section>

            <section id="controls">
              <h2 className={heading}>Your controls</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                Settings, then Privacy, holds these. The server enforces each choice, not only the app.
              </p>
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {PRIVACY_CONTROLS.map((control) => (
                  <div key={control.label} className="rounded-[20px] glass-tile p-5">
                    <p className="text-[16.5px] font-semibold tracking-[-0.01em]">{control.label}</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{control.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="use">
              <h2 className={heading}>What we use, and why</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">{LEGAL.operator} runs Parley and is responsible for this data.</p>
              <ul className="mt-4 flex max-w-[40rem] list-disc flex-col gap-2.5 ps-5 text-[15.5px] leading-relaxed text-muted-foreground">
                <li>Your name, username, password (kept only as a hash) and time zone: to give you an account.</li>
                <li>Your date of birth: checked once at sign-up, never kept.</li>
                <li>Your phone number, if you give one: see Phone numbers below.</li>
                <li>Who you talk to, when, and the size of files: to deliver messages and keep your devices in step.</li>
                <li>The kind of device you sign in on and its internet address: to show your devices, warn you about a new sign-in, and stop abuse.</li>
                <li>Your contacts, only if you choose to look for friends: their numbers are checked once and not kept.</li>
                <li>Your place, only when you share it: sealed for the people you share it with. Looking up a place by name sends that search to a map service, without your account.</li>
                <li>Reports you make and messages to support: to answer them.</li>
              </ul>
              <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">We do this because you asked for the service, because the law requires it, or to keep Parley safe. We don’t sell your data, show ads, or use it to train AI.</p>
            </section>

            <section id="sim">
              <h2 className={heading}>Phone numbers</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">Parley asks for a phone number only where an account needs one, which today is India. Your number is never shown to anyone. People can find you by it only if you have proved it with a code and turned on Find me by my number. If a code is sent, Google sends the text and learns the number.</p>
              <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">For an Indian mobile number, the law asks us to check that its SIM is in your phone. The Android app asks for the phone permission to do this. It reads which SIMs are in the phone and, where a SIM says, its number. That stays on the phone. Our server keeps only a number Android gives that SIM, and whether it was there at the last check, about once a day. The app does not read your calls or texts.</p>
            </section>

            <section id="share">
              <h2 className={heading}>Who else handles it</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">These companies do a job for Parley, and only for that:</p>
              <ul className="mt-4 flex max-w-[40rem] list-disc flex-col gap-2.5 ps-5 text-[15.5px] leading-relaxed text-muted-foreground">
                <li>Vultr: the servers and database, in Mumbai, India.</li>
                <li>Cloudflare: storage for encrypted files and backups, which may be outside India, and the check that a sign-up is a person.</li>
                <li>Google: carries phone alerts, sealed so it can’t read them.</li>
                <li>Stripe: payments for Parley Plus, if you buy it.</li>
              </ul>
              <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">We give data to police, a court or a government only when the law requires it. We can’t give the words of your messages or calls.</p>
            </section>

            <section id="keep">
              <h2 className={heading}>How long we keep it</h2>
              <ul className="mt-4 flex max-w-[40rem] list-disc flex-col gap-2.5 ps-5 text-[15.5px] leading-relaxed text-muted-foreground">
                <li>Your account’s data: until you delete it or your account.</li>
                <li>Delivered files that nobody has opened for a while leave the server and stay on your devices.</li>
                <li>The server’s encrypted backups: up to three weeks.</li>
                <li>If your account has an Indian number, Indian law makes us keep what you gave at sign-up (name, username, number and dates) for 180 days after the account is closed. It is kept sealed, and then deleted.</li>
              </ul>
            </section>

            <section id="cookies">
              <h2 className={heading}>Cookies and storage</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                Parley sets these cookies and no others. None of them is for advertising or analytics.
              </p>
              <dl className="mt-5 divide-y divide-[var(--glass-line)] border-t border-[var(--glass-line)]">
                <div className="grid gap-2 py-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
                  <dt className="font-semibold">
                    <code className="text-[15px]">parley_session</code>
                  </dt>
                  <dd className="text-[15.5px] leading-relaxed text-muted-foreground">Keeps you signed in on this browser. It is removed when you sign out.</dd>
                </div>
                <div className="grid gap-2 py-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
                  <dt className="font-semibold">
                    <code className="text-[15px]">parley_lang</code>
                  </dt>
                  <dd className="text-[15.5px] leading-relaxed text-muted-foreground">Remembers the language you chose.</dd>
                </div>
                <div className="grid gap-2 py-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
                  <dt className="font-semibold">
                    <code className="text-[15px]">parley_tz</code>
                  </dt>
                  <dd className="text-[15.5px] leading-relaxed text-muted-foreground">Your time zone, so message times are right from the moment a page opens.</dd>
                </div>
                <div className="grid gap-2 py-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
                  <dt className="font-semibold">
                    <code className="text-[15px]">parley-vw</code>, <code className="text-[15px]">parley-rm</code>, <code className="text-[15px]">parley-rows</code>
                  </dt>
                  <dd className="text-[15.5px] leading-relaxed text-muted-foreground">
                    The width of your screen, whether you asked for less motion, and how many chats fit in your list, so a page opens laid out for your device instead of jumping into place.
                  </dd>
                </div>
                <div className="grid gap-2 py-5 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
                  <dt className="font-semibold">
                    <code className="text-[15px]">parley_link</code>
                  </dt>
                  <dd className="text-[15.5px] leading-relaxed text-muted-foreground">
                    Holds a new device&apos;s place while it waits for approval to sign in. It is short-lived and cannot be read by the page&apos;s scripts.
                  </dd>
                </div>
              </dl>
              <p className="mt-6 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                A few settings, such as the prompts you have dismissed, stay in this browser&apos;s local storage. So do call links saved on this device.
              </p>
            </section>

            <section id="data">
              <h2 className={heading}>Your data</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                Settings, then Account, then Download my data gives you a ZIP of your profile, chats, media and settings. Encrypted text comes without its words,
                since the server can&apos;t read it. Your own copy of those words is on your device.
              </p>
            </section>

            <section id="rights">
              <h2 className={heading}>Your rights</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">You can see, correct, download and delete your data, and take back a permission you gave, at any time. Most of this is in Settings. For anything else, or to complain, write to <a href={`mailto:${LEGAL.grievanceEmail}`} className="font-medium text-foreground underline underline-offset-4">{LEGAL.grievanceEmail}</a>. We answer within 7 days.</p>
              <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">You can also complain to the privacy regulator where you live, such as the Office of the Australian Information Commissioner, or the Data Protection Board of India.</p>
            </section>

            <section id="children">
              <h2 className={heading}>Children</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">Parley is for people aged {MINIMUM_AGE} and over. If you think a younger child has an account, or you are a parent with a question about your child’s data, write to <a href={`mailto:${LEGAL.grievanceEmail}`} className="font-medium text-foreground underline underline-offset-4">{LEGAL.grievanceEmail}</a>.</p>
            </section>

            <section id="breach">
              <h2 className={heading}>If something goes wrong</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">If your data is ever exposed, we will tell you and the authorities, and say what happened and what to do.</p>
            </section>

            <section id="delete">
              <h2 className={heading}>Deleting your account</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                In Parley, on the web or in the Android app: Settings, then Account, then Delete account, and your password to confirm. It happens at once and
                can&apos;t be undone.
              </p>
              <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                What goes: your account, profile, photo and username, your devices and their keys, your messages, media and updates, your call history, your
                backups kept with Parley, and your place in every group, community and channel. The people you talked with see &ldquo;Deleted account&rdquo;
                where you were. What stays for a while: the server&apos;s own encrypted backups, for up to three weeks, and for an account with an
                Indian number, its sign-up details for 180 days, as Indian law requires.
              </p>
              <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                Can&apos;t sign in any more? Email{" "}
                <a href="mailto:support.parley@gmail.com?subject=Delete%20my%20Parley%20account" className="font-medium text-foreground underline underline-offset-4">
                  support.parley@gmail.com
                </a>{" "}
                with your username, and we&apos;ll delete it once we&apos;ve confirmed it is yours, within 30 days.
              </p>
            </section>

            <section id="changes">
              <h2 className={heading}>Changes</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">When this page changes in a way that matters, Parley says so in the app before it takes effect.</p>
            </section>
          </div>
        </div>
      </section>
    </LegalShell>
  );
}
