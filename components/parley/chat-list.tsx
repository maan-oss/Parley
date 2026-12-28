"use client";

import { noteUnreadAtOpen } from "@/lib/unread-at-open";
import { usePathname } from "next/navigation";
import { lastShown } from "@/lib/pins";
import Link from "next/link";
import { haptic } from "@/lib/haptics";
import { useAppRouter } from "./app-nav";
import { drawingFromDevice } from "./first-draw";
import { AnimatePresence, useMotionValue, useTransform, type PanInfo } from "motion/react";
import { KeptPresence } from "./kept-presence";
import * as motion from "motion/react-m";
import { springTo } from "./motion-lazy";
import { useSlidingPill } from "./sliding-pill";
import { memo, startTransition, useCallback, useDeferredValue, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AlertCircle, AtSign, Clock3, ChevronLeft, ChevronRight, Megaphone, Archive, ArchiveRestore, BellOff, ChevronDown, Ellipsis, Image as ImageIcon, FileText, MapPin, MessageCircle, Mic, Music, Pin, PinOff, SearchX, BarChart3, CalendarDays, Contact, Sticker, Star, Users, Zap, Eye, EyeOff, Bell, CheckCheck, Trash2, Keyboard, Lock, FileUp, type LucideIcon, type LucideProps, FolderPlus, FolderPen, Plus, ListFilter, Check, Flag, MessageCircleQuestion, ShieldAlert, ShieldQuestion, UserX, Heart, HeartOff, FolderInput, CheckSquare, ShoppingBag, Tags, AudioLines, PhoneMissed, VideoOff, UserPlus, MessageCirclePlus } from "lucide-react";
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { CommunitiesGlyph, RequestsGlyph, type Glyph } from "./nav-glyphs";
import { isRequest, requestChats } from "@/lib/requests";
import type { strangerWarning } from "@/lib/scam";
import type { copiedName } from "@/lib/identity-guard";
import { useRequestActions } from "./requests";
import { cn } from "@/lib/cn";
import { translator, type Lang, type Translate } from "@/lib/i18n";
import { systemText } from "@/lib/notices";
import { folderFilter, folderOf, inFolder } from "@/lib/folders";
import { labelColor, labelFilter, labelOfFilter, type ChatLabel } from "@/lib/labels";
import { canFavorite, favoriteIdOf, isFavorite } from "@/lib/favorites";
import { groupsInCommon } from "@/lib/groups";
import { matchesQuery } from "@/lib/search-fold";
import { storyRingOf, storySegmentsOf } from "@/lib/status";
import { StatusHalo } from "./status-strip";
import { useToggleFavorite } from "./favorite-toggle";
import { plainMarks } from "@/lib/format-text";
import { isMuted, muteLeftShort } from "@/lib/mute";
import type { CallLog, Chat, ChatFolder, Id, Message, State, User } from "@/lib/types";
import { callMessage, lastCallIn, lastCalls } from "@/lib/call-rows";
import { isVideoNote, liveState, mentionsUser } from "@/lib/message-meta";
import { isGif, isStickerPack } from "@/lib/gifs";
import type { TypingKind } from "@/lib/protocol";
import { useApp, useCalmMotion, useOutbox, useTyping, type Outgoing } from "./provider";
import { usePinChat } from "./pin-limit";
import { openChatWithFlight } from "./chat-morph";
import { swallowNextClick } from "@/lib/swallow-click";
import { BackChevron, useRootMark, fadeFast, ActionMenu, ClosingRow, Avatar, FlipList, Folding, Button, Empty, IconButton, PageTitle, Ticks, VideoNoteIcon, ViewOnceIcon, spring, useIsDesktop, useTouchScreen, useNow, useReduceMotion, type MenuItem, stagger, useFirstShow, useFirstDrop, useLayer, ConfirmSheet, PopBadge, SUB_HEADER, SUB_TITLE, useHoverGlide, PickMark } from "./ui";
import { SPLIT_QUERY } from "@/lib/viewport";
import { ActivityMark, activityLine, placeLabel } from "./activity";
import { locationPin, isDefaultPlace, usePlaceName } from "./place-name";
import { usePlanWords } from "./plan-name";
import { FoldTitle, SearchBar, useSearchFold } from "./search-fold";
import { PickSlot, SelectTop, pickSlide } from "./select-foot";
import { Highlight, ResultsHeading, messageText, searchMessages, snippet, type MessageHit } from "./search-results";
import { useLocalTranscripts } from "./voice-words";
import { useDirectory } from "./directory";
import { openDirect } from "@/app/actions";
// Loaded after the list: it says nothing until a server answer arrives anyway.
import { answered } from "@/lib/i18n/errors";
import { startedChat } from "./app-nav";
import { FeedbackSheet, MuteMark, ShortcutsSheet, useChatDecisions, useMuteToggle, useOpenLocked, usePreloadChatSheets } from "./chat-controls";
import { LabelDots, NO_CHAT_LABELS, labelsByChat } from "./labels";
import { AssistantRow } from "./assistant-row";
import { RELEASE } from "@/lib/release";
import { useI18n } from "./i18n";
import { useImportedCount } from "./imported-count";
import { lazyPart, useLatch, whenIdle } from "./lazy";
import { SIDEBAR_ITEMS, TOUCH_RAIL_ITEMS } from "./shell";
import { useChipRow, useRowEnds } from "./chip-row";

type PreviewIcon = ComponentType<{ size?: number; className?: string }>;
// `missed`: a call this person missed, its mark in red as WhatsApp has it.
type Preview = { icon?: PreviewIcon; text: string; you?: string; missed?: boolean };

// The icons of a chat's menu, each drawn at one size and weight, so a line reads the same whichever of a pair (Pin or Unpin,
// Eye or EyeOff) it shows. The menu passes its own size; these keep to theirs.
function menuIcon(Icon: LucideIcon): LucideIcon {
  const Sized = (props: LucideProps) => <Icon {...props} size={18} strokeWidth={1.8} />;
  return Sized as unknown as LucideIcon;
}
const MENU = {
  shortcut: menuIcon(Zap),
  favorite: menuIcon(Heart),
  unfavorite: menuIcon(HeartOff),
  pin: menuIcon(Pin),
  unpin: menuIcon(PinOff),
  mute: menuIcon(BellOff),
  unmute: menuIcon(Bell),
  read: menuIcon(Eye),
  unread: menuIcon(EyeOff),
  archive: menuIcon(Archive),
  unarchive: menuIcon(ArchiveRestore),
  delete: menuIcon(Trash2),
  folder: menuIcon(FolderInput),
  labels: menuIcon(Tags),
};

const ENGLISH = translator("en");
const ViewOnceOpenedIcon: typeof ViewOnceIcon = (props) => <ViewOnceIcon {...props} opened />;

// The last message, as the chat list shows it. Your own name in a mention reads "@you".
// `t` and `lang` are the reader's language; callers not yet converted get English.
export function previewOf(m: Message | undefined, state: Pick<State, "me" | "users">, now: number | null = null, t: Translate = ENGLISH, lang: Lang = "en"): Preview {
  if (!m) return { text: "" };
  // Not opened on this device yet (its key is still on its way): said as a message, never an empty "Ada:".
  if (m.meta.undecryptable) return { icon: Clock3, text: t("thread.preview.message") };
  if (m.meta.viewOnce) {
    const opened = m.senderId === state.me.id ? (m.meta.openedBy?.length ?? 0) > 0 : !!m.meta.openedBy?.includes(state.me.id);
    return { icon: opened ? ViewOnceOpenedIcon : ViewOnceIcon, text: opened ? t("media.viewOnce.opened") : m.kind === "text" ? t("media.viewOnce.textNoun") : isVideoNote(m) ? t("thread.preview.videoNote") : m.kind === "video" ? t("thread.preview.video") : t("thread.preview.photo") };
  }
  switch (m.kind) {
    case "text": {
      // A note that someone mentioned you in their status update (status-mentions.tsx).
      if (m.meta.statusMention) return { icon: AtSign, text: t("thread.preview.statusMention") };
      const mine = mentionsUser(m, state.me.id) === "direct" ? `@${state.me.name}` : undefined;
      return { text: plainMarks(m.body), you: mine && m.body.includes(mine) ? mine : undefined };
    }
    case "image":
      return { icon: ImageIcon, text: m.meta.caption || (isGif(m) ? t("thread.preview.gif") : t("thread.preview.photo")) };
    case "album":
      return { icon: ImageIcon, text: m.meta.caption || t("thread.preview.photos", { count: m.meta.items?.length ?? 0 }) };
    case "video":
      // A video message, round in the chat, has the round mark and no caption.
      if (isVideoNote(m)) return { icon: VideoNoteIcon, text: t("thread.preview.videoNote") };
      if (isGif(m)) return { icon: Video, text: m.meta.caption || t("thread.preview.gif") };
      return { icon: Video, text: m.meta.caption || t("thread.preview.video") };
    case "document":
      return { icon: FileText, text: m.meta.name || t("thread.preview.document") };
    case "voice":
      if (m.meta.song?.title) return { icon: Music, text: m.meta.song.title };
      return { icon: Mic, text: t("thread.preview.voiceLength", { seconds: Math.round(m.meta.duration ?? 0) }) };
    case "contact":
      return { icon: Contact, text: t("thread.preview.contactNamed", { name: state.users[m.meta.contactId ?? ""]?.name ?? "" }) };
    case "poll":
      return { icon: BarChart3, text: t("thread.preview.pollNamed", { question: (m.edited && m.body.trim()) || (m.meta.question ?? "") }) };
    case "event":
      return { icon: CalendarDays, text: t("thread.preview.eventNamed", { title: m.meta.title ?? "" }) };
    case "product":
      return { icon: ShoppingBag, text: m.meta.product?.name ?? t("thread.preview.product") };
    case "location":
      if (m.meta.live) return { icon: MapPin, text: now !== null && liveState(m.meta, now) === "ended" ? t("thread.preview.liveEnded") : t("thread.preview.live") };
      if (m.meta.arrived) return { icon: MapPin, text: m.meta.place ? t("thread.preview.arrivedAt", { place: m.meta.place }) : t("thread.preview.arrived") };
      return { icon: MapPin, text: placeLabel(m.meta.place, t) };
    case "sticker":
      return { icon: Sticker, text: isStickerPack(m) ? t("thread.preview.stickerPack") : t("thread.preview.sticker") };
    case "system":
      // A call, when it's the chat's latest (lib/call-rows.ts): its kind, as the call shows in the chat.
      if (m.meta.callLog) return callPreview(m.meta.callLog, t);
      // A group's own lines ("Ada added Ben") in the reader's language. Old ones keep their saved words.
      return { text: systemText(m, lang) };
    case "pin":
      // Never the chat's latest in the list (lastShown skips them); said as the line the chat shows, if one gets here.
      return { icon: Pin, text: m.senderId === state.me.id ? t("thread.pinNoticeYou") : t("thread.pinNotice", { name: state.users[m.senderId]?.name.split(" ")[0] ?? "" }) };
    default:
      // A payment card from before payments were removed, or a kind this version doesn't know: said as a plain message.
      return { text: t("thread.preview.message") };
  }
}

// A call as a chat's latest line: "Video call", "Missed voice call", "Group video call", "Voice chat ended".
function callPreview(call: CallLog, t: Translate): Preview {
  if (call.voiceChat) return { icon: AudioLines, text: t("group-call.voiceChat.ended") };
  const video = call.media === "video";
  const group = !!call.chatId;
  const missed = call.direction === "in" && call.result !== "answered";
  if (missed) return { icon: video ? VideoOff : PhoneMissed, missed: true, text: group ? t(video ? "calls.bubble.groupMissedVideo" : "calls.bubble.groupMissedVoice") : t(video ? "calls.bubble.missedVideo" : "calls.bubble.missedVoice") };
  return { icon: video ? Video : Phone, text: group ? t(video ? "calls.bubble.groupVideo" : "calls.bubble.groupVoice") : t(video ? "calls.bubble.video" : "calls.bubble.voice") };
}

// A pin with no name of its own reads as the spot's name from Google, when there is one (google-map.tsx).
function withPlaceName(preview: Preview, m: Message | undefined, named: string | null | undefined) {
  return named && m?.kind === "location" && isDefaultPlace(m.meta.place) ? { ...preview, text: named } : preview;
}

const MAX_SHORTCUTS = 6;

// Edit favourites (favorites.tsx) loads the first time it opens, so the list doesn't carry it, and stays mounted after so it
// can animate away.
// The alerts line shows only after the first touch, key or scroll, so its code comes after the first load.
const AlertsNotice = lazyPart(() => import("./alerts-notice").then((m) => m.AlertsNotice));
const InviteSheet = lazyPart(() => import("./invite").then((m) => m.InviteSheet));
// Telegram's search tabs and their panes (search-kinds.tsx), off the list's first load.
const SearchTabs = lazyPart(() => import("./search-kinds").then((m) => m.SearchTabs));
const SearchKinds = lazyPart(() => import("./search-kinds").then((m) => m.SearchKinds));
// Picture mode's faces (chat-faces.tsx), only for those who turn it on.
const ChatFaces = lazyPart(() => import("./chat-faces").then((m) => m.ChatFaces));
const EarlierNotice = lazyPart(() => import("./history-offer").then((m) => m.EarlierNotice));
const LazyEditFavorites = lazyPart(() => import("./favorites").then((m) => m.EditFavoritesSheet));
// Folder sheets load when first opened (or once the app is idle, below), so they stay out of the chat list's first load.
const loadFolders = () => import("./folders");
const FolderSheet = lazyPart(() => loadFolders().then((m) => m.FolderSheet));
const PlansHomeSheet = lazyPart(() => import("./plans-home").then((m) => m.PlansHomeSheet));
const AddToFolderSheet = lazyPart(() => loadFolders().then((m) => m.AddToFolderSheet));
const LabelChatSheet = lazyPart(() => import("./label-sheets").then((m) => m.LabelChatSheet));
// The selection's bars load with the first selection (or once idle, below).
const loadSelect = () => import("./chat-select");
// Broadcast lists for the few who keep any.
const BroadcastSection = lazyPart(() => import("./broadcast-list").then((m) => m.BroadcastSection));
const ChatSelectMore = lazyPart(() => loadSelect().then((m) => m.ChatSelectMore));
const ChatSelectFoot = lazyPart(() => loadSelect().then((m) => m.ChatSelectFoot));
function EditFavoritesSheet(props: { open: boolean; onClose: () => void }) {
  return useLatch(props.open) ? <LazyEditFavorites {...props} /> : null;
}

// A chat is what's opened next from the list. Its screen's code (thread.tsx, and broadcast.tsx for a list) is fetched
// and run once the list has settled, so the first chat opens without waiting for it.
const loadThread = () => Promise.all([import("./thread"), import("./broadcast")]);

const FILTERS: { value: State["settings"]["listFilter"]; label: "chats.filter.all" | "chats.filter.unread" | "chats.filter.unanswered" | "chats.filter.favorites" | "chats.filter.groups" | "chats.filter.personal" }[] = [
  { value: "all", label: "chats.filter.all" },
  { value: "unread", label: "chats.filter.unread" },
  { value: "unanswered", label: "chats.filter.unanswered" },
  { value: "favorites", label: "chats.filter.favorites" },
  { value: "groups", label: "chats.filter.groups" },
  { value: "personal", label: "chats.filter.personal" },
];

// A chat that waits on this person: its last message (calls and notices aside) came from someone else. Read or not, it
// stays in Unanswered until they reply.
function awaitsReply(c: Chat, meId: Id, messages: State["messages"]): boolean {
  const all = messages[c.id];
  if (!all) return false;
  for (let i = all.length - 1; i >= 0; i--) {
    const m = all[i];
    if (m.kind === "system" || m.kind === "pin" || m.deleted) continue;
    return m.senderId !== meId;
  }
  return false;
}

// The picks when nothing is selected: one empty set, so a memo over it doesn't change on every render.
const NONE: Set<string> = new Set();

type ConfirmState = { title: string; body: string; label: string; danger?: boolean; run: () => void } | null;

// One item the list's menu can hold. `section` sets the lines between groups; `phone: false` keeps it off a phone.
type MenuEntry = MenuItem & { section: 1 | 2 | 3; phone?: boolean };

// What can be done to a chat. The row menu (right-click, long-press, the hover chevron) and the swipe
// actions both use these, so the two always agree.
interface RowActions {
  pin: () => void;
  mute: () => void;
  read: () => void;
  archive: () => void;
  remove: () => void;
}

// A chat with no messages yet: one empty list, so a row compares equal between renders.
const NO_MESSAGES: Message[] = [];

// Each swipe action is this wide; the row opens to show two at its start and three at its end.
const SWIPE_W = 76;
const START_ACTIONS = 2;
const END_ACTIONS = 3;

// Drawn again only for its own reasons (the chats, the open one), not each time the frame around it is.
export const ChatList = memo(function ChatList({ className, selectedId }: { className?: string; selectedId?: string }) {
  const { state: liveState, act, toast, listView, setListView, lockedOpen, setLockedOpen, markRead } = useApp();
  // The list follows the app a moment behind, in a render of its own that gives way to taps and keys: sending a message
  // (or one arriving) draws the open chat first and the list after. On a phone the list waits under the open chat, so
  // redrawing it was work done inside the tap on Send.
  const state = useDeferredValue(liveState);
  const typing = useTyping();
  const outbox = useOutbox();
  const { t, dir, locale, format } = useI18n();
  const router = useAppRouter();
  const importedCount = useImportedCount();
  // Invite someone, from an empty Chats: your own link and the apps to send it through (invite.tsx).
  const [inviting, setInviting] = useState(false);
  // Kept mounted once opened, so closing it slides it away instead of cutting it off.
  const inviteSeen = useLatch(inviting);
  usePreloadChatSheets();
  useEffect(() => whenIdle(() => Promise.all([loadThread()] ), 800), []);
  // And what a chat fetches in its first seconds (its info page, the sticker and GIF tabs' code), while the list is at rest:
  // left to the first chat opened, a few hundred kilobytes of code arrived and ran just as the person began to use it.
  useEffect(() => whenIdle(() => Promise.all([import("./info"), import("./gif-panel"), import("./sticker-panel"), import("./invite")]), 3200), []);
  useEffect(() => whenIdle(() => Promise.all([loadFolders(), import("./label-sheets"), loadSelect()]), 2500), []);
  // The favourites rise in like the rows: only when the list shows after the app has started, not with the page.
  const shortcutsRise = useFirstShow("chat-shortcuts");
  // The first time Chats shows in a visit, its shortcuts and filters come down into place with the rows under them (rows-drop),
  // all as one, rather than the rows dropping past them.
  const headDrop = useFirstDrop("chat-head");
  const desktop = useIsDesktop();
  // A tablet: a computer's panes, a phone's ways (rows swipe, the menu keeps no keyboard shortcuts).
  const touch = useTouchScreen();
  const computer = desktop && !touch;
  const now = useNow(30_000);
  const [query, setQuery] = useState("");
  const [searchTab, setSearchTab] = useState<"chats" | "media" | "links" | "docs" | "audio">("chats");
  const [filter, setFilter] = useState<string>(state.settings.listFilter);
  const [folderSheet, setFolderSheet] = useState<{ open: boolean; folder: ChatFolder | null }>({ open: false, folder: null });
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  // Select mode: the chats picked for one action on all of them (chat-select.tsx), and the chat whose folders are being set.
  // The picks are kept with the view they were made in, so changing the view or filter or searching ends select mode.
  const [selection, setSelection] = useState<{ key: string; picked: Set<string> } | null>(null);
  const [folderFor, setFolderFor] = useState<string | null>(null);
  // The chat whose labels are being set (a business's own labels, lib/business.ts).
  const [labelFor, setLabelFor] = useState<string | null>(null);
  const toggleFavorite = useToggleFavorite();
  const [menu, setMenu] = useState<{ chat: Chat; x: number; y: number } | null>(null);
  const [headerMenu, setHeaderMenu] = useState<{ x: number; y: number } | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [plansOpen, setPlansOpen] = useState(false);
  const plansSeen = useLatch(plansOpen);
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  // The one row whose swipe actions are showing. Opening another, or scrolling, closes it.
  const [swiped, setSwiped] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const fold = useSearchFold();
  const mute = useMuteToggle();
  const openLocked = useOpenLocked();
  // Deleting a chat asks what the person wants first (delete, block, report, archive), as its info screen does.
  const decisions = useChatDecisions({ onGone: (chat) => selectedId === chat.id && router.replace("/chats") });

  // Locked chats only show once opened with the PIN; until then the list falls back to Chats.
  const view = listView === "locked" && !lockedOpen ? "chats" : listView;
  const showArchived = view === "archived";
  // The box takes each key at once; the list follows a moment later, in a render that gives way to the next key, so typing
  // never waits for the results (and their rows gliding into place) to be drawn.
  const shownQuery = useDeferredValue(query);
  const q = shownQuery.trim().toLowerCase();
  const searching = q.length > 0;
  // A new search starts on Chats.
  if (!searching && searchTab !== "chats") setSearchTab("chats");
  // The other tabs' code is fetched as a search starts, so a tab opens at once.
  useEffect(() => {
    if (searching) void import("./search-kinds");
  }, [searching]);
  const archivedChats = state.chats.filter((c) => c.archived && !c.locked && !isRequest(c));
  const archivedCount = archivedChats.length;
  const archivedUnread = archivedChats.filter((c) => c.unread > 0).length;
  const lockedChats = state.chats.filter((c) => c.locked);
  const lockedUnread = lockedChats.some((c) => c.unread > 0);
  // Message requests: first messages from people outside your contacts, in their own list behind one quiet row at the top
  // of Chats (lib/requests.ts). They make no sound and stay out of the Chats badge; the row shows how many there are.
  const requests = useMemo(() => requestChats(state), [state]);
  // Once the last request is answered (accepted, replied to, deleted or blocked), the list goes back to Chats, where an
  // accepted chat now is, rather than staying on an empty list.
  const requestCount = requests.length;
  const hadRequests = useRef(requestCount > 0);
  useEffect(() => {
    if (view === "requests" && hadRequests.current && requestCount === 0) setListView("chats");
    hadRequests.current = requestCount > 0;
  }, [view, requestCount, setListView]);
  // On a phone or an iPad, back (Android's back button, or the browser's) steps out of what the list is showing before it leaves
  // Chats: a search first, then Requests, Archived or Locked chats, as their own back arrow does (back-button.tsx).
  // Only while the list is the screen: the list stays mounted, hidden, under a chat and under the other tabs (chats-frame.tsx).
  const onList = usePathname() === "/chats";
  useLayer(touch && onList && view !== "chats", () => setListView("chats"));
  useLayer(touch && onList && searching, () => setQuery(""));
  // Filters belong to Chats; Archived and Locked chats show everything in them.
  // A folder that was deleted, or a filter that doesn't exist, falls back to All.
  const folder = folderOf(filter, state.folders);
  // A business's labels are filters too, after its folders. They show only while Business tools are on.
  const business = !!state.me.business;
  const labels = business ? (state.labels ?? NO_CHAT_LABELS) : NO_CHAT_LABELS;
  const byChat = useMemo(() => labelsByChat(labels), [labels]);
  const labelPicked = labelOfFilter(filter, labels);
  const liveFilter = folder || labelPicked || FILTERS.some((f) => f.value === filter) ? filter : "all";
  const activeFilter = view === "chats" ? liveFilter : "all";
  // Leaving the view, the filter or search ends select mode: the picks are dropped in the same render the key changes,
  // so coming back to the same view later doesn't bring them back.
  const selectKey = `${view}|${liveFilter}|${searching}`;
  const [selectKeySeen, setSelectKeySeen] = useState(selectKey);
  if (selectKeySeen !== selectKey) {
    setSelectKeySeen(selectKey);
    setSelection(null);
  }
  const selecting = selection !== null && selection.key === selectKey;
  const picked = selecting ? selection.picked : NONE;
  const showLockedRow = lockedChats.length > 0 && state.settings.lockedChatsInList && view === "chats" && !searching;
  const showRequestsRow = requests.length > 0 && view === "chats" && !searching;
  // The rows over the chats (drawn under the filters): Archived, Locked chats, Requests, then the places to go.
  const count = (n: number, loud = false) => (
    <span className={cn("grid h-[21px] min-w-[21px] shrink-0 place-items-center rounded-full px-1.5 text-[11.5px] font-bold tabular-nums", loud ? "bg-(--badge) text-(--badge-text)" : "bg-foreground/[0.07] text-muted-foreground")}>
      {format.number(n)}
    </span>
  );
  const shortcuts: { key: string; icon: Glyph | LucideIcon; label: string; ariaLabel?: string; onClick: () => void; badge?: ReactNode }[] = [
    ...(archivedCount > 0 ? [{ key: "archived", icon: Archive, label: t("chats.archived"), onClick: () => setListView("archived"), badge: archivedUnread > 0 ? count(archivedUnread, true) : count(archivedCount) }] : []),
    ...(showLockedRow
      ? [{ key: "locked", icon: Lock, label: t("chats.locked"), ariaLabel: lockedUnread ? t("chats.lockedNew") : t("chats.locked"), onClick: () => (lockedOpen ? setListView("locked") : openLocked.ask()), badge: lockedUnread ? <span className="size-2.5 shrink-0 rounded-full bg-(--fresh)" aria-hidden /> : undefined }]
      : []),
    ...(showRequestsRow
      ? [{ key: "requests", icon: RequestsGlyph, label: t("chats.requests.title"), ariaLabel: t("chats.requests.row", { count: requests.length }), onClick: () => setListView("requests"), badge: <span data-requests-count className="contents">{count(requests.length, true)}</span> }]
      : []),
    ...(importedCount > 0 ? [{ key: "imported", icon: FileUp, label: t("chats.imported"), onClick: () => router.push("/imports"), badge: count(importedCount) }] : []),
    // On a phone Communities is reached from here; a computer has it on the rail. Channels are under Updates.
    ...(desktop ? [] : [{ key: "communities", icon: CommunitiesGlyph, label: t("groups.community.title"), onClick: () => router.push("/communities") }]),
  ];
  const hasChats = state.chats.some((c) => !c.locked && !isRequest(c));
  // The filter tabs: the built-in filters, then the person's folders, each with how many of its chats are unread.
  const tabs = useMemo((): { value: string; label: string; unread: number; color?: number }[] => {
    const listed = state.chats.filter((c) => !c.archived && !c.locked && !c.screen && !isRequest(c));
    const at = now ?? 0;
    const unreadIn = (match: (c: Chat) => boolean) => listed.filter((c) => c.unread > 0 && match(c)).length;
    return [
      ...FILTERS.map((f) => ({
        value: f.value as string,
        label: t(f.label),
        unread:
          f.value === "all"
            ? 0
            : unreadIn((c) => (f.value === "unread" ? true : f.value === "unanswered" ? awaitsReply(c, state.me.id, state.messages) : f.value === "favorites" ? isFavorite({ me: state.me, favorites: state.favorites }, c) : f.value === "groups" ? c.kind !== "direct" : c.kind === "direct")),
      })),
      ...state.folders.map((f) => ({ value: folderFilter(f.id), label: f.name, unread: unreadIn((c) => inFolder(f, c, at)) })),
      ...labels.map((l) => ({ value: labelFilter(l.id), label: l.name, unread: unreadIn((c) => l.chatIds.includes(c.id)), color: l.color })),
    ];
  }, [state.chats, state.folders, state.favorites, state.me, state.messages, t, now, labels]);

  // The chats this view searches and lists. Searching Chats also finds archived chats, as in WhatsApp;
  // locked chats stay out of Chats, Archived and search, and are only listed inside Locked chats.
  // Message requests are listed only in their own view, which shows every request.
  const scoped = useMemo(
    () =>
      state.chats
        .filter((c) => (view === "requests" ? requests.includes(c) : !isRequest(c)))
        .filter((c) => view === "requests" || (view === "locked" ? c.locked : !c.locked && (view === "archived" ? c.archived : searching || !c.archived)))
        .filter((c) => {
          if (activeFilter === "all") return true;
          if (activeFilter === "unread") return c.unread > 0;
          if (activeFilter === "unanswered") return awaitsReply(c, state.me.id, state.messages);
          if (activeFilter === "favorites") return isFavorite({ me: state.me, favorites: state.favorites }, c);
          if (activeFilter === "groups") return c.kind !== "direct";
          if (activeFilter === "personal") return c.kind === "direct";
          const l = labelOfFilter(activeFilter, labels);
          if (l) return l.chatIds.includes(c.id);
          const f = folderOf(activeFilter, state.folders);
          return f ? inFolder(f, c, now ?? 0) : false;
        }),
    [state.chats, state.folders, state.favorites, state.me, state.messages, view, searching, activeFilter, requests, now, labels],
  );
  // Each chat's newest call (lib/call-rows.ts): it reads as the chat's latest line when it came after the last message, and
  // brings the chat up the list, as a call does in WhatsApp.
  const callIndex = useMemo(() => lastCalls(state.calls), [state.calls]);
  // A chat with a message still going up (on this screen) sorts by that message, as it will once it's sent. Favourites keep
  // the person's own order (Edit favourites), as WhatsApp's Favourites list does.
  const chats = useMemo(() => {
    const sendingAt = new Map<string, number>();
    for (const o of Object.values(outbox)) sendingAt.set(o.message.chatId, Math.max(sendingAt.get(o.message.chatId) ?? 0, o.message.createdAt));
    const at = (c: Chat) => Math.max(c.lastAt, sendingAt.get(c.id) ?? 0, lastCallIn(c, callIndex, state.me.id)?.at ?? 0);
    // A chat by its name; a one-to-one chat by the person's username or number too (lib/search-fold.ts).
    const matching = scoped.filter((c) => {
      if (!q) return true;
      const other = c.kind === "direct" ? state.users[c.memberIds.find((id) => id !== state.me.id) ?? ""] : undefined;
      return matchesQuery(q, c.name, other?.handle, other?.phone);
    });
    if (activeFilter === "favorites" && !q) {
      const rank = (c: Chat) => state.favorites.indexOf(favoriteIdOf({ me: state.me }, c));
      return matching.sort((a, b) => rank(a) - rank(b));
    }
    return matching.sort((a, b) => Number(b.pinned) - Number(a.pinned) || at(b) - at(a));
  }, [scoped, q, outbox, activeFilter, state.favorites, state.me, state.users, callIndex]);
  const pickedChats = useMemo(() => chats.filter((c) => picked.has(c.id)), [chats, picked]);
  // Searching for a person also finds the groups you share with them ("Groups in common"), as WhatsApp's search does.
  const commonHits = useMemo(() => {
    if (!searching || view === "requests" || view === "locked") return [];
    const people = Object.values(state.users).filter((u) => !u.isMe && matchesQuery(q, u.name, u.handle));
    const shown = new Set(chats.map((c) => c.id));
    const out: { chat: Chat; with: string[] }[] = [];
    for (const u of people.slice(0, 8)) {
      for (const g of groupsInCommon({ chats: state.chats, me: state.me }, u.id)) {
        if (shown.has(g.id) || g.screen) continue;
        const hit = out.find((h) => h.chat.id === g.id);
        if (hit) hit.with.push(u.name.split(" ")[0]);
        else out.push({ chat: g, with: [u.name.split(" ")[0]] });
      }
    }
    return out.slice(0, 12);
  }, [searching, q, view, state.users, state.chats, state.me, chats]);
  // What was said in a group still on its safety card stays unseen, in search too. Voice notes written down on this
  // device are found by their words, which are read in once a search opens; `heardWords` changes when they arrive, so
  // the search runs again.
  const heardWords = useLocalTranscripts(searching);
  // Messages still on their way out are found too, a photo whose file waits for the network by its caption.
  const messageHits = useMemo(
    () => (searching && heardWords >= 0 ? searchMessages(state, scoped.filter((c) => !c.screen), q, 50, Object.values(outbox).map((o) => o.message)) : []),
    [searching, state, scoped, q, heardWords, outbox],
  );

  const enterSelect = () => {
    setSwiped(null);
    setSelection({ key: selectKey, picked: new Set() });
  };
  const exitSelect = () => setSelection(null);
  const togglePick = (id: string) =>
    setSelection((prev) => {
      if (!prev || prev.key !== selectKey) return prev;
      const next = new Set(prev.picked);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { key: prev.key, picked: next };
    });
  // Deleting the picked chats is asked for here, and the removal is the one a chat's own menu uses (chat-controls.tsx).
  const askDeleteSelected = () => {
    const list = pickedChats;
    setConfirm({
      title: t("chats.select.deleteTitle"),
      body: t("chats.select.deleteBody"),
      label: t("chats.select.deleteAction"),
      danger: true,
      run: () => {
        decisions.removeMany(list);
        exitSelect();
      },
    });
  };

  const openMenuFor = (chat: Chat, x: number, y: number) => {
    setSwiped(null);
    setMenu({ chat, x, y });
  };

  const toggleShortcut = (chatId: string) => {
    const on = state.shortcuts.includes(chatId);
    if (!on && state.shortcuts.length >= MAX_SHORTCUTS) return toast(t("errors.chats.shortcutsFull", { max: MAX_SHORTCUTS }));
    act({ type: "shortcut", chatId, value: !on });
    toast(on ? t("chats.shortcut.removed") : t("chats.shortcut.added"));
  };
  const shortcutChats = state.shortcuts
    .map((id) => state.chats.find((c) => c.id === id))
    .filter((c): c is Chat => !!c && !c.exited && !c.archived && !c.locked);
  // The filter row and the shortcut row scroll sideways: a mouse wheel and a mouse drag both move them.
  const filterRowRef = useChipRow();
  const still = useReduceMotion();
  // Keyed by the view as well: the row is drawn afresh on coming back from Requests, Archived or Locked chats, and its new
  // highlight has to be placed under the chosen filter again (it would stay hidden, leaving "All" pale on the background).
  const { row: filterRowElRef, pill: filterPillRef } = useSlidingPill<HTMLDivElement, HTMLSpanElement>(`${view}:${liveFilter}`, still);
  const [filterRowEl, setFilterRowEl] = useState<HTMLDivElement | null>(null);
  const rowEnds = useRowEnds(filterRowEl);
  const filterRow = useCallback(
    (el: HTMLDivElement | null) => {
      filterRowRef(el);
      filterRowElRef.current = el;
      setFilterRowEl(el);
    },
    [filterRowRef, filterRowElRef],
  );
  // The picked filter is always in view: picked from elsewhere ("Show all chats", a folder from the menu), the row glides
  // across to it, so its pill is seen sliding into place rather than going off the edge.
  useEffect(() => {
    const row = document.querySelector<HTMLElement>('[role=tablist][data-chat-filters]');
    const tab = row?.querySelector<HTMLElement>("[role=tab][aria-selected=true]");
    if (!row || !tab) return;
    const r = tab.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    const by = r.left < box.left + 16 ? r.left - box.left - 16 : r.right > box.right - 16 ? r.right - box.right + 16 : 0;
    if (by) row.scrollBy({ left: by, behavior: still ? "auto" : "smooth" });
  }, [liveFilter, still]);
  const shortcutRowRef = useChipRow();

  // Pinning past the limit (three, twenty with Plus) offers a folder instead (pin-limit.tsx).
  const pinChat = usePinChat((chat) => setFolderFor(chat.id));
  const actionsFor = (chat: Chat): RowActions => ({
    pin: () => pinChat.toggle(chat),
    mute: () => mute.toggle(chat),
    read: () => (chat.unread ? act({ type: "read", chatId: chat.id }) : act({ type: "chat", chatId: chat.id, patch: { unread: 1 } })),
    archive: () => act({ type: "chat", chatId: chat.id, patch: { archived: !chat.archived } }),
    // As from the chat's info: asked first, with the choices around it. A group is left before it's removed, so
    // it doesn't come back with the next message.
    remove: () => decisions.remove(chat),
  });

  // Deleting a folder takes only the folder: its chats stay where they are. Asked first, as the other removals are.
  const deleteFolder = (f: ChatFolder) => {
    setFolderSheet({ open: false, folder: null });
    setConfirm({
      title: t("chats.folders.deleteTitle"),
      body: t("chats.folders.deleteBody"),
      label: t("chats.folders.deleteAction"),
      danger: true,
      run: () => {
        act({ type: "folders", folders: state.folders.filter((x) => x.id !== f.id) });
        if (filter === folderFilter(f.id)) setFilter("all");
      },
    });
  };

  // The list's menu. Which items it holds depends on the screen, and the same breakpoint as the sidebar decides it
  // (useIsDesktop: 768px, where the rail appears). On a computer it holds everything the sidebar doesn't already show.
  // On a phone, with no sidebar, it holds only what a phone can't reach another way: New group is a row on the
  // compose screen, Archived chats is a row in the list, Locked chats is a row unless the
  // setting that shows it is off, and Keyboard shortcuts is for a computer only.
  // Items in one section sit together; a line goes between two sections that are both shown.
  const unreadChats = state.chats.filter((c) => c.unread > 0 && !c.locked).length;
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const menuEntries: MenuEntry[] = [
    { key: "group", label: t("chats.menu.newGroup"), icon: Users, section: 1, phone: false, onSelect: () => router.push("/new/group") },
    { key: "broadcast", label: t("chats.menu.newBroadcast"), icon: Megaphone, section: 1, onSelect: () => router.push("/new/broadcast") },
    { key: "newFolder", label: t("chats.folders.new"), icon: FolderPlus, section: 1, onSelect: () => setFolderSheet({ open: true, folder: null }) },
    {
      key: "read",
      label: t("chats.menu.markAllRead"),
      icon: CheckCheck,
      section: 1,
      hint: unreadChats ? format.number(unreadChats) : undefined,
      onSelect: () => {
        state.chats.forEach((c) => c.unread > 0 && !c.locked && act({ type: "read", chatId: c.id }));
        toast(unreadChats ? t("chats.menu.allReadDone") : t("chats.menu.allReadAlready"));
      },
    },
    ...(view === "chats" && hasChats && !searching ? [{ key: "select", label: t("chats.select.start"), icon: CheckSquare, section: 1 as const, onSelect: enterSelect }] : []),
    { key: "archived", label: showArchived ? t("chats.backToChats") : t("chats.menu.archive"), icon: Archive, section: 1, phone: false, hint: !showArchived && archivedCount ? format.number(archivedCount) : undefined, onSelect: () => setListView(showArchived ? "chats" : "archived") },
    ...(folder ? [{ key: "editFolder", label: t("chats.folders.edit"), icon: FolderPen, section: 2 as const, onSelect: () => setFolderSheet({ open: true, folder }) }] : []),
    ...(activeFilter === "favorites" ? [{ key: "editFavorites", label: t("chats.favorites.edit"), icon: Heart, section: 2 as const, onSelect: () => setFavoritesOpen(true) }] : []),
    ...(lockedChats.length > 0
      ? [{ key: "locked", label: view === "locked" ? t("chats.backToChats") : t("chats.locked"), icon: Lock, section: 2 as const, phone: !state.settings.lockedChatsInList, onSelect: () => (view === "locked" ? setListView("chats") : lockedOpen ? setListView("locked") : openLocked.ask()) }]
      : []),
    { key: "plans", label: t("chats.front.plans"), icon: CalendarDays, section: 2, onSelect: () => setPlansOpen(true) },
    { key: "starred", label: t("chats.starred"), icon: Star, section: 2, onSelect: () => router.push("/starred") },
    { key: "keys", label: t("chats.menu.keyboard"), icon: Keyboard, section: 3, phone: false, onSelect: () => setShortcutsOpen(true) },
  ];
  // A computer's menu leaves out what the sidebar shows. A phone's keeps only what it can't reach another way.
  // A tablet's menu is a computer's less Keyboard shortcuts, and keeps Report a bug, which its rail doesn't show.
  const shown = menuEntries.filter((e) => (desktop ? !(computer ? SIDEBAR_ITEMS : TOUCH_RAIL_ITEMS).includes(e.key) && (computer || e.key !== "keys") : e.phone !== false));
  const headerItems: MenuItem[] = shown.map((e, i) => ({
    key: e.key,
    label: e.label,
    icon: e.icon,
    hint: e.hint,
    onSelect: e.onSelect,
    divider: i > 0 && shown[i - 1].section !== e.section,
  }));

  const chatItems = (chat: Chat): MenuItem[] => {
    const a = actionsFor(chat);
    const fav = isFavorite(state, chat);
    // Pin, Mute and read-or-not, the three used most, as small tiles across the top; the rest in a short list under them.
    return [
      { key: "pin", label: chat.pinned ? t("chats.row.unpin") : t("chats.row.pin"), icon: chat.pinned ? MENU.unpin : MENU.pin, strip: true, onSelect: a.pin },
      { key: "mute", label: isMuted(chat) ? t("chats.select.unmute") : t("chats.select.mute"), icon: isMuted(chat) ? MENU.unmute : MENU.mute, strip: true, onSelect: a.mute },
      { key: "read", label: chat.unread ? t("chats.swipe.read") : t("chats.swipe.unread"), icon: chat.unread ? MENU.read : MENU.unread, strip: true, onSelect: a.read },
      ...(canFavorite(state, chat) ? [{ key: "favorite", label: fav ? t("chats.favorites.remove") : t("chats.favorites.add"), icon: fav ? MENU.unfavorite : MENU.favorite, onSelect: () => toggleFavorite(chat) }] : []),
      ...(chat.locked || chat.exited ? [] : [{ key: "folder", label: t("chats.folders.addTo"), icon: MENU.folder, onSelect: () => setFolderFor(chat.id) }]),
      { key: "shortcut", label: state.shortcuts.includes(chat.id) ? t("chats.shortcut.remove") : t("chats.shortcut.add"), icon: MENU.shortcut, onSelect: () => toggleShortcut(chat.id) },
      ...(business && !chat.locked && !chat.exited ? [{ key: "labels", label: t("chats.labels.menu"), icon: MENU.labels, onSelect: () => setLabelFor(chat.id) }] : []),
      ...(chat.locked ? [] : [{ key: "archive", label: chat.archived ? t("chats.row.unarchive") : t("chats.row.archive"), icon: chat.archived ? MENU.unarchive : MENU.archive, divider: true, onSelect: a.archive }]),
      { key: "delete", label: t("chats.row.delete"), icon: MENU.delete, danger: true, onSelect: a.remove },
    ];
  };

  // Up and down move between rows (and from the search field into the list); the context-menu key or
  // Shift+F10 opens the focused row's menu.
  const rows = () => [...(scrollRef.current?.querySelectorAll<HTMLElement>("a[data-row]") ?? [])];
  const onListKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    // In select mode Space picks the focused chat (Enter does too, as a click), and Escape leaves the mode.
    if (selecting && e.key === " ") {
      const row = (e.target as HTMLElement).closest<HTMLElement>("a[data-select-id]");
      if (row?.dataset.selectId) {
        e.preventDefault();
        togglePick(row.dataset.selectId);
      }
      return;
    }
    if (selecting && e.key === "Escape") return exitSelect();
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const list = rows();
    if (!list.length) return;
    const at = list.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    const to = e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : Math.max(0, Math.min(list.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)));
    if (to === 0 && e.key === "ArrowUp" && at === 0) return searchRef.current?.focus();
    list[to].focus();
    list[to].scrollIntoView({ block: "nearest" });
  };

  const moreButton = (
    <IconButton
      label={t("common.more")}
      icon={Ellipsis}
      tone="bar"
      tip="bottom"
      aria-haspopup="menu"
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        // The menu opens under the button, towards the middle of the screen.
        setHeaderMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
      }}
    />
  );

  // The rows are memo'd (ChatRow) and keep the functions they were drawn with, so what a row calls goes through `latest`:
  // this render's functions and chats, set after each render, so a row drawn earlier still acts on the current chat.
  // While chats are being chosen the tab bar steps away (globals.css).
  useRootMark("data-selecting", selecting);
  const latest = useRef({ actionsFor, openMenuFor, togglePick, markRead, selectKey, chat: (id: Id) => state.chats.find((c) => c.id === id) });
  useLayoutEffect(() => {
    latest.current = { actionsFor, openMenuFor, togglePick, markRead, selectKey, chat: (id: Id) => state.chats.find((c) => c.id === id) };
  });
  // A row's functions, made once per chat: each looks the chat up again when it runs.
  const rowFns = useRef(new Map<Id, Pick<RowProps, "onSwipe" | "onMenu" | "onHold" | "actions" | "markRead"> & { toggle: () => void }>());
  const fnsFor = (id: Id) => {
    let fns = rowFns.current.get(id);
    if (!fns) {
      const act = (pick: (a: RowActions) => () => void) => () => {
        const chat = latest.current.chat(id);
        if (chat) pick(latest.current.actionsFor(chat))();
      };
      fns = {
        onSwipe: (on: boolean) => setSwiped((cur) => (on ? id : cur === id ? null : cur)),
        onHold: () => {
          setSwiped(null);
          setSelection({ key: latest.current.selectKey, picked: new Set([id]) });
        },
        onMenu: (x: number, y: number) => {
          const chat = latest.current.chat(id);
          if (chat) latest.current.openMenuFor(chat, x, y);
        },
        actions: { pin: act((a) => a.pin), mute: act((a) => a.mute), read: act((a) => a.read), archive: act((a) => a.archive), remove: act((a) => a.remove) },
        markRead: (chatId: Id) => latest.current.markRead(chatId),
        toggle: () => latest.current.togglePick(id),
      };
      rowFns.current.set(id, fns);
    }
    return fns;
  };
  // The newest thing still sending in each chat, worked out once for the list rather than in every row.
  const pendingByChat = useMemo(() => {
    const out = new Map<Id, (typeof outbox)[string]>();
    for (const o of Object.values(outbox)) {
      const was = out.get(o.message.chatId);
      if (!was || o.message.createdAt >= was.message.createdAt) out.set(o.message.chatId, o);
    }
    return out;
  }, [outbox]);
  // The story ring round each person's picture (lib/status.ts, storyRingOf), worked out once for the whole list. Read on the
  // minute (now), so an update that runs out loses its ring.
  // With it, the ring's pieces (one for each update, "1" where seen: storySegmentsOf), as a string so a row's props stay equal
  // from one draw to the next.
  const rings = useMemo(() => {
    const out = new Map<Id, { ring: "new" | "seen"; pieces: string }>();
    const muted = state.mutedUpdates ?? [];
    for (const s of state.statuses) {
      if (out.has(s.userId) || s.userId === state.me.id) continue;
      const ring = storyRingOf(state.statuses, s.userId, muted, now ?? undefined);
      if (ring) out.set(s.userId, { ring, pieces: storySegmentsOf(state.statuses, s.userId, muted, now ?? undefined).map((v) => (v ? "1" : "0")).join("") });
    }
    return out;
  }, [state.statuses, state.mutedUpdates, state.me.id, now]);
  const rowProps = (chat: Chat): RowProps => {
    const fns = fnsFor(chat.id);
    const other = chat.kind === "direct" ? chat.memberIds.find((id) => id !== state.me.id) : undefined;
    return {
      chat,
      ring: (other ? rings.get(other)?.ring : undefined) ?? null,
      ringPieces: (other ? rings.get(other)?.pieces : undefined) ?? "",
      messages: state.messages[chat.id] ?? NO_MESSAGES,
      call: lastCallIn(chat, callIndex, state.me.id),
      labels: byChat.get(chat.id) ?? NO_CHAT_LABELS,
      pending: pendingByChat.get(chat.id),
      me: state.me,
      users: state.users,
      markRead: fns.markRead,
      selected: selectedId === chat.id,
      desktop,
      touch,
      now,
      query: q,
      open: swiped === chat.id,
      onSwipe: fns.onSwipe,
      onMenu: fns.onMenu,
      onHold: fns.onHold,
      select: selecting ? { picked: picked.has(chat.id), toggle: fns.toggle } : undefined,
      actions: fns.actions,
      typers: (typing[chat.id] ?? []).flatMap((x) => {
        const name = state.users[x.id]?.name.split(" ")[0];
        return name ? [{ name, kind: x.kind }] : [];
      }),
      locale,
    };
  };

  // "Search or start a new chat" finds people on Parley too, as WhatsApp's and Telegram's search do: by name, username or a
  // whole phone number, less anyone already in a one-to-one chat listed above.
  const directory = useDirectory(view === "chats" ? q : "");
  // Anyone with a one-to-one chat already, shown or not (a locked or archived chat stays out of sight here too), is left out.
  const newPeople = directory.results.filter((u) => u.id !== state.me.id && !state.chats.some((c) => c.kind === "direct" && c.memberIds.includes(u.id))).slice(0, 12);
  const noMatch = searching && chats.length === 0 && messageHits.length === 0 && commonHits.length === 0 && newPeople.length === 0 && !directory.searching;

  return (
    <aside className={cn("relative flex min-h-0 flex-col", className)} aria-label={t("chats.title")}>
      <FoldTitle fold={fold}>
      {/* Choosing, the title gives way where it stands to a close, how many, and the rest behind ⋯ (select-foot.tsx); what can be
          done to them is at the foot, in the tab bar's place. The title stays laid out under it, so the list never moves. */}
      <AnimatePresence initial={false}>
        {selecting && (
          <SelectTop
            key="select"
            count={t("chats.selected", { count: pickedChats.length })}
            closeLabel={t("chats.select.cancel")}
            onClose={exitSelect}
            more={
              <ChatSelectMore
                chats={pickedChats}
                onExit={exitSelect}
                allPicked={chats.length > 0 && chats.every((c) => picked.has(c.id))}
                onSelectNone={() => setSelection({ key: selectKey, picked: new Set() })}
                onSelectAll={() => setSelection({ key: selectKey, picked: new Set(chats.map((c) => c.id)) })}
                onFolder={(c) => {
                  setFolderFor(c.id);
                  exitSelect();
                }}
                onShortcut={(c) => {
                  toggleShortcut(c.id);
                  exitSelect();
                }}
                onLabels={
                  business
                    ? (c) => {
                        setLabelFor(c.id);
                        exitSelect();
                      }
                    : undefined
                }
                onConfirm={setConfirm}
              />
            }
          />
        )}
      </AnimatePresence>
      <div data-under-select={selecting ? "" : undefined} inert={selecting || undefined} className={cn("transition-opacity duration-200", selecting && "opacity-0")}>
      {view === "chats" ? (
        <PageTitle
          title={t("chats.title")}
          trailing={
            <>
              {moreButton}
              <IconButton label={t("chats.newChat")} icon={Plus} size="md" tone="bar" tip="bottom" onClick={() => router.push("/new/chat")} />
            </>
          }
        />
      ) : (
        // Archived and Locked chats are a step in from Chats, with a way back, like a settings page.
        <header className={SUB_HEADER}>
          <IconButton label={t("chats.backToChats")} icon={BackChevron} mirror tone="ghost" onClick={() => setListView("chats")} />
          <h1 className={SUB_TITLE}>{view === "archived" ? t("chats.archived") : view === "requests" ? t("chats.requests.title") : t("chats.locked")}</h1>
          {view === "locked" && (
            <IconButton
              label={t("chats.lockAgain")}
              icon={Lock}
              tone="bar"
              onClick={() => {
                setLockedOpen(false);
                setListView("chats");
                // A locked chat that was open closes with them, rather than turning into the PIN screen beside the list.
                if (selectedId && lockedChats.some((c) => c.id === selectedId)) router.push("/chats");
                toast(t("chats.lockedHidden"));
              }}
            />
          )}
          {moreButton}
        </header>
      )}
      </div>
      </FoldTitle>
      <AnimatePresence initial={false}>
        {selecting && (
          <ChatSelectFoot
            key="select-foot"
            chats={pickedChats}
            onExit={exitSelect}
            onDelete={askDeleteSelected}
            onPin={(list) => {
              const unpin = list.every((c) => c.pinned);
              for (const c of list) if (c.pinned === unpin) pinChat.toggle(c);
              exitSelect();
            }}
            onMute={(c) => {
              actionsFor(c).mute();
              exitSelect();
            }}
          />
        )}
      </AnimatePresence>

      {view === "chats" && !selecting && (
        // Floats over the foot of the list. In the flow, the line would push the rows down between a press and its release,
        // so the click would land on the row above and do nothing.
        // It rides just above the tab bar, and follows it: when the bar steps down for the keyboard the line glides down
        // into its place, and back up with it (globals.css, data-rides-tab-bar).
        <div data-rides-tab-bar className="pointer-events-none absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+6rem)] z-30 flex flex-col items-center gap-2 px-4 md:bottom-5 md:px-5">
          {/* A new device's note about its earlier messages, while the other device is asked (history-share.tsx). */}
          <EarlierNotice />
          <AlertsNotice />
        </div>
      )}
      {/* The search sits close under the title, with room under it, so the first row's highlight (Locked chats, Communities,
          a chat) never touches it. On a phone, tapping it lifts it to the top (search-fold.tsx). */}
      <SearchBar
        fold={fold}
        className="px-4 pb-2.5 md:px-6"
        inputRef={searchRef}
        value={query}
        onValue={(v) => {
          setQuery(v);
          setSwiped(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            const first = rows()[0];
            if (first) {
              e.preventDefault();
              first.focus();
            }
          }
        }}
        placeholder={view === "locked" ? t("chats.search.locked") : view === "archived" ? t("chats.search.archived") : view === "requests" ? t("chats.requests.search") : t("chats.search.placeholder")}
        label={t("chats.search.label")}
      />

      <div
        ref={scrollRef}
        data-search-moves
        onKeyDown={onListKey}
        onScroll={() => swiped && setSwiped(null)}
        data-page-scroll
        data-search-tab={searching && view === "chats" ? searchTab : undefined}
        className="edge-top min-h-0 flex-1 overflow-y-auto overscroll-contain pb-28 md:pb-10"
      >
        {/* Telegram's tabs under the search: Chats, then media, links, files and voice found across every chat. Another tab hides
            the list's own results (globals.css, data-search-tab) and shows its pane. */}
        {searching && view === "chats" && <SearchTabs tab={searchTab} onTab={setSearchTab} />}
        {searching && view === "chats" && searchTab !== "chats" && (
          <div data-search-keep data-search-pane>
            <SearchKinds kind={searchTab} query={q} chatIds={scoped.filter((c) => !c.screen).map((c) => c.id)} />
          </div>
        )}
        {view === "chats" ? (
          <div data-search-aside="" data-aside-away={fold.on ? "" : undefined} className="group/chips relative">
          <div
            ref={filterRow}
            data-chat-filters
            className={cn("no-scrollbar edge-fade relative flex gap-2 overflow-x-auto px-4 pe-8 pt-3 pb-7 -mb-2 md:cursor-grab md:px-6 md:pe-8", headDrop && "list-drop")}
            role="tablist"
            aria-label={t("chats.filter.label")}
            // One stop in the tab order; the arrow keys move between the filters, as in any tab list.
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              e.preventDefault();
              const at = tabs.findIndex((f) => f.value === liveFilter);
              const to = (at + (dir === "rtl" ? -step : step) + tabs.length) % tabs.length;
              setFilter(tabs[to].value);
              setSwiped(null);
              e.currentTarget.querySelectorAll<HTMLButtonElement>("[role=tab]")[to]?.focus();
            }}
          >
            <span ref={filterPillRef} aria-hidden className="metal pointer-events-none absolute top-0 left-0 rounded-full opacity-0" />
            {tabs.map((f) => {
              const active = liveFilter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-pill-on={active ? "" : undefined}
                  tabIndex={active ? 0 : -1}
                  onClick={() => {
                    // A second tap on the folder you are in opens it for editing, as Telegram's folder tabs do.
                    const own = active ? folderOf(f.value, state.folders) : undefined;
                    if (own) return setFolderSheet({ open: true, folder: own });
                    setFilter(f.value);
                    setSwiped(null);
                  }}
                  className={cn(
                    "hit-area relative shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-[color,transform] duration-base active:scale-[0.96]",
                    active ? "text-(--metal-text)" : "glass text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span className="relative">
                    {/* A label's chip carries its colour as a dot before its name. */}
                    {f.color !== undefined && <span aria-hidden className="me-1.5 inline-block size-2 rounded-full align-[1px]" style={{ background: labelColor(f.color) }} />}
                    {f.label}
                    {f.unread > 0 && (
                      <span data-filter-unread className={cn("ms-1.5 inline-block min-w-[1.1rem] rounded-full px-1 text-center text-[11px] leading-[1.05rem] font-semibold tabular-nums", active ? "bg-(--metal-text)/15" : "bg-(--badge) text-(--badge-text)")}>
                        {format.number(f.unread)}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
            {/* Folders are made right here, at the end of the row, as WhatsApp's lists are. */}
            <button
              type="button"
              data-new-folder
              aria-label={t("chats.folders.new")}
              title={t("chats.folders.new")}
              onClick={() => setFolderSheet({ open: true, folder: null })}
              className="glass hit-area relative grid size-8 min-h-0 min-w-0 shrink-0 self-center place-items-center rounded-full text-muted-foreground transition-[color,transform] duration-base hover:text-foreground active:scale-[0.92]"
            >
              <Plus className="size-4" strokeWidth={2.2} aria-hidden />
            </button>
          </div>
          {/* On a computer, arrows at an end with more chips past it; they show while the pointer is over the row. */}
          {([-1, 1] as const).map((d) =>
            (d === -1 ? rowEnds.back : rowEnds.on) ? (
              <button
                key={d}
                type="button"
                tabIndex={-1}
                aria-label={t(d === -1 ? "common.back" : "common.next")}
                onClick={() => rowEnds.step(d)}
                data-chip-arrow={d === -1 ? "back" : "on"}
                className={cn(
                  "glass pointer-coarse:hidden absolute top-3 hidden size-[30px] place-items-center rounded-full text-muted-foreground opacity-0 transition-[opacity,color,transform] duration-base group-hover/chips:opacity-100 hover:text-foreground active:scale-[0.92] md:grid",
                  d === -1 ? "start-2" : "end-2",
                )}
              >
                {d === -1 ? <ChevronLeft className="size-4 rtl:rotate-180" strokeWidth={2.2} aria-hidden /> : <ChevronRight className="size-4 rtl:rotate-180" strokeWidth={2.2} aria-hidden />}
              </button>
            ) : null,
          )}
          </div>
        ) : (
          <div className="h-3" />
        )}

        {/* Archived, Locked chats and Requests as rows over the chats, as WhatsApp's Archived row is: the icon where a picture
            would be, the name, and how many on the far side. Only under All, and folded away while a search is on and while
            chats are being chosen: none of them can be chosen. */}
        <div data-search-aside="" data-aside-away={fold.on ? "" : undefined}>
        <Folding show={view === "chats" && !searching && !selecting && activeFilter === "all" && shortcuts.length > 0} id="list-rows">
          <div data-list-rows className={cn("-mt-1.5 pb-1", headDrop && "list-drop")}>
            {shortcuts.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={s.onClick}
                aria-label={s.ariaLabel}
                data-shortcut={s.key}
                className="focus-inset flex w-full items-center gap-3 px-4 py-2 text-start transition-colors duration-150 hover:bg-foreground/[0.05] active:bg-foreground/[0.1] md:gap-3.5 md:px-6"
              >
                <span className="flex w-[52px] shrink-0 justify-center text-foreground/70 md:w-[46px]">
                  <s.icon size={22} strokeWidth={1.8} aria-hidden />
                </span>
                <span className="min-w-0 flex-1 truncate text-[16px] font-semibold tracking-[-0.01em]">{s.label}</span>
                {s.badge}
              </button>
            ))}
            <div aria-hidden className="mx-5 mt-0.5 h-px bg-foreground/[0.07] md:mx-6" />
          </div>
        </Folding>
        </div>

        {/* The pinned people fold away as a search starts and back as it ends, rather than vanishing. */}
        <div data-search-aside="" data-aside-away={fold.on ? "" : undefined}>
        <Folding show={shortcutChats.length > 0 && view === "chats" && !searching && !selecting} id="shortcut-people">
          <div ref={shortcutRowRef} className="no-scrollbar edge-fade flex gap-4 overflow-x-auto px-4 pe-8 pt-1 pb-3 md:cursor-grab md:px-6 md:pe-8" aria-label={t("chats.shortcut.list")}>
            {shortcutChats.map((c, i) => (
              <motion.button
                key={c.id}
                initial={shortcutsRise ? { opacity: 0, transform: "scale(0.8)" } : false}
                animate={{ opacity: 1, transform: "scale(1)" }}
                transition={{ ...spring, delay: i * 0.04 }}
                onClick={() => router.push(`/chats/${c.id}`)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  openMenuFor(c, e.clientX, e.clientY);
                }}
                className="group flex w-[64px] shrink-0 flex-col items-center gap-1.5"
                aria-label={t("chats.shortcut.open", { name: c.name })}
              >
                <span className="rounded-full transition-transform duration-200 group-hover:-translate-y-0.5 group-active:scale-[0.96]">
                  <Avatar name={c.name} hue={c.hue} photo={c.photo} size={54} />
                </span>
                <span className="w-full truncate text-center text-[12px] font-medium">{c.name.split(" ")[0]}</span>
              </motion.button>
            ))}
          </div>
        </Folding>
        </div>

        <Folding show={searching && chats.length > 0 && view !== "requests"} id="results-chats">
          <ResultsHeading>{t("chats.title")}</ResultsHeading>
        </Folding>
        {/* The list is drawn fresh for each view and for search, so switching shows a new list rising in. */}
        {/* Parley AI, on this device, above the chats (assistant-row.tsx). */}
        {RELEASE.aiChat && view === "chats" && activeFilter === "all" && <AssistantRow query={shownQuery} selectedId={selectedId} desktop={desktop} />}
        {view === "requests" ? (
          <RequestRows key={`requests-${searching ? "search" : "list"}`} chats={chats} selectedId={selectedId} desktop={desktop} now={now} />
        ) : state.settings.pictureList && view === "chats" && !searching ? (
          <ChatFaces chats={chats} me={state.me} markRead={(id: Id) => rowProps(chats.find((c) => c.id === id)!).markRead(id)} onMenu={(id: Id, x: number, y: number) => rowProps(chats.find((c) => c.id === id)!).onMenu(x, y)} label={t("chats.title")} />
        ) : (
          <ChatRows key={`${view}-${searching ? "search" : "list"}`} listKey={`${view}-${searching ? "search" : "list"}`} swap={liveFilter} swapAt={tabs.findIndex((f) => f.value === liveFilter)} label={view === "archived" ? t("chats.archived") : view === "locked" ? t("chats.locked") : t("chats.title")} chats={chats} rowProps={rowProps} sign={dir === "rtl" ? -1 : 1} />
        )}
        <Folding show={view === "chats" && activeFilter === "favorites" && !searching && chats.length > 0} id="fav-edit">
          <div className="flex justify-center px-4 pt-4 pb-1">
            <Button variant="glass" size="sm" onClick={() => setFavoritesOpen(true)}>
              <Heart size={15} aria-hidden /> {t("chats.favorites.edit")}
            </Button>
          </div>
        </Folding>

        <Folding show={commonHits.length > 0} id="results-common">
          <section aria-labelledby="chat-search-common" data-search-common>
            <ResultsHeading id="chat-search-common" className="pt-4">
              {t("chats.search.groupsInCommon")}
            </ResultsHeading>
            <ul role="list" className="flex flex-col">
              {commonHits.map((hit) => (
                <li key={hit.chat.id}>
                  <Link scroll={false}
                    href={`/chats/${hit.chat.id}`}
                    data-row=""
                    className="focus-inset flex items-center gap-3.5 px-4 py-3 outline-none transition-colors duration-150 hover:bg-foreground/[0.065] focus-visible:bg-foreground/[0.06] active:bg-foreground/[0.1] md:mx-3 md:rounded-2xl md:px-3 md:py-2.5"
                  >
                    <Avatar name={hit.chat.name} hue={hit.chat.hue} photo={hit.chat.photo} size={desktop ? 46 : 52} />
                    <span className="min-w-0 flex-1">
                      <span dir="auto" className="block truncate text-start text-[0.96875rem] font-semibold tracking-[-0.01em]">{hit.chat.name}</span>
                      <span className="mt-0.5 block truncate text-[0.875rem] text-muted-foreground">
                        <Highlight text={t("chats.search.withNames", { names: new Intl.ListFormat(locale, { type: "conjunction" }).format(hit.with) })} query={q} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </Folding>

        <Folding show={messageHits.length > 0} id="results-messages">
          <section aria-labelledby="chat-search-messages">
            <ResultsHeading id="chat-search-messages" className="pt-4">
              {t("chats.search.messages")}
            </ResultsHeading>
            <ul role="list" className="flex flex-col">
              {messageHits.map((hit) => (
                <li key={hit.message.id}>
                  <MessageHitRow hit={hit} query={q} desktop={desktop} />
                </li>
              ))}
            </ul>
          </section>
        </Folding>

        <Folding show={searching && newPeople.length > 0} id="results-people">
          <section aria-labelledby="chat-search-people" data-search-people>
            <ResultsHeading id="chat-search-people" className="pt-4">
              {t("chats.new.onParley")}
            </ResultsHeading>
            <ul role="list" className="flex flex-col">
              {newPeople.map((u) => (
                <li key={u.id}>
                  <PersonHitRow user={u} query={q} desktop={desktop} />
                </li>
              ))}
            </ul>
          </section>
        </Folding>

        <Folding show={view === "chats" && filter === "all" && state.broadcasts.length > 0 && !selecting} id="broadcasts">
          <BroadcastSection query={shownQuery} selectedId={selectedId} compact={!desktop} />
        </Folding>

        {/* Someone new wrote first and there is nothing else yet: their request is right here, not behind the shortcut above
            under "No chats yet" (a first message to a new person used to land on a screen saying there were none). */}
        {!hasChats && view === "chats" && !searching && activeFilter === "all" && !lockedChats.length && requests.length > 0 && (
          <section aria-labelledby="chats-waiting-requests" data-waiting-requests>
            <ResultsHeading id="chats-waiting-requests">{t("chats.requests.title")}</ResultsHeading>
            <RequestRows chats={requests} selectedId={selectedId} desktop={desktop} now={now} />
          </section>
        )}
        {/* "No chats yet" when there are none at all; with every chat locked away (the Locked chats row above), a way to start one. */}
        {!hasChats && view === "chats" && !searching && activeFilter === "all" && (lockedChats.length > 0 || requests.length === 0) && (
          <Empty
            icon={MessageCircle}
            art="chats"
            tight
            title={lockedChats.length ? t("chats.nav.newChat") : t("chats.empty.title")}
            text={t("chats.empty.text")}
            action={
              // Find someone already here, or send your own link to someone who isn't yet (it opens a chat with you).
              // Side by side on a short screen, so both stay above the tab bar.
              <div className="flex flex-col items-center gap-1.5 [@media(max-height:700px)]:flex-row [@media(max-height:700px)]:flex-wrap [@media(max-height:700px)]:justify-center">
                <Button onClick={() => router.push("/new/chat")}>{t("chats.empty.action")}</Button>
                {!lockedChats.length && (
                  <Button variant="ghost" onClick={() => setInviting(true)}>
                    <UserPlus size={17} aria-hidden /> {t("settings.invite.someone")}
                  </Button>
                )}
              </div>
            }
          />
        )}
        {inviteSeen && <InviteSheet open={inviting} onClose={() => setInviting(false)} />}
        {/* Every empty list here is the one empty design (Empty, ui.tsx): a line picture, a title, and one way on. */}
        {/* Nothing found rises in softly, and goes as soon as something is. */}
        <AnimatePresence initial={false}>
          {noMatch && (
            <motion.div key="no-match" initial={{ opacity: 0, transform: "translateY(10px) scale(0.98)" }} animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transition: { duration: 0.12, ease: "easeOut" } }} transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}>
              <Empty compact icon={SearchX} art="search" title={t("chats.empty.noMatch", { query: shownQuery })} text={t("chats.empty.noMatchText")} />
            </motion.div>
          )}
        </AnimatePresence>
        {!searching && chats.length === 0 && hasChats && view === "chats" && activeFilter === "favorites" ? (
          // The Favourites filter with none yet: what it is, and a way to pick some.
          <div data-favorites-empty>
            <Empty
              compact
              icon={Heart}
              art="favourites"
              title={t("chats.favorites.none")}
              text={t("chats.favorites.noneText")}
              action={
                <Button size="sm" onClick={() => setFavoritesOpen(true)}>
                  <Heart size={15} aria-hidden /> {t("chats.favorites.emptyAction")}
                </Button>
              }
            />
          </div>
        ) : (
          !searching &&
          chats.length === 0 &&
          // Under All with every chat archived, the Archived row over the list says where they are; nothing more is drawn.
          (view === "chats" && activeFilter === "all" ? false : hasChats || view === "requests" || view === "chats") && (
            <Empty
              compact
              icon={view === "locked" ? Lock : view === "requests" ? MessageCircleQuestion : view === "archived" ? Archive : ListFilter}
              art={view === "archived" ? "archived" : view === "requests" ? "requests" : view === "locked" ? "locked" : "filter"}
              title={view === "archived" ? t("chats.empty.archived") : view === "locked" ? t("chats.empty.locked") : view === "requests" ? t("chats.requests.empty") : t("chats.empty.filter")}
              text={view === "archived" ? t("chats.empty.archivedText") : view === "requests" ? t("chats.requests.emptyText") : undefined}
              action={
                view === "chats" && activeFilter !== "all" ? (
                  <Button variant="glass" size="sm" onClick={() => setFilter("all")}>
                    {t("chats.empty.showAll")}
                  </Button>
                ) : undefined
              }
            />
          )
        )}
      </div>
      {mute.sheet}
      {openLocked.sheet}
      <ShortcutsSheet open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <FolderSheet open={folderSheet.open} onClose={() => setFolderSheet((s) => ({ ...s, open: false }))} folder={folderSheet.folder} onDelete={deleteFolder} />
      {plansSeen && <PlansHomeSheet open={plansOpen} onClose={() => setPlansOpen(false)} />}
      <AddToFolderSheet chatId={folderFor} onClose={() => setFolderFor(null)} />
      {pinChat.sheet}
      <LabelChatSheet chatId={labelFor} onClose={() => setLabelFor(null)} />
      <EditFavoritesSheet open={favoritesOpen} onClose={() => setFavoritesOpen(false)} />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      {decisions.sheets}
      <FeedbackSheet open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />

      <ActionMenu open={!!headerMenu} onClose={() => setHeaderMenu(null)} items={headerItems} anchor={headerMenu} />
      <ActionMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        items={menu ? chatItems(menu.chat) : []}
        anchor={menu ? { x: menu.x, y: menu.y } : null}
        title={menu?.chat.name}
      />
    </aside>
  );
});

type RowProps = Parameters<typeof ChatRowView>[0];

// The rows of one view. A new message moves its row to the top with a short spring; a row that is archived,
// deleted or filtered out slides away and the rows below close the gap. On first show the rows rise in turn.
function ChatRows({ chats, rowProps, sign, listKey, swap, swapAt, label }: { chats: Chat[]; rowProps: (chat: Chat) => RowProps; sign: number; listKey: string; swap: string; swapAt: number; label: string }) {
  // The first time each list shows in a visit (the page's first screen too), its rows come down into place from just above,
  // top row first, as WhatsApp's do (rows-drop, globals.css); coming back to Chats later, it is simply there. A chat that
  // arrives afterwards rises in on its own.
  const firstDrop = useFirstDrop(listKey ? "chat-rows" : "");
  // Drawn from this device's copy as the app starts (first-draw.ts), the rows the screen can show come first and the rest
  // straight after, without holding up the first frame: on a slow phone the whole list takes seconds to draw. The later
  // rows simply appear, below the fold.
  const [firstRows] = useState(() => (drawingFromDevice() ? Math.ceil(window.innerHeight / 60) + 2 : 0));
  const [allRows, setAllRows] = useState(!firstRows);
  useEffect(() => {
    if (allRows) return;
    // After the frame with the first rows has been painted.
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => startTransition(() => setAllRows(true)));
    });
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [allRows]);
  const shown = allRows ? chats : chats.slice(0, firstRows);
  // A filter chosen (All, Unread, Favourites, a folder) is simply the other list, there at once, as a phone's own filters
  // are: no slide or fade (it read as motion for its own sake, above all where the two lists were the same chats). A chat
  // that arrives or moves within a list still rises in and slides on its own.
  const [seenSwap, setSeenSwap] = useState(swap);
  const [swapped, setSwapped] = useState(false);
  if (seenSwap !== swap) {
    setSeenSwap(swap);
    setSwapped(true);
  }
  void swapAt;
  void sign;
  // (On a computer, one raised card under the pointer for the whole list, gliding from row to row: useHoverGlide.)
  const list = useHoverGlide<HTMLUListElement>(12, 3);
  return (
    <ul ref={list} key={swap} data-hover-glide="card" role="list" aria-label={label} className={cn("relative flex flex-col", firstDrop && !swapped && "rows-drop")}>
      <FlipList box={list} order={shown.map((c) => c.id).join(",")}>
        <KeptPresence initial={false}>
          {shown.map((chat, i) => (
            <ClosingRow
              key={chat.id}
              data-flip={chat.id}
              initial={firstRows && i >= firstRows ? false : { opacity: 0, transform: "translateX(0px) translateY(8px)" }}
              // The delay only plays when a row first appears; after that the row only moves (FlipList) or closes up as it goes.
              animate={{ opacity: 1, transform: "translateX(0px) translateY(0px)", transition: { ...spring, delay: stagger(i, 0.022, 12) }, transitionEnd: { transform: "none" } }}
              transition={spring}
            >
              <ChatRow {...rowProps(chat)} />
            </ClosingRow>
          ))}
        </KeptPresence>
      </FlipList>
    </ul>
  );
}

// Message requests, newest first. Each opens its chat, where Accept, Block, Report and Delete sit over the message box; the
// same four are in each row's menu (right-click, a long press, or the chevron on a computer). A request whose words look
// like a scam (lib/scam.ts, run here on what this browser has read) says so in its row.
function RequestRows({ chats, selectedId, desktop, now }: { chats: Chat[]; selectedId?: string; desktop: boolean; now: number | null }) {
  const router = useAppRouter();
  const { t } = useI18n();
  const [menu, setMenu] = useState<{ chat: Chat; x: number; y: number } | null>(null);
  const actions = useRequestActions((chat) => {
    if (selectedId === chat.id) router.replace("/chats");
  });
  const firstShow = useFirstShow("request-rows");
  const list = useHoverGlide<HTMLUListElement>(12, 3);
  const items = (chat: Chat): MenuItem[] => [
    { key: "accept", label: t("chats.requests.accept"), icon: Check, onSelect: () => void actions.accept(chat) },
    { key: "delete", label: t("chats.requests.delete"), icon: Trash2, onSelect: () => actions.remove(chat) },
    { key: "block", label: t("chats.requests.block"), icon: UserX, danger: true, divider: true, onSelect: () => actions.block(chat) },
    { key: "report", label: t("chats.requests.report"), icon: Flag, danger: true, onSelect: () => actions.report(chat) },
  ];
  return (
    <>
      <ul ref={list} data-hover-glide="card" role="list" aria-label={t("chats.requests.title")} className="relative flex flex-col">
        <FlipList box={list} order={chats.map((c) => c.id).join(",")}>
          <AnimatePresence initial={firstShow}>
            {chats.map((chat, i) => (
              <ClosingRow
                key={chat.id}
                data-flip={chat.id}
                initial={{ opacity: 0, transform: "translateY(8px) scale(1)" }}
                animate={{ opacity: 1, transform: "translateY(0px) scale(1)", transition: { ...spring, delay: stagger(i, 0.022, 12) } }}
                transition={spring}
              >
                <RequestRow chat={chat} selected={selectedId === chat.id} desktop={desktop} now={now} onMenu={(x, y) => setMenu({ chat, x, y })} />
              </ClosingRow>
            ))}
          </AnimatePresence>
        </FlipList>
      </ul>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={menu ? items(menu.chat) : []} anchor={menu ? { x: menu.x, y: menu.y } : null} title={menu?.chat.name} />
      {actions.sheets}
    </>
  );
}

// The checks on a stranger's words and name (lib/scam.ts, lib/identity-guard.ts) load with the first request row: most
// people have no requests, so the chat list doesn't carry them. A row shows its tag a moment after it first draws.
type StrangerChecks = { strangerWarning: typeof strangerWarning; copiedName: typeof copiedName };
let strangerChecks: StrangerChecks | null = null;
let strangerChecksLoad: Promise<StrangerChecks> | null = null;
function loadStrangerChecks(): Promise<StrangerChecks> {
  strangerChecksLoad ??= Promise.all([import("@/lib/scam"), import("@/lib/identity-guard")]).then(([scam, guard]) => {
    strangerChecks = { strangerWarning: scam.strangerWarning, copiedName: guard.copiedName };
    return strangerChecks;
  });
  return strangerChecksLoad;
}
function useStrangerChecks(): StrangerChecks | null {
  const [checks, setChecks] = useState(strangerChecks);
  useEffect(() => {
    if (checks) return;
    let live = true;
    loadStrangerChecks().then(
      (c) => live && setChecks(c),
      () => {
        // Not loaded (offline on a build whose file isn't kept): the next row to draw tries again.
        strangerChecksLoad = null;
      },
    );
    return () => {
      live = false;
    };
  }, [checks]);
  return checks;
}

function RequestRow({ chat, selected, desktop, now, onMenu }: { chat: Chat; selected: boolean; desktop: boolean; now: number | null; onMenu: (x: number, y: number) => void }) {
  const { state, markRead } = useApp();
  const { t, lang, dir, format } = useI18n();
  const checks = useStrangerChecks();
  const other = chat.memberIds.find((id) => id !== state.me.id) ?? "";
  const messages = state.messages[chat.id];
  const last = lastShown(messages);
  const placed = withPlaceName(previewOf(last, state, now, t, lang), last, usePlaceName(locationPin(last)));
  const preview = { ...placed, text: usePlanWords(last, placed.text, t) };
  // Marked when their messages asked for something scams ask for (lib/scam.ts), or when several people they wrote to blocked
  // or reported them. Writing to many people who mostly don't answer is said in the request, but isn't a mark on its own: a
  // school or a club writes to many people who only read.
  const flagged = !!chat.screen?.sender?.flagged;
  const scam = useMemo(
    () => state.settings.scamShield !== false && (flagged || (checks?.strangerWarning({ myId: state.me.id, senderId: other, messages: messages ?? [] }) ?? false)),
    [checks, state.me.id, state.settings.scamShield, other, messages, flagged],
  );
  // A stranger with the name of someone you know (lib/identity-guard.ts) says whose name it copies, before anything else.
  const copies = useMemo(() => {
    const them = state.users[other];
    if (!checks || !them || state.settings.scamShield === false) return null;
    const known = new Map<Id, User>();
    for (const c of state.chats) {
      if (c.screen || (c.kind !== "direct" && c.kind !== "group")) continue;
      for (const id of c.memberIds) if (id !== state.me.id && id !== other && state.users[id]) known.set(id, state.users[id]);
    }
    return checks.copiedName(them, [...known.values()]);
  }, [checks, state.users, state.chats, state.me.id, state.settings.scamShield, other]);
  const press = useRef<number | null>(null);
  const held = useRef(false);
  const sign = dir === "rtl" ? -1 : 1;
  const cancel = () => {
    if (press.current !== null) window.clearTimeout(press.current);
    press.current = null;
  };
  return (
    <div className="group relative" data-glide-row={desktop ? (selected ? "off" : "") : undefined}>
      {selected && desktop && <motion.span layoutId="row-active" className="glass absolute inset-x-3 inset-y-[3px] rounded-2xl" transition={spring} />}
      <Link scroll={false}
        href={`/chats/${chat.id}`}
        prefetch={false}
        data-row=""
        data-request-row={chat.id}
        draggable={false}
        aria-current={selected ? "page" : undefined}
        onPointerDown={(e) => {
          held.current = false;
          if (e.pointerType === "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          cancel();
          press.current = window.setTimeout(() => {
            held.current = true;
            press.current = null;
            onMenu(r.left + 24, r.bottom);
          }, 460);
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onPointerLeave={cancel}
        onContextMenu={(e) => {
          e.preventDefault();
          cancel();
          if (held.current) return;
          onMenu(e.clientX, e.clientY);
        }}
        onClick={(e) => {
          if (held.current) {
            e.preventDefault();
            held.current = false;
            return;
          }
          noteUnreadAtOpen(chat.id, chat.unread);
          markRead(chat.id);
        }}
        className={cn(
          "focus-inset relative flex items-center gap-3.5 px-4 py-3 outline-none select-none [-webkit-touch-callout:none] transition-colors duration-150 md:mx-3 md:rounded-2xl md:px-3 md:py-2.5",
          "focus-visible:bg-foreground/[0.06] active:bg-foreground/[0.1] md:active:bg-transparent",
        )}
      >
        <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={desktop ? 46 : 52} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className="truncate text-[0.96875rem] leading-snug font-semibold tracking-[-0.01em]">{chat.name}</span>
            {chat.lastAt > 0 && (
              <span suppressHydrationWarning className={cn("shrink-0 text-[12px] leading-snug whitespace-nowrap text-muted-foreground tabular-nums", desktop && "group-hover:invisible group-focus-within:invisible")}>
                {format.listTime(chat.lastAt)}
              </span>
            )}
          </span>
          {/* The room for the row's options button is always kept on desktop, so hovering moves nothing. */}
          <span className="mt-0.5 flex items-center gap-1.5 md:pe-7">
            {copies ? (
              <span data-copy-tag className="inline-flex min-w-0 shrink items-center gap-1 rounded-full bg-(--danger)/10 px-1.5 py-px text-[11px] leading-[16px] font-semibold text-(--danger)">
                <UserX size={11} strokeWidth={2.2} aria-hidden className="shrink-0" />
                <span className="truncate">{t("chats.requests.copiesName", { name: copies.name })}</span>
              </span>
            ) : scam ? (
              <span data-scam-tag className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--danger)/10 px-1.5 py-px text-[11px] leading-[16px] font-semibold text-(--danger)">
                <ShieldAlert size={11} strokeWidth={2.2} aria-hidden />
                {t("chats.requests.scam")}
              </span>
            ) : null}
            <span dir="auto" className="min-w-0 flex-1 truncate text-start text-[0.875rem] leading-snug text-muted-foreground">
              {preview.icon && <preview.icon size={14} className="me-1 -mt-0.5 inline align-middle" />}
              {preview.text}
            </span>
            {chat.unread > 0 && (
              // Quiet: grey, and never in the Chats badge.
              <span data-unread="muted" aria-label={t("chats.unreadMuted", { count: chat.unread })} className="grid h-[21px] min-w-[21px] shrink-0 place-items-center rounded-full bg-muted-foreground px-1.5 text-[11.5px] font-bold text-background tabular-nums">
                {format.number(chat.unread)}
              </span>
            )}
          </span>
        </span>
      </Link>
      {desktop && (
        <button
          type="button"
          aria-label={t("chats.row.options", { name: chat.name })}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onMenu(sign === 1 ? r.right - 264 : r.left, r.bottom + 4);
          }}
          // Shown only under a pointer: a finger touches and holds the row instead, and an unseen button there would catch taps.
          className="touch:hidden hit-area absolute end-4 top-[7px] grid size-7 place-items-center rounded-full text-muted-foreground opacity-0 transition-[opacity,background-color,color] duration-150 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-foreground/[0.08] hover:text-foreground focus-visible:opacity-100"
        >
          <ChevronDown size={17} />
        </button>
      )}
    </div>
  );
}


// Someone on Parley you have no chat with yet: tap to open one, as New chat's "On Parley" rows do.
function PersonHitRow({ user, query, desktop }: { user: User; query: string; desktop: boolean }) {
  const { sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useAppRouter();
  const [opening, setOpening] = useState(false);
  const open = async () => {
    if (opening) return;
    setOpening(true);
    const res = await answered(() => openDirect(user.id));
    setOpening(false);
    if (!res.ok) return toast(errorText(res));
    await sync();
    startedChat(router, `/chats/${res.chatId}`);
  };
  return (
    <button
      type="button"
      onClick={() => void open()}
      data-row=""
      className="focus-inset flex w-full items-center gap-3.5 px-4 py-3 text-start outline-none transition-colors duration-150 hover:bg-foreground/[0.065] focus-visible:bg-foreground/[0.06] active:bg-foreground/[0.1] md:mx-3 md:w-[calc(100%-1.5rem)] md:rounded-2xl md:px-3 md:py-2.5"
    >
      <Avatar name={user.name} hue={user.hue} photo={user.photo} size={desktop ? 46 : 52} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[0.96875rem] font-semibold tracking-[-0.01em]">
          <Highlight text={user.name} query={query} />
        </span>
        <span className="mt-0.5 block truncate text-[0.875rem] text-muted-foreground">
          {opening ? t("chats.new.opening") : <Highlight text={"@" + user.handle} query={query} />}
        </span>
      </span>
      <MessageCirclePlus size={19} aria-hidden className="shrink-0 text-muted-foreground" />
    </button>
  );
}

// One message found by the search: the chat it's in, who said it, and the words around the match.
function MessageHitRow({ hit, query, desktop }: { hit: MessageHit; query: string; desktop: boolean }) {
  const { state } = useApp();
  const { format } = useI18n();
  const { chat, message: m } = hit;
  const mine = m.senderId === state.me.id;
  const sender = !mine && chat.kind !== "direct" ? state.users[m.senderId]?.name.split(" ")[0] : null;
  return (
    <Link scroll={false}
      href={`/chats/${chat.id}#m-${m.id}`}
      prefetch={false}
      data-row=""
      className="focus-inset flex items-center gap-3.5 px-4 py-3 outline-none transition-colors duration-150 hover:bg-foreground/[0.065] focus-visible:bg-foreground/[0.06] active:bg-foreground/[0.1] md:mx-3 md:rounded-2xl md:px-3 md:py-2.5"
    >
      <Avatar name={chat.name} hue={chat.hue} photo={chat.photo} size={desktop ? 46 : 52} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-[0.96875rem] font-semibold tracking-[-0.01em]">{chat.name}</span>
          <span suppressHydrationWarning className="shrink-0 text-[12px] text-muted-foreground">
            {format.listTime(m.createdAt)}
          </span>
        </span>
        <span className="mt-0.5 flex items-center gap-1.5">
          {mine && <Ticks ticks={m.ticks} className="shrink-0 text-muted-foreground" />}
          <span dir="auto" className="min-w-0 flex-1 truncate text-start text-[0.875rem] text-muted-foreground">
            {sender && <span className="text-foreground/70">{sender}: </span>}
            <Highlight text={snippet(messageText(m), query)} query={query} />
          </span>
        </span>
      </span>
    </Link>
  );
}

type SwipeTone = "read" | "pin" | "mute" | "delete" | "archive";
const SWIPE_TONE: Record<SwipeTone, string> = {
  read: "bg-(--read) text-(--read-text)",
  pin: "bg-(--swipe-pin) text-white",
  mute: "bg-(--swipe-mute) text-white",
  delete: "bg-(--destructive) text-(--destructive-foreground)",
  archive: "metal",
};

function SwipeButton({ tone, icon: Icon, label, onClick }: { tone: SwipeTone; icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onClick}
      className={cn("flex h-full flex-col items-center justify-center gap-1 text-[11.5px] font-medium transition-[filter] active:brightness-90", SWIPE_TONE[tone])}
      style={{ width: SWIPE_W }}
    >
      <Icon size={19} strokeWidth={1.9} />
      <span className="max-w-full truncate px-1">{label}</span>
    </button>
  );
}

// A row is drawn again only when something it shows changes: its chat, its messages, what is still sending there, the
// people it names, who is typing, or how it is shown. Before, every change anywhere (a message in another chat, someone
// typing elsewhere) drew every row: with 40 chats, one incoming message drew all 40 (about 0.4 s on a slow phone). The
// functions a row is given act through the list's latest state (ChatList, `latest`), so a row drawn earlier never acts
// on an old one.
const ChatRow = memo(ChatRowView, (a, b) =>
  a.chat === b.chat &&
  a.ring === b.ring &&
  a.ringPieces === b.ringPieces &&
  a.messages === b.messages &&
  a.call === b.call &&
  a.labels === b.labels &&
  a.pending === b.pending &&
  a.me === b.me &&
  a.users === b.users &&
  a.selected === b.selected &&
  a.desktop === b.desktop &&
  a.touch === b.touch &&
  a.now === b.now &&
  a.query === b.query &&
  a.open === b.open &&
  a.locale === b.locale &&
  !!a.select === !!b.select &&
  a.select?.picked === b.select?.picked &&
  a.typers.length === b.typers.length &&
  a.typers.every((x, i) => x.name === b.typers[i].name && x.kind === b.typers[i].kind),
);

function ChatRowView({
  chat,
  ring,
  ringPieces,
  messages,
  call,
  labels,
  pending,
  me,
  users,
  markRead,
  selected,
  desktop,
  touch,
  now,
  query,
  open,
  onSwipe,
  onMenu,
  onHold,
  actions,
  typers,
  locale,
  select,
}: {
  chat: Chat;
  // The person's story ring, in a one-to-one chat (StatusHalo).
  ring: "new" | "seen" | null;
  ringPieces: string;
  // This chat's messages, and the newest thing this screen is still sending in it (a photo going up, or one that failed).
  messages: Message[];
  // The chat's newest call, if it has had one (it shows as the latest line when nothing was said after it).
  call: CallLog | undefined;
  // A business's labels on this chat (labels.tsx), shown as dots by its name.
  labels: ChatLabel[];
  pending: Outgoing | undefined;
  me: User;
  users: State["users"];
  markRead: (chatId: Id) => void;
  selected: boolean;
  desktop: boolean;
  // A finger's screen: on a tablet's wide list the rows swipe for their actions, as on a phone.
  touch: boolean;
  // Null until mounted; a mute then shows without its time left.
  now: number | null;
  query: string;
  // This row's swipe actions are showing.
  open: boolean;
  onSwipe: (open: boolean) => void;
  onMenu: (x: number, y: number) => void;
  // Held with a finger: choosing starts, with this chat chosen.
  onHold: () => void;
  actions: RowActions;
  typers: { name: string; kind: TypingKind }[];
  locale: string;
  // Select mode: the row shows a tick, and a tap picks it instead of opening the chat.
  select?: { picked: boolean; toggle: () => void };
}) {
  // Who you are and the people, as the preview and the names read them.
  const state = { me, users };
  const router = useAppRouter();
  const reduce = useReduceMotion();
  const calm = useCalmMotion();
  const still = reduce || calm;
  const { t, lang, dir, format } = useI18n();
  const activity = activityLine(typers, chat.kind === "direct", "list", t, locale);
  // Swipes and the actions under them follow the reading direction: "end" actions sit at the row's end.
  const sign = dir === "rtl" ? -1 : 1;
  const startW = SWIPE_W * START_ACTIONS;
  const endW = SWIPE_W * END_ACTIONS;
  const x = useMotionValue(0);
  // The row only needs a solid background (and the actions only show) while it is pulled aside.
  const rowBg = useTransform(x, (v) => (v === 0 ? "transparent" : "var(--background)"));
  const startVisible = useTransform(x, (v) => (v * sign > 0 ? "visible" : "hidden"));
  const endVisible = useTransform(x, (v) => (v * sign < 0 ? "visible" : "hidden"));
  const dragged = useRef(false);
  const dragFrom = useRef(0);
  // Which side's actions the row would open to if let go now (1 the start, -1 the end, 0 neither). Crossing into one ticks.
  const armedSide = useRef(0);
  // Long press: a held touch opens the row's menu, as a right-click does with a mouse.
  const press = useRef<{ timer: number; x: number; y: number } | null>(null);
  const held = useRef(false);
  // The row sinks a touch while held, moved directly rather than through a re-render, so a drag that starts from the press
  // isn't held up by one.
  const sink = useMotionValue(1);
  const sunk = useRef(false);
  const setHolding = (on: boolean) => {
    if (on === sunk.current) return;
    sunk.current = on;
    springTo(sink, on ? 0.985 : 1, { duration: on ? 0.42 : 0.18, ease: "easeOut" });
  };
  const selecting = !!select;
  // A finger swipes a row aside for its actions: on a phone, and on a tablet's wide list too. A mouse has the row's chevron.
  const swipes = !desktop || touch;

  // What this screen is still sending here (a photo going up, or a message that didn't go) shows as the
  // chat's latest, with a clock or a red mark, until it's sent.
  const outgoing = pending;
  const said = lastShown(messages);
  const meId = me.id;
  const callLast = useMemo(() => (call && (!said || call.at > said.createdAt) ? callMessage(chat, call, meId) : undefined), [call, said, chat, meId]);
  const sentLast = callLast ?? said;
  const pendingLast = outgoing && (!sentLast || outgoing.message.createdAt >= sentLast.createdAt) ? outgoing : undefined;
  const last = pendingLast?.message ?? sentLast;
  // The time of what the row shows: with the newest message deleted, the one before it.
  const lastAt = Math.max(said?.createdAt ?? chat.lastAt, pendingLast?.message.createdAt ?? 0, callLast?.createdAt ?? 0);
  const placed = withPlaceName(previewOf(last, state, now, t, lang), last, usePlaceName(locationPin(last)));
  const preview = { ...placed, text: usePlanWords(last, placed.text, t) };
  // Someone mentioned you in a message you haven't read yet: an "@" sits by the count, as in WhatsApp.
  const unreadMention = chat.kind !== "direct" && chat.unread > 0 && messages.slice(-chat.unread).some((m) => !m.deleted && mentionsUser(m, state.me.id) !== null);
  const fromMe = last?.senderId === state.me.id;
  // System lines ("Ada changed the group photo") already name who did it.
  const senderName = last && !fromMe && chat.kind !== "direct" && last.kind !== "system" ? state.users[last.senderId]?.name.split(" ")[0] : null;
  // Message yourself: your own picture (your initials without a photo), and a "You" tag by its name.
  const selfChat = chat.kind === "direct" && chat.memberIds.every((id) => id === state.me.id);
  // A group still on its safety card is quiet as a muted one is, and its row says who added you rather than what was said.
  const safety = chat.screen?.kind === "group";
  const muted = safety || (now === null ? chat.mutedUntil !== 0 : isMuted(chat, now));
  const muteLeft = now === null ? null : muteLeftShort(chat, now, lang);
  const adderFirst = safety ? (state.users[chat.screen?.by ?? ""]?.name ?? t("common.unknown")).split(" ")[0] : "";

  const snap = (to: number) => springTo(x, to, spring);

  // Another row opened, the list scrolled, or a menu took over: this one closes.
  const closeSwipe = useEffectEvent(() => {
    if (x.get() !== 0) snap(0);
  });
  useEffect(() => {
    if (!open) closeSwipe();
  }, [open]);

  const close = () => {
    snap(0);
    onSwipe(false);
  };
  const run = (fn: () => void) => () => {
    close();
    fn();
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    // Where the row would come to rest, from where it is and how fast it was moving, in reading direction.
    const at = x.get() * sign;
    const projected = at + info.velocity.x * sign * 0.12;
    const stops = dragFrom.current < 0 ? [-endW, 0] : dragFrom.current > 0 ? [0, startW] : [-endW, 0, startW];
    const to = stops.reduce((best, s) => (Math.abs(s - projected) < Math.abs(best - projected) ? s : best), 0);
    snap(to * sign);
    onSwipe(to !== 0);
  };

  const cancelPress = () => {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = null;
    setHolding(false);
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    dragged.current = false;
    held.current = false;
    if (selecting) return;
    if (e.pointerType === "mouse") return;
    cancelPress();
    setHolding(true);
    press.current = {
      x: e.clientX,
      y: e.clientY,
      timer: window.setTimeout(() => {
        held.current = true;
        press.current = null;
        setHolding(false);
        haptic("light");
        // Lifting the finger must not take the chat back off.
        swallowNextClick();
        onHold();
      }, 460),
    };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const p = press.current;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) cancelPress();
  };

  const onContextMenu = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (selecting) return;
    cancelPress();
    if (held.current) return;
    // From the keyboard's context-menu key there's no pointer, so the menu opens under the row.
    if (e.clientX === 0 && e.clientY === 0) {
      const r = e.currentTarget.getBoundingClientRect();
      return onMenu(sign === 1 ? r.left + 56 : r.right - 320, r.bottom - 6);
    }
    onMenu(e.clientX, e.clientY);
  };

  return (
    <div className="scroll-rise relative overflow-hidden md:overflow-visible">
      {swipes && (
        <>
          <motion.div className="absolute inset-y-0 start-0 flex" style={{ width: startW, visibility: startVisible }} aria-hidden={!open}>
            <SwipeButton tone="read" icon={chat.unread ? Eye : EyeOff} label={chat.unread ? t("chats.swipe.read") : t("chats.swipe.unread")} onClick={run(actions.read)} />
            <SwipeButton tone="pin" icon={chat.pinned ? PinOff : Pin} label={chat.pinned ? t("chats.swipe.unpin") : t("chats.swipe.pin")} onClick={run(actions.pin)} />
          </motion.div>
          <motion.div className="absolute inset-y-0 end-0 flex" style={{ width: endW, visibility: endVisible }} aria-hidden={!open}>
            <SwipeButton tone="mute" icon={muted ? Bell : BellOff} label={muted ? t("chats.swipe.unmute") : t("chats.swipe.mute")} onClick={run(actions.mute)} />
            <SwipeButton tone="delete" icon={Trash2} label={t("common.delete")} onClick={run(actions.remove)} />
            {chat.locked ? (
              <SwipeButton tone="archive" icon={Lock} label={t("chats.locked")} onClick={close} />
            ) : (
              <SwipeButton tone="archive" icon={chat.archived ? ArchiveRestore : Archive} label={chat.archived ? t("chats.swipe.restore") : t("chats.swipe.archive")} onClick={run(actions.archive)} />
            )}
          </motion.div>
        </>
      )}
      <motion.div
        style={{ x: swipes ? x : 0, scale: sink, backgroundColor: swipes ? rowBg : undefined }}
        drag={!swipes || selecting ? false : "x"}
        dragConstraints={sign === 1 ? { left: -endW, right: startW } : { left: -startW, right: endW }}
        dragElastic={0.08}
        dragDirectionLock
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true;
          dragFrom.current = x.get() * sign;
          armedSide.current = dragFrom.current > 0 ? 1 : dragFrom.current < 0 ? -1 : 0;
          cancelPress();
          // Closing whichever other row is open re-draws the list: that waits, so the drag's first frames don't.
          if (!open) startTransition(() => onSwipe(true));
        }}
        onDrag={() => {
          // Past half of a side's actions the row stays open there when let go: felt as it crosses (lib/haptics.ts).
          const at = x.get() * sign;
          const side = at > startW / 2 ? 1 : at < -endW / 2 ? -1 : 0;
          if (side === armedSide.current) return;
          armedSide.current = side;
          if (side !== 0) haptic("selection");
        }}
        onDragEnd={onDragEnd}
        className="group relative md:bg-transparent"
        // Under a pointer a row lifts onto the same raised card the open chat sits on, a touch lighter, rather than taking a
        // flat tint edge to edge: the list's one card, which glides to it (ChatRows, useHoverGlide).
        data-glide-row={desktop ? (selected ? "off" : "") : undefined}
      >
        {selected && desktop && <motion.span layoutId="row-active" className="glass absolute inset-x-3 inset-y-[3px] rounded-2xl" transition={spring} />}
        <Link scroll={false}
          href={`/chats/${chat.id}`}
          prefetch={false}
          data-row=""
          data-select-id={selecting ? chat.id : undefined}
          role={selecting ? "checkbox" : undefined}
          aria-checked={select ? select.picked : undefined}
          draggable={false}
          aria-current={selected ? "page" : undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={cancelPress}
          onPointerCancel={cancelPress}
          onPointerLeave={cancelPress}
          onContextMenu={onContextMenu}
          onClick={(e) => {
            if (select) {
              e.preventDefault();
              select.toggle();
              return;
            }
            // A tap that ended a drag or a long press, or a tap on a row whose actions are showing, isn't a visit.
            if (dragged.current || held.current || x.get() !== 0) {
              e.preventDefault();
              if (!dragged.current && x.get() !== 0) close();
              dragged.current = false;
              held.current = false;
              return;
            }
            if (e.metaKey || e.ctrlKey) return;
            noteUnreadAtOpen(chat.id, chat.unread);
            markRead(chat.id);
            // Beside the list, the chat comes in where it shows (chat-morph.ts); on a phone the chat is
            // pushed over the list instead (screen-push.tsx). The move is made here, not by the link.
            e.preventDefault();
            const pushed = !window.matchMedia(SPLIT_QUERY).matches;
            openChatWithFlight(e.currentTarget.querySelector<HTMLElement>("[data-chat-avatar]"), chat.id, () => router.push(`/chats/${chat.id}`), still || pushed);
          }}
          className={cn(
            // A row on a phone: the picture on the screen's 16px column, the words a step from it and sitting a little high
            // against it (the name near the picture's top, the last message under it), as a phone's list reads.
            "relative flex items-center gap-3 ps-[calc(1rem+var(--pick))] pe-4 py-[7px] outline-none select-none [-webkit-touch-callout:none] md:gap-3.5 md:ps-[calc(1.5rem+var(--pick))] md:pe-6 md:py-2.5",
            "focus-inset focus-visible:bg-foreground/[0.06]",
            // Not while choosing: the rows rise under the finger as it starts, and the next one lit up for a moment. The tick answers.
            !selecting && "active:bg-foreground/[0.1] md:active:bg-transparent",
          )}
          style={pickSlide(selecting)}
        >
          {/* Choosing: a circle slides in at the start of the row as the row makes just that much room (select-foot.tsx). */}
          <PickSlot on={selecting} picked={!!select?.picked} className="start-4 md:start-6" />
          <span data-chat-avatar className="flex shrink-0">
            <StatusHalo ring={selfChat ? null : ring} segments={[...ringPieces].map((c) => c === "1")}>
              <Avatar name={selfChat ? state.me.name : chat.name} hue={chat.hue} photo={chat.photo} size={desktop ? 46 : 52} />
            </StatusHalo>
          </span>
          <span className="-mt-1 min-w-0 flex-1 md:mt-0">
            <span className="flex items-baseline justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1.5">
                <span className="truncate text-[0.96875rem] leading-snug font-semibold tracking-[-0.01em]">
                  <Highlight text={chat.name} query={query} />
                </span>
                {selfChat && <span className="shrink-0 rounded-full bg-foreground/[0.07] px-1.5 py-px text-[10.5px] leading-[16px] font-semibold text-muted-foreground">{t("common.you")}</span>}
                <LabelDots labels={labels} named={desktop} />
                {safety ? <ShieldQuestion size={14} strokeWidth={1.9} aria-label={t("chats.requests.reviewGroup")} className="shrink-0 text-muted-foreground" /> : muted && <MuteMark chat={chat} left={muteLeft} />}
              </span>
              {lastAt > 0 && (
                <span suppressHydrationWarning className={cn("shrink-0 text-[12px] leading-snug whitespace-nowrap tabular-nums", chat.unread && !muted ? "font-semibold text-(--fresh-ink)" : "text-muted-foreground", desktop && "group-hover:invisible group-focus-within:invisible")}>
                  {format.listTime(lastAt)}
                </span>
              )}
            </span>
            {/* Nothing here changes on hover: the pin and the unread count keep their places (the options button sits above this line). */}
            <span className="mt-0.5 flex items-center gap-1.5">
              <AnimatePresence initial={false} mode="popLayout">
                {safety ? (
                  <motion.span key="safety" initial={false} className="flex min-w-0 flex-1 items-center gap-1.5">
                    <span data-safety-row className="min-w-0 flex-1 truncate text-start text-[0.875rem] leading-snug text-muted-foreground">
                      {t("chats.requests.addedBy", { name: adderFirst })}
                    </span>
                  </motion.span>
                ) : activity ? (
                  <motion.span
                    key={activity.kind}
                    initial={{ opacity: 0, transform: "translateY(6px)" }}
                    animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                    exit={{ opacity: 0, transform: "translateY(-6px)" }}
                    transition={fadeFast}
                    className="flex min-w-0 flex-1 items-center gap-2 text-[0.875rem] font-medium text-(--fresh-ink)"
                  >
                    <ActivityMark kind={activity.kind} className="shrink-0" />
                    <span className="truncate">{activity.text}</span>
                  </motion.span>
                ) : (
                  <motion.span
                    key="preview"
                    initial={{ opacity: 0, transform: "translateY(6px)" }}
                    animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                    exit={{ opacity: 0, transform: "translateY(-6px)" }}
                    transition={fadeFast}
                    className="flex min-w-0 flex-1 items-center gap-1.5"
                  >
                    {pendingLast?.error ? (
                      <AlertCircle size={14} aria-label={t("thread.send.notSent")} className="shrink-0 text-(--danger)" />
                    ) : (
                      fromMe && last && last.kind !== "system" && <Ticks ticks={last.ticks} className="shrink-0 text-muted-foreground" />
                    )}
                    <span dir="auto" className="min-w-0 flex-1 truncate text-start text-[0.875rem] leading-snug text-muted-foreground">
                      {senderName && <span className="text-foreground/70">{senderName}: </span>}
                      {preview.icon && <preview.icon size={14} className={cn("me-1 -mt-0.5 inline align-middle", preview.missed && "text-(--danger)")} />}
                      {!last ? (
                        // Nothing said here yet: a quiet line rather than an empty one.
                        <span className="text-muted-foreground/75">{selfChat ? t("chats.messageYourselfHint") : t("chats.palette.noMessages")}</span>
                      ) : preview.you ? (
                        preview.text.split(preview.you).map((part, i) => (
                          <span key={i}>
                            {i > 0 && <span className="font-semibold text-foreground">{t("chats.mentionYou")}</span>}
                            {part}
                          </span>
                        ))
                      ) : (
                        preview.text
                      )}
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>
              {chat.pinned && <Pin size={14} strokeWidth={1.8} aria-hidden className="shrink-0 rotate-45 fill-current text-muted-foreground" />}
              {unreadMention && !safety && (
                <span aria-label={t("chats.mentioned")} title={t("chats.mentioned")} className={cn("grid size-[21px] shrink-0 place-items-center rounded-full text-[12px] font-bold", muted ? "bg-muted-foreground text-background" : "bg-(--badge) text-(--badge-text)")}>
                  @
                </span>
              )}
              {/* A muted chat still counts what's new, in grey, and leaves it out of the Chats tab badge. */}
              <PopBadge
                show={chat.unread > 0}
                value={chat.unread}
                data-unread={muted ? "muted" : "loud"}
                label={muted ? t("chats.unreadMuted", { count: chat.unread }) : t("chats.unread", { count: chat.unread })}
                className={cn(
                  "grid h-[21px] min-w-[21px] shrink-0 place-items-center rounded-full px-1.5 text-[11.5px] font-bold tabular-nums",
                  muted ? "bg-muted-foreground text-background" : "bg-(--badge) text-(--badge-text)",
                )}
              >
                {format.number(chat.unread)}
              </PopBadge>
            </span>
          </span>
        </Link>
        {desktop && !touch && !selecting && (
          <button
            type="button"
            aria-label={t("chats.row.options", { name: chat.name })}
            onClick={(e) => {
              e.stopPropagation();
              const r = e.currentTarget.getBoundingClientRect();
              onMenu(sign === 1 ? r.right - 264 : r.left, r.bottom + 4);
            }}
            className="hit-area absolute end-4 top-[7px] grid size-7 place-items-center rounded-full text-muted-foreground opacity-0 transition-[opacity,background-color,color] duration-150 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-foreground/[0.08] hover:text-foreground focus-visible:opacity-100"
          >
            <ChevronDown size={17} />
          </button>
        )}
      </motion.div>
    </div>
  );
}
