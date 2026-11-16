"use client";

import * as motion from "motion/react-m";
import { useMemo } from "react";
import { ArrowLeft, Star, StarOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "./provider";
import { Avatar, Empty, IconButton, spring, stagger, useFirstShow } from "./ui";
import { ScrollPage } from "./shell";
import { previewBody } from "./messages";
import { useI18n } from "./i18n";
import { goBack } from "./app-nav";

// Every starred message, newest first, or only one chat's when `chatId` is given. Tapping one opens its chat at that message.
export function StarredScreen({ chatId }: { chatId?: string }) {
  const { state } = useApp();
  const router = useRouter();
  const { t } = useI18n();
  const only = chatId ? state.chats.find((c) => c.id === chatId) : undefined;

  // Back to where it was opened from; opened on its own, back to the chat's info or to Chats.
  const back = () => {
    goBack(router, only ? `/chats/${only.id}/info` : "/chats");
  };

  return (
    <>
      <header className="flex items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-3 md:gap-2 md:px-6 md:pt-6">
        <IconButton label={t("common.back")} icon={ArrowLeft} mirror tone="ghost" onClick={back} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[20px] leading-tight font-bold tracking-[-0.01em]">{t("chats.starred")}</h1>
          {only && <p className="truncate text-[13px] text-muted-foreground"><bdi>{only.name}</bdi></p>}
        </div>
      </header>
      <ScrollPage>
        <StarredList chatId={chatId} />
      </ScrollPage>
    </>
  );
}

// The starred messages themselves, for the page above and for a chat's info, which shows its own in a sheet as it shows
// its media. `onOpen` runs as one is opened (the sheet closes).
export function StarredList({ chatId, onOpen }: { chatId?: string; onOpen?: () => void }) {
  const firstShow = useFirstShow("starred");
  const { state, act, lockedOpen } = useApp();
  const { t, format } = useI18n();
  const only = chatId ? state.chats.find((c) => c.id === chatId) : undefined;

  const items = useMemo(() => {
    const out = [];
    for (const chat of state.chats) {
      if (only && chat.id !== only.id) continue;
      // Starred messages from locked chats only show while Locked chats are open.
      if (chat.locked && !lockedOpen) continue;
      for (const m of state.messages[chat.id] ?? []) if (m.starred && !m.deleted) out.push({ m, chat });
    }
    return out.sort((a, b) => b.m.createdAt - a.m.createdAt);
  }, [state.chats, state.messages, lockedOpen, only]);

  if (items.length === 0) return <Empty icon={Star} art="starred" title={t("chats.starredEmpty.title")} text={t("chats.starredEmpty.text")} />;
  return (
    <ul role="list" className="flex flex-col px-2 md:px-4">
      {items.map(({ m, chat }, i) => {
        const sender = m.senderId === state.me.id ? t("common.you") : (state.users[m.senderId]?.name ?? t("common.unknown"));
        // One chat's list names who sent each; the full list names the chat (and who, in a group).
        const heading = only ? sender : chat.kind === "direct" ? chat.name : `${sender} · ${chat.name}`;
        return (
          <motion.li
            key={m.id}
            initial={firstShow ? { opacity: 0, y: 6 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: stagger(i) }}
            className="flex items-center gap-1 rounded-2xl pe-1 transition-colors hover:bg-foreground/[0.04]"
          >
            <Link href={`/chats/${chat.id}#m-${m.id}`} onClick={onOpen} className="flex min-w-0 flex-1 items-center gap-3.5 rounded-2xl px-2.5 py-2.5 focus-inset focus-visible:bg-foreground/[0.05]">
              <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={46} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className="min-w-0 flex-1 truncate text-[15px] font-semibold"><bdi>{heading}</bdi></span>
                  <span suppressHydrationWarning className="shrink-0 text-[12px] text-muted-foreground tabular-nums">{format.listTime(m.createdAt)}</span>
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[13.5px] text-muted-foreground">
                  <Star size={12} aria-hidden className="shrink-0 fill-current" />
                  <span className="min-w-0 flex-1 truncate" dir="auto">{previewBody(m, t)}</span>
                </span>
              </span>
            </Link>
            <IconButton label={t("chats.starredUnstar")} icon={StarOff} size="sm" tone="ghost" className="text-muted-foreground" onClick={() => act({ type: "star", messageId: m.id, value: false })} />
          </motion.li>
        );
      })}
    </ul>
  );
}
