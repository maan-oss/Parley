import type { ReactNode } from "react";
import { ChannelsFrame } from "@/components/parley/channel-frame";

export default function ChannelsLayout({ children }: { children: ReactNode }) {
  return <ChannelsFrame>{children}</ChannelsFrame>;
}
