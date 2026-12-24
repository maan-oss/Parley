"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { BackChevron, IconButton, useReduceMotion } from "./ui";
import { useSlidingPill } from "./sliding-pill";
import { goBack } from "./app-nav";
import { useI18n } from "./i18n";

// The terms, the privacy notes and the grievance page, as pages of the app: the app's own cream (or its night), a reading column
// with each part on its own card, and one bar over it: back to wherever they were opened from (sign-in, Settings › Help), and
// the page's parts, the one being read picked out, each a tap away.
export function LegalShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { t } = useI18n();
  const still = useReduceMotion();
  const page = useRef<HTMLDivElement>(null);
  const [parts, setParts] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  // A tap on a part holds the bar on it while the page travels there, past the ones between.
  const going = useRef(0);
  const heads = () => [...(page.current?.querySelectorAll<HTMLElement>("main h2") ?? [])];
  useLayoutEffect(() => {
    setParts(heads().map((h) => h.textContent?.trim() ?? ""));
  }, []);
  useEffect(() => {
    const el = page.current;
    if (!el) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      if (Date.now() < going.current) return;
      const all = heads();
      const end = el.scrollTop + el.clientHeight >= el.scrollHeight - 4;
      let i = 0;
      all.forEach((h, k) => {
        if (h.getBoundingClientRect().top < 150) i = k;
      });
      setAt(end && el.scrollTop > 0 ? all.length - 1 : i);
    };
    const on = () => (raf ||= requestAnimationFrame(read));
    el.addEventListener("scroll", on, { passive: true });
    return () => {
      el.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, []);
  const { row, pill } = useSlidingPill<HTMLDivElement, HTMLSpanElement>(`${parts.length}:${at}`, still);
  useEffect(() => {
    const box = row.current;
    const on = box?.querySelector<HTMLElement>("[data-pill-on]");
    if (box && on) box.scrollTo({ left: on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
  }, [at, still, row]);
  const go = (i: number) => {
    going.current = Date.now() + 700;
    setAt(i);
    const h = heads()[i];
    const card = h?.closest("section") ?? h;
    const el = page.current;
    if (card && el) el.scrollTo({ top: el.scrollTop + card.getBoundingClientRect().top - 84, behavior: still ? "auto" : "smooth" });
  };
  return (
    <div ref={page} data-page-scroll className="app-canvas min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background text-foreground">
      <header className="pointer-events-none sticky top-0 z-20 pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-[68px] max-w-[840px] items-center gap-2 ps-3 *:pointer-events-auto">
          <IconButton label={t("common.back")} icon={BackChevron} mirror tone="bar" className="shrink-0" onClick={() => goBack(router, "/")} />
          {parts.length > 1 && (
            <nav className="min-w-0 flex-1">
              <div ref={row} className="no-scrollbar relative flex gap-2 overflow-x-auto px-1 py-3 pe-5">
                <span ref={pill} aria-hidden className="metal pointer-events-none absolute top-0 left-0 z-0 rounded-full opacity-0" />
                {parts.map((p, i) => (
                  <button
                    key={p}
                    type="button"
                    data-pill-on={i === at ? "" : undefined}
                    aria-current={i === at || undefined}
                    onClick={() => go(i)}
                    className={cn("relative z-[1] h-9 shrink-0 rounded-full border border-transparent px-3.5 text-[13.5px] font-medium whitespace-nowrap transition-colors duration-200", i === at ? "text-(--metal-text)" : "glass text-muted-foreground")}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </nav>
          )}
        </div>
      </header>
      <main id="main" className="legal-page relative mx-auto max-w-[840px] px-4 pt-3 pb-[max(3rem,env(safe-area-inset-bottom))]">
        {children}
      </main>
    </div>
  );
}
