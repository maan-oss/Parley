"use client";

// Parley AI's row in the chat list, above the chats, as Meta AI sits in WhatsApp's. Kept apart from assistant-chat.tsx so the
// list doesn't load the chat to show a row. Settings > Chats can take it out of the list (lib/assistant/conversation.ts).
import { useSyncExternalStore } from "react";
import Link from "next/link";
import * as motion from "motion/react-m";
import { cn } from "@/lib/cn";
import { ASSISTANT_ID } from "@/lib/assistant/ask";
import { conversation, inList } from "@/lib/assistant/conversation";
import { spring } from "./ui";
import { useI18n } from "./i18n";
import { AssistantAvatar } from "./assistant-avatar";
import { AssistantBadge } from "./assistant-badge";

export function AssistantRow({ query, selectedId, desktop }: { query: string; selectedId?: string; desktop: boolean }) {
  const { t, format } = useI18n();
  const shown = useSyncExternalStore(inList.subscribe, inList.snapshot, inList.server);
  const turns = useSyncExternalStore(conversation.subscribe, conversation.snapshot, conversation.server);
  const name = t("assistant.name");
  const q = query.trim().toLowerCase();
  if (!shown || (q && !name.toLowerCase().includes(q) && !"parley ai".includes(q))) return null;
  const last = turns.at(-1);
  const said = last?.text || last?.points?.[0]?.text || last?.asks?.[0]?.text || (last?.subject ? t("thread.ai.catchMe", { name: last.subject.name }) : "");
  const preview = said.replace(/\*\*/g, "").replace(/\s+/g, " ").trim() || t("thread.ai.placeholder");
  const selected = selectedId === ASSISTANT_ID;
  return (
    <div className="relative">
      {selected && desktop && <motion.span layoutId="row-active" className="glass absolute inset-x-2 inset-y-0 rounded-2xl" transition={spring} />}
      <Link
        href={`/chats/${ASSISTANT_ID}`}
        prefetch={false}
        data-row=""
        aria-current={selected ? "page" : undefined}
        className={cn(
          "relative flex items-center gap-3 px-4 py-2.5 outline-none transition-colors duration-150 md:gap-3.5 md:px-4 md:py-2.5",
          !selected && "md:hover:bg-foreground/[0.04]",
          "focus-inset focus-visible:bg-foreground/[0.06] active:bg-foreground/[0.05] md:active:bg-transparent",
        )}
      >
        <AssistantAvatar size={desktop ? 46 : 52} />
        <span className="-mt-1 min-w-0 flex-1 md:mt-0">
          <span className="flex items-baseline justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[0.96875rem] leading-snug font-semibold tracking-[-0.01em]">{name}</span>
              <AssistantBadge />
            </span>
            {last && (
              <span suppressHydrationWarning className="shrink-0 text-[12px] leading-snug whitespace-nowrap text-muted-foreground tabular-nums">
                {format.listTime(last.at)}
              </span>
            )}
          </span>
          <span dir="auto" className="mt-0.5 block truncate text-start text-[0.875rem] leading-snug text-muted-foreground">
            {preview}
          </span>
        </span>
      </Link>
    </div>
  );
}
