"use client";

import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import { HANDOFF_TARGET } from "@/lib/first-run";
import { useI18n } from "./i18n";
import { DESK_PICTURE, DESK_PICTURE_NIGHT, deskSeen, markSeen } from "./empty-art";

// The space beside the list on a computer or a tablet when nothing is open, the same in every tab (Chats, Updates, Connect, Channels,
// Communities, Calls), as WhatsApp's is: one wide desk scene, what Parley on a computer is for, and that it is
// end-to-end encrypted at the foot. The list beside it keeps its own empty screen and its own picture. `handoff`: the first
// run's mark lands on the scene (Chats only, components/parley/first-run.tsx).
export function PaneRest({ handoff = false }: { handoff?: boolean }) {
  const { t } = useI18n();
  // Shown whole at once when it has been drawn before; otherwise it fades up as it arrives, the words with it.
  const [shown, setShown] = useState(deskSeen);
  // A slow picture doesn't keep the words away for long.
  useEffect(() => {
    if (shown) return;
    const id = window.setTimeout(() => setShown(true), 1200);
    return () => window.clearTimeout(id);
  }, [shown]);
  const ready = (img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) {
      markSeen(DESK_PICTURE);
      setShown(true);
    }
  };
  return (
    <div data-pane-rest className="hidden min-h-0 flex-1 flex-col items-center split:flex">
      <div className={cn("flex min-h-0 w-full flex-1 flex-col items-center justify-center px-10 pt-6 text-center transition-opacity duration-300 ease-out", !shown && "opacity-0")}>
        {[DESK_PICTURE, DESK_PICTURE_NIGHT].map((src, night) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          ref={ready}
          src={src}
          alt=""
          width={1080}
          height={742}
          decoding="async"
          fetchPriority="high"
          draggable={false}
          onLoad={() => {
            markSeen(DESK_PICTURE);
            setShown(true);
          }}
          onError={() => setShown(true)}
          {...(handoff && !night ? { [HANDOFF_TARGET]: "art" } : {})}
          className={cn("h-auto w-[min(420px,74%)] select-none", night ? "hidden dark:block" : "block dark:hidden")}
        />
        ))}
        {/* A computer's words speak of the computer; a tablet's (the same panes, worked with a finger) of Parley itself. */}
        <h2 className="mt-8 text-[26px] leading-tight font-semibold tracking-[-0.02em] text-balance touch:hidden">{t("chats.desktop.title")}</h2>
        <p className="mt-2.5 max-w-[42ch] text-[15px] leading-relaxed text-pretty text-muted-foreground touch:hidden">{t("chats.desktop.text")}</p>
        <h2 className="mt-8 hidden text-[28px] leading-tight font-semibold tracking-[-0.02em] text-balance touch:block">Parley</h2>
        <p className="mt-2.5 hidden max-w-[36ch] text-[16px] leading-relaxed text-pretty text-muted-foreground touch:block">{t("auth.welcome.tagline")}</p>
      </div>
      <p className="flex shrink-0 items-center gap-1.5 pt-4 pb-7 text-[13px] text-muted-foreground">
        <Lock size={13} strokeWidth={2} aria-hidden />
        {t("calls.screen.encrypted")}
      </p>
    </div>
  );
}
