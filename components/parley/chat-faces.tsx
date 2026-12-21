"use client";

import type { Chat, Id, User } from "@/lib/types";
import { cn } from "@/lib/cn";
import { noteUnreadAtOpen } from "@/lib/unread-at-open";
import { useI18n } from "./i18n";
import { Avatar } from "./ui";
import { useAppRouter } from "./app-nav";

// Picture mode (Settings → Appearance): the chats as big faces, three across, each with its first name under it and a dot
// with the count when something is waiting, for anyone who finds a list of names and lines hard to read. A tap opens the
// chat; a long press (or a right-click) opens its menu, as a row's does.
export function ChatFaces({ chats, me, markRead, onMenu, label }: { chats: Chat[]; me: User; markRead: (id: Id) => void; onMenu: (id: Id, x: number, y: number) => void; label: string }) {
  const router = useAppRouter();
  const { t } = useI18n();
  return (
    <ul role="list" aria-label={label} className="grid grid-cols-3 gap-x-2 gap-y-5 px-3 pt-3 pb-6 md:px-5" data-chat-faces>
      {chats.map((chat) => {
        const selfChat = chat.kind === "direct" && chat.memberIds.every((id) => id === me.id);
        const name = selfChat ? t("common.you") : chat.name;
        const first = chat.kind === "direct" ? name.split(" ")[0] : name;
        const waiting = chat.unread > 0;
        return (
          <li key={chat.id} className="flex justify-center">
            <a
              href={`/chats/${chat.id}`}
              data-chat-face={chat.id}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey) return;
                e.preventDefault();
                noteUnreadAtOpen(chat.id, chat.unread);
                markRead(chat.id);
                router.push(`/chats/${chat.id}`);
              }}
              onContextMenu={(e) => {
                e.preventDefault();
                onMenu(chat.id, e.clientX, e.clientY);
              }}
              className="focus-ring group flex w-full max-w-[124px] flex-col items-center gap-2 rounded-[22px] px-1 pt-1.5 pb-2 select-none [-webkit-touch-callout:none] transition-[scale,background-color] duration-150 active:scale-[0.96] active:bg-foreground/[0.06]"
            >
              <span className="relative">
                <Avatar name={selfChat ? me.name : chat.name} hue={chat.hue} photo={chat.photo} size={92} />
                {waiting && (
                  <span
                    aria-label={t("chats.unread", { count: chat.unread })}
                    className="absolute -end-1 -top-1 grid h-[30px] min-w-[30px] place-items-center rounded-full bg-(--badge) px-2 text-[15px] font-bold text-(--badge-text) tabular-nums shadow-[0_0_0_3px_var(--background)]"
                  >
                    {chat.unread > 99 ? "99+" : chat.unread}
                  </span>
                )}
              </span>
              <span dir="auto" className={cn("line-clamp-2 w-full text-center text-[16px] leading-[20px] tracking-[-0.01em] break-words", waiting ? "font-bold" : "font-semibold")}>
                {first}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
