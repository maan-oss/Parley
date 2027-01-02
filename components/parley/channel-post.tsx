"use client";

import { PostThumbs } from "./post-thumbs";
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as motion from "motion/react-m";
import { ChevronRight, Copy, Eye, MessageCircle, Pencil, Plus, Trash2, Volume2, VolumeX } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { CHANNEL_EDIT_WINDOW_MS, CHANNEL_QUICK_REACTIONS, canPost, type ChannelPost, type ChannelRole } from "@/lib/channel";
import { ActionMenu, popSpring, useNow, useReduceMotion, type MenuItem } from "./ui";
import { useI18n } from "./i18n";
import { LinkedText } from "./channel-parts";
import { ChannelPollView } from "./channel-poll";

// A reaction's count. It pops when it changes, and not when it first shows.
function Count({ n }: { n: number }) {
  const [shown, setShown] = useState({ n, changed: false });
  // The count moved on since the last render: say so, so the new number pops in (React's pattern for state from props).
  if (shown.n !== n) setShown({ n, changed: true });
  return (
    <motion.span key={n} initial={shown.changed ? { transform: "scale(0.7)" } : false} animate={{ transform: "scale(1)" }} transition={popSpring} className="inline-block tabular-nums">
      {n}
    </motion.span>
  );
}

// One post, as a message in a chat has it: a bubble with its picture edge to edge at the top, its words, its reactions and, in
// the corner, how many saw it and when; the way into its comments is the bubble's foot. The first of a run carries the
// channel's name. A tap (or holding it) opens its menu: the quick reactions, then what can be done with it. Its words can be
// changed for 30 days: the owner any post, an admin or editor their own.
export function PostCard({
  post,
  name,
  hue,
  first,
  last,
  fresh,
  role = null,
  commentsOn = false,
  head,
  onReact,
  onAdd,
  onVote,
  onComments,
  onEdit,
  onDelete,
  onCopied,
}: {
  post: ChannelPost;
  name: string;
  hue: number;
  // The first and the last of a run of posts close together.
  first: boolean;
  last: boolean;
  fresh: boolean;
  role?: ChannelRole;
  // In "All posts" (channel-news.tsx) a post is a card the width of the page, with whose it is across its top.
  head?: ReactNode;
  commentsOn?: boolean;
  onReact: (emoji: string) => void;
  onAdd: () => void;
  onVote?: (choices: number[]) => void;
  onComments?: (from: DOMRect) => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onCopied?: () => void;
}) {
  const { t, format } = useI18n();
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const face = useRef<HTMLDivElement>(null);
  const held = useRef({ timer: 0, at: 0, x: 0, y: 0 });
  useEffect(() => () => window.clearTimeout(held.current.timer), []);
  // Posts can be changed for 30 days; the clock is read after the page is up and once a minute.
  const now = useNow(60_000);
  const staff = canPost(role);
  const mayChange = role === "owner" || ((role === "admin" || role === "editor") && !!post.byMe);
  const editable = mayChange && onEdit && (now === null || now - post.at < CHANNEL_EDIT_WINDOW_MS);
  const items: MenuItem[] = [
    ...(role !== null
      ? [
          ...CHANNEL_QUICK_REACTIONS.map((emoji) => ({ key: `r-${emoji}`, label: emoji, emoji: true, strip: true, onSelect: () => onReact(emoji) })),
          { key: "more", label: t("channels.post.addReaction"), icon: Plus, bare: true, strip: true, onSelect: onAdd },
        ]
      : []),
    ...(post.body ? [{ key: "copy", label: t("common.copy"), icon: Copy, onSelect: () => void copyToClipboard(post.body).then(() => onCopied?.()) }] : []),
    ...(editable && onEdit ? [{ key: "edit", label: t("channels.post.edit"), icon: Pencil, onSelect: onEdit }] : []),
    ...(mayChange && onDelete ? [{ key: "delete", label: t("common.delete"), icon: Trash2, danger: true, divider: true, onSelect: onDelete }] : []),
  ];
  const openMenu = (x: number, y: number) => {
    if (items.length) setMenu({ x: Math.max(12, x - 120), y });
  };
  // 👍 and 👎 have their own pill under every post (post-thumbs.tsx); any other reaction stands beside it on the same glass, and a plus after them all.
  const reactions = post.reactions.filter((r) => r.count > 0 && r.emoji !== "👍" && r.emoji !== "👎");
  const stamp = (
    <span className="inline-flex items-center gap-1 text-[11.5px] leading-none whitespace-nowrap tabular-nums">
      {staff && post.views !== undefined && (
        <span data-post-views className="me-1 inline-flex items-center gap-1" aria-label={t("channels.post.views", { count: post.views })}>
          <Eye size={13} strokeWidth={2} aria-hidden />
          {format.number(post.views)}
        </span>
      )}
      <time dateTime={new Date(post.at).toISOString()} suppressHydrationWarning>
        {post.editedAt ? t("channels.post.editedAt", { time: format.clock(post.at) }) : format.clock(post.at)}
      </time>
    </span>
  );
  // A picture with no words under it carries the time on itself.
  const bare = false;
  return (
    <motion.article
      data-channel-post={post.id}
      initial={fresh ? { opacity: 0, transform: "translateY(18px) scale(0.96)" } : false}
      animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transitionEnd: { transform: "none" } }}
      transition={{ type: "spring", visualDuration: 0.32, bounce: 0.12 }}
      className={cn("flex origin-bottom-left", head ? "pt-3" : first ? "pt-2" : "pt-[3px]")}
    >
      <div
        ref={face}
        className={cn("relative overflow-hidden text-foreground outline-none focus-visible:ring-2 focus-visible:ring-foreground/40", head ? "glass w-full rounded-[24px]" : "max-w-[min(88%,460px)] min-w-[120px] rounded-[20px] bg-(--bubble-in) [box-shadow:var(--bubble-in-shadow)]", !head && (post.media || post.poll ? "w-full" : "w-fit"), !head && last && "rounded-es-[7px]")}
        onPointerDown={(e) => {
          held.current = { timer: 0, at: performance.now(), x: e.clientX, y: e.clientY };
          if (e.pointerType === "mouse" || (e.target as HTMLElement).closest("a, button, input")) return;
          const { clientX, clientY } = e;
          held.current.timer = window.setTimeout(() => {
            held.current.at = 0;
            haptic("light");
            openMenu(clientX, clientY);
          }, 380);
        }}
        onPointerMove={(e) => Math.hypot(e.clientX - held.current.x, e.clientY - held.current.y) > 8 && window.clearTimeout(held.current.timer)}
        onPointerCancel={() => window.clearTimeout(held.current.timer)}
        onPointerUp={() => window.clearTimeout(held.current.timer)}
        onClick={(e) => {
          if (!held.current.at || (e.target as HTMLElement).closest("a, button, input")) return;
          if (window.getSelection()?.toString()) return;
          openMenu(e.clientX, e.clientY);
        }}
        // From a keyboard: the post takes the focus, and Enter or Space opens the same menu under it.
        role="group"
        aria-label={name}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          openMenu(r.left + 24, r.bottom - 12);
        }}
        onContextMenu={(e) => {
          if ((e.target as HTMLElement).closest("a")) return;
          e.preventDefault();
          openMenu(e.clientX, e.clientY);
        }}
      >
        {head}
        {post.media && post.video && <ChannelVideo src={`/media/${encodeURIComponent(post.media)}`} label={t("channels.post.video", { name })} />}
        {post.media && !post.video && (
          // Pictures are served by the media route, the same as other uploads, so they skip next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/media/${encodeURIComponent(post.media)}`} alt={t("channels.post.picture", { name })} loading="lazy" decoding="async" draggable={false} className="block max-h-[480px] min-h-[120px] w-full bg-foreground/[0.05] object-cover" />
        )}
        <div className={cn("px-3.5", bare ? "" : "pt-2 pb-2")}>
          {first && !bare && !head && (
            <p dir="auto" className="truncate pb-0.5 text-[13.5px] font-semibold" style={{ color: `color-mix(in oklab, hsl(${hue} 62% 46%) 74%, var(--foreground))` }} data-post-name>
              {name}
            </p>
          )}
          {post.body && (
            <p dir="auto" className="text-[16px] leading-[1.36] break-words whitespace-pre-wrap [overflow-wrap:anywhere]">
              <LinkedText text={post.body} />
            </p>
          )}
          {post.poll && (
            <div className="pt-1 pb-1">
              <ChannelPollView poll={post.poll} canVote={role !== null && !!onVote} staff={staff} onVote={(choices) => onVote?.(choices)} />
            </div>
          )}
          {(
            <div className={"flex min-h-9 flex-wrap items-center gap-1.5 pt-2"}>
              <PostThumbs reactions={post.reactions} onReact={onReact} />
              {reactions.map((r) => (
                <button
                  key={r.emoji}
                  type="button"
                  aria-pressed={r.mine}
                  onClick={() => onReact(r.emoji)}
                  aria-label={`${r.emoji} ${format.number(r.count)}`}
                  data-post-reaction={r.emoji}
                  className={cn("thumb-half press-quiet emoji-pop relative inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold", r.mine && "thumb-on")}
                >
                  <span aria-hidden className="thumb-glow absolute inset-0 overflow-hidden rounded-[inherit]" />
                  <span className="emoji-text relative text-[17px] leading-none">{r.emoji}</span>
                  <span className="relative">
                    <Count n={r.count} />
                  </span>
                </button>
              ))}
              <button type="button" aria-label={t("channels.post.addReaction")} title={t("channels.post.addReaction")} data-post-reaction-add onClick={onAdd} className="thumb-half press-quiet inline-grid size-10 shrink-0 place-items-center rounded-full">
                <Plus size={19} strokeWidth={2.1} aria-hidden />
              </button>
              {/* Room for the time, which stands in the corner: beside the last of them, or on a low line of its own. */}
              <span aria-hidden className={cn("h-3.5 flex-1", staff || post.editedAt ? "min-w-[104px]" : "min-w-[56px]")} />
            </div>
          )}
          <span className={cn("pointer-events-none absolute end-3 inline-flex", bare ? "bottom-2.5 rounded-full glass-clear px-2 py-1 text-white" : "text-muted-foreground", !bare && (commentsOn && onComments ? "bottom-[49px]" : "bottom-2"), bare && commentsOn && onComments && "bottom-[51px]")}>{stamp}</span>
        </div>
        {commentsOn && onComments && (
          // The foot of the bubble: how many comments, and the way into them.
          <button
            type="button"
            onClick={() => face.current && onComments(face.current.getBoundingClientRect())}
            data-post-comments={post.comments}
            className="flex h-[41px] w-full items-center gap-2 border-t border-foreground/[0.08] px-3.5 text-start text-[14.5px] font-medium transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.08]"
          >
            <MessageCircle size={17} strokeWidth={1.9} aria-hidden className="shrink-0" />
            <span className="min-w-0 flex-1 truncate">{post.comments > 0 ? t("channels.post.comments", { count: post.comments }) : t("channels.comments.leave")}</span>
            <ChevronRight size={17} aria-hidden className="shrink-0 text-muted-foreground/70 rtl:-scale-x-100" />
          </button>
        )}
      </div>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} title={t("channels.post.menu")} />
    </motion.article>
  );
}

// A short video in a post: it plays by itself, silent, while it is in view, as Telegram's do. A tap gives it its sound, and the
// bar along its foot shows how far it is.
function ChannelVideo({ src, label }: { src: string; label: string }) {
  const { t } = useI18n();
  const still = useReduceMotion();
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) {
        v.pause();
        setMuted(true);
      } else if (!still) void v.play().catch(() => {});
    }, { threshold: 0.55 });
    seen.observe(v);
    return () => seen.disconnect();
  }, [still]);
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={!muted}
      onClick={() => {
        setMuted((m) => !m);
        void video.current?.play().catch(() => {});
      }}
      className="relative block w-full overflow-hidden bg-black"
      data-channel-video
    >
      <video
        ref={video}
        src={`${src}#t=0.01`}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        className="mx-auto max-h-[560px] w-full object-contain"
        onPlay={(e) => {
          // On every frame while it plays, so the line glides.
          const v = e.currentTarget;
          const follow = () => {
            if (v.paused || !v.isConnected) return;
            if (bar.current && v.duration > 0) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
            requestAnimationFrame(follow);
          };
          follow();
        }}
      />
      <span className="absolute end-3 bottom-3 grid size-9 place-items-center rounded-full glass-clear text-white" title={t(muted ? "calls.control.unmute" : "calls.control.mute")}>
        {muted ? <VolumeX size={18} strokeWidth={2} aria-hidden /> : <Volume2 size={18} strokeWidth={2} aria-hidden />}
      </span>
      <span ref={bar} aria-hidden className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-white/85" style={{ transform: "scaleX(0)" }} />
    </button>
  );
}
