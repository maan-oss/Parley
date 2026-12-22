"use client";

import { useEffect, useRef, useState } from "react";
import * as motion from "motion/react-m";
import { ChevronRight, Copy, Eye, MessageCircle, MoreHorizontal, Pencil, Plus, Trash2, Volume2, VolumeX } from "lucide-react";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { CHANNEL_EDIT_WINDOW_MS, canPost, reactionRow, type ChannelPost, type ChannelRole, type Reaction } from "@/lib/channel";
import { ActionMenu, fade, popSpring, useNow, useReduceMotion, type MenuItem } from "./ui";
import { useI18n } from "./i18n";
import { ChannelAvatar, LinkedText } from "./channel-parts";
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

function ReactionButton({ reaction, onPress }: { reaction: Reaction; onPress: () => void }) {
  const counted = reaction.count > 0;
  return (
    <button
      type="button"
      aria-pressed={reaction.mine}
      onClick={onPress}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[14px] transition-[background-color,transform] duration-fast active:scale-[0.92]",
        reaction.mine ? "bg-foreground/[0.13] ring-1 ring-foreground/25" : "bg-foreground/[0.05] hover:bg-foreground/[0.09]",
        !counted && "opacity-70",
      )}
    >
      <span>{reaction.emoji}</span>
      {counted && <Count n={reaction.count} />}
    </button>
  );
}

// One post: the channel's name and when, the words, a picture, a poll, the reactions, and the row that opens its comments
// (while the channel has comments on). A new post eases in (8 px and its opacity, 0.2 s); a post that was already there when
// the feed first showed stays still. Its menu copies the words, and edits them (for 30 days) or deletes the post: the owner
// on any post, an admin on their own. The owner and admins also see how many followers have seen it.
export function PostCard({
  post,
  name,
  hue,
  fresh,
  role = null,
  commentsOn = false,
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
  fresh: boolean;
  role?: ChannelRole;
  commentsOn?: boolean;
  onReact: (emoji: string) => void;
  onAdd: () => void;
  onVote?: (choices: number[]) => void;
  onComments?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onCopied?: () => void;
}) {
  const { t, format } = useI18n();
  const { quick, more } = reactionRow(post.reactions);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  // Posts can be changed for 30 days; the clock is read after the page is up and once a minute.
  const now = useNow(60_000);
  const staff = canPost(role);
  const mayChange = role === "owner" || ((role === "admin" || role === "editor") && !!post.byMe);
  const editable = mayChange && onEdit && (now === null || now - post.at < CHANNEL_EDIT_WINDOW_MS);
  const items: MenuItem[] = [
    ...(post.body ? [{ key: "copy", label: t("common.copy"), icon: Copy, onSelect: () => void copyToClipboard(post.body).then(() => onCopied?.()) }] : []),
    ...(editable && onEdit ? [{ key: "edit", label: t("channels.post.edit"), icon: Pencil, onSelect: onEdit }] : []),
    ...(mayChange && onDelete ? [{ key: "delete", label: t("common.delete"), icon: Trash2, danger: true, divider: true, onSelect: onDelete }] : []),
  ];
  return (
    <motion.article data-channel-post={post.id} initial={fresh ? { opacity: 0, transform: "translateY(8px)" } : false} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={fade} className="glass rounded-[22px] p-4 md:p-5">
      <header className="flex items-center gap-2.5">
        <ChannelAvatar name={name} hue={hue} size={30} />
        <span className="min-w-0 flex-1 truncate text-[14px] font-semibold" dir="auto">
          {name}
        </span>
        <time dateTime={new Date(post.at).toISOString()} suppressHydrationWarning className="shrink-0 text-[12px] text-muted-foreground tabular-nums">
          {post.editedAt ? t("channels.post.editedAt", { time: format.listTime(post.at) }) : format.listTime(post.at)}
        </time>
        {items.length > 0 && (
          <button
            type="button"
            aria-label={t("channels.post.menu")}
            title={t("channels.post.menu")}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu({ x: r.right, y: r.bottom });
            }}
            className="-me-1.5 grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
          >
            <MoreHorizontal size={17} strokeWidth={1.9} aria-hidden />
          </button>
        )}
      </header>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
      {post.body && (
        <p dir="auto" className="mt-3 text-[15px] leading-relaxed break-words whitespace-pre-wrap">
          <LinkedText text={post.body} />
        </p>
      )}
      {post.media && post.video && (
        <ChannelVideo src={`/media/${encodeURIComponent(post.media)}`} label={t("channels.post.video", { name })} />
      )}
      {post.media && !post.video && (
        // Pictures are served by the media route, the same as other uploads, so they skip next/image.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/media/${encodeURIComponent(post.media)}`}
          alt={t("channels.post.picture", { name })}
          loading="lazy"
          decoding="async"
          className="mt-3 max-h-[480px] w-full rounded-[16px] bg-foreground/[0.05] object-contain"
        />
      )}
      {post.poll && (
        <div className="mt-3 rounded-[18px] bg-foreground/[0.04] px-4 pt-3.5 pb-3">
          <ChannelPollView poll={post.poll} canVote={role !== null && !!onVote} staff={staff} onVote={(choices) => onVote?.(choices)} />
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        {quick.map((r) => (
          <ReactionButton key={r.emoji} reaction={r} onPress={() => onReact(r.emoji)} />
        ))}
        {more.map((r) => (
          <ReactionButton key={r.emoji} reaction={r} onPress={() => onReact(r.emoji)} />
        ))}
        <button
          type="button"
          onClick={onAdd}
          aria-label={t("channels.post.addReaction")}
          title={t("channels.post.addReaction")}
          className="grid size-8 place-items-center rounded-full bg-foreground/[0.05] text-muted-foreground transition-colors hover:bg-foreground/[0.09] hover:text-foreground"
        >
          <Plus size={15} strokeWidth={1.9} aria-hidden />
        </button>
        {staff && post.views !== undefined && (
          <span data-post-views className="ms-auto inline-flex items-center gap-1 text-[12.5px] text-muted-foreground tabular-nums" aria-label={t("channels.post.views", { count: post.views })}>
            <Eye size={14} strokeWidth={1.9} aria-hidden />
            {format.number(post.views)}
          </span>
        )}
      </div>
      {commentsOn && onComments && (
        // The foot of the card: the comment count, and the way into the thread.
        <button
          type="button"
          onClick={onComments}
          data-post-comments={post.comments}
          className="-mx-4 mt-3 -mb-4 flex min-h-12 items-center gap-2.5 rounded-b-[22px] border-t border-foreground/[0.07] px-4 text-start text-[14px] font-medium transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1] md:-mx-5 md:-mb-5 md:px-5"
        >
          <MessageCircle size={17} strokeWidth={1.9} aria-hidden className="shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{post.comments > 0 ? t("channels.post.comments", { count: post.comments }) : t("channels.post.comment")}</span>
          <ChevronRight size={17} aria-hidden className="shrink-0 text-muted-foreground/70 rtl:-scale-x-100" />
        </button>
      )}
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
      className="relative mt-3 block w-full overflow-hidden rounded-[18px] bg-black"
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
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (bar.current && Number.isFinite(v.duration)) bar.current.style.width = `${(v.currentTime / v.duration) * 100}%`;
        }}
      />
      <span className="absolute end-3 bottom-3 grid size-9 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md" title={t(muted ? "calls.control.unmute" : "calls.control.mute")}>
        {muted ? <VolumeX size={18} strokeWidth={2} aria-hidden /> : <Volume2 size={18} strokeWidth={2} aria-hidden />}
      </span>
      <span ref={bar} aria-hidden className="absolute bottom-0 left-0 h-[3px] bg-white/85 transition-[width] duration-200 ease-linear" style={{ width: 0 }} />
    </button>
  );
}
