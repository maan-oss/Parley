import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/marketing/page-shell";

export const metadata: Metadata = {
  title: "Help · Parley",
  description: "Answers about Parley, and how to reach the team from the app.",
};

const routes = [
  { href: "/faq", title: "Questions", body: "Answers about encryption, passwords, your data, finding people and languages." },
  { href: "/privacy", title: "Privacy details", body: "What is encrypted, what the server sees, the controls you have, and every cookie." },
  { href: "/get", title: "Get the app", body: "Use Parley in a browser, or add it to your Home Screen on iPhone, Android or a computer." },
];

// Most questions end on one of three pages; a person already using Parley reaches the team from inside it. The
// same three destinations on both layouts. Wide screens: the headline on the left, the list on the right.
// Phones: the headline, then the list in one column, each row a full tap target.
export default function ContactRoute() {
  return (
    <PageShell>
      <section className="px-5 pt-20 pb-24 md:pt-36">
        <div className="mx-auto grid max-w-[1180px] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start lg:gap-20">
          <div className="lg:sticky lg:top-32">
            <h1 className="max-w-[16ch] text-[clamp(2.8rem,11vw,3.4rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance sm:text-[4.2rem] lg:text-[clamp(4rem,6vw,5.8rem)]">
              Help with Parley.
            </h1>
            <p className="mt-7 max-w-[32rem] text-[17px] leading-relaxed text-muted-foreground lg:text-[18px]">
              Most answers are on the pages here. Already using Parley? Settings, then Help and about, then Report a bug sends a note straight to the
              team, with the screen you were on and never your messages.
            </p>
          </div>

          <ul className="border-t border-[var(--glass-line)]">
            {routes.map((route) => (
              <li key={route.href} className="border-b border-[var(--glass-line)]">
                <Link
                  href={route.href}
                  className="group flex items-center gap-6 py-7 transition-colors duration-300 hover:text-[var(--foreground)] active:bg-[var(--muted)] lg:py-9"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[22px] font-semibold tracking-[-0.02em] lg:text-[26px]">{route.title}</span>
                    <span className="mt-2 block text-[15.5px] leading-relaxed text-muted-foreground lg:text-[16px]">{route.body}</span>
                  </span>
                  <span className="glass grid size-11 shrink-0 place-items-center rounded-full transition-transform duration-300 group-hover:translate-x-1">
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
