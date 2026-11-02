"use client";

import * as motion from "motion/react-m";
import { Clock3 } from "lucide-react";
import { messagePreview } from "@/lib/preview";
import type { Chat, Message } from "@/lib/types";
import { useAppRouter } from "./app-nav";
import { useI18n } from "./i18n";
import { Avatar, Sheet, spring, useReduceMotion } from "./ui";

export interface WaitingMessage {
  message: Message;
  chat: Chat;
}

// What is waiting to go while there is no network, from the "Waiting for network" bar (shell.tsx): every text, photo, voice
// message and file sent meanwhile, oldest first, with its chat and its clock. They go by themselves, in that order, once
// the network is back; a tap opens the chat at the message.
export function WaitingSheet({ open, onClose, list }: { open: boolean; onClose: () => void; list: WaitingMessage[] }) {
  const { t, lang, format } = useI18n();
  const router = useAppRouter();
  const reduce = useReduceMotion();
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.waiting.title")}>
      <div data-waiting-list className="flex flex-col px-3 pb-6">
        <p className="px-2 pb-3 text-[13.5px] leading-snug text-muted-foreground">{t("chats.waiting.note")}</p>
        {list.length === 0 && <p className="px-2 py-6 text-center text-[14.5px] text-muted-foreground">{t("chats.waiting.none")}</p>}
        {list.map(({ message: m, chat }, i) => (
          <motion.button
            key={m.id}
            type="button"
            data-waiting-row={m.id}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: reduce ? 0 : Math.min(i, 8) * 0.03 }}
            onClick={() => {
              onClose();
              router.push(`/chats/${chat.id}#m-${m.id}`);
            }}
            className="focus-inset flex min-h-[60px] w-full items-center gap-3 rounded-2xl px-2 py-2 text-start transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.07]"
          >
            <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={44} />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate text-[15px] font-semibold tracking-[-0.01em]">{chat.name}</span>
                <span suppressHydrationWarning className="flex shrink-0 items-center gap-1 text-[12px] text-muted-foreground tabular-nums">
                  <Clock3 size={12} strokeWidth={2.2} aria-label={t("chats.waiting.clock")} />
                  {format.clock(m.createdAt)}
                </span>
              </span>
              <span dir="auto" className="mt-0.5 block truncate text-[13.5px] text-muted-foreground">
                {messagePreview(m, lang)}
              </span>
            </span>
          </motion.button>
        ))}
      </div>
    </Sheet>
  );
}
