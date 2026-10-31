import type { ReactNode } from "react";
import { CommunitiesFrame } from "@/components/parley/communities";

// The communities list, and a community pushed over it on a phone (CommunitiesFrame).
export default function CommunitiesLayout({ children }: { children: ReactNode }) {
  return <CommunitiesFrame>{children}</CommunitiesFrame>;
}
