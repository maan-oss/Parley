"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { Plus, Radio } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Button, Empty, useIsDesktop, usePrefersReducedMotion } from "./ui";
import { useCalmMotion } from "./provider";
import { PUSHED, PullEdge, usePush } from "./screen-push";
import { whenIdle } from "./lazy";
import { ChannelList } from "./channel-list";
import { CreateChannel } from "./channel-create";
import { ChannelsContext, useOpenCreate } from "./channel-context";
import { goBack } from "./app-nav";

// The Channels pages. On a computer the list sits on the left, 360 px wide, and the open channel (or the empty state)
// fills the rest. On a phone the list is the whole page, and a channel opens as a second screen with its back arrow.
// The Create channel sheet lives here, so the list and the empty state can both open it.
// The open channel, drawn here from the address (its page only gives it one), so on a phone it can stay on the page while
// it slides off on the way back to the list. Its code loads when a channel first opens.
// The import stays inside dynamic() itself (next/dynamic only sees an import written there); the prefetch asks for the
// same chunk.
const ChannelFeed = dynamic(() => import("./channel-feed").then((m) => m.ChannelFeed));
const loadFeed = () => import("./channel-feed");

export function ChannelsFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { dir } = useI18n();
  const selectedId = /^\/channels\/([^/]+)/.exec(pathname)?.[1];
  const [creating, setCreating] = useState(false);
  const openCreate = useCallback(() => setCreating(true), []);
  const context = useMemo(() => ({ openCreate }), [openCreate]);
  // On a phone a channel is pushed over the list (screen-push.tsx), as a chat is over the chat list.
  const desktop = useIsDesktop();
  const calm = useCalmMotion();
  const reduce = usePrefersReducedMotion() || calm;
  const listRef = useRef<HTMLDivElement>(null);
  const paneRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const push = usePush({ under: listRef, over: paneRef, shade: shadeRef }, { top: !!selectedId, enabled: !desktop, rtl: dir === "rtl", still: reduce, onBack: () => goBack(router, "/channels") });
  const [last, setLast] = useState(selectedId);
  if (selectedId && selectedId !== last) setLast(selectedId);
  const shown = selectedId ?? (push.both ? last : undefined);
  // On a computer the pane beside the list moves on its own, as Communities' does: a channel opened slides in from the list's
  // side as it fades up, another one taking its place does the same a shorter way, and closing one fades the index back.
  const paneShown = useRef(shown);
  useLayoutEffect(() => {
    const prev = paneShown.current;
    paneShown.current = shown;
    const el = paneRef.current;
    if (!desktop || prev === shown || !el) return;
    if (reduce) {
      el.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 180, easing: "ease-out" });
      return;
    }
    const s = dir === "rtl" ? -1 : 1;
    const by = !shown ? 0 : prev ? 18 : 36;
    el.animate(
      [
        { transform: `translate3d(${s * by}px,${by ? 0 : 6}px,0)`, opacity: prev && shown ? 0.35 : 0.15 },
        { transform: "none", opacity: 1 },
      ],
      { duration: prev && shown ? 280 : 360, easing: "cubic-bezier(0.32, 0.72, 0, 1)" },
    );
  }, [shown, desktop, reduce, dir]);
  // The feed's code comes once the list has settled, so the first channel opened slides in drawn.
  useEffect(() => whenIdle(loadFeed, 1500), []);

  return (
    <ChannelsContext.Provider value={context}>
      <div className="relative flex min-h-0 min-w-0 flex-1">
        <div ref={listRef} className={cn("min-h-0 min-w-0 flex-col md:flex md:w-[360px] md:flex-none md:shrink-0 md:border-e md:border-foreground/[0.07] lg:w-[380px]", selectedId && !push.both ? "hidden" : "flex flex-1")}>
          <ChannelList selectedId={selectedId} />
        </div>
        {push.both && <div ref={shadeRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-black/[0.1] opacity-0" />}
        <div ref={paneRef} className={cn("relative min-h-0 min-w-0 flex-1 flex-col", selectedId || push.both ? "flex" : "hidden md:flex", push.both && PUSHED)}>
          {shown ? <ChannelFeed key={shown} id={decodeURIComponent(shown)} /> : children}
          <PullEdge push={push} />
        </div>
      </div>
      <CreateChannel open={creating} onClose={() => setCreating(false)} />
    </ChannelsContext.Provider>
  );
}

// The right side of the page when no channel is open: what channels are, and a way to make one.
export function ChannelIndex() {
  const { t } = useI18n();
  const openCreate = useOpenCreate();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Empty
        pane
        icon={Radio}
        art="channels"
        title={t("channels.emptyTitle")}
        action={
          <Button onClick={openCreate}>
            <Plus size={16} strokeWidth={2} aria-hidden />
            {t("channels.create")}
          </Button>
        }
      />
    </div>
  );
}
