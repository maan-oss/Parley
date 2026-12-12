"use client";

// Pinning a chat, as WhatsApp has it: three at the top of the list, twenty with Parley Plus (lib/billing-rules.ts). At the limit
// the pin isn't made; a sheet says so and offers to put the chat in a folder instead (folders show as filters at the top of
// Chats), and, where Plus is sold to someone without it, the way to pin up to twenty. The server keeps the same limit.

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { pinnedChatLimit } from "@/lib/billing-rules";
import { inPhoneApp } from "@/lib/native/plugin";
import type { Chat } from "@/lib/types";
import { useApp } from "./provider";

const PinLimitSheet = dynamic(() => import("./pin-limit-sheet").then((m) => m.PinLimitSheet), { ssr: false });

export function usePinChat(onAddToFolder: (chat: Chat) => void): { toggle: (chat: Chat) => void; sheet: ReactNode } {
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
  // The sheet loads the first time it is needed, the moment the limit is reached, and stays (so it can close as it opens).
  const [used, setUsed] = useState(false);
  if (blocked && !used) setUsed(true);
  const sheet = used && (
    <PinLimitSheet blocked={blocked} limit={limit} member={member} offered={offered} perk={perk} setPerk={setPerk} onClose={() => setBlocked(null)} onAddToFolder={onAddToFolder} />
  );
  return { toggle, sheet };
}
