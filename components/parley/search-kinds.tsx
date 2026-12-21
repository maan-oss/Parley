"use client";

// The chat list's search beyond chats and messages, as Telegram's has it: Media, Links, Files and Voice across every chat this
// device keeps (locked and hidden ones left out), matched against the words searched for (a caption, a file's name, a link).
// The same panes as a chat's own gallery (info.tsx, MediaBody), drawn into the list's page.

import { useMemo, useState } from "react";
import * as motion from "motion/react-m";
import { cn } from "@/lib/cn";
import type { Id, Message } from "@/lib/types";
import { fold } from "@/lib/search-fold";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { MediaBody, linksIn, type MediaTab } from "./info";
import { mediaItems } from "./messages";
import { PhotoViewer, type ViewerItem } from "./viewer";
import { messageText } from "./search-results";

export function SearchKinds({ kind, query, chatIds }: { kind: MediaTab; query: string; chatIds: Id[] }) {
  const { state } = useApp();
  const { t, lang } = useI18n();
  const [viewer, setViewer] = useState<{ items: ViewerItem[]; start: number } | null>(null);
  const q = fold(query.trim());
  const all = useMemo(() => {
    const out: Message[] = [];
    for (const id of chatIds) for (const m of state.messages[id] ?? []) if (!m.deleted) out.push(m);
    return out.sort((a, b) => a.createdAt - b.createdAt);
  }, [state.messages, chatIds]);
  const hit = (m: Message) => !q || fold(`${messageText(m)} ${m.meta.name ?? ""}`).includes(q);
  const photoMessages = all.filter((m) => (m.kind === "image" || m.kind === "album") && hit(m));
  const photos = photoMessages.flatMap((m) => mediaItems(m, state.users[m.senderId]?.name ?? t("common.unknown"), lang));
  const photoDates = photoMessages.flatMap((m) => mediaItems(m, "", lang).map(() => m.createdAt));
  // A link is found by its own address or by the words around it.
  const links = linksIn(q ? all.filter(hit) : all);
  const docs = all.filter((m) => m.kind === "document" && m.meta.src && hit(m));
  const voices = all.filter((m) => m.kind === "voice" && m.meta.src && hit(m));
  return (
    <>
      <MediaBody bare shown={kind} initial={kind} photos={photos} photoDates={photoDates} docs={docs} voices={voices} state={state} links={links} onOpenPhoto={(start) => setViewer({ items: photos, start })} />
      {viewer && <PhotoViewer key={viewer.items[viewer.start]?.key} items={viewer.items} start={viewer.start} onClose={() => setViewer(null)} />}
    </>
  );
}

const TABS = ["chats", "media", "links", "docs", "audio"] as const;

// The tabs under the search field: Chats (the chats and messages found, the list's own), then the rest, a pill gliding to the
// one picked.
export function SearchTabs({ tab, onTab }: { tab: string; onTab: (tab: (typeof TABS)[number]) => void }) {
  const { t } = useI18n();
  const label = (k: (typeof TABS)[number]) => (k === "chats" ? t("chats.title") : k === "media" ? t("info.media.tabMedia") : k === "links" ? t("info.media.tabLinks") : k === "docs" ? t("info.media.tabDocs") : t("info.media.tabAudio"));
  return (
    <div data-search-keep role="tablist" aria-label={t("info.media.title")} className="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pt-1 pb-2 md:px-6">
      {TABS.map((k) => {
        const on = tab === k;
        return (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={on}
            data-search-kind={k}
            onClick={() => onTab(k)}
            className={cn("relative shrink-0 rounded-full px-3.5 py-1.5 text-[13.5px] font-medium transition-colors duration-200", on ? "text-(--metal-text)" : "text-muted-foreground hover:text-foreground")}
          >
            {on && <motion.span layoutId="search-tab-pill" aria-hidden className="metal absolute inset-0 rounded-full" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.18 }} />}
            <span className="relative">{label(k)}</span>
          </button>
        );
      })}
    </div>
  );
}
