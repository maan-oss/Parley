"use client";

import { useMessageEffects } from "./effects-watch";
import dynamic from "next/dynamic";

import { takeUnreadAtOpen } from "@/lib/unread-at-open";
import { JUMP_EVENT, goBack, useAppRouter } from "./app-nav";
import { EDIT_WINDOW_MS, MAX_PINS, UNSEND_WINDOW_MS, type PinFor } from "@/lib/message-policy";
import { isPinMessage, pinChange, pinnedNow } from "@/lib/pins";
import { AnimatePresence, Reorder, useDragControls } from "motion/react";
import { RevealLine } from "./reveal-line";
import * as motion from "motion/react-m";
import { copyToClipboard } from "@/lib/clipboard";
import { glintMessage } from "./glint";
import { useReadyWallpaper } from "./wallpaper-ready";
import { useGlassTone } from "./glass-tone";
import { SearchMorph } from "./search-morph";
import { livingSceneOf } from "./living-scene";
import { RainbowEdge } from "./rainbow-edge";
import { posterTone } from "./banner-tone";
import { answered } from "@/lib/i18n/errors";
import { Fragment, startTransition, useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode, type PointerEvent as ReactPointerEvent } from "react";
import { onChatSearch, takeChatSearch } from "./chat-search";
import { CircleX, ArrowLeft, BellOff, Bell, Check, ChevronDown, Download, Eraser, Ellipsis, Flag, Forward, List, Lock, LogOut, Pencil, Pin, PinOff, Plus, Reply, RotateCw, Search, Smile, Star, StarOff, Timer, Trash2, Wallpaper, X, Copy, Info, UserX, UserCheck, Megaphone, ListChecks, ShieldCheck, CalendarClock, MessageCircleX, FolderDown, FolderOpen, MessageCircle, Heart, HeartOff, AlarmClock, Image as ImageIcon, Link2, FileText, Mic, Captions, Pause, Play, StickyNote, GripVertical } from "lucide-react";
import { messageText } from "./search-results";
import { canFavorite, isFavorite } from "@/lib/favorites";
import { firstLink } from "@/lib/message-meta";
import { isMoney } from "@/lib/is-money";
import { useMemberTags } from "./member-tags";
import { useToggleFavorite } from "./favorite-toggle";
import { RemindMessageSheet, reminderWhen } from "./reminders";
import { MoneySheet } from "./chip-sheets";
import { CHIP_EVENT, type ChipOpen } from "./messages";
import { EVENT_DRAFT } from "./event-sheet";
import { warmDirect } from "@/lib/e2e/client";
import type { MoneyChip } from "@/lib/chips";
import { reminderOf } from "./reminder-store";
import { DayCalendar } from "./schedule";
import { favouriteSticker, isFavourite, stickerRefOf } from "@/lib/sticker-store";
import { favouriteChatGif, gifIdOf, isGifFavourite } from "@/lib/gif-store";
import { isGif } from "@/lib/gifs";
import { anyFlying, isFlying } from "@/lib/send-flight";
import { mayInGroup } from "@/lib/groups";
import { systemText } from "@/lib/notices";
import { clearPrivateReply, peekPrivateReply, quotedFrom, setPrivateReply } from "@/lib/private-reply";
import { CLEAR_CHAT_EVENT, type ClearChatRequest } from "./clear-chat";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import { EMOJI_QUICK, bubbleAccentStyle, findWallpaper, onPage } from "@/lib/look";
import { usePhotoAccent } from "./photo-accent";
import { AUTO_BUBBLE, bubbleColourStyle, bubbleShape, chatBubble } from "@/lib/bubbles";
import { sameDay } from "@/lib/format";
import { isMuted } from "@/lib/mute";
import type { Chat, Id, Message, Meta, ScheduledCall, State, User } from "@/lib/types";
import { openInfoWithFlight } from "./chat-morph";
import { GLASS_KEY, PortraitHead } from "./portrait-head";
import { useApp, type SendInput, useOutbox, useTyping, useCalmMotion, useShownLink } from "./provider";
import { motionReduced, springCss } from "./spring-css";
import { SelectFoot, SelectTop } from "./select-foot";
import { PickMark, BackChevron, Avatar, ActionMenu, Sheet, Button, IconButton, Spinner, spring, useIsDesktop, useNow, usePrefersReducedMotion, type MenuItem, ConfirmSheet, PopBadge, revealWhenLoaded, useOnFresh, useTouchScreen, Skeleton, safeBottom } from "./ui";
import { SUMMARY_FROM } from "./summary-from";
// The summary's sheet and what writes it are fetched the first time it is opened, not with the chat.
const SummarySheet = dynamic(() => import("./summary").then((m) => m.SummarySheet));
import { AssistantFace } from "./assistant-face";
import { ScheduleSheet, useScheduledCallMenu } from "./schedule";
import { openDirect } from "@/app/actions";
import { askForEarlier } from "@/lib/e2e/history";
import { Composer } from "./composer";
import { EtaShare, askedJustNow } from "./eta-share";
import { PhoneGlyph as Phone, VideoGlyph } from "./call-glyphs";
import { DisappearingSheet, ForwardMessagesSheet, WallpaperSheet, disappearingLength } from "./pickers";
import { EmojiPanel } from "./emoji-panel";
import { ImportedEarlier } from "./imported-earlier";
import { encryptsKind } from "@/lib/e2e/envelope";
import { forwardedManyTimes, nextForwards, searchableText, webSearchUrl } from "@/lib/forwarding";
import { newHere } from "@/lib/new-here";
import { isRequest, onSafetyCard, requestChats } from "@/lib/requests";
import { useRequestActions } from "./requests";
import { GroupSafetyCard, RequestPanel } from "./request-cards";
import { MessageRow, TypingBubble, captionOf, previewBody, quoteThumb, retryable, useRowState } from "./messages";
import { ActivityMark, activityLine, nameList } from "./activity";
import { transcribeNote } from "./voice-transcribe";
import { localTranscript, showWords, useLocalTranscripts, wordsShown } from "./voice-words";
import { MessageInfoSheet } from "./message-info";
import { GroupCallBanner } from "./group-call-screen";
import { VoiceChatDock, useVoiceChat } from "./voice-chat";
import { DirectCallPicker, GroupCallMenu, useGroupCallExtras } from "./group-call-start";
import { CallBubble, callRows, GroupCallLine } from "./call-bubble";
import { Band } from "./banner";
import { LiveNowBand, LiveNowSheet, useLiveSharesIn } from "./live-now";
import type { ViewerItem } from "./viewer";
import { PhotoViewer, usePreloadViewer } from "./viewer-load";
import { useChatDecisions, useMuteToggle } from "./chat-controls";
import { LockGate } from "./chat-sheets";
import { SavedFilesSheet, isFileMessage, useSaveToFiles } from "./saved-files";
import { ScamWarning, type ChatRisk } from "./scam-warning";
import { copiedName, TAKEOVER_WINDOW_MS } from "@/lib/identity-guard";
import { chatWallpaperId } from "@/lib/folders";
import { BusinessMark, GreetingCard, categoryName } from "./business-view";
import { scamSignals, strangerReasons } from "@/lib/scam";
import { useI18n } from "./i18n";
import type { Translate } from "@/lib/i18n";
import { StatusAction, StatusScreen } from "./status-screen";
import { EmptyArt } from "./empty-art";
import { SafetyNumberSheet, useKeyNotices } from "./safety-number";
import { KeyHoldPanel, useKeyHold, useReleaseHeld } from "./key-hold";
import { storyRingOf, storySegmentsOf } from "@/lib/status";
import { StatusHalo } from "./status-strip";
import { lazyPart, whenIdle } from "./lazy";

// How many of the newest messages glide into place when the chat under them changes (messages.tsx, `settles`).
const SETTLING = 12;
const FIVE_MIN = 5 * 60_000;
// The space between the composer and the emoji panel above it (its mb-2, composer.tsx).
const PANEL_GAP = 8;

// The search filters in a chat: photos and videos, links, documents, and voice messages and audio.
type SearchKind = "all" | "media" | "links" | "docs" | "audio";
const SEARCH_KINDS: { kind: Exclude<SearchKind, "all">; label: "info.media.tabMedia" | "info.media.tabLinks" | "info.media.tabDocs" | "info.media.tabAudio"; icon: typeof Search }[] = [
  { kind: "media", label: "info.media.tabMedia", icon: ImageIcon },
  { kind: "links", label: "info.media.tabLinks", icon: Link2 },
  { kind: "docs", label: "info.media.tabDocs", icon: FileText },
  { kind: "audio", label: "info.media.tabAudio", icon: Mic },
];

// The kinds as filters to tap: each lights where it stands, its colour growing out from its own middle, and a second tap puts
// it out (search-kinds.tsx, the Android app's TapChips).
function SearchKindRow({ kind, onKind }: { kind: SearchKind; onKind: (kind: SearchKind) => void }) {
  const { t } = useI18n();
  return (
    <div role="group" aria-label={t("thread.search.filters")} className="no-scrollbar relative -mx-3 mt-1 flex gap-1.5 overflow-x-auto px-3 pt-1 pb-2.5 md:-mx-5 md:px-5">
      {SEARCH_KINDS.map((k, i) => {
        const on = kind === k.kind;
        return (
          <motion.button
            key={k.kind}
            type="button"
            aria-pressed={on}
            onClick={() => onKind(on ? "all" : k.kind)}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.05 + i * 0.03 }}
            className={cn(
              "crisp-face relative isolate inline-flex h-9 shrink-0 items-center gap-1.5 overflow-hidden rounded-full px-3.5 text-[13.5px] font-medium transition-[color,scale] duration-200 active:scale-[0.93]",
              on ? "text-(--metal-text)" : "text-foreground/85",
            )}
          >
            <span aria-hidden className={cn("metal absolute inset-0 -z-10 rounded-full transition-[scale,opacity]", on ? "scale-100 opacity-100 duration-[320ms] ease-[cubic-bezier(0.34,1.3,0.64,1)]" : "scale-50 opacity-0 duration-200 ease-out")} />
            <k.icon size={15} strokeWidth={1.9} aria-hidden />
            {t(k.label)}
          </motion.button>
        );
      })}
    </div>
  );
}

function kindMatches(m: Message, kind: SearchKind): boolean {
  switch (kind) {
    case "all":
      return true;
    case "media":
      return m.kind === "image" || m.kind === "album" || m.kind === "video";
    case "links":
      return m.kind === "text" && !!firstLink(m.body);
    case "docs":
      return m.kind === "document";
    case "audio":
      // Voice messages and audio files, as the info screen's Audio tab counts them.
      return m.kind === "voice";
  }
}

const searchableWords = (m: Message) => messageText(m);
// The messages fade out as they pass under the floating composer: solid down to its top edge, gone by the time they
// reach the gap under it. --dock-h is the composer's height (0 while selecting, when the bar below takes its place).
// Moves a scroll by some pixels (outside the component, as the scroll element is the page's, not React's).
function scrollBy(el: HTMLElement, dy: number) {
  el.scrollTop += dy;
}
// Neither header has a bar behind it (the usual one's glass keys and name, or Plus's "Portrait", portrait-head.tsx): the
// messages go on under them, whole, and under the composer at the foot, each of which is glass of its own. No band of the
// page's colour at either end; only over a phone's own status bar do they thin out, so the clock is still read.
export const TOP_FADE = "linear-gradient(to bottom, rgb(0 0 0 / 0.12) 0, #000 max(env(safe-area-inset-top, 0px), 14px))";
// Stands for "before the first message" when counting what's new below the screen.
const START = "\u0000start";

// A message someone pressed (phone), right-clicked or opened the chevron of (computer): where, and the bubble
// itself, so the reaction row and the menu can be placed around it.
type Focus = { message: Message; x: number; y: number; showMenu: boolean; bubble: HTMLElement | null; rect: DOMRect | null; at: number };
type Deleting = { messages: Message[]; everyone: boolean; fromPick: boolean };

// The other person in a one-to-one chat; "" for a chat with yourself, so no call or block is offered against yourself.
export function partnerOf(chat: Chat, meId: Id): Id {
  return chat.memberIds.find((id) => id !== meId) ?? "";
}

// A chat this device has no copy of. It may only be new: one just made from a scanned code, a link or another device, which
// the server's next word brings. So the server is asked first, and the chat is called gone only if it still isn't there
// once it has answered (the screen is drawn again with the chat the moment it arrives). Said at once, it told someone who
// had just scanned a friend's code that their chat "isn't here anymore", over the very chat that was about to open.
// A sealed message older than this when the chat is opened is one from before this device, not one whose key is on its way.
const SEALED_AFTER = 10 * 60_000;

// In place of the messages from before this device was added: where they are, and a way to ask for them again (the
// account's other devices are asked once as this one signs in, and the question lasts a while; lib/server/history.ts).
function EarlierSealed() {
  const { t } = useI18n();
  const [asked, setAsked] = useState<"no" | "asking" | "yes">("no");
  return (
    <div data-earlier-sealed className="my-3 flex justify-center">
      <div className="flex max-w-[320px] flex-col items-center gap-2 rounded-[20px] crisp-face px-4 py-3 text-center">
        <p dir="auto" className="text-[13px] leading-snug text-muted-foreground">
          {asked === "yes" ? t("thread.earlier.asked") : t("thread.earlier.note")}
        </p>
        {asked !== "yes" && (
          <button
            type="button"
            disabled={asked === "asking"}
            onClick={() => {
              setAsked("asking");
              askForEarlier(true).then(
                (requested) => setAsked(requested ? "yes" : "no"),
                () => setAsked("no"),
              );
            }}
            className="focus-ring rounded-full px-3 py-1 text-[13px] font-semibold text-primary transition-opacity active:opacity-60 disabled:opacity-60"
          >
            {t("thread.askAgain")}
          </button>
        )}
      </div>
    </div>
  );
}

function MissingChat() {
  const { sync } = useApp();
  const { t } = useI18n();
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    let live = true;
    const done = () => {
      if (live) setAsked(true);
    };
    void sync().then(done, done);
    // Without a network the question has no answer: the screen says so after a moment rather than spinning on.
    const id = window.setTimeout(done, 6000);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
  }, [sync]);
  if (!asked) {
    return (
      <div className="min-h-0 flex-1" data-chat-coming>
        <Skeleton kind="bubbles" />
      </div>
    );
  }
  return (
    <StatusScreen
      icon={MessageCircleX}
      art={<EmptyArt variant="chats" />}
      title={t("thread.gone")}
      actions={
        <StatusAction href="/chats" primary>
          {t("chats.backToChats")}
        </StatusAction>
      }
    />
  );
}

// `covered`: a browser page is open over or beside this chat, so the header's subtitle holds still rather than marqueeing under it.
export function ThreadScreen({ chatId, className, covered = false }: { chatId: Id; className?: string; covered?: boolean }) {
  "use memo";
  const { state, act, toast, markRead, send, sync, lockedOpen, retrySend, cancelSend, discardSend, setListView, controller: callController } = useApp();
  const typing = useTyping();
  const outbox = useOutbox();
  // A voice chat going on in this group docks over the composer.
  const voiceChat = useVoiceChat(chatId);
  const { t, lang, locale, dir, format, errorText } = useI18n();
  const router = useAppRouter();
  const desktop = useIsDesktop();
  // A message is touched and held for its menu, lifted over the chat with the reactions above it, and swiped to reply, on any
  // touch screen: a tablet's wide pane too, which is otherwise laid out as a computer's. With a mouse it has its hover tools
  // and a right-click.
  const touch = useTouchScreen();
  const pc = desktop && !touch;
  // Whether Parley can reach the server, as the chat header says it on a phone (below).
  const { shown: linkShown } = useShownLink();
  const calm = useCalmMotion();
  const reduceMotion = usePrefersReducedMotion() || calm;
  const chat = state.chats.find((c) => c.id === chatId);
  // A locked chat asks for the PIN before showing anything, and isn't marked read until then.
  const gated = !!chat?.locked && !lockedOpen;
  // A group someone outside your contacts added you to shows its safety card instead of its messages until you choose
  // (components/parley/request-cards.tsx), and isn't marked read until then either.
  const safety = !!chat && onSafetyCard(chat);
  const mute = useMuteToggle();
  // Where the "unread messages" line goes: above the oldest message that was unread when the chat opened,
  // counting only what others sent. Fixed for as long as the chat is open, as new messages arrive under it.
  // Opened from the Chats list, the chat was marked read as its row was tapped: the count from that moment.
  const [openedUnread] = useState(() => (chat ? Math.max(chat.unread ?? 0, takeUnreadAtOpen(chat.id)) : 0));
  const [unreadAnchor] = useState<Id | null>(() => {
    const n = openedUnread;
    if (!chat || n <= 0) return null;
    const list = (state.messages[chat.id] ?? []).filter((m) => m.senderId !== state.me.id && m.kind !== "system" && m.kind !== "pin");
    return list[Math.max(0, list.length - n)]?.id ?? null;
  });
  const [unreadAtOpen] = useState(() => openedUnread);
  // Many unread: a summary of them is a tap away on the unread line (summary.tsx).
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryAsked, setSummaryAsked] = useState(false);
  // A private chat opened from a group message ("Message privately") starts with that message quoted in the reply box.
  // The waiting message is read once, when this chat opens, and then cleared so it can't turn up again later.
  const [replyTo, setReplyTo] = useState<Message | null>(() => (chat ? peekPrivateReply({ id: chatId, kind: chat.kind }) : null));
  // A reply to one photo of an album (the photo viewer's Reply): which one, for that message.
  const [replyPart, setReplyPart] = useState<{ id: Id; part: number } | null>(null);
  const replyWith = (m: Message | null, part?: number) => {
    setReplyTo(m);
    setReplyPart(m && part !== undefined ? { id: m.id, part } : null);
  };
  useEffect(() => {
    clearPrivateReply();
  }, [chatId]);
  const [editing, setEditing] = useState<Message | null>(null);
  const [nowAtMount] = useState(() => Date.now());
  const [focus, setFocus] = useState<Focus | null>(null);
  // A message held when Parley was put away isn't still held on coming back after a while (FRESH_EVENT).
  useOnFresh(!!focus, () => setFocus(null));
  const [forwardMsgs, setForwardMsgs] = useState<Message[] | null>(null);
  // "Search the web" on a message forwarded many times: its words, while the sheet asks first (they leave Parley).
  const [searching, setSearching] = useState<string | null>(null);
  // Message yourself's Files view, and saving a message from another chat into it (saved-files.tsx).
  const [filesOpen, setFilesOpen] = useState(false);
  const saveToFiles = useSaveToFiles();
  // Selection mode. Remembers which chat it belongs to, so it can't leak into another chat.
  const [pick, setPick] = useState<{ chatId: Id; ids: Id[] } | null>(null);
  // Everything else one picked message offers, behind ⋯ at the top while choosing.
  const [pickMenu, setPickMenu] = useState<{ message: Message | null; x: number; y: number; at: number } | null>(null);
  const [deleting, setDeleting] = useState<Deleting | null>(null);
  // The message being pinned: the sheet asks for how long.
  const [pinning, setPinning] = useState<Message | null>(null);
  // Every pinned message, in a sheet opened from the pinned bar.
  const [pinsOpen, setPinsOpen] = useState(false);
  // Everyone sharing their live location here, on one map, opened from the band under the header (live-now.tsx).
  const liveShares = useLiveSharesIn(chatId);
  const [liveOpen, setLiveOpen] = useState(false);
  const [infoMsg, setInfoMsg] = useState<Message | null>(null);
  // The message whose reminder is being set (Remind me in its menu).
  const [reminding, setReminding] = useState<Message | null>(null);
  // A date, time or amount tapped in a message's words (lib/chips.ts): Remind me at that time, or pay that amount.
  const [saidAt, setSaidAt] = useState<number | null>(null);
  const [paying, setPaying] = useState<{ chip: MoneyChip; message: Message } | null>(null);
  const [reactionsOf, setReactionsOf] = useState<Id | null>(null);
  const [moreFor, setMoreFor] = useState<Id | null>(null);
  const [viewer, setViewer] = useState<{ items: ViewerItem[]; start: number } | null>(null);
  usePreloadViewer();
  // The viewer, and the chat's scroll, from when the viewer took you to a message: a chip brings you back to the same spot.
  const [returnTo, setReturnTo] = useState<{ chatId: Id; items: ViewerItem[]; start: number; scrollTop: number } | null>(null);
  const backToMedia = () => {
    if (!returnTo) return;
    if (scrollRef.current) scrollRef.current.scrollTop = returnTo.scrollTop;
    setViewer({ items: returnTo.items, start: returnTo.start });
    setReturnTo(null);
  };
  const [search, setSearch] = useState<string | null>(null);
  // Search asked for from the chat's info (chat-search.ts) opens here: on mount, or at once when this thread is already on
  // screen beside the info.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (takeChatSearch(chatId)) setSearch("");
    return onChatSearch(chatId, () => setSearch(""));
  }, [chatId]);
  const [headerMenu, setHeaderMenu] = useState<{ x: number; y: number } | null>(null);
  const [wallOpen, setWallOpen] = useState(false);
  // The group's board (board-view.tsx), over the chat.
  const [boardOpen, setBoardOpen] = useState(false);
  // The safety number, opened from the line that says a key changed, and from a warning about someone.
  const [cryptoOpen, setCryptoOpen] = useState(false);
  // A group member's profile, opened from their picture beside their messages.
  const [person, setPerson] = useState<{ id: Id; name: string } | null>(null);
  const [disOpen, setDisOpen] = useState(false);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const decisions = useChatDecisions({ onGone: () => router.replace("/chats") });
  // A message request's Accept, Block, Report and Delete (requests.tsx). Once it is deleted or blocked, the screen goes back to
  // the requests that are left, or to Chats.
  const requestActions = useRequestActions((gone) => {
    setListView(requestChats(state).some((c) => c.id !== gone.id) ? "requests" : "chats");
    router.replace("/chats");
  });
  const [flashId, setFlashId] = useState<Id | null>(null);
  // Scrolled up from the newest message: the newest one at that moment (or START), so what arrives after it
  // can be counted on the button that takes you back down. Null at the bottom.
  const [away, setAway] = useState<Id | null>(null);
  const [reachedEnd, setReachedEnd] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Clearing this chat (from its info, or the chat list) dissolves the messages on screen before they go.
  useEffect(() => {
    const onClear = (e: Event) => {
      const req = (e as CustomEvent<ClearChatRequest>).detail;
      if (req.chatId !== chatId) return;
      req.claimed = true;
      dissolveMessages(scrollRef.current, req.done);
    };
    window.addEventListener(CLEAR_CHAT_EVENT, onClear);
    return () => window.removeEventListener(CLEAR_CHAT_EVENT, onClear);
  }, [chatId]);
  const stageRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  // Whether the newest message is in view (within 80px of the end).
  const atBottom = useRef(true);
  // The floating composer at the foot of the chat. It floats over the messages, which scroll on under it, so its
  // height (it grows with the words, the reply bar and the scheduled list) sets --dock-h on the stage: the room left
  // under the newest message, and where the button back down sits. Someone reading the newest message stays with it.
  const dockRef = useCallback((el: HTMLDivElement | null) => {
    const stage = el?.parentElement;
    if (!el || !stage) return;
    let last = -1;
    let shown = -1;
    let hadPanel = false;
    let glide = 0;
    const apply = (h: number) => {
      shown = h;
      stage.style.setProperty("--dock-h", `${h}px`);
      const scroller = scrollRef.current;
      // A message in the air carries the chat itself, foot first, so the box shrinking as it goes doesn't jolt it.
      if (scroller && atBottom.current && !anyFlying()) scroller.scrollTop = scroller.scrollHeight;
    };
    const set = () => {
      // On a phone the emoji panel takes the keyboard's place (composer.tsx, data-keyboard-panel), so its room is left
      // under the newest message too, as the keyboard's is: the chat moves up above it rather than going on under it.
      const panel = el.querySelector<HTMLElement>("[data-keyboard-panel]");
      const h = el.offsetHeight + (panel ? panel.offsetHeight + PANEL_GAP : 0);
      if (h === last) return;
      last = h;
      cancelAnimationFrame(glide);
      // The panel coming or going: the messages glide up out of its way, or back down, as they do with a keyboard,
      // held to the newest message all the way. Anything else (the box growing a line) follows at once.
      const from = shown;
      const panelChanged = !!panel !== hadPanel;
      hadPanel = !!panel;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reduceMotion === "true";
      if (!panelChanged || from < 0 || still) return apply(h);
      // Timed from the first frame it draws, so a busy moment before it doesn't make it jump.
      let t0 = -1;
      const step = (now: number) => {
        if (t0 < 0) t0 = now;
        const p = Math.min(1, (now - t0) / 340);
        apply(from + (h - from) * (1 - (1 - p) ** 4));
        if (p < 1) glide = requestAnimationFrame(step);
      };
      glide = requestAnimationFrame(step);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    // The panel comes and goes inside the dock: watch for it, and follow its size while it is there.
    let watched: HTMLElement | null = null;
    const mo = new MutationObserver(() => {
      const panel = el.querySelector<HTMLElement>("[data-keyboard-panel]");
      if (panel === watched) return;
      if (watched) ro.unobserve(watched);
      if (panel) ro.observe(panel);
      watched = panel;
      set();
    });
    mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-keyboard-panel"] });
    return () => {
      cancelAnimationFrame(glide);
      ro.disconnect();
      mo.disconnect();
      stage.style.setProperty("--dock-h", "0px");
    };
  }, []);
  const flashTimer = useRef<number | undefined>(undefined);
  const dayTimer = useRef<number | undefined>(undefined);
  // When the person last moved the chat themselves (a finger, a wheel, a key), kept fresh while the scroll goes on.
  const handScroll = useRef(0);
  const lastId = useRef<Id | null>(null);
  const shown = !!chat && !gated && !safety;

  // What this screen is still sending here (uploading, or not sent) comes after everything the server has, in the
  // order it was sent, until it goes.
  const pending = useMemo(
    () => Object.values(outbox).filter((o) => o.message.chatId === chatId).sort((a, b) => a.message.createdAt - b.message.createdAt),
    [outbox, chatId],
  );
  // When the other person's safety number changed, as this device saw it: a line in the chat for each (Security notifications).
  const keyPartner = chat?.kind === "direct" ? partnerOf(chat, state.me.id) : undefined;
  const keyNotices = useKeyNotices(keyPartner && keyPartner !== state.me.id && state.settings.securityAlerts !== false ? keyPartner : undefined);
  // A verified contact's new safety number holds messages to them here (Settings → Account → Security, key-hold.tsx), and
  // what waited goes once the hold ends.
  const held = useKeyHold(keyPartner && keyPartner !== state.me.id && state.settings.verifiedHold === true ? keyPartner : undefined);
  useReleaseHeld(chatId, held);
  // The chat's messages, with its calls among them where they rang (WhatsApp's "Missed voice call", "Voice call · 16 sec"),
  // and the safety number lines where they happened.
  const messages = useMemo(() => {
    const raw = chat ? (state.messages[chat.id] ?? []) : [];
    // Pin messages (lib/pins.ts) show as a line where someone pinned, pointing at the message; an unpin shows nothing.
    // A deleted message leaves nothing behind.
    const there = raw.some((m) => m.deleted) ? raw.filter((m) => !m.deleted) : raw;
    const list = there.some(isPinMessage)
      ? there.flatMap((m): Message[] => (!isPinMessage(m) ? [m] : m.meta.pin?.value && !m.deleted ? [{ ...m, kind: "system", body: "", meta: { pinNotice: m.meta.pin.target } }] : []))
      : there;
    const withPending = pending.length ? [...list, ...pending.map((o) => o.message)] : list;
    const calls = chat ? callRows(chat, state.calls, state.me.id) : [];
    const keys: Message[] =
      chat && keyPartner
        ? keyNotices.map((at) => ({ id: `keys-${at}`, chatId: chat.id, senderId: keyPartner, kind: "system", body: "", meta: { keyNotice: true }, replyToId: null, forwarded: false, createdAt: at, ticks: "sent", starred: false, deleted: false, edited: false, reactions: {} }))
        : [];
    if (calls.length === 0 && keys.length === 0) return withPending;
    return [...withPending, ...calls, ...keys].sort((a, b) => a.createdAt - b.createdAt);
  }, [chat, state.messages, pending, state.calls, state.me.id, keyNotices, keyPartner]);
  // A new message sent with an effect plays it once, as it lands (message-effects.tsx).
  useMessageEffects(messages, state.me.id);
  // The other person's devices, read as the chat opens, so a first message to them seals without waiting for the list.
  const partnerId = chat?.kind === "direct" ? chat.memberIds.find((id) => id !== state.me.id) : undefined;
  useEffect(() => {
    if (partnerId) void warmDirect([partnerId, state.me.id]);
  }, [partnerId, state.me.id]);
  const chipOpened = useEffectEvent(({ messageId, chip }: ChipOpen) => {
    const m = messages.find((x) => x.id === messageId);
    if (!m) return;
    if (chip.kind === "money") return setPaying({ chip, message: m });
    setSaidAt(chip.at);
    setReminding(m);
  });
  useEffect(() => {
    const opened = (e: Event) => chipOpened((e as CustomEvent<ChipOpen>).detail);
    window.addEventListener(CHIP_EVENT, opened);
    return () => window.removeEventListener(CHIP_EVENT, opened);
  }, []);
  // Searching shows the messages that match: their words (a text, a caption, a file's name, a voice note's transcript, an event,
  // a poll), within one kind when a filter is picked (photos and videos, links, documents, voice and audio).
  const [searchKind, setSearchKind] = useState<SearchKind>("all");
  // The chat stays whole while it is searched, and moves from match to match (Telegram's); the matches alone, as a list, are a
  // tap on the count away (search-foot.tsx), and what a kind picked with no words shows.
  const [asList, setAsList] = useState(false);
  const [matchAt, setMatchAt] = useState(0);
  const [dateOpen, setDateOpen] = useState(false);
  // Voice notes written down on this device are read in once a search opens; `heardWords` changes when they arrive (or a
  // note is written down), so the search runs again.
  const heardWords = useLocalTranscripts(search !== null);
  // On a device added to the account later, the messages from before it stay sealed until another device shares them
  // (lib/e2e/history.ts). They aren't drawn one by one, each a bubble saying only that it is waiting: one note at the top
  // of the chat says where they are and asks for them (EarlierSealed, below). A message just sent whose key is still on
  // its way keeps its own bubble.
  const readable = useMemo(() => {
    const before = nowAtMount - SEALED_AFTER;
    return messages.some((m) => m.meta.undecryptable && !m.deleted && m.createdAt < before) ? messages.filter((m) => !(m.meta.undecryptable && !m.deleted && m.createdAt < before)) : messages;
  }, [messages, nowAtMount]);
  const sealedEarlier = messages.length - readable.length;
  const matches = useMemo(() => {
    if (search === null || heardWords < 0) return null;
    const q = search.trim().toLowerCase();
    if (!q && searchKind === "all") return null;
    return messages.filter((m) => !m.deleted && m.kind !== "system" && !m.meta.callLog && !m.meta.undecryptable && kindMatches(m, searchKind) && (!q || searchableWords(m).toLowerCase().includes(q)));
  }, [messages, search, searchKind, heardWords]);
  const listing = !!matches && (asList || !search?.trim());
  const visible = listing && matches ? matches : readable;
  // A row that wasn't drawn again keeps the callbacks of the render that drew it, so what they read must hold good later:
  // jumping finds a message in the list as it is now.
  const visibleRef = useRef(visible);
  useLayoutEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  // Only the newest messages are drawn at first: about two screens, so a chat opens quickly on a slow phone. Older ones
  // are drawn as you scroll up, and whenever a jump, a link or the unread line needs one. Searching shows every match,
  // so it skips the window.
  const WINDOW = 30;
  // The first frame of a chat draws only a screen of its newest messages, and the rest of the first page a moment later,
  // once the chat has slid in: the slide starts on the tap's heels instead of waiting for rows no one can see yet. The rows
  // drawn later go in above the one being read, which keeps its place (as drawing older ones does, below).
  const FIRST = 18;
  const [openedFor, setOpenedFor] = useState<Id | null>(null);
  const opened = openedFor === chatId;
  // At most MAX_DRAWN rows are drawn at once, so a long chat read far back doesn't keep thousands of rows on the page:
  // drawing older ones at the top lets go of the newest at the bottom, which come back as you scroll down again. `end`
  // is the newest drawn message (null: the newest of all), and `extra` how many more than WINDOW are drawn above it.
  // A message jumped to (`pin`) and the unread line are drawn wherever they are, until the reader scrolls on past
  // them (`moved`).
  const MAX_DRAWN = 200;
  // Scrolling draws rows a batch at a time, a little ahead of the reader: half a first page, so drawing a batch is a short
  // pause on a slow phone rather than a long one, starting while the reader is still a screen or so away from the edge.
  const GROW = 15;
  const GROW_AHEAD = 800;
  type Span = { chat: Id; extra: number; pin: Id | null; end: Id | null; moved: boolean };
  const fresh = (): Span => ({ chat: chatId, extra: 0, pin: null, end: null, moved: false });
  const [span, setSpan] = useState<Span>(fresh);
  const current = span.chat === chatId ? span : fresh();
  const patchSpan = (change: (s: Span) => Span) => setSpan((s) => change(s.chat === chatId ? s : fresh()));
  const pinTo = (id: Id) => patchSpan((s) => ({ ...s, pin: id, moved: false }));
  const indexOf = (id: Id | null) => (id ? visible.findIndex((m) => m.id === id) : -1);
  const [windowStart, windowEnd] = (() => {
    if (listing) return [0, visible.length];
    const endAt = current.end === null ? -1 : indexOf(current.end);
    let end = endAt >= 0 ? endAt + 1 : visible.length;
    let start = Math.max(0, end - (opened ? WINDOW : FIRST) - current.extra);
    for (const id of current.moved ? [] : [current.pin, unreadAnchor]) {
      const at = indexOf(id);
      if (at < 0) continue;
      // A page of what follows it is drawn with it.
      if (at >= end) end = Math.min(visible.length, at + WINDOW);
      if (at < start) start = at;
    }
    if (end - start > MAX_DRAWN) end = start + MAX_DRAWN;
    return [start, end];
  })();
  // Moves the drawn rows to [start, end), keeping at most MAX_DRAWN, by message ids so that messages arriving or older
  // pages loading don't shift them.
  const drawRows = (start: number, end: number, moved: boolean) => {
    const to = Math.min(visible.length, end);
    const from = Math.max(0, Math.min(start, to - 1));
    const id = to >= visible.length ? null : visible[to - 1].id;
    // Drawn as a transition: the rows render a little at a time between the frames of the scroll that asked for them, rather
    // than holding one frame for all of them (a stutter while scrolling up a long chat). The reader's row is held as before.
    startTransition(() => patchSpan((s) => ({ ...s, end: id, extra: Math.max(0, to - from - WINDOW), moved: s.moved || moved })));
  };
  // Whether the newest message is among the drawn rows (so the foot of the list is the foot of the chat).
  const drawsNewest = windowEnd >= visible.length;
  // Rows drawn or let go above the reader: keep the row they were reading where it was. The row's own position is
  // measured before and after, so a browser that already holds the place (scroll anchoring) isn't corrected twice.
  const growing = useRef(false);
  const readerRow = useRef<{ id: string; top: number } | null>(null);
  // How many rows past the first page are drawn, for the effect that follows your own new message.
  const drawnExtra = useRef(0);
  // Older messages that arrive while the reader is already at the top (the history loading in the background, from this device
  // or the server) are drawn at once, as scrolling up to them would draw them: at the top there is no scroll left to do it.
  // The reader's place is held as it is when scrolling draws them.
  // Only for older messages coming in above: a burst of new ones at the foot slides the window too, and drawing rows above for
  // each of them pushed the newest out of the drawn rows (the chat stuck partway up, "162" below, in a 200-message burst).
  const firstSeen = useRef<string | null>(null);
  const drawArrived = useEffectEvent(() => {
    const el = scrollRef.current;
    const first = `${chatId}:${visible[0]?.id ?? ""}`;
    const olderCame = firstSeen.current !== null && firstSeen.current.startsWith(`${chatId}:`) && first !== firstSeen.current;
    firstSeen.current = first;
    if (!olderCame) return;
    if (!el || windowStart === 0 || growing.current || el.scrollTop >= GROW_AHEAD) return;
    growing.current = true;
    const top = el.getBoundingClientRect().top;
    const row = [...el.querySelectorAll<HTMLElement>('[id^="m-"]')].find((r) => r.getBoundingClientRect().top > top + 1);
    readerRow.current = row ? { id: row.id, top: row.getBoundingClientRect().top } : null;
    const start = Math.max(0, windowStart - GROW);
    drawRows(start, Math.min(windowEnd, start + MAX_DRAWN), false);
  });
  useEffect(() => {
    drawArrived();
  }, [windowStart, visible.length, visible[0]?.id]);
  useEffect(() => {
    if (opened) return;
    const id = window.setTimeout(() => {
      const el = scrollRef.current;
      // (Only when there are rows still to draw: otherwise nothing moves and nothing would let go of the reader's row.)
      if (el && !growing.current && windowStart > 0) {
        growing.current = true;
        const top = el.getBoundingClientRect().top;
        const row = [...el.querySelectorAll<HTMLElement>('[id^="m-"]')].find((r) => r.getBoundingClientRect().top > top + 1);
        readerRow.current = row ? { id: row.id, top: row.getBoundingClientRect().top } : null;
      }
      setOpenedFor(chatId);
      // Let go of it by the next frame in any case (the rows drawn may not have moved the window).
      requestAnimationFrame(() => {
        growing.current = false;
        readerRow.current = null;
      });
    }, 480);
    return () => window.clearTimeout(id);
  }, [opened, chatId, windowStart]);
  useLayoutEffect(() => {
    drawnExtra.current = current.extra;
    const el = scrollRef.current;
    const was = readerRow.current;
    const row = el && was ? document.getElementById(was.id) : null;
    if (el && row && was) scrollBy(el, row.getBoundingClientRect().top - was.top);
    readerRow.current = null;
    growing.current = false;
  }, [windowStart, windowEnd, current.extra]);

  const picked = pick?.chatId === chatId ? pick.ids : null;
  // Everything that can be chosen in this chat.
  const pickable = useMemo(() => (picked ? messages.filter((m) => !m.deleted && m.kind !== "system" && !m.meta.callLog).map((m) => m.id) : []), [picked, messages]);
  const pickedMsgs = useMemo(() => (picked ? messages.filter((m) => picked.includes(m.id) && !m.deleted) : []), [picked, messages]);

  useEffect(() => {
    if (!picked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPick(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked]);


  useEffect(() => {
    if (!gated && !safety) markRead(chatId);
  }, [chatId, markRead, messages.length, gated, safety]);

  // The day labels float at the top of the chat while you scroll, then fade once you stop, so they don't sit over
  // messages. A label in its own place among the messages always shows. DOM only: nothing here needs a render.
  const settleDays = (el: HTMLElement, moving: boolean) => {
    const top = el.getBoundingClientRect().top + (headRef.current?.offsetHeight ?? 0) + 9;
    // Every position is read before any label changes, so the page is laid out once, not once per label.
    const days = [...el.querySelectorAll<HTMLElement>("[data-day]")].map((day) => ({ label: day.firstElementChild as HTMLElement | null, below: moving || day.getBoundingClientRect().top > top }));
    for (const { label, below } of days) if (label) label.style.opacity = below ? "" : "0";
  };

  // The header floats over the messages, which scroll under its glass. Its height (it grows with the search
  // bar) sets how far down the messages start and where the banners stick.
  // The safety card measures from it too, so it is set whenever the header is drawn.
  const headShown = !!chat && !gated;
  useLayoutEffect(() => {
    const head = headRef.current;
    const stage = stageRef.current;
    if (!headShown || !head || !stage) return;
    // Set only when it changes: every message reads it, so each new value restyles the whole chat.
    // The search bar under it is left out: it slides down over the messages and back up without moving them (the chat used
    // to jump down by its height as it opened, every message restyled at once). Only where a found message is scrolled to
    // allows for it (--search-h, the list's scroll padding).
    let last = -1;
    let lastSearch = -1;
    const set = () => {
      const bar = head.querySelector<HTMLElement>(":scope > [data-chat-search-wrap]");
      const h = head.offsetHeight;
      const sh = bar ? Math.max(0, bar.offsetHeight - h) : 0;
      if (sh !== lastSearch) {
        lastSearch = sh;
        stage.style.setProperty("--search-h", `${sh}px`);
      }
      if (h === last) return;
      last = h;
      stage.style.setProperty("--head-h", `${h}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(head);
    return () => ro.disconnect();
  }, [headShown, search === null]);

  // Opening a chat: at the "unread messages" line when there is one, otherwise at the newest message. Only when the chat
  // changes or comes out from behind its lock, with the messages as they are then.
  const placeOpened = useEffectEvent((el: HTMLElement) => {
    const line = el.querySelector<HTMLElement>("[data-unread-divider]");
    const head = headRef.current?.offsetHeight ?? 0;
    el.scrollTop = line ? Math.max(0, line.offsetTop - head - 12) : el.scrollHeight;
    atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80 && drawsNewest;
    settleDays(el, false);
    lastId.current = messages.at(-1)?.id ?? null;
  });
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!shown || !el) return;
    placeOpened(el);
  }, [chatId, shown]);

  // A link to one message (from Starred messages, or a search) opens the chat there and lights that row up. A link to a
  // message of the chat already open moves in place (app-nav.ts), which says so with JUMP_EVENT. The helpers it reads are
  // current at that moment.
  const jumpToLinked = useEffectEvent(() => {
    const hash = window.location.hash;
    if (!hash.startsWith("#m-")) return;
    const id = hash.slice(3);
    if (document.getElementById(hash.slice(1))) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "center" });
    } else {
      // Older than the drawn window: draw it, then scroll to it.
      if (indexOf(id) < 0) return;
      window.setTimeout(() => {
        pinTo(id);
        requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ block: "center" })));
      }, 0);
    }
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => {
      setFlashId(id);
      flashTimer.current = window.setTimeout(() => setFlashId(null), 1600);
    }, 120);
  });
  useEffect(() => {
    if (!shown) return;
    const jump = () => jumpToLinked();
    jump();
    window.addEventListener(JUMP_EVENT, jump);
    return () => window.removeEventListener(JUMP_EVENT, jump);
  }, [chatId, shown]);

  useEffect(
    () => () => {
      window.clearTimeout(flashTimer.current);
      window.clearTimeout(dayTimer.current);
    },
    [],
  );

  // A burst (three or more new messages within a second and a half, sent or received): the newest bubbles stop gliding into
  // place while it lasts. Each glide measured the chat again for every message, which held the burst back; they glide again
  // once it is quiet.
  const arrivals = useRef<number[]>([]);
  const burstTimer = useRef(0);
  const [bursting, setBursting] = useState(false);
  const noteArrival = useEffectEvent(() => {
    const now = performance.now();
    arrivals.current = [...arrivals.current.filter((t) => now - t < 1500), now];
    if (arrivals.current.length >= 3 && !bursting) setBursting(true);
    window.clearTimeout(burstTimer.current);
    burstTimer.current = window.setTimeout(() => setBursting(false), 1500);
  });
  useEffect(() => () => window.clearTimeout(burstTimer.current), []);
  // Someone reading the newest messages stays with them: a new message, a link card arriving, the typing bubble.
  // Your own new message always brings you down. Anyone scrolled up stays where they are.
  // Who is typing or recording a voice or video message here, with what each is doing.
  const active = useMemo(
    () => (chat ? (typing[chat.id] ?? []).flatMap((x) => (state.users[x.id] ? [{ user: state.users[x.id], kind: x.kind }] : [])) : []),
    [chat, typing, state.users],
  );
  // The bubble under the messages: who is doing what, the rarest first, in words under it (activity.tsx).
  const isNewHere = useMemo(() => !!chat && chat.kind === "group" && hasBoard(chat) && newHere(messages), [chat, messages]);
  const typers = useMemo(() => {
    const line = activityLine(active.map((x) => ({ name: x.user.name.split(" ")[0], kind: x.kind })), false, "header", t, locale);
    return line ? active.filter((x) => x.kind === line.kind).map((x) => ({ ...x.user, kind: line.kind, line: line.text })) : [];
  }, [active, t, locale]);
  // Someone has just asked how far away you are: Share ETA under their message (eta-share.tsx).
  const etaAsk = useMemo(() => (!chat || chat.exited || listing ? null : askedJustNow(messages, state.me.id, Date.now())), [chat, listing, messages, state.me.id]);
  const lastTypers = useRef(0);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const last = messages.at(-1);
    const isNew = !!last && last.id !== lastId.current;
    lastId.current = last?.id ?? null;
    if (isNew) noteArrival();
    // Someone starting or stopping typing makes its own room, frame by frame (TypingBubble).
    if (!isNew && typers.length !== lastTypers.current) {
      lastTypers.current = typers.length;
      return;
    }
    lastTypers.current = typers.length;
    const mine = isNew && last.senderId === state.me.id;
    // Your own message sent while reading far back: the newest page is drawn again, and the chat goes down to it. Sent
    // with older pages still drawn above the newest, those are let go too, so the chat is light again for what follows.
    if (mine && (!drawsNewest || drawnExtra.current > 0)) {
      setSpan({ chat: chatId, extra: 0, pin: null, end: null, moved: true });
      requestAnimationFrame(() => {
        if (drawsNewest) el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
        else el.scrollTop = el.scrollHeight;
      });
      return;
    }
    // A message of yours in the air carries the chat up with it, on the flight's own spring (lib/send-flight.ts).
    if (mine && isFlying(last.id)) return;
    if (atBottom.current || mine) el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }, [messages, state.me.id, typers.length, reduceMotion, chatId, drawsNewest]);

  // When the space for messages changes (the reply bar, the keyboard, a wider window), the newest message stays put.
  useEffect(() => {
    const el = scrollRef.current;
    if (!shown || !el) return;
    // The height comes with the observer's report, so nothing is measured in the middle of drawing (the first report, as
    // the chat opens, only notes it).
    let h = -1;
    const ro = new ResizeObserver(([entry]) => {
      const now = entry.contentRect.height;
      if (h >= 0 && Math.abs(now - h) > 0.5 && !anyFlying()) {
        if (atBottom.current) el.scrollTop = el.scrollHeight;
        // Reading further up, the keys (or the emoji panel) coming or going carry the messages with them, as a phone's own
        // chats do: what sat just above the message box stays just above it, rather than the keys cutting the chat off from
        // underneath and the messages being found where they were only once the keys are down again.
        else if (document.documentElement.matches("[data-keyboard-move], [data-emoji-move]")) el.scrollTop += h - now;
      }
      h = now;
    });
    ro.observe(el);
    // The same when what is in it grows while the newest message is in view: a map, a photo or a contact card that takes its
    // full height a moment after it arrives stays in view above the message box, rather than its foot going under it.
    let content = -1;
    const grow = new ResizeObserver(() => {
      const now = el.scrollHeight;
      if (content >= 0 && now > content + 0.5 && atBottom.current && !anyFlying()) el.scrollTop = now;
      content = now;
    });
    for (const child of el.children) grow.observe(child);
    return () => {
      ro.disconnect();
      grow.disconnect();
    };
  }, [shown]);

  const now = useNow(60_000);
  // Pinned messages that are still pinned, newest pin first. The banner shows the latest one.
  const chatMessages = chat ? state.messages[chat.id] : undefined;
  const order = chat?.pinOrder;
  const pinnedList = useMemo(() => {
    const list = chatMessages ?? [];
    const pins = pinnedNow(list, now ?? nowAtMount);
    if (pins.size === 0) return [];
    return list
      .filter((m) => pins.has(m.id))
      .map((m) => ({ ...m, pinnedAt: pins.get(m.id)!.at, pinnedUntil: pins.get(m.id)!.until }))
      .sort((a, b) => {
        // This person's own order first (All pinned messages, dragged), then newest pin first.
        const ia = order?.indexOf(a.id) ?? -1;
        const ib = order?.indexOf(b.id) ?? -1;
        if (ia !== ib) return ia === -1 ? -1 : ib === -1 ? 1 : ia - ib;
        return b.pinnedAt - a.pinnedAt;
      });
  }, [chatMessages, now, nowAtMount, order]);
  // Pinning and unpinning send a pin message, sealed to the chat like any other, so the server never learns which message it is.
  const sendPin = useCallback(
    (target: Id, value: boolean, span?: PinFor) => {
      if (chat) send(chat.id, { kind: "pin", meta: pinChange(target, value, span) });
    },
    [chat, send],
  );
  const pinnedIds = useMemo(() => new Set(pinnedList.map((m) => m.id)), [pinnedList]);
  const [editCall, setEditCall] = useState<{ open: boolean; call: ScheduledCall | null }>({ open: false, call: null });
  // A long press or right click on the booked call's band: call now, edit, delete.
  const callMenu = useScheduledCallMenu((call) => setEditCall({ open: true, call }));
  const partnerForCalls = chat?.kind === "direct" ? state.users[partnerOf(chat, state.me.id)] : undefined;
  // The call screen for this person is fetched ahead once the chat has settled, so a tap on a call key opens it at once.
  const callPeer = partnerForCalls?.id;
  useEffect(() => {
    if (!callPeer || callPeer === state.me.id) return;
    return whenIdle(async () => {
      router.prefetch(`/call/${callPeer}?media=voice&dir=out`);
      router.prefetch(`/call/${callPeer}?media=video&dir=out`);
      await import("./call-screen");
    }, 1500);
  }, [callPeer, state.me.id, router]);
  // The chat's info page likewise, so a tap on the name or picture opens it without a trip to the server first.
  const infoOf = chat?.id;
  useEffect(() => {
    if (!infoOf) return;
    return whenIdle(async () => router.prefetch(`/chats/${infoOf}/info`), 1800);
  }, [infoOf, router]);
  const nextCall =
    partnerForCalls && now !== null
      ? state.scheduled.filter((s) => s.userId === partnerForCalls.id && s.at > now - 5 * 60_000).sort((a, b) => a.at - b.at)[0]
      : undefined;
  // What the chat's warning band is about (scam-warning.tsx), if anything. A one-to-one chat only, never your own. Set before any
  // early return, so the hooks run in the same order every time.
  // - Someone outside your contacts (no group shared with them, and they wrote first) who uses the name of someone you know: an
  //   impersonation (lib/identity-guard.ts). This one stays even after you reply.
  // - Someone outside your contacts whose messages asked for what scams ask for: a code, a PIN, money, an app (lib/scam.ts).
  //   The band says which. Being outside your contacts only decides whose messages are read; it is never the reason.
  // - A contact whose safety number changed in the last few days, asking for money, a code or an app since: their account may
  //   be in someone else's hands.
  // Settings → Safety → Warn me about scam chats turns all of it off.
  const changeNotices = useKeyNotices(keyPartner && keyPartner !== state.me.id ? keyPartner : undefined);
  const lastChange = changeNotices.length ? changeNotices[changeNotices.length - 1] : 0;
  const risk = useMemo<ChatRisk | null>(() => {
    if (!chat || chat.kind !== "direct" || chat.memberIds.length !== 2 || state.settings.scamShield === false) return null;
    const other = chat.memberIds.find((id) => id !== state.me.id);
    if (!other || !state.users[other]) return null;
    const list = state.messages[chat.id] ?? [];
    const shared = state.chats.some((c) => c.kind === "group" && c.memberIds.includes(other) && c.memberIds.includes(state.me.id));
    // A stranger: they wrote first while they weren't this person's contact (the chat is a request, or was one and was said
    // yes to). A contact who writes first is not read as one.
    const stranger = chat.screen?.kind === "request" || chat.met === "request";
    if (!shared && stranger) {
      // The people you know: everyone in your other chats that you've said yes to.
      const known = new Map<Id, User>();
      for (const c of state.chats) {
        if (c.id === chat.id || c.screen || (c.kind !== "direct" && c.kind !== "group")) continue;
        for (const id of c.memberIds) if (id !== state.me.id && id !== other && state.users[id]) known.set(id, state.users[id]);
      }
      const real = copiedName(state.users[other], [...known.values()]);
      if (real) return { kind: "copy", from: other, real: { id: real.id, name: real.name } };
      const reasons = strangerReasons({ myId: state.me.id, senderId: other, messages: list });
      if (reasons.length) return { kind: "scam", from: other, reasons };
      return null;
    }
    if (lastChange && (now ?? nowAtMount) - lastChange < TAKEOVER_WINDOW_MS) {
      const since = list.filter((m) => m.senderId === other && !m.deleted && m.createdAt >= lastChange);
      const signals = scamSignals(since.filter((m) => m.kind === "text").map((m) => m.body));
      if (signals.some((x) => x === "money" || x === "pay" || x === "codes" || x === "app" || x === "screen" || x === "moneyRequest")) return { kind: "takeover", from: other, since: lastChange };
    }
    return null;
  }, [chat, state.chats, state.me.id, state.messages, state.users, state.settings.scamShield, lastChange, now, nowAtMount]);
  // The group's member tags, beside each sender's name (member-tags.tsx).
  const tags = useMemberTags(chat);
  const toggleFavorite = useToggleFavorite();

  // Jumping to a message (a quote, the pinned banner, a reminder, a day picked in search): scroll it to the middle unless it's
  // already in view, then wash its row for a moment. One older than the drawn window is drawn first.
  const jumpTo = useCallback(
    (id: Id) => {
      const go = (settled: boolean) => {
        const row = document.getElementById(`m-${id}`);
        const el = scrollRef.current;
        if (!row) {
          if (settled || visibleRef.current.findIndex((m) => m.id === id) < 0) return;
          setSpan((s) => ({ ...(s.chat === chatId ? s : { chat: chatId, extra: 0, pin: null, end: null }), pin: id, moved: false }));
          requestAnimationFrame(() => requestAnimationFrame(() => go(true)));
          return;
        }
        if (!el) return;
        const r = row.getBoundingClientRect();
        const v = el.getBoundingClientRect();
        const head = headRef.current?.offsetHeight ?? 0;
        const inView = r.top >= v.top + head && r.bottom <= v.bottom;
        if (!inView) row.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
        window.clearTimeout(flashTimer.current);
        setFlashId(null);
        flashTimer.current = window.setTimeout(
          () => {
            setFlashId(id);
            flashTimer.current = window.setTimeout(() => setFlashId(null), 1600);
          },
          inView || reduceMotion ? 30 : 420,
        );
      };
      go(false);
    },
    [chatId, reduceMotion],
  );
  const found = matches?.length ?? 0;
  const matchNow = Math.min(matchAt, Math.max(0, found - 1));
  // The newest match first, as the words settle; then up to older ones and down to newer.
  const showMatch = (n: number) => {
    const m = matches?.[found - 1 - n];
    if (m && !listing) jumpTo(m.id);
  };
  const showNewest = useEffectEvent(() => showMatch(0));
  const looking = search?.trim() ?? "";
  useEffect(() => {
    if (!looking) return;
    const wait = window.setTimeout(() => {
      setMatchAt(0);
      showNewest();
    }, 260);
    return () => window.clearTimeout(wait);
  }, [looking, searchKind]);
  const stepMatch = (by: 1 | -1) => {
    const n = Math.min(found - 1, Math.max(0, matchNow + by));
    setMatchAt(n);
    showMatch(n);
  };
  const listMatches = (on: boolean) => {
    setAsList(on);
    if (!on) requestAnimationFrame(() => requestAnimationFrame(() => showMatch(matchNow)));
  };
  const listRoot = useCallback(() => scrollRef.current, []);
  // Closing the search puts the chat back where it was before it, the whole of it fading up as the field draws in, rather than
  // jumping in under it somewhere else.
  const beforeFind = useRef<number | null>(null);
  const finding = search !== null;
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    if (finding) {
      beforeFind.current = el.scrollHeight - el.scrollTop;
      return;
    }
    const was = beforeFind.current;
    beforeFind.current = null;
    if (was === null) return;
    const put = () => {
      if (Math.abs(el.scrollHeight - was - el.scrollTop) > 1) el.scrollTop = el.scrollHeight - was;
    };
    put();
    if (!motionReduced()) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    let tries = 0;
    let raf = requestAnimationFrame(function again() {
      put();
      if (tries++ < 4) raf = requestAnimationFrame(again);
    });
    return () => cancelAnimationFrame(raf);
  }, [finding]);
  // Closes the search, then jumps once the whole chat is drawn again.
  const jumpAfterSearch = useCallback(
    (id: Id) => {
      beforeFind.current = null;
      setSearch(null);
      setSearchKind("all");
      requestAnimationFrame(() => requestAnimationFrame(() => jumpTo(id)));
    },
    [jumpTo],
  );
  // A reminder opened while this chat is on screen (reminders.tsx) jumps here to its message.
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ chatId: Id; messageId: Id }>).detail;
      if (d?.chatId === chatId) jumpAfterSearch(d.messageId);
    };
    window.addEventListener(JUMP_EVENT, on);
    return () => window.removeEventListener(JUMP_EVENT, on);
  }, [chatId, jumpAfterSearch]);

  // What the rows read, kept the same object while nothing they show changes: a row is drawn again only when its own
  // props change (MessageRow in messages.tsx), not on every typing dot, toast or message elsewhere in the chat.
  const rowState = useRowState(state, chatId);

  // The chat's theme. A photo theme's bubbles match the photo's own colour (photo-accent.ts).
  const photoWall = usePhotoAccent(chat ? findWallpaper(chatWallpaperId(chat, state.settings.wallpaperDefault, state.folders)) : undefined);
  const glassTone = useGlassTone(photoWall);
  // A group's other call choices (voice chat, select people, call link, schedule) are in the header's … menu (canGroupCall).
  const groupCallExtras = useGroupCallExtras(chat, !!chat && chat.kind === "group" && !chat.exited && !safety);
  // A new bubble style on the chat that is open eases in (globals.css, data-bubble-morph): every bubble's corners, colour and
  // shadow move to the new style together, then the chat goes back to drawing without the transitions. Set before the
  // frame is drawn, so the change and the easing land in the same frame. Another chat opening is not a change of style.
  // Above the missing-chat return: a chat that arrives a moment after its page opened (a contact link's new chat) drew these
  // hooks only on the later render, and React stopped the screen ("Something went wrong").
  const morphChoice = chat ? chatBubble(chat.bubble, state.settings.bubbleDefault) : null;
  const morphFrom = useRef({ chat: chatId, choice: morphChoice });
  useLayoutEffect(() => {
    const was = morphFrom.current;
    morphFrom.current = { chat: chatId, choice: morphChoice };
    const el = stageRef.current;
    if (!el || morphChoice === null || was.choice === null || was.chat !== chatId || was.choice === morphChoice || reduceMotion) return;
    el.setAttribute("data-bubble-morph", "");
    const id = window.setTimeout(() => el.removeAttribute("data-bubble-morph"), 700);
    return () => window.clearTimeout(id);
  }, [chatId, morphChoice, reduceMotion]);
  if (!chat) return <MissingChat key={chatId} />;

  if (gated) {
    return (
      <section className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)} aria-label={t("info.lockedChat")}>
        <header className="flex items-center gap-2 px-2 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:px-4 md:pt-2.5">
          <IconButton label={t("chats.backToChats")} icon={BackChevron} mirror tone="ghost" className="split:hidden" onClick={() => goBack(router, chat.communityId ? [`/communities/${chat.communityId}`, "/chats"] : "/chats")} />
        </header>
        <LockGate />
      </section>
    );
  }

  const isGroup = chat.kind !== "direct";
  // The Plus chat style: the header as a portrait over the wallpaper (portrait-head.tsx) instead of the bar.
  const portrait = state.settings.chatStyle === "portrait";
  const partner = chat.kind === "direct" ? state.users[partnerOf(chat, state.me.id)] : undefined;
  // A call key places the call at once, while the call screen opens over the chat: the ring reaches the other person a few
  // hundred milliseconds sooner than if the screen started it once it had loaded (it sees the call already going and leaves it).
  const callNow = (person: NonNullable<typeof partner>, media: "voice" | "video") => {
    void callController.start(person, media);
    router.push(`/call/${person.id}?media=${media}&dir=out`);
  };
  const selfChat = chat.kind === "direct" && chat.memberIds.every((id) => id === state.me.id);
  const blocked = !!partner && state.blocked.includes(partner.id);
  // Their story ring round the header's picture (lib/status.ts), while they have a live update. Not after a block.
  const storyRing = partner && !selfChat && !blocked ? storyRingOf(state.statuses, partner.id, state.mutedUpdates ?? []) : null;
  // Its pieces, one for each of their updates (lib/status.ts), as a string so it is equal from draw to draw.
  const storyPieces = storyRing && partner ? storySegmentsOf(state.statuses, partner.id, state.mutedUpdates ?? []).map((v) => (v ? "1" : "0")).join("") : "";
  // Calls are one-to-one only. Groups and announcement channels don't have a call button.
  // A guest writing from a contact link (guest-chat.tsx) has this chat and nothing else: no calls, no info, no menu.
  const guest = state.me.guest === true;
  const canCall = chat.kind === "direct" && !!partner && !blocked && !chat.exited && !guest;
  const canPost = chat.kind !== "announcement" || chat.admins.includes(state.me.id);
  // A group whose admins have set "Send messages" to Only admins. The server refuses anyone else too.
  const adminsOnly = chat.kind === "group" && !chat.exited && !mayInGroup(chat, state.me.id, "send");
  const voiceLive = chat.kind === "group" && !chat.exited && !!voiceChat.live;
  // Whether the composer is there to reply with.
  const canReply = !blocked && canPost && !adminsOnly && !chat.exited;
  // Group calls are for groups, not channels, and for people who are still in the group (and have chosen to stay in it).
  const canGroupCall = chat.kind === "group" && !chat.exited && !safety;
  // A message request: the card over the message box offers Accept, Block, Report and Delete (requestActions above).
  const request = isRequest(chat) && !blocked && !selfChat;

  // Deleting a group leaves it first, so it doesn't come back with the next message.

  const messageContact = async (id: Id) => {
    const direct = state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(id));
    if (direct) return router.push(`/chats/${direct.id}`);
    const res = await answered(() => openDirect(id));
    if (!res.ok) return toast(errorText(res));
    await sync();
    router.push(`/chats/${res.chatId}`);
  };
  const wall = photoWall;
  const bubbleChoice = chatBubble(chat.bubble, state.settings.bubbleDefault);

  // The messages a day at a time, as indexes into `visible`.
  const days: { key: string; at: number; items: number[] }[] = [];
  visible.forEach((m, i) => {
    if (i < windowStart || i >= windowEnd) return;
    const last = days.at(-1);
    if (last && sameDay(last.at, m.createdAt)) last.items.push(i);
    // Keyed by the day itself, not its first message: the drawn window slides as messages come in, and a key that followed
    // its first message drew the whole day afresh (every bubble mounted again) on each new message.
    else {
      const d = new Date(m.createdAt);
      days.push({ key: `d-${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`, at: m.createdAt, items: [i] });
    }
  });

  // New messages from others below the screen, for the count on the button back down.
  const below = (() => {
    if (away === null) return 0;
    const from = away === START ? 0 : visible.findIndex((m) => m.id === away) + 1;
    if (from <= 0 && away !== START) return 0;
    return visible.slice(from).filter((m) => m.senderId !== state.me.id && m.kind !== "system").length;
  })();

  // The row the reader is looking at, measured, so it can be held in place while rows come and go around it.
  const holdReader = (el: HTMLDivElement) => {
    growing.current = true;
    const top = el.getBoundingClientRect().top;
    const row = [...el.querySelectorAll<HTMLElement>('[id^="m-"]')].find((r) => r.getBoundingClientRect().top > top + 1);
    readerRow.current = row ? { id: row.id, top: row.getBoundingClientRect().top } : null;
  };

  const onScroll = (el: HTMLDivElement) => {
    const gap = el.scrollHeight - el.scrollTop - el.clientHeight;
    // Near the top with older messages still undrawn: draw the next batch (letting go of the newest drawn ones past
    // MAX_DRAWN), and hold the reader's place. Only when the reader is scrolling: the chat gliding down to each new message
    // in a short window is near the top too, and drawing older rows then (let go again by the next message of one's own)
    // drew the same thirty bubbles afresh for every message sent.
    if (el.scrollTop < GROW_AHEAD && windowStart > 0 && !growing.current && performance.now() - handScroll.current < 800) {
      holdReader(el);
      const start = Math.max(0, windowStart - GROW);
      drawRows(start, Math.min(windowEnd, start + MAX_DRAWN), false);
    } else if (gap < GROW_AHEAD && !drawsNewest && !growing.current) {
      // Near the foot of the drawn rows with newer ones let go: draw them again, letting go of the oldest drawn.
      holdReader(el);
      const end = Math.min(visible.length, windowEnd + GROW);
      drawRows(Math.max(windowStart, end - MAX_DRAWN), end, true);
    }
    // The day labels float up only while the person scrolls (a fling's glide counts, each step keeping it fresh): not as
    // the chat opens at its newest message, nor as it glides down under a message just sent, where a label popped up over
    // the top message for a moment with nothing being scrolled.
    const now = performance.now();
    if (now - handScroll.current < 500) {
      handScroll.current = now;
      settleDays(el, true);
      window.clearTimeout(dayTimer.current);
      dayTimer.current = window.setTimeout(() => settleDays(el, false), 1200);
    } else if (now - handScroll.current > 1700) {
      // Moved by anything else (the emoji panel or the keyboard opening under it): a label that now sticks at the top goes
      // at once, rather than sitting over the top message for as long as the panel is open.
      settleDays(el, false);
    }
    // At the bottom means at the newest message, not at the foot of rows drawn far back. Only the reader's own scrolling takes
    // them away from it: while the chat glides down to a new message, the next ones arriving mid-glide (a burst) leave a gap
    // for a moment, and counting that as having scrolled up left the chat behind ("162" new below).
    const byHand = now - handScroll.current < 800;
    if (gap < 80 && drawsNewest) atBottom.current = true;
    else if (byHand || !drawsNewest) atBottom.current = false;
    if (gap < 80 && drawsNewest) {
      if (away !== null) setAway(null);
      if (!reachedEnd) setReachedEnd(true);
    } else if (gap > 240 && away === null && !atBottom.current) {
      // Opened at the unread line and not yet down to the newest: everything from that line on is new.
      const at = unreadAnchor && !reachedEnd ? messages.findIndex((m) => m.id === unreadAnchor) : -1;
      setAway(at === 0 ? START : at > 0 ? messages[at - 1].id : (messages.at(-1)?.id ?? START));
    }
  };

  const toBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    if (!drawsNewest) {
      // Read far back: draw the newest page again and go straight to it.
      setSpan({ ...fresh(), moved: true });
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight;
      });
      return;
    }
    el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  };

  const jump = (id: Id) => jumpTo(id);

  const exportChat = () => {
    // The calls among the messages are this browser's own view of the call log, not part of the chat.
    const lines = messages.filter((m) => !m.meta.callLog && !m.meta.keyNotice).map((m) => {
      const who = state.users[m.senderId]?.name ?? t("common.unknown");
      const body = m.kind === "text" ? m.body : m.kind === "system" ? systemText(m, lang) : `<${m.kind}${m.meta.name ? `: ${m.meta.name}` : ""}>`;
      return `[${new Date(m.createdAt).toLocaleString(locale)}] ${who}: ${body}`;
    });
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = t("info.exportFile", { name: chat.name });
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(t("info.exported"));
  };

  const favorite = isFavorite(state, chat);
  // The chat's … menu, kept short: Search, Mute and Favourite as small tiles across the top; the chat's info; a group's
  // call choices folded into one row that opens in place; disappearing messages and the theme; and the rest (export,
  // clear, block, report, exit, delete) folded into More, as WhatsApp keeps them under More.
  const rest: MenuItem[] = [
    ...(chat.advancedPrivacy ? [] : [{ key: "export", label: t("info.export"), icon: Download, onSelect: exportChat }]),
    { key: "clear", label: t("info.clear.action"), icon: Eraser, danger: true, onSelect: () => decisions.clear(chat) },
  ];
  if (chat.kind === "direct" && partner) {
    rest.push({
      key: "block",
      label: blocked ? t("info.block.unblockName", { name: partner.name.split(" ")[0] }) : t("info.block.blockName", { name: partner.name.split(" ")[0] }),
      icon: blocked ? UserCheck : UserX,
      danger: !blocked,
      onSelect: () =>
        blocked
          ? act({ type: "block", userId: partner.id, value: false })
          : setConfirm({ title: t("info.block.title", { name: partner.name }), body: t("info.block.body"), label: t("info.block.action"), danger: true, run: () => act({ type: "block", userId: partner.id, value: true }) }),
    });
  }
  rest.push({ key: "report", label: isGroup ? t("info.report.group") : t("info.report.contact"), icon: Flag, danger: true, onSelect: () => decisions.report(chat) });
  if (isGroup && !chat.exited) rest.push({ key: "exit", label: t("info.exit.action"), icon: LogOut, danger: true, onSelect: () => decisions.exit(chat) });
  rest.push({ key: "delete", label: t("chats.row.delete"), icon: Trash2, danger: true, onSelect: () => decisions.remove(chat) });

  const headerItems: MenuItem[] = [
    {
      key: "search",
      label: t("common.search"),
      icon: Search,
      strip: true,
      onSelect: () => {
        setSearch("");
        setSearchKind("all");
      },
    },
    { key: "mute", label: isMuted(chat) ? t("chats.select.unmute") : t("chats.select.mute"), icon: isMuted(chat) ? Bell : BellOff, strip: true, onSelect: () => mute.toggle(chat) },
    ...(canFavorite(state, chat)
      ? [{ key: "favorite", label: favorite ? t("chats.select.unfavourite") : t("chats.select.favourite"), icon: favorite ? HeartOff : Heart, strip: true, onSelect: () => toggleFavorite(chat) }]
      : []),
    { key: "info", label: isGroup ? t("info.groupInfo") : t("info.contactInfo"), icon: Info, onSelect: () => router.push(`/chats/${chat.id}/info`) },
    ...(hasBoard(chat) ? [{ key: "board", label: t("groups.board.title"), icon: StickyNote, onSelect: () => setBoardOpen(true) }] : []),
    // In the classic header these are in the call key's own picker, unless that key is joining a call.
    ...(groupCallExtras.items.length && groupCallExtras.live
      ? [{ key: "calls", label: t("calls.log.options"), icon: Phone, onSelect: () => {}, children: groupCallExtras.items.map((x) => ({ ...x, divider: false })) }]
      : []),
    {
      key: "dis",
      label: t("thread.disappearing.title"),
      icon: Timer,
      detail: chat.disappearing === "off" ? t("thread.disappearing.off") : disappearingLength(chat.disappearing, locale, "long"),
      onSelect: () => setDisOpen(true),
      divider: true,
    },
    { key: "wall", label: t("thread.wallpaper.title"), icon: Wallpaper, onSelect: () => setWallOpen(true) },
    // On a phone the rarer choices fold into More, to keep the card short; on a computer, with room and a pointer, they are
    // all simply there.
    ...(desktop ? rest.map((i, n) => ({ ...i, divider: n === 0 })) : [{ key: "more", label: t("common.more"), icon: Ellipsis, onSelect: () => {}, divider: true, children: rest }]),
  ];

  const togglePick = (id: Id) =>
    setPick((p) => {
      const ids = p?.chatId === chatId ? p.ids : [];
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      return next.length ? { chatId, ids: next } : null;
    });
  // What pulling a message the other way from a reply does: the person's own choice (Settings → Chats).
  const quickSwipe = state.settings.quickSwipe ?? "forward";
  const quickOn = (m: Message) => {
    if (quickSwipe === "forward") setForwardMsgs([m]);
    else if (quickSwipe === "star") act({ type: "star", messageId: m.id, value: !m.starred });
    else if (quickSwipe === "react") act({ type: "react", messageId: m.id, emoji: "❤️", userId: state.me.id });
    else if (quickSwipe === "copy") void copyToClipboard(m.body).then((ok) => toast(t(ok ? "common.copied" : "common.copyFailed")));
  };
  const endPick = () => setPick(null);
  const allPickedStarred = pickedMsgs.some((m) => !m.meta.viewOnce) && pickedMsgs.filter((m) => !m.meta.viewOnce).every((m) => m.starred);
  const starPicked = () => {
    const value = !pickedMsgs.every((m) => m.starred);
    for (const m of pickedMsgs) if (m.starred !== value && !m.meta.viewOnce) act({ type: "star", messageId: m.id, value });
    endPick();
  };
  // Delete for everyone: the sender's own message within the window, or anyone's for an admin of this chat.
  const isAdminHere = chat.admins.includes(state.me.id) || !!chat.mods?.includes(state.me.id);
  const everyoneOk = (m: Message, at: number) => !m.deleted && (m.senderId === state.me.id ? at - m.createdAt < UNSEND_WINDOW_MS : isAdminHere && (chat.admins.includes(state.me.id) || !chat.admins.includes(m.senderId)));
  const deleteNow = (forEveryone: boolean) => {
    if (!deleting) return;
    for (const m of deleting.messages) act({ type: "delete", messageId: m.id, forEveryone: forEveryone && (m.senderId === state.me.id || isAdminHere) });
    if (deleting.fromPick) endPick();
    setDeleting(null);
  };
  const copyPicked = () => {
    const text = pickedMsgs.filter((m) => m.kind === "text").map((m) => m.body).join("\n");
    void copyToClipboard(text).then((ok) => {
      toast(t(ok ? "common.copied" : "common.copyFailed"));
      if (ok) for (const m of pickedMsgs) if (m.kind === "text") glintMessage(m.id, 120);
    });
    endPick();
  };

  // The message menu. `at` is when it opened, for the edit and delete-for-everyone windows. What doesn't apply
  // to this message isn't offered, and deleting asks first.
  const messageItems = (f: Focus): MenuItem[] => {
    const { message: m, at } = f;
    const mine = m.senderId === state.me.id;
    // Still going, or not sent: only what can be done with it here.
    const out = outbox[m.id];
    if (out) {
      const items: MenuItem[] = [];
      // Going, or waiting for the network: Pause. Paused: Resume, from the next part the server doesn't have.
      if (out.progress !== null || out.waiting) items.push({ key: "pause", label: t("thread.send.pause"), icon: Pause, onSelect: () => cancelSend(m.id) });
      else if (out.paused) items.push({ key: "resume", label: t("thread.send.resume"), icon: Play, onSelect: () => retrySend(m.id) });
      else if (retryable(out.error)) items.push({ key: "retry", label: t("thread.send.retry"), icon: RotateCw, onSelect: () => retrySend(m.id) });
      if (m.kind === "text") items.push({ key: "copy", label: t("common.copy"), icon: Copy, onSelect: () => void copyToClipboard(m.body).then((ok) => (toast(t(ok ? "common.copied" : "common.copyFailed")), ok && glintMessage(m.id))) });
      items.push({ key: "delete", label: t("common.delete"), icon: Trash2, danger: true, divider: items.length > 0, onSelect: () => discardSend(m.id) });
      return items;
    }
    const askDelete = () => setDeleting({ messages: [m], everyone: everyoneOk(m, at), fromPick: false });
    const items: MenuItem[] = [];
    if (canReply) items.push({ key: "reply", label: t("thread.msg.reply"), icon: Reply, onSelect: () => replyWith(m) });
    // In a group, the person who sent a message can be messaged privately from it.
    if (chat.kind === "group" && !mine && !chat.exited) items.push({ key: "private", label: t("thread.msg.privately"), icon: MessageCircle, onSelect: () => { setPrivateReply(m); void messageContact(m.senderId); } });
    // React: on a computer, the row of quick reactions over the message; on a phone that row is already showing,
    // so this opens every emoji.
    if (!chat.exited)
      items.push({
        key: "react",
        label: t("thread.react.open"),
        icon: Smile,
        onSelect: () => {
          if (pc) return setFocus({ ...f, showMenu: false });
          setMoreFor(m.id);
        },
      });
    if (m.kind === "text") items.push({ key: "copy", label: t("common.copy"), icon: Copy, onSelect: () => void copyToClipboard(m.body).then((ok) => (toast(t(ok ? "common.copied" : "common.copyFailed")), ok && glintMessage(m.id))) });
    // A voice message that came without words can be written down here, on this device only (voice-transcribe.tsx).
    if (m.kind === "voice" && m.meta.src && !m.meta.transcript && !m.meta.undecryptable && !localTranscript(m.id)) {
      const src = m.meta.src;
      items.push({ key: "transcribe", label: t("thread.voice.transcribe"), icon: Captions, onSelect: () => (showWords(m.id), transcribeNote(m.id, src, state.settings.language)) });
    }
    // Its words, when there are any: opened under it, or put away again.
    if (m.kind === "voice" && (m.meta.transcript || localTranscript(m.id))) items.push({ key: "words", label: t("thread.voice.transcript"), icon: Captions, onSelect: () => showWords(m.id, !wordsShown(m.id)) });
    // A message forwarded many times can be looked up on the web, after a word that its text then leaves Parley.
    const lookUp = forwardedManyTimes(m) ? searchableText(m) : "";
    if (lookUp) items.push({ key: "searchWeb", label: t("thread.searchWeb.action"), icon: Search, onSelect: () => setSearching(lookUp) });
    // A view once photo or video can't be forwarded or starred, and a live location isn't forwarded either.
    const once = !!m.meta.viewOnce;
    // With advanced chat privacy on, a message from this chat isn't forwarded anywhere.
    if (forwardable(m) && !chat.advancedPrivacy) items.push({ key: "forward", label: t("thread.msg.forward"), icon: Forward, onSelect: () => setForwardMsgs([m]) });
    // A photo, video, voice message or document can be kept in Message yourself: a forward there, saved to the Files view.
    if (!selfChat && forwardable(m) && isFileMessage(m) && !chat.advancedPrivacy) items.push({ key: "saveFiles", label: t("thread.msg.saveToFiles"), icon: FolderDown, onSelect: () => void saveToFiles({ ...forwardInput(m), forwarded: true }) });
    if (!once) items.push({ key: "star", label: m.starred ? t("thread.msg.unstar") : t("thread.msg.star"), icon: Star, onSelect: () => act({ type: "star", messageId: m.id, value: !m.starred }) });
    // Remind me about this message, sealed for this person's devices (reminders.tsx). An event has its own on its card.
    if (m.kind !== "event" && !m.meta.undecryptable) {
      const set = reminderOf(m.id);
      items.push({ key: "remind", label: set ? t("chats.reminder.menuSet", { when: reminderWhen(set.at, at, t, format) }) : t("chats.reminder.menu"), icon: AlarmClock, onSelect: () => setReminding(m) });
    }
    // A sticker can go in the favourites row of the Stickers tab, kept on this device (lib/sticker-store.ts).
    const stickerRef = m.kind === "sticker" && !outbox[m.id] ? stickerRefOf(m.meta) : null;
    if (stickerRef) {
      const fav = isFavourite(stickerRef);
      items.push({
        key: "favouriteSticker",
        label: fav ? t("thread.sticker.removeFavourite") : t("thread.sticker.addFavourite"),
        icon: fav ? HeartOff : Heart,
        onSelect: () =>
          void favouriteSticker(m.meta, !fav).then((ok) =>
            toast(ok ? (fav ? t("thread.sticker.unfavourited") : t("thread.sticker.favourited")) : t("thread.sticker.favouriteFailed")),
          ),
      });
    }
    // A GIF can go under Your GIFs in the GIF tab, kept on this device (lib/gif-store.ts).
    const gifId = isGif(m) && !outbox[m.id] && !m.meta.viewOnce ? gifIdOf(m.meta) : null;
    if (gifId) {
      const fav = isGifFavourite(gifId);
      items.push({
        key: "favouriteGif",
        label: fav ? t("thread.gif.removeFavourite") : t("thread.gif.addFavourite"),
        icon: fav ? HeartOff : Heart,
        onSelect: () =>
          void favouriteChatGif(m.meta, !fav).then((ok) => toast(ok ? (fav ? t("thread.gif.unfavourited") : t("thread.gif.favourited")) : t("thread.gif.favouriteFailed"))),
      });
    }
    if (!chat.exited) {
      // Unpinning is at once; pinning asks for how long it should stay at the top.
      const pinned = pinnedIds.has(m.id);
      items.push({ key: "pin", label: pinned ? t("thread.msg.unpin") : t("thread.msg.pin"), icon: Pin, onSelect: () => (pinned ? sendPin(m.id, false) : setPinning(m)) });
    }
    items.push({ key: "select", label: t("thread.msg.select"), icon: ListChecks, onSelect: () => setPick({ chatId, ids: [m.id] }) });
    // Your words can be changed for a while after sending: a text, or the caption of a photo, an album or a clip.
    const editable = (m.kind === "text" && !m.meta.statusMention && !m.meta.locAsk && !isMoney(m)) || m.kind === "poll" || ((m.kind === "image" || m.kind === "album" || m.kind === "video") && !once && !!captionOf(m));
    if (mine && editable && at - m.createdAt < EDIT_WINDOW_MS && !chat.exited) items.push({ key: "edit", label: t("thread.msg.edit"), icon: Pencil, onSelect: () => setEditing(m) });
    if (mine) items.push({ key: "minfo", label: t("thread.msg.info"), icon: Info, onSelect: () => setInfoMsg(m) });
    items.push({ key: "delete", label: t("common.delete"), icon: Trash2, danger: true, divider: true, onSelect: askDelete });
    // A guest (guest-chat.tsx) has only what writing in this one chat needs.
    if (guest) items.splice(0, items.length, ...items.filter((i) => ["reply", "copy", "react", "edit", "delete", "retry", "pause", "resume"].includes(i.key)));
    // Laid out short, as the chat's … menu is: Reply, Copy, Forward and Star as small tiles across the top; what this
    // message alone offers (reply privately, react, translate, edit) under them; the rest folded into More; Delete last.
    const STRIP = ["reply", "copy", "forward", "star"];
    // Select stays out of More, first under the tiles: picking several to act on at once is used often.
    const FOLD = new Set(["searchWeb", "saveFiles", "remind", "favouriteSticker", "favouriteGif", "pin", "minfo"]);
    const tiles = items.filter((i) => STRIP.includes(i.key)).map((i) => ({ ...i, strip: true, divider: false }));
    const folded = items.filter((i) => FOLD.has(i.key)).map((i) => ({ ...i, divider: false }));
    // Folded into More on a phone only: a computer's menu lists them all.
    const fold = !pc && folded.length > 1;
    const main = items
      .filter((i) => !STRIP.includes(i.key) && i.key !== "delete" && (!fold || !FOLD.has(i.key)))
      .sort((a, b) => Number(b.key === "select") - Number(a.key === "select"))
      .map((i) => ({ ...i, divider: false }));
    const del = items.filter((i) => i.key === "delete").map((i) => ({ ...i, divider: true }));
    return [...tiles, ...main, ...(fold ? [{ key: "more", label: t("common.more"), icon: Ellipsis, onSelect: () => {}, divider: main.length > 0, children: folded }] : []), ...del];
  };

  // A tap on an emoji: the same one again takes your reaction back, another replaces it. It goes as your whole reaction after the
  // tap, which an encrypted message's reactions need (each is sealed as it stands, lib/e2e/reactions.ts).
  const react = (messageId: Id, emoji: string) => {
    const m = (state.messages[chat.id] ?? []).find((x) => x.id === messageId);
    const mine = m ? Object.entries(m.reactions).find(([, users]) => users.includes(state.me.id))?.[0] : undefined;
    act({ type: "react", messageId, userId: state.me.id, emoji: mine === emoji ? "" : emoji, set: true });
  };

  const seenLine = format.lastSeenText(partner?.online ?? false, partner?.lastSeen ?? null);
  // A business's category leads its line, with its online or last seen after it (lib/business.ts).
  const partnerBusiness = !selfChat && partner?.business ? categoryName(t, partner.business.category) : null;
  const subtitle =
    chat.kind === "direct"
      ? blocked
        ? t("thread.blocked")
        : partnerBusiness
          ? seenLine
            ? t("thread.business.headerLine", { category: partnerBusiness, seen: seenLine })
            : partnerBusiness
          : seenLine
            ? seenLine
            : t("thread.tapForInfo")
      : chat.kind === "announcement"
        ? t("thread.channelSubtitle", { count: chat.memberCount ?? chat.memberIds.length })
        : groupSubtitle(chat, state, t, locale);
  // Someone who is here is said by the dot on their picture alone: the line under the name comes back for what a dot can't say
  // (typing, when they were last here, a business's category).
  const activity = activityLine(
    active.map((x) => ({ name: x.user.name.split(" ")[0], kind: x.kind })),
    !isGroup,
    "header",
    t,
    locale,
  );
  // On a phone the chat itself says when Parley can't reach the server, in the line under the name (as Telegram's and
  // WhatsApp's headers do), instead of a bar pushing the whole chat down and back (shell.tsx, ConnectionBar).
  const linkLine = !pc && linkShown ? (linkShown === "offline" ? t("chats.connection.waiting") : t("chats.connection.connecting")) : null;
  const dotOnly = chat.kind === "direct" && !!partner?.online && !blocked && !selfChat && !partnerBusiness && !activity && !linkLine;
  // The header's buttons are the app's own icon buttons, as on every other screen: 40px, a 20px icon at the one stroke,
  // and a 44px touch area on a phone.

  return (
    <section className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)} aria-label={t("thread.label", { name: chat.name })}>
      <div
        ref={stageRef}
        data-chat-bubble={bubbleShape(bubbleChoice)}
        className="chat-paper relative flex min-h-0 flex-1 flex-col"
        style={{
          // "Match theme": the outgoing bubbles take the theme's tint. A picked colour sets them instead.
          ...(bubbleChoice === AUTO_BUBBLE ? bubbleAccentStyle(wall) : bubbleColourStyle(bubbleChoice)),
        }}
      >
        <StageWallpaper id={wall?.id ?? "default"} css={wall && wall.id !== "default" ? onPage(wall.css, "transparent") : "none"} reduce={reduceMotion} />
        <div ref={headRef} data-glass-dark={glassTone.top ? "" : undefined} data-searching={search !== null && !picked ? "" : undefined} className="group/head absolute inset-x-0 top-0 z-20 [&>header]:transition-[opacity,filter] [&>header]:duration-200 data-searching:[&>header]:pointer-events-none data-searching:[&>header]:opacity-0! data-searching:[&>header]:blur-[6px]">
          {/* What goes up under the name and the keys goes into frosted glass there, with no line where it starts. */}
          <span aria-hidden className="glass-melt pointer-events-none absolute inset-x-0 top-0 -z-10 h-[calc(var(--head-h,64px)+14px)] [--head-h:inherit] [background-color:color-mix(in_srgb,var(--background)_16%,transparent)]" />
          {/* Choosing: the header gives way where it stands to a close, how many, and the rest of what one message offers; what can
              be done to them is at the foot, over the message box (select-foot.tsx). */}
          <AnimatePresence initial={false}>
            {picked && (
              <SelectTop
                key="selecting"
                count={t("chats.selected", { count: picked.length })}
                closeLabel={t("thread.select.cancel")}
                onClose={endPick}
                more={
                  !safety ? (
                    <IconButton
                      label={t("common.more")}
                      icon={Ellipsis}
                      tone="bar"
                      aria-haspopup="menu"
                      onClick={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        setPickMenu({ message: pickedMsgs.length === 1 ? pickedMsgs[0] : null, x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6, at: Date.now() });
                      }}
                    />
                  ) : undefined
                }
              />
            )}
          </AnimatePresence>
          <div inert={!!picked || search !== null || undefined} className={cn("transition-opacity duration-200", (picked || search !== null) && "opacity-0")}>
          <AnimatePresence initial={false} mode="popLayout">
            {portrait ? (
              <motion.header
                key="portrait"
                initial={{ opacity: 0, transform: "translateY(-10px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                exit={{ opacity: 0, transform: "translateY(-10px)" }}
                transition={spring}
                className="relative"
              >
                <PortraitHead
                  chatId={chat.id}
                  title={chat.name}
                  badge={
                    chat.kind === "announcement" ? <Megaphone size={14} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" /> : partnerBusiness ? <BusinessMark /> : undefined
                  }
                  avatar={{ name: selfChat ? state.me.name : chat.name, hue: chat.hue, photo: chat.photo, online: !!partner?.online && !blocked && !selfChat }}
                  ring={storyRing}
                  ringPieces={storyPieces}
                  presence={
                    chat.kind === "direct" && !!partner?.online && !blocked && !selfChat
                      ? { kind: "online", text: seenLine, lead: partnerBusiness ?? undefined }
                      : { kind: "info", text: subtitle }
                  }
                  activity={activity}
                  linkLine={linkLine}
                  still={reduceMotion || covered}
                  back={() => goBack(router, chat.communityId ? [`/communities/${chat.communityId}`, "/chats"] : "/chats")}
                  onOpen={({ onPicture }) => {
                    if (safety) return;
                    if (storyRing && partner && onPicture) return router.push(`/updates?story=${encodeURIComponent(partner.id)}`);
                    // The info simply comes in from the side, as any screen does: the portrait's picture stays where it is.
                    router.push(`/chats/${chat.id}/info`);
                  }}
                  callKey={
                    canCall && partner ? (
                      <DirectCallPicker partner={partner} voice={() => callNow(partner, "voice")} video={() => callNow(partner, "video")} />
                    ) : canGroupCall ? (
                      <GroupCallMenu chat={chat} portrait extras={groupCallExtras.items} />
                    ) : null
                  }
                  extra={selfChat ? <button type="button" aria-label={t("media.files.title")} title={t("media.files.title")} onClick={() => setFilesOpen(true)} className={GLASS_KEY}><FolderOpen size={20} strokeWidth={1.9} aria-hidden /></button> : null}
                  onMore={
                    safety
                      ? undefined
                      : (r) => setHeaderMenu({ x: dir === "rtl" ? r.left : Math.min(r.right - 264, window.innerWidth - 280), y: r.bottom + 6 })
                  }
                />
              </motion.header>
            ) : (
              <motion.header
                key="chat"
                initial={{ opacity: 0, transform: "translateY(-10px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                exit={{ opacity: 0, transform: "translateY(-10px)" }}
                transition={spring}
                // No bar: glass keys and a glass name standing over the chat, the messages passing under them (Telegram's
                // on an iPhone).
                // Its keys keep their size at a large text size, as a phone's own bars do: grown with it, they left the name no room.
                className="relative flex items-center gap-[8px] px-[10px] pt-[calc(env(safe-area-inset-top)+8px)] pb-[8px] md:h-[69px] md:px-4 md:py-0"
              >
                {/* On a phone the arrow sits near the edge and the picture and name close beside it, and the call keys sit out at
                    the other edge, so the name has the most room between them. */}
                {!guest && <IconButton label={t("chats.backToChats")} icon={BackChevron} mirror tone="bar" data-key-morph="back" className="size-[44px] split:hidden" onClick={() => goBack(router, chat.communityId ? [`/communities/${chat.communityId}`, "/chats"] : "/chats")} />}
                <div className="flex min-w-0 flex-1">
                <button
                  data-chat-header
                  onClick={(e) => {
                    if (safety || guest) return;
                    // A tap on the picture of someone with an update opens their updates, as their ring says it would.
                    if (storyRing && partner && (e.target as HTMLElement).closest("[data-chat-open-avatar]")) return router.push(`/updates?story=${encodeURIComponent(partner.id)}`);
                    // The info comes in beside the chat, or over it on a phone (chat-morph.ts).
                    openInfoWithFlight(e.currentTarget.querySelector<HTMLElement>("[data-chat-open-avatar]"), chat.id, () => router.push(`/chats/${chat.id}/info`), calm || matchMedia("(prefers-reduced-motion: reduce)").matches);
                  }}
                  className={cn("crisp-face text-snug flex h-[44px] max-w-full items-center gap-[9px] rounded-full ps-[4px] pe-[14px] text-start transition-transform duration-150 active:scale-[0.98]", activity && !linkLine ? "min-w-[min(100%,186px)]" : "min-w-0")}
                >
                  <span data-chat-open-avatar={chat.id} className="flex shrink-0" title={storyRing && partner ? t("status.story.label", { name: partner.name.split(" ")[0] }) : undefined}>
                    {/* A chat with yourself shows your picture, as its row does, so the picture that flies up from the row lands on the same one.
                        Someone with a live update has their story ring round it (StatusHalo). */}
                    <StatusHalo ring={storyRing} segments={[...storyPieces].map((c) => c === "1")}>
                      <Avatar name={chat.kind === "direct" && chat.memberIds.every((id) => id === state.me.id) ? state.me.name : chat.name} hue={chat.hue} photo={chat.photo} size={36} online={!!partner?.online && !blocked} mode={blocked ? undefined : partner?.mode} away={!!partner && !blocked && !selfChat && (partner.lastSeen !== null || partner.online)} />
                    </StatusHalo>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span className="truncate text-[16.5px] leading-[20px] font-semibold tracking-[-0.012em]">{chat.name}</span>
                      {chat.kind === "announcement" && <Megaphone size={14} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />}
                      {partnerBusiness && <BusinessMark />}
                    </span>
                    {/* "online", "last seen…" or the group's members, and "typing…" sliding in over it. */}
                    <span className={cn("relative block overflow-hidden text-[12.5px] leading-[16px] transition-[height,margin,opacity] duration-300 ease-out", dotOnly ? "h-0 opacity-0" : "h-[1lh]")}>
                      <AnimatePresence initial={false} mode="popLayout">
                        <motion.span
                          key={linkLine ? "link" : activity ? activity.kind : "status"}
                          initial={{ opacity: 0, transform: "translateY(9px)" }}
                          animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                          exit={{ opacity: 0, transform: "translateY(-9px)" }}
                          transition={spring}
                          data-activity={linkLine ? undefined : activity?.kind}
                          data-connection-line={linkLine ? linkShown : undefined}
                          className={cn("flex min-w-0 items-center gap-1.5", activity && !linkLine ? "font-medium text-(--live-ink)" : "text-muted-foreground")}
                        >
                          {linkLine ? (
                            <>
                              <Spinner size={11} className="shrink-0" />
                              <span className="truncate">{linkLine}</span>
                            </>
                          ) : null}
                          {!linkLine && activity && activity.kind !== "typing" && <ActivityMark kind={activity.kind} className="shrink-0" />}
                          {linkLine ? null : activity ? (
                            <span suppressHydrationWarning className="truncate">{activity.text}</span>
                          ) : chat.kind === "direct" && partner?.online && !blocked && !selfChat ? (
                            // Online, in the colour of someone being there; a business's category stays quiet before it.
                            <span className="flex min-w-0 items-center gap-1.5">
                              {partnerBusiness && <span className="min-w-0 truncate">{`${partnerBusiness} · `}</span>}
                              <span aria-hidden className="size-[6px] shrink-0 rounded-full bg-(--live)" />
                              <span className="shrink-0 font-medium text-(--live-ink)">{seenLine}</span>
                            </span>
                          ) : (
                            groupNames(chat, state, t) ? <NamesLine names={groupNames(chat, state, t)!} /> : <RevealLine text={subtitle} still={reduceMotion || covered} />
                          )}
                          {!linkLine && activity?.kind === "typing" && <ActivityMark kind="typing" className="shrink-0" />}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  </span>
                </button>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {canCall && partner && (
                    <DirectCallPicker partner={partner} voice={() => callNow(partner, "voice")} video={() => callNow(partner, "video")} />
                  )}
                  {canGroupCall && <GroupCallMenu chat={chat} extras={groupCallExtras.items} />}
                  {selfChat && <IconButton label={t("media.files.title")} icon={FolderOpen} tone="bar" className="size-[44px]" onClick={() => setFilesOpen(true)} />}
                  {/* Search and the chat's info live in the more menu on every size. On a group's safety card the card's own choices
                      are the only ones: nothing of the group is shown yet. */}
                  {!safety && !guest && (
                    <IconButton
                      label={t("thread.moreOptions")}
                      icon={Ellipsis}
                      data-key-morph="more"
                      tone="bar"
                      tip="bottom"
                      className="size-[44px]"
                      onClick={(e) => {
                        const r = e.currentTarget.getBoundingClientRect();
                        setHeaderMenu({ x: dir === "rtl" ? r.left : Math.min(r.right - 264, window.innerWidth - 280), y: r.bottom + 6 });
                      }}
                    />
                  )}
                </div>
              </motion.header>
            )}
          </AnimatePresence>
          </div>

          <AnimatePresence initial={false}>
            {search !== null && !picked && (
              <motion.div
                key="chat-search"
                data-chat-search-wrap
                exit={{ opacity: 1 }}
                className="absolute inset-x-0 top-0 origin-top pt-[env(safe-area-inset-top)]"
              >
                {/* No band across the chat: a floating field of glass over the wallpaper, a round key beside it to close it, and
                    the kinds of message to look for as glass pills under it, each coming in after the field. */}
                <div data-chat-search className="mx-auto w-full max-w-[800px] px-3 pt-2 pb-1 md:px-5">
                  <SearchMorph
                    solo
                    glass="crisp-face"
                    autoFocus
                    // Opened from the menu's Search: the keys come up with it (lib/focus-gate.ts).
                    data-focus-free
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("thread.search.placeholder")}
                    aria-label={t("thread.search.placeholder")}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setSearch(null);
                        setSearchKind("all");
                      }
                    }}
                    closeLabel={t("thread.search.close")}
                    onClose={() => {
                      setSearch(null);
                      setSearchKind("all");
                      setAsList(false);
                    }}
                  >
                    {search && (
                      <button type="button" aria-label={t("chats.search.clear")} onPointerDown={(e) => e.preventDefault()} onClick={() => setSearch("")} className="grid size-9 shrink-0 place-items-center text-[13px] text-muted-foreground transition-colors hover:text-foreground">
                        <CircleX size={18} strokeWidth={2} aria-hidden />
                      </button>
                    )}
                  </SearchMorph>
                  {/* What kind of message to look for, as WhatsApp's search filters: one at a time, a second tap lets go. */}
                  {/* Room above and under the pills inside the row that scrolls sideways (it clips both ways), so their edges and
                      shadows are whole: they were cut flat along the foot. */}
                  <SearchKindRow kind={searchKind} onKind={setSearchKind} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <ScheduleSheet open={editCall.open} onClose={() => setEditCall((s) => ({ ...s, open: false }))} initial={editCall.call} />
        {isGroup && (
          <PersonSheet
            person={person}
            onClose={() => setPerson(null)}
            onMessage={(id) => {
              setPerson(null);
              void messageContact(id);
            }}
          />
        )}
        {callMenu.node}

        {safety ? (
          <GroupSafetyCard chat={chat} />
        ) : (
        <>
        <motion.div
          ref={scrollRef}
          // Layout animations inside (a bubble settling when the one above it grows) measure against the scroll, so a
          // message never slides off and back while the list scrolls under it. From the moment the rows settle (`opened`):
          // before that nothing in it moves by layout, and measuring it held the chat's slide in.
          layoutScroll={opened}
          data-thread-scroll
          onScroll={(e) => onScroll(e.currentTarget)}
          onPointerDown={() => (handScroll.current = performance.now())}
          onTouchMove={() => (handScroll.current = performance.now())}
          onWheel={(e) => {
            handScroll.current = performance.now();
            // At the very top a wheel moves nothing, so no scroll comes to draw the older rows: draw them from here.
            if (e.deltaY < 0 && e.currentTarget.scrollTop <= 0) onScroll(e.currentTarget);
          }}
          onKeyDown={() => (handScroll.current = performance.now())}
          // No scrollbar of its own (a wheel, a trackpad or a finger scrolls it), so nothing takes a strip off its edge and the
          // banners under the header, the pinned tab among them, reach the side of the window.
          className="no-scrollbar relative min-h-0 flex-1 select-none overflow-x-hidden overflow-y-auto overscroll-contain px-3 [--dock-h:inherit] [--head-h:inherit] pb-[calc(var(--dock-h,0px)+12px)] [scroll-padding-top:calc(var(--head-h,64px)+var(--search-h,0px)+8px)] [--search-h:inherit] md:px-[6%]"
          // The composer floats over the foot of the chat. The messages scroll on under it and fade out as they reach
          // it, so the only thing at the bottom of the screen is the floating dock itself, over the chat's own background.
          style={{ maskImage: TOP_FADE, WebkitMaskImage: TOP_FADE }}
        >
          {/* Room for the header floating over the top. A spacer rather than padding, so the sticky banners and day
              labels below measure from the top of the scroll area in every browser. */}
          <div aria-hidden className="h-[calc(var(--head-h,64px)+16px)] shrink-0 [--head-h:inherit]" />
          {/* Banners stick under the header. The messages scroll under them and fade out. */}
          <div className="sticky top-[calc(var(--head-h,64px)+var(--search-h,0px))] z-10 -mx-3 -mt-4 flex flex-col transition-[top] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] [--head-h:inherit] [--search-h:inherit] md:-mx-[calc(6%/0.88)]">
            <GroupCallBanner chatId={chat.id} />
            {isNewHere && search === null && !listing && <StartHere chat={chat} onOpen={() => setBoardOpen(true)} />}
            {risk && state.users[risk.from] && (
              <ScamWarning key={`scam-${chat.id}-${risk.kind}`} chat={chat} risk={risk} name={state.users[risk.from].name} onCheckNumber={() => setCryptoOpen(true)} />
            )}
            <AnimatePresence initial={false}>
              {pinnedList.length > 0 && !listing && search === null && <PinnedBar key="pins" pins={pinnedList} state={state} compact={portrait} onJump={(id) => jump(id)} onList={() => setPinsOpen(true)} />}
              {liveShares.length > 0 && <LiveNowBand key="live-now" shares={liveShares} onOpen={() => setLiveOpen(true)} />}
              {nextCall && now !== null && (
                <Band key={`next-${nextCall.id}`} onClick={() => setEditCall({ open: true, call: nextCall })} onMenu={(x, y) => callMenu.open(nextCall, x, y)} label={t("thread.scheduled.edit")}>
                  <span className="metal grid size-8 shrink-0 place-items-center rounded-full">
                    <CalendarClock size={15} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[13.5px]">
                    <span suppressHydrationWarning className="font-semibold">{scheduledLine(nextCall.at, now, t, locale, format.clock)}</span>
                    <span className="text-muted-foreground">
                      {" · "}
                      {nextCall.media === "video" ? t("thread.scheduled.video") : t("thread.scheduled.voice")}
                      {nextCall.note ? <> · <bdi>{nextCall.note}</bdi></> : null}
                    </span>
                  </span>
                  <span className="shrink-0 text-[12.5px] font-medium text-muted-foreground">{t("thread.msg.edit")}</span>
                </Band>
              )}
            </AnimatePresence>
          </div>

          {/* The conversation is a log: a message that arrives while it's open is read out by screen readers
              (who sent it, the words, the time), and what was already there when it opened is not. */}
          <div role="log" aria-live="polite" aria-relevant="additions" aria-label={t("thread.messages")} className="mx-auto flex max-w-[860px] flex-col [--head-h:inherit]">
            {/* What this chat is, in a small card floating in the chat: clear of the header, centred, with its icon. In a
                one-to-one chat or a group it is WhatsApp's notice that the chat is end-to-end encrypted (README: End-to-end
                encryption). It only says so: the safety number, and what a group seals, are behind ⋯ on the info page. */}
            {/* Clear of the pin's tab at the side, when there is one, at the same height as without it. */}
            <div data-glass-dark={glassTone.top ? "" : undefined} className={cn("mt-4 mb-3 flex justify-center px-2", search !== null && "hidden", pinnedList.length > 0 && "max-md:px-[50px]")}>
              {(() => {
                const Icon = chat.kind === "announcement" ? Megaphone : Lock;
                const words = selfChat
                  ? t("thread.intro.self")
                  : chat.kind === "announcement"
                    ? t("thread.intro.channel")
                    : t("thread.intro.short");
                // The icon runs in the first line of the words, so the note centres as one short block of text.
                const inner = (
                  <>
                    <Icon aria-hidden size={11} strokeWidth={2.3} className="me-1 inline-block align-[-1px] text-foreground/60" />
                    <span>{words}</span>
                    {chat.disappearing !== "off" && " "}
                    {chat.disappearing !== "off" && (
                      <span className="ms-3 inline-block text-foreground/75" title={t("thread.intro.disappearing", { length: disappearingLength(chat.disappearing, locale) })}>
                        <Timer aria-hidden size={12} strokeWidth={2.2} className="me-1 inline-block align-[-2px] text-foreground/60" />
                        {disappearingLength(chat.disappearing, locale)}
                      </span>
                    )}
                  </>
                );
                // A quiet note, not a card: narrow, centred, as wide as its text up to a short measure. Two lines on a phone:
                // the one sentence (a group's is the same as a person's chat: the group is plain to see), then how long messages
                // last. The lines are not balanced: balanced lines are shorter than the box, which keeps its width, and the note
                // showed empty space at both sides.
                // White with the same soft shadow as the day chip under it, so the two read as one family.
                const look = "crisp-face block w-fit max-w-[min(380px,100%)] rounded-[13px] px-3 py-1 text-center text-[11.5px] leading-[16px] text-foreground/75";
                return (
                  <p data-chat-intro className={look}>
                    {inner}
                  </p>
                );
              })()}
            </div>
            {/* A new chat with someone, nothing said yet: who they are, and a wave to start with. */}
            <AnimatePresence initial={false}>
              {chat.kind === "direct" && partner && !selfChat && search === null && !blocked && canReply && !request && visible.length === 0 && !partnerBusiness && (
                <FirstHello key="hello" user={partner} onSend={(body) => send(chat.id, { kind: "text", body })} />
              )}
            </AnimatePresence>
            {/* The history with this person brought in from another app, once it has been linked to them (imports.tsx). */}
            {chat.kind === "direct" && partner && !selfChat && search === null && <ImportedEarlier userId={partner.id} />}
            {/* A group moved here from another app (imports.tsx, the group-move kit): its chat from before, at the top. */}
            {chat.kind === "group" && search === null && <ImportedEarlier userId={chat.id} />}
            {search === null && sealedEarlier > 0 && <EarlierSealed />}
            {/* A business's greeting, at the top of a chat it hasn't written in yet. The customer's own app draws it from the
                business's public profile (business-view.tsx), so nothing is added to the sealed chat. */}
            {partnerBusiness && partner && !blocked && search === null && !messages.some((m) => m.senderId === partner.id && m.kind !== "system" && !m.meta.callLog) && <GreetingCard user={partner} />}

            {days.map((day) => (
              // One section a day, so the day's label floats at the top while you scroll through that day.
              <div key={day.key} className="flex flex-col [--head-h:inherit]">
                <div className="sticky top-[calc(var(--head-h,64px)+var(--search-h,0px)+8px)] z-[5] my-3 flex justify-center [--head-h:inherit] [--search-h:inherit]" data-day>
                  <span suppressHydrationWarning data-glass-dark={glassTone.top ? "" : undefined} className="rounded-full crisp-face px-3 py-1 text-[12px] font-medium text-foreground/75 transition-opacity duration-300">
                    {format.dayLabel(day.at)}
                  </span>
                </div>
                {day.items.map((i) => {
                  const m = visible[i];
                  const prev = visible[i - 1];
                  const next = visible[i + 1];
                  const newDay = !prev || !sameDay(prev.createdAt, m.createdAt);
                  const showUnread = search === null && unreadAnchor === m.id;
                  const groupPrev = !!prev && !newDay && !showUnread && prev.senderId === m.senderId && prev.kind !== "system" && m.kind !== "system" && m.createdAt - prev.createdAt < FIVE_MIN;
                  const groupNext = !!next && sameDay(next.createdAt, m.createdAt) && next.id !== unreadAnchor && next.senderId === m.senderId && next.kind !== "system" && m.kind !== "system" && next.createdAt - m.createdAt < FIVE_MIN;
                  return (
                    <Fragment key={m.id}>
                      {showUnread && (
                        <div data-unread-divider className="-mx-3 my-3 flex items-center gap-3 px-3 md:-mx-6 md:px-6" role="separator" aria-label={t("thread.unreadDivider", { count: unreadAtOpen })}>
                          <span className="h-px flex-1 bg-foreground/[0.1]" />
                          {unreadAtOpen >= SUMMARY_FROM ? (
                            // Many unread: the line itself is the key to their summary (summary.tsx), one tile with the bird.
                            <button
                              type="button"
                              onClick={() => {
                                setSummaryAsked(true);
                                setSummaryOpen(true);
                              }}
                              className="metal hit-area inline-flex h-[30px] items-center gap-2 rounded-full ps-[3px] pe-3.5 text-[12.5px] transition-transform duration-fast active:scale-[0.96]"
                            >
                              <AssistantFace size={24} mood="idle" still />
                              <span className="font-semibold">{t("thread.ai.summarize")}</span>
                              <span className="-ms-0.5 font-medium opacity-70">{t("thread.unreadDivider", { count: unreadAtOpen })}</span>
                            </button>
                          ) : (
                            <span className="metal rounded-full px-3.5 py-1 text-[12px] font-semibold">{t("thread.unreadDivider", { count: unreadAtOpen })}</span>
                          )}
                          <span className="h-px flex-1 bg-foreground/[0.1]" />
                        </div>
                      )}
                      {m.meta.callLog ? (
                        isGroup ? (
                          <GroupCallLine message={m} chatId={chat.id} />
                        ) : (
                          <CallBubble message={m} onRecord={(kind) => router.replace(`/chats/${chat.id}?record=${kind}`)} />
                        )
                      ) : m.meta.keyNotice ? (
                        <div data-glass-dark={glassTone.top ? "" : undefined} className="my-2 flex justify-center">
                          <button
                            type="button"
                            data-key-notice
                            onClick={() => setCryptoOpen(true)}
                            // Its words at one size, on a second line where they need it: set smaller to stay on one line, they were
                            // measured as the chat opened (at a narrow width, then a font arriving) and shrank, grew and shrank again.
                            // As WhatsApp on the iPhone says it: in the middle, what happened, and Verify contact under it.
                            className="inline-flex max-w-[86%] flex-col items-center gap-0.5 rounded-[14px] crisp-face px-3.5 py-1.5 text-center text-[12.5px] leading-[17px] text-pretty text-foreground/80 transition-[filter] hover:brightness-[0.98] active:brightness-95"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <ShieldCheck size={13} strokeWidth={2} className="shrink-0" aria-hidden />
                              <span dir="auto" className="min-w-0">{t("thread.keyNew", { name: (state.users[m.senderId]?.name ?? t("common.unknown")).split(" ")[0] })}</span>
                            </span>
                            <span className="font-semibold text-foreground">{t("thread.keyVerify")}</span>
                          </button>
                        </div>
                      ) : m.meta.pinNotice ? (
                        <div data-glass-dark={glassTone.top ? "" : undefined} className="my-2 flex justify-center">
                          <button
                            type="button"
                            data-pin-line
                            onClick={() => jump(m.meta.pinNotice!)}
                            className="focus-ring inline-flex max-w-[86%] items-center gap-1.5 rounded-full crisp-face px-3 py-1 text-[12.5px] text-foreground/80 transition-[filter] hover:brightness-[0.98]"
                          >
                            <Pin size={12} strokeWidth={2.2} className="shrink-0" aria-hidden />
                            <span dir="auto" className="truncate">
                              {m.senderId === state.me.id ? t("thread.pinNoticeYou") : t("thread.pinNotice", { name: (state.users[m.senderId]?.name ?? t("common.unknown")).split(" ")[0] })}
                            </span>
                          </button>
                        </div>
                      ) : m.kind === "system" && m.meta.notice?.key?.includes("boardAdded") && hasBoard(chat) ? (
                        // Someone added to the group's board: the line opens it.
                        <div data-glass-dark={glassTone.top ? "" : undefined} className="my-2 flex justify-center">
                          <button
                            type="button"
                            data-board-line
                            onClick={() => setBoardOpen(true)}
                            className="focus-ring inline-flex max-w-[86%] items-center gap-1.5 rounded-full crisp-face px-3 py-1 text-[12.5px] text-foreground/80 transition-[filter] hover:brightness-[0.98]"
                          >
                            <StickyNote size={12} strokeWidth={2.2} className="shrink-0" aria-hidden />
                            <span dir="auto" className="truncate">{systemText(m, lang)}</span>
                          </button>
                        </div>
                      ) : m.kind === "system" ? (
                        <div data-glass-dark={glassTone.top ? "" : undefined} className="my-2 flex justify-center">
                          <span data-system-line dir="auto" className="service-pill max-w-[80%] rounded-[14px] px-3 py-[5px] text-center text-[13px] leading-[18px] font-medium text-balance">{systemText(m, lang)}</span>
                        </div>
                      ) : (
                        <MessageRow
                          message={m}
                          state={rowState}
                          isGroup={isGroup}
                          groupPrev={groupPrev}
                          groupNext={groupNext}
                          desktop={pc}
                          flash={flashId === m.id}
                          fresh={m.createdAt > nowAtMount}
                          // Only the last messages slide when the ones under them change size: measuring every bubble of a long
                          // chat on each change (motion's layout) was most of the work of opening one on a phone.
                          // And none of them until the chat has slid in: each one measured itself as it was first drawn,
                          // which held the slide back.
                          settles={opened && !bursting && visible.length - i <= SETTLING}
                          replyable={canReply}
                          onReply={() => {
                            if (canReply) replyWith(m);
                          }}
                          quick={safety || (quickSwipe === "forward" && (chat.advancedPrivacy || !forwardable(m))) || (quickSwipe === "copy" && m.kind !== "text") || m.meta.viewOnce ? "off" : quickSwipe}
                          onQuick={() => quickOn(m)}
                          onFocus={(x, y, showMenu, bubble) => setFocus({ message: m, x, y, showMenu, bubble, rect: bubble?.getBoundingClientRect() ?? null, at: Date.now() })}
                          onReactions={() => setReactionsOf(m.id)}
                          onJump={jump}
                          onOpenMedia={(items, index) => setViewer({ items, start: index })}
                          onOpenContact={(id) => void messageContact(id)}
                          onOpenPerson={isGroup ? (id) => setPerson(state.users[id] ? { id, name: state.users[id].name } : { id, name: t("common.unknown") }) : undefined}
                          quoted={quotedFrom(m, messages, state.messages)}
                          pinned={pinnedIds.has(m.id)}
                          picking={!!picked}
                          picked={!!picked?.includes(m.id)}
                          onPick={() => togglePick(m.id)}
                          onSearchWeb={forwardedManyTimes(m) && searchableText(m) ? () => setSearching(searchableText(m)) : undefined}
                          tag={isGroup ? tags[m.senderId] : undefined}
                          outgoing={
                            outbox[m.id]
                              ? {
                                  progress: outbox[m.id].progress,
                                  phase: outbox[m.id].phase ?? null,
                                  error: outbox[m.id].error,
                                  done: outbox[m.id].done,
                                  paused: outbox[m.id].paused,
                                  waiting: outbox[m.id].waiting,
                                  sent: outbox[m.id].sent,
                                  total: outbox[m.id].total,
                                  left: outbox[m.id].left,
                                  onRetry: () => retrySend(m.id),
                                  onCancel: () => cancelSend(m.id),
                                  onPause: () => cancelSend(m.id),
                                  onDiscard: () => discardSend(m.id),
                                }
                              : undefined
                          }
                        />
                      )}
                    </Fragment>
                  );
                })}
              </div>
            ))}

            {etaAsk && typers.length === 0 && <EtaShare key={etaAsk.id} ask={etaAsk} messages={messages} indent={isGroup} />}
            <AnimatePresence initial={false}>
              {typers.length > 0 && (
                <TypingBubble key="typing" id={typers[0].id} kind={typers[0].kind} line={typers[0].line} name={typers[0].name} hue={typers[0].hue} photo={typers[0].photo} isGroup={isGroup} />
              )}
            </AnimatePresence>
            {listing && visible.length === 0 && <p className="py-10 text-center text-[14px] text-muted-foreground">{t("thread.search.none")}</p>}
          </div>
        </motion.div>

        {/* Back to the newest message, with how many new ones are waiting below. */}
        <AnimatePresence>
          {away !== null && (
            <motion.button
              key="down"
              type="button"
              data-glass-dark={glassTone.top ? "" : undefined}
              onClick={toBottom}
              aria-label={below ? `${t("thread.scrollDown")}. ${t("thread.newBelow", { count: below })}` : t("thread.scrollDown")}
              initial={{ opacity: 0, transform: "translateY(12px) scale(0.6)" }}
              animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
              exit={{ opacity: 0, transform: "translateY(12px) scale(0.6)" }}
              transition={spring}
              className="absolute end-3.5 [--dock-h:inherit] bottom-[calc(var(--dock-h,0px)+10px)] z-10 grid size-11 place-items-center rounded-full crisp-face text-foreground active:scale-[0.96] md:end-6"
            >
              <ChevronDown size={22} strokeWidth={1.9} />
              {/* The count pops in and rolls up as more arrive, as the chat list's badges do. */}
              <PopBadge show={below > 0} value={below} quiet className="absolute! -end-1 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-(--badge) px-1.5 text-[11px] font-bold text-(--badge-text) tabular-nums ring-2 ring-background">
                {format.number(below)}
              </PopBadge>
            </motion.button>
          )}
        </AnimatePresence>

        {search !== null && !picked && (
          <div ref={dockRef} data-dock className="pointer-events-none absolute inset-x-0 bottom-0 z-30">
            <SearchFoot query={search} count={found} at={matchNow} onStep={stepMatch} listing={listing} onListing={looking ? listMatches : undefined} onDate={() => setDateOpen(true)} root={listRoot} />
          </div>
        )}
        <AnimatePresence initial={false}>
          {picked && !safety && (
            <SelectFoot
              key="select-foot"
              label={t("chats.select.bar")}
              keys={[
                { key: "reply", label: t("thread.msg.reply"), icon: Reply, disabled: !(pickedMsgs.length === 1 && canReply && pickedMsgs[0].ticks !== "sending"), run: () => { const m = pickedMsgs[0]; endPick(); if (m) replyWith(m); } },
                { key: "forward", label: t("thread.msg.forward"), icon: Forward, disabled: !(!chat.advancedPrivacy && pickedMsgs.length > 0 && pickedMsgs.every(forwardable)), run: () => setForwardMsgs(pickedMsgs) },
                { key: "copy", label: t("common.copy"), icon: Copy, disabled: !pickedMsgs.some((m) => m.kind === "text"), run: copyPicked },
                { key: "star", label: allPickedStarred ? t("thread.msg.unstar") : t("thread.msg.star"), icon: allPickedStarred ? StarOff : Star, disabled: !pickedMsgs.some((m) => !m.meta.viewOnce), run: starPicked },
                {
                  key: "delete",
                  label: t("common.delete"),
                  icon: Trash2,
                  danger: true,
                  disabled: !pickedMsgs.length,
                  run: () => {
                    const at = now ?? nowAtMount;
                    setDeleting({ messages: pickedMsgs, everyone: pickedMsgs.length > 0 && pickedMsgs.every((m) => everyoneOk(m, at)), fromPick: true });
                  },
                },
              ]}
            />
          )}
        </AnimatePresence>
        {/* The composer floats over the foot of the chat, above everything in it, with its menus. A group's voice chat
            docks on top of it (voice-chat.tsx), even where the person can't write. */}
        {search === null && ((!blocked && canPost && !adminsOnly) || voiceLive) && (
          <div ref={dockRef} data-dock inert={!!picked || undefined} className={cn("pointer-events-none absolute inset-x-0 bottom-0 z-30 transition-[opacity,translate] duration-200 ease-out", picked && "translate-y-7 opacity-0")}>
            <AnimatePresence initial={false}>
              {voiceLive && <VoiceChatDock key="voice-chat" chat={chat} />}
              {request && <RequestPanel key="request" chat={chat} actions={requestActions} />}
              {held !== null && partner && !request && <KeyHoldPanel key="key-hold" chat={chat} partner={partner.id} name={partner.name.split(" ")[0]} onCheck={() => setCryptoOpen(true)} />}
            </AnimatePresence>
            {!blocked && canPost && !adminsOnly && <Composer key={chat.id} darkGlass={glassTone.foot} chat={chat} replyTo={replyTo} replyPart={replyPart && replyPart.id === replyTo?.id ? replyPart.part : undefined} onCancelReply={() => replyWith(null)} editing={editing} onCancelEdit={() => setEditing(null)} />}
          </div>
        )}
        </>
        )}
      </div>

      {safety ? null : blocked ? (
        <div className="glass-strong flex items-center justify-between gap-3 border-x-0! border-b-0! px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+14px)] md:pb-5">
          <p className="text-[14px] text-muted-foreground">{t("thread.youBlocked", { name: partner?.name ?? "" })}</p>
          <Button size="sm" variant="metal" onClick={() => act({ type: "block", userId: partner!.id, value: false })}>{t("thread.unblock")}</Button>
        </div>
      ) : !canPost ? (
        <div className="glass-strong border-x-0! border-b-0! px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+14px)] text-center text-[13.5px] text-muted-foreground md:pb-5">
          <Megaphone size={15} className="me-1.5 -mt-0.5 inline" /> {t("thread.adminsOnlyChannel")}
        </div>
      ) : adminsOnly ? (
        <div role="status" className="glass-strong border-x-0! border-b-0! px-5 pt-3.5 pb-[calc(env(safe-area-inset-bottom)+15px)] text-center text-[13.5px] text-balance text-muted-foreground md:pb-5">
          <ShieldCheck size={15} className="me-1.5 inline-block align-[-3px]" aria-hidden />
          {t("thread.adminsOnlySend")}
        </div>
      ) : null}

      <FocusLayer
        focus={focus}
        desktop={pc}
        onClose={() => setFocus(null)}
        // The pick shows on the row for a beat, then the row and the lifted message go back, as a tapback does on an iPhone.
        onReact={(emoji) => {
          if (!focus) return;
          react(focus.message.id, emoji);
          setTimeout(() => setFocus((f) => (f?.message.id === focus.message.id ? null : f)), 160);
        }}
        onMore={() => {
          if (!focus) return;
          setMoreFor(focus.message.id);
          setFocus(null);
        }}
        canReact={!chat.exited && !(focus && outbox[focus.message.id])}
        items={focus ? messageItems(focus) : []}
      />
      <ActionMenu
        open={!!pickMenu}
        onClose={() => setPickMenu(null)}
        anchor={pickMenu}
        items={
          pickMenu && picked
            ? [
                ...(pickable.some((id) => !picked.includes(id)) ? [{ key: "all", label: t("settings.manage.selectAll"), icon: ListChecks, onSelect: () => setPick({ chatId, ids: pickable }) }] : []),
                ...(picked.length ? [{ key: "none", label: t("settings.manage.selectNone"), icon: X, onSelect: () => setPick({ chatId, ids: [] }) }] : []),
                ...(pickMenu.message ? messageItems({ ...pickMenu, message: pickMenu.message, showMenu: true, bubble: null, rect: null })
                .flatMap((i) => i.children ?? [i])
                .filter((i) => !["reply", "forward", "copy", "star", "select", "delete"].includes(i.key))
                .map((i, n) => ({ ...i, divider: n === 0, onSelect: () => (endPick(), i.onSelect()) })) : []),
              ]
            : []
        }
      />
      <ActionMenu open={!!headerMenu} onClose={() => setHeaderMenu(null)} items={headerItems} anchor={headerMenu} />
      {groupCallExtras.sheets}
      <ForwardMessagesSheet
        open={!!forwardMsgs}
        onClose={() => setForwardMsgs(null)}
        messages={forwardMsgs ?? []}
        except={[chat.id]}
        onSend={(targets) => {
          // View once messages and live locations stay where they were sent, and so does a message this device
          // couldn't open or one still on its way out (there is nothing here to send on).
          const all = forwardMsgs ?? [];
          const list = all.filter((m) => forwardable(m) && !outbox[m.id]);
          for (const target of targets) for (const m of list) send(target, forwardInput(m));
          endPick();
          setForwardMsgs(null);
          if (list.length < all.length) toast(list.length ? t("thread.forward.partial", { count: list.length }) : t("thread.forward.none"));
          else if (targets.length > 1) toast(t("thread.forward.doneChats", { count: targets.length }));
          else toast(t("thread.forward.done", { count: list.length }));
        }}
      />
      <ConfirmSheet state={searching ? { title: t("thread.searchWeb.title"), body: t("thread.searchWeb.body"), label: t("thread.searchWeb.go"), run: () => window.open(webSearchUrl(searching), "_blank", "noopener,noreferrer") } : null} onClose={() => setSearching(null)} />
      {/* Asked once for this chat, when this device can't translate a message and Parley's server could. */}
      <MessageInfoSheet
        message={infoMsg}
        state={state}
        chat={chat}
        onClose={() => setInfoMsg(null)}
        scope={{ shape: bubbleShape(bubbleChoice), style: bubbleChoice === AUTO_BUBBLE ? bubbleAccentStyle(wall) : bubbleColourStyle(bubbleChoice) }}
      />
      <RemindMessageSheet
        message={reminding}
        suggested={saidAt}
        onEvent={
          saidAt && reminding && chat && (chat.kind === "group" || (chat.kind === "direct" && chat.memberIds.some((id) => id !== state.me.id)))
            ? () => {
                const at = saidAt;
                const title = reminding.body.replace(/\s+/g, " ").trim().slice(0, 80);
                window.setTimeout(() => window.dispatchEvent(new CustomEvent(EVENT_DRAFT, { detail: { chatId: chat.id, title, at } })), 260);
              }
            : null
        }
        onClose={() => {
          setReminding(null);
          setSaidAt(null);
        }}
      />
      <MoneySheet
        chip={paying?.chip ?? null}
        who={paying?.message.senderId ?? ""}
        name={paying ? (state.users[paying.message.senderId]?.name ?? "") : ""}
        onClose={() => setPaying(null)}
      />
      <DateJumpSheet
        open={dateOpen}
        onClose={() => setDateOpen(false)}
        messages={messages}
        onPick={(id) => {
          setDateOpen(false);
          jumpAfterSearch(id);
        }}
      />
      <ReactionsSheet message={reactionsOf ? (messages.find((m) => m.id === reactionsOf) ?? null) : null} state={state} onRemove={(m, emoji) => react(m.id, emoji)} onClose={() => setReactionsOf(null)} />
      <Sheet
        open={!!moreFor}
        onClose={() => {
          setMoreFor(null);
        }}
        title={t("thread.react.more")}
      >
        <div className="px-3 pt-1 pb-5">
          <EmojiPanel
            onPick={(emoji) => {
              if (moreFor) react(moreFor, emoji);
              setMoreFor(null);
            }}
          />
        </div>
      </Sheet>
      <DeleteSheet open={!!deleting} count={deleting?.messages.length ?? 0} canEveryone={!!deleting?.everyone && !selfChat} onClose={() => {
          setDeleting(null);
        }}
        onDelete={deleteNow}
      />
      <PinSheet
        open={!!pinning}
        full={pinnedList.length >= MAX_PINS}
        onClose={() => {
          setPinning(null);
        }}
        onPin={(span: PinFor) => {
          if (pinning) sendPin(pinning.id, true, span);
          setPinning(null);
        }}
      />
      <PinsSheet
        open={pinsOpen}
        pins={pinnedList}
        state={state}
        canUnpin={!chat.exited}
        onClose={() => setPinsOpen(false)}
        onJump={(id) => jump(id)}
        onUnpin={(id) => sendPin(id, false)}
        onReorder={(ids) => act({ type: "chat", chatId: chat.id, patch: { pinOrder: ids } })}
      />
      <LiveNowSheet open={liveOpen} onClose={() => setLiveOpen(false)} chatId={chat.id} />
      <WallpaperSheet open={wallOpen} onClose={() => setWallOpen(false)} chat={chat} />
      <AnimatePresence>{boardOpen && <BoardOverlay key="board" chat={chat} onClose={() => setBoardOpen(false)} />}</AnimatePresence>
      {chat.kind === "direct" && partner && !selfChat && (
        <SafetyNumberSheet open={cryptoOpen} onClose={() => setCryptoOpen(false)} name={partner.name.split(" ")[0]} userIds={[state.me.id, partner.id]} />
      )}
      {selfChat && (
        <SavedFilesSheet open={filesOpen} onClose={() => setFilesOpen(false)} chatId={chat.id} onDelete={(m) => setDeleting({ messages: [m], everyone: false, fromPick: false })} />
      )}
      <DisappearingSheet open={disOpen} onClose={() => setDisOpen(false)} chat={chat} />
      <AnimatePresence>
        {viewer && <PhotoViewer key={viewer.items[viewer.start]?.key} items={viewer.items} start={viewer.start} onClose={() => setViewer(null)} canSave={!chat.advancedPrivacy} onReply={canReply ? (messageId, part) => {
          const m = (state.messages[chatId] ?? []).find((x) => x.id === messageId);
          if (!m) return;
          setViewer(null);
          replyWith(m, part);
        } : undefined} starred={(messageId) => !!(state.messages[chatId] ?? []).find((x) => x.id === messageId)?.starred} onStar={(messageId) => {
          const m = (state.messages[chatId] ?? []).find((x) => x.id === messageId);
          if (m) act({ type: "star", messageId, value: !m.starred });
        }} onForward={chat.advancedPrivacy ? undefined : (messageId) => {
          const m = (state.messages[chatId] ?? []).find((x) => x.id === messageId);
          if (!m || !forwardable(m)) return;
          setViewer(null);
          setForwardMsgs([m]);
        }} onShowInChat={(messageId, index) => {
          setReturnTo({ chatId, items: viewer?.items ?? [], start: index, scrollTop: scrollRef.current?.scrollTop ?? 0 });
          setViewer(null);
          requestAnimationFrame(() => requestAnimationFrame(() => jumpTo(messageId)));
        }} />}
        {returnTo && !viewer && returnTo.chatId === chatId && (
          <button
            type="button"
            onClick={backToMedia}
            className="glass fixed bottom-[calc(env(safe-area-inset-bottom)+112px)] start-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-[14px] font-medium focus-light rtl:translate-x-1/2"
          >
            <ArrowLeft size={16} strokeWidth={2} className="rtl:-scale-x-100" aria-hidden />
            {t("media.viewer.backToMedia")}
          </button>
        )}
      </AnimatePresence>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      {summaryAsked && <SummarySheet open={summaryOpen} onClose={() => setSummaryOpen(false)} count={unreadAtOpen} messages={messages} unreadFrom={unreadAnchor} group={isGroup} onJump={(id) => jump(id)} />}
      {decisions.sheets}
      {requestActions.sheets}
      {mute.sheet}
    </section>
  );
}

// A message that can be sent on: not view once, not a live location, not a status mention note, readable on this device, and not deleted. A card from before payments were removed is never passed on.
// The chat's picture, drawn behind the messages. A new picture fades in over the old one, which fades out underneath, so
// a change is a soft blend rather than a jump.
// A picture picked for the first time is drawn from its small copy until the full one is ready, which then fades in over it
// (wallpaper-ready.ts), so the change shows at once rather than after the download.
// On a phone the picture is laid out as tall as the whole screen, whatever the keyboard leaves of the chat, and cut to the
// chat: sized to the chat itself, it was scaled to the smaller box each time the keyboard came up and back as it went, so
// the picture seemed to zoom.
// Someone's profile, from their picture beside their messages in a group.
const SearchFoot = lazyPart(() => import("./search-foot").then((m) => m.SearchFoot));
const PersonSheet = lazyPart(() => import("./person-sheet").then((m) => m.PersonSheet));
const StartHere = lazyPart(() => import("./start-here").then((m) => m.StartHere));
const BoardOverlay = lazyPart(() => import("./board-view").then((m) => m.BoardOverlay));
// A group with a board: an encrypted group (the board's key is kept under the group's) that this person is still in.
const hasBoard = (chat: Chat) => chat.kind === "group" && chat.nameCipher !== undefined && !chat.exited;

// A Plus scene's moving picture, loaded only for a chat that has one.
const LivingWallpaper = lazyPart(() => import("./living-wallpaper").then((m) => m.LivingWallpaper));

function StageWallpaper({ id, css, reduce }: { id: string; css: string; reduce: boolean }) {
  const shown = useReadyWallpaper(css);
  const scene = livingSceneOf(id);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div
          key={shown.full ? id : `${id}:small`}
          className="absolute inset-x-0 top-0 h-[max(100%,100lvh)] md:h-full"
          style={{ background: shown.css }}
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.36, ease: [0.22, 0.7, 0.2, 1] }}
        >
          {/* A Plus wallpaper moves: its scene drawn live over its still picture (living-wallpaper.tsx). */}
          {scene && <LivingWallpaper scene={scene} still={reduce} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function forwardable(m: Message): boolean {
  return !m.deleted && !m.meta.viewOnce && !m.meta.live && !m.meta.undecryptable && !m.meta.statusMention && m.kind !== "system" && (m.kind as string) !== "payment";
}

// A forwarded message is a new message made of the original's content only, sealed for the new chat like anything
// typed there (lib/e2e/flow.ts). Nothing that belonged to the original copy goes with it: who opened it, the status it
// replied to, a broadcast's copies, a link card, mentions, a poll's votes or an event's answers, and this device's own
// marks such as "couldn't be opened". The server builds the card and checks the files again for the new chat. The copy
// carries one more forward than the message it came from (lib/forwarding.ts), sealed with it; a kind the server reads in
// the clear (an event) carries no count, so the server never has one.
function forwardInput(m: Message): SendInput & { forwarded: true } {
  const meta: Meta = { ...m.meta };
  for (const key of ["preview", "mentions", "mentionAll", "status", "statusMention", "openedBy", "askedBy", "resent", "copies", "notice", "rsvps", "votes", "live", "undecryptable", "viewOnce", "forwards", "dest", "arrived", "locAsk", "bill", "billPaid", "paid", "moneyOff", "keep"] as const) {
    delete meta[key];
  }
  if (meta.options) meta.options = meta.options.map((o) => ({ text: o.text, votes: [] }));
  // The item a customer asked about belongs to their chat with the business; the words go on without it. A catalogue card
  // (a "product" message) is the item itself, and goes on whole.
  if (m.kind === "text") delete meta.product;
  if (encryptsKind(m.kind, meta)) meta.forwards = nextForwards(m);
  // An edited caption is the message's body; it goes on as the caption.
  const caption = captionOf(m);
  if (m.kind === "image" || m.kind === "album" || m.kind === "video") {
    if (caption) meta.caption = caption;
    else delete meta.caption;
    return { kind: m.kind, body: "", meta, forwarded: true };
  }
  return { kind: m.kind, body: m.body, meta, forwarded: true };
}

// Who is in a group, as its header lists them: everyone else by first name, then "You".
function groupSubtitle(chat: Chat, state: State, t: Translate, locale: string): string {
  const names = groupNames(chat, state, t);
  if (!names) return chat.exited ? t("thread.noLongerIn") : t("thread.justYou");
  return nameList(names, locale);
}
function groupNames(chat: Chat, state: State, t: Translate): string[] | null {
  if (chat.kind !== "group") return null;
  const others = chat.memberIds.filter((id) => id !== state.me.id).map((id) => state.users[id]?.name.split(" ")[0]).filter((n): n is string => !!n);
  return others.length === 0 ? null : chat.exited ? others : [...others, t("common.you")];
}

// As many of a group's people as fit, each name whole, and how many more there are ("Marcus, Jack +3"); never a name cut short.
function NamesLine({ names }: { names: string[] }) {
  const { locale, format } = useI18n();
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(names.length);
  const key = names.join("\n");
  useLayoutEffect(() => {
    const el = ref.current;
    const pen = document.createElement("canvas").getContext("2d");
    if (!el || !pen) return;
    const all = key.split("\n");
    const fit = () => {
      const css = getComputedStyle(el);
      pen.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      const wide = (k: number) => pen.measureText(nameList(all.slice(0, k), locale) + (k < all.length ? ` +${format.number(all.length - k)}` : "")).width;
      let k = all.length;
      while (k > 1 && wide(k) > el.clientWidth - 1) k -= 1;
      setN(k);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [key, locale, format]);
  const shown = Math.min(n, names.length);
  return (
    <span ref={ref} title={nameList(names, locale)} data-names className="block w-full truncate">
      {nameList(names.slice(0, shown), locale)}
      {shown < names.length && ` +${format.number(names.length - shown)}`}
    </span>
  );
}

// "Call today at 3:00 pm", "Call tomorrow at…", "Call on Thu 16 Oct at…", for the next scheduled call.
function scheduledLine(at: number, now: number, t: Translate, locale: string, clock: (ts: number) => string): string {
  const day = (ts: number) => {
    const d = new Date(ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  const days = Math.round((day(at) - day(now)) / 86_400_000);
  const time = clock(at);
  if (days === 0) return t("thread.scheduled.today", { time });
  if (days === 1) return t("thread.scheduled.tomorrow", { time });
  return t("thread.scheduled.on", { day: new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(at), time });
}

// Clearing a chat: the messages on screen break apart and fade, a few at a time, in about 0.6 s; then `done` runs and the
// chat is cleared. Only what is in view moves (a long chat's older messages are not drawn), and the motion is skipped under
// reduced motion. The animations are cancelled once `done` has run, so a row that stays (if the clear didn't go through)
// comes back.
function dissolveMessages(root: HTMLElement | null, done: () => void) {
  const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bubbles: HTMLElement[] = [];
  if (root && !reduce && typeof Element.prototype.animate === "function") {
    const box = root.getBoundingClientRect();
    for (const el of root.querySelectorAll<HTMLElement>("[data-bubble]")) {
      const r = el.getBoundingClientRect();
      if (r.bottom > box.top && r.top < box.bottom) bubbles.push(el);
    }
  }
  if (!bubbles.length) {
    done();
    return;
  }
  const anims: Animation[] = [];
  bubbles.forEach((el, i) => {
    // A fixed scatter per message (no randomness between two clears of the same screen): a sine hash of its place.
    const a = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
    const b = Math.abs(Math.sin((i + 1) * 78.233) * 24634.6345) % 1;
    const dx = (a - 0.5) * 44;
    const dy = -(6 + b * 16);
    const rot = (b - 0.5) * 18;
    anims.push(
      el.animate(
        [
          { opacity: 1, transform: "translate(0px, 0px) rotate(0deg) scale(1)", filter: "blur(0px)" },
          { opacity: 0, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(0.9)`, filter: "blur(3px)" },
        ],
        { duration: 380, delay: Math.round(a * 220), easing: "cubic-bezier(0.4, 0, 0.9, 0.6)", fill: "forwards" },
      ),
    );
  });
  window.setTimeout(() => {
    done();
    window.setTimeout(() => anims.forEach((x) => x.cancel()), 500);
  }, 620);
}

// The reaction row's size: six quick reactions and a "+" (40px each, 2px apart, 6px padding). Set in pixels, not rem,
// so the largest text size doesn't widen it past these numbers (and past a small phone's edge): its emoji don't grow with
// the text either.
const BAR_W = 7 * 40 + 6 * 2 + 12;
const BAR_H = 52;
// The menu card on a phone (ui.tsx, the "pull" card).
const CARD_W = 254;

// Where the reactions and the menu go for a message. On a phone a tap opens both at the message: the reactions, and the card
// hanging under them (over it when there is no room below). Nothing is lifted and nothing is blurred. On a computer
// the row sits above the bubble (below it when there's no room) and the menu opens where you clicked.
function focusLayout(focus: Focus, mine: boolean, rtl: boolean, desktop: boolean, menuH: number, bar: boolean) {
  const vw = window.innerWidth;
  // The part of the screen that shows: above a keyboard that is up, not the whole window behind it.
  // With the keys down, above the phone's own bar at the foot (its buttons or gesture line), which the page runs under: the
  // card's last row (Delete) sat under Android's buttons.
  const vv = window.visualViewport;
  const keys = !!vv && vv.height < window.innerHeight - 80;
  const vh = keys ? Math.min(window.innerHeight, vv.offsetTop + vv.height) : window.innerHeight - safeBottom();
  const atRight = mine !== rtl;
  if (!desktop) {
    const barH = bar ? BAR_H + 8 : 0;
    const all = barH + menuH;
    const top = 56;
    // Hanging from the message itself, at its own side: under it, over it when there is no room below, and where the finger is on
    // one too tall for either.
    const r = focus.rect ?? new DOMRect(focus.x - 24, focus.y, 48, 0);
    let y = r.bottom + 6;
    if (y + all > vh - 12) y = r.top - 6 - all;
    if (y < top) y = Math.max(top, Math.min(focus.y + 10, vh - 12 - all));
    const from = atRight ? r.right : r.left;
    const cardLeft = Math.max(12, Math.min(atRight ? from - CARD_W : from, vw - CARD_W - 12));
    const left = Math.max(12, Math.min(atRight ? cardLeft + CARD_W - BAR_W : cardLeft, vw - BAR_W - 12));
    return { left, barTop: y, card: { x: cardLeft + CARD_W - 264, y: y + barH } };
  }
  // The row lines up with the bubble's outer edge: the right for your messages in English, the left in Arabic.
  const r = focus.rect ?? new DOMRect(focus.x, focus.y, 0, 0);
  const left = Math.max(12, Math.min(atRight ? r.right - BAR_W : r.left, vw - BAR_W - 12));
  let barTop = r.top - BAR_H - 8;
  if (barTop < 60) barTop = Math.min(r.bottom + 8, vh - BAR_H - 12);
  return { left, barTop, card: { x: focus.x, y: focus.y } };
}

function FocusLayer({
  focus,
  desktop,
  onClose,
  onReact,
  onMore,
  canReact,
  items,
}: {
  focus: Focus | null;
  desktop: boolean;
  onClose: () => void;
  onReact: (emoji: string) => void;
  onMore: () => void;
  canReact: boolean;
  items: MenuItem[];
}) {
  const { state } = useApp();
  const { t, dir } = useI18n();
  const mine = focus?.message.senderId === state.me.id;
  // The message as it is now: a reaction changes it while the row stays open, so the highlight follows it.
  const live = focus ? ((state.messages[focus.message.chatId] ?? []).find((m) => m.id === focus.message.id) ?? focus.message) : null;
  const mineReaction = live ? Object.entries(live.reactions).find(([, users]) => users.includes(state.me.id))?.[0] : undefined;
  // A finger sliding along the reactions: the one under it grows and ticks as the finger reaches it, and lifting there picks
  // it (lib/haptics.ts). `scrub.moved` stops the tap that ends a slide from also picking the one it started on.
  const [hovered, setHovered] = useState<string | null>(null);
  const scrub = useRef<{ id: number; start: string | null; over: string | null; moved: boolean } | null>(null);
  const reactionAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-react]")?.dataset.react ?? null;
  const scrubHandlers = {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.pointerType === "mouse") return;
      const at = reactionAt(e.clientX, e.clientY);
      scrub.current = { id: e.pointerId, start: at, over: at, moved: false };
      setHovered(at);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
      const g = scrub.current;
      if (!g || g.id !== e.pointerId) return;
      const at = reactionAt(e.clientX, e.clientY);
      if (at === g.over) return;
      g.over = at;
      g.moved = true;
      setHovered(at);
      if (at) haptic("selection");
    },
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => {
      const g = scrub.current;
      if (!g || g.id !== e.pointerId) return;
      setHovered(null);
      if (!g.moved) {
        scrub.current = null;
        return;
      }
      // Kept until the click that follows has been let past.
      window.setTimeout(() => {
        if (scrub.current === g) scrub.current = null;
      }, 0);
      if (g.over) onReact(g.over);
    },
    onPointerCancel: () => {
      scrub.current = null;
      setHovered(null);
    },
  };
  // The card's height, for whether it goes under the finger or over it: worked out, then read as it opens, before it is painted.
  const strip = items.filter((i) => i.strip);
  const rows = items.filter((i) => !i.strip);
  const guessH = (strip.length ? 70 : 0) + rows.length * 44 + rows.filter((i) => i.divider).length;
  const cardKey = focus && !desktop && focus.showMenu ? `${focus.message.id}|${items.map((i) => i.key).join(",")}` : "";
  const [cardH, setCardH] = useState<{ key: string; h: number } | null>(null);
  useLayoutEffect(() => {
    if (!cardKey) return;
    const read = () => {
      const menus = document.querySelectorAll<HTMLElement>("[role=menu]");
      const box = menus[menus.length - 1];
      if (!box) return false;
      // Once for each menu: More opening inside it grows it where it stands.
      setCardH((c) => (c?.key === cardKey ? c : { key: cardKey, h: box.offsetHeight }));
      return true;
    };
    if (read()) return;
    const id = requestAnimationFrame(() => void read());
    return () => cancelAnimationFrame(id);
  }, [cardKey]);
  const place = focus ? focusLayout(focus, !!mine, dir === "rtl", desktop, cardH?.key === cardKey ? cardH.h : guessH, canReact) : null;

  // More opening in the card can send the card up, for room: the reactions over it go up with it, never left lying on its top row.
  const [cardTop, setCardTop] = useState<{ key: string; y: number } | null>(null);
  const onTop = useCallback((y: number) => setCardTop({ key: cardKey, y }), [cardKey]);

  // Escape closes the reaction row on its own too (the menu handles its own).
  useEffect(() => {
    if (!focus || focus.showMenu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, onClose]);

  return (
    <>
      <AnimatePresence>
        {focus && place && (
          <>
            {!focus.showMenu && (
              <motion.div key="catch" className="fixed inset-0 z-[57]" onClick={onClose} onContextMenu={(e) => { e.preventDefault(); onClose(); }} />
            )}
            {canReact && !(desktop && focus.showMenu) && (
              <motion.div
                key="bar"
                role="toolbar"
                aria-label={t("thread.react.bar")}
                initial={{ opacity: 0, scale: 0.7, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: !desktop && place.card.y > place.barTop && cardTop?.key === cardKey ? Math.min(0, cardTop.y - BAR_H - 8 - place.barTop) : 0 }}
                exit={{ opacity: 0, scale: 0.82, transition: { opacity: { duration: 0.14, ease: [0, 0, 0.2, 1] }, scale: { duration: 0.2, ease: [0.4, 0, 0.2, 1] } } }}
                transition={spring}
                className="menu-glass fixed z-[58] flex touch-none items-center gap-[2px] rounded-full p-[6px]"
                style={{ left: place.left, top: place.barTop, transformOrigin: mine !== (dir === "rtl") ? "90% 100%" : "10% 100%" }}
                {...scrubHandlers}
              >
                {(state.plus?.plus && state.settings.reactionPicks?.length === 6 ? state.settings.reactionPicks : EMOJI_QUICK).map((e, i) => (
                  <motion.button
                    key={e}
                    type="button"
                    initial={{ opacity: 0, transform: "translateY(8px) scale(0.6)" }}
                    animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
                    transition={{ ...spring, delay: 0.02 + i * 0.025 }}
                    // A tap picks (or takes back) the reaction; the row closes a beat later, once the highlight has moved to it.
                    // The tap that ends a slide along the row has picked already.
                    // Its tick comes with every pressed-or-not button's (lib/haptics.ts).
                    onClick={() => {
                      if (scrub.current?.moved) return;
                      onReact(e);
                    }}
                    data-react={e}
                    className={cn(
                      "grid size-[40px] place-items-center rounded-full text-[24px] transition-[transform,background-color] duration-150 hover:scale-115 hover:bg-foreground/[0.065] active:scale-[0.92]",
                      mineReaction === e && "bg-foreground/10 hover:bg-foreground/15",
                      hovered === e && "-translate-y-1.5 scale-125 bg-foreground/[0.06]",
                    )}
                    aria-label={t("thread.react.with", { emoji: e })}
                    aria-pressed={mineReaction === e}
                  >
                    {e}
                  </motion.button>
                ))}
                <motion.button
                  type="button"
                  initial={{ opacity: 0, transform: "scale(0.6)" }}
                  animate={{ opacity: 1, transform: "scale(1)" }}
                  transition={{ ...spring, delay: 0.17 }}
                  onClick={onMore}
                  aria-label={t("thread.react.more")}
                  className="hit-area relative grid size-[40px] place-items-center rounded-full glass-tile text-muted-foreground transition-[transform,background-color] duration-150 hover:bg-foreground/10 hover:text-foreground active:scale-[0.92]"
                >
                  <Plus size={20} strokeWidth={1.9} />
                </motion.button>
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>
      <ActionMenu open={!!focus && focus.showMenu} onClose={onClose} items={items} anchor={place ? place.card : null} roof={!desktop && canReact ? 12 + BAR_H + 8 : 12} onTop={onTop} />
    </>
  );
}

// Who reacted to a message: everyone, or one emoji at a time. Your own reaction can be taken back from here.
function ReactionsSheet({ message, state, onRemove, onClose }: { message: Message | null; state: State; onRemove: (m: Message, emoji: string) => void; onClose: () => void }) {
  const { t, format } = useI18n();
  const [tab, setTab] = useState<{ id: Id | null; emoji: string }>({ id: null, emoji: "all" });
  const entries = message ? Object.entries(message.reactions).filter(([, users]) => users.length) : [];
  const total = entries.reduce((n, [, users]) => n + users.length, 0);
  // A new message, or the emoji shown has gone: back to All.
  const current = tab.id === message?.id && (tab.emoji === "all" || entries.some(([e]) => e === tab.emoji)) ? tab.emoji : "all";
  const people = entries
    .flatMap(([emoji, users]) => users.map((id) => ({ id, emoji })))
    .filter((p) => current === "all" || p.emoji === current)
    .sort((a, b) => (a.id === state.me.id ? -1 : b.id === state.me.id ? 1 : 0));
  const open = !!message && total > 0;
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.react.title")}>
      {/* One tab per emoji, and All in front of them once there are two kinds or more (with one kind, All would only repeat
          it). The chosen tab's dark face slides from tab to tab. The row has room under it for that face's shadow, so the
          shadow isn't cut off in a straight line at the row's edge. */}
      <div role="tablist" aria-label={t("thread.react.title")} className="no-scrollbar -mb-1 flex gap-1.5 overflow-x-auto px-5 pt-0.5 pb-4">
        {[...(entries.length > 1 ? [["all", total] as const] : []), ...entries.map(([e, users]) => [e, users.length] as const)].map(([key, n]) => {
          const on = current === key || (entries.length === 1 && key === entries[0][0]);
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setTab({ id: message?.id ?? null, emoji: key })}
              className={cn(
                "relative flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium transition-colors duration-base",
                on ? "text-(--metal-text)" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {/* Each tab keeps its glass under it; the dark face glides over them, so nothing under it comes or goes as it passes. */}
              <span aria-hidden className="glass absolute inset-0 rounded-full" />
              {on && <motion.span layoutId={`react-tab-${message?.id ?? ""}`} className="metal absolute inset-0 rounded-full shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_12px_-8px_rgb(0_0_0/0.55)]!" transition={spring} />}
              <span className="relative flex items-center gap-1.5">
                {key === "all" ? t("thread.react.all", { count: n }) : (
                  <>
                    <span className="text-[17px] leading-none">{key}</span>
                    <span className="tabular-nums">{format.number(n)}</span>
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <ul role="list" className="flex flex-col px-3 pb-5">
        {people.map((p) => {
          const you = p.id === state.me.id;
          const u = state.users[p.id];
          return (
            <li key={`${p.id}-${p.emoji}`}>
              <button
                type="button"
                disabled={!you}
                onClick={() => {
                  if (!message) return;
                  onRemove(message, p.emoji);
                  if (total <= 1) onClose();
                }}
                className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-start transition-colors enabled:hover:bg-foreground/[0.065] enabled:active:bg-foreground/[0.1] disabled:cursor-default"
              >
                <Avatar name={(you ? state.me.name : u?.name) ?? "?"} hue={(you ? state.me.hue : u?.hue) ?? 0} photo={you ? state.me.photo : u?.photo} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{you ? t("common.you") : (u?.name ?? t("common.unknown"))}</span>
                  {you && <span className="block text-[12.5px] text-muted-foreground">{t("thread.react.tapToRemove")}</span>}
                </span>
                <span className="text-[24px] leading-none">{p.emoji}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}

// Deleting asks first. Delete for everyone is offered when every message is yours and recent enough; Delete for
// me always.
function DeleteSheet({
  open,
  count,
  canEveryone,
  onClose,
  onDelete,
}: {
  open: boolean;
  count: number;
  canEveryone: boolean;
  onClose: () => void;
  onDelete: (forEveryone: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={count === 1 ? t("thread.deleteOne") : t("thread.deleteMany", { count })}>
      <div className="flex gap-2.5 px-5 pt-1 pb-6">
        {canEveryone && (
          <Button variant="destructive" className="h-[52px] min-w-0 flex-1 px-3" onClick={() => onDelete(true)}>
            {t("thread.msg.deleteForEveryone")}
          </Button>
        )}
        <Button variant="destructive" className="h-[52px] min-w-0 flex-1 px-3" onClick={() => onDelete(false)}>
          {t("thread.msg.deleteForMe")}
        </Button>
      </div>
    </Sheet>
  );
}

// How long a pinned message stays at the top of its chat: 24 hours, 7 days or 30 days, as a list to choose from, then
// Pin. Full means the chat already has its pins.
const PIN_CHOICES = ["day", "week", "month", "always"] as const satisfies readonly PinFor[];
function PinSheet({ open, full, onClose, onPin }: { open: boolean; full: boolean; onClose: () => void; onPin: (span: PinFor) => void }) {
  const { t } = useI18n();
  const [span, setSpan] = useState<PinFor>("week");
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.pinSheet.title")}>
      <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
        <p className="text-[14px] leading-relaxed text-muted-foreground">{full ? t("thread.pinSheet.full", { count: MAX_PINS }) : undefined}</p>
        <div role="radiogroup" aria-label={t("thread.pinSheet.title")} className="glass flex flex-col overflow-hidden rounded-[20px]">
          {PIN_CHOICES.map((choice) => {
            const on = choice === span;
            return (
              <button
                key={choice}
                type="button"
                role="radio"
                aria-checked={on}
                disabled={full}
                onClick={() => setSpan(choice)}
                className="focus-inset flex h-[52px] items-center gap-3 border-b border-foreground/[0.07] px-4 text-start text-[15px] transition-colors last:border-b-0 hover:bg-foreground/[0.065] disabled:opacity-45"
              >
                <span className="min-w-0 flex-1">{t(`thread.pinSheet.${choice}`)}</span>
                <PickMark on={on} />
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="glass" onClick={onClose}>{t("common.cancel")}</Button>
          <Button disabled={full} onClick={() => onPin(span)}>
            <Pin size={16} strokeWidth={1.9} className="rotate-45" /> {t("thread.msg.pin")}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

// The pinned messages at the top of the chat, the newest pin first: one slim card floating under the header, as WhatsApp's
// pinned bar stands there, solid and crisp on the wallpaper. A tap on it goes to the pin it shows and moves on to the next;
// with more than one, a segment for each down its side marks which, and the list of them all opens from the key at its end.
// It comes in by opening room for itself under the header and goes the same way.
const PIN_IN = { type: "spring", visualDuration: 0.38, bounce: 0.1 } as const;
// `compact`: under the portrait header (Plus), already tall, it is a narrower, lower card with one line less of room.
function PinnedBar({ pins, state, compact = false, onJump, onList }: { pins: Message[]; state: State; compact?: boolean; onJump: (id: Id) => void; onList: () => void }) {
  const { t } = useI18n();
  const reduce = usePrefersReducedMotion();
  const [shownId, setShownId] = useState<Id | null>(null);
  const index = Math.max(0, pins.findIndex((p) => p.id === shownId));
  const current = pins[index];
  const many = pins.length > 1;
  const thumb = quoteThumb(current);
  const own = current.senderId === state.me.id;
  const line = current.kind === "text" ? previewBody(current, t) : captionOf(current) || previewBody(current, t);
  const label = many ? t("thread.pinned.of", { index: index + 1, total: pins.length }) : t("thread.pinned.one");
  const who = own ? t("common.you") : (state.users[current.senderId]?.name.split(" ")[0] ?? "");
  return (
    <motion.div
      data-pinned-bar
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0 }}
      transition={reduce ? { duration: 0 } : PIN_IN}
      // Room inside for the card's shadow, so the height it opens with never cuts it.
      className={cn("pointer-events-none w-full overflow-hidden px-3 md:px-[6%]", compact ? "pt-1 pb-1.5" : "pt-2 pb-2")}
    >
      <div data-pinned-card={compact ? "compact" : ""} className={cn("crisp-face pointer-events-auto mx-auto flex w-full items-center gap-0.5 ps-1 pe-1", compact ? "h-11 max-w-[400px] rounded-[15px]" : "h-[54px] max-w-[720px] rounded-[18px]")}>
        <button
          type="button"
          onClick={() => {
            onJump(current.id);
            if (many) setShownId(pins[(index + 1) % pins.length].id);
          }}
          aria-label={`${label}. ${t("thread.pinned.go")}`}
          className={cn("flex min-w-0 flex-1 items-center rounded-[12px] ps-2 pe-1.5 text-start transition-[background-color,scale] duration-150 hover:bg-foreground/[0.04] active:scale-[0.99] active:bg-foreground/[0.07]", compact ? "h-9 gap-2" : "h-[46px] gap-2.5")}
        >
          {many && (
            <span aria-hidden className={cn("flex w-[3px] shrink-0 flex-col gap-[3px]", compact ? "h-[26px]" : "h-[34px]")}>
              {pins.map((p, i) => (
                <span key={p.id} className={cn("min-h-0 flex-1 rounded-full transition-colors duration-200", i === index ? "bg-(--metal-mid)" : "bg-foreground/[0.14]")} />
              ))}
            </span>
          )}
          <span aria-hidden className={cn("metal grid shrink-0 place-items-center rounded-full", compact ? "size-6" : "size-[30px]")}>
            <Pin size={compact ? 12 : 14} strokeWidth={2.2} />
          </span>
          {/* Its own height from the words (any text size), so a "g" or a "y" is never cut off at the foot. */}
          <span className={cn("relative block min-w-0 flex-1 overflow-hidden py-px", compact ? "min-h-[30px]" : "min-h-[36px]")}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={current.id}
                initial={{ opacity: 0, transform: "translateY(14px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                exit={{ opacity: 0, transform: "translateY(-14px)" }}
                transition={spring}
                className="block"
              >
                <span className={cn("block truncate leading-[1.3] font-semibold text-(--metal-mid) dark:text-(--metal-top)", compact ? "text-[11px]" : "text-[12px]")}>
                  <span>{label}</span>
                  {who && <span className="font-medium text-muted-foreground"> · {who}</span>}
                </span>
                <span dir="auto" className={cn("block truncate pb-px text-start", compact ? "text-[13px] leading-[1.3]" : "text-[14.5px] leading-[1.4]")}>
                  {line}
                </span>
              </motion.span>
            </AnimatePresence>
          </span>
          {thumb && (
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={revealWhenLoaded} src={thumb} alt="" className={cn("shrink-0 object-cover", compact ? "size-7 rounded-[8px]" : "size-9 rounded-[10px]")} />
          )}
        </button>
        {many && <IconButton label={t("thread.pinned.all")} icon={List} tone="ghost" size="sm" className={cn("shrink-0 text-foreground/70", compact && "size-9")} onClick={onList} />}
      </div>
    </motion.div>
  );
}

// Every pinned message, newest pin first: who sent it, a line of it and how long it stays. A tap goes to it; Unpin
// takes it off the top.
function PinsSheet({ open, pins, state, canUnpin, onClose, onJump, onUnpin, onReorder }: { open: boolean; pins: Message[]; state: State; canUnpin: boolean; onClose: () => void; onJump: (id: Id) => void; onUnpin: (id: Id) => void; onReorder: (ids: Id[]) => void }) {
  const { t, format } = useI18n();
  // Dragged by the handle at the end of each row: the order is this person's own, kept with the chat.
  const [ids, setIds] = useState<Id[]>(() => pins.map((p) => p.id));
  const key = pins.map((p) => p.id).join(",");
  const [seenKey, setSeenKey] = useState(key);
  if (seenKey !== key) {
    setSeenKey(key);
    setIds(pins.map((p) => p.id));
  }
  const byId = new Map(pins.map((p) => [p.id, p]));
  const shown = ids.map((id) => byId.get(id)).filter((p): p is Message => !!p);
  return (
    <Sheet open={open && pins.length > 0} onClose={onClose} title={t("thread.pinned.all")}>
      <Reorder.Group as="ul" axis="y" values={ids} onReorder={setIds} role="list" className="flex flex-col px-3 pb-6">
        {shown.map((p) => {
          const own = p.senderId === state.me.id;
          const who = own ? state.me : state.users[p.senderId];
          const thumb = quoteThumb(p);
          return (
            <PinRow key={p.id} id={p.id} reorderable={pins.length > 1} onDrop={() => onReorder(ids)}>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onJump(p.id);
                }}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]"
              >
                <Avatar name={who?.name ?? "?"} hue={who?.hue ?? 0} photo={who?.photo} size={38} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold">{own ? t("common.you") : (who?.name ?? t("common.unknown"))}</span>
                  <span dir="auto" className="block truncate text-start text-[13.5px] text-muted-foreground">{p.kind === "text" ? previewBody(p, t) : captionOf(p) || previewBody(p, t)}</span>
                  <span suppressHydrationWarning className="block truncate text-[12px] text-muted-foreground/80">
                    {p.pinnedUntil !== undefined ? t("thread.pinned.until", { when: `${format.date(p.pinnedUntil)}, ${format.clock(p.pinnedUntil)}` }) : t("thread.pinned.noEnd")}
                  </span>
                </span>
                {thumb && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img ref={revealWhenLoaded} src={thumb} alt="" className="size-10 shrink-0 rounded-[10px] object-cover" />
                )}
              </button>
              {canUnpin && <IconButton label={t("thread.msg.unpin")} icon={PinOff} tone="ghost" size="sm" className="text-muted-foreground" onClick={() => onUnpin(p.id)} />}
            </PinRow>
          );
        })}
      </Reorder.Group>
    </Sheet>
  );
}

// One pinned message in the list, lifted and moved by its handle.
function PinRow({ id, reorderable, onDrop, children }: { id: Id; reorderable: boolean; onDrop: () => void; children: ReactNode }) {
  const { t } = useI18n();
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      whileDrag={{ scale: 1.03, boxShadow: "0 18px 36px -18px rgb(0 0 0 / 0.45)", zIndex: 2 }}
      className="relative flex items-center gap-1 rounded-2xl bg-(--sheet-bg,var(--background))"
      data-pin-row={id}
    >
      {children}
      {reorderable && (
        <span
          role="button"
          tabIndex={-1}
          aria-label={t("thread.pinned.reorder")}
          onPointerDown={(e) => controls.start(e)}
          className="grid size-9 shrink-0 cursor-grab touch-none place-items-center text-muted-foreground active:cursor-grabbing"
          data-pin-handle
        >
          <GripVertical size={18} strokeWidth={2} aria-hidden />
        </span>
      )}
    </Reorder.Item>
  );
}

// Search by date: a month calendar of the days this chat has messages on, from its first to today. Picking a day jumps to its
// first message. While older messages are still loading (lib/message-pages.ts), the calendar reaches as far back as they have.
function DateJumpSheet({ open, onClose, messages, onPick }: { open: boolean; onClose: () => void; messages: Message[]; onPick: (messageId: Id) => void }) {
  const { t } = useI18n();
  const shown = useMemo(() => messages.filter((m) => !m.meta.callLog && m.kind !== "system"), [messages]);
  const days = useMemo(() => {
    const out = new Map<number, Id>();
    for (const m of shown) {
      const d = new Date(m.createdAt);
      d.setHours(0, 0, 0, 0);
      if (!out.has(d.getTime())) out.set(d.getTime(), m.id);
    }
    return out;
  }, [shown]);
  const now = useNow(60_000);
  const first = shown[0]?.createdAt ?? 0;
  const last = shown.at(-1)?.createdAt ?? 0;
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.search.byDateTitle")}>
      <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
        {days.size === 0 ? (
          <p className="py-6 text-center text-[14px] text-muted-foreground">{t("thread.search.byDateEmpty")}</p>
        ) : (
          <>
            <div className="glass overflow-hidden rounded-[22px] pt-2" data-date-jump>
              <DayCalendar
                value={last}
                min={first}
                max={Math.max(now ?? 0, last)}
                allowed={(day) => days.has(day)}
                onPick={(day) => {
                  const id = days.get(day);
                  if (id) onPick(id);
                }}
              />
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}

// The first thing in a chat with someone new, made the way an iPhone's NameDrop brings a contact up: the person's card grows
// down from the top, soft at first and coming sharp as it reaches its size, and a rainbow lights round it as it lands (a fine
// line on its edge and a soft glow just outside), turning slowly, then fades once it is there. The card is their poster: their
// colour, their picture large, their name big over two lines, their username, and a white "Say hi" with four faces under it.
// Pressed, the hand waves, the line at the top says it went, and the card folds away as the hello lands in the chat.
const HELLO_FACES = ["😊", "🙌", "☕", "🎉"];
// The people whose card has already come in during this visit: coming back to the chat (from a call, another chat) finds the
// card standing there, rather than growing it all over again.
const helloSeen = new Set<Id>();
function FirstHello({ user, onSend }: { user: User; onSend: (body: string) => void }) {
  const { t } = useI18n();
  const [seen] = useState(() => helloSeen.has(user.id));
  useEffect(() => {
    helloSeen.add(user.id);
  }, [user.id]);
  const reduce = usePrefersReducedMotion();
  const first = user.name.split(" ")[0] || user.name;
  // The name over two lines, as a poster sets it: the first word, then the rest.
  const space = user.name.indexOf(" ");
  const lines = space > 0 ? [user.name.slice(0, space), user.name.slice(space + 1)] : [user.name];
  const [sent, setSent] = useState<string | null>(null);
  const say = (body: string) => {
    if (sent) return;
    setSent(body);
    // The wave and the "sent" line are seen before the card folds away for the message.
    window.setTimeout(() => onSend(body), reduce ? 0 : 420);
  };
  return (
    <motion.div
      data-first-hello
      // Going, it folds back up into the light it came from, and the first message rises into its place.
      exit={{ opacity: 0, height: 0, marginTop: 0, marginBottom: 0, transform: "scale(0.86)", filter: "blur(10px)", transition: { duration: 0.42, ease: [0.32, 0.72, 0, 1] } }}
      className={cn("hello-stage relative mx-auto my-6 w-full max-w-[330px] origin-top", reduce && "hello-still", seen && "hello-shown")}
    >
      <RainbowEdge kind="hello" />
      <div className="hello-card relative isolate overflow-hidden rounded-[34px] px-6 pt-5 pb-5 text-center text-white" style={{ background: posterTone(user.hue) }}>
        <p className="hello-in relative h-5 text-[13px] font-medium text-white/80" style={{ animationDelay: "380ms" }}>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={sent ? "sent" : "ask"} initial={{ opacity: 0, transform: "translateY(6px)" }} animate={{ opacity: 1, transform: "translateY(0px)" }} exit={{ opacity: 0, transform: "translateY(-6px)" }} transition={{ duration: 0.22, ease: "easeOut" }} className="inline-flex items-center gap-1.5">
              {sent ? (
                <>
                  <Check size={14} strokeWidth={2.6} aria-hidden />
                  {t("thread.info.sent")}
                </>
              ) : (
                t("meet.sayHi.title", { name: first })
              )}
            </motion.span>
          </AnimatePresence>
        </p>
        <div className="hello-in mx-auto mt-4 w-fit rounded-full shadow-[0_18px_40px_-16px_rgb(0_0_0/0.45)] ring-[5px] ring-white/35" style={{ animationDelay: "300ms" }}>
          <Avatar name={user.name} hue={user.hue} photo={user.photo} size={116} />
        </div>
        <p dir="auto" className="hello-in mt-4 text-[31px] leading-[1.05] font-extrabold tracking-[-0.025em] text-balance [text-shadow:0_1px_12px_rgb(0_0_0/0.12)]" style={{ animationDelay: "360ms" }}>
          {lines.map((line, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="block truncate">{line}</span>
            </Fragment>
          ))}
        </p>
        <p className="hello-in mt-2 text-[13.5px] font-medium text-white/80" style={{ animationDelay: "400ms" }}>
          <bdi dir="ltr">@{user.handle}</bdi>
        </p>
        <button
          type="button"
          onClick={() => say("👋")}
          style={{ animationDelay: "460ms" }}
          className="hello-in mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full metal-bright text-[15.5px] font-semibold transition-transform duration-150 active:scale-[0.97]"
        >
          <span aria-hidden className={cn("emoji-text inline-block text-[19px] leading-none", sent === "👋" && "hello-hand-wave")}>👋</span>
          {t("meet.card.sayHi")}
        </button>
        <div className="mt-3 flex justify-center gap-2.5">
          {HELLO_FACES.map((face, i) => (
            <button
              key={face}
              type="button"
              aria-label={face}
              onClick={() => say(face)}
              style={{ animationDelay: `${520 + i * 50}ms` }}
              className={cn("hello-in emoji-text grid size-11 place-items-center rounded-full bg-white/22 text-[21px] leading-none ring-1 ring-white/25 transition-[transform,background-color] duration-150 hover:bg-white/30 active:scale-[0.88]", sent === face && "hello-face-sent")}
            >
              {face}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

