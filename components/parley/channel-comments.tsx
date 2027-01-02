"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Copy, Flag, MessageCircle, Trash2, Pencil, X } from "lucide-react";
import { channelComments, commentOnPost, deleteChannelComment, reportChannelAction, watchChannelComments } from "@/app/channel-actions";
import { answered, type Failure } from "@/lib/i18n/errors";
import { copyToClipboard } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { CHANNEL_COMMENT_MAX, type ChannelComment, type ChannelPost, type ChannelView, type CommentThread } from "@/lib/channel";
import { GrowPage } from "./morph-page";
import { CHANNEL_EVENT, useApp } from "./provider";
import { useI18n } from "./i18n";
import { ActionMenu, Avatar, BackChevron, ConfirmSheet, IconButton, Skeleton, useLayer, useNow, type MenuItem } from "./ui";
import { Send } from "./glyphs";
import { LinkedText } from "./channel-parts";

// While the sheet is open it tells the server so every minute (the server forgets it after two), and reads the thread
// again on this timer too, in case the event stream is down.
const RENEW_MS = 60_000;
const POLL_MS = 30_000;
// How near the foot of the thread counts as being at the foot: new comments then scroll into view.
const NEAR_END_PX = 96;

type Refusal = Pick<Failure, "error" | "code" | "vars">;

// A post's comments, on a page that opens out of the post itself: the post at the top, the comments under it as messages in a
// chat, newest last, and the box to write one at the foot. Each comment shows its author's name and photo as their own privacy
// allows. Anyone can delete their own comment and report someone else's; the owner and admins can delete any. While the page is
// open, comments others add or delete show at once (the server's "channel" event, components/parley/provider.tsx).
export function CommentsPage({ at, post, channel, onClose, onCount }: { at: { id: string; from: DOMRect } | null; post: ChannelPost | null; channel: ChannelView["channel"]; onClose: () => void; onCount: (postId: string, total: number) => void }) {
  const { t } = useI18n();
  useLayer(!!at, onClose);
  return (
    <AnimatePresence>
      {at && (
        <GrowPage key={at.id} from={at.from} label={t("channels.comments.title")}>
          <header className="absolute inset-x-0 top-0 z-10 flex items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:px-5 md:pt-4">
            <button type="button" aria-label={t("common.back")} onClick={onClose} className="crisp-face grid size-11 shrink-0 place-items-center rounded-full active:scale-[0.92]">
              <BackChevron size={22} className="rtl:-scale-x-100" />
            </button>
            <div className="flex min-w-0 flex-1 justify-center pe-11"><h2 className="crisp-face max-w-full truncate rounded-full px-4 py-1.5 text-[16px] font-semibold">
              {post && post.comments > 0 ? t("channels.post.comments", { count: post.comments }) : t("channels.comments.title")}
            </h2></div>
          </header>
          <Thread postId={at.id} post={post} channel={channel} onCount={onCount} />
        </GrowPage>
      )}
    </AnimatePresence>
  );
}

function Thread({ postId, post, channel, onCount }: { postId: string; post: ChannelPost | null; channel: ChannelView["channel"]; onCount: (postId: string, total: number) => void }) {
  const channelId = channel.id;
  const { toast } = useApp();
  const { t, format, errorText } = useI18n();
  const [thread, setThread] = useState<CommentThread | null>(null);
  const [refusal, setRefusal] = useState<Refusal | null>(null);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<ChannelComment | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const [busy, setBusy] = useState(false);
  const [waitUntil, setWaitUntil] = useState(0);
  const tick = useNow(500);
  const wait = waitUntil && tick !== null ? Math.ceil((waitUntil - tick) / 1000) : 0;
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
    const el = listRef.current;
    if (!el) return;
    const onScroll = () => {
      atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_END_PX;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, [shown]);

  // A new comment (or the thread first showing) scrolls to the foot when the reader was already there.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el && atEnd.current) el.scrollTop = el.scrollHeight;
  }, [thread]);

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    if (busy || !text.trim() || wait > 0) return;
    setBusy(true);
    setSendError(null);
    // One of your own being changed (`editing`), or a new one.
    const of = editing;
    const res = await answered(() => commentOnPost(postId, text, of?.id));
    setBusy(false);
    if (!res.ok) {
      // Slow mode's wait counts down where it stands, and goes when it is over.
      if (res.code === "channels.slowWait") return setWaitUntil(Date.now() + Number(res.vars?.seconds ?? 0) * 1000);
      return setSendError(res);
    }
    setText("");
    setEditing(null);
    if (of) {
      setThread((th) => (th ? { ...th, comments: th.comments.map((c) => (c.id === of.id ? res.comment : c)) } : th));
      return;
    }
    if (channel.slow > 0 && channel.role === "follower") setWaitUntil(Date.now() + channel.slow * 1000);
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
        ...(menu.comment.mine ? [{ key: "edit", label: t("thread.msg.edit"), icon: Pencil, onSelect: () => { setEditing(menu.comment); setText(menu.comment.body); window.setTimeout(() => box.current?.focus(), 60); } }] : []),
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

  return (
    <>
      <div ref={listRef} className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pt-[calc(env(safe-area-inset-top)+66px)] md:px-5">
        <div className="mx-auto flex min-h-full w-full max-w-[760px] flex-col">
          {post && (
            <div className="overflow-hidden rounded-[22px] glass-tile">
              {post.media && !post.video && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/media/${encodeURIComponent(post.media)}`} alt="" className="block max-h-[320px] w-full object-cover" />
              )}
              <div className="px-4 py-3">
                <p dir="auto" className="truncate text-[13.5px] font-semibold">{channel.name}</p>
                <p dir="auto" className="mt-0.5 text-[16px] leading-[1.36] break-words whitespace-pre-wrap">
                  <LinkedText text={post.body || post.poll?.question || ""} />
                </p>
              </div>
            </div>
          )}
          {thread === null ? (
            <Skeleton kind="rows" count={4} className="py-4" />
          ) : (
            <ol className="flex flex-1 flex-col pt-3 pb-3" aria-label={t("channels.comments.title")}>
              {thread.comments.length === 0 && <li className="grid flex-1 place-items-center py-10 text-[15px] text-muted-foreground">{t("channels.comments.emptyTitle")}</li>}
              {thread.comments.map((c, i) => {
                const fresh = firstIds !== null && !firstIds.has(c.id);
                const list = thread.comments;
                const first = list[i - 1]?.author.id !== c.author.id;
                const last = list[i + 1]?.author.id !== c.author.id;
                return (
                  <motion.li key={c.id} data-comment initial={fresh ? { opacity: 0, transform: "translateY(16px) scale(0.96)" } : false} animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transitionEnd: { transform: "none" } }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.12 }} className={cn("flex items-end gap-2", c.mine && "justify-end", first ? "pt-2" : "pt-[3px]")}>
                    {!c.mine && (last ? <Avatar name={c.author.name} hue={c.author.hue} photo={c.author.photo || undefined} size={32} /> : <span aria-hidden className="w-8 shrink-0" />)}
                    <button
                      type="button"
                      aria-label={t("channels.comments.options")}
                      aria-haspopup="menu"
                      onClick={(e) => setMenu({ comment: c, x: Math.max(12, e.clientX - 120), y: e.clientY })}
                      className={cn("max-w-[80%] rounded-[20px] px-3.5 py-2 text-start", c.mine ? "bg-foreground text-background" : "bg-foreground/[0.06]", last && (c.mine ? "rounded-ee-[7px]" : "rounded-es-[7px]"))}
                    >
                      {first && !c.mine && (
                        <span className="flex min-w-0 items-center gap-1.5 text-[13px] leading-snug font-semibold">
                          <span className="min-w-0 truncate" dir="auto" style={{ color: `color-mix(in oklab, hsl(${c.author.hue} 62% 46%) 74%, var(--foreground))` }}>{c.author.name}</span>
                          {c.role && <span className="shrink-0 text-[12px] font-normal text-muted-foreground">{c.role === "owner" ? t("channels.comments.ownerTag") : t(`channels.info.role.${c.role}`)}</span>}
                        </span>
                      )}
                      <span dir="auto" className="text-[16px] leading-[1.36] break-words whitespace-pre-wrap [overflow-wrap:anywhere]">
                        <LinkedText text={c.body} />
                      </span>
                      <time dateTime={new Date(c.at).toISOString()} suppressHydrationWarning className="float-end ms-2 mt-[7px] text-[11.5px] leading-none tabular-nums opacity-60">
                        {c.edited && `${t("thread.edited")} `}
                        {format.clock(c.at)}
                      </time>
                    </button>
                  </motion.li>
                );
              })}
            </ol>
          )}
        </div>
      </div>

      <form onSubmit={send} className="shrink-0 px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+10px)] md:px-5 md:pb-4">
        <div className="mx-auto w-full max-w-[760px]">
          {wait > 0 ? (
            <p role="status" className="pb-2 text-center text-[13px] font-medium text-muted-foreground tabular-nums" data-slow-wait>
              {t("errors.channels.slowWait", { seconds: wait })}
            </p>
          ) : (
            sendError && (
              <p role="alert" className="px-1 pb-2 text-[13px] text-(--danger)">
                {errorText(sendError)}
              </p>
            )
          )}
          <div className="flex items-end gap-2">
            {editing && <IconButton type="button" label={t("common.cancel")} icon={X} tone="glass" iconSize={20} onClick={() => { setEditing(null); setText(""); }} className="size-12" data-comment-drop />}
            <textarea
              ref={box}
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
              className="max-h-32 min-h-12 min-w-0 flex-1 resize-none field-many px-5 py-3 text-[16px] leading-snug outline-none [field-sizing:content] placeholder:text-muted-foreground"
            />
            <IconButton type="submit" label={t("channels.comments.send")} icon={Send} tone="metal" iconSize={20} mirror disabled={busy || !text.trim() || wait > 0} className="size-12" />
          </div>
        </div>
      </form>

      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu ? { x: menu.x, y: menu.y } : null} />
      <ConfirmSheet state={confirmState} onClose={() => setConfirm(null)} />
    </>
  );
}
