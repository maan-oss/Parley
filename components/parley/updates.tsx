"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { answered } from "@/lib/i18n/errors";
import { AnimatePresence } from "motion/react";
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
import { Avatar, Empty, FlipList, IconButton, ActionMenu, PageTitle, spring, useIsSplit, useNow, revealWhenLoaded } from "./ui";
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
import { discardStatus, retryStatus, usePendingStatuses, type PendingStatus } from "./status-pending";
import type { VoiceTake } from "./status-voice";
import { CloseMark, UpdateThumb, useStatusTime } from "./status-bits";
import { ShareChoiceProvider } from "./status-share";
import { whenIdle } from "./lazy";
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
const StatusViewer = dynamic(() => loadViewer().then((m) => m.StatusViewer), { ssr: false });
const TextComposer = dynamic(() => loadComposer().then((m) => m.TextComposer), { ssr: false });
const PhotoComposer = dynamic(() => loadComposer().then((m) => m.PhotoComposer), { ssr: false });
const VideoComposer = dynamic(() => loadComposer().then((m) => m.VideoComposer), { ssr: false });
const VoiceComposer = dynamic(() => import("./status-voice").then((m) => m.VoiceComposer), { ssr: false });
const CollageComposer = dynamic(() => import("./status-collage").then((m) => m.CollageComposer), { ssr: false });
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
  const { t } = useI18n();
  const router = useRouter();
  const now = useNow(30_000);
  const pending = usePendingStatuses();
  const [compose, setCompose] = useState<Compose>(null);
  const [viewing, setViewing] = useState<Viewing | null>(null);
  const [snap, setSnap] = useState<Snapshot | null>(null);
  useEffect(() => whenIdle(() => Promise.all([loadViewer(), warmComposers()]), 1200), []);
  const [menu, setMenu] = useState<{ person: Person; anchor: { x: number; y: number } | null } | null>(null);
  const [showMuted, setShowMuted] = useState(false);
  const meId = state.me.id;
  const railRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef<HTMLUListElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  // A phone (or any window too narrow to split) shows updates as WhatsApp does; a computer, as large cards (below).
  const split = useIsSplit();
  // Which ends of the phone's row have more cards past them; each such edge fades softly into the page.
  const [edges, setEdges] = useState({ start: false, end: false });
  useEffect(() => {
    const el = strip.current;
    if (split || !el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const at = Math.abs(el.scrollLeft);
      const start = at > 4;
      const end = at + el.clientWidth < el.scrollWidth - 4;
      setEdges((e) => (e.start === start && e.end === end ? e : { start, end }));
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    const ro = new ResizeObserver(soon);
    ro.observe(el);
    for (const child of el.children) ro.observe(child);
    el.addEventListener("scroll", soon, { passive: true });
    soon();
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      el.removeEventListener("scroll", soon);
    };
  }, [split]);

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
  const media = useFileInput(`image/*,${STATUS_VIDEO_TYPES.join(",")}`, true, (files) => void choose([...files]));
  // The text composer's Photo and Video: photos (several make a collage), or one clip.
  const photos = useFileInput("image/*", true, (files) => void choose([...files]));
  const videos = useFileInput(STATUS_VIDEO_TYPES.join(","), false, (files) => void choose([...files]));
  // A photo or clip closed without sharing goes back to the words it was picked over, if any.
  const closeMedia = (from: TextStart | undefined, sent?: boolean) => setCompose(from && !sent ? { mode: "text", start: from } : null);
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
    if (compose === "text" || story) {
      asked.current = true;
      router.replace("/updates");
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
  const feed = (section: Person[]) => (
    <div ref={railRef} className="relative grid grid-cols-1 gap-4 split:grid-cols-[repeat(auto-fill,minmax(232px,1fr))] split:gap-5">
      <FlipList box={railRef} order={section.map((p) => p.user.id).join(",")}>
        <AnimatePresence initial={false} mode="popLayout">
          {section.map((p, i) => (
            <StoryCard key={p.user.id} section="recent" index={i} person={p} now={now} seenKey={p.items.map((s) => (shownSeen(s) ? "1" : "0")).join("")} onOpen={open} onMenu={openMenu} />
          ))}
        </AnimatePresence>
      </FlipList>
    </div>
  );

  // The phone's title row: a camera for a photo or video update, and … for the rest, as WhatsApp's bar has them. (A
  // computer's title row is drawn with its two panes, below.)
  const title = (
    <div className="mx-auto w-full max-w-[400px]">
      <PageTitle
        className="md:px-0"
        title={t("chats.nav.updates")}
        trailing={
          <div className="flex items-center gap-2">
            <IconButton label={t("status.compose.photoOrVideo")} icon={Camera} tone="bar" onClick={() => media.open()} />
            <IconButton
              label={t("common.more")}
              icon={MoreHorizontal}
              tone="bar"
              aria-haspopup="menu"
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setPageMenu({ x: r.right - 264, y: r.bottom + 6 });
              }}
            />
          </div>
        }
      />
    </div>
  );


  // On a phone, as WhatsApp lays out its updates: one row of small cards that runs off the edge of the screen, your own
  // first (to add one, or to watch yours), then each person with something new, then the ones already seen, their ring
  // grey. Muted people are folded away under the row. Holding a card (or a right-click) gives its menu.
  const tile = (p: Person, section: "recent" | "seen" | "quiet") => (
    <StatusTile key={p.user.id} section={section} person={p} now={now} seenKey={p.items.map((s) => (shownSeen(s) ? "1" : "0")).join("")} onOpen={open} onMenu={openMenu} />
  );
  const phonePage = (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 pb-6">
      {/* Nobody's updates yet: your own card at full width, rather than one small card alone at the start of an empty row. With
          channels under it (or your own updates in the card) the page isn't empty, so a quiet line says so, as WhatsApp's
          page does, rather than an empty screen's picture; only a page with nothing else on it has the picture. */}
      {people.length === 0 ? (
        <section aria-label={t("status.recent")} className="flex flex-col gap-1 px-4">
          <MyStatusCard mine={mine} pending={pending} now={now} onView={openMine} onAdd={addFirst} onText={() => setCompose({ mode: "text" })} />
          {channelsOff && mine.length === 0 ? (
            <Empty tight icon={CircleDashed} art="updates" title={t("status.empty.title")} text={t("status.empty.text")} className="py-6" />
          ) : (
            <p className="px-1 pt-2 pb-1 text-[13.5px] leading-snug text-muted-foreground">{t("status.empty.title")}</p>
          )}
        </section>
      ) : (
      <section aria-label={t("status.recent")} className="relative">
        <span aria-hidden className={cn("pointer-events-none absolute inset-y-0 start-0 z-10 w-6 bg-gradient-to-r from-background to-transparent transition-opacity duration-300 rtl:bg-gradient-to-l", edges.start ? "opacity-100" : "opacity-0")} />
        <span aria-hidden className={cn("pointer-events-none absolute inset-y-0 end-0 z-10 w-10 bg-gradient-to-l from-background to-transparent transition-opacity duration-300 rtl:bg-gradient-to-r", edges.end ? "opacity-100" : "opacity-0")} />
        <div ref={strip} className="no-scrollbar relative flex snap-x gap-2.5 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 py-1 md:px-0">
          <FlipList box={strip} order={["me", ...recent.map((p) => p.user.id), ...seen.map((p) => p.user.id)].join(",")}>
            <MyStatusCard tile mine={mine} pending={pending} now={now} onView={openMine} onAdd={addFirst} onText={() => setCompose({ mode: "text" })} />
            <AnimatePresence initial={false} mode="popLayout">
              {recent.map((p) => tile(p, "recent"))}
              {seen.map((p) => tile(p, "seen"))}
            </AnimatePresence>
          </FlipList>
        </div>
      </section>
      )}

      {quiet.length > 0 && (
        <section className="flex flex-col gap-1">
          <button type="button" aria-expanded={showMuted} onClick={() => setShowMuted((v) => !v)} className="flex w-full items-center gap-2 px-5 py-2 text-start transition-colors hover:text-foreground md:px-1">
            <span className="flex-1 text-[13px] font-semibold text-muted-foreground">{t("status.muted")}</span>
            <span className="text-[13px] font-medium text-muted-foreground tabular-nums">{quiet.length}</span>
            <ChevronDown size={16} aria-hidden className={cn("text-muted-foreground transition-transform duration-300", showMuted && "rotate-180")} />
          </button>
          <AnimatePresence initial={false}>
            {showMuted && (
              <motion.div key="muted" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden">
                <div className="no-scrollbar flex gap-2.5 overflow-x-auto overscroll-x-contain px-4 py-1 md:px-0">
                  <AnimatePresence initial={false}>{quiet.map((p) => tile(p, "quiet"))}</AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      )}

      <div className="flex flex-col gap-3 px-4 empty:hidden md:px-0">
        <ScheduledUpdates mine={mine} />
        <ArchiveRow />
      </div>

      <ChannelsShelf />

    </div>
  );

  return (
    <>
      {split ? (
        // On a computer Updates is two panes, as every tab is: down the side your own updates (with what's booked and the
        // archive), the people already seen and the muted ones, under the same title row as Chats; beside them the people
        // with something new, as large cards. With nothing new, that side rests as every tab's does (pane-rest.tsx), and with
        // nobody's updates at all the picture sits in the list, as every tab's empty list has it.
        <div className="flex min-h-0 min-w-0 flex-1">
          <div className="flex min-h-0 w-(--pane-w,360px) shrink-0 flex-col border-e border-foreground/[0.07] bg-surface">
            <PageTitle
              title={t("chats.nav.updates")}
              trailing={
                <>
                  <IconButton label={t("status.privacyButton")} icon={Lock} tone="bar" onClick={() => setPrivacyOpen(true)} />
                  <IconButton label={t("status.compose.photoOrVideo")} icon={Camera} tone="bar" onClick={() => media.open()} />
                </>
              }
            />
            <ScrollPage>
              {media.input}
              {photos.input}
              {videos.input}
              {layoutPicker.input}
              <div ref={pageRef} className="flex flex-col gap-6 px-4 pb-6 md:px-6">
                {/* When someone moves (seen, muted, new), the sections below them glide to their new places with them. */}
                <FlipList box={pageRef} order={[seen.map((p) => p.user.id).join(","), quiet.map((p) => p.user.id).join(","), showMuted ? "open" : "", people.length === 0 ? "empty" : ""].join("|")}>
                  <div data-flip="me" className="flex flex-col gap-3">
                    <MyStatusCard mine={mine} pending={pending} now={now} onView={openMine} onAdd={addFirst} onText={() => setCompose({ mode: "text" })} />
                    <ScheduledUpdates mine={mine} />
                    <ArchiveRow />
                  </div>

                  {seen.length > 0 && (
                    <section data-flip="seen" aria-labelledby="updates-viewed" className="flex flex-col">
                      <SectionHeading id="updates-viewed">{t("status.viewed")}</SectionHeading>
                      {/* Seen, they step back: one quiet list in a card, the newest update small at the end of each row. */}
                      <ul ref={seenRef} role="list" className="inset-rows relative overflow-hidden rounded-[22px] bg-card text-card-foreground shadow-[0_1px_0_rgb(31_29_26/0.06),0_8px_24px_-16px_rgb(31_29_26/0.35)]">
                        <FlipList box={seenRef} order={seen.map((p) => p.user.id).join(",")}>
                          <AnimatePresence initial={false} mode="popLayout">
                            {seen.map((p) => (
                              <PersonRow key={p.user.id} section="seen" person={p} now={now} onOpen={open} onMenu={openMenu} />
                            ))}
                          </AnimatePresence>
                        </FlipList>
                      </ul>
                    </section>
                  )}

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
                          <motion.ul key="muted" role="list" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="flex flex-col overflow-hidden">
                            <AnimatePresence initial={false}>
                              {quiet.map((p) => (
                                <PersonRow key={p.user.id} section="quiet" person={p} now={now} onOpen={open} onMenu={openMenu} />
                              ))}
                            </AnimatePresence>
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </section>
                  )}

                  {/* The action is My updates above, so the picture carries no button of its own. */}
                  {people.length === 0 && (
                    <div data-flip="empty">
                      <Empty icon={CircleDashed} art="updates" title={t("status.empty.title")} text={t("status.empty.text")} className="px-2" />
                    </div>
                  )}
                </FlipList>
              </div>
            </ScrollPage>
          </div>
          <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            {recent.length > 0 ? (
              <ScrollPage>
                {/* The new ones, under a heading on the line the list's first row starts on. */}
                <section aria-labelledby="updates-recent" className="px-6 pt-6 pb-8">
                  <h2 id="updates-recent" className="pb-4 text-[13px] font-semibold text-muted-foreground">
                    {t("status.recent")}
                  </h2>
                  {feed(recent)}
                </section>
              </ScrollPage>
            ) : (
              <PaneRest />
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Statuses is a tab now, so its header is the same title row as Chats and Calls, not a step in from somewhere. The
              title sits where every tab's title sits, so switching tabs never moves it. */}
          {title}
          <ScrollPage>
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

      {/* The phone's … at the top: who sees your updates, and a new channel. */}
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

// The picture a tap was on, for the viewer to grow out of.
function originOf(e: ReactMouseEvent<HTMLElement>) {
  const el = e.currentTarget.querySelector<HTMLElement>("[data-status-thumb]") ?? (e.currentTarget.hasAttribute("data-status-thumb") ? e.currentTarget : null);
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
  tile = false,
  mine,
  pending,
  now,
  onView,
  onAdd,
  onText,
}: {
  // The phone's form: a card at the start of the row of updates, as WhatsApp's own card.
  tile?: boolean;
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

  if (tile) {
    // Behind it: what you're sending, else your newest update, else your own picture; with none of them, a quiet card.
    const back = shown?.preview ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img ref={revealWhenLoaded} src={shown.preview} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
    ) : latest ? (
      <UpdateThumb status={latest} size={104} />
    ) : me.photo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img ref={revealWhenLoaded} src={me.photo} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
    ) : null;
    return (
      <div data-flip="me" className="relative h-[178px] w-[106px] shrink-0 snap-start">
        <button
          type="button"
          onClick={press}
          aria-label={label}
          className={cn(
            "relative block size-full overflow-hidden rounded-[16px] text-start outline-none focus-light active:scale-[0.96]",
            back ? "bg-[#12110f] text-white" : "bg-foreground/[0.06] text-foreground",
          )}
        >
          <span data-status-thumb={me.id} className="absolute inset-0">
            {back}
          </span>
          {back && <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 to-transparent" />}
          {/* Your picture up in the corner, big enough to know at a glance, with the + tucked on its edge. */}
          <span className="absolute start-1.5 top-1.5">
            <StoryRing tone={tone} progress={going?.progress ?? 0} close={latest?.audience === "close"}>
              <Avatar name={me.name} hue={me.hue} photo={me.photo} size={40} />
            </StoryRing>
          </span>
          <span className="absolute inset-x-2.5 bottom-2.5 flex flex-col gap-0.5">
            <span className="line-clamp-2 text-[13px] leading-tight font-semibold">{mine.length || going || failed.length ? t("status.mine.title") : t("status.mine.addMore")}</span>
            {(failed.length > 0 || going) && (
              <span className={cn("truncate text-[11.5px] leading-tight", back ? "text-white/80" : "text-muted-foreground")}>{subtitle}</span>
            )}
          </span>
        </button>
        {/* The + adds another update: it sits on your picture, beside the card's button, so both are real buttons. */}
        <motion.button
          type="button"
          aria-label={t("status.mine.addMore")}
          title={t("status.mine.addMore")}
          onClick={onText}
          whileTap={{ scale: 0.86 }}
          className="metal hit-area absolute start-[41px] top-[41px] grid size-[17px] place-items-center rounded-full ring-[2px] ring-background"
        >
          <Plus size={11} strokeWidth={2.9} />
        </motion.button>
      </div>
    );
  }

  return (
    // The row is the button: its hover and press fill it edge to edge.
    <div className="relative flex items-center rounded-[24px] bg-card text-card-foreground shadow-[0_1px_0_rgb(31_29_26/0.06),0_8px_24px_-16px_rgb(31_29_26/0.35)]">
      <button
        type="button"
        onClick={press}
        aria-label={label}
        className="flex min-w-0 flex-1 items-center gap-3.5 rounded-[24px] px-3.5 py-3.5 text-start transition-colors outline-none focus-light hover:bg-foreground/[0.04] active:bg-foreground/[0.06]"
      >
        {/* Green when the newest update is for close friends, as the people it went to see it. */}
        <StoryRing tone={tone} progress={going?.progress ?? 0} close={latest?.audience === "close"}>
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
  const kept = useSyncExternalStore(subscribe, archiveSnapshot, serverArchive).items;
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
      aria-label={t("status.archive.open", { count: kept.length })}
      data-archive-row
      className="flex min-h-[60px] w-full items-center gap-3.5 rounded-[22px] bg-card px-3 py-2 text-start text-card-foreground shadow-[0_1px_0_rgb(31_29_26/0.06),0_8px_24px_-16px_rgb(31_29_26/0.35)] transition-[background-color,transform] duration-150 outline-none focus-light hover:bg-[color-mix(in_oklab,var(--card),var(--foreground)_3%)] active:scale-[0.98]"
    >
      {/* The archive's own mark, as a settings row has one; what is in it is said under its name. */}
      <span aria-hidden className="grid size-[46px] shrink-0 place-items-center rounded-full bg-foreground/[0.06] text-foreground/80">
        <Archive size={20} strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-tight font-semibold">{t("status.archive.title")}</span>
        <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{t("status.archive.rowSub", { count: kept.length })}</span>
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

// A person's card in the phone's row, as WhatsApp draws one: their newest update filling a small card the shape of a phone,
// their picture in a ring at the top (white while there is something to see, faint once seen, green for close friends) and
// their name at the foot. Tapping it opens their updates, growing out of the card; holding it (or a right-click) gives its
// menu. Muted people's cards are dimmer.
const StatusTile = memo(
  function StatusTile({
    ref,
    section,
    person,
    now,
    seenKey,
    onOpen,
    onMenu,
  }: {
    // From AnimatePresence, so a card that leaves can be taken out of the row while it fades (popLayout).
    ref?: Ref<HTMLDivElement>;
    section: "recent" | "seen" | "quiet";
    person: Person;
    now: number | null;
    seenKey: string;
    onOpen: (section: "recent" | "seen" | "quiet", personId: Id, e: ReactMouseEvent<HTMLElement>) => void;
    onMenu: (personId: Id, anchor: { x: number; y: number } | null) => void;
  }) {
    const { t } = useI18n();
    const when = useStatusTime();
    const { user, latest: s, items } = person;
    const what = describeStatus(s, t);
    const plain = items.length > 1 ? t("status.tile.labelMany", { name: user.name, what, count: items.length }) : t("status.tile.label", { name: user.name, what });
    const label = s.audience === "close" ? t("status.tile.closeLabel", { label: plain }) : plain;
    const seen = !seenKey.includes("0");
    const close = s.audience === "close";
    const hold = useRef<{ x: number; y: number; timer: number } | null>(null);
    const held = useRef(false);
    const [pressing, setPressing] = useState(false);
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
        onContextMenu={(e) => {
          e.preventDefault();
          if (held.current) return;
          endHold();
          onMenu(user.id, { x: e.clientX, y: e.clientY });
        }}
        initial={{ opacity: 0, transform: "scale(0.94)" }}
        animate={{ opacity: section === "quiet" ? 0.6 : 1, transform: pressing ? "scale(0.96)" : "scale(1)" }}
        exit={{ opacity: 0, transform: "scale(0.94)" }}
        transition={spring}
        className="relative h-[178px] w-[106px] shrink-0 snap-start select-none [-webkit-touch-callout:none]"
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
          className="relative block size-full overflow-hidden rounded-[16px] bg-[#12110f] text-start text-white outline-none focus-light"
        >
          <UpdateThumb status={s} size={106} />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-black/40 to-transparent" />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
          <span aria-hidden data-close-friends={close ? "" : undefined} data-seen={seen ? "" : undefined} className="absolute inset-x-2 top-2 flex gap-[3px]">
            {items.slice(-12).map((item, i, all) => {
              const fresh = seenKey[seenKey.length - all.length + i] === "0";
              return (
                <span
                  key={item.id}
                  className={cn("h-[3px] min-w-0 flex-1 rounded-full transition-[background-color,opacity] duration-500", fresh ? "opacity-100" : "opacity-40")}
                  style={{ background: close && fresh ? "linear-gradient(90deg, var(--close-ring-a), var(--close-ring-b))" : "#fff" }}
                />
              );
            })}
          </span>
          {/* Who, small under the bars, clear of a text update's words in the middle of the card. */}
          <span className="absolute start-2 top-[15px] rounded-full p-[1.5px]" style={{ background: close ? "linear-gradient(135deg, var(--close-ring-a), var(--close-ring-b))" : "rgb(255 255 255 / 0.85)" }}>
            <Avatar name={user.name} hue={user.hue} photo={user.photo} size={26} />
          </span>
          <span className="absolute inset-x-2.5 bottom-2.5 flex flex-col">
            <span className="flex w-full min-w-0 flex-col [text-shadow:0_1px_6px_rgb(0_0_0/0.4)]">
              <span className="line-clamp-2 text-[13px] leading-tight font-semibold">{user.name}</span>
              {now !== null && <span className="mt-0.5 truncate text-[11.5px] leading-tight text-white/75 tabular-nums">{when(s.createdAt, now, true)}</span>}
            </span>
          </span>
        </button>
      </motion.div>
    );
  },
  (a, b) =>
    a.ref === b.ref &&
    a.section === b.section &&
    a.now === b.now &&
    a.seenKey === b.seenKey &&
    a.onOpen === b.onOpen &&
    a.onMenu === b.onMenu &&
    a.person.user.id === b.person.user.id &&
    a.person.user.name === b.person.user.name &&
    a.person.user.photo === b.person.user.photo &&
    a.person.items.length === b.person.items.length &&
    a.person.items.every((s, i) => s === b.person.items[i]),
);

// A person in a plain row: the ones seen already (in their card, the newest update small at the end), and the ones muted
// (quieter still, folded away). Still openable, with the same menu.
const PersonRow = memo(
  function PersonRow({ ref, section, person, now, onOpen, onMenu }: { ref?: Ref<HTMLLIElement>; section: "seen" | "quiet"; person: Person; now: number | null; onOpen: (section: "seen" | "quiet", personId: Id, e: ReactMouseEvent<HTMLElement>) => void; onMenu: (personId: Id, anchor: { x: number; y: number } | null) => void }) {
    const { t, dir } = useI18n();
    const when = useStatusTime();
    const { user, latest: s, items } = person;
    const label = items.length > 1 ? t("status.tile.labelMany", { name: user.name, what: describeStatus(s, t), count: items.length }) : t("status.tile.label", { name: user.name, what: describeStatus(s, t) });
    const muted = section === "quiet";
    return (
      <motion.li
        ref={ref}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={spring}
        data-flip={user.id}
        className={cn("group flex items-center gap-1 select-none [-webkit-touch-callout:none]", !muted && "pe-2")}
        onContextMenu={(e) => {
          e.preventDefault();
          onMenu(user.id, { x: e.clientX, y: e.clientY });
        }}
      >
        <button
          type="button"
          onClick={(e) => onOpen(section, user.id, e)}
          aria-label={label}
          data-status-thumb={user.id}
          className={cn(
            "flex min-w-0 flex-1 items-center gap-3 text-start transition-[background-color] duration-[260ms] ease-out outline-none focus-light hover:bg-foreground/[0.04] hover:duration-100 active:bg-foreground/[0.08] active:duration-0",
            muted ? "rounded-2xl px-2 py-2" : "min-h-[64px] px-3.5 py-2.5",
          )}
        >
          <span data-row-avatar="" className={muted ? "opacity-60" : "rounded-full p-[2px] ring-[1.5px] ring-foreground/15"}>
            <Avatar name={user.name} hue={user.hue} photo={user.photo} size={muted ? 46 : 42} />
          </span>
          <span className={cn("min-w-0 flex-1", muted && "opacity-70")}>
            <span className="block truncate text-[15.5px] leading-tight font-semibold tracking-[-0.01em]">{user.name}</span>
            <span suppressHydrationWarning className="mt-0.5 block truncate text-[13px] text-muted-foreground">
              {when(s.createdAt, now)}
            </span>
          </span>
          {!muted && (
            // Their newest update, small: enough to know which one it was.
            <span aria-hidden className="relative h-[52px] w-[34px] shrink-0 overflow-hidden rounded-[9px] bg-[#12110f] shadow-[0_1px_2px_rgb(0_0_0/0.12)]">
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
          className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color,opacity] duration-fast hover:bg-foreground/[0.07] hover:text-foreground"
        >
          <MoreHorizontal size={19} />
        </button>
      </motion.li>
    );
  },
  (a, b) => a.ref === b.ref && a.section === b.section && a.now === b.now && a.person.user.id === b.person.user.id && a.person.latest === b.person.latest && a.person.items.length === b.person.items.length && a.person.items.every((s, i) => s === b.person.items[i]),
);
