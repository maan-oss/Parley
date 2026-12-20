"use client";

import { useEffect, useState } from "react";
import { planKeyFromHash } from "@/lib/plans";
import { useI18n } from "./i18n";
import { Logo } from "./logo";
import { PlanView } from "./plan-view";

// A plan at its own address (app/plan/[id]), as anyone with the link opens it, in any browser. The key is read from the part
// of the address after "#", which the browser keeps to itself. Under the plan, a line about Parley for whoever doesn't have it.
export function PlanPage({ id, signedIn }: { id: string; signedIn: boolean }) {
  const { t } = useI18n();
  const [key, setKey] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setKey(planKeyFromHash(window.location.hash));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return (
    // The page scrolls itself: the app keeps the body still (globals.css), so a page that waited for the window to scroll
    // couldn't be scrolled at all on a phone or a computer.
    <div className="app-canvas h-dvh overflow-y-auto overscroll-y-contain [-webkit-overflow-scrolling:touch]" data-page-scroll>
      <PlanView
        id={id}
        planKey={key}
        footer={
          // Who made this: Parley, and a way to make one's own. One small card at the foot, after the plan, never before it.
          <footer className="mx-auto w-full max-w-[560px] px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+28px)]" data-plan-footer>
            <div className="glass flex flex-col gap-3.5 rounded-[22px] p-4">
              <div className="flex items-center gap-3">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-foreground/[0.06]">
                  <Logo size={20} />
                </span>
                <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-muted-foreground">{t("chats.plan.footer")}</p>
              </div>
              <a href={signedIn ? "/new/chat" : "/welcome"} className="metal inline-flex h-11 items-center justify-center rounded-full px-5 text-[14.5px] font-semibold transition-[scale] active:scale-[0.97]">
                {t("chats.plan.makeOwn")}
              </a>
            </div>
          </footer>
        }
      />
    </div>
  );
}
