"use client";

import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Megaphone, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Button, useIsDesktop, usePrefersReducedMotion } from "./ui";
import { useCalmMotion } from "./provider";
import { PUSHED, PullEdge, usePush } from "./screen-push";
import { whenIdle } from "./lazy";
import { ChannelList } from "./channel-list";
import { CreateChannel } from "./channel-create";
import { ChannelsContext } from "./channel-context";
import { goBack } from "./app-nav";
import { paneEnter } from "./shell";
import { PaneRest } from "./pane-rest";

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
  const [bare, setBare] = useState(false);
  const context = useMemo(() => ({ openCreate, bare, setBare }), [openCreate, bare]);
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
    paneEnter(el, !shown ? "close" : prev ? "swap" : "open", dir === "rtl", reduce);
  }, [shown, desktop, reduce, dir]);
  // The feed's code comes once the list has settled, so the first channel opened slides in drawn.
  useEffect(() => whenIdle(loadFeed, 1500), []);

  return (
    <ChannelsContext.Provider value={context}>
      <div className="relative flex min-h-0 min-w-0 flex-1">
        <div ref={listRef} className={cn("min-h-0 min-w-0 flex-col md:flex md:w-(--pane-w,360px) md:flex-none md:shrink-0 md:border-e md:border-foreground/[0.07]", selectedId && !push.both ? "hidden" : "flex flex-1")}>
          <ChannelList selectedId={selectedId} />
        </div>
        {push.both && <div ref={shadeRef} aria-hidden className="pointer-events-none absolute inset-0 z-10 bg-black/[0.1] opacity-0" />}
        <div ref={paneRef} className={cn("relative min-h-0 min-w-0 flex-1 flex-col", selectedId || push.both ? "flex" : "hidden md:flex", push.both && PUSHED)}>
          {/* Drawn from the address alone, whatever page the router has under it: moving between the list and a channel
              happens in place (app-nav.ts), so the page itself is empty. */}
          {shown ? <ChannelFeed key={shown} id={decodeURIComponent(shown)} /> : <ChannelIndex />}
          {children}
          <PullEdge push={push} />
        </div>
      </div>
      <CreateChannel open={creating} onClose={() => setCreating(false)} />
    </ChannelsContext.Provider>
  );
}

// The right side of the page when no channel is open (pane-rest.tsx): the Channels drawing and a line to pick one, or, with
// nothing followed and nothing to find, the empty screen with Create channel.
export function ChannelIndex() {
  const { bare, openCreate } = useContext(ChannelsContext);
  const { t } = useI18n();
  if (!bare) return <PaneRest art="desk-channels" icon={Megaphone} title={t("channels.pane.title")} text={t("channels.pane.text")} />;
  return (
    <PaneRest
      art="desk-channels"
      icon={Megaphone}
      title={t("channels.title")}
      text={t("channels.followingEmpty")}
      action={
        <Button onClick={openCreate}>
          <Plus size={15} /> {t("channels.create")}
        </Button>
      }
    />
  );
}
