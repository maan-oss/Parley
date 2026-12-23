"use client";

import { useRef, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { BarChart3, CalendarSearch, ChevronDown, ChevronUp, CircleX, Search, Share } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ChannelPost } from "@/lib/channel";
import { useI18n } from "./i18n";
import { AssistantBadge } from "./assistant-badge";
import { ChannelAvatar } from "./channel-parts";
import { BackChevron, useReduceMotion } from "./ui";
import { Highlight } from "./search-results";
import { useLitWords } from "./search-foot";

// A channel's two bars. The top: a round back key, one long glass pill (the name, the followers under it, the picture at its
// end), and the ⋯ key. Searched, the pill runs on over the ⋯ key and is the field; the back key never moves, and closes it. The
// foot: a round search key, a pill as high as a message box, and a round share key. Searched, the search key and the pill are one
// pill that says which match is showing, and the keys to the older and the newer one stand over its end.
export const CHANNEL_KEY = "crisp-face hit-area relative grid shrink-0 place-items-center rounded-full text-foreground transition-[scale,opacity] duration-150 active:scale-[0.92] disabled:opacity-35";
const MOVE = { type: "spring", visualDuration: 0.36, bounce: 0.14 } as const;
const QUICK = { duration: 0.18, ease: "easeOut" } as const;
const SOFT = { initial: { opacity: 0, filter: "blur(6px)" }, animate: { opacity: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }, exit: { opacity: 0, filter: "blur(6px)" } } as const;

export function ChannelTop({
  channel,
  search,
  onBack,
  onOpen,
  onSearch,
  onEnter,
  onDate,
  more,
}: {
  channel: { name: string; hue: number; photo?: string; official?: boolean; followers: number; muted?: boolean };
  search: string | null;
  onBack: () => void;
  onOpen?: (head: HTMLElement) => void;
  onSearch: (words: string) => void;
  onEnter: () => void;
  onDate: () => void;
  more?: ReactNode;
}) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const field = useRef<HTMLInputElement>(null);
  const on = search !== null;
  const go = reduce ? { duration: 0 } : MOVE;
  return (
    <>
      <button type="button" aria-label={on ? t("thread.search.close") : t("common.back")} onClick={onBack} className={cn(CHANNEL_KEY, "size-11", !on && "md:hidden")} data-channel-back>
        <BackChevron size={22} className="rtl:-scale-x-100" />
      </button>
      <div data-channel-pill className="crisp-face relative h-11 min-w-0 flex-1 overflow-hidden rounded-full">
        <AnimatePresence initial={false}>
          {on ? (
            <motion.label key="field" {...SOFT} transition={QUICK} className="absolute inset-0 flex items-center gap-2 ps-3.5 pe-1" data-channel-search>
              <Search size={18} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" />
              <input
                ref={field}
                autoFocus
                data-focus-free
                autoComplete="off"
                enterKeyHint="search"
                value={search}
                onChange={(e) => onSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") onBack();
                  if (e.key === "Enter") onEnter();
                }}
                placeholder={t("settings.search.placeholder")}
                aria-label={t("settings.search.placeholder")}
                className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground"
              />
              {search && (
                <button
                  type="button"
                  aria-label={t("chats.search.clear")}
                  onClick={() => {
                    onSearch("");
                    field.current?.focus();
                  }}
                  className="grid size-9 shrink-0 place-items-center text-muted-foreground active:scale-90"
                >
                  <CircleX size={18} strokeWidth={2} aria-hidden />
                </button>
              )}
              <button type="button" aria-label={t("thread.search.byDate")} title={t("thread.search.byDate")} onClick={onDate} className="grid size-9 shrink-0 place-items-center active:scale-90" data-channel-date>
                <CalendarSearch size={19} strokeWidth={1.9} aria-hidden />
              </button>
            </motion.label>
          ) : (
            <motion.button
              key="name"
              {...SOFT}
              transition={QUICK}
              type="button"
              aria-haspopup="dialog"
              aria-label={t("channels.info.title")}
              data-channel-head
              disabled={!onOpen}
              onClick={(e) => onOpen?.(e.currentTarget)}
              className="absolute inset-0 flex items-center gap-2.5 ps-4 pe-1 text-start"
            >
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 text-[15.5px] leading-[19px] font-semibold tracking-[-0.01em]" dir="auto" role="heading" aria-level={1}>
                  <span data-head-name className="min-w-0 truncate">{channel.name}</span>
                  {channel.official && <AssistantBadge />}
                </span>
                <span className="flex text-[12.5px] leading-[16px] text-muted-foreground">
                  <span data-head-line className="truncate">{t("channels.followers", { count: channel.followers })}</span>
                </span>
              </span>
              <ChannelAvatar name={channel.name} hue={channel.hue} photo={channel.photo} size={36} official={channel.official} />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <motion.div initial={false} animate={{ width: on ? 0 : 44, marginInlineStart: on ? -8 : 0, opacity: on ? 0 : 1, scale: on ? 0.6 : 1 }} transition={{ ...go, opacity: { duration: 0.14 } }} inert={on} className="flex h-11 shrink-0 origin-right justify-end">
        {more}
      </motion.div>
    </>
  );
}

export function ChannelFoot({
  search,
  count,
  at,
  onStep,
  listing,
  onListing,
  onSearch,
  onShare,
  root,
  children,
}: {
  search: string | null;
  count: number;
  at: number;
  onStep: (by: 1 | -1) => void;
  listing: boolean;
  onListing: (on: boolean) => void;
  onSearch: () => void;
  onShare: () => void;
  root: () => HTMLElement | null;
  // What the pill in the middle does when nothing is searched.
  children?: { label: string; strong?: boolean; run: () => void; mark: string };
}) {
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  const on = search !== null;
  const words = search?.trim().toLowerCase() ?? "";
  useLitWords(words, root, listing);
  const go = reduce ? { duration: 0 } : MOVE;
  return (
    <motion.div initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={MOVE} data-dock data-channel-foot className="relative px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+10px)] md:pb-4">
      <div className="relative mx-auto flex w-full max-w-[760px] items-center gap-2">
        <AnimatePresence initial={false}>
          {on && !listing && count > 0 && (
            <motion.div key="steps" initial={{ opacity: 0, scale: 0.7, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.7, y: 12, transition: { duration: 0.14 } }} transition={go} className="absolute end-0 bottom-[calc(100%+10px)] z-10 flex origin-bottom flex-col gap-2" data-channel-steps>
              <button type="button" aria-label={t("thread.pdf.find.previous")} disabled={at + 1 >= count} onClick={() => onStep(1)} className={cn(CHANNEL_KEY, "size-12")}>
                <ChevronUp size={23} strokeWidth={2} aria-hidden />
              </button>
              <button type="button" aria-label={t("thread.pdf.find.next")} disabled={at <= 0} onClick={() => onStep(-1)} className={cn(CHANNEL_KEY, "size-12")}>
                <ChevronDown size={23} strokeWidth={2} aria-hidden />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        {/* The search key gives its room to the pill, which is then as wide as the two. */}
        <motion.div initial={false} animate={{ width: on ? 0 : 48, marginInlineEnd: on ? -8 : 0, opacity: on ? 0 : 1, scale: on ? 0.6 : 1 }} transition={{ ...go, opacity: { duration: 0.14 } }} inert={on} className="flex h-12 shrink-0 origin-left">
          <button type="button" aria-label={t("common.search")} onClick={onSearch} className={cn(CHANNEL_KEY, "size-12")} data-channel-search-open>
            <Search size={21} strokeWidth={2} aria-hidden />
          </button>
        </motion.div>
        <div className={cn("relative h-12 min-w-0 flex-1 overflow-hidden rounded-full", !on && children?.strong ? "metal-sheen" : "crisp-face")}>
          <AnimatePresence initial={false}>
            {on ? (
              <motion.div key="found" {...SOFT} transition={QUICK} className="absolute inset-0 flex items-center justify-between gap-3 ps-5 pe-1.5 text-[15px]">
                <span aria-live="polite" className={cn("truncate font-medium tabular-nums", !count && "text-muted-foreground")} data-channel-count>
                  {!count ? (words ? t("thread.pdf.find.none") : t("thread.pdf.find.count", { n: format.number(0), count: format.number(0) })) : listing ? t("thread.search.found", { count }) : t("thread.pdf.find.count", { n: format.number(at + 1), count: format.number(count) })}
                </span>
                {(count > 0 || listing) && (
                  <button type="button" aria-pressed={listing} onClick={() => onListing(!listing)} className="h-9 shrink-0 rounded-full px-3.5 font-semibold active:bg-foreground/[0.08]" data-search-list>
                    {listing ? t("thread.search.asChat") : t("thread.search.asList")}
                  </button>
                )}
              </motion.div>
            ) : (
              children && (
                <motion.button key={children.label} {...SOFT} transition={QUICK} type="button" onClick={children.run} data-channel-main={children.mark} {...{ [`data-channel-${children.mark}`]: "" }} className="absolute inset-0 truncate px-5 text-[16px] font-semibold active:opacity-70">
                  {children.label}
                </motion.button>
              )
            )}
          </AnimatePresence>
        </div>
        <button type="button" aria-label={t("common.share")} onClick={onShare} className={cn(CHANNEL_KEY, "size-12")} data-channel-share>
          <Share size={20} strokeWidth={2} aria-hidden />
        </button>
      </div>
    </motion.div>
  );
}

// What was found, as a list: the picture, the name, the day it was posted at the far end, and how it starts.
export function ChannelFound({ posts, channel, query, onOpen }: { posts: ChannelPost[]; channel: { name: string; hue: number; photo?: string; official?: boolean }; query: string; onOpen: (post: ChannelPost) => void }) {
  const { t, locale } = useI18n();
  const year = new Date().getFullYear();
  const day = (at: number) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", ...(new Date(at).getFullYear() === year ? {} : { year: "numeric" }) }).format(at);
  return (
    <ul className="mx-auto w-full max-w-[760px] pt-[calc(env(safe-area-inset-top)+62px)] pb-28" data-channel-found>
      {posts.map((p) => {
        const text = p.body.trim() || p.poll?.question || "";
        const hit = text.toLowerCase().indexOf(query);
        // It starts at the beginning, or a little before the word when that is far in.
        const words = hit > 60 ? `…${text.slice(text.lastIndexOf(" ", hit - 24) + 1)}` : text;
        return (
          <li key={p.id}>
            <button type="button" onClick={() => onOpen(p)} className="flex w-full items-center gap-3 px-4 text-start active:bg-foreground/[0.06]">
              <ChannelAvatar name={channel.name} hue={channel.hue} photo={channel.photo} size={52} official={channel.official} />
              <span className="min-w-0 flex-1 border-b border-foreground/[0.08] py-3">
                <span className="flex items-baseline justify-between gap-3">
                  <span dir="auto" className="truncate text-[16px] leading-[21px] font-semibold">{channel.name}</span>
                  <span suppressHydrationWarning className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{day(p.at)}</span>
                </span>
                <span dir="auto" className="mt-0.5 line-clamp-2 text-[14.5px] leading-[19px] break-words text-muted-foreground">
                  {!p.body.trim() && p.poll && <BarChart3 size={14} aria-hidden className="me-1 inline align-[-2px]" />}
                  {text ? <Highlight text={words} query={query} /> : t("channels.picture")}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
