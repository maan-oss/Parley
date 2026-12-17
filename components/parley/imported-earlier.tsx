"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { listChats, subscribeImports, type ChatDetails, type ImportSource } from "@/lib/import/store";
import { useI18n } from "./i18n";

// At the top of a chat with someone, the history with them that was brought in from another app (a WhatsApp export, say),
// once the importer has said it was with them (imports.tsx). A tap opens that history; the chat itself stays as it is.

const SOURCE: Record<ImportSource, string> = { whatsapp: "WhatsApp", telegram: "Telegram", messenger: "Messenger", instagram: "Instagram", imessage: "iMessage", parley: "Parley" };

// What this device has imported, read once and kept, so a chat opens with its card already there rather than having it
// arrive above the messages a moment later.
let known: ChatDetails[] | null = null;
let reading: Promise<ChatDetails[]> | null = null;
function readAll(): Promise<ChatDetails[]> {
  reading ??= listChats()
    .catch(() => [] as ChatDetails[])
    .then((all) => {
      known = all;
      return all;
    })
    .finally(() => (reading = null));
  return reading;
}
if (typeof window !== "undefined") void readAll();

export function ImportedEarlier({ userId }: { userId: string }) {
  const { t } = useI18n();
  const [all, setAll] = useState<ChatDetails[] | null>(known);
  useEffect(() => {
    let alive = true;
    const read = () => void readAll().then((got) => alive && setAll(got));
    read();
    const off = subscribeImports(read);
    return () => {
      alive = false;
      off();
    };
  }, []);
  const mine = (all ?? []).filter((c) => c.peer === userId);
  if (!mine.length) return null;
  return (
    <div className="mb-3 flex flex-col items-center gap-2 px-2">
      {mine.map((c) => (
        <Link scroll={false}
          key={c.id}
          href={`/imports/${encodeURIComponent(c.id)}`}
          className="flex w-fit max-w-[min(380px,100%)] items-center gap-2 rounded-[16px] bg-surface px-3.5 py-2 text-[12.5px] leading-[17px] text-foreground/80 shadow-[0_6px_16px_-10px_rgb(0_0_0/0.35)] transition-[transform,background-color] duration-150 hover:bg-[color-mix(in_oklab,var(--foreground)_4%,var(--surface))] active:scale-[0.98]"
        >
          <History size={14} strokeWidth={2.1} aria-hidden className="shrink-0 text-foreground/60" />
          <span className="min-w-0 truncate font-medium">{t("thread.intro.imported", { source: SOURCE[c.source] })}</span>
          <span className="shrink-0 text-muted-foreground tabular-nums">{t("settings.import.count", { count: c.messageCount })}</span>
        </Link>
      ))}
    </div>
  );
}
