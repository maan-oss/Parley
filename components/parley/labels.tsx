"use client";

import { cn } from "@/lib/cn";
import { labelColor, type ChatLabel } from "@/lib/business";
import type { Id } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";

// A business's labels on its chats (lib/business.ts): kept with its saved copy and checked by the server the way chat folders
// are (folders.tsx). They show as dots on the chat rows, as filter chips in Chats, and in a chat's info.

const NO_LABELS: ChatLabel[] = [];

export function useLabels(): ChatLabel[] {
  const { state } = useApp();
  return state.labels ?? NO_LABELS;
}

// Each chat's labels, worked out once for the list rather than in every row. A chat with none gets the same empty list, so a
// row that compares its labels by reference isn't drawn again for nothing.
export function labelsByChat(labels: ChatLabel[]): Map<Id, ChatLabel[]> {
  const out = new Map<Id, ChatLabel[]>();
  for (const l of labels) for (const c of l.chatIds) out.set(c, [...(out.get(c) ?? []), l]);
  return out;
}
export const NO_CHAT_LABELS = NO_LABELS;

// A label's colour as a dot.
export function LabelDot({ color, size = 8, className }: { color: number; size?: number; className?: string }) {
  return <span aria-hidden className={cn("inline-block shrink-0 rounded-full", className)} style={{ width: size, height: size, background: labelColor(color) }} />;
}

// A chat row's labels: a dot each (up to four), named for screen readers, and on a computer the first one's name beside them.
export function LabelDots({ labels, named = false }: { labels: ChatLabel[]; named?: boolean }) {
  const { t, locale } = useI18n();
  if (labels.length === 0) return null;
  const names = new Intl.ListFormat(locale, { type: "unit", style: "short" }).format(labels.map((l) => l.name));
  return (
    <span data-chat-labels={labels.map((l) => l.name).join("|")} role="img" aria-label={t("chats.labels.on", { names })} title={names} className="flex shrink-0 items-center gap-[3px]">
      {labels.slice(0, 4).map((l) => (
        <LabelDot key={l.id} color={l.color} size={8} className="ring-[1.5px] ring-background" />
      ))}
      {named && <span className="ms-1 max-w-[7rem] truncate text-[11.5px] leading-[1.25] font-medium text-muted-foreground">{labels[0].name}</span>}
    </span>
  );
}

// The sheets for making a label and for putting a chat under labels are in label-sheets.tsx, loaded when first opened.
