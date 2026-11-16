import type { ReactNode } from "react";
import { ChatsFrame } from "@/components/parley/chats-frame";

// The chats area: the list and the open chat, and the screens a computer opens in the list's place beside the chat (a new chat,
// group or broadcast list, starred messages, imported chats). One frame for all of them, so the chat stays open beside them.
export default function ChatsLayout({ children }: { children: ReactNode }) {
  return <ChatsFrame>{children}</ChatsFrame>;
}
