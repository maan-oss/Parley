import { CalendarDays, Link2, ListChecks, StickyNote, type LucideIcon } from "lucide-react";
import type { BoardKind } from "@/lib/boards";

// The mark of each kind of thing on a group's board, wherever it's shown (the board, its card on the group's info, the drawer
// that adds one).
export const BOARD_ICONS: Record<BoardKind, LucideIcon> = { note: StickyNote, list: ListChecks, link: Link2, date: CalendarDays };
