"use client";

import { messagePreview } from "@/lib/preview";
import type { Chat, Message, State } from "@/lib/types";
import { cn } from "@/lib/cn";
import { useI18n } from "./i18n";
import { Avatar } from "./ui";

// What a held chat shows over the blurred list, above its menu (ActionMenu's `preview`): who it is and the last few
// messages, as small bubbles. Looking here opens nothing, so nothing is marked read and no receipt is sent. A locked chat
// shows no messages. Short on room (a long menu on a small phone), the oldest lines give way first.
const SHOWN = 4;

export function ChatPeek({ chat, state }: { chat: Chat; state: Pick<State, "me" | "users" | "messages"> }) {
  const { lang, format } = useI18n();
  const partnerId = chat.kind === "direct" ? chat.memberIds.find((id) => id !== state.me.id) : undefined;
  const partner = partnerId ? state.users[partnerId] : undefined;
  const all: Message[] = chat.locked ? [] : (state.messages[chat.id] ?? []);
  const last = all.filter((m) => m.kind !== "system" && m.kind !== "pin" && !m.deleted).slice(-SHOWN);
  const group = chat.kind !== "direct";
  return (
    // A clean card with a crisp edge, as a phone's chat preview is: no wide soft shadow, which the lifted layer's own edges
    // cut off into a grey square around it.
    <div className="flex min-h-0 w-[min(340px,88vw)] flex-col overflow-hidden rounded-[22px] bg-background ring-1 ring-black/15 dark:ring-white/15">
      <div className="flex shrink-0 items-center gap-3 px-4 pt-4 pb-3">
        <Avatar name={chat.name} hue={chat.hue} photo={chat.photo || partner?.photo} size={44} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[16px] leading-tight font-semibold tracking-[-0.01em]">{chat.name}</p>
          {chat.lastAt > 0 && (
            <p suppressHydrationWarning className="mt-0.5 truncate text-[12.5px] text-muted-foreground tabular-nums">
              {format.listTime(chat.lastAt)}
            </p>
          )}
        </div>
      </div>
      {last.length > 0 && (
        <div className="flex min-h-0 flex-col justify-end gap-1 overflow-hidden border-t border-foreground/[0.08] px-3 pt-3 pb-3.5">
          {last.map((m) => {
            const mine = m.senderId === state.me.id;
            const who = group && !mine ? state.users[m.senderId]?.name.split(" ")[0] : undefined;
            return (
              <div key={m.id} className={cn("flex shrink-0", mine ? "justify-end" : "justify-start")}>
                <p
                  className={cn(
                    "line-clamp-3 max-w-[82%] rounded-[16px] px-3 py-1.5 text-[14px] leading-snug [overflow-wrap:anywhere]",
                    mine ? "rounded-ee-[6px] bg-(--bubble-out) text-(--bubble-out-text)" : "rounded-es-[6px] bg-(--bubble-in) text-foreground shadow-[inset_0_0_0_1px_rgb(31_29_26/0.05)]",
                  )}
                >
                  {who && <span className="block text-[11.5px] font-semibold opacity-70">{who}</span>}
                  {m.kind === "text" && !m.meta.undecryptable ? m.body : messagePreview(m, lang)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
