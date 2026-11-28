"use client";

// Broadcast lists as the chat list shows them, and the picture and recipient count every list view shares. Apart from
// broadcast.tsx (a list's own thread, with its composer), so the chat list doesn't load a composer to show a row.
import Link from "next/link";
import * as motion from "motion/react-m";
import { Megaphone } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Translate } from "@/lib/i18n";
import { broadcastTicks } from "@/lib/groups";
import type { BroadcastList } from "@/lib/types";
import { useApp } from "./provider";
import { Ticks, spring } from "./ui";
import { useI18n } from "./i18n";
import { previewOf } from "./chat-list";

// The list's picture: a megaphone on metal, the same everywhere a list shows.
export function BroadcastAvatar({ size }: { size: number }) {
  return (
    <span className="metal grid shrink-0 place-items-center rounded-full shadow-[0_10px_24px_-14px_rgb(0_0_0/0.6)]" style={{ width: size, height: size }} aria-hidden>
      <Megaphone size={Math.round(size * 0.4)} strokeWidth={1.7} />
    </span>
  );
}

// "3 recipients"
export function recipientsLabel(list: Pick<BroadcastList, "recipients">, t: Translate): string {
  return t("groups.broadcast.recipients", { count: list.recipients.length });
}

// The "Broadcast lists" section under the chats, newest first.
export function BroadcastSection({ query, selectedId, compact }: { query: string; selectedId?: string; compact: boolean }) {
  const { state } = useApp();
  const { t, lang, format: f } = useI18n();
  const q = query.trim().toLowerCase();
  const lists = state.broadcasts.filter((b) => !q || b.name.toLowerCase().includes(q)).sort((a, b) => b.lastAt - a.lastAt);
  if (lists.length === 0) return null;
  return (
    <section aria-labelledby="broadcast-lists" className="mt-3">
      <div className="flex items-center justify-between px-5 pt-2 pb-1.5 md:px-5">
        <h2 id="broadcast-lists" className="text-[12.5px] font-semibold text-muted-foreground">{t("groups.broadcast.lists")}</h2>
        <Link scroll={false} href="/new/broadcast" className="rounded-full px-2.5 py-1 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground">{t("groups.broadcast.newList")}</Link>
      </div>
      <ul role="list" className="flex flex-col">
        {lists.map((b) => {
          const last = (state.messages[b.id] ?? []).at(-1);
          const preview = last ? previewOf(last, state, null, t, lang) : null;
          const selected = selectedId === b.id;
          return (
            <li key={b.id} className="relative">
              {selected && !compact && <motion.span layoutId="row-active" className="glass absolute inset-x-2 inset-y-0 rounded-2xl" transition={spring} />}
              <Link scroll={false}
                href={`/chats/${b.id}`}
                aria-current={selected ? "page" : undefined}
                className={cn("relative flex items-center gap-3.5 px-5 py-3 transition-colors duration-150 md:mx-2 md:rounded-2xl md:px-3 md:py-2.5", !selected && "md:hover:bg-foreground/[0.04]", "active:bg-foreground/[0.05]")}
              >
                <BroadcastAvatar size={compact ? 52 : 46} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[0.96875rem] font-semibold tracking-[-0.01em]" dir="auto">{b.name}</span>
                    <span suppressHydrationWarning className="shrink-0 text-[12px] text-muted-foreground">{f.listTime(b.lastAt)}</span>
                  </span>
                  <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[0.875rem] text-muted-foreground">
                    {last && <Ticks ticks={broadcastTicks(last, state.messages)} className="shrink-0" />}
                    {preview?.icon && <preview.icon size={14} className="shrink-0" />}
                    <span className="min-w-0 flex-1 truncate" dir="auto">{preview ? preview.text : recipientsLabel(b, t)}</span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
