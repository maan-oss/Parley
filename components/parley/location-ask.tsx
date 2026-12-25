"use client";

// Asking where someone is: a card in the chat, sent from the attach menu. The person asked answers with one tap, which opens
// the location sheet (their place now, a live share, or a live share until they arrive), and what they send goes as a reply
// to the ask, so the card then says they've answered. Nothing is shared until they choose to: a map of anyone needs their yes
// first, as KakaoTalk's Friend Location does. Older apps see the card's words as a plain message.
import { LocateFixed } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Message } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";

export const LOCATION_ANSWER = "parley:location-answer";
// Share the way to a known place (a plan's): the chat's location sheet opens on "Until I arrive" there.
export const LOCATION_GO = "parley:location-go";
// Share the way there now, from the card already looked at (eta-share.tsx).
export const LOCATION_WAY = "parley:location-way";

export function LocationAsk({ m, mine, stamp }: { m: Message; mine: boolean; stamp: React.ReactNode }) {
  const { t } = useI18n();
  // The app's state as it is now: a bubble is drawn again only when its own message changes, and the answer is another message.
  const { state } = useApp();
  const asker = m.senderId === state.me.id ? state.me : state.users[m.senderId];
  const first = (asker?.name ?? "").split(" ")[0];
  const chat = state.chats.find((c) => c.id === m.chatId);
  const otherId = chat?.kind === "direct" ? chat.memberIds.find((id) => id !== state.me.id) : undefined;
  const other = otherId ? state.users[otherId]?.name.split(" ")[0] : undefined;
  // Answered: a place or a live share sent as a reply to this ask, by someone other than the asker.
  const answers = (state.messages[m.chatId] ?? []).filter((x) => x.replyToId === m.id && x.kind === "location" && !x.deleted && x.senderId !== m.senderId);
  const mineAnswered = answers.some((x) => x.senderId === state.me.id);
  const who = answers.length ? (state.users[answers[0].senderId]?.name ?? "").split(" ")[0] : "";
  const title = mine ? (other ? t("thread.askLocation.youAskedName", { name: other }) : t("thread.askLocation.youAsked")) : t("thread.askLocation.asked", { name: first });
  return (
    <div className="flex w-[min(260px,68vw)] flex-col gap-2.5 py-0.5" data-location-ask={m.id}>
      <div className="flex items-center gap-2.5">
        <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-full", mine ? "bg-white/18" : "bg-foreground/[0.08]")}>
          <LocateFixed size={18} strokeWidth={2} />
        </span>
        <span className="min-w-0 flex-1 text-[15px] leading-snug font-semibold" dir="auto">
          {title}
        </span>
      </div>
      {answers.length > 0 ? (
        <p className={cn("text-[13.5px] font-medium", mine ? "opacity-85" : "text-muted-foreground")} data-location-answered>
          {mineAnswered ? t("thread.askLocation.youShared") : t("thread.askLocation.shared", { name: who })}
        </p>
      ) : mine ? (
        <p className="text-[13.5px] leading-snug opacity-85">{t("thread.askLocation.waiting")}</p>
      ) : (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent(LOCATION_ANSWER, { detail: { chatId: m.chatId, askId: m.id } }))}
          className="metal flex h-10 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-semibold transition-[scale] active:scale-[0.97]"
          data-location-answer
        >
          {t("thread.askLocation.answer")}
        </button>
      )}
      <div className="-mt-1 flex justify-end">{stamp}</div>
    </div>
  );
}
