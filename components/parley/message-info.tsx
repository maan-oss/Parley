"use client";

import type { CSSProperties } from "react";
import * as motion from "motion/react-m";
import { Check, CheckCheck, Clock, Eye, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Chat, Message, State } from "@/lib/types";
import type { Key } from "@/lib/i18n";
import { Sheet, spring, revealWhenLoaded } from "./ui";
import { captionOf, previewBody, quoteThumb } from "./messages";
import { Tail } from "./bubble-tail";
import { useI18n } from "./i18n";

// The bubble settings the chat draws its messages with. The sheet is portalled out of the chat's stage, so it can't
// inherit them; it's handed the same ones, or its preview falls back to the app's default bubble colour.
export interface BubbleScope {
  shape: string;
  style?: CSSProperties;
}

// "Message info" for one of your own messages: the message as it looks in the chat, then when it was sent, when it was
// delivered and when it was read, each with its time and day, as a short timeline.
export function MessageInfoSheet({ message, state, chat, onClose, scope }: { message: Message | null; state: State; chat: Chat; onClose: () => void; scope: BubbleScope }) {
  const { t } = useI18n();
  return (
    <Sheet open={!!message} onClose={onClose} title={t("thread.msg.info")}>
      {message && <InfoBody message={message} state={state} chat={chat} scope={scope} />}
    </Sheet>
  );
}

interface Step {
  key: "sent" | "delivered" | "read";
  label: Key;
  icon: LucideIcon;
  // Reached: the message got this far.
  done: boolean;
  // When, if this device was told.
  at: number | undefined;
  pending: Key;
}

function InfoBody({ message: m, state, chat, scope }: { message: Message; state: State; chat: Chat; scope: BubbleScope }) {
  const { t, format } = useI18n();
  const readers = chat.memberIds.filter((id) => id !== state.me.id).map((id) => state.users[id]).filter(Boolean);
  const partner = chat.kind === "direct" ? readers[0] : undefined;
  // A sent message that hasn't reached the server yet shows its clock icon rather than a time.
  const sending = m.ticks === "sending";
  const read = m.ticks === "read" || m.ticksAt?.read !== undefined;
  // Read means it was delivered too, at the latest when it was read, even where the delivery itself wasn't recorded.
  const delivered = read || m.ticks === "delivered" || m.ticksAt?.delivered !== undefined;
  const steps: Step[] = [
    { key: "sent", label: sending ? "thread.info.sending" : "thread.info.sent", icon: sending ? Clock : Check, done: !sending, at: sending ? undefined : m.createdAt, pending: "thread.info.sending" },
    { key: "delivered", label: "thread.info.delivered", icon: CheckCheck, done: delivered, at: m.ticksAt?.delivered ?? (read ? m.ticksAt?.read : undefined), pending: "thread.info.notDelivered" },
    { key: "read", label: "thread.info.read", icon: Eye, done: read, at: m.ticksAt?.read, pending: "thread.info.notRead" },
  ];
  const thumb = quoteThumb(m);
  const words = m.kind === "text" ? m.body : captionOf(m) || previewBody(m, t);

  return (
    <div className="flex flex-col gap-5 px-5 pt-1 pb-6">
      {/* The message itself, as it looks in the chat. */}
      <div data-chat-bubble={scope.shape} style={scope.style} className="flex justify-end pe-2">
        <div className="relative flex max-w-[86%] flex-col gap-1.5 rounded-[18px] rounded-se-none bg-(--bubble-out) p-[3px] text-start text-(--bubble-out-text) shadow-[0_1px_1px_rgb(31_29_26/0.07)]">
          <Tail mine />
          {thumb && (
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={revealWhenLoaded} src={thumb} alt="" className="max-h-[180px] w-full min-w-[160px] rounded-[15px] rounded-se-[3px] object-cover" />
          )}
          <p className="px-2.5 pt-1 pb-1.5 text-[14.5px] leading-snug">
            <span dir="auto" className="line-clamp-4 [overflow-wrap:anywhere]">{m.deleted ? previewBody(m, t) : words}</span>
            <span className="mt-1 flex items-center justify-end gap-1 text-[11px] leading-none opacity-70">
              {m.edited && !m.deleted && <span>{t("thread.edited")}</span>}
              <time dir="ltr" suppressHydrationWarning className="tabular-nums">{format.clock(m.createdAt)}</time>
            </span>
          </p>
        </div>
      </div>

      <ol role="list" aria-label={t("thread.msg.info")} className="glass flex flex-col rounded-[22px] px-4 py-1.5">
        {steps.map((s, i) => {
          const next = steps[i + 1];
          return (
            <motion.li
              key={s.key}
              initial={{ opacity: 0, transform: "translateY(6px)" }}
              animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
              transition={{ ...spring, delay: 0.05 + i * 0.06 }}
              data-info-step={s.key}
              data-done={s.done ? "true" : "false"}
              className="relative flex items-center gap-3.5 py-3"
            >
              {/* The line down to the next step: solid once the message has got that far. */}
              {next && (
                <span
                  aria-hidden
                  className={cn("absolute start-[17px] top-[calc(50%+21px)] h-[calc(100%-42px)] w-[2px] rounded-full", next.done ? "bg-foreground/45" : "bg-foreground/[0.12]")}
                />
              )}
              <span
                className={cn(
                  "relative grid size-9 shrink-0 place-items-center rounded-full",
                  // The metal circle sets its own text colour; only the read icon overrides it.
                  s.done ? "metal" : "bg-foreground/[0.06] text-muted-foreground",
                  s.done && s.key === "read" && "text-(--read)",
                )}
              >
                <s.icon size={16} strokeWidth={2} />
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block text-[15px] font-medium", !s.done && "text-muted-foreground")}>{s.done ? t(s.label) : t(s.pending)}</span>
                {partner && s.key !== "sent" && s.done && <span className="block truncate text-[12.5px] text-muted-foreground">{partner.name}</span>}
              </span>
              <span suppressHydrationWarning className="shrink-0 text-end text-[13.5px] tabular-nums">
                {s.done && s.at !== undefined ? (
                  <>
                    <time dir="ltr" dateTime={new Date(s.at).toISOString()} className="block font-medium text-foreground/85">{format.clock(s.at)}</time>
                    <span className="block text-[12px] text-muted-foreground">{format.dayLabel(s.at)}</span>
                  </>
                ) : s.done ? (
                  <span className="block max-w-[9rem] text-[12.5px] text-muted-foreground">{t("thread.info.noTime")}</span>
                ) : (
                  <span className="block text-muted-foreground">–</span>
                )}
              </span>
            </motion.li>
          );
        })}
      </ol>

      {chat.kind !== "direct" && (
        <p className="text-[12.5px] leading-relaxed text-muted-foreground">
          {chat.kind === "announcement" ? t("thread.info.sentToChannel", { count: readers.length }) : t("thread.info.sentToGroup", { count: readers.length })}
        </p>
      )}
    </div>
  );
}
