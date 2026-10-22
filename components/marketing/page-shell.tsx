import type { ReactNode } from "react";
import { Footer } from "./footer";
import { ScrollProgress } from "./motion-kit";
import { SiteHeader } from "./site-header";
import "./landing.css";

// The frame for every page that isn't the landing page: the same header and footer. Section links in them go back to
// the landing page. There is no cookie banner: Parley sets only the cookies it needs to work (the privacy page
// lists them), and none for advertising or analytics.
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div data-landing className="landing relative min-h-dvh overflow-x-clip bg-background text-foreground">
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-[var(--foreground)] px-4 py-2 text-[var(--background)] focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <SiteHeader base="/" />
      <main id="main" className="relative">
        {children}
      </main>
      <Footer base="/" />
    </div>
  );
}
