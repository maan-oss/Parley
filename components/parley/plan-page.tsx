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
            {/* Who made this page, and the way into the rest of Parley: for someone without it, the app itself (the plan's
                people are there to message, call and plan with); for someone who has it, making a plan of their own. */}
            <div className="flex flex-col gap-3.5 rounded-[24px] border border-white/14 bg-white/[0.11] p-4 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-white [--logo:#151311]">
                  <Logo size={22} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold">{signedIn ? t("chats.plan.makeOwn") : t("chats.plan.getTitle")}</p>
                  <p className="text-[13.5px] leading-snug text-muted-foreground">{signedIn ? t("chats.plan.footer") : t("chats.plan.getText")}</p>
                </div>
              </div>
              <a href={signedIn ? "/new/chat" : "/get"} className="metal inline-flex h-11 items-center justify-center rounded-full px-5 text-[14.5px] font-semibold transition-[scale] active:scale-[0.97]" data-plan-get>
                {signedIn ? t("chats.plan.makeOwn") : t("chats.plan.getButton")}
              </a>
              {!signedIn && (
                <a href="/welcome" className="-mt-1 text-center text-[13.5px] font-medium text-muted-foreground underline-offset-4 hover:underline">
                  {t("chats.plan.makeOwn")}
                </a>
              )}
            </div>
          </footer>
        }
      />
    </div>
  );
}
