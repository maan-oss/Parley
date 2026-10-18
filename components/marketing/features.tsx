"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { FEATURE_CARDS } from "./content";
import { VISUALS } from "./visuals";

// The six parts of the app, laid out two ways. On a wide screen the scroll walks through them: the words run down the
// left and a picture of each part changes beside them. On a phone they are a deck to swipe, with the next and previous
// buttons for anyone who can't swipe.
export function Features() {
  return (
    <section id="features" aria-labelledby="features-title" className="relative pt-24 md:pt-36">
      <div className="mx-auto max-w-[1180px] px-5">
        <h2 id="features-title" className="max-w-[16ch] text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[1.0] font-bold tracking-[-0.045em] text-balance">
          Everything you use, in one calm place.
        </h2>
        <p className="mt-5 max-w-[36rem] text-[16.5px] leading-relaxed text-muted-foreground lg:text-[18px]">
          <span className="lg:hidden">Swipe through the parts of Parley.</span>
          <span className="hidden lg:inline">Scroll to walk through it. Each part of Parley appears beside its words.</span>
        </p>
        <Link href="/features" className="mt-6 inline-flex items-center gap-2 text-[15.5px] font-semibold underline-offset-4 hover:underline">
          Every part of Parley, with its settings
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <div className="hidden lg:block">
        <Walkthrough />
      </div>
      <div className="lg:hidden">
        <Swipe />
      </div>
    </section>
  );
}

function Walkthrough() {
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    steps.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="mx-auto mt-20 grid max-w-[1180px] grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-16 px-5">
      <ol className="relative">
        {/* The progress rail: it fills as the reader moves down the list. */}
        <span aria-hidden className="absolute top-4 bottom-4 left-0 w-px bg-[var(--glass-line)]">
          <span
            className="block w-px bg-[var(--foreground)] transition-[height] duration-700 ease-out"
            style={{ height: `${((active + 1) / FEATURE_CARDS.length) * 100}%` }}
          />
        </span>
        {FEATURE_CARDS.map((card, i) => (
          <li key={card.id}>
            <article
              data-step={i}
              ref={(el) => {
                steps.current[i] = el;
              }}
              className="flex min-h-[62vh] flex-col justify-center pl-9"
            >
              <h3
                className={cn(
                  "text-[clamp(2.2rem,3.4vw,3.2rem)] leading-[1.02] font-bold tracking-[-0.045em] text-balance transition-opacity duration-500",
                  i === active ? "opacity-100" : "opacity-25",
                )}
              >
                {card.title}
              </h3>
              <p
                className={cn(
                  "mt-5 max-w-[30rem] text-[17.5px] leading-[1.65] text-muted-foreground transition-opacity duration-500",
                  i === active ? "opacity-100" : "opacity-40",
                )}
              >
                {card.body}
              </p>
            </article>
          </li>
        ))}
      </ol>

      <div className="sticky top-24">
        <div className="relative grid min-h-[36rem] content-center overflow-hidden rounded-[40px] bg-[var(--muted)] p-10">
          {FEATURE_CARDS.map((card, i) => {
            const Visual = VISUALS[card.id];
            return (
              <div
                key={card.id}
                aria-hidden={i !== active}
                className={cn(
                  "col-start-1 row-start-1 transition-[opacity,transform,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  i === active ? "translate-y-0 opacity-100 blur-0" : "pointer-events-none translate-y-6 opacity-0 blur-[3px]",
                )}
              >
                <div className="mx-auto w-full max-w-[460px]">
                  <Visual />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Swipe() {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = FEATURE_CARDS.length;

  // The distance from one card to the next, which is also how far a button moves the deck.
  function step() {
    const el = track.current;
    if (!el || el.children.length < 2) return 0;
    return (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
  }

  function onScroll() {
    const el = track.current;
    const s = step();
    if (!el || s <= 0) return;
    setIndex(Math.min(count - 1, Math.round(el.scrollLeft / s)));
  }

  function go(by: 1 | -1) {
    track.current?.scrollBy({ left: by * step(), behavior: "smooth" });
  }

  return (
    <div className="mt-10">
      <div
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-pl-5 px-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {FEATURE_CARDS.map((card, i) => {
          const Visual = VISUALS[card.id];
          return (
            <article
              key={card.id}
              aria-label={`${i + 1} of ${count}: ${card.title}`}
              className="glass flex w-[86vw] max-w-[380px] shrink-0 snap-start flex-col rounded-[28px] p-5"
            >
              <div className="h-[15.5rem]">
                <Visual />
              </div>
              <h3 className="mt-6 text-[1.7rem] leading-[1.06] font-bold tracking-[-0.035em] text-balance">{card.title}</h3>
              <p className="mt-3 text-[15.5px] leading-relaxed text-muted-foreground">{card.body}</p>
            </article>
          );
        })}
      </div>

      <div className="mt-5 flex items-center gap-3 px-5">
        <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-[var(--muted)]" aria-hidden>
          <span className="absolute inset-y-0 left-0 rounded-full bg-[var(--foreground)] transition-[width] duration-300" style={{ width: `${((index + 1) / count) * 100}%` }} />
        </div>
        <button
          type="button"
          aria-label="Previous part"
          onClick={() => go(-1)}
          disabled={index === 0}
          className="glass grid size-11 place-items-center rounded-full transition-opacity disabled:opacity-35"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Next part"
          onClick={() => go(1)}
          disabled={index === count - 1}
          className="glass grid size-11 place-items-center rounded-full transition-opacity disabled:opacity-35"
        >
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>
    </div>
  );
}
