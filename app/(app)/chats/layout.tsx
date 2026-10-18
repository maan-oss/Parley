import type { ReactNode } from "react";
import { ChatsFrame } from "@/components/parley/chats-frame";

export default function ChatsLayout({ children }: { children: ReactNode }) {
  return <ChatsFrame>{children}</ChatsFrame>;
}
