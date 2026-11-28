"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { EmptyArtVariant } from "./empty-art";
import { Empty } from "./ui";

// The space beside the list on a computer when nothing is open, in every tab (Chats, Updates, Connect, Channels, Communities,
// Calls): the tab's own drawing, in the frame every empty pane uses (Empty, `pane`), with a line saying to pick something from
// the list. When the list has nothing in it, its empty screen (the drawing, what goes here and the one way forward) is drawn
// here instead, and the list beside it stays clear, so the two sides never say the same thing twice. The Chats drawing is
// where the first run's mark lands (empty-art.tsx).
export function PaneRest({ art, icon, title, text, action }: { art: EmptyArtVariant; icon: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div data-pane-rest className="hidden min-h-0 flex-1 flex-col split:flex">
      <Empty pane art={art} icon={icon} title={title} text={text} action={action} />
    </div>
  );
}
