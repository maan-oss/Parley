import { Check } from "lucide-react";
import { CookieNotice } from "./cookie-notice";
import { Details } from "./details";
import { Features } from "./features";
import { FinalCta } from "./final-cta";
import { Faq } from "./faq";
import { Footer } from "./footer";
import { Gallery } from "./gallery";
import { Hero } from "./hero";
import { Insights } from "./insights";
import { Marquee } from "./marquee";
import { IntroOverlay } from "./intro";
import { INTRO_SCRIPT } from "./intro-script";
import { Platforms } from "./platforms";
import { Privacy } from "./privacy";
import { PROOF } from "./content";
import { ScrollProgress } from "./motion-kit";
import { SiteHeader } from "./site-header";
import { Stats } from "./stats";
import { Statement } from "./statement";
import "./landing.css";

function Proof() {
  return (
    <section aria-label="What Parley does" className="relative px-5 pt-6 md:pt-10">
      <ul className="mx-auto flex max-w-[1180px] flex-wrap justify-center gap-2.5">
        {PROOF.map((item) => (
          <li key={item} className="glass inline-flex items-center gap-2 rounded-full py-2 pr-4 pl-3 text-[14px] font-medium">
            <Check className="size-3.5 shrink-0" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

// The page for people who aren't signed in. app/page.tsx sends signed-in people to their chats.
export function Landing() {
  return (
    <div data-landing className="landing relative min-h-dvh overflow-x-clip bg-background text-foreground">
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <IntroOverlay />
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-[var(--foreground)] px-4 py-2 text-[var(--background)] focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <SiteHeader />
      <main id="main">
        <Hero />
        <Proof />
        <Statement />
        <Stats />
        <Gallery />
        <Marquee />
        <Features />
        <Details />
        <Insights />
        <Privacy />
        <Platforms />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <CookieNotice />
    </div>
  );
}
