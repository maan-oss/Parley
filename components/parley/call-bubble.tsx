"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlarmClock, ArrowDownLeft, AudioLines, ArrowUpRight, Phone, PhoneMissed, VideoOff } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { CallLog, Chat, Id, Message } from "@/lib/types";
import { groupCallHref } from "./call-href";
import { useI18n } from "./i18n";
import { useGroupView } from "./provider";
import { Tail } from "./bubble-tail";
import { useIsDesktop, useNow } from "./ui";
import { RemindSheet, reminderWhen, useCallReminder } from "./call-reminders";

// Calls in a chat, as WhatsApp shows them among the messages: each call this person had with the other person (or in the
// group) is a row in the chat, dated when it rang. They come from the call log, so they're never sent anywhere: these
// rows are made in the browser, as messages of kind "system" carrying the call (meta.callLog).
export function callRows(chat: Chat, calls: CallLog[], meId: Id): Message[] {
  const partner = chat.kind === "direct" ? chat.memberIds.find((id) => id !== meId) : undefined;
  const mine = calls.filter((c) => !c.link && (chat.kind === "group" ? c.chatId === chat.id : !c.chatId && !!partner && c.userId === partner));
  return mine.map((c) => ({
    id: `call-${c.id}`,
    chatId: chat.id,
    senderId: c.direction === "out" ? meId : (partner ?? c.userId),
    kind: "system",
    body: "",
    meta: { callLog: c },
    replyToId: null,
    forwarded: false,
    createdAt: c.at,
    ticks: "sent",
    starred: false,
    deleted: false,
    edited: false,
    reactions: {},
  }));
}

// A call's length as WhatsApp writes it under a call: "16 sec", "47 min", "1 hr 5 min".
export function lengthOf(seconds: number, t: ReturnType<typeof useI18n>["t"]): string {
  if (seconds < 60) return t("calls.bubble.sec", { count: Math.max(1, seconds) });
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return t("calls.bubble.min", { count: minutes });
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? t("calls.bubble.hrMin", { hours, minutes: rest }) : t("calls.bubble.hr", { count: hours });
}

// One call in a one-to-one chat: a bubble on this person's side (a call they made) or the other's (one that came in), with
// the kind of call, what became of it ("Missed voice call", "No answer", "16 sec") and the time. Tapping it calls back.
// A call nobody answered offers Record voice message under it, as WhatsApp's does; a call this person missed offers
// Remind me (to call back), and shows the reminder once it's set.
export function CallBubble({ message, onRecord }: { message: Message; onRecord: (kind: "voice" | "video") => void }) {
  const { t, format } = useI18n();
  const router = useRouter();
  const desktop = useIsDesktop();
  const [reminding, setReminding] = useState(false);
  const reminder = useCallReminder(message.meta.callLog?.id);
  const now = useNow(60_000);
  const call = message.meta.callLog;
  if (!call) return null;
  const mine = call.direction === "out";
  const video = call.media === "video";
  const missed = !mine && call.result !== "answered";
  const unanswered = mine && call.result !== "answered";
  const title = missed ? (video ? t("calls.bubble.missedVideo") : t("calls.bubble.missedVoice")) : video ? t("calls.bubble.video") : t("calls.bubble.voice");
  const sub = missed
    ? desktop
      ? t("calls.bubble.clickToCallBack")
      : t("calls.bubble.tapToCallBack")
    : unanswered
      ? call.result === "declined"
        ? t("calls.end.declined")
        : t("calls.end.noAnswer")
      : lengthOf(call.duration, t);
  const Icon = missed ? (video ? VideoOff : PhoneMissed) : video ? Video : Phone;
  const Arrow = mine ? ArrowUpRight : ArrowDownLeft;
  const callBack = () => router.push(`/call/${call.userId}?media=${call.media}&dir=out`);
  return (
    <div data-call-row className={cn("flex pt-1.5", mine ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "relative w-[236px] max-w-[85%] rounded-[18px]",
          mine ? "rounded-se-none bg-(--bubble-out) text-(--bubble-out-text) shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_2px_6px_rgb(31_29_26/0.1)]" : "rounded-ss-none bg-(--bubble-in) text-foreground shadow-[inset_0_0_0_1px_rgb(31_29_26/0.05),0_1px_2px_rgb(31_29_26/0.07)]",
        )}
      >
        <Tail mine={mine} />
        <button type="button" onClick={callBack} aria-label={`${title}. ${sub}`} className="flex w-full items-center gap-2.5 rounded-[inherit] px-2.5 py-2 text-start">
          <span className={cn("relative grid size-9 shrink-0 place-items-center rounded-full", missed ? "bg-(--danger)/12 text-(--danger)" : mine ? "bg-(--bubble-out-wash)/15" : "bg-foreground/[0.06] text-muted-foreground")}>
            <Icon size={19} strokeWidth={2} aria-hidden />
            {!missed && <Arrow size={12} strokeWidth={2.6} className={cn("absolute -end-0.5 -bottom-0.5 rounded-full p-[1px]", mine ? "bg-(--bubble-out)" : "bg-(--bubble-in)", call.result === "answered" ? "text-(--fresh-ink)" : "text-(--danger)")} aria-hidden />}
          </span>
          {/* The title has the whole width; the time sits beside the second line only, so "Missed voice call" is never cut short. */}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] leading-tight font-semibold">{title}</span>
            <span className="flex items-baseline gap-2.5">
              <span className={cn("min-w-0 flex-1 truncate text-[13px] leading-tight", mine ? "opacity-75" : "text-muted-foreground")}>{sub}</span>
              <span suppressHydrationWarning className={cn("shrink-0 text-[11.5px] tabular-nums", mine ? "opacity-70" : "text-muted-foreground")}>
                {format.clock(call.at)}
              </span>
            </span>
          </span>
        </button>
        {unanswered && call.result !== "declined" && (
          <button type="button" onClick={() => onRecord(video ? "video" : "voice")} className={cn("block w-full border-t px-3 py-2.5 text-center text-[14.5px] font-semibold", mine ? "border-(--bubble-out-wash)/15 text-(--bubble-out-text)" : "border-foreground/[0.08] text-(--fresh-ink)")}>
            {video ? t("calls.end.recordVideo") : t("calls.end.recordVoice")}
          </button>
        )}
        {missed && (
          <button
            type="button"
            onClick={() => setReminding(true)}
            className={cn("flex w-full items-center justify-center gap-1.5 border-t border-foreground/[0.08] px-3 py-2.5 text-[14.5px] font-semibold", reminder ? "text-foreground" : "text-(--fresh-ink)")}
          >
            <AlarmClock size={16} strokeWidth={2.2} aria-hidden className={reminder ? "text-(--fresh-ink)" : undefined} />
            <span suppressHydrationWarning>{reminder && now ? t("calls.callback.bubble", { when: reminderWhen(reminder.at, now, t, format) }) : t("calls.callback.remind")}</span>
          </button>
        )}
        {missed && <RemindSheet call={reminding ? call : null} open={reminding} onClose={() => setReminding(false)} />}
      </div>
    </div>
  );
}

// A call in a group chat: a card in the middle, the width of a one-to-one chat's call bubble, so a run of calls stacks as
// one even column rather than a ragged pile of pills (and doesn't read as a date). The kind of call over how long it went
// on (or that this person missed it), the time at the end of the second line, as a one-to-one call bubble has them.
// Tapping it calls the group again.
const GROUP_CARD = "flex w-[236px] max-w-[85%] items-center gap-2.5 rounded-[18px] bg-(--bubble-in) px-2.5 py-2 text-start shadow-[inset_0_0_0_1px_rgb(31_29_26/0.05),0_1px_2px_rgb(31_29_26/0.07)]";

function GroupCardBody({ icon: Icon, title, sub, at, danger }: { icon: typeof Phone; title: string; sub: string; at: number; danger?: boolean }) {
  const { format } = useI18n();
  return (
    <>
      <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", danger ? "bg-(--danger)/12 text-(--danger)" : "bg-foreground/[0.06] text-muted-foreground")}>
        <Icon size={18} strokeWidth={2} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14.5px] leading-tight font-semibold text-foreground">{title}</span>
        <span className="flex items-baseline gap-2.5">
          <span className="min-w-0 flex-1 truncate text-[12.5px] leading-tight text-muted-foreground">{sub}</span>
          <span suppressHydrationWarning className="shrink-0 text-[11.5px] text-muted-foreground tabular-nums">
            {format.clock(at)}
          </span>
        </span>
      </span>
    </>
  );
}

export function GroupCallLine({ message, chatId }: { message: Message; chatId: Id }) {
  const { t } = useI18n();
  const router = useRouter();
  const group = useGroupView();
  const desktop = useIsDesktop();
  const call = message.meta.callLog;
  if (!call) return null;
  // A voice chat that has ended: how long it went on, and how many joined. It rang no one, so nobody missed it.
  if (call.voiceChat) {
    return (
      <div data-call-row className="my-1.5 flex justify-center px-3">
        <div className={GROUP_CARD}>
          <GroupCardBody icon={AudioLines} title={t("group-call.voiceChat.ended")} sub={`${lengthOf(call.duration, t)} · ${t("group-call.voiceChat.joined", { count: call.voiceChat.joined })}`} at={call.at} />
        </div>
      </div>
    );
  }
  const video = call.media === "video";
  const missed = call.direction === "in" && call.result !== "answered";
  const title = missed ? (video ? t("calls.bubble.groupMissedVideo") : t("calls.bubble.groupMissedVoice")) : video ? t("calls.bubble.groupVideo") : t("calls.bubble.groupVoice");
  const sub = call.duration > 0 ? lengthOf(call.duration, t) : desktop ? t("calls.bubble.clickToCallBack") : t("calls.bubble.tapToCallBack");
  return (
    <div data-call-row className="my-1.5 flex justify-center px-3">
      <button
        type="button"
        onClick={() => router.push(groupCallHref(chatId, call.media, group.live[chatId]))}
        aria-label={`${title}. ${sub}`}
        className={cn(GROUP_CARD, "transition-[transform,background-color] duration-150 active:scale-[0.98]")}
      >
        <GroupCardBody icon={missed ? (video ? VideoOff : PhoneMissed) : video ? Video : Phone} title={title} sub={sub} at={call.at} danger={missed} />
      </button>
    </div>
  );
}
