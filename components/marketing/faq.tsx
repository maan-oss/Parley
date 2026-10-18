import { Plus } from "lucide-react";
import { FAQ } from "./content";

// Native disclosure elements: they open and close with no script, and the keyboard and screen readers work on them.
export function Faq() {
  return (
    <section id="help" aria-labelledby="help-title" className="relative px-5 pt-20 md:pt-36">
      <div className="mx-auto grid max-w-[1180px] gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="help-title" className="text-[clamp(2.4rem,4.8vw,4.6rem)] leading-[1.0] font-bold tracking-[-0.045em] text-balance">
            Questions people ask first.
          </h2>
          <a href="/faq" className="mt-8 inline-flex h-12 items-center rounded-full px-1 text-[16px] font-semibold underline decoration-[var(--glass-line)] decoration-2 underline-offset-[6px] transition-colors hover:decoration-[var(--foreground)]">
            Read every answer, by topic
          </a>
        </div>
        <div className="divide-y divide-[var(--glass-line)] border-y border-[var(--glass-line)]">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-lg text-[18px] font-semibold tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ring)] [&::-webkit-details-marker]:hidden">
                {item.q}
                <Plus className="size-5 shrink-0 transition-transform duration-300 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="mt-4 max-w-[46rem] text-[16px] leading-relaxed text-muted-foreground">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
