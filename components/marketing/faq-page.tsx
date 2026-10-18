"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { FAQ, FAQ_TOPICS } from "./content";

const TOPICS = ["All", "Privacy", "Account", "People", "Language"] as const;
type Topic = (typeof TOPICS)[number];

// The questions, with topics beside them and a search box above. Each answer is a native disclosure, so it opens with
// no script and works with the keyboard and screen readers.
export function FaqPage() {
  const [topic, setTopic] = useState<Topic>("All");
  const [query, setQuery] = useState("");
  const items = useMemo(() => FAQ.map((item, i) => ({ ...item, topic: FAQ_TOPICS[i] })), []);
  const needle = query.trim().toLowerCase();
  const shown = items.filter(
    (item) => (topic === "All" || item.topic === topic) && (needle === "" || `${item.q} ${item.a}`.toLowerCase().includes(needle)),
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-14">
      <nav aria-label="Topics" className="-mx-5 lg:mx-0 lg:sticky lg:top-28 lg:self-start">
        <ul className="flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
          {TOPICS.map((name) => {
            const active = topic === name;
            return (
              <li key={name} className="shrink-0">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTopic(name)}
                  className={`inline-flex h-10 items-center rounded-full px-4 text-[14.5px] lg:w-full font-medium transition-[background-color,color] duration-200 active:scale-[0.98] lg:justify-start ${
                    active ? "bg-[var(--foreground)] text-[var(--background)]" : "text-muted-foreground hover:bg-[var(--muted)] hover:text-foreground"
                  }`}
                >
                  {name}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="min-w-0">
        <label className="glass flex h-12 items-center gap-3 rounded-full px-5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--ring)]">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className="sr-only">Search the questions</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the questions"
            className="w-full bg-transparent text-[15.5px] outline-none placeholder:text-muted-foreground"
          />
        </label>

        <p role="status" className="mt-5 text-[14px] text-muted-foreground">
          {shown.length === 1 ? "1 answer" : `${shown.length} answers`}
        </p>

        {shown.length ? (
          <div className="mt-2 divide-y divide-[var(--glass-line)] border-y border-[var(--glass-line)]">
            {shown.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-lg text-[18px] font-semibold tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ring)] [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <Plus className="size-5 shrink-0 transition-transform duration-300 group-open:rotate-45" aria-hidden />
                </summary>
                <p className="mt-4 max-w-[46rem] text-[16px] leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        ) : (
          <p className="mt-10 text-[16px] text-muted-foreground">Nothing matches. Try “calls” or “recovery”.</p>
        )}
      </div>
    </div>
  );
}
