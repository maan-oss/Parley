"use client";

// The chat list's search beyond chats and messages, as Telegram's has it: Media, Links, Files and Voice across every chat this
// device keeps (locked and hidden ones left out), matched against the words searched for (a caption, a file's name, a link).
// The same panes as a chat's own gallery (info.tsx, MediaBody), drawn into the list's page.

import { useMemo, useState } from "react";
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
      <MediaBody bare shown={kind} initial={kind} photoMessages={photoMessages} photos={photos} photoDates={photoDates} docs={docs} voices={voices} state={state} links={links} onOpenPhoto={(start) => setViewer({ items: photos, start })} />
      {viewer && <PhotoViewer key={viewer.items[viewer.start]?.key} items={viewer.items} start={viewer.start} onClose={() => setViewer(null)} />}
    </>
  );
}

const KINDS = ["media", "links", "docs", "audio"] as const;
type SearchKind = "chats" | (typeof KINDS)[number];

// The kinds under the search field, each a filter to tap: it lights where it stands, its colour growing out from its own middle,
// and tapping it again puts it out, back to the chats and messages found ("chats"). The Android app's TapChips.
export function SearchTabs({ tab, onTab }: { tab: string; onTab: (tab: SearchKind) => void }) {
  const { t } = useI18n();
  const label = (k: (typeof KINDS)[number]) => (k === "media" ? t("info.media.tabMedia") : k === "links" ? t("info.media.tabLinks") : k === "docs" ? t("info.media.tabDocs") : t("info.media.tabAudio"));
  return (
    <div data-search-keep role="group" aria-label={t("info.media.title")} className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-1 pb-2 md:px-6">
      {KINDS.map((k) => {
        const on = tab === k;
        return (
          <button
            key={k}
            type="button"
            aria-pressed={on}
            data-search-kind={k}
            onClick={() => onTab(on ? "chats" : k)}
            className="glass relative isolate h-9 shrink-0 overflow-hidden rounded-full px-4 text-[14px] font-medium transition-[scale] duration-200 ease-[cubic-bezier(0.34,1.4,0.64,1)] active:scale-[0.93]"
          >
            <span aria-hidden className={cn("metal absolute inset-0 -z-10 rounded-full transition-[scale,opacity]", on ? "scale-100 opacity-100 duration-[320ms] ease-[cubic-bezier(0.34,1.3,0.64,1)]" : "scale-50 opacity-0 duration-200 ease-out")} />
            <span className={cn("transition-colors duration-200", on ? "text-(--metal-text)" : "text-muted-foreground")}>{label(k)}</span>
          </button>
        );
      })}
    </div>
  );
}
