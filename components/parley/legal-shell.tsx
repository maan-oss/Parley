"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { BackChevron, IconButton } from "./ui";
import { goBack } from "./app-nav";
import { useI18n } from "./i18n";

// The terms, the privacy notes and the grievance page, as pages of the app: the app's own cream (or its night), its back
// arrow to wherever they were opened from (sign-in, Settings › Help), and a reading column, rather than a separate website in
// plain white with its own menus.
export function LegalShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <div className="app-canvas min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-20 flex h-[calc(env(safe-area-inset-top)+56px)] items-center px-2 pt-[env(safe-area-inset-top)] backdrop-blur-xl [background:color-mix(in_oklab,var(--background)_86%,transparent)] md:h-16 md:px-4">
        <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" onClick={() => goBack(router, "/")} />
      </header>
      <main id="main" className="relative pb-[max(2rem,env(safe-area-inset-bottom))]">
        {children}
      </main>
    </div>
  );
}
