"use client";

import { useState } from "react";
import { LogOut, UserPlus } from "lucide-react";
import { leaveAsGuest } from "@/app/actions";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { ThreadScreen } from "./thread";
import { ConfirmSheet } from "./ui";
import { keepGuestChat } from "./guest-keep";

// A guest's Parley: someone who wrote to a contact link's owner without an account (lib/server/guests.ts) has that one chat,
// full screen, with a bar over it saying so: Make an account keeps the chat (guest-keep.ts) and Leave lets it go. The chat is
// the ordinary chat screen with what a guest can't do left out (thread.tsx and composer.tsx read `me.guest`).
export function GuestChat({ chatId, ownerId }: { chatId: string; ownerId: string }) {
  const { state } = useApp();
  const { t } = useI18n();
  const [leaving, setLeaving] = useState(false);
  const owner = state.users[ownerId];
  const first = (owner?.name ?? "").split(" ")[0];
  const chat = state.chats.find((c) => c.id === chatId);
  // Until they accept, the guest's words wait as a request on their side; said here so the quiet isn't a mystery.
  const pending = !!chat && !(state.messages[chatId] ?? []).some((m) => m.senderId === ownerId);
  const join = async () => {
    const token = await keepGuestChat(chatId, ownerId, state);
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/welcome?new=1&next=${encodeURIComponent(token ? `/add/${token}` : "/chats")}`);
  };
  return (
    <div className="app-canvas flex h-dvh flex-col" data-guest-chat-page>
      <div data-guest-bar className="relative z-20 grid grid-cols-[1fr_auto_auto] items-center gap-x-2 gap-y-0.5 border-b border-foreground/[0.07] bg-surface px-4 pt-[calc(env(safe-area-inset-top)+10px)] pb-2.5">
        <p className="min-w-0 truncate text-[14px] font-semibold">{t("chats.guest.bar")}</p>
        <button type="button" data-guest-join onClick={() => void join()} className="metal inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold active:scale-[0.97]">
          <UserPlus size={15} aria-hidden /> {t("chats.guest.join")}
        </button>
        <button type="button" data-guest-leave onClick={() => setLeaving(true)} aria-label={t("chats.guest.leave")} title={t("chats.guest.leave")} className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground">
          <LogOut size={17} className="rtl:-scale-x-100" aria-hidden />
        </button>
        {/* Under them, the whole width: until they accept, why it's quiet; after, why to make an account. */}
        <p className="col-span-3 text-[12.5px] leading-snug text-pretty text-muted-foreground">{pending && first ? t("chats.guest.pending", { name: first }) : t("chats.guest.barText")}</p>
      </div>
      <ThreadScreen chatId={chatId} className="min-h-0 flex-1" />
      <ConfirmSheet
        state={
          leaving
            ? {
                title: t("chats.guest.leaveTitle"),
                body: t("chats.guest.leaveText", { name: first }),
                label: t("chats.guest.leave"),
                danger: true,
                run: () =>
                  void leaveAsGuest().then(() => {
                    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
                    window.location.assign("/welcome");
                  }),
              }
            : null
        }
        onClose={() => setLeaving(false)}
      />
    </div>
  );
}
