"use client";

import { Fragment, useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { BarChart3, Bell, BellOff, CalendarClock, Ellipsis, Eraser, Flag, ImagePlus, LogOut, Plus, Radio, Search, X } from "lucide-react";
import {
  cancelScheduledChannelPost,
  clearChannelPosts,
  deleteChannelAction,
  channelView,
  deleteChannelPost,
  editChannelPost,
  editScheduledChannelPost,
  followChannelAction,
  markChannelSeen,
  postToChannel,
  reactToPost,
  reportChannelAction,
  scheduleChannelPost,
  sendScheduledChannelPostNow,
  setChannelMuted,
  voteInPoll,
} from "@/app/channel-actions";
import { answered, failure, type Failure } from "@/lib/i18n/errors";
import { copyToClipboard } from "@/lib/clipboard";
import { CHANNEL_POST_MAX, canPost, reactionsWith, type ChannelPollDraft, type ChannelPost, type ChannelView, type ScheduledChannelPost } from "@/lib/channel";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { BackChevron, ActionMenu, Button, CharCount, ConfirmSheet, Empty, IconButton, Spinner, fade, type MenuItem, Sheet } from "./ui";
import { Send } from "./glyphs";
import { compressVideo } from "@/lib/media/video-compress";
import { SearchFoot } from "./search-foot";

import { PickerSheet, useFileInput } from "./pickers";
import { EmojiPanel } from "./emoji-panel";
import { FormatBar } from "./format-bar";
import { AssistantBadge } from "./assistant-badge";
import { ChannelAvatar } from "./channel-parts";
import { peekChannel } from "./channel-context";
import { PostCard } from "./channel-post";
import { ChannelPollSheet } from "./channel-poll";
import { CommentsPage } from "./channel-comments";
import { findWallpaper } from "@/lib/look";
import { heroFrom, within, type HeroFrom } from "./morph-page";
import { EditScheduledSheet, ScheduledStrip, SchedulePostSheet } from "./channel-schedule";
import { CalendarSheet, ChannelPage, channelUrl } from "./channel-info";
import { InsightsSheet } from "./channel-insights";
import { mediaIdFor, uploadBlob } from "./upload";
import { goBack } from "./app-nav";

// The feed reads again this often while it is in view, so new posts arrive without a reload.
const FEED_POLL_MS = 30_000;
// Pictures the browser sends as they are (the types the server keeps, lib/server/uploads.ts).
const PICTURE_TYPES = "image/png,image/jpeg,image/gif,image/webp,image/heic,video/mp4,video/webm,video/quicktime";

// The most a channel's video can be, as it goes up in one piece (lib/server/uploads.ts).
const CHANNEL_VIDEO_BYTES = 12 * 1024 * 1024;

type Confirm = "unfollow" | "report" | "clear" | "delete" | { remove: ChannelPost } | null;
// The header's row, over the posts.
const HEADER = "absolute inset-x-0 top-0 z-20 flex items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:px-5 md:pt-4";
const BAR = { type: "tween", duration: 0.36, ease: [0.32, 0.72, 0, 1] } as const;

type Refusal = Pick<Failure, "error" | "code" | "vars">;

// One channel's page: its header, the posts waiting to go out (for the owner and admins), its posts (or a note that only
// followers read them), and for the owner and admins a composer that posts now or at a time, with a picture or a poll.
// Its info, insights and each post's comments open as sheets over it.
export function ChannelFeed({ id }: { id: string }) {
  const router = useRouter();
  const { toast } = useApp();
  const { t, format, errorText, dir } = useI18n();
  const [view, setView] = useState<ChannelView | null>(null);
  const [missing, setMissing] = useState(false);
  // The posts the feed showed the first time it loaded. Any post after them is new, and eases in.
  const [firstIds, setFirstIds] = useState<ReadonlySet<string> | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [picker, setPicker] = useState<string | null>(null);
  // The owner's post being changed, and its words as they are being written.
  const [editing, setEditing] = useState<{ post: ChannelPost; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const editBox = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<{ file: File; url: string } | null>(null);
  const [poll, setPoll] = useState<ChannelPollDraft | null>(null);
  const [pollSheet, setPollSheet] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("compose") === "poll");
  const [attach, setAttach] = useState<{ x: number; y: number } | null>(null);
  const [scheduling, setScheduling] = useState(false);
  const [editingBooked, setEditingBooked] = useState<ScheduledChannelPost | null>(null);
  const [bookedBusy, setBookedBusy] = useState<string | null>(null);
  const [info, setInfo] = useState<HeroFrom | null>(null);
  const [listing, setListing] = useState(false);
  const [dates, setDates] = useState(false);
  // Opened from Settings → Your channels: straight to its statistics, or to a new poll.
  const [insights, setInsights] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("insights") === "1");
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.has("insights") || q.has("compose")) window.history.replaceState(window.history.state, "", window.location.pathname);
  }, []);
  const [commentsFor, setCommentsFor] = useState<{ id: string; from: DOMRect } | null>(null);
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [postError, setPostError] = useState<Refusal | null>(null);

  // Each read is numbered, and a change (follow, mute) moves the number on: an answer that left the server before the latest
  // read or change is dropped, so a slow poll can't put back a follow or a mute the person just changed.
  const reads = useRef(0);
  const load = useCallback(async () => {
    const ticket = ++reads.current;
    const res = await answered(() => channelView(id));
    if (ticket !== reads.current) return;
    if (!res.ok) {
      if (res.code === "channels.notFound") setMissing(true);
      return;
    }
    setMissing(false);
    setView(res.view);
    setFirstIds((prev) => prev ?? new Set((res.view.posts ?? []).map((p) => p.id)));
  }, [id]);

  // Loads the feed once the page is up, reads it as seen, and reads it again on a timer while it is in view.
  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    void markChannelSeen(id).catch(() => {});
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      void load();
      void markChannelSeen(id).catch(() => {});
    }, FEED_POLL_MS);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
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

  // A comment added or deleted in the open thread moves the count on its post at once.
  const setCommentCount = useCallback((postId: string, total: number) => {
    setView((v) => (v && v.posts ? { ...v, posts: v.posts.map((p) => (p.id === postId && p.comments !== total ? { ...p, comments: total } : p)) } : v));
  }, []);

  const channel = view?.channel;
  const posts = view?.posts ?? null;
  // The feed opens at its foot (the newest post) and stays there as posts arrive, unless you've scrolled up to read.
  const feedRef = useRef<HTMLDivElement>(null);
  const atFoot = useRef(true);
  const settled = useRef(false);
  const newest = posts?.[0]?.id ?? null;
  const onFeedScroll = () => {
    const el = feedRef.current;
    if (el) atFoot.current = el.scrollHeight - el.scrollTop - el.clientHeight < 96;
  };
  useLayoutEffect(() => {
    const el = feedRef.current;
    if (!el || !newest || !atFoot.current) return;
    el.scrollTo({ top: el.scrollHeight, behavior: settled.current ? "smooth" : "auto" });
    settled.current = true;
  }, [newest]);
  // Search in the channel, as in a chat (search-foot.tsx): the feed stays whole and moves from match to match.
  const [search, setSearch] = useState<string | null>(null);
  const [matchAt, setMatchAt] = useState(0);
  const looking = search?.trim().toLowerCase() ?? "";
  // Newest first, as the posts come.
  const matches = looking && posts ? posts.filter((p) => p.body.toLowerCase().includes(looking) || !!p.poll?.question.toLowerCase().includes(looking)) : [];
  const matchNow = Math.min(matchAt, Math.max(0, matches.length - 1));
  const showMatch = (n: number) => {
    const p = matches[n];
    const el = p && feedRef.current?.querySelector<HTMLElement>(`[data-channel-post="${CSS.escape(p.id)}"]`);
    if (!el) return;
    atFoot.current = false;
    el.scrollIntoView({ block: "center", behavior: "smooth" });
    el.animate([{ scale: 1 }, { scale: 1.015 }, { scale: 1 }], { duration: 420, delay: 260, easing: "ease-in-out" });
  };
  const showNewest = useEffectEvent(() => showMatch(0));
  useEffect(() => {
    if (!looking) return;
    const wait = window.setTimeout(() => {
      setMatchAt(0);
      showNewest();
    }, 260);
    return () => window.clearTimeout(wait);
  }, [looking]);
  const showPost = (p: ChannelPost) =>
    window.setTimeout(() => {
      const el = feedRef.current?.querySelector<HTMLElement>(`[data-channel-post="${CSS.escape(p.id)}"]`);
      if (!el) return;
      atFoot.current = false;
      el.scrollIntoView({ block: "center", behavior: "smooth" });
      el.animate([{ scale: 1 }, { scale: 1.02 }, { scale: 1 }], { duration: 460, delay: 320, easing: "ease-in-out" });
    }, 320);
  const sectionRef = useRef<HTMLElement>(null);
  // The same background as the chats'.
  const settings = useApp().state.settings;
  const wall = findWallpaper(settings.wallpaperDefault)?.css;
  const feedRoot = useCallback(() => feedRef.current, []);
  const staff = canPost(channel?.role ?? null);
  const fresh = (p: ChannelPost) => firstIds !== null && !firstIds.has(p.id);
  const patchPosts = (update: (list: ChannelPost[]) => ChannelPost[]) => setView((v) => (v && v.posts ? { ...v, posts: update(v.posts) } : v));
  const patchBooked = (update: (list: ScheduledChannelPost[]) => ScheduledChannelPost[]) =>
    setView((v) => (v ? { ...v, scheduled: update(v.scheduled ?? []).sort((a, b) => a.sendAt - b.sendAt) } : v));
  const ready = !!text.trim() || !!picked || !!poll;

  const follow = async (on: boolean) => {
    if (!channel) return;
    // Shown at once; a read already on its way is dropped (reads).
    reads.current++;
    const was = channel.following;
    setView((v) => (v ? { ...v, channel: { ...v.channel, following: on } } : v));
    const res = await answered(() => followChannelAction(id, on));
    if (!res.ok) {
      setView((v) => (v ? { ...v, channel: { ...v.channel, following: was } } : v));
      return toast(errorText(res));
    }
    if (!on) toast(t("channels.feed.unfollowed", { name: channel.name }));
    await load();
    // Following shows the posts, so they are read now (and count as seen for the owner).
    if (on) void markChannelSeen(id).catch(() => {});
  };

  const toggleMute = async () => {
    if (!channel) return;
    const next = !channel.muted;
    reads.current++;
    setView((v) => (v ? { ...v, channel: { ...v.channel, muted: next } } : v));
    const res = await answered(() => setChannelMuted(id, next));
    if (!res.ok) {
      toast(errorText(res));
      void load();
      return;
    }
    toast(next ? t("channels.feed.muted", { name: channel.name }) : t("channels.feed.unmuted", { name: channel.name }));
  };

  const clearAll = async () => {
    patchPosts(() => []);
    const res = await answered(() => clearChannelPosts(id));
    toast(res.ok ? t("settings.chats.channelCleared") : errorText(res));
    void load();
  };
  const deleteIt = async () => {
    const res = await answered(() => deleteChannelAction(id));
    if (!res.ok) return toast(errorText(res));
    toast(t("settings.chats.channelDeleted"));
    setInfo(null);
    goBack(router, "/channels");
  };
  const report = async () => {
    const res = await answered(() => reportChannelAction(id));
    toast(res.ok ? t("channels.feed.reported") : errorText(res));
  };

  // Its address: the short public one when it has one.
  const share = async () => {
    const url = channelUrl(channel ?? { id });
    if (navigator.share && matchMedia("(pointer: coarse)").matches) return void navigator.share({ title: channel?.name, url }).catch(() => {});
    const ok = await copyToClipboard(url);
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

  // A vote ticks at once; the results come with the server's answer (a follower sees them once they have voted).
  const vote = (post: ChannelPost, choices: number[]) => {
    patchPosts((list) => list.map((p) => (p.id === post.id && p.poll ? { ...p, poll: { ...p.poll, mine: choices } } : p)));
    void answered(() => voteInPoll(post.id, choices)).then((res) => {
      if (res.ok) patchPosts((list) => list.map((p) => (p.id === post.id ? { ...p, poll: res.poll } : p)));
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

  // A post's words are changed: the feed shows the server's copy once it has it.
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
  // A post is deleted: it goes from the feed at once, and comes back if the server refuses.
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

  // The picture goes up first (it has to be in before a post names it). Null when there is none.
  const uploadPicture = async (): Promise<{ ok: true; media: string | null } | Failure> => {
    if (!picked) return { ok: true, media: null };
    let file: Blob = picked.file;
    // A video is made smaller here first, to go up whole.
    if (picked.file.type.startsWith("video/")) {
      const small = await compressVideo(picked.file, "standard", { signal: new AbortController().signal, onProgress: () => {} });
      if (small) file = small.blob;
      if (file.size > CHANNEL_VIDEO_BYTES || !/^video\/(mp4|webm)/.test(file.type)) return failure("channels.videoTooLong");
    }
    const pictureId = mediaIdFor(file);
    const up = await answered(() => uploadBlob(pictureId, file));
    return up.ok ? { ok: true, media: pictureId } : up;
  };

  const clearComposer = () => {
    setText("");
    setPicked(null);
    setPoll(null);
  };

  // A post now: the picture first, then the words and the poll.
  const post = async () => {
    if (busy || !ready) return;
    setBusy(true);
    setPostError(null);
    const up = await uploadPicture();
    if (!up.ok) {
      setBusy(false);
      setPostError(up);
      return;
    }
    const res = await answered(() => postToChannel(id, text, up.media, poll));
    setBusy(false);
    if (!res.ok) return setPostError(res);
    clearComposer();
    // Your own post lands at the foot, where you wrote it, and the feed follows it there.
    atFoot.current = true;
    setView((v) => (v && v.posts ? { ...v, posts: [res.post, ...v.posts.filter((p) => p.id !== res.post.id)] } : v));
  };

  // A post for later: the picture goes up now, and the post waits on the server until its time.
  const schedule = async (sendAt: number): Promise<boolean> => {
    if (!ready) return false;
    setPostError(null);
    const up = await uploadPicture();
    if (!up.ok) {
      toast(errorText(up));
      return false;
    }
    const res = await answered(() => scheduleChannelPost(id, { body: text, media: up.media, poll }, sendAt));
    if (!res.ok) {
      toast(errorText(res));
      return false;
    }
    clearComposer();
    patchBooked((list) => [...list.filter((s) => s.id !== res.scheduled.id), res.scheduled]);
    toast(t("channels.scheduled.booked", { when: `${format.date(sendAt)}, ${format.clock(sendAt)}` }));
    return true;
  };

  const saveBooked = async (item: ScheduledChannelPost, body: string, sendAt: number): Promise<boolean> => {
    const res = await answered(() => editScheduledChannelPost(item.id, body, sendAt));
    if (!res.ok) {
      toast(errorText(res));
      return false;
    }
    patchBooked((list) => list.map((s) => (s.id === item.id ? res.scheduled : s)));
    toast(t("channels.scheduled.saved"));
    return true;
  };

  const sendBookedNow = async (item: ScheduledChannelPost) => {
    setBookedBusy(item.id);
    const res = await answered(() => sendScheduledChannelPostNow(item.id));
    setBookedBusy(null);
    if (!res.ok) toast(errorText(res));
    else toast(t("channels.scheduled.posted"));
    await load();
  };

  // A booked post is cancelled: it goes from the strip at once, and comes back if the server refuses.
  const cancelBooked = async (item: ScheduledChannelPost) => {
    patchBooked((list) => list.filter((s) => s.id !== item.id));
    const res = await answered(() => cancelScheduledChannelPost(item.id));
    if (!res.ok) {
      toast(errorText(res));
      void load();
      return;
    }
    toast(t("channels.scheduled.cancelled"));
  };

  if (missing) {
    return (
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <Empty icon={Radio} art="channels" title={t("channels.feed.missingTitle")} />
      </div>
    );
  }
  // While the feed loads, its header is already there: the back button, and the name and picture the list knew.
  if (!channel) {
    const peek = peekChannel(id);
    return (
      <section className="relative flex min-h-0 flex-1 flex-col">
        <header className={HEADER}>
          <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" iconSize={22} className="crisp-face size-11 md:hidden" onClick={() => goBack(router, "/channels")} />
          {peek && (
            <div className="crisp-face flex h-[50px] min-w-0 items-center gap-2.5 rounded-full ps-1.5 pe-4">
              <ChannelAvatar name={peek.name} hue={peek.hue} photo={peek.photo} size={38} official={peek.official} />
              <div className="min-w-0">
                <h1 className="flex items-center gap-1.5 text-[16px] leading-tight font-bold tracking-[-0.01em]" dir="auto">
                  <span className="truncate">{peek.name}</span>
                  {peek.official && <AssistantBadge />}
                </h1>
                <p className="truncate text-[12.5px] text-muted-foreground">{t("channels.followers", { count: peek.followers })}</p>
              </div>
            </div>
          )}
        </header>
      </section>
    );
  }

  const scheduled = view?.scheduled ?? [];

  const openSearch = () => {
    setMatchAt(0);
    setSearch("");
  };
  const closeSearch = () => {
    setSearch(null);
    setListing(false);
  };
  // What a follower can do: mute, then find, report and leave. The people who run it find the rest on its page.
  const menuItems: MenuItem[] = [
    ...(channel.following ? [{ key: "mute", label: channel.muted ? t("chats.swipe.unmute") : t("chats.swipe.mute"), icon: channel.muted ? Bell : BellOff, onSelect: () => void toggleMute() }] : []),
    ...(posts?.length ? [{ key: "search", label: t("common.search"), icon: Search, divider: channel.following, onSelect: openSearch }] : []),
    ...(staff ? [{ key: "insights", label: t("channels.insights.title"), icon: BarChart3, onSelect: () => setInsights(true) }] : []),
    ...(channel.owner
      ? [{ key: "clear", label: t("settings.chats.channelClear"), icon: Eraser, onSelect: () => setConfirm("clear") }]
      : [{ key: "report", label: t("channels.feed.reportSend"), icon: Flag, onSelect: () => setConfirm("report") }]),
    ...(channel.following && !channel.owner ? [{ key: "leave", label: t("channels.leave"), icon: LogOut, danger: true, onSelect: () => setConfirm("unfollow") }] : []),
  ];
  const attachItems: MenuItem[] = [
    { key: "picture", label: t("channels.composer.attach"), icon: ImagePlus, onSelect: openFiles },
    { key: "poll", label: poll ? t("channels.composer.editPoll") : t("channels.composer.addPoll"), icon: BarChart3, onSelect: () => setPollSheet(true) },
  ];

  const confirmState =
    confirm === "unfollow"
      ? { title: t("channels.leaveTitle", { name: channel.name }), body: t("channels.leaveText"), label: t("channels.leave"), danger: true, run: () => void follow(false) }
      : confirm === "report"
        ? { title: t("channels.feed.reportTitle", { name: channel.name }), body: t("channels.feed.reportText"), label: t("channels.feed.reportSend"), danger: true, run: () => void report() }
        : confirm === "clear"
          ? { title: t("settings.chats.channelClearTitle"), body: t("settings.chats.channelClearText"), label: t("settings.chats.channelClear"), danger: true, run: () => void clearAll() }
          : confirm === "delete"
            ? { title: t("settings.chats.channelDeleteTitle", { name: channel.name }), body: t("settings.chats.channelDeleteText"), label: t("settings.chats.channelDelete"), danger: true, run: () => void deleteIt() }
        : confirm && typeof confirm === "object"
          ? { title: t("channels.post.deleteTitle"), body: t("channels.post.deleteText"), label: t("common.delete"), danger: true, run: () => void removePost(confirm.remove) }
          : null;

  // Oldest first, in runs: posts within five minutes of each other on one day read as one.
  const shown = listing && looking ? matches : (posts ?? []);
  const ordered = [...shown].reverse();
  const dayOf = (at: number) => new Date(at).toDateString();
  return (
    <section ref={sectionRef} className="relative flex min-h-0 flex-1 flex-col">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: wall }} />
      {/* The keys float over the posts, as a chat's do; what goes up under them softens (globals.css, .edge-blur). Searching,
          the ⋯ key opens out into the field: it grows from the key's end across the bar as the rest steps aside. */}
      <header className={HEADER}>
        <span aria-hidden data-on className="edge-blur visible! opacity-100!"><i /><i /><i /></span>
        <AnimatePresence initial={false} mode="popLayout">
          {search !== null ? (
            <motion.div key="search" data-channel-search initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} className="flex w-full items-center gap-2">
              <motion.button type="button" aria-label={t("thread.search.close")} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={BAR} onClick={closeSearch} className="crisp-face grid size-11 shrink-0 place-items-center rounded-full active:scale-[0.92]">
                <BackChevron size={22} className="rtl:-scale-x-100" />
              </motion.button>
              <motion.label
                data-search-field
                initial={{ clipPath: `inset(0px ${dir === "rtl" ? "calc(100% - 44px)" : "0px"} 0px ${dir === "rtl" ? "0px" : "calc(100% - 44px)"} round 22px)` }}
                animate={{ clipPath: "inset(0px 0px 0px 0px round 22px)" }}
                transition={BAR}
                className="crisp-face flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full ps-3.5 pe-1"
              >
                <Search size={17} strokeWidth={2} className="shrink-0 text-muted-foreground" aria-hidden />
                <input
                  autoFocus
                  data-focus-free
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") closeSearch();
                    if (e.key === "Enter") showMatch(matchNow);
                  }}
                  placeholder={t("settings.search.placeholder")}
                  aria-label={t("settings.search.placeholder")}
                  className="min-w-0 flex-1 bg-transparent py-1 text-[16px] outline-none placeholder:text-muted-foreground"
                />
                {search && (
                  <button type="button" aria-label={t("chats.search.clear")} onClick={() => setSearch("")} className="grid size-9 shrink-0 place-items-center text-muted-foreground hover:text-foreground active:scale-90">
                    <X size={20} strokeWidth={2} aria-hidden />
                  </button>
                )}
              </motion.label>
            </motion.div>
          ) : (
            <motion.div key="bar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.2 }} className="flex w-full items-center gap-2">
              <IconButton label={t("common.back")} icon={BackChevron} mirror tone="ghost" iconSize={22} className="crisp-face size-11 md:hidden" onClick={() => goBack(router, "/channels")} />
              {/* The mark and the name on one glass pill, as a chat's header has them: they open its page, going up into it. */}
              <div className="flex min-w-0 flex-1">
                <button
                  type="button"
                  aria-haspopup="dialog"
                  aria-label={t("channels.info.title")}
                  data-channel-head
                  onClick={(e) => setInfo(heroFrom(e.currentTarget, sectionRef.current))}
                  className="crisp-face flex h-[50px] min-w-0 items-center gap-2.5 rounded-full ps-1.5 pe-4 text-start transition-transform active:scale-[0.97]"
                >
                  <ChannelAvatar name={channel.name} hue={channel.hue} photo={channel.photo} size={38} official={channel.official} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[16px] leading-tight font-bold tracking-[-0.01em]" dir="auto" role="heading" aria-level={1}>
                      <span data-head-name className="min-w-0 truncate">{channel.name}</span>
                      {channel.official && <AssistantBadge />}
                      {channel.muted && <BellOff size={13} strokeWidth={2} aria-label={t("channels.muted")} className="shrink-0 text-muted-foreground" />}
                    </span>
                    <span className="block truncate text-[12.5px] text-muted-foreground">{t("channels.followers", { count: channel.followers })}</span>
                  </span>
                </button>
              </div>
              <IconButton
                label={t("channels.feed.more")}
                icon={Ellipsis}
                tone="ghost"
                className="crisp-face size-11"
                aria-haspopup="menu"
                aria-expanded={!!menu}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <div ref={feedRef} onScroll={onFeedScroll} className="no-scrollbar relative min-h-0 flex-1 overflow-y-auto overscroll-contain [scroll-padding-top:calc(env(safe-area-inset-top)+76px)]">
        {/* Oldest at the top and newest at the foot, by the box you post from, as a chat reads; a short feed sits at the foot. */}
        <div className="mx-auto flex min-h-full w-full max-w-[760px] flex-col justify-end px-3 pt-[calc(env(safe-area-inset-top)+72px)] pb-3 md:px-5">
          {staff && <ScheduledStrip items={scheduled} role={channel.role} busy={bookedBusy} onEdit={setEditingBooked} onSendNow={(item) => void sendBookedNow(item)} onCancel={(item) => void cancelBooked(item)} />}
          {posts !== null && posts.length === 0 && !scheduled.length && (
            <Empty compact icon={Radio} art="channels" title={t("channels.noPosts")} />
          )}
          {posts === null && channel.description && (
            <p dir="auto" className="mx-auto mb-auto max-w-[44ch] rounded-[22px] bg-(--bubble-in) px-4 py-3 text-center text-[15px] leading-snug break-words whitespace-pre-wrap [box-shadow:var(--bubble-in-shadow)]">
              {channel.description}
            </p>
          )}
          {ordered.map((p, i) => {
            const before = ordered[i - 1];
            const after = ordered[i + 1];
            const newDay = !before || dayOf(before.at) !== dayOf(p.at);
            const near = (x?: ChannelPost) => !!x && dayOf(x.at) === dayOf(p.at) && Math.abs(x.at - p.at) < 5 * 60_000;
            return (
              <Fragment key={p.id}>
                {newDay && (
                  <p suppressHydrationWarning className="mx-auto my-2.5 w-fit rounded-full bg-[color-mix(in_oklab,var(--bubble-in)_86%,transparent)] px-3 py-1 text-[12.5px] font-medium shadow-[0_1px_3px_rgb(0_0_0/0.08)]">
                    {format.dayLabel(p.at)}
                  </p>
                )}
                <PostCard
                  post={p}
                  name={channel.name}
                  hue={channel.hue}
                  first={!near(before)}
                  last={!near(after)}
                  fresh={fresh(p)}
                  role={channel.role}
                  commentsOn={channel.comments}
                  onReact={(emoji) => react(p, emoji)}
                  onAdd={() => setPicker(p.id)}
                  onVote={(choices) => vote(p, choices)}
                  onComments={(from) => setCommentsFor({ id: p.id, from: within(from, sectionRef.current) })}
                  onEdit={() => setEditing({ post: p, text: p.body })}
                  onDelete={() => setConfirm({ remove: p })}
                  onCopied={() => toast(t("channels.post.copied"))}
                />
              </Fragment>
            );
          })}
        </div>
      </div>

      {search !== null && <SearchFoot query={search} count={matches.length} at={matchNow} onStep={(by) => { const n = Math.min(matches.length - 1, Math.max(0, matchNow + by)); setMatchAt(n); showMatch(n); }} listing={listing} onListing={(on) => { setListing(on); if (!on) window.setTimeout(() => showMatch(matchNow), 60); }} onDate={() => setDates(true)} root={feedRoot} />}
      {/* Not followed: following it is the one thing to do. Followed: muting it, where a chat's box would be. */}
      {!staff && search === null && (
        <div className="relative flex justify-center px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+10px)] md:pb-4">
          {channel.following ? (
            <button type="button" onClick={() => void toggleMute()} className="crisp-face h-12 min-w-[160px] rounded-full px-6 text-[15.5px] font-semibold transition-transform active:scale-[0.97]" data-channel-mute>
              {channel.muted ? t("chats.swipe.unmute") : t("chats.swipe.mute")}
            </button>
          ) : (
            <Button className="h-12 w-full max-w-[420px]" data-channel-follow onClick={() => void follow(true)}>{t("channels.follow")}</Button>
          )}
        </div>
      )}
      {staff && search === null && (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            void post();
          }}
          data-dock
          className="relative px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+10px)] md:px-6 md:pb-4"
        >
          <div className="mx-auto flex w-full max-w-[760px] flex-col gap-2">
            <AnimatePresence initial={false}>
              {(picked || poll) && (
                <motion.div key="attached" initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(6px)" }} transition={fade} className="flex flex-wrap items-start gap-2 ps-14">
                  {picked && (
                    <div className="relative w-fit">
                      {/* A browser address for the picture before it is sent, which next/image can't take. */}
                      {picked.file.type.startsWith("video/") ? (
                        <video src={`${picked.url}#t=0.01`} muted playsInline className="max-h-28 rounded-[14px] object-cover" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={picked.url} alt="" className="max-h-28 rounded-[14px] object-cover" />
                      )}
                      <IconButton label={t("channels.composer.remove")} icon={X} size="sm" tone="glass" className="absolute -top-2 -end-2" onClick={() => setPicked(null)} />
                    </div>
                  )}
                  {poll && (
                    <div data-composer-poll className="glass relative flex max-w-full min-w-0 items-center gap-3 rounded-[16px] py-2 ps-3.5 pe-11">
                      <BarChart3 size={18} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
                      <button type="button" onClick={() => setPollSheet(true)} className="min-w-0 text-start" aria-label={t("channels.composer.editPoll")}>
                        <span dir="auto" className="block truncate text-[14.5px] font-medium">
                          {poll.question}
                        </span>
                        <span className="block text-[12.5px] text-muted-foreground">{t("channels.composer.pollOptions", { count: poll.options.length })}</span>
                      </button>
                      <IconButton label={t("channels.composer.removePoll")} icon={X} size="sm" tone="ghost" className="absolute end-1.5 top-1/2 -translate-y-1/2" onClick={() => setPoll(null)} />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            {postError && (
              <p role="alert" className="ps-14 text-[13.5px] text-(--danger)">
                {errorText(postError)}
              </p>
            )}
            {/* The same dock as a chat's: a round +, the words in a pill that grows with them (scheduling at its end), and a
                round button that posts. */}
            <div className="flex items-end gap-2">
              {input}
              <button
                type="button"
                aria-label={t("channels.composer.add")}
                aria-haspopup="menu"
                aria-expanded={!!attach}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setAttach({ x: r.left, y: r.top - 8 });
                }}
                className="hit-area relative grid size-12 shrink-0 place-items-center rounded-full bg-surface text-foreground shadow-[0_8px_22px_-14px_rgb(0_0_0/0.35)] transition-transform active:scale-[0.92]"
              >
                <Plus size={21} strokeWidth={1.9} />
              </button>
              <div className="flex min-h-12 min-w-0 flex-1 items-end gap-0.5 rounded-[24px] bg-surface p-1 shadow-[0_8px_22px_-14px_rgb(0_0_0/0.35)]">
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      void post();
                    }
                  }}
                  rows={1}
                  maxLength={CHANNEL_POST_MAX}
                  placeholder={t("channels.composer.placeholder")}
                  aria-label={t("channels.composer.placeholder")}
                  dir="auto"
                  className="max-h-40 min-w-0 flex-1 resize-none bg-transparent py-2.5 ps-3 text-[15.5px] leading-[1.45] outline-none [field-sizing:content] placeholder:text-muted-foreground"
                />
                <IconButton label={t("channels.composer.schedule")} icon={CalendarClock} tone="ghost" size="md" disabled={busy || !ready} onClick={() => setScheduling(true)} />
              </div>
              <button
                type="submit"
                disabled={busy || !ready}
                aria-label={busy ? t("channels.composer.posting") : t("channels.composer.post")}
                className="metal-bright hit-area relative grid size-12 shrink-0 place-items-center rounded-full transition-[transform,opacity] duration-150 active:scale-[0.92] disabled:opacity-40 disabled:active:scale-100"
              >
                {busy ? <Spinner size={18} /> : <Send size={20} strokeWidth={2} className="rtl:-scale-x-100" />}
              </button>
            </div>
            <div className="flex justify-end empty:hidden">
              <CharCount value={text} max={CHANNEL_POST_MAX} />
            </div>
          </div>
        </form>
      )}

      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={menuItems} title={channel.name} anchor={menu} />
      <ActionMenu open={!!attach} onClose={() => setAttach(null)} items={attachItems} anchor={attach} />
      <PickerSheet open={picker !== null} onClose={() => setPicker(null)} title={t("channels.post.chooseReaction")}>
        <EmojiPanel onPick={pickReaction} />
      </PickerSheet>
      <ConfirmSheet state={confirmState} onClose={() => setConfirm(null)} />
      <Sheet open={!!editing} onClose={() => setEditing(null)} title={t("channels.post.editTitle")} className="h-[min(86dvh,680px)] md:h-[min(600px,calc(100dvh-48px))]" bodyClassName="flex flex-col">
        <div className="flex min-h-0 flex-1 flex-col gap-3 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-6" data-post-editor>
          <textarea
            ref={editBox}
            value={editing?.text ?? ""}
            onChange={(e) => setEditing((d) => (d ? { ...d, text: e.target.value.slice(0, CHANNEL_POST_MAX) } : d))}
            aria-label={t("channels.post.editTitle")}
            dir="auto"
            autoFocus
            className="min-h-0 w-full flex-1 resize-none bg-transparent px-1 py-1 text-[17px] leading-[1.45] outline-none"
          />
          <FormatBar field={editBox} value={editing?.text ?? ""} onChange={(v) => setEditing((d) => (d ? { ...d, text: v } : d))} max={CHANNEL_POST_MAX} />
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={() => setEditing(null)}>{t("common.cancel")}</Button>
            <Button
              disabled={saving || !editing || (!editing.text.trim() && !editing.post.media && !editing.post.poll) || editing.text === editing.post.body}
              onClick={() => void saveEdit()}
            >
              {t("common.save")}
            </Button>
          </div>
        </div>
      </Sheet>
      {staff && (
        <>
          <ChannelPollSheet open={pollSheet} initial={poll} onClose={() => setPollSheet(false)} onDone={setPoll} />
          <SchedulePostSheet open={scheduling} preview={{ body: text.trim(), picture: picked?.url ?? null, poll: poll?.question ?? null }} onClose={() => setScheduling(false)} onSchedule={schedule} />
          <EditScheduledSheet item={editingBooked} onClose={() => setEditingBooked(null)} onSave={(body, sendAt) => (editingBooked ? saveBooked(editingBooked, body, sendAt) : Promise.resolve(false))} />
        </>
      )}
      <ChannelPage
        from={info}
        channel={channel}
        similar={view?.similar}
        posts={posts}
        onClose={() => setInfo(null)}
        onSearch={() => {
          setInfo(null);
          openSearch();
        }}
        onShare={() => void share()}
        onMute={() => void toggleMute()}
        onFollow={() => void follow(true)}
        onAsk={setConfirm}
        onInsights={() => setInsights(true)}
        onPatch={(patch) => setView((v) => (v ? { ...v, channel: { ...v.channel, ...patch } } : v))}
        onDay={showPost}
      />
      <CalendarSheet
        open={dates}
        onClose={() => setDates(false)}
        posts={posts ?? []}
        onPick={(p) => {
          setDates(false);
          closeSearch();
          showPost(p);
        }}
      />
      {staff && <InsightsSheet open={insights} channelId={id} onClose={() => setInsights(false)} />}
      <CommentsPage at={channel.comments ? commentsFor : null} post={posts?.find((p) => p.id === commentsFor?.id) ?? null} channel={channel} onClose={() => setCommentsFor(null)} onCount={setCommentCount} />
    </section>
  );
}
