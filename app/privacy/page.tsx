import type { Metadata } from "next";
import { Check, Minus, ShieldCheck } from "lucide-react";
import { LegalShell } from "@/components/parley/legal-shell";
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
                  <div className="h-full rounded-[20px] bg-foreground/[0.04] p-5">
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
                  <div className="h-full rounded-[20px] bg-foreground/[0.04] p-5">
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
                  <div key={control.label} className="rounded-[20px] bg-foreground/[0.04] p-5">
                    <p className="text-[16.5px] font-semibold tracking-[-0.01em]">{control.label}</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{control.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="sim">
              <h2 className={heading}>Phone numbers</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                Parley asks for a phone number only where an account needs one, which today is India. Everyone else can add one in
                Settings, where that is offered, or go without. Your number is never shown to anyone. People can find you by it only
                when you have proved it is yours with a code sent by text message and turned on Find me by my number. When a code is
                sent, Google sends the text and learns the number.
              </p>
              <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                An account with an Indian mobile number signs in to a browser only through a link from the Parley app on its phone,
                and that browser session ends after six hours.
              </p>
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

            <section id="delete">
              <h2 className={heading}>Deleting your account</h2>
              <p className="mt-5 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                In Parley, on the web or in the Android app: Settings, then Account, then Delete account, and your password to confirm. It happens at once and
                can&apos;t be undone.
              </p>
              <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                What goes: your account, profile, photo and username, your devices and their keys, your messages, media and updates, your call history, your
                backups kept with Parley, and your place in every group, community and channel. The people you talked with see &ldquo;Deleted account&rdquo;
                where you were. What stays for a while: the server&apos;s own encrypted database backups, which roll over and hold nothing of yours after three
                weeks.
              </p>
              <p className="mt-4 max-w-[40rem] text-[15.5px] leading-relaxed text-muted-foreground">
                Can&apos;t sign in any more? Email{" "}
                <a href="mailto:support.parley@gmail.com?subject=Delete%20my%20Parley%20account" className="font-medium text-foreground underline underline-offset-4">
                  support.parley@gmail.com
                </a>{" "}
                with your username, and we&apos;ll delete it once we&apos;ve confirmed it is yours, within 30 days.
              </p>
            </section>
          </div>
        </div>
      </section>
    </LegalShell>
  );
}
