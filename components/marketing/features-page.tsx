"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { DETAIL_TILES, FEATURE_MENU, SIGN_IN_HREF } from "./content";
import { Tilt } from "./motion-kit";
import { VISUALS } from "./visuals";

// The four parts of the app, in the same order as the Features menu. Each part is shown with the small pictures
// from visuals.tsx that show what it does. Every feature listed is one the menu already names.
const INTROS: Record<string, string> = {
  Talk: "Chats, groups, and the tools that work inside a message.",
  Call: "Voice and video calls, and groups that call together.",
  Share: "Photos, video, and updates that last a day.",
  Control: "Choose who sees what, and lock the chats you keep to yourself.",
};

const PICTURES: Record<string, string[]> = {
  Talk: ["chats", "groups"],
  Call: ["calls"],
  Share: ["media", "status"],
  Control: ["privacy"],
};

const chip = "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-[14.5px] font-semibold transition-[background-color,color] duration-300";

function Pictures({ names }: { names: string[] }) {
  return (
    <div className="flex flex-col gap-4">
      {names.map((name) => {
        const Picture = VISUALS[name];
        return (
          <div key={name}>
            <Picture />
          </div>
        );
      })}
    </div>
  );
}

// One page, two arrangements. On a wide screen the parts run down the left and one preview stays beside them, changing
// as each part comes into view. On a phone each part carries its own pictures, and a bar of chips stays at the top.
export function FeaturesPage() {
  const sections = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.area));
        }
      },
      { rootMargin: "-40% 0px -45% 0px" },
    );
    sections.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <section aria-labelledby="features-page-title" className="px-5 pt-20 md:pt-36">
        <div className="mx-auto max-w-[1180px]">
          <h1
            id="features-page-title"
            className="max-w-[17ch] text-[clamp(2.7rem,11vw,3.6rem)] leading-[0.98] font-bold tracking-[-0.05em] text-balance sm:text-[4.4rem] lg:text-[clamp(3.6rem,6vw,5.8rem)]"
          >
            Everything Parley does, in four parts.
          </h1>
          <p className="mt-6 max-w-[36rem] text-[17px] leading-[1.6] text-muted-foreground lg:mt-8 lg:text-[18px]">
            Each part has its features and the settings that go with them. Scroll to move between parts.
          </p>
        </div>
      </section>

      <div className="mx-auto mt-12 max-w-[1180px] px-5 lg:mt-24 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-20">
        <div className="min-w-0">
          <nav
            aria-label="Parts of Parley"
            className="sticky top-[4.25rem] z-30 -mx-5 flex gap-2 overflow-x-auto bg-[var(--background)]/90 px-5 py-3 backdrop-blur-md [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden"
          >
            {FEATURE_MENU.map((group, i) => (
              <a
                key={group.title}
                href={`#${group.title.toLowerCase()}`}
                aria-current={i === active ? "true" : undefined}
                className={cn(chip, i === active ? "metal text-[var(--metal-text)]" : "glass text-muted-foreground")}
              >
                {group.title}
              </a>
            ))}
          </nav>

          {FEATURE_MENU.map((group, i) => (
            <section
              key={group.title}
              id={group.title.toLowerCase()}
              data-area={i}
              ref={(el) => {
                sections.current[i] = el;
              }}
              aria-labelledby={`${group.title.toLowerCase()}-title`}
              className={cn("scroll-mt-44 pb-20 lg:pb-32", i === 0 ? "pt-10 lg:pt-6" : "pt-16 lg:pt-28")}
            >
              <h2 id={`${group.title.toLowerCase()}-title`} className="text-[clamp(2.8rem,6vw,5rem)] leading-[0.96] font-bold tracking-[-0.055em]">
                {group.title}
              </h2>
              <p className="mt-4 max-w-[30rem] text-[17px] leading-relaxed text-muted-foreground lg:text-[18px]">{INTROS[group.title]}</p>

              <div className="mt-8 lg:hidden">
                <Pictures names={PICTURES[group.title]} />
              </div>

              <ul className="mt-10 divide-y divide-[var(--glass-line)] border-t border-[var(--glass-line)]">
                {group.links.map((link) => (
                  <li key={link.label} className="py-6">
                    <h3 className="text-[21px] font-semibold tracking-[-0.02em]">{link.label}</h3>
                    <p className="mt-2 max-w-[32rem] text-[16px] leading-relaxed text-muted-foreground">{link.note}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <aside className="hidden lg:sticky lg:top-28 lg:block lg:self-start">
          <nav aria-label="Parts of Parley" className="flex flex-wrap gap-2">
            {FEATURE_MENU.map((group, i) => (
              <a
                key={group.title}
                href={`#${group.title.toLowerCase()}`}
                aria-current={i === active ? "true" : undefined}
                className={cn(chip, i === active ? "metal text-[var(--metal-text)]" : "glass text-muted-foreground hover:text-foreground")}
              >
                {group.title}
              </a>
            ))}
          </nav>
          <Tilt max={4} className="mt-6">
            <div className="relative grid min-h-[38rem] content-center overflow-hidden rounded-[40px] bg-[var(--muted)] p-10">
              {FEATURE_MENU.map((group, i) => (
                <div
                  key={group.title}
                  aria-hidden={i !== active}
                  className={cn(
                    "col-start-1 row-start-1 transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    i === active ? "translate-y-0 opacity-100 blur-0" : "pointer-events-none translate-y-6 opacity-0 blur-[3px]",
                  )}
                >
                  <Pictures names={PICTURES[group.title]} />
                </div>
              ))}
            </div>
          </Tilt>
        </aside>
      </div>

      <section aria-labelledby="smaller-title" className="px-5 pt-16 md:pt-28">
        <div className="mx-auto max-w-[1180px]">
          <h2 id="smaller-title" className="max-w-[18ch] text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance">
            Smaller things, used every day.
          </h2>
          <ul className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {DETAIL_TILES.map((tile) => (
              <li key={tile.title} className="border-t border-[var(--glass-line)] pt-6">
                <h3 className="text-[19px] font-semibold tracking-[-0.02em]">{tile.title}</h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-muted-foreground">{tile.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Next steps" className="px-5 pt-24 md:pt-32">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href={SIGN_IN_HREF}
            className="metal inline-flex h-13 items-center justify-center gap-2 rounded-full px-7 text-[16px] font-semibold transition-[transform,filter] duration-200 hover:brightness-110 active:scale-[0.98]"
          >
            Get started
            <ArrowRight className="size-4" aria-hidden />
          </Link>
          <Link href="/how-it-works" className="glass inline-flex h-13 items-center justify-center rounded-full px-6 text-[16px] font-semibold">
            How a message travels
          </Link>
        </div>
      </section>
    </>
  );
}
