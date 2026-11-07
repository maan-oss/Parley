import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus, ShieldCheck } from "lucide-react";
import { PageShell } from "@/components/marketing/page-shell";
import { Tilt } from "@/components/marketing/motion-kit";
import { PRIVACY_CONTROLS, PRIVACY_ENCRYPTED, PRIVACY_NOT_YET, PRIVACY_SERVER_KNOWS } from "@/components/marketing/content";

export const metadata: Metadata = {
  title: "Privacy · Parley",
  description: "What Parley encrypts, what the server can see, the controls you have, and every cookie the site sets.",
};

const sections = [
  { id: "encryption", label: "Encryption" },
  { id: "server", label: "What the server sees" },
  { id: "controls", label: "Your controls" },
  { id: "sim", label: "Phone numbers and SIM" },
  { id: "cookies", label: "Cookies and storage" },
  { id: "data", label: "Your data" },
];

const heading = "text-[clamp(2rem,3.8vw,2.9rem)] leading-[1.05] font-bold tracking-[-0.04em] text-balance";

export default function PrivacyRoute() {
  return (
    <PageShell>
      <section className="px-5 pt-20 pb-24 md:pt-36">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
          <nav aria-label="On this page" className="-mx-5 lg:mx-0 lg:sticky lg:top-28 lg:self-start">
            <ul className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
              {sections.map((s) => (
                <li key={s.id} className="shrink-0">
                  <a
                    href={`#${s.id}`}
                    className="inline-flex h-10 items-center rounded-full px-4 text-[14.5px] font-medium text-muted-foreground transition-colors hover:bg-[var(--muted)] hover:text-foreground"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <h1 className="max-w-[20ch] text-[clamp(2.6rem,5.4vw,4.4rem)] leading-[1.0] font-bold tracking-[-0.05em] text-balance">
              What stays private, and what doesn&apos;t yet.
            </h1>
            <p className="mt-6 max-w-[36rem] text-[17px] leading-relaxed text-muted-foreground">
              Each claim on the home page, with its limit written next to it.
            </p>

            <section id="encryption" className="mt-20 scroll-mt-28">
              <h2 className={heading}>Encryption</h2>
              <p className="mt-5 max-w-[40rem] text-[16.5px] leading-relaxed text-muted-foreground">
                Each message is sealed separately for every device in the chat, your own devices included. Here is what that covers, and what it doesn&apos;t yet.
              </p>
              <div className="mt-8 grid gap-3 md:grid-cols-2">
                <Tilt max={3} className="h-full">
                  <div className="glass h-full rounded-[28px] p-7 md:p-9">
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
                </Tilt>
                <Tilt max={3} className="h-full">
                  <div className="h-full rounded-[28px] border border-[var(--glass-line)] bg-[var(--muted)] p-7 md:p-9">
                    <p className="flex items-center gap-2.5 text-[18px] font-semibold">
                      <Minus className="size-5" aria-hidden /> Not encrypted yet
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
                </Tilt>
              </div>
            </section>

            <section id="server" className="mt-20 scroll-mt-28">
              <h2 className={heading}>What the server sees</h2>
              <p className="mt-5 max-w-[40rem] text-[16.5px] leading-relaxed text-muted-foreground">{PRIVACY_SERVER_KNOWS}</p>
            </section>

            <section id="controls" className="mt-20 scroll-mt-28">
              <h2 className={heading}>Your controls</h2>
              <p className="mt-5 max-w-[40rem] text-[16.5px] leading-relaxed text-muted-foreground">
                Settings, then Privacy, holds these. The server enforces each choice, not only the app.
              </p>
              <div className="mt-8 grid gap-3 md:grid-cols-2">
                {PRIVACY_CONTROLS.map((control) => (
                  <div key={control.label} className="rounded-[24px] border border-[var(--glass-line)] p-6">
                    <p className="text-[16.5px] font-semibold tracking-[-0.01em]">{control.label}</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{control.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="sim" className="mt-20 scroll-mt-28">
              <h2 className={heading}>Phone numbers and SIM</h2>
              <p className="mt-5 max-w-[40rem] text-[16.5px] leading-relaxed text-muted-foreground">
                An account with an Indian mobile number is tied to the SIM card in the phone it was set up on. In the Parley app
                on Android, the app covers itself when that SIM has been missing from the phone for an hour, and uncovers when it is
                back. A browser cannot read the SIM, so an account with an Indian number signs in to a browser only through a link
                from the Parley app on its phone, and a browser session ends after six hours.
              </p>
              <p className="mt-4 max-w-[40rem] text-[16.5px] leading-relaxed text-muted-foreground">
                On iPhone, Parley cannot read which SIM card is in the phone, so the SIM check does not run there.
              </p>
            </section>

            <section id="cookies" className="mt-20 scroll-mt-28">
              <h2 className={heading}>Cookies and storage</h2>
              <p className="mt-5 max-w-[40rem] text-[16.5px] leading-relaxed text-muted-foreground">
                Parley sets these cookies and no others. None of them is for advertising or analytics.
              </p>
              <dl className="mt-8 divide-y divide-[var(--glass-line)] border-y border-[var(--glass-line)]">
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

            <section id="data" className="mt-20 scroll-mt-28">
              <h2 className={heading}>Your data</h2>
              <p className="mt-5 max-w-[40rem] text-[16.5px] leading-relaxed text-muted-foreground">
                Settings, then Account, then Download my data gives you a ZIP of your profile, chats, media and settings. Encrypted text comes without its words,
                since the server can&apos;t read it. Your own copy of those words is on your device.
              </p>
              <p className="mt-8">
                <Link href="/faq" className="glass inline-flex h-11 items-center rounded-full px-5 text-[15px] font-semibold">
                  Read the questions
                </Link>
              </p>
            </section>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
