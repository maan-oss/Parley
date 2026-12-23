"use client";

import { useState } from "react";
import { Compass, X } from "lucide-react";
import type { Chat } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { useGroupBoard } from "./board-live";

// For someone new to a group: the one thing on its board its admins say to start with, over the chat until they open it or put it
// away. Asked for only in a group they came into in the last two weeks (newHere), so no other chat reads its board for this.
const KEY = "parley:start-here:";

export function StartHere({ chat, onOpen }: { chat: Chat; onOpen: () => void }) {
  const { t } = useI18n();
  const { state } = useApp();
  const live = useGroupBoard(chat);
  const board = live.status === "ready" ? live.board : null;
  const first = board?.items.find((e) => e.id === board.start);
  const [gone, setGone] = useState<string | null>(() => {
    try {
      return localStorage.getItem(KEY + chat.id);
    } catch {
      return null;
    }
  });
  if (!first || first.by === state.me.id || gone === first.id || first.seen?.includes(state.me.id)) return null;
  const done = () => {
    setGone(first.id);
    try {
      localStorage.setItem(KEY + chat.id, first.id);
    } catch {
      // Shown again next time.
    }
  };
  const it = first.item;
  return (
    <div className="px-3 pt-1.5" data-start-here>
      <div className="crisp-face mx-auto flex min-h-[54px] w-full max-w-[640px] items-center rounded-[20px]">
        <button
          type="button"
          onClick={() => {
            done();
            onOpen();
          }}
          className="flex min-w-0 flex-1 items-center gap-3 py-2 ps-3.5 text-start"
        >
          <Compass size={21} strokeWidth={1.8} aria-hidden className="shrink-0" />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] leading-[18px] font-semibold">{t("groups.board.startHere")}</span>
            <span className="block truncate text-[13px] leading-[17px] text-muted-foreground" dir="auto">
              {it.title ?? it.text ?? it.lines?.[0] ?? it.url}
            </span>
          </span>
        </button>
        <button type="button" aria-label={t("common.close")} onClick={done} className="grid size-11 shrink-0 place-items-center text-muted-foreground transition-[scale] active:scale-[0.88]">
          <X size={18} strokeWidth={2} aria-hidden />
        </button>
      </div>
    </div>
  );
}
