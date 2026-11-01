"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import * as motion from "motion/react-m";
import { Copy, Flag, MessageCircle, MoreHorizontal, Trash2 } from "lucide-react";
import { channelComments, commentOnPost, deleteChannelComment, reportChannelAction, watchChannelComments } from "@/app/channel-actions";
import { answered, type Failure } from "@/lib/i18n/errors";
import { copyToClipboard } from "@/lib/clipboard";
import { CHANNEL_COMMENT_MAX, type ChannelComment, type CommentThread } from "@/lib/channel";
import { CHANNEL_EVENT, useApp } from "./provider";
import { useI18n } from "./i18n";
import { ActionMenu, Avatar, CharCount, ConfirmSheet, IconButton, Loading, Sheet, fade, type MenuItem } from "./ui";
import { Send } from "./glyphs";
import { LinkedText } from "./channel-parts";

// While the sheet is open it tells the server so every minute (the server forgets it after two), and reads the thread
// again on this timer too, in case the event stream is down.
const RENEW_MS = 60_000;
const POLL_MS = 30_000;
// How near the foot of the thread counts as being at the foot: new comments then scroll into view.
const NEAR_END_PX = 96;

type Refusal = Pick<Failure, "error" | "code" | "vars">;

// A post's comments, in a sheet: the thread with the newest at the bottom, and the box to write one at the foot. Each
// comment shows its author's name and photo as their own privacy allows. Anyone can delete their own comment and report
// someone else's; the owner and admins can delete any. While the sheet is open, comments others add or delete show at once
// (the server's "channel" event, components/parley/provider.tsx).
export function CommentsSheet({ postId, channelId, onClose, onCount }: { postId: string | null; channelId: string; onClose: () => void; onCount: (postId: string, total: number) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={postId !== null} onClose={onClose} title={t("channels.comments.title")} className="h-[86dvh] md:h-[min(720px,82vh)]" bodyClassName="flex flex-col">
      {postId && <Thread key={postId} postId={postId} channelId={channelId} onCount={onCount} />}
    </Sheet>
  );
}

function Thread({ postId, channelId, onCount }: { postId: string; channelId: string; onCount: (postId: string, total: number) => void }) {
  const { toast } = useApp();
  const { t, format, errorText } = useI18n();
  const [thread, setThread] = useState<CommentThread | null>(null);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState<Refusal | null>(null);
  const [menu, setMenu] = useState<{ comment: ChannelComment; x: number; y: number } | null>(null);
  const [confirm, setConfirm] = useState<{ kind: "delete" | "report"; comment: ChannelComment } | null>(null);
  // The comments there when the thread first showed. Any after them are new, and ease in.
  const [firstIds, setFirstIds] = useState<ReadonlySet<string> | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  // Whether the thread is scrolled to its foot, so a new comment should bring it into view. It starts there.
  const atEnd = useRef(true);
  // The thread has shown at least once.
  const loaded = useRef(false);
  const countRef = useRef(onCount);
  useEffect(() => {
    countRef.current = onCount;
  }, [onCount]);

  const load = useCallback(async () => {
    const res = await answered(() => channelComments(postId));
    if (!res.ok) {
      // A thread already showing stays on a dropped connection; a refusal (comments turned off) replaces it.
      if (res.code !== "network" || !loaded.current) {
        setRefusal(res);
        setThread(null);
      }
      return;
    }
    loaded.current = true;
    setRefusal(null);
    setThread(res.thread);
    setFirstIds((prev) => prev ?? new Set(res.thread.comments.map((c) => c.id)));
    countRef.current(postId, res.thread.total);
  }, [postId]);

  // Reads the thread as the sheet opens, tells the server it is open (and again every minute), reads it again when the
  // server says it changed or on a timer while the page is in view, and tells the server when it closes.
  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    const watch = (on: boolean) => void watchChannelComments(postId, on).catch(() => {});
    watch(true);
    const renew = window.setInterval(() => watch(true), RENEW_MS);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, POLL_MS);
    const changed = (e: Event) => {
      if ((e as CustomEvent<string>).detail === postId) void load();
    };
    window.addEventListener(CHANNEL_EVENT, changed);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(renew);
      window.clearInterval(timer);
      window.removeEventListener(CHANNEL_EVENT, changed);
      watch(false);
    };
  }, [postId, load]);

  // The sheet's own body scrolls (ui.tsx SheetPanel). Whether it is at the foot is kept as it scrolls.
  const shown = thread !== null;
  useEffect(() => {
    const el = listRef.current?.closest<HTMLElement>(".overflow-y-auto");
    if (!el) return;
    const onScroll = () => {
      atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_END_PX;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [shown]);

  // A new comment (or the thread first showing) scrolls to the foot when the reader was already there.
  useLayoutEffect(() => {
    const el = listRef.current?.closest<HTMLElement>(".overflow-y-auto");
    if (el && atEnd.current) el.scrollTop = el.scrollHeight;
  }, [thread]);

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy || !text.trim()) return;
    setBusy(true);
    setSendError(null);
    const res = await answered(() => commentOnPost(postId, text));
    setBusy(false);
    if (!res.ok) return setSendError(res);
    setText("");
    atEnd.current = true;
    setThread((th) => (th ? { ...th, comments: [...th.comments.filter((c) => c.id !== res.comment.id), res.comment], total: res.total } : th));
    countRef.current(postId, res.total);
  };

  // A deleted comment goes at once, and comes back if the server refuses.
  const remove = async (comment: ChannelComment) => {
    setThread((th) => (th ? { ...th, comments: th.comments.filter((c) => c.id !== comment.id), total: Math.max(0, th.total - 1) } : th));
    const res = await answered(() => deleteChannelComment(comment.id));
    if (!res.ok) {
      toast(errorText(res));
      void load();
      return;
    }
    countRef.current(postId, res.total);
    toast(t("channels.comments.deleted"));
  };

  const report = async (comment: ChannelComment) => {
    const res = await answered(() => reportChannelAction(channelId, comment.id));
    toast(res.ok ? t("channels.feed.reported") : errorText(res));
  };

  const items: MenuItem[] = menu
    ? [
        { key: "copy", label: t("common.copy"), icon: Copy, onSelect: () => void copyToClipboard(menu.comment.body).then((ok) => ok && toast(t("channels.post.copied"))) },
        ...(!menu.comment.mine ? [{ key: "report", label: t("channels.comments.report"), icon: Flag, danger: true, onSelect: () => setConfirm({ kind: "report", comment: menu.comment }) }] : []),
        ...(menu.comment.mine || thread?.moderator
          ? [{ key: "delete", label: t("common.delete"), icon: Trash2, danger: true, divider: true, onSelect: () => setConfirm({ kind: "delete", comment: menu.comment }) }]
          : []),
      ]
    : [];

  const confirmState = confirm
    ? confirm.kind === "delete"
      ? {
          title: t("channels.comments.deleteTitle"),
          body: confirm.comment.mine ? t("channels.comments.deleteOwnText") : t("channels.comments.deleteText", { name: confirm.comment.author.name }),
          label: t("common.delete"),
          danger: true,
          run: () => void remove(confirm.comment),
        }
      : { title: t("channels.comments.reportTitle"), body: t("channels.comments.reportText"), label: t("channels.feed.reportSend"), danger: true, run: () => void report(confirm.comment) }
    : null;

  if (refusal) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-8 pb-10 text-center">
        <MessageCircle size={28} strokeWidth={1.6} aria-hidden className="text-muted-foreground" />
        <p role="alert" className="max-w-[30ch] text-[14.5px] leading-relaxed text-muted-foreground">
          {errorText(refusal)}
        </p>
      </div>
    );
  }
  if (!thread) return <Loading className="flex-1 py-16" />;

  return (
    <div ref={listRef} className="flex min-h-full flex-col">
      <ol className="flex flex-1 flex-col gap-3.5 px-4 pt-1 pb-4 md:px-5" aria-label={t("channels.comments.title")}>
        {thread.comments.length === 0 && (
          <li className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
            <MessageCircle size={26} strokeWidth={1.6} aria-hidden className="text-muted-foreground" />
            <p className="text-[15px] font-semibold">{t("channels.comments.emptyTitle")}</p>
            <p className="max-w-[28ch] text-[13.5px] leading-relaxed text-muted-foreground">{t("channels.comments.emptyText")}</p>
          </li>
        )}
        {thread.comments.map((c) => {
          const fresh = firstIds !== null && !firstIds.has(c.id);
          return (
            <motion.li key={c.id} data-comment initial={fresh ? { opacity: 0, y: 8 } : false} animate={{ opacity: 1, y: 0 }} transition={fade} className="flex items-start gap-2.5">
              <Avatar name={c.author.name} hue={c.author.hue} photo={c.author.photo || undefined} size={34} className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <div className="inline-block max-w-full rounded-[18px] rounded-ss-[6px] bg-foreground/[0.06] px-3.5 py-2">
                  <p className="flex min-w-0 items-center gap-1.5 text-[13px] leading-snug font-semibold">
                    <span className="min-w-0 truncate" dir="auto">
                      {c.mine ? t("channels.comments.you") : c.author.name}
                    </span>
                    {c.role && (
                      <span className="shrink-0 rounded-full bg-foreground/[0.08] px-1.5 py-px text-[11px] font-medium text-muted-foreground">
                        {c.role === "owner" ? t("channels.comments.ownerTag") : t("channels.comments.adminTag")}
                      </span>
                    )}
                  </p>
                  <p dir="auto" className="mt-0.5 text-[14.5px] leading-snug break-words whitespace-pre-wrap [overflow-wrap:anywhere]">
                    <LinkedText text={c.body} />
                  </p>
                </div>
                <div className="mt-0.5 flex items-center gap-1 ps-3 text-[12px] text-muted-foreground">
                  <time dateTime={new Date(c.at).toISOString()} suppressHydrationWarning className="tabular-nums">
                    {format.listTime(c.at)}
                  </time>
                  <button
                    type="button"
                    aria-label={t("channels.comments.options")}
                    title={t("channels.comments.options")}
                    aria-haspopup="menu"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setMenu({ comment: c, x: r.left, y: r.bottom });
                    }}
                    className="hit-area relative grid size-7 place-items-center rounded-full transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                  >
                    <MoreHorizontal size={15} strokeWidth={1.9} aria-hidden />
                  </button>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>

      {/* The box stays at the foot while the thread scrolls under it. */}
      <form onSubmit={send} className="sticky bottom-0 mt-auto border-t border-foreground/[0.06] bg-[color-mix(in_oklab,var(--card)_86%,transparent)] px-4 pt-3 pb-4 backdrop-blur-xl md:px-5">
        {sendError && (
          <p role="alert" className="px-1 pb-2 text-[13px] text-(--danger)">
            {errorText(sendError)}
          </p>
        )}
        <div className="flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              // Enter sends and Shift+Enter starts a new line, as in a chat. Not while a word is still being composed.
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) void send(e);
            }}
            rows={1}
            maxLength={CHANNEL_COMMENT_MAX}
            placeholder={t("channels.comments.placeholder")}
            aria-label={t("channels.comments.placeholder")}
            dir="auto"
            className="field max-h-32 min-h-11 min-w-0 flex-1 resize-none rounded-[22px] px-4 py-2.5 text-[15px] leading-snug outline-none [field-sizing:content] placeholder:text-muted-foreground"
          />
          <IconButton type="submit" label={t("channels.comments.send")} icon={Send} tone="metal" iconSize={19} mirror disabled={busy || !text.trim()} className="size-11" />
        </div>
        <div className="flex justify-end pt-1 empty:hidden">
          <CharCount value={text} max={CHANNEL_COMMENT_MAX} />
        </div>
      </form>

      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu ? { x: menu.x, y: menu.y } : null} />
      <ConfirmSheet state={confirmState} onClose={() => setConfirm(null)} />
    </div>
  );
}
