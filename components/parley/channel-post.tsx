"use client";

import { useState } from "react";
import * as motion from "motion/react-m";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { reactionRow, type ChannelPost, type Reaction } from "@/lib/channel";
import { fade, popSpring } from "./ui";
import { useI18n } from "./i18n";
import { ChannelAvatar, LinkedText } from "./channel-parts";

// A reaction's count. It pops when it changes, and not when it first shows.
function Count({ n }: { n: number }) {
  const [shown, setShown] = useState({ n, changed: false });
  // The count moved on since the last render: say so, so the new number pops in (React's pattern for state from props).
  if (shown.n !== n) setShown({ n, changed: true });
  return (
    <motion.span key={n} initial={shown.changed ? { scale: 0.7 } : false} animate={{ scale: 1 }} transition={popSpring} className="inline-block tabular-nums">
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
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[14px] transition-[background-color,transform] duration-fast active:scale-[0.94]",
        reaction.mine ? "bg-foreground/[0.13] ring-1 ring-foreground/25" : "bg-foreground/[0.05] hover:bg-foreground/[0.09]",
        !counted && "opacity-70",
      )}
    >
      <span>{reaction.emoji}</span>
      {counted && <Count n={reaction.count} />}
    </button>
  );
}

// One post: the channel's name and when, the words, a picture, and the reactions. A new post eases in (8 px and its
// opacity, 0.2 s); a post that was already there when the feed first showed stays still.
export function PostCard({ post, name, hue, fresh, onReact, onAdd }: { post: ChannelPost; name: string; hue: number; fresh: boolean; onReact: (emoji: string) => void; onAdd: () => void }) {
  const { t, format } = useI18n();
  const { quick, more } = reactionRow(post.reactions);
  return (
    <motion.article initial={fresh ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={fade} className="glass rounded-[22px] p-4 md:p-5">
      <header className="flex items-center gap-2.5">
        <ChannelAvatar name={name} hue={hue} size={30} />
        <span className="min-w-0 flex-1 truncate text-[14px] font-semibold" dir="auto">
          {name}
        </span>
        <time dateTime={new Date(post.at).toISOString()} suppressHydrationWarning className="shrink-0 text-[12px] text-muted-foreground tabular-nums">
          {format.listTime(post.at)}
        </time>
      </header>
      {post.body && (
        <p dir="auto" className="mt-3 text-[15px] leading-relaxed break-words whitespace-pre-wrap">
          <LinkedText text={post.body} />
        </p>
      )}
      {post.media && (
        // Pictures are served by the media route, the same as other uploads.
        <img
          src={`/media/${encodeURIComponent(post.media)}`}
          alt={t("channels.post.picture", { name })}
          loading="lazy"
          decoding="async"
          className="mt-3 max-h-[480px] w-full rounded-[16px] bg-foreground/[0.05] object-contain"
        />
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
      </div>
    </motion.article>
  );
}
