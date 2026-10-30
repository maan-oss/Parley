"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Plus, Radio } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Button, Empty } from "./ui";
import { ChannelList } from "./channel-list";
import { CreateChannel } from "./channel-create";
import { ChannelsContext, useOpenCreate } from "./channel-context";

// The Channels pages. On a computer the list sits on the left, 360 px wide, and the open channel (or the empty state)
// fills the rest. On a phone the list is the whole page, and a channel opens as a second screen with its back arrow.
// The Create channel sheet lives here, so the list and the empty state can both open it.
export function ChannelsFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const selectedId = /^\/channels\/([^/]+)/.exec(pathname)?.[1];
  const [creating, setCreating] = useState(false);
  const openCreate = useCallback(() => setCreating(true), []);
  const context = useMemo(() => ({ openCreate }), [openCreate]);

  return (
    <ChannelsContext.Provider value={context}>
      <div className="relative flex min-h-0 min-w-0 flex-1">
        <div className={cn("min-h-0 min-w-0 flex-col md:flex md:w-[360px] md:shrink-0 md:border-e md:border-foreground/[0.07]", selectedId ? "hidden" : "flex flex-1")}>
          <ChannelList selectedId={selectedId} />
        </div>
        <div className={cn("relative min-h-0 min-w-0 flex-1 flex-col", selectedId ? "flex" : "hidden md:flex")}>{children}</div>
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
    <div className="flex min-h-0 flex-1 items-center justify-center">
      <Empty
        icon={Radio}
        art="channels"
        title={t("channels.emptyTitle")}
        text={t("channels.emptyText")}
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
