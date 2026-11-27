"use client";

import { useI18n } from "./i18n";
import { Logo } from "./ui";
import { HANDOFF_TARGET } from "@/lib/first-run";

// The space beside the list on a computer when nothing is open, the same in every tab (Chats, Updates, Connect, Channels,
// Communities, Calls): the mark and "Parley for desktop", in the frame every empty pane uses (Empty, `pane`). A tab's own
// picture and its way forward stay with its list, so the two sides never say the same thing twice. `handoff`: the first
// run's mark lands here (Chats only, components/parley/first-run.tsx).
export function PaneRest({ handoff = false }: { handoff?: boolean }) {
  const { t } = useI18n();
  return (
    <div data-pane-rest className="hidden min-h-0 flex-1 flex-col items-center justify-center px-10 pb-[6vh] text-center split:flex">
      <span {...(handoff ? { [HANDOFF_TARGET]: "mark" } : {})} className="block">
        <Logo size={88} className="drop-shadow-[0_22px_28px_rgb(0_0_0/0.22)]" />
      </span>
      <h2 className="mt-6 text-[20px] font-semibold tracking-[-0.01em]">{t("chats.desktop.title")}</h2>
    </div>
  );
}
