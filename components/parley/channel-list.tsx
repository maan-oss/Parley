"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { BellOff, ChevronRight, Megaphone, Newspaper, Plus } from "lucide-react";
import { FamilyOff, firstName, useSupervision } from "./family-parts";
import { channelOverview, followChannelAction } from "@/app/channel-actions";
import { answered } from "@/lib/i18n/errors";
import { cn } from "@/lib/cn";
import { plainMarks } from "@/lib/format-text";
import type { ChannelInfo, ChannelOverview, FollowedChannel } from "@/lib/channel";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import * as motion from "motion/react-m";
import { AnimatePresence } from "motion/react";
import { KeptPresence } from "./kept-presence";
import { Unfold, BackChevron, Button, Empty, IconButton, PageTitle, SectionLabel, spring, SUB_HEADER, SUB_TITLE, useAreaPathname, useHoverGlide } from "./ui";
import { useAppRouter, goBack } from "./app-nav";
import { SearchField } from "./pickers";
import { AssistantBadge } from "./assistant-badge";
import { ChannelAvatar } from "./channel-parts";
import { rememberChannels, useOpenCreate } from "./channel-context";
import { titleMorph } from "./shell";

// The list is read again this often while the page is in view, so new posts and unread counts show without a reload.
const LIST_POLL_MS = 30_000;

// A channel I follow: its mark, name, newest post and when, and a dot while there are posts I haven't read.
function FollowingRow({ channel, selected }: { channel: FollowedChannel; selected: boolean }) {
  const { t, format } = useI18n();
  const unread = channel.unread > 0;
  const preview = channel.last ? plainMarks(channel.last.body) || (channel.last.poll ? t("channels.pollPreview", { question: channel.last.poll }) : t("channels.picture")) : t("channels.noPosts");
  return (
    <Link scroll={false}
      data-nav
      href={`/channels/${channel.id}`}
      aria-current={selected ? "page" : undefined}
      data-glide-row={selected ? "off" : ""}
      className={cn("flex items-center gap-3 rounded-[20px] px-3 py-2.5 transition-colors hover:bg-foreground/[0.065]", selected && "bg-foreground/[0.07]")}
    >
      <span data-row-channel className="shrink-0"><ChannelAvatar name={channel.name} hue={channel.hue} photo={channel.photo} size={46} official={channel.official} /></span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className={cn("min-w-0 truncate text-[15px]", unread ? "font-semibold" : "font-medium")} dir="auto">
              {channel.name}
            </span>
            {channel.official && <AssistantBadge />}
          </span>
          {channel.last && (
            <time
              dateTime={new Date(channel.last.at).toISOString()}
              suppressHydrationWarning
              className={cn("shrink-0 text-[12px] tabular-nums", unread ? "font-semibold text-(--fresh-ink)" : "text-muted-foreground")}
            >
              {format.listTime(channel.last.at)}
            </time>
          )}
        </span>
        <span className="mt-0.5 flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-[13.5px] text-muted-foreground" dir="auto">
            {preview}
          </span>
          {channel.muted && (
            <span role="img" aria-label={t("channels.muted")} title={t("channels.muted")} className="shrink-0 text-muted-foreground">
              <BellOff size={13} aria-hidden />
            </span>
          )}
          {unread && <span role="img" aria-label={t("channels.unread")} title={t("channels.unread")} className="size-[9px] shrink-0 rounded-full bg-(--badge)" />}
        </span>
      </span>
    </Link>
  );
}

// The way into every followed channel's posts together (channel-news.tsx), at the head of the channels followed: the newest post
// among them, and a dot while any has one not seen yet.
function AllPostsRow({ following, selected }: { following: FollowedChannel[]; selected: boolean }) {
  const { t } = useI18n();
  const newest = following.reduce<FollowedChannel | null>((a, c) => (c.last && (!a?.last || c.last.at > a.last.at) ? c : a), null);
  const words = newest?.last ? plainMarks(newest.last.body) || newest.last.poll || t("channels.picture") : "";
  return (
    <Link scroll={false} data-nav data-all-posts data-glide-row={selected ? "off" : ""} href="/channels/all" aria-current={selected ? "page" : undefined} className={cn("flex items-center gap-3 rounded-[20px] px-3 py-2.5 transition-colors hover:bg-foreground/[0.065]", selected && "bg-foreground/[0.07] hover:bg-foreground/[0.07]")}>
      <span aria-hidden data-row-channel className="glass-tile grid size-[46px] shrink-0 place-items-center rounded-full">
        <Newspaper size={21} strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-medium">{t("channels.all.title")}</span>
        <span className="mt-0.5 flex items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-[13.5px] text-muted-foreground" dir="auto">{newest ? `${newest.name}: ${words}` : t("channels.noPosts")}</span>
          {following.some((c) => c.unread > 0) && <span role="img" aria-label={t("channels.unread")} className="size-[9px] shrink-0 rounded-full bg-(--badge)" />}
        </span>
      </span>
    </Link>
  );
}

// A channel I could follow, with a Follow button. The name opens its page, where its posts are only for followers.
function DiscoverRow({ channel, onFollow, selected }: { channel: ChannelInfo; onFollow: (channel: ChannelInfo) => void; selected: boolean }) {
  const { t } = useI18n();
  // The channel open beside the list is lit here as it is among the ones followed.
  return (
    <div data-glide-row={selected ? "off" : ""} className={cn("flex items-center gap-3 rounded-[20px] px-3 py-2.5 transition-colors hover:bg-foreground/[0.065]", selected && "bg-foreground/[0.07] hover:bg-foreground/[0.07]")}>
      <Link scroll={false} data-nav href={`/channels/${channel.id}`} aria-current={selected ? "page" : undefined} className="flex min-w-0 flex-1 items-center gap-3">
        <span data-row-channel className="shrink-0"><ChannelAvatar name={channel.name} hue={channel.hue} photo={channel.photo} size={46} official={channel.official} /></span>
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-[15px] font-medium" dir="auto">
              {channel.name}
            </span>
            {channel.official && <AssistantBadge />}
          </span>
          <span className="mt-0.5 block truncate text-[13.5px] text-muted-foreground" dir="auto">
            {channel.description || t("channels.followers", { count: channel.followers })}
          </span>
        </span>
      </Link>
      {/* Compact, so the channel's name keeps the room. */}
      <Button data-nav size="sm" variant="glass" onClick={() => onFollow(channel)} className="h-8 shrink-0 gap-1 px-3 text-[13.5px]">
        <Plus size={14} strokeWidth={2.2} aria-hidden />
        {t("channels.follow")}
      </Button>
    </div>
  );
}

// The left column on a computer and the whole page on a phone: a button to make a channel, a name filter, then the channels I
// follow and the ones I could. Up and down move between the rows.
let lastOverview: ChannelOverview | null = null;

// Reads the channels list once the app has settled, so Channels (and the channels under a phone's Updates) open with it.
export async function warmChannels(): Promise<void> {
  if (lastOverview) return;
  const res = await answered(() => channelOverview());
  if (!res.ok || lastOverview) return;
  rememberChannels([...res.overview.following, ...res.overview.discover]);
  lastOverview = res.overview;
}

export function ChannelList({ selectedId }: { selectedId?: string }) {
  const pathname = useAreaPathname(/^\/(?:channels|updates)(?:\/|$)/);
  // On a computer, one tint under the pointer for each list, gliding from row to row (useHoverGlide).
  const followingGlideRef = useHoverGlide<HTMLDivElement>(4, 4);
  const discoverGlideRef = useHoverGlide<HTMLDivElement>(4, 4);
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const openCreate = useOpenCreate();
  const router = useAppRouter();
  // The last list read is shown at once when the page opens again, then brought up to date; nothing moves unless it changed.
  const [overview, setOverview] = useState<ChannelOverview | null>(() => lastOverview);
  const [query, setQuery] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  // On a phone, the name big beside the back arrow at the top of the list, small in the middle once it scrolls (titleMorph), as
  // every page stepped into has it.
  const headRef = useRef<HTMLElement>(null);
  // Channels off for a supervised teen (lib/family.ts): the server refuses them, so nothing is asked for, and the page says
  // who turned them off.
  const sup = useSupervision();
  const off = !!sup && !sup.rules.channels;
  useLayoutEffect(() => {
    const head = headRef.current;
    const list = listRef.current;
    if (!head || !list) return;
    return titleMorph(head, list);
  }, [off]);

  const load = useCallback(async () => {
    const res = await answered(() => channelOverview());
    if (!res.ok) return;
    rememberChannels([...res.overview.following, ...res.overview.discover]);
    lastOverview = res.overview;
    setOverview(res.overview);
  }, []);

  // Read again when the page changes (a channel opened, one made) and on a timer while the page is in view. The read starts
  // after the effect, since its answer sets the list.
  useEffect(() => {
    // Asked once the page is up, as chat-backup.tsx asks for its status; not at all while channels are off for this account.
    if (off) return;
    const first = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(first);
  }, [load, pathname, off]);
  useEffect(() => {
    if (off) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, LIST_POLL_MS);
    return () => window.clearInterval(timer);
  }, [load, off]);

  const follow = async (channel: ChannelInfo) => {
    const res = await answered(() => followChannelAction(channel.id, true));
    if (!res.ok) return toast(errorText(res));
    toast(t("channels.feed.followed", { name: channel.name }));
    void load();
  };

  const q = query.trim().toLowerCase();
  const matches = (name: string) => !q || name.toLowerCase().includes(q);
  const following = (overview?.following ?? []).filter((c) => matches(c.name));
  const discover = (overview?.discover ?? []).filter((c) => matches(c.name) || (!!q && !!c.link?.toLowerCase().includes(q.replace(/^.*\/c\//, ""))));
  const loaded = overview !== null;
  const followingEmpty = loaded && !q && overview.following.length === 0;
  const discoverEmpty = loaded && !q && overview.discover.length === 0;
  const nothingMatches = loaded && !!q && following.length === 0 && discover.length === 0;
  // Nothing followed and nothing to find: a phone shows the empty screen alone, as Communities does, with its one button,
  // no + over it and no filter for a list that isn't there.
  const bare = followingEmpty && discoverEmpty;

  // Up and down move focus between the rows (and the filter's arrow down reaches the first one).
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-nav]") ?? [])];
    if (items.length === 0) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    if (at < 0) return items[0].focus();
    const next = e.key === "ArrowDown" ? Math.min(at + 1, items.length - 1) : Math.max(at - 1, 0);
    items[next].focus();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col" onKeyDown={onKeyDown}>
      {/* On a phone Channels opens from a row in Chats, so it has the way back and the title that Communities has, and
          a new channel is the + beside it. On a computer it is one of the rail's tabs, with the same title row as Chats,
          Updates, People and Calls. */}
      <header ref={headRef} className={cn(SUB_HEADER, "md:hidden")}>
        <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" onClick={() => goBack(router, "/chats")} />
        <h1 className={SUB_TITLE}>{t("channels.title")}</h1>
        {!off && !bare && <IconButton label={t("channels.create")} icon={Plus} tone="bar" onClick={openCreate} />}
      </header>
      {/* A computer's title row has the + as Communities' does, rather than a wide button over the list. */}
      <PageTitle title={t("channels.title")} className="hidden md:flex" trailing={!off ? <IconButton label={t("channels.create")} icon={Plus} tone="bar" onClick={openCreate} /> : undefined} />
      {off ? (
        <FamilyOff icon={Megaphone} title={t("settings.family.channelsOff.title")} text={t("settings.family.channelsOff.text", { name: firstName(sup.parent.name) })} />
      ) : (
        <>
          <div className={cn("flex flex-col gap-2.5 px-4 pb-3 md:px-6", bare && "hidden")}>
            <SearchField value={query} onChange={setQuery} placeholder={t("channels.filter")} />
          </div>
          <div ref={listRef} className="scroll-edge min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-28 md:px-3 md:pb-10">
            {/* Nothing followed and nothing to find: an empty screen like every other tab's, the drawing and the one way forward
                in the list's place, rather than two lines of small print. The side beside it rests (pane-rest.tsx). */}
            {bare && (
              <div>
                <Empty icon={Megaphone} art="channels" title={t("channels.title")} text={t("channels.followingEmpty")} action={!off ? <Button onClick={openCreate}><Plus size={15} /> {t("channels.create")}</Button> : undefined} />
              </div>
            )}
            {/* Out of sight until the list is in, so the sections don't settle into place on screen as it arrives. */}
            <div className={cn(bare && "hidden", !loaded && "invisible")}>
            <SectionLabel>{t("channels.following")}</SectionLabel>
            {/* The same card as the ones to find under it, so every mark and every name stands on one line down the page. */}
            <div ref={followingGlideRef} data-hover-glide="pill" className={cn("inset-rows relative isolate mx-2 overflow-hidden rounded-[22px] glass p-1", !following.length && "hidden")}>
              {following.length > 1 && !q && <AllPostsRow following={following} selected={selectedId === "all"} />}
              {following.map((c) => (
                <FollowingRow key={c.id} channel={c} selected={c.id === selectedId} />
              ))}
            </div>
            {followingEmpty && <p className="px-4 pb-2 text-[14px] text-muted-foreground">{t("channels.followingEmpty")}</p>}

            <SectionLabel className="pt-5">{t("channels.discover")}</SectionLabel>
            {/* Channels to find sit on one card, as they do under Updates and as Communities' do. */}
            {discover.length > 0 && (
              <div ref={discoverGlideRef} data-hover-glide="pill" className="inset-rows relative isolate mx-2 overflow-hidden rounded-[22px] glass p-1">
                {discover.map((c) => (
                  <DiscoverRow key={c.id} channel={c} onFollow={follow} selected={c.id === selectedId} />
                ))}
              </div>
            )}
            {discoverEmpty && <p className="px-4 pb-2 text-[14px] text-muted-foreground">{t("channels.discoverEmpty")}</p>}
            {nothingMatches && <p className="px-4 pt-2 text-[14px] text-muted-foreground">{t("channels.noMatch", { query: query.trim() })}</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Channels under the updates on a phone's Updates tab, as WhatsApp has them: a "Channels" heading with + to make one, the
// channels I follow, then a few I could follow with a Follow button and a way to the whole list. Read when it shows and
// again while it is in view; nothing at all while channels are off for this account.
// A row of the shelf: it opens to its height as it comes and closes as it goes, the rows under it gliding with it.
function ShelfRow({ children }: { children: ReactNode }) {
  return (
    <Unfold className="overflow-hidden">
      {children}
    </Unfold>
  );
}

export function ChannelsShelf() {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const openCreate = useOpenCreate();
  // As the full list: the last one read, at once, so the shelf is its size from the first frame, drawn whole with the page.
  // Only a list read for the first time settles in.
  const [overview, setOverview] = useState<ChannelOverview | null>(() => lastOverview);
  const [hadList] = useState(() => lastOverview !== null);
  const sup = useSupervision();
  const off = !!sup && !sup.rules.channels;
  const load = useCallback(async () => {
    const res = await answered(() => channelOverview());
    if (!res.ok) return;
    rememberChannels([...res.overview.following, ...res.overview.discover]);
    lastOverview = res.overview;
    setOverview(res.overview);
  }, []);
  useEffect(() => {
    if (off) return;
    const first = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, LIST_POLL_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [load, off]);
  if (off) return null;
  const follow = async (channel: ChannelInfo) => {
    const res = await answered(() => followChannelAction(channel.id, true));
    if (!res.ok) return toast(errorText(res));
    toast(t("channels.feed.followed", { name: channel.name }));
    void load();
  };
  const following = overview?.following ?? [];
  const discover = (overview?.discover ?? []).slice(0, 4);
  return (
    <section aria-labelledby="updates-channels" className="flex flex-col">
      <div className="flex items-center gap-2 ps-5 pe-2.5 pb-1.5">
        <h2 id="updates-channels" className="flex-1 text-[19px] font-bold tracking-[-0.015em]">
          {t("channels.title")}
        </h2>
        <IconButton label={t("channels.create")} icon={Plus} tone="bar" onClick={openCreate} />
      </div>
      {/* Read in after the page is up the first time, so it settles in softly; known already, it is there with the page. */}
      {overview && (
        <motion.div
          initial={hadList ? false : { opacity: 0, transform: "translateY(8px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
          transition={spring}
          className="flex flex-col gap-2.5 px-4"
        >
          <div className="inset-rows relative overflow-hidden rounded-[22px] glass p-1">
            {/* A channel followed from the list below opens into this card, and the line saying there are none closes up,
                rather than either jumping. */}
            {following.length > 1 && <AllPostsRow following={following} selected={false} />}
            <KeptPresence initial={false}>
              {following.length > 0 ? (
                following.map((c) => (
                  <ShelfRow key={c.id}>
                    <FollowingRow channel={c} selected={false} />
                  </ShelfRow>
                ))
              ) : (
                <ShelfRow key="none">
                  <div className="flex items-center gap-3 px-3 py-3">
                    <span className="metal grid size-[46px] shrink-0 place-items-center rounded-full">
                      <Megaphone size={20} strokeWidth={1.8} aria-hidden />
                    </span>
                    <p className="min-w-0 flex-1 text-[14px] leading-snug text-muted-foreground">{t("channels.followingEmpty")}</p>
                  </div>
                </ShelfRow>
              )}
            </KeptPresence>
          </div>
          <div className="flex flex-col">
            <Link scroll={false} href="/channels" className="flex items-center gap-1 px-1 pt-1.5 pb-1.5 text-[13px] font-semibold text-muted-foreground transition-colors hover:text-foreground">
              <span className="flex-1">{t("channels.discover")}</span>
              <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
            </Link>
            <AnimatePresence initial={false}>
              {discover.length > 0 && (
                // The last thing on the page, so it only fades in and out: nothing under it to push, and its shadow isn't clipped.
                <motion.div key="discover" initial={{ opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0 }} transition={spring}>
                  <div className="inset-rows relative overflow-hidden rounded-[22px] glass p-1">
                    <KeptPresence initial={false}>
                      {discover.map((c) => (
                        <ShelfRow key={c.id}>
                          <DiscoverRow channel={c} onFollow={follow} selected={false} />
                        </ShelfRow>
                      ))}
                    </KeptPresence>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </section>
  );
}
