"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, BellOff, Check, EllipsisVertical, Flag, ImagePlus, Link as LinkIcon, LogOut, Plus, Radio, X } from "lucide-react";
import { channelView, deleteChannelPost, editChannelPost, followChannelAction, markChannelSeen, postToChannel, reactToPost, reportChannelAction, setChannelMuted } from "@/app/channel-actions";
import { answered, type Failure } from "@/lib/i18n/errors";
import { copyToClipboard } from "@/lib/clipboard";
import { CHANNEL_POST_MAX, reactionsWith, type ChannelPost, type ChannelView } from "@/lib/channel";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { ActionMenu, Button, CharCount, ConfirmSheet, Empty, IconButton, Loading, type MenuItem } from "./ui";
import { PickerSheet, useFileInput } from "./pickers";
import { EmojiPanel } from "./emoji-panel";
import { ChannelAvatar } from "./channel-parts";
import { peekChannel } from "./channel-context";
import { PostCard } from "./channel-post";
import { mediaIdFor, uploadBlob } from "./upload";

// The feed reads again this often while it is in view, so new posts arrive without a reload.
const FEED_POLL_MS = 30_000;
// Pictures the browser sends as they are (the types the server keeps, lib/server/uploads.ts).
const PICTURE_TYPES = "image/png,image/jpeg,image/gif,image/webp,image/heic";

type Confirm = "unfollow" | "report" | { remove: ChannelPost } | null;

// One channel's page: its header, its posts (or a note that only followers read them), and for its owner a composer.
export function ChannelFeed({ id }: { id: string }) {
  const router = useRouter();
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [view, setView] = useState<ChannelView | null>(null);
  const [missing, setMissing] = useState(false);
  // The posts the feed showed the first time it loaded. Any post after them is new, and eases in.
  const [firstIds, setFirstIds] = useState<ReadonlySet<string> | null>(null);
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [picker, setPicker] = useState<string | null>(null);
  // The owner's post being changed, and its words as they are being written.
  const [editing, setEditing] = useState<{ post: ChannelPost; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [postError, setPostError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);

  const load = useCallback(async () => {
    const res = await answered(() => channelView(id));
    if (!res.ok) {
      if (res.code === "channels.notFound") setMissing(true);
      return;
    }
    setMissing(false);
    setView(res.view);
    setFirstIds((prev) => prev ?? new Set((res.view.posts ?? []).map((p) => p.id)));
  }, [id]);

  // Loads the feed when it opens, reads it as seen, and reads it again on a timer while it is in view.
  useEffect(() => {
    void load();
    void markChannelSeen(id).catch(() => {});
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      void load();
      void markChannelSeen(id).catch(() => {});
    }, FEED_POLL_MS);
    return () => window.clearInterval(timer);
  }, [id, load]);

  // The picture the owner chose is previewed from a browser address, which is freed when it is replaced or the page goes.
  useEffect(() => {
    if (!picked) return;
    const url = picked.url;
    return () => URL.revokeObjectURL(url);
  }, [picked]);

  const { input, open: openFiles } = useFileInput(PICTURE_TYPES, false, (files) => {
    const file = files[0];
    if (file) setPicked({ file, url: URL.createObjectURL(file) });
  });

  const channel = view?.channel;
  const posts = view?.posts ?? null;
  const fresh = (p: ChannelPost) => firstIds !== null && !firstIds.has(p.id);
  const patchPosts = (update: (list: ChannelPost[]) => ChannelPost[]) => setView((v) => (v && v.posts ? { ...v, posts: update(v.posts) } : v));

  const follow = async (on: boolean) => {
    if (!channel) return;
    const res = await answered(() => followChannelAction(id, on));
    if (!res.ok) return toast(errorText(res));
    toast(on ? t("channels.feed.followed", { name: channel.name }) : t("channels.feed.unfollowed", { name: channel.name }));
    await load();
    // Following shows the posts, so they are read now (and count as seen for the owner).
    if (on) void markChannelSeen(id).catch(() => {});
  };

  const toggleMute = async () => {
    if (!channel) return;
    const next = !channel.muted;
    setView((v) => (v ? { ...v, channel: { ...v.channel, muted: next } } : v));
    const res = await answered(() => setChannelMuted(id, next));
    if (!res.ok) {
      toast(errorText(res));
      void load();
      return;
    }
    toast(next ? t("channels.feed.muted", { name: channel.name }) : t("channels.feed.unmuted", { name: channel.name }));
  };

  const report = async () => {
    const res = await answered(() => reportChannelAction(id));
    toast(res.ok ? t("channels.feed.reported") : errorText(res));
  };

  const copyLink = async () => {
    const ok = await copyToClipboard(`${window.location.origin}/channels/${id}`);
    toast(ok ? t("channels.feed.linkCopied") : t("channels.feed.linkFailed"));
  };

  // A reaction shows at once; the server's count replaces it when it answers, or the feed is read again if it refuses.
  const react = (post: ChannelPost, emoji: string) => {
    const on = !post.reactions.some((r) => r.emoji === emoji && r.mine);
    patchPosts((list) => list.map((p) => (p.id === post.id ? { ...p, reactions: reactionsWith(p.reactions, emoji, on) } : p)));
    void answered(() => reactToPost(post.id, emoji, on)).then((res) => {
      if (res.ok) patchPosts((list) => list.map((p) => (p.id === post.id ? { ...p, reactions: res.reactions } : p)));
      else {
        toast(errorText(res));
        void load();
      }
    });
  };

  const pickReaction = (emoji: string) => {
    const target = posts?.find((p) => p.id === picker);
    setPicker(null);
    if (target) react(target, emoji);
  };

  // The owner changes a post's words: the feed shows the server's copy once it has it.
  const saveEdit = async () => {
    if (!editing || saving) return;
    setSaving(true);
    const res = await answered(() => editChannelPost(editing.post.id, editing.text));
    setSaving(false);
    if (!res.ok) return toast(errorText(res));
    patchPosts((list) => list.map((p) => (p.id === res.post.id ? res.post : p)));
    setEditing(null);
    toast(t("channels.post.edited"));
  };
  // The owner deletes a post: it goes from the feed at once, and comes back if the server refuses.
  const removePost = async (target: ChannelPost) => {
    patchPosts((list) => list.filter((p) => p.id !== target.id));
    const res = await answered(() => deleteChannelPost(target.id));
    if (!res.ok) {
      toast(errorText(res));
      void load();
      return;
    }
    toast(t("channels.post.deleted"));
  };

  // The owner's post: the picture first (it has to be in before the post names it), then the words.
  const post = async () => {
    if (busy || (!text.trim() && !picked)) return;
    setBusy(true);
    setPostError(null);
    let media: string | null = null;
    if (picked) {
      const pictureId = mediaIdFor(picked.file);
      const up = await answered(() => uploadBlob(pictureId, picked.file));
      if (!up.ok) {
        setBusy(false);
        setPostError(up);
        return;
      }
      media = pictureId;
    }
    const res = await answered(() => postToChannel(id, text, media));
    setBusy(false);
    if (!res.ok) return setPostError(res);
    setText("");
    setPicked(null);
    setView((v) => (v && v.posts ? { ...v, posts: [res.post, ...v.posts.filter((p) => p.id !== res.post.id)] } : v));
  };

  if (missing) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <Empty icon={Radio} title={t("channels.feed.missingTitle")} text={t("channels.feed.missingText")} />
      </div>
    );
  }
  // While the feed loads, its header is already there: the back button, and the name and picture the list knew.
  if (!channel) {
    const peek = peekChannel(id);
    return (
      <section className="flex min-h-0 flex-1 flex-col">
        <header className="flex items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-3 md:gap-2 md:px-6 md:pt-5">
          <IconButton label={t("common.back")} icon={ArrowLeft} mirror tone="ghost" className="md:hidden" onClick={() => router.push("/channels")} />
          {peek ? <ChannelAvatar name={peek.name} hue={peek.hue} size={44} /> : <span aria-hidden className="size-11 shrink-0 rounded-[30%] bg-foreground/[0.07]" />}
          <div className="min-w-0 flex-1">
            {peek ? (
              <>
                <h1 className="truncate text-[18px] leading-tight font-bold tracking-[-0.01em]" dir="auto">
                  {peek.name}
                </h1>
                <p className="truncate text-[13px] text-muted-foreground">{t("channels.followers", { count: peek.followers })}</p>
              </>
            ) : (
              <>
                <span aria-hidden className="block h-4 w-36 rounded-full bg-foreground/[0.07]" />
                <span aria-hidden className="mt-2 block h-3 w-20 rounded-full bg-foreground/[0.05]" />
              </>
            )}
          </div>
        </header>
        <Loading className="flex-1 py-16" />
      </section>
    );
  }

  const menuItems: MenuItem[] = [
    { key: "copy", label: t("channels.feed.copyLink"), icon: LinkIcon, onSelect: () => void copyLink() },
    ...(channel.owner ? [] : [{ key: "report", label: t("channels.feed.report"), icon: Flag, danger: true, onSelect: () => setConfirm("report") }]),
    ...(channel.following && !channel.owner ? [{ key: "unfollow", label: t("channels.feed.unfollow"), icon: LogOut, danger: true, onSelect: () => setConfirm("unfollow") }] : []),
  ];

  const confirmState =
    confirm === "unfollow"
      ? { title: t("channels.feed.unfollowTitle", { name: channel.name }), body: t("channels.feed.unfollowText"), label: t("channels.feed.unfollow"), danger: true, run: () => void follow(false) }
      : confirm === "report"
        ? { title: t("channels.feed.reportTitle", { name: channel.name }), body: t("channels.feed.reportText"), label: t("channels.feed.reportSend"), danger: true, run: () => void report() }
        : confirm && typeof confirm === "object"
          ? { title: t("channels.post.deleteTitle"), body: t("channels.post.deleteText"), label: t("common.delete"), danger: true, run: () => void removePost(confirm.remove) }
          : null;

  return (
    <section className="flex min-h-0 flex-1 flex-col">
      <header className="flex items-center gap-1 ps-1.5 pe-3 pt-[calc(env(safe-area-inset-top)+10px)] pb-3 md:gap-2 md:px-6 md:pt-5">
        <IconButton label={t("common.back")} icon={ArrowLeft} mirror tone="ghost" className="md:hidden" onClick={() => router.push("/channels")} />
        <ChannelAvatar name={channel.name} hue={channel.hue} size={44} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[18px] leading-tight font-bold tracking-[-0.01em]" dir="auto">
            {channel.name}
          </h1>
          <p className="truncate text-[13px] text-muted-foreground">
            {channel.owner && <span className="font-medium text-foreground/80">{t("channels.feed.ownerTag")} · </span>}
            {t("channels.followers", { count: channel.followers })}
          </p>
        </div>
        {!channel.owner &&
          (channel.following ? (
            <button
              type="button"
              onClick={() => setConfirm("unfollow")}
              className="group inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-[14px] font-medium glass transition-colors hover:bg-(--danger)/10 hover:text-(--danger)"
            >
              <Check size={15} strokeWidth={2.2} aria-hidden className="group-hover:hidden" />
              <span className="group-hover:hidden">{t("channels.following")}</span>
              <span className="hidden group-hover:inline">{t("channels.feed.unfollow")}</span>
            </button>
          ) : (
            <Button size="sm" variant="metal" onClick={() => void follow(true)}>
              <Plus size={15} strokeWidth={2} aria-hidden />
              {t("channels.follow")}
            </Button>
          ))}
        {!channel.owner && channel.following && (
          <IconButton label={channel.muted ? t("channels.feed.unmute") : t("channels.feed.mute")} icon={channel.muted ? BellOff : Bell} tone="ghost" onClick={() => void toggleMute()} />
        )}
        <IconButton label={t("channels.feed.more")} icon={EllipsisVertical} tone="ghost" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(true)} />
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto flex w-full max-w-[640px] flex-col gap-3 px-4 pt-1 pb-6 md:px-6">
          {channel.description && (
            <p dir="auto" className="px-1 pb-2 text-[15px] leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">
              {channel.description}
            </p>
          )}
          {posts === null ? (
            <div className="glass mt-4 flex flex-col items-center gap-4 rounded-[24px] px-6 py-8 text-center">
              <p className="text-[15px] text-muted-foreground">{t("channels.feed.followHint")}</p>
              <Button onClick={() => void follow(true)}>
                <Plus size={15} strokeWidth={2} aria-hidden />
                {t("channels.follow")}
              </Button>
            </div>
          ) : posts.length === 0 ? (
            <p className="px-2 py-10 text-center text-[15px] text-muted-foreground">{channel.owner ? t("channels.feed.emptyOwner") : t("channels.feed.emptyFollower")}</p>
          ) : (
            posts.map((p) => (
              <PostCard
                key={p.id}
                post={p}
                name={channel.name}
                hue={channel.hue}
                fresh={fresh(p)}
                owner={channel.owner}
                onReact={(emoji) => react(p, emoji)}
                onAdd={() => setPicker(p.id)}
                onEdit={() => setEditing({ post: p, text: p.body })}
                onDelete={() => setConfirm({ remove: p })}
                onCopied={() => toast(t("channels.post.copied"))}
              />
            ))
          )}
        </div>
      </div>

      {channel.owner && (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            void post();
          }}
          className="glass-strong border-t border-foreground/[0.07] px-3 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] md:px-6"
        >
          <div className="mx-auto flex w-full max-w-[640px] flex-col gap-2">
            {picked && (
              <div className="relative w-fit">
                <img src={picked.url} alt="" className="max-h-28 rounded-[14px] object-cover" />
                <IconButton label={t("channels.composer.remove")} icon={X} size="sm" tone="glass" className="absolute -top-2 -end-2" onClick={() => setPicked(null)} />
              </div>
            )}
            {postError && (
              <p role="alert" className="px-1 text-[13.5px] text-(--danger)">
                {errorText(postError)}
              </p>
            )}
            <div className="flex items-end gap-2">
              {input}
              <IconButton label={t("channels.composer.attach")} icon={ImagePlus} tone="ghost" className="mb-0.5" onClick={openFiles} />
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                    e.preventDefault();
                    void post();
                  }
                }}
                rows={2}
                maxLength={CHANNEL_POST_MAX}
                placeholder={t("channels.composer.placeholder")}
                aria-label={t("channels.composer.placeholder")}
                dir="auto"
                className="field max-h-40 min-h-11 min-w-0 flex-1 resize-none rounded-2xl px-4 py-2.5 text-[15px] outline-none placeholder:text-muted-foreground"
              />
              <Button type="submit" disabled={busy || (!text.trim() && !picked)}>
                {busy ? t("channels.composer.posting") : t("channels.composer.post")}
              </Button>
            </div>
            <div className="flex justify-end">
              <CharCount value={text} max={CHANNEL_POST_MAX} />
            </div>
          </div>
        </form>
      )}

      <ActionMenu open={menu} onClose={() => setMenu(false)} items={menuItems} title={channel.name} />
      <PickerSheet open={picker !== null} onClose={() => setPicker(null)} title={t("channels.post.chooseReaction")}>
        <EmojiPanel onPick={pickReaction} />
      </PickerSheet>
      <ConfirmSheet state={confirmState} onClose={() => setConfirm(null)} />
      <PickerSheet open={!!editing} onClose={() => setEditing(null)} title={t("channels.post.editTitle")}>
        <div className="flex flex-col gap-3">
          <textarea
            value={editing?.text ?? ""}
            onChange={(e) => setEditing((d) => (d ? { ...d, text: e.target.value.slice(0, CHANNEL_POST_MAX) } : d))}
            aria-label={t("channels.post.editTitle")}
            dir="auto"
            rows={5}
            className="glass min-h-[120px] w-full resize-none rounded-[18px] px-4 py-3 text-[15px] leading-relaxed outline-none"
          />
          <p className="px-1 text-[12.5px] text-muted-foreground">{t("channels.post.editNote")}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={() => setEditing(null)}>{t("common.cancel")}</Button>
            <Button disabled={saving || !editing || (!editing.text.trim() && !editing.post.media) || editing.text === editing.post.body} onClick={() => void saveEdit()}>
              {t("common.save")}
            </Button>
          </div>
        </div>
      </PickerSheet>
    </section>
  );
}
