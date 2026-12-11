"use client";

import { useEffect, useState } from "react";
import { planKeyFromHash } from "@/lib/plans";
import { useI18n } from "./i18n";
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
    <div className="app-canvas min-h-dvh">
      <PlanView
        id={id}
        planKey={key}
        footer={
          <footer className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-3 px-6 pt-4 pb-[calc(env(safe-area-inset-bottom)+32px)] text-center" data-plan-footer>
            <p className="max-w-[34ch] text-[13.5px] leading-snug text-muted-foreground">{t("chats.plan.footer")}</p>
            <a href={signedIn ? "/new/chat" : "/welcome"} className="glass inline-flex h-11 items-center rounded-full px-5 text-[14.5px] font-semibold transition-[background-color,scale] hover:bg-foreground/[0.065] active:scale-[0.97]">
              {t("chats.plan.makeOwn")}
            </a>
          </footer>
        }
      />
    </div>
  );
}
