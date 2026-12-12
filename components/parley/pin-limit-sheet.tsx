"use client";

// The sheet pin-limit.tsx shows when a chat can't be pinned: the limit, putting the chat in a folder instead, and, where Plus
// is sold to someone without it, the way to pin up to twenty.

import dynamic from "next/dynamic";
import { Gem } from "lucide-react";
import { PLUS_PINNED_CHATS } from "@/lib/billing-rules";
import type { Chat } from "@/lib/types";
import { useT } from "./i18n";
import { Button, Sheet } from "./ui";

const PerkSheet = dynamic(() => import("./plus-perks").then((m) => m.PerkSheet), { ssr: false });

export function PinLimitSheet({ blocked, limit, member, offered, perk, setPerk, onClose: close, onAddToFolder }: { blocked: Chat | null; limit: number; member: boolean; offered: boolean; perk: boolean; setPerk: (on: boolean) => void; onClose: () => void; onAddToFolder: (chat: Chat) => void }) {
  const t = useT();
  return (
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
}
