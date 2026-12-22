"use client";

import { useRouter } from "next/navigation";
import { answered } from "@/lib/i18n/errors";
import { AnimatePresence } from "motion/react";
import { KeptPresence } from "./kept-presence";
import * as motion from "motion/react-m";
import { memo, useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent as ReactMouseEvent, type ReactNode, type Ref, startTransition } from "react";
import { Music, Archive, Bell, BellOff, Camera, CircleDashed, ChevronDown, ChevronRight, Lock, MessageCircle, Mic, MoreHorizontal, Plus, RotateCw, X } from "lucide-react";
import { PickerSheet } from "./pickers";
import { StatusPrivacy } from "./status-privacy";
import { cn } from "@/lib/cn";
import { isLightStatus, statusBackground } from "@/lib/look";
import { COLLAGE_MIN, STATUS_VIDEO_MAX_BYTES, STATUS_VIDEO_TYPES, isLive, isScopeKey, scopeUserOf, storyKeyOf, storyPeople } from "@/lib/status";
import { archiveSnapshot, archivedUpdate, serverArchive, subscribeArchive, type ArchivedUpdate } from "@/lib/status-archive";
import type { Id, Status, StatusMeta, User } from "@/lib/types";
import { openDirect } from "@/app/actions";
import { useApp } from "./provider";
import { Unfold, Avatar, Empty, FlipList, IconButton, ActionMenu, PageTitle, spring, useIsSplit, useMinWidth, useNow, revealWhenLoaded, useHoverGlide } from "./ui";
import { ScrollPage } from "./shell";
import { PaneRest } from "./pane-rest";
// The updates booked for later, under My status. Part of the page itself rather than loaded after it, so opening Updates is
// one drawing, not a second one a moment later when this arrives.
import { ScheduledUpdates } from "./status-schedule";
import { ChannelsShelf } from "./channel-list";
import { useSupervision } from "./family-parts";
import { useOpenCreate } from "./channel-context";
import { useFileInput } from "./file-input";
import type { PickedVideo, TextStart } from "./status-composer";
import { dropTextDraft } from "./status-draft";
import { discardStatus, retryStatus, usePendingStatuses, type PendingStatus } from "./status-pending";
import type { VoiceTake } from "./status-voice";
import { CloseMark, UpdateThumb, useStatusTime } from "./status-bits";
import { ShareChoiceProvider, shareNextWith } from "./status-share";
import { lazyPart, whenIdle } from "./lazy";
import { StoryRing, describeStatus } from "./status-strip";
import { useI18n } from "./i18n";
import { haptic } from "@/lib/haptics";
import { swallowNextClick } from "@/lib/swallow-click";

// The Updates screen, as a stories feed: your own status first, with the ways to start one (words, photos, a layout); then the
// people with updates you haven't seen, as a row of cards the shape of a phone that runs off the edge on a phone (and lays
// out in rows on a computer), each with their newest update on it, a mark for each of their updates along the top and their
// name under it; then the people you have seen, as a quiet list; and the people you've muted, folded away at the foot. Tap
// a card or a row to watch them. Under your status are the updates
// you have booked for later (status-schedule.tsx) and the way into your archive on this device (status-archive.tsx). A close
// friends update carries the green mark wherever it shows. The strip in the chat list opens this screen with ?story= (a person,
// or "mine") or ?compose=text.

// The viewer and the composers load when first opened, so the list itself loads light. They are fetched once the screen has
// settled, so a first tap on a story or on New update doesn't wait for them.
const loadComposer = () => import("./status-composer");
// The composers' code, fetched once the page has settled, so the first tap on one opens it at once and one composer can
// hand over to another (text to voice, a photo picked) without a gap while it loads.
const warmComposers = () => {
  void loadComposer();
  void import("./status-voice");
  void import("./status-collage");
  void import("./photo-editor");
};
const loadViewer = () => import("./status-viewer");
const StatusViewer = lazyPart(() => loadViewer().then((m) => m.StatusViewer));
const TextComposer = lazyPart(() => loadComposer().then((m) => m.TextComposer));
const PhotoComposer = lazyPart(() => loadComposer().then((m) => m.PhotoComposer));
const VideoComposer = lazyPart(() => loadComposer().then((m) => m.VideoComposer));
const StoryCamera = lazyPart(() => import("./story-camera").then((m) => m.StoryCamera));
const VoiceComposer = lazyPart(() => import("./status-voice").then((m) => m.VoiceComposer));
const CollageComposer = lazyPart(() => import("./status-collage").then((m) => m.CollageComposer));
const readVideo = async (file: File) => (await loadComposer()).readVideo(file);

type Reshare = StatusMeta["reshare"];
type Compose =
  | { mode: "text"; start?: TextStart }
  // `from`: the words of the text composer a photo or clip was picked in. They go with it as its caption, and closing it
  // goes back to them.
  | { mode: "photo"; file: File; reshare?: Reshare; from?: TextStart }
  | { mode: "video"; video: PickedVideo; reshare?: Reshare; from?: TextStart }
  | { mode: "voice"; bg?: string; take?: VoiceTake; reshare?: Reshare }
  | { mode: "collage"; files: File[] }
  | null;

// The composer for an update shared again: its picture, clip or sound fetched through the service worker (which opens it).
// Throws when the file can't be fetched.
async function reshareComposer(s: Status, from: NonNullable<Reshare>): Promise<{ ok: true; compose: Compose } | { ok: false; reason: "type" | "size" | "length" | "unreadable" }> {
  const res = await fetch(s.body);
  if (!res.ok) throw new Error(String(res.status));
  const blob = await res.blob();
  if (s.kind === "voice") return { ok: true, compose: { mode: "voice", bg: s.bg, take: { blob, duration: s.meta?.duration ?? 0, wave: s.meta?.wave ?? [] }, reshare: from } };
  const type = blob.type || (s.kind === "video" ? "video/mp4" : "image/jpeg");
  const file = new File([blob], s.kind === "video" ? "status.mp4" : "status.jpg", { type });
  if (s.kind === "photo") return { ok: true, compose: { mode: "photo", file, reshare: from } };
  const read = await readVideo(file);
  return read.ok ? { ok: true, compose: { mode: "video", video: read.video, reshare: from } } : { ok: false, reason: read.reason };
}

// The composer for an update from the archive on this device, shared again as a new update: its words and look, or its
// picture, clip or sound as kept (lib/status-archive.ts).
async function againComposer(a: ArchivedUpdate): Promise<{ ok: true; compose: Compose } | { ok: false; reason: "type" | "size" | "length" | "unreadable" }> {
  if (a.kind === "text") return { ok: true, compose: { mode: "text", start: { body: a.body, bg: a.bg, font: a.meta.font, preview: a.meta.preview } } };
  if (!a.file) return { ok: false, reason: "unreadable" };
  if (a.kind === "voice") return { ok: true, compose: { mode: "voice", bg: a.bg, take: { blob: a.file, duration: a.meta.duration ?? 0, wave: a.meta.wave ?? [] } } };
  const type = a.file.type || (a.kind === "video" ? "video/mp4" : "image/jpeg");
  const file = new File([a.file], a.kind === "video" ? "status.mp4" : "status.jpg", { type });
  if (a.kind === "photo") return { ok: true, compose: { mode: "photo", file } };
  const read = await readVideo(file);
  return read.ok ? { ok: true, compose: { mode: "video", video: read.video } } : { ok: false, reason: read.reason };
}

// What the list shows while the viewer is open and just after: the updates and people as they were when it
// opened. When it closes, the rings turn grey, and a moment later people move from Recent to Viewed.
interface Snapshot {
  seen: Set<Id> | null;
  recent: Set<Id>;
}

// The run a card opens: a person and the people after them in their section, from the first update they haven't seen.
interface Viewing {
  ids: Id[];
  start: number;
  origin: { x: number; y: number; w: number; h: number } | null;
}

export function UpdatesScreen() {
  const { state, act, toast, confirmed } = useApp();
  const { t, dir } = useI18n();
  const router = useRouter();
  const now = useNow(30_000);
  const pending = usePendingStatuses();
  const [compose, setCompose] = useState<Compose>(null);
  const [viewing, setViewing] = useState<Viewing | null>(null);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  // The archive's page is fetched ahead as soon as Updates opens, and its code soon after, so it opens at the tap rather than
  // after trips to the server (each a wait on a slow connection): the page carries nothing but the screen, everything on it
  // being read from this device.
  useEffect(() => {
    router.prefetch("/updates/archive");
  }, [router]);
  useEffect(() => whenIdle(() => Promise.all([loadViewer(), warmComposers(), import("./status-archive")]), 900), []);
  const [menu, setMenu] = useState<{ person: Person; anchor: { x: number; y: number } | null } | null>(null);
  const [showMuted, setShowMuted] = useState(false);
  // The phone's viewed list folds away, as WhatsApp's does; it starts open.
  const [showSeen, setShowSeen] = useState(true);
  const recentRef = useRef<HTMLUListElement>(null);
  const meId = state.me.id;
  const railRef = useRef<HTMLDivElement>(null);
  const seenCardsRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef<HTMLUListElement>(null);
  // On a computer, one tint under the pointer for each list's rows, gliding from row to row (useHoverGlide).
  const recentGlideRef = useHoverGlide<HTMLUListElement>();
  const seenGlideRef = useHoverGlide<HTMLUListElement>();
  const quietGlideRef = useHoverGlide<HTMLUListElement>();
  // One ref each for the list's own use and its hover, the same from render to render.
  const setRecent = useCallback(
    (el: HTMLUListElement | null) => {
      recentRef.current = el;
      recentGlideRef.current = el;
    },
    [recentGlideRef],
  );
  const setSeen = useCallback(
    (el: HTMLUListElement | null) => {
      seenRef.current = el;
      seenGlideRef.current = el;
    },
    [seenGlideRef],
  );
  const pageRef = useRef<HTMLDivElement>(null);
  // A phone (or any window too narrow to split) shows updates as WhatsApp does; a computer, as large cards (below).
  const split = useIsSplit();
  // Room for the side column and two of the large cards beside it.
  const twoPanes = useMinWidth(1080);

  // Updates last a day. The server drops them; the screen stops showing them on the minute too.
  const live = useMemo(() => (now === null ? state.statuses : state.statuses.filter((s) => isLive(s, now))), [state.statuses, now]);
  // My status is my own updates to my contacts; a group's or channel's update is listed in that group's or channel's row.
  const mine = useMemo(() => live.filter((s) => storyKeyOf(s) === meId).sort((a, b) => a.createdAt - b.createdAt), [live, meId]);
  // Channels can be off for a supervised teen (family-parts.tsx); the page then has nothing under the updates.
  const supervision = useSupervision();
  const channelsOff = !!supervision && !supervision.rules.channels;
  const people = useMemo<Person[]>(
    () =>
      storyPeople(live, meId, (id) => !!state.users[id]).flatMap((p) => {
        const user = isScopeKey(p.userId) ? scopeUserOf(p.userId, state.chats, p.latest) : state.users[p.userId];
        return user ? [{ user, items: p.items, latest: p.latest, unseen: p.unseen }] : [];
      }),
    [live, state.users, state.chats, meId],
  );
  const muted = useMemo(() => new Set(state.mutedUpdates ?? []), [state.mutedUpdates]);
  const isRecent = (p: Person) => p.unseen > 0 || !!snap?.recent.has(p.user.id);
  const recent = people.filter((p) => !muted.has(p.user.id) && isRecent(p));
  const seen = people.filter((p) => !muted.has(p.user.id) && !isRecent(p));
  const quiet = people.filter((p) => muted.has(p.user.id));
  const shownSeen = (s: Status) => s.viewed && !(snap?.seen && !snap.seen.has(s.id));
  // A person's ring in pieces, one for each update, oldest first, "1" where seen (status-strip.tsx, StoryRing).
  const piecesOf = (p: Person) =>
    [...p.items]
      .sort((a, b) => a.createdAt - b.createdAt)
      .map((s) => (shownSeen(s) ? "1" : "0"))
      .join("");

  // After the viewer has closed and the rings have turned, people settle into their sections.
  useEffect(() => {
    if (!snap || viewing || snap.seen) return;
    const id = window.setTimeout(() => setSnap(null), 800);
    return () => clearTimeout(id);
  }, [snap, viewing]);

  // Opening someone plays their updates from the first one not yet seen, then carries on through the people after
  // them. Read through a ref, so each card keeps the same handler.
  const sections = useRef({ recent, seen, quiet, live });
  useEffect(() => {
    sections.current = { recent, seen, quiet, live };
  });
  const open = useCallback((section: "recent" | "seen" | "quiet", personId: Id, e: ReactMouseEvent<HTMLElement>) => {
    const s = sections.current;
    const list = s[section];
    const at = list.findIndex((p) => p.user.id === personId);
    if (at === -1) return;
    const run = list.slice(at);
    const first = list[at].items.findIndex((x) => !x.viewed);
    setSnap({ seen: new Set(s.live.filter((x) => x.viewed).map((x) => x.id)), recent: new Set(s.recent.map((p) => p.user.id)) });
    setViewing({ ids: run.flatMap((p) => p.items.map((x) => x.id)), start: Math.max(0, first), origin: originOf(e) });
  }, []);
  const openMenu = useCallback((personId: Id, anchor: { x: number; y: number } | null) => {
    // A group's or channel's row has no menu: muting is for people.
    if (isScopeKey(personId)) return;
    const s = sections.current;
    const person = [...s.recent, ...s.seen, ...s.quiet].find((p) => p.user.id === personId);
    if (person) setMenu({ person, anchor });
  }, []);
  const openMine = (e: ReactMouseEvent<HTMLElement>) => setViewing({ ids: mine.map((s) => s.id), start: 0, origin: originOf(e) });
  // Drawn from this device's copy, My status can be a moment behind an update posted just before a reload. A tap on it while
  // it shows none waits for the server's word, then opens your updates, or the composer if there really are none. With no
  // word soon (no network), the composer opens anyway.
  const heldTap = useRef<Viewing["origin"] | undefined>(undefined);
  const addFirst = (e: ReactMouseEvent<HTMLElement>) => {
    if (confirmed) return setCompose({ mode: "text" });
    heldTap.current = originOf(e);
    window.setTimeout(() => {
      if (heldTap.current === undefined) return;
      heldTap.current = undefined;
      setCompose({ mode: "text" });
    }, 1500);
  };
  useEffect(() => {
    if (!confirmed || heldTap.current === undefined) return;
    const origin = heldTap.current;
    heldTap.current = undefined;
    if (mine.length) setViewing({ ids: mine.map((s) => s.id), start: 0, origin });
    else setCompose({ mode: "text" });
  }, [confirmed, mine]);
  // Leaving the tab (Next keeps it, hidden, to come back to: preserving-ui-state.md) puts away an update being watched and the
  // person's menu: coming back finds the list, not an update left open.
  useLayoutEffect(
    () => () => {
      setViewing(null);
      setMenu(null);
    },
    [],
  );
  const closeViewer = () => {
    setViewing(null);
    setSnap((s) => (s ? { seen: null, recent: s.recent } : s));
  };
  // A text, photo or video update just posted: the viewer opens on your own updates with the new one at the end, once it has arrived.
  const posted = (id: Id) => {
    const ids = [...mine.map((s) => s.id), id];
    window.setTimeout(() => setViewing({ ids, start: ids.length - 1, origin: null }), 0);
  };

  const setMutedFor = (person: Person, value: boolean) => {
    // The menu starts closing at once; the cards rearranging is drawn just after, in pieces, so the close never stutters.
    startTransition(() => act({ type: "muteUpdates", userId: person.user.id, value }));
    toast(t(value ? "status.mutedToast" : "status.unmutedToast", { name: person.user.name.split(" ")[0] }));
  };
  const message = async (person: Person) => {
    let chatId = state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(person.user.id) && c.memberIds.includes(meId))?.id;
    if (!chatId) {
      const res = await answered(() => openDirect(person.user.id));
      if (!res.ok) return;
      chatId = res.chatId;
    }
    router.push(`/chats/${chatId}`);
  };

  // One picker for photos and videos, wherever it's opened from. Two or more photos picked together make a collage.
  const videoProblem = (reason: "type" | "size" | "length" | "unreadable") => {
    if (reason === "type") toast(t("status.compose.videoType"));
    else if (reason === "size") toast(t("status.compose.videoSize", { size: t("common.size.megabytes", { n: STATUS_VIDEO_MAX_BYTES / 1024 / 1024 }) }));
    else if (reason === "length") toast(t("status.compose.lengthUnknown"));
    else toast(t("status.compose.unreadable"));
  };
  const draft = useRef<TextStart | undefined>(undefined);
  const choose = async (files: File[]) => {
    const from = draft.current?.body.trim() ? draft.current : undefined;
    draft.current = undefined;
    const photos = files.filter((f) => f.type.startsWith("image/"));
    if (photos.length >= COLLAGE_MIN) return setCompose({ mode: "collage", files: photos });
    const file = files[0];
    if (!file) return;
    if (file.type.startsWith("image/")) return setCompose({ mode: "photo", file, from, reshare: from?.reshare });
    const res = await readVideo(file);
    if (res.ok) return setCompose({ mode: "video", video: res.video, from, reshare: from?.reshare });
    videoProblem(res.reason);
  };
  const [camera, setCamera] = useState(false);
  const media = useFileInput(`image/*,${STATUS_VIDEO_TYPES.join(",")}`, true, (files) => {
    setCamera(false);
    void choose([...files]);
  });
  // The text composer's Photo and Video: photos (several make a collage), or one clip.
  const photos = useFileInput("image/*", true, (files) => void choose([...files]));
  const videos = useFileInput(STATUS_VIDEO_TYPES.join(","), false, (files) => void choose([...files]));
  // The camera (story-camera.tsx), where there is one; a computer without one goes straight to its files. What it has is known
  // before the tap, since a file picker opens only from the tap itself.
  const hasCamera = useRef(false);
  useEffect(() => {
    void navigator.mediaDevices?.enumerateDevices?.().then((d) => (hasCamera.current = d.some((x) => x.kind === "videoinput")), () => {});
  }, []);
  const openCamera = () => (hasCamera.current && typeof MediaRecorder !== "undefined" ? setCamera(true) : media.open());
  const fromCamera = (file: File) => {
    setCamera(false);
    void choose([file]);
  };
  // A photo or clip closed without sharing goes back to the words it was picked over, if any.
  const closeMedia = (from: TextStart | undefined, sent?: boolean) => {
    // The words went out as the photo's or video's caption: they aren't kept as a text update's draft as well.
    if (from && sent) dropTextDraft();
    setCompose(from && !sent ? { mode: "text", start: from } : null);
  };
  // The photos for a collage: from the Layout button, or more for a collage already open.
  const moreFor = useRef<((files: File[]) => void) | null>(null);
  const layoutPicker = useFileInput("image/*", true, (files) => {
    const list = [...files];
    const take = moreFor.current;
    moreFor.current = null;
    if (take) return take(list);
    setCompose({ mode: "collage", files: list });
  });
  // The clip's address is freed once the composer showing it has gone.
  useEffect(() => {
    const src = compose?.mode === "video" ? compose.video.src : null;
    return () => {
      if (src) URL.revokeObjectURL(src);
    };
  }, [compose]);

  // Reshare an update that mentioned you, with whose it was: its words and look, or its picture, clip or sound, fetched
  // through the service worker (which opens it) and shared again as your own, under a key of your own.
  const reshare = async (s: Status) => {
    const owner = state.users[s.userId];
    const from = { id: s.userId, name: owner?.name ?? t("common.someone") };
    setViewing(null);
    if (s.kind === "text") return setCompose({ mode: "text", start: { body: s.body, bg: s.bg, font: s.meta?.font, preview: s.meta?.preview, reshare: from } });
    const got = await reshareComposer(s, from).catch(() => null);
    if (!got) return toast(t("status.reshare.failed"));
    if (got.ok) setCompose(got.compose);
    else videoProblem(got.reason);
  };
  // From the chat list's strip, a notice or a mention note: ?story= opens a person's updates (or "mine") and ?compose=text starts
  // a text update. /updates?view=<id> opens one update, /updates?reshare=<id> reshares it. From the Archive screen,
  // /updates?again=<id> opens the composer on an archived update, to share it again.
  // Tried again as updates arrive, until the one asked for is here; the rest it reads is as it is at that moment.
  const asked = useRef(false);
  const openAsked = useEffectEvent(() => {
    if (asked.current) return;
    const params = new URLSearchParams(window.location.search);
    const again = params.get("again");
    if (again) {
      asked.current = true;
      router.replace("/updates");
      void (async () => {
        const kept = await archivedUpdate(meId, again).catch(() => null);
        const got = kept ? await againComposer(kept).catch(() => null) : null;
        if (!got) return toast(t("status.archive.gone"));
        if (got.ok) setCompose(got.compose);
        else videoProblem(got.reason);
      })();
      return;
    }
    const compose = params.get("compose");
    const story = params.get("story");
    const id = params.get("reshare") ?? params.get("view");
    if (compose === "text" || compose === "camera" || story) {
      asked.current = true;
      router.replace("/updates");
      if (compose === "camera") {
        window.setTimeout(openCamera, 0);
        return;
      }
      if (compose === "text") {
        window.setTimeout(() => setCompose({ mode: "text" }), 0);
        return;
      }
      const list = (story === "mine" ? state.statuses.filter((x) => storyKeyOf(x) === meId) : state.statuses.filter((x) => storyKeyOf(x) === story)).filter((x) => isLive(x)).sort((a, b) => a.createdAt - b.createdAt);
      if (list.length === 0) return;
      const first = list.findIndex((x) => !x.viewed);
      window.setTimeout(() => setViewing({ ids: list.map((x) => x.id), start: Math.max(0, first), origin: null }), 0);
      return;
    }
    if (!id) return;
    const s = state.statuses.find((x) => x.id === id);
    if (!s) return;
    asked.current = true;
    router.replace("/updates");
    const person = state.statuses.filter((x) => storyKeyOf(x) === storyKeyOf(s) && isLive(x)).sort((a, b) => a.createdAt - b.createdAt);
    // Opened once the screen has drawn, as a tap on the update would.
    window.setTimeout(() => {
      if (s.meta?.undecryptable || !isLive(s)) return toast(t("status.reshare.gone"));
      if (params.has("reshare")) return void reshare(s);
      setViewing({ ids: person.map((x) => x.id), start: Math.max(0, person.findIndex((x) => x.id === s.id)), origin: null });
    }, 0);
  });
  useEffect(() => {
    openAsked();
  }, [state.statuses]);

  // Off in Settings → Chats: this screen goes back to the chat list, and shows nothing meanwhile.
  const [privacyOpen, setPrivacyOpen] = useState(false);
  // The phone's … at the top of the page: the updates' privacy, and making a channel.
  const [pageMenu, setPageMenu] = useState<{ x: number; y: number } | null>(null);
  const openCreate = useOpenCreate();
  const showUpdates = state.settings.showUpdates;
  useEffect(() => {
    if (!showUpdates) router.replace("/chats");
  }, [showUpdates, router]);
  if (!showUpdates) return null;

  // What's new is the page itself: each person a large card, their newest update filling it edge to edge, one under another
  // on a phone and two or three across on a computer, as an iPhone's Today page lays out its stories. A card that leaves
  // (seen, or muted) is taken out at once and fades where it was, while the rest glide up into its place.
  // On a computer or a tablet the ones already seen are cards too, a size smaller, after the new ones.
  const feed = (section: Person[], kind: "recent" | "seen" = "recent") => (
    <div
      ref={kind === "recent" ? railRef : seenCardsRef}
      className={cn(
        "relative grid grid-cols-1 gap-4 split:gap-5",
        kind === "recent" ? "split:grid-cols-[repeat(auto-fill,minmax(232px,1fr))]" : "split:grid-cols-[repeat(auto-fill,minmax(184px,1fr))]",
      )}
    >
      <FlipList box={kind === "recent" ? railRef : seenCardsRef} order={section.map((p) => p.user.id).join(",")}>
        <KeptPresence initial={false} mode="popLayout">
          {section.map((p, i) => (
            <StoryCard key={p.user.id} section={kind} index={i} person={p} now={now} seenKey={p.items.map((s) => (shownSeen(s) ? "1" : "0")).join("")} onOpen={open} onMenu={openMenu} />
          ))}
        </KeptPresence>
      </FlipList>
    </div>
  );

  // The title row's two buttons, in the same places as every tab's: … (who sees your updates, a new channel) and, at the far
  // end, the camera for a photo or video update, where Chats and Calls have their +.
  const titleButtons = (
    <>
      <IconButton
        label={t("common.more")}
        icon={MoreHorizontal}
        tone="bar"
        aria-haspopup="menu"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setPageMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
        }}
      />
      <IconButton label={t("status.compose.photoOrVideo")} icon={Camera} tone="bar" onClick={openCamera} />
    </>
  );
  const title = (
    <div className="mx-auto w-full max-w-[400px]">
      <PageTitle className="md:px-0" title={t("chats.nav.updates")} trailing={titleButtons} />
    </div>
  );

  // On a phone, in the spirit of WhatsApp's page: your own card first, then one list of the people with something new, each a
  // row with their picture in a ring and their newest update small at the end, then the ones already seen in a list that folds
  // away, then the muted ones folded, then channels. Holding a row (or a right-click) gives its menu.
  const card = "inset-rows relative overflow-hidden rounded-[22px] bg-card text-card-foreground shadow-[0_1px_0_rgb(31_29_26/0.06),0_8px_24px_-16px_rgb(31_29_26/0.35)]";
  const rows = (list: Person[], section: "recent" | "seen" | "quiet") => (
    <KeptPresence initial={false} mode="popLayout">
      {list.map((p) => (
        <PersonRow key={p.user.id} section={section} person={p} pieces={piecesOf(p)} now={now} onOpen={open} onMenu={openMenu} />
      ))}
    </KeptPresence>
  );
  const fold = (id: string, label: string, count: number, on: boolean, toggle: () => void) => (
    <button
      type="button"
      id={id}
      aria-expanded={on}
      onClick={toggle}
      className="flex w-full items-center gap-2 rounded-xl px-4 pt-1 pb-2 text-start transition-colors outline-none focus-light hover:text-foreground"
    >
      <span className="flex-1 text-[13px] font-semibold text-muted-foreground">{label}</span>
      {!on && <span className="text-[13px] font-medium text-muted-foreground tabular-nums">{count}</span>}
      <ChevronDown size={16} aria-hidden className={cn("text-muted-foreground transition-transform duration-300", on && "rotate-180")} />
    </button>
  );
  const phonePage = (
    <div ref={pageRef} className="mx-auto flex w-full max-w-[760px] flex-col gap-6 pb-6">
      <FlipList box={pageRef} order={[recent.map((p) => p.user.id).join(","), seen.map((p) => p.user.id).join(","), quiet.length, showSeen ? "seen" : "", showMuted ? "muted" : "", people.length === 0 ? "empty" : ""].join("|")}>
        <div data-flip="me" className="flex flex-col gap-3 px-4 md:px-0">
          <MyStatusCard mine={mine} pending={pending} now={now} onView={openMine} onAdd={addFirst} onText={() => setCompose({ mode: "text" })} />
          <ScheduledUpdates mine={mine} />
          <ArchiveRow />
          {/* Nobody's updates yet. With channels under it (or your own updates in the card) the page isn't empty, so a quiet
              line says so, as WhatsApp's page does, rather than an empty screen's picture; only a page with nothing else on it
              has the picture. */}
          {people.length === 0 &&
            (channelsOff && mine.length === 0 ? (
              <Empty tight icon={CircleDashed} art="updates" title={t("status.empty.title")} text={t("status.empty.text")} className="py-6" />
            ) : null)}
        </div>

        {recent.length > 0 && (
          <section data-flip="recent" aria-labelledby="updates-recent" className="flex flex-col px-4 md:px-0">
            <SectionHeading id="updates-recent">{t("status.recent")}</SectionHeading>
            <ul
              ref={setRecent}
              role="list"
              data-hover-glide="tint"
              className={cn(card, "isolate")}
            >
              <FlipList box={recentRef} order={recent.map((p) => p.user.id).join(",")}>
                {rows(recent, "recent")}
              </FlipList>
            </ul>
          </section>
        )}

        {seen.length > 0 && (
          <section data-flip="seen" className="flex flex-col px-4 md:px-0">
            {fold("updates-viewed", t("status.viewed"), seen.length, showSeen, () => setShowSeen((v) => !v))}
            <AnimatePresence initial={false}>
              {showSeen && (
                <Unfold key="seen" className="-mx-3 overflow-hidden px-3 pb-3 -mb-3">
                  <ul
                    ref={setSeen}
                    role="list"
                    aria-labelledby="updates-viewed"
                    data-hover-glide="tint"
                    className={cn(card, "isolate")}
                  >
                    <FlipList box={seenRef} order={seen.map((p) => p.user.id).join(",")}>
                      {rows(seen, "seen")}
                    </FlipList>
                  </ul>
                </Unfold>
              )}
            </AnimatePresence>
          </section>
        )}

        {quiet.length > 0 && (
          <section data-flip="quiet" className="flex flex-col px-4 md:px-0">
            {fold("updates-muted", t("status.muted"), quiet.length, showMuted, () => setShowMuted((v) => !v))}
            <AnimatePresence initial={false}>
              {showMuted && (
                <Unfold key="muted" className="-mx-3 overflow-hidden px-3 pb-3 -mb-3">
                  <ul ref={quietGlideRef} role="list" aria-labelledby="updates-muted" data-hover-glide="tint" className={cn(card, "isolate")}>
                    {rows(quiet, "quiet")}
                  </ul>
                </Unfold>
              )}
            </AnimatePresence>
          </section>
        )}

        <div data-flip="channels">
          <ChannelsShelf />
        </div>
      </FlipList>
    </div>
  );

  // The wide screen's pieces, laid out as two panes or as one column (below).
  const inputs = (
    <>
      {media.input}
      {photos.input}
      {videos.input}
      {layoutPicker.input}
    </>
  );
  const mineSide = (
    // When someone moves (muted, unmuted), the sections below them glide to their new places with them.
    <FlipList box={pageRef} order={[quiet.map((p) => p.user.id).join(","), showMuted ? "open" : ""].join("|")}>
      <div data-flip="me" className="flex flex-col gap-3">
        <MyStatusCard mine={mine} pending={pending} now={now} onView={openMine} onAdd={addFirst} onText={() => setCompose({ mode: "text" })} />
        <ScheduledUpdates mine={mine} />
        <ArchiveRow />
      </div>

      {quiet.length > 0 && (
        <section data-flip="quiet" className="flex flex-col gap-1">
          <button
            type="button"
            aria-expanded={showMuted}
            onClick={() => setShowMuted((v) => !v)}
            className="flex w-full items-center gap-2 px-4 py-2 text-start transition-colors hover:text-foreground"
          >
            <span className="flex-1 text-[13px] font-semibold text-muted-foreground">{t("status.muted")}</span>
            <span className="text-[13px] font-medium text-muted-foreground tabular-nums">{quiet.length}</span>
            <ChevronDown size={16} aria-hidden className={cn("text-muted-foreground transition-transform duration-300", showMuted && "rotate-180")} />
          </button>
          <AnimatePresence initial={false}>
            {showMuted && (
              <Unfold as="ul" key="muted" role="list" className={card}>
                <AnimatePresence initial={false}>
                  {quiet.map((p) => (
                    <PersonRow key={p.user.id} section="quiet" person={p} pieces={piecesOf(p)} now={now} onOpen={open} onMenu={openMenu} />
                  ))}
                </AnimatePresence>
              </Unfold>
            )}
          </AnimatePresence>
        </section>
      )}
    </FlipList>
  );
  // Everyone else's: the new ones first, as large cards, then the ones already seen, a size smaller.
  const theirs = (
    <>
      {recent.length > 0 && (
        <section aria-labelledby="updates-recent">
          <h2 id="updates-recent" className="pb-4 text-[13px] font-semibold text-muted-foreground">
            {t("status.recent")}
          </h2>
          {feed(recent)}
        </section>
      )}
      {seen.length > 0 && (
        <section aria-labelledby="updates-viewed">
          <h2 id="updates-viewed" className="pb-4 text-[13px] font-semibold text-muted-foreground">
            {t("status.viewed")}
          </h2>
          {feed(seen, "seen")}
        </section>
      )}
    </>
  );
  const nobody = <Empty icon={CircleDashed} art="updates" title={t("status.empty.title")} text={t("status.empty.text")} />;

  return (
    <>
      {split ? (
        // On a computer or a tablet Updates is two panes, as every tab is: down the side your own updates (with what's booked
        // and the archive) and the muted people, under the same title row as Chats; beside them everyone else's, as cards,
        // the new ones large and the seen ones a size smaller. With nobody's updates at all, the picture fills that side.
        // A window too narrow for the cards beside the side column (an iPad held upright) has one column: your own on top,
        // everyone else's under them, two or three cards across.
        twoPanes ? (
          <div className="flex min-h-0 min-w-0 flex-1">
            <div className="flex min-h-0 w-(--pane-w,360px) shrink-0 flex-col border-e border-foreground/[0.07] bg-surface">
              <PageTitle title={t("chats.nav.updates")} trailing={titleButtons} />
              <ScrollPage drop="updates-side">
                {inputs}
                <div ref={pageRef} className="flex flex-col gap-6 px-4 pb-6 md:px-6">
                  {mineSide}
                </div>
              </ScrollPage>
            </div>
            <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
              {recent.length + seen.length > 0 ? (
                <ScrollPage>
                  <div className="flex flex-col gap-8 px-6 pt-6 pb-8">{theirs}</div>
                </ScrollPage>
              ) : (
                // Nobody's updates to show (none yet, or only muted people's, which the side lists): this side rests, as every
                // other tab's does with nothing open (Parley for desktop).
                <PaneRest />
              )}
            </div>
          </div>
        ) : (
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <PageTitle title={t("chats.nav.updates")} trailing={titleButtons} />
            <ScrollPage drop="updates-side">
              {inputs}
              <div className="mx-auto flex w-full max-w-[880px] flex-col gap-8 px-6 pb-8">
                <div ref={pageRef} className="flex flex-col gap-6">
                  {mineSide}
                </div>
                {recent.length + seen.length > 0 ? theirs : people.length === 0 ? <div className="pt-4">{nobody}</div> : null}
              </div>
            </ScrollPage>
          </div>
        )
      ) : (
        <>
          {/* Statuses is a tab now, so its header is the same title row as Chats and Calls, not a step in from somewhere. The
              title sits where every tab's title sits, so switching tabs never moves it. */}
          {title}
          <ScrollPage drop="updates">
            {media.input}
            {photos.input}
            {videos.input}
            {layoutPicker.input}
            {/* The top of the page is a resting place too (snap-start), so the page opens at the top with your status in view
                rather than snapping down to the middle of the first story. */}
            <div aria-hidden className="h-0 snap-start" />
            {phonePage}
          </ScrollPage>
        </>
      )}


      <ActionMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        anchor={menu?.anchor}
        title={menu ? menu.person.user.name : undefined}
        // Held on a phone: their newest update lifts over the page, with who it is, above the menu.
        preview={
          menu ? (
            <div className="relative aspect-[9/16] h-[min(46dvh,380px)] overflow-hidden rounded-[24px] bg-[#12110f] shadow-[0_30px_70px_-26px_rgb(0_0_0/0.7)] ring-1 ring-white/10">
              <UpdateThumb status={menu.person.latest} size={240} />
              <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-center gap-2.5 p-3 text-white">
                <Avatar name={menu.person.user.name} hue={menu.person.user.hue} photo={menu.person.user.photo} size={32} />
                <span className="min-w-0 truncate text-[15px] font-semibold [text-shadow:0_1px_3px_rgb(0_0_0/0.5)]">{menu.person.user.name}</span>
              </span>
            </div>
          ) : undefined
        }
        items={
          menu
            ? [
                muted.has(menu.person.user.id)
                  ? { key: "unmute", label: t("status.unmute"), icon: Bell, onSelect: () => setMutedFor(menu.person, false) }
                  : { key: "mute", label: t("status.mute"), icon: BellOff, onSelect: () => setMutedFor(menu.person, true) },
                { key: "message", label: t("status.story.message", { name: menu.person.user.name.split(" ")[0] }), icon: MessageCircle, onSelect: () => void message(menu.person) },
              ]
            : []
        }
      />

      {/* The … at the top: who sees your updates, and a new channel. */}
      <ActionMenu
        open={!!pageMenu}
        onClose={() => setPageMenu(null)}
        anchor={pageMenu}
        items={[
          { key: "privacy", label: t("status.privacyButton"), icon: Lock, onSelect: () => setPrivacyOpen(true) },
          { key: "channel", label: t("channels.create.title"), icon: Plus, onSelect: () => openCreate() },
        ]}
      />

      <PickerSheet open={privacyOpen} onClose={() => setPrivacyOpen(false)} title={t("status.privacyButton")}>
        <StatusPrivacy inSheet archive />
      </PickerSheet>

      {viewing && <StatusViewer key={`${viewing.ids[0]}-${viewing.start}`} ids={viewing.ids} start={viewing.start} origin={viewing.origin} onClose={closeViewer} onReshare={(s) => void reshare(s)} />}

      {/* Who gets the update and when it goes, chosen in whichever composer is open, and let go when it closes. */}
      <StoryCamera
        open={camera}
        onClose={() => {
          setCamera(false);
          shareNextWith(null);
        }}
        onPhoto={fromCamera}
        onVideo={fromCamera}
        onGallery={() => media.open()}
        onText={() => {
          setCamera(false);
          setCompose({ mode: "text" });
        }}
      />
      <ShareChoiceProvider open={compose !== null}>
        {/* Swapping one composer for another (custom) is in place: the one going leaves at once, under the one coming. */}
        <AnimatePresence custom={compose !== null}>
          {compose?.mode === "text" && (
            <TextComposer
              key="text"
              start={compose.start}
              onClose={() => setCompose(null)}
              onPosted={posted}
              onMedia={(d, kind) => {
                draft.current = d;
                (kind === "video" ? videos : photos).open();
              }}
            />
          )}
          {compose?.mode === "video" && <VideoComposer key={compose.video.src} video={compose.video} reshare={compose.reshare} caption={compose.from?.body} onClose={(sent) => closeMedia(compose.from, sent)} />}
          {compose?.mode === "voice" && (
            <VoiceComposer
              key="voice"
              initialBg={compose.bg}
              take={compose.take}
              reshare={compose.reshare}
              onClose={() => setCompose(null)}
            />
          )}
          {compose?.mode === "collage" && (
            <CollageComposer
              key="collage"
              files={compose.files}
              onClose={() => setCompose(null)}
              onAddMore={(take) => {
                moreFor.current = take;
                layoutPicker.open();
              }}
            />
          )}
          {compose?.mode === "photo" && (
            <PhotoComposer key={`${compose.file.name}-${compose.file.lastModified}`} file={compose.file} reshare={compose.reshare} caption={compose.from?.body} onClose={(sent) => closeMedia(compose.from, sent)} />
          )}
        </AnimatePresence>
      </ShareChoiceProvider>
    </>
  );
}

// One person's updates as the list reads them: the newest, and how many.
interface Person {
  user: User;
  items: Status[];
  latest: Status;
  unseen: number;
}

// The picture a tap was on, for the viewer to grow out of. In a list row that is the ring round the person's photo, not the
// whole row: grown out of the row, the update came up as a circle the row's width over the rows round it.
function originOf(e: ReactMouseEvent<HTMLElement>) {
  const thumb = e.currentTarget.querySelector<HTMLElement>("[data-status-thumb]") ?? (e.currentTarget.hasAttribute("data-status-thumb") ? e.currentTarget : null);
  const el = thumb?.querySelector<HTMLElement>("[data-row-ring]") ?? thumb;
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}

// A list's heading, as a settings list has one: small, quiet, over the start of its card. It draws again only when its words
// change.
const SectionHeading = memo(function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="px-4 pb-2 text-[13px] font-semibold text-muted-foreground">
      {children}
    </h3>
  );
});

// ----- Your status -----

// My status, as a card at the top: the picture in its ring (with progress while it goes up, red if it didn't), what it says,
// and the buttons to add to it. The words and the buttons keep their labels, which the tests and screen readers use.
function MyStatusCard({
  mine,
  pending,
  now,
  onView,
  onAdd,
  onText,
}: {
  mine: Status[];
  pending: PendingStatus[];
  now: number | null;
  onView: (e: ReactMouseEvent<HTMLElement>) => void;
  onAdd: (e: ReactMouseEvent<HTMLElement>) => void;
  onText: () => void;
}) {
  const { state } = useApp();
  const { t, locale, errorText } = useI18n();
  const when = useStatusTime();
  const me = state.me;
  const failed = pending.filter((p) => p.error);
  // A network failure is worth another try; anything else (a video still too big once made smaller) says why.
  const reason = failed[0]?.error;
  const lasting = !!reason?.code && reason.code !== "network";
  const going = pending.find((p) => !p.error);
  const shown = failed[0] ?? going;
  const latest = mine[mine.length - 1];
  const percent = going ? new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(going.progress) : "";

  const subtitle = failed.length ? (
    <span className="text-(--danger)" data-status-error={reason?.code ?? "unknown"}>
      {lasting && reason ? errorText(reason) : t("status.mine.failed")}
    </span>
  ) : going ? (
    t("status.mine.sending", { percent })
  ) : mine.length ? (
    t("status.mine.summary", { count: mine.length, time: when(latest.createdAt, now) })
  ) : (
    t("status.mine.addHint")
  );
  const label = failed.length ? t("status.mine.retryLabel") : mine.length ? t("status.mine.label", { count: mine.length }) : t("status.mine.add");

  const tone = failed.length ? "failed" : going ? "sending" : mine.length ? "live" : "none";
  // No glint runs round your ring: it is there, still, each time the tab shows.
  const picture = shown ? (
    <span data-status-thumb={me.id} className="relative grid size-[56px] place-items-center overflow-hidden rounded-full bg-[#12110f]" style={shown.kind === "voice" || shown.kind === "text" ? { background: statusBackground(shown.bg ?? "") } : undefined}>
      {shown.preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={revealWhenLoaded} src={shown.preview} alt="" className="size-full object-cover" />
      ) : (
        shown.kind === "text" ? (
          <Music size={20} strokeWidth={2} className={isLightStatus(shown.bg) ? "text-[#1d1b18]" : "text-white"} />
        ) : (
          <Mic size={20} strokeWidth={2} className={isLightStatus(shown.bg) ? "text-[#1d1b18]" : "text-white"} />
        )
      )}
      {shown.error && (
        <span className="absolute inset-0 grid place-items-center bg-black/45 text-white">
          <RotateCw size={20} strokeWidth={2.2} />
        </span>
      )}
    </span>
  ) : latest ? (
    <span data-status-thumb={me.id} className="relative grid size-[56px] place-items-center overflow-hidden rounded-full">
      <UpdateThumb status={latest} size={56} />
    </span>
  ) : (
    <span data-status-thumb={me.id} className="grid place-items-center rounded-full">
      <Avatar name={me.name} hue={me.hue} photo={me.photo} size={56} />
    </span>
  );

  // Two ways to start one at the end of the card: photos or a clip, and a few words.

  const press = (e: ReactMouseEvent<HTMLElement>) => {
    if (failed.length) return failed.forEach((p) => retryStatus(p.key));
    if (mine.length) return onView(e);
    onAdd(e);
  };

  return (
    // The row is the button: its hover and press fill it edge to edge.
    // (The whole card lights under the pointer, its + included, in one solid shade of the card: lit only round the words, the
    // light stopped short of the + and read as part of a button.)
    <div className="relative flex items-center rounded-[24px] bg-card text-card-foreground shadow-[0_1px_0_rgb(31_29_26/0.06),0_8px_24px_-16px_rgb(31_29_26/0.35)] transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_7%)] has-[>button:active]:bg-[color-mix(in_oklab,var(--card),var(--foreground)_11%)]">
      <button
        type="button"
        onClick={press}
        aria-label={label}
        className="flex min-w-0 flex-1 items-center gap-3.5 rounded-[24px] px-3.5 py-3.5 text-start outline-none focus-light"
      >
        {/* Green when the newest update is for close friends, as the people it went to see it. */}
        <StoryRing tone={tone} progress={going?.progress ?? 0} close={latest?.audience === "close"} segments={mine.map(() => false)} grow>
          {picture}
        </StoryRing>
        <span className="min-w-0 flex-1">
          <span className="block text-[16px] font-semibold">{t("status.mine.title")}</span>
          {subtitle && (
            <span suppressHydrationWarning className="line-clamp-2 block text-[13px] leading-snug text-muted-foreground tabular-nums">
              {subtitle}
            </span>
          )}
        </span>
      </button>
      {/* No + on the picture here: New update, at the end of the card, is the one way to add. */}
      {failed.length > 0 && <IconButton label={t("status.mine.discard")} icon={X} tone="ghost" size="md" className="me-2" onClick={() => failed.forEach((p) => discardStatus(p.key))} />}
      {failed.length === 0 && (
        // One clear way to start: New update, which opens on words and offers a photo, voice or a collage from there.
        // A round + rather than a worded button, so My updates and its line keep the card's width in a narrow list.
        <div className="flex shrink-0 items-center pe-3">
          <IconButton label={t("status.mine.addMore")} icon={Plus} tone="glass" data-update-start="text" onClick={onText} />
        </div>
      )}
    </div>
  );
}

// The way into the archive on this device (lib/status-archive.ts), under My status, once something is kept there: the newest
// kept update as a small picture, and how many there are.
function ArchiveRow() {
  const { state } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const me = state.me.id;
  const subscribe = useCallback((cb: () => void) => subscribeArchive(me, cb), [me]);
  const all = useSyncExternalStore(subscribe, archiveSnapshot, serverArchive).items;
  // Only updates that have ended count (one still up is on your status, not in the archive: status-archive.tsx).
  const tick = useNow(60_000);
  const kept = useMemo(() => (tick === null ? [] : all.filter((u) => !isLive(u, tick))), [all, tick]);
  // It rises in only when it arrives while the page is open; coming back to Updates, it is simply there.
  const [there] = useState(() => archiveSnapshot().loaded);
  const newest = kept[0];
  if (!newest) return null;
  return (
    <motion.button
      type="button"
      initial={there ? false : { opacity: 0, transform: "translateY(6px)" }}
      animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
      transition={spring}
      onClick={() => router.push("/updates/archive")}
      aria-label={`${t("status.archive.title")}, ${t("status.archive.count", { count: kept.length })}`}
      data-archive-row
      className="flex min-h-[60px] w-full items-center gap-3.5 rounded-[22px] bg-card px-3 py-2 text-start text-card-foreground shadow-[0_1px_0_rgb(31_29_26/0.06),0_8px_24px_-16px_rgb(31_29_26/0.35)] transition-[background-color,transform] duration-150 outline-none focus-light hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_7%)] active:scale-[0.98] active:bg-[color-mix(in_oklab,var(--card),var(--foreground)_11%)]"
    >
      {/* The archive's own mark, as a settings row has one; what is in it is said under its name. */}
      <span aria-hidden className="grid size-[46px] shrink-0 place-items-center rounded-full bg-foreground/[0.06] text-foreground/80">
        <Archive size={20} strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-tight font-semibold">{t("status.archive.title")}</span>
        <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{t("status.archive.count", { count: kept.length })}</span>
      </span>
      <ChevronRight size={18} aria-hidden className="shrink-0 text-muted-foreground/70 rtl:-scale-x-100" />
    </motion.button>
  );
}

// ----- Someone else -----

// One person's card, large, as a story on an iPhone's Today page: their newest update filling it edge to edge, a mark along the
// top for each of their updates (white while to see, dim once seen), who and when under the marks, and what they wrote on it
// across the foot in large type. Tapping it opens their updates, the viewer growing out of the card; holding it (or a
// right-click, or its … button) gives its menu. It draws again only when what it shows changes (their updates, how each is
// seen, the minute), so a long list stays quick.
const StoryCard = memo(
  function StoryCard({
    ref,
    section,
    index = 0,
    person,
    now,
    seenKey,
    onOpen,
    onMenu,
  }: {
    // From AnimatePresence, so a card that leaves can be taken out of the list while it fades (popLayout).
    ref?: Ref<HTMLDivElement>;
    section: "recent" | "seen";
    // Its place in the list: the cards rise in one after another when the page first shows.
    index?: number;
    person: Person;
    now: number | null;
    // Whether each update shows as seen, one digit each.
    seenKey: string;
    onOpen: (section: "recent" | "seen", personId: Id, e: ReactMouseEvent<HTMLElement>) => void;
    onMenu: (personId: Id, anchor: { x: number; y: number } | null) => void;
  }) {
    const { t, dir } = useI18n();
    const when = useStatusTime();
    const { user, latest: s, items } = person;
    const what = describeStatus(s, t);
    const plain = items.length > 1 ? t("status.tile.labelMany", { name: user.name, what, count: items.length }) : t("status.tile.label", { name: user.name, what });
    const label = s.audience === "close" ? t("status.tile.closeLabel", { label: plain }) : plain;
    const caption = s.kind !== "text" ? s.meta?.caption : undefined;
    const close = s.audience === "close";
    // How wide the card is drawn, for the words of a text update to be set to fit it: a phone's card spans the screen, a
    // computer's is one of three across.
    const wide = useIsSplit() ? 250 : 360;
    // Held under a finger, the card presses in a little, then lifts over the page with its menu (ActionMenu's preview).
    // Lifting the finger after a hold opens nothing.
    const hold = useRef<{ x: number; y: number; timer: number } | null>(null);
    const held = useRef(false);
    const [pressing, setPressing] = useState(false);
    const [entered, setEntered] = useState(false);
    const endHold = () => {
      if (hold.current) window.clearTimeout(hold.current.timer);
      hold.current = null;
      setPressing(false);
    };
    return (
      <motion.div
        ref={ref}
        data-flip={user.id}
        onPointerDown={(e) => {
          held.current = false;
          if (e.pointerType === "mouse") return;
          endHold();
          setPressing(true);
          hold.current = {
            x: e.clientX,
            y: e.clientY,
            timer: window.setTimeout(() => {
              held.current = true;
              hold.current = null;
              setPressing(false);
              haptic("light");
              swallowNextClick();
              onMenu(user.id, null);
            }, 440),
          };
        }}
        onPointerMove={(e) => {
          const h = hold.current;
          if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 8) endHold();
        }}
        onPointerUp={endHold}
        onPointerCancel={endHold}
        onPointerLeave={endHold}
        initial={{ opacity: 0, transform: "translateY(14px) scale(0.98)" }}
        // The stagger is for the cards' first rise only; a press after answers at once.
        animate={{ opacity: 1, transform: pressing ? "translateY(0px) scale(0.97)" : "translateY(0px) scale(1)", transition: { ...spring, delay: entered ? 0 : Math.min(index, 5) * 0.045 } }}
        onAnimationComplete={() => setEntered(true)}
        exit={{ opacity: 0, transform: "translateY(0px) scale(0.96)" }}
        transition={spring}
        className="group/card relative w-full"
        onContextMenu={(e) => {
          e.preventDefault();
          if (held.current) return;
          endHold();
          onMenu(user.id, { x: e.clientX, y: e.clientY });
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            if (held.current) {
              held.current = false;
              return;
            }
            onOpen(section, user.id, e);
          }}
          aria-label={label}
          data-status-thumb={user.id}
          className={cn(
            "relative block aspect-[4/5] max-h-[min(66dvh,560px)] w-full overflow-hidden rounded-[28px] bg-[#12110f] text-start text-white outline-none focus-light",
            "shadow-[0_0_0_0.5px_rgb(0_0_0/0.06),0_2px_6px_rgb(31_29_26/0.08),0_28px_56px_-30px_rgb(31_29_26/0.6)]",
            // Under a pointer the card rises a little and its picture drifts larger inside the frame; a press sets it down.
            "transition-[translate,box-shadow] duration-300 ease-out pointer-fine:group-hover/card:-translate-y-[3px] pointer-fine:group-hover/card:shadow-[0_0_0_0.5px_rgb(0_0_0/0.06),0_4px_10px_rgb(31_29_26/0.1),0_36px_64px_-30px_rgb(31_29_26/0.68)]",
          )}
        >
          <span className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] pointer-fine:group-hover/card:scale-[1.035]">
            <UpdateThumb status={s} size={wide} play />
          </span>
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/55 via-black/20 to-transparent" />
          {caption && <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-black/80 via-black/35 to-transparent" />}

          <span className="absolute inset-x-0 top-0 flex flex-col gap-3 px-4 pt-3.5">
            <span aria-hidden className="flex gap-1">
              {items.map((it, i) => (
                // A close friends update's mark is green, dimmer once seen.
                <span key={it.id} className={cn("h-[3px] flex-1 rounded-full", it.audience === "close" ? (seenKey[i] === "1" ? "bg-(--close-ring-a)/45" : "bg-(--close-ring-a)") : seenKey[i] === "1" ? "bg-white/40" : "bg-white")} />
              ))}
            </span>
            <span className="flex min-w-0 items-center gap-2.5 pe-11">
              {/* Their picture in a white ring; for close friends a green one, with the mark on it. */}
              <span className={cn("relative shrink-0 rounded-full p-[2px]", close ? "[background:linear-gradient(135deg,var(--close-ring-a),var(--close-ring-b))]" : "bg-white/90")} data-close-friends={close ? "" : undefined}>
                <Avatar name={user.name} hue={user.hue} photo={user.photo} size={34} />
                {close && <CloseMark size={15} className="absolute -end-1 -bottom-1 shadow-[0_0_0_2px_rgb(0_0_0/0.35)]" />}
              </span>
              <span className="min-w-0 flex-1 [text-shadow:0_1px_6px_rgb(0_0_0/0.35)]">
                <span className="block truncate text-[16px] leading-tight font-semibold tracking-[-0.012em]">{user.name}</span>
                <span suppressHydrationWarning className="mt-0.5 block truncate text-[13px] leading-tight text-white/80">
                  {when(s.createdAt, now)}
                </span>
              </span>
            </span>
          </span>

          {caption && (
            <span dir="auto" className="absolute inset-x-0 bottom-0 line-clamp-3 px-5 pb-5 text-[21px] leading-[1.22] font-semibold tracking-[-0.016em] [text-shadow:0_1px_12px_rgb(0_0_0/0.45)]">
              {caption}
            </span>
          )}
        </button>
        <button
          type="button"
          aria-label={t("status.tile.more", { name: user.name })}
          title={t("status.tile.more", { name: user.name })}
          aria-haspopup="menu"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onMenu(user.id, { x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
          }}
          className="hit-area absolute end-3 top-[27px] z-10 grid size-9 place-items-center rounded-full bg-black/30 text-white backdrop-blur-md transition-[background-color] duration-150 hover:bg-black/50 active:scale-[0.92] focus-light"
        >
          <MoreHorizontal size={19} />
        </button>
      </motion.div>
    );
  },
  (a, b) =>
    a.ref === b.ref &&
    a.index === b.index &&
    a.section === b.section &&
    a.now === b.now &&
    a.seenKey === b.seenKey &&
    a.onOpen === b.onOpen &&
    a.onMenu === b.onMenu &&
    a.person.user.id === b.person.user.id &&
    a.person.user.name === b.person.user.name &&
    a.person.user.photo === b.person.user.photo &&
    a.person.user.hue === b.person.user.hue &&
    a.person.unseen === b.person.unseen &&
    a.person.items.length === b.person.items.length &&
    a.person.items.every((s, i) => s === b.person.items[i]),
);

// A person in a plain row: the ones with something new (their ring lit), the ones seen already (the ring faint), each with their
// newest update small at the end; and the ones muted (quieter still, folded away). Holding one (or a right-click) gives its
// menu; on a computer a … at the end of the row gives it too.
const PersonRow = memo(
  function PersonRow({ ref, section, person, pieces, now, onOpen, onMenu }: { ref?: Ref<HTMLLIElement>; section: "recent" | "seen" | "quiet"; person: Person; pieces: string; now: number | null; onOpen: (section: "recent" | "seen" | "quiet", personId: Id, e: ReactMouseEvent<HTMLElement>) => void; onMenu: (personId: Id, anchor: { x: number; y: number } | null) => void }) {
    const { t, dir } = useI18n();
    const when = useStatusTime();
    const { user, latest: s, items } = person;
    const what = describeStatus(s, t);
    const plain = items.length > 1 ? t("status.tile.labelMany", { name: user.name, what, count: items.length }) : t("status.tile.label", { name: user.name, what });
    const close = s.audience === "close";
    const label = close && section === "recent" ? t("status.tile.closeLabel", { label: plain }) : plain;
    const muted = section === "quiet";
    const hold = useRef<{ x: number; y: number; timer: number } | null>(null);
    const held = useRef(false);
    const endHold = () => {
      if (hold.current) window.clearTimeout(hold.current.timer);
      hold.current = null;
    };
    return (
      <motion.li
        ref={ref}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={spring}
        data-flip={user.id}
        className="group flex items-center gap-1 pe-1 select-none [-webkit-touch-callout:none] split:pe-2"
        onPointerDown={(e) => {
          held.current = false;
          if (e.pointerType === "mouse") return;
          endHold();
          hold.current = {
            x: e.clientX,
            y: e.clientY,
            timer: window.setTimeout(() => {
              held.current = true;
              hold.current = null;
              haptic("light");
              swallowNextClick();
              onMenu(user.id, null);
            }, 440),
          };
        }}
        onPointerMove={(e) => {
          const h = hold.current;
          if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 8) endHold();
        }}
        onPointerUp={endHold}
        onPointerCancel={endHold}
        onPointerLeave={endHold}
        onContextMenu={(e) => {
          e.preventDefault();
          if (held.current) return;
          endHold();
          onMenu(user.id, { x: e.clientX, y: e.clientY });
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            if (held.current) {
              held.current = false;
              return;
            }
            onOpen(section, user.id, e);
          }}
          aria-label={label}
          data-status-thumb={user.id}
          data-glide-row=""
          className="flex min-h-[68px] min-w-0 flex-1 items-center gap-3 px-3.5 py-2.5 text-start transition-[background-color] duration-[260ms] ease-out outline-none focus-light hover:bg-foreground/[0.065] hover:duration-100 active:bg-foreground/[0.08] active:duration-0"
        >
          <span data-row-ring="" className={cn("shrink-0", muted && "opacity-60")}>
            <StoryRing tone={section === "recent" ? "live" : section === "seen" ? "seen" : "none"} close={close} segments={section === "quiet" ? undefined : [...pieces].map((c) => c === "1")}>
              <Avatar name={user.name} hue={user.hue} photo={user.photo} size={44} />
            </StoryRing>
          </span>
          <span className={cn("min-w-0 flex-1", muted && "opacity-70")}>
            <span className="block truncate text-[15.5px] leading-tight font-semibold tracking-[-0.01em]">{user.name}</span>
            <span suppressHydrationWarning className="mt-0.5 block truncate text-[13px] text-muted-foreground tabular-nums">
              {when(s.createdAt, now)}
            </span>
          </span>
          {!muted && (
            // Their newest update, small: enough to know which one it was.
            <span aria-hidden className={cn("relative h-[52px] w-[34px] shrink-0 overflow-hidden rounded-[9px] bg-[#12110f] shadow-[0_1px_2px_rgb(0_0_0/0.12)]", section === "seen" && "opacity-80")}>
              <UpdateThumb status={s} size={52} />
            </span>
          )}
        </button>
        <button
          type="button"
          aria-label={t("status.tile.more", { name: user.name })}
          title={t("status.tile.more", { name: user.name })}
          aria-haspopup="menu"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onMenu(user.id, { x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
          }}
          className="hit-area relative hidden size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,opacity] duration-fast hover:bg-foreground/[0.07] hover:text-foreground split:grid"
        >
          <MoreHorizontal size={19} />
        </button>
      </motion.li>
    );
  },
  (a, b) => a.ref === b.ref && a.section === b.section && a.now === b.now && a.onOpen === b.onOpen && a.onMenu === b.onMenu && a.person.user.id === b.person.user.id && a.person.user.name === b.person.user.name && a.person.user.photo === b.person.user.photo && a.person.latest === b.person.latest && a.person.items.length === b.person.items.length && a.person.items.every((s, i) => s === b.person.items[i]),
);
