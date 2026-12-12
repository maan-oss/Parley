"use client";

// Pinning a chat, as WhatsApp has it: three at the top of the list, twenty with Parley Plus (lib/billing-rules.ts). At the limit
// the pin isn't made; a sheet says so and offers to put the chat in a folder instead (folders show as filters at the top of
// Chats), and, where Plus is sold to someone without it, the way to pin up to twenty. The server keeps the same limit.

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Gem } from "lucide-react";
import { PLUS_PINNED_CHATS, pinnedChatLimit } from "@/lib/billing-rules";
import { inPhoneApp } from "@/lib/native/plugin";
import type { Chat } from "@/lib/types";
import { useT } from "./i18n";
import { useApp } from "./provider";
import { Button, Sheet } from "./ui";

const PerkSheet = dynamic(() => import("./plus-perks").then((m) => m.PerkSheet), { ssr: false });

export function usePinChat(onAddToFolder: (chat: Chat) => void): { toggle: (chat: Chat) => void; sheet: ReactNode } {
  const t = useT();
  const { state, act } = useApp();
  const [blocked, setBlocked] = useState<Chat | null>(null);
  const [perk, setPerk] = useState(false);
  const member = !!state.plusOn && !!state.plus?.plus;
  const offered = !!state.plusOn && !inPhoneApp();
  const limit = pinnedChatLimit(member);
  const toggle = (chat: Chat) => {
    if (chat.pinned) return act({ type: "chat", chatId: chat.id, patch: { pinned: false } });
    const pinned = state.chats.filter((c) => c.pinned && !c.exited && c.id !== chat.id).length;
    if (pinned >= limit) return setBlocked(chat);
    act({ type: "chat", chatId: chat.id, patch: { pinned: true } });
  };
  const close = () => setBlocked(null);
  const sheet = (
    <>
      <Sheet open={!!blocked} onClose={close} title={t("chats.pins.limitTitle", { count: limit })}>
        <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6" data-pin-limit={limit}>
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("chats.pins.limitBody")}</p>
          <div className="flex flex-col gap-2.5">
            {!member && offered && (
              <Button
                className="w-full"
                onClick={() => {
                  close();
                  setPerk(true);
                }}
              >
                <Gem size={16} strokeWidth={2.2} aria-hidden />
                {t("chats.pins.morePlus", { count: PLUS_PINNED_CHATS })}
              </Button>
            )}
            <Button
              variant={!member && offered ? "glass" : "metal"}
              className="w-full"
              onClick={() => {
                const chat = blocked;
                close();
                if (chat) onAddToFolder(chat);
              }}
            >
              {t("chats.pins.addToFolder")}
            </Button>
            <Button variant="ghost" className="w-full" onClick={close}>
              {t("common.done")}
            </Button>
          </div>
        </div>
      </Sheet>
      {!member && offered && <PerkSheet perk={perk ? "pins" : null} onClose={() => setPerk(false)} />}
    </>
  );
  return { toggle, sheet };
}
