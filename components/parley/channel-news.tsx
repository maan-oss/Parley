"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Radio } from "lucide-react";
import { channelNews, markChannelSeen, reactToPost, voteInPoll } from "@/app/channel-actions";
import { heldReactions, pressReaction, reactionMoves } from "@/lib/react-line";
import type { ChannelNews, ChannelNewsPost } from "@/lib/channel";
import { answered } from "@/lib/i18n/errors";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { BackChevron, Empty, IconButton, SUB_HEADER, SUB_TITLE, Spinner } from "./ui";
import { goBack, useAppRouter } from "./app-nav";
import { titleMorph } from "./shell";
import Link from "next/link";
import { AssistantBadge } from "./assistant-badge";
import { ChannelAvatar } from "./channel-parts";
import { rememberChannels } from "./channel-context";
import { CommentsPage } from "./channel-comments";
import { EmojiPanel } from "./emoji-panel";
import { PickerSheet } from "./pickers";
import { PostCard } from "./channel-post";
import { within } from "./morph-page";

// "All posts": every channel followed in one list, newest first and in the order they were posted, with nothing chosen for
// you and nothing from channels you don't follow (Telegram's Added). A post is the same one as in its channel: it takes
// reactions, votes and comments here, and its name opens the channel. A channel counts as read once its newest post here has
// been on the screen.

const POLL_MS = 60_000;
let kept: ChannelNews | null = null;

export function ChannelNewsPage() {
  const router = useAppRouter();
  const { toast } = useApp();
  const { t, format, errorText } = useI18n();
  const [news, setNews] = useState<ChannelNews | null>(() => kept);
  const [more, setMore] = useState(false);
  const [picker, setPicker] = useState<string | null>(null);
  const [comments, setComments] = useState<{ id: string; from: DOMRect } | null>(null);
  const root = useRef<HTMLElement>(null);
  const head = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => (head.current && list.current ? titleMorph(head.current, list.current) : undefined), []);

  const change = useCallback((make: (n: ChannelNews | null) => ChannelNews | null) => {
    setNews((n) => (kept = make(n)));
  }, []);
  // The newest page, put over what is here: older pages already read stay under it.
  const load = useCallback(async () => {
    const moved = reactionMoves();
    const res = await answered(() => channelNews());
    if (!res.ok) return;
    rememberChannels(Object.values(res.news.channels));
    const late = moved !== reactionMoves();
    change((n) => {
      for (const p of res.news.posts) p.reactions = (late && n?.posts.find((x) => x.id === p.id)?.reactions) || heldReactions(p.id, p.reactions);
      if (!n || !res.news.more) return res.news;
      const oldest = res.news.posts.at(-1)?.at ?? 0;
      const older = n.posts.filter((p) => p.at < oldest);
      return { channels: { ...n.channels, ...res.news.channels }, posts: [...res.news.posts, ...older], more: older.length ? n.more : res.news.more };
    });
  }, [change]);
  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => document.visibilityState === "visible" && void load(), POLL_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [load]);

  // The next page as the foot comes near.
  const last = news?.posts.at(-1)?.at;
  const wants = !!news?.more;
  useEffect(() => {
    const el = foot.current;
    if (!el || !wants || last === undefined) return;
    let gone = false;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        setMore(true);
        void answered(() => channelNews(last)).then((res) => {
          setMore(false);
          if (gone || !res.ok) return;
          rememberChannels(Object.values(res.news.channels));
          change((n) => {
            const have = new Set(n?.posts.map((p) => p.id));
            return { channels: { ...n?.channels, ...res.news.channels }, posts: [...(n?.posts ?? []), ...res.news.posts.filter((p) => !have.has(p.id))], more: res.news.more };
          });
        });
      },
      { root: list.current, rootMargin: "600px" },
    );
    seen.observe(el);
    return () => {
      gone = true;
      seen.disconnect();
    };
  }, [last, wants, change]);

  // A channel is read once its newest post here has been seen.
  const read = useRef(new Set<string>());
  const newest = news ? [...new Map([...news.posts].reverse().map((p) => [p.channelId, p.id])).entries()].map(([c, p]) => `${c}|${p}`).join(",") : "";
  useEffect(() => {
    if (!newest) return;
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const key = (e.target as HTMLElement).dataset.newest;
          if (!e.isIntersecting || !key || read.current.has(key)) continue;
          read.current.add(key);
          void markChannelSeen(key.split("|")[0]).catch(() => {});
        }
      },
      { root: list.current, threshold: 0.4 },
    );
    list.current?.querySelectorAll("[data-newest]").forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, [newest]);
  const newestOf = new Set(newest.split(","));

  const patch = (id: string, make: (p: ChannelNewsPost) => ChannelNewsPost) => change((n) => (n ? { ...n, posts: n.posts.map((p) => (p.id === id ? make(p) : p)) } : n));
  const react = (post: ChannelNewsPost, emoji: string) =>
    pressReaction(post.id, post.reactions, emoji, {
      send: (e, on) => answered(() => reactToPost(post.id, e, on)),
      show: (reactions) => patch(post.id, (p) => ({ ...p, reactions })),
      refused: (res) => {
        if (!res.ok) toast(errorText(res));
        void load();
      },
    });
  const vote = (post: ChannelNewsPost, choices: number[]) => {
    patch(post.id, (p) => (p.poll ? { ...p, poll: { ...p.poll, mine: choices } } : p));
    void answered(() => voteInPoll(post.id, choices)).then((res) => {
      if (res.ok) return patch(post.id, (p) => ({ ...p, poll: res.poll }));
      toast(errorText(res));
      void load();
    });
  };
  const open = comments ? news?.posts.find((p) => p.id === comments.id) : undefined;
  const openIn = open && news ? news.channels[open.channelId] : undefined;
  const today = new Date().toDateString();

  return (
    <section ref={root} className="relative flex min-h-0 flex-1 flex-col" data-channel-news>
      <header ref={head} className={SUB_HEADER}>
        <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" className="md:hidden" onClick={() => goBack(router, "/channels")} />
        <h1 className={SUB_TITLE}>{t("channels.all.title")}</h1>
      </header>
      <div ref={list} className="scroll-edge min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-[calc(env(safe-area-inset-bottom)+24px)] md:px-6">
        <div className="mx-auto w-full max-w-[620px]">
          {news && news.posts.length === 0 && <Empty icon={Radio} art="channels" title={t("channels.noPosts")} />}
          {news?.posts.map((p) => {
            const c = news.channels[p.channelId];
            const key = `${p.channelId}|${p.id}`;
            return (
              <div key={p.id} data-newest={newestOf.has(key) ? key : undefined} className="[contain-intrinsic-size:auto_220px] [content-visibility:auto]">
                <PostCard
                  post={p}
                  name={c.name}
                  hue={c.hue}
                  first
                  last
                  fresh={false}
                  role="follower"
                  commentsOn={c.comments}
                  head={
                    <Link scroll={false} href={`/channels/${c.id}`} className="flex items-center gap-2.5 px-3.5 pt-3 pb-2" data-news-channel>
                      <ChannelAvatar name={c.name} hue={c.hue} photo={c.photo} size={36} official={c.official} />
                      <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[15.5px] font-semibold" dir="auto">
                        <span className="truncate">{c.name}</span>
                        {c.official && <AssistantBadge />}
                      </span>
                      <span className="shrink-0 text-[13px] text-muted-foreground" suppressHydrationWarning>
                        {new Date(p.at).toDateString() === today ? "" : format.date(p.at)}
                      </span>
                    </Link>
                  }
                  onReact={(emoji) => react(p, emoji)}
                  onAdd={() => setPicker(p.id)}
                  onVote={(choices) => vote(p, choices)}
                  onComments={(from) => setComments({ id: p.id, from: within(from, root.current) })}
                  onCopied={() => toast(t("channels.post.copied"))}
                />
              </div>
            );
          })}
          <div ref={foot} className="grid h-14 place-items-center">{more && <Spinner size={20} />}</div>
        </div>
      </div>
      <PickerSheet open={picker !== null} onClose={() => setPicker(null)} title={t("channels.post.chooseReaction")}>
        <EmojiPanel
          onPick={(emoji) => {
            const p = news?.posts.find((x) => x.id === picker);
            setPicker(null);
            if (p) react(p, emoji);
          }}
        />
      </PickerSheet>
      {openIn && <CommentsPage at={comments} post={open ?? null} channel={openIn} onClose={() => setComments(null)} onCount={(id, total) => patch(id, (p) => (p.comments === total ? p : { ...p, comments: total }))} />}
    </section>
  );
}
