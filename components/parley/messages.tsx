"use client";

import { isEffect } from "@/lib/effects";
import { findPlaces } from "@/lib/place-names";
import { IrisSweep } from "./iris";
import { AnimatePresence, useMotionValue, useTransform, type PanInfo, usePresence } from "motion/react";
import * as motion from "motion/react-m";
import { springTo } from "./motion-lazy";
import { haptic } from "@/lib/haptics";
import { swallowNextClick } from "@/lib/swallow-click";
import { placeStamp, settleStamps } from "./stamp-place";
import { grow, hasFlight, launch } from "@/lib/send-flight";
import type { TypingKind } from "@/lib/protocol";
import { Fragment, Suspense, createContext, lazy, memo, useContext, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode, useSyncExternalStore } from "react";
import { AlarmClock, AlertCircle, AtSign, MapPinCheck, BarChart3, Camera, Check, CalendarDays, CalendarPlus, ChevronDown, Copy, Download, ExternalLink, Eye, EyeOff, FileText, FileUp, Image as ImageIcon, Forward, Globe, GraduationCap, Heart, Loader2, Lock, MapPin, MessageCircle, MessageCircleQuestion, Mic, Minus, Pause, Pin, Play, Plus, Repeat2, Reply, RotateCw, Search, ShoppingBag, Smartphone, Smile, Star, Trash2, UserPlus, X, Clock3 } from "lucide-react";
import { VideoGlyph as Video } from "./call-glyphs";
import { retrySealed, retrySealedImage } from "./sealed-retry";
import { supplySrc, useFileSupply } from "@/lib/file-supply";
import { useRouter } from "next/navigation";
import { isLive } from "@/lib/status";
import { castAnswer, openAnswers, sealAnswer, type EventAnswer } from "@/lib/e2e/event";
import { EVENT_GUESTS_MAX, beforeLabel, deviceZone, eventEnd, eventLength, eventPast, eventStart, googleCalendarUrl, icsFor, icsName, zoneCity, zonesDiffer, type CalendarEvent } from "@/lib/events";
import { EventReminderSheet, repeatLabel, useAnswerEvent, useReminderFor } from "./reminders";
import { forwardedManyTimes } from "@/lib/forwarding";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { playVoice, seekVoice, setSkipSilence, setVoiceRate, toggleVoice, useSkipSilence, useVoice, useVoiceRate } from "./voice-play";
import { isLightStatus, statusBackground } from "@/lib/look";
import { hueGradient } from "@/lib/hues";
import { OwnSticker, StickerArt, stickerName } from "./sticker-art";
import { addPack, packAddedFrom, subscribeShelf } from "@/lib/sticker-store";
import { isGif, isStickerPack } from "@/lib/gifs";
import { stickerLook, stickerSrc } from "@/lib/stickers";
import { clock } from "@/lib/format";
import { plainMarks } from "@/lib/format-text";
import { translator, type Lang, type Translate } from "@/lib/i18n";
import { ADDED_OPTIONS_MAX, EMPTY_BALLOT, OPTION_TEXT_MAX, addedId, addedOptions, castBallot, openBallots, sealBallot, type Ballot } from "@/lib/e2e/poll";
import { MotionGlyph } from "./motion-glyph";
import { albumWords } from "@/lib/album";
import type { AlbumClip, AlbumItem, Chat, Id, LinkPreview, Message, QuickSwipe, RsvpChoice, State, StatusQuote, User } from "@/lib/types";
import { EVERYONE, firstLink, isVideoNote, liveState, mentionLabels, metersBetween } from "@/lib/message-meta";
import { parseMarks, splitCodeBlocks, type Inline } from "@/lib/format-text";
import { copyToClipboard } from "@/lib/clipboard";
import { findChips, type Chip } from "@/lib/chips";
import { askAgain, askViewOnceAgain, callableUser, openViewOnceMessage, viewOnceSentAgain } from "@/app/actions";
import { useLayer, Unfold, ActionMenu, Avatar, ForwardedManyIcon, Sheet, Ticks, VideoNoteIcon, ViewOnceIcon, fadeFast, popSpring, progressSpring, spring, useMounted, useNow, useReduceMotion, revealWhenLoaded, PickMark } from "./ui";
import { PickSlot, pickSlide } from "./select-foot";
import { GoogleMap, MapsAnchor, shownPlace, usePlaceName } from "./google-map";
import { MapArt, PinMark, mapSeed } from "./map-art";
import { StillMap } from "./map-still-lazy";
import { Tail } from "./bubble-tail";
import { mapsEnabled } from "@/lib/google-maps";
import { VideoNoteBubble } from "./video-note";
import { guardLink } from "./link-open";
import { PLAN_LINK_RE } from "@/lib/plan-rules";
import { LocationAsk } from "./location-ask";
import { ItemPicture, ItemSheet, PriceText, setAsk, shownFromCard } from "./business-view";
import { formatPrice, readProductCard, type ProductCard } from "@/lib/business";
import { useApp, usePrefs } from "./provider";
import { useStillSrc } from "./still-frame";
import { MediaFrom, mediaSourceOf, useDownloadProgress, useDownloadState, useKeptShare, useMediaGate, useMediaSize, useNearScreen, usePrefetch } from "./media-gate";
import { BlurThumb, DownloadPill, DownloadRing, useFinishingRing } from "./media-preview";
import { cancelDownload, cancelPrefetch, downloadFile, isOnDevice, pauseDownload, resumeDownload } from "@/lib/media-cache";
import { Swap, TransferLine, TransferRing, transferText, type TransferState } from "./transfer";
import { forgetLiveShare } from "./live-location";
import { arrivalOf, useLivePoint } from "./live-points";
import type { ViewerItem } from "./viewer";
import { mediaIdFor, uploadBlob } from "./upload";
import { ViewOnceViewer } from "./viewer-load";
import { VoiceDots, VoiceMark } from "./voice-dots";
import { HeardWords } from "./voice-transcribe";
import { useHeard, useWordsShown } from "./voice-words";
import { useI18n } from "./i18n";
import { lazyPart, whenIdle } from "./lazy";
// A message effect's mark by the time (message-effects.tsx), off a chat's first load.
const EffectReplay = lazyPart(() => import("./message-effects").then((m) => m.EffectReplay));
// A place named in a message, and its card (place-card.tsx).
const PlaceName = lazyPart(() => import("./place-card").then((m) => m.PlaceName));
import { SaveGlyph, useSaveFile } from "./save-feedback";
import { answered, type Failure } from "@/lib/i18n/errors";
import dynamic from "next/dynamic";

// A plan's link drawn as the plan (plan-card.tsx), loaded only for a chat that has one. It keeps its height while it loads.
import { StateButton } from "./state-button";
import { PollBar, SongFile, SongLink, isSong, songIn } from "./message-cards";
import { moneyIn } from "@/lib/ledger";
import { BillCard, PaidCard, billOf } from "./bill-card";
import { EtaChip, WayCard } from "./way-card";
const PlanCard = dynamic(() => import("./plan-card").then((m) => m.PlanCard), {
  ssr: false,
  loading: () => <span className="skeleton-bar block h-[194px] w-full rounded-(--bubble-inner-radius) bg-foreground/[0.05]" />,
});

// A plan's link in a message's words, on this site (or Parley's own): its id and key, and the link as written.
function planIn(body: string): { id: string; key: string; link: string } | null {
  if (!body.includes("/plan/") || typeof window === "undefined") return null;
  const m = PLAN_LINK_RE.exec(body);
  if (!m || (m[1] !== window.location.host && m[1] !== "parleymessenger.com")) return null;
  return { id: m[2], key: m[3], link: m[0] };
}

const EMOJI_ONLY = /^(?:\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*|\s){1,6}$/u;
const PHOTO_MAX_W = 300;
const PHOTO_MAX_H = 360;

const ENGLISH = translator("en");

// One line for a message where there is no room for the message itself: a quote, a pin, Starred messages.
// `t` is the reader's language; callers not yet converted get English.
export function previewBody(m: Message, t: Translate = ENGLISH) {
  if (m.meta.viewOnce) return m.kind === "video" ? t("media.viewOnce.videoTitle") : m.kind === "text" || m.kind === "voice" ? t("media.viewOnce.textTitle") : t("media.viewOnce.photoTitle");
  if (m.kind === "location" && m.meta.live) return t("thread.preview.live");
  if (m.kind === "location" && m.meta.arrived) return m.meta.place ? t("thread.preview.arrivedAt", { place: m.meta.place }) : t("thread.preview.arrived");
  switch (m.kind) {
    case "text":
      if (m.meta.statusMention) return t("thread.preview.statusMention");
      if (m.meta.locAsk) return t("thread.askLocation.preview");
      return plainMarks(m.body);
    case "image":
      return m.meta.gif ? t("thread.preview.gif") : t("thread.preview.photo");
    case "album":
      return albumWords(m.meta, t);
    case "video":
      return isVideoNote(m) ? t("thread.preview.videoNote") : isGif(m) ? t("thread.preview.gif") : t("thread.preview.video");
    case "document":
      return m.meta.name || t("thread.preview.document");
    case "voice":
      return t("thread.preview.voice");
    case "contact":
      return t("thread.preview.contact");
    case "poll":
      return m.meta.question ? t("thread.preview.pollNamed", { question: pollQuestion(m) }) : t("thread.preview.poll");
    case "event":
      return t("thread.preview.eventNamed", { title: m.meta.title ?? "" });
    case "product":
      return m.meta.product?.name ? t("thread.preview.productNamed", { name: m.meta.product.name }) : t("thread.preview.product");
    case "location":
      return t("thread.preview.location");
    case "sticker":
      return isStickerPack(m) ? t("thread.preview.stickerPack") : t("thread.preview.sticker");
    default:
      return "";
  }
}

// The words under a photo, an album or a clip. Editing one changes its body, which then stands in for the caption
// it was sent with.
// A poll's question as it now reads: changed after sending, the new words are the message's body.
export function pollQuestion(m: Message): string {
  return (m.edited && m.body.trim()) || m.meta.question || "";
}

export function captionOf(m: Message): string {
  if (m.kind === "poll") return pollQuestion(m);
  if (m.kind === "text") return m.body;
  if (m.kind !== "image" && m.kind !== "album" && m.kind !== "video") return "";
  if (m.edited && m.body) return m.body;
  return m.meta.caption || (m.kind === "image" ? m.body : "");
}



// Photos a viewer can step through, from one message.
// A photo of an album, or, where a video stands, its clip with its still for a poster.
const clipOr = (clips: AlbumClip[] | undefined, i: number, src: string): Pick<ViewerItem, "src" | "kind" | "poster"> => {
  const clip = clips?.find((c) => c.i === i);
  return clip ? { src: clip.src, kind: "video", poster: src } : { src };
};

export function mediaItems(m: Message, senderName: string, lang: Lang = "en"): ViewerItem[] {
  if (m.meta.viewOnce) return [];
  const sub = `${senderName} · ${clock(m.createdAt, lang)}`;
  if (m.kind === "album") {
    return (m.meta.items ?? []).map((it, i) => ({ key: `${m.id}-${i}`, messageId: m.id, part: i, w: it.w, h: it.h, ...clipOr(m.meta.clips, i, it.src), caption: i === 0 ? m.meta.caption || undefined : undefined, sub }));
  }
  if (m.kind === "video" && m.meta.src) {
    return [{ key: `${m.id}-0`, messageId: m.id, src: m.meta.src, w: m.meta.w ?? 16, h: m.meta.h ?? 9, kind: "video", poster: m.meta.poster, caption: m.meta.caption || m.body || undefined, sub, ...(isGif(m) ? { gif: true } : {}) }];
  }
  if (m.kind === "image" && m.meta.src) {
    return [{ key: `${m.id}-0`, messageId: m.id, src: m.meta.src, w: m.meta.w ?? 4, h: m.meta.h ?? 3, caption: m.meta.caption || m.body || undefined, sub, ...(typeof m.meta.motionClip === "string" ? { motion: m.meta.motionClip, ...(typeof m.meta.motionCover === "number" ? { motionCover: m.meta.motionCover } : {}) } : {}) }];
  }
  return [];
}

// How many emoji a message is, when it is nothing but emoji (0 otherwise). One to three show large, with no
// bubble; four or more are an ordinary bubble.
const graphemes = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
function emojiCount(m: Message): number {
  if (m.kind !== "text") return 0;
  const body = m.body.trim();
  if (!body || !EMOJI_ONLY.test(body)) return 0;
  const bare = body.replace(/\s+/g, "");
  return graphemes ? [...graphemes.segment(bare)].length : Array.from(bare).length;
}
// A message going out rises and fades in quickly: short, with the same soft landing as the rest of the app.
const SEND_RISE = { duration: 0.22, ease: [0.22, 1, 0.36, 1] } as const;
const JUMBO: Record<number, string> = { 1: "text-[2.5rem]", 2: "text-[2.125rem]", 3: "text-[1.8125rem]" };

interface MessageRowProps {
  message: Message;
  state: State;
  isGroup: boolean;
  groupPrev: boolean;
  groupNext: boolean;
  desktop: boolean;
  flash: boolean;
  fresh: boolean;
  // Whether it glides to its new place when the chat around it changes size (the newest messages only).
  settles?: boolean;
  onReply: () => void;
  // Pulled the other way: the person's quick action (Settings → Chats), or off.
  quick?: QuickSwipe;
  onQuick?: () => void;
  // Whether swiping replies now. Callbacks are not compared when a row decides whether to draw again (MessageRow), so what
  // onReply depends on comes as a prop too.
  replyable?: boolean;
  // The bubble's own element comes along, so the reaction row and the menu can be placed around it.
  onFocus: (x: number, y: number, showMenu: boolean, bubble: HTMLElement | null) => void;
  onReactions?: () => void;
  onJump: (id: Id) => void;
  onOpenMedia: (items: ViewerItem[], index: number) => void;
  onOpenContact: (id: Id) => void;
  // In a group, the sender's photo opens their profile.
  onOpenPerson?: (id: Id) => void;
  quoted: Message | null;
  // Selection: while picking, a tap toggles the message instead of opening it.
  picking: boolean;
  picked: boolean;
  onPick: () => void;
  // Set while this screen is still sending the message (components/parley/provider.tsx, Outgoing).
  outgoing?: OutgoingView;
  // Pinned at the top of the chat right now: the bubble carries a small pin by its time.
  pinned?: boolean;
  // A message forwarded many times with words in it: a round search button beside the bubble looks them up on the web
  // (the thread asks first, since the words then leave Parley).
  onSearchWeb?: () => void;
  // The sender's member tag in a group ("Treasurer"), shown beside their name (components/parley/member-tags.tsx).
  tag?: string;
}

// A row is drawn again only when what it shows changes: its message and the one it quotes, how it groups with its
// neighbours, selection, the flash, the pin, its upload, and the people, chat and settings it reads (useRowState). A
// typing dot, a toast, someone coming online or a message arriving leaves every other row of a long chat as it is.
// Callbacks aren't compared: the thread passes ones that call its current handlers, so an older one still does the
// right thing.
export const MessageRow = memo(MessageRowView, (a, b) => {
  const ao = a.outgoing;
  const bo = b.outgoing;
  const sameOutgoing =
    ao === bo ||
    (!!ao && !!bo && ao.progress === bo.progress && ao.error === bo.error && ao.paused === bo.paused && ao.waiting === bo.waiting && ao.done === bo.done && ao.sent === bo.sent && ao.total === bo.total && ao.left === bo.left);
  return (
    a.message === b.message &&
    a.state === b.state &&
    a.quoted === b.quoted &&
    a.isGroup === b.isGroup &&
    a.groupPrev === b.groupPrev &&
    a.groupNext === b.groupNext &&
    a.desktop === b.desktop &&
    a.flash === b.flash &&
    a.fresh === b.fresh &&
    a.settles === b.settles &&
    a.picking === b.picking &&
    a.picked === b.picked &&
    a.pinned === b.pinned &&
    a.replyable === b.replyable &&
    a.quick === b.quick &&
    a.tag === b.tag &&
    !!a.onReactions === !!b.onReactions &&
    sameOutgoing
  );
});

// What a chat's rows read of the app's state, kept the same object while nothing they show changes: people's names,
// handles, colours and photos (not whether they're online), this chat's own settings that a bubble reads, your own
// profile and the settings. MessageRow compares it by identity.
const SHOWN: (keyof User)[] = ["name", "handle", "hue", "photo", "isMe", "guest"];
const CHAT_SHOWN: (keyof Chat)[] = ["id", "kind", "name", "advancedPrivacy", "autoTranslate", "serverTranslate", "mediaDownload"];
const sameShownUsers = (a: State["users"], b: State["users"]) =>
  Object.keys(a).length === Object.keys(b).length &&
  Object.entries(b).every(([id, u]) => {
    const was = a[id];
    return !!was && SHOWN.every((k) => was[k] === u[k]);
  });
const sameIds = (a: Id[] | undefined, b: Id[] | undefined) => a === b || (!!a && !!b && a.length === b.length && a.every((x, i) => x === b[i]));
// Whether a chat is still a message request or on its safety card (payment cards and requests read it).
const sameScreen = (a: Chat["screen"], b: Chat["screen"]) => a === b || JSON.stringify(a) === JSON.stringify(b);
const sameShownChat = (a: Chat | undefined, b: Chat | undefined) =>
  !!a && !!b && CHAT_SHOWN.every((k) => a[k] === b[k]) && sameIds(a.memberIds, b.memberIds) && sameScreen(a.screen, b.screen);

// The other chats, cut down to who is in them and whether they're still a request: enough for "is this person one of
// your contacts" (lib/requests.ts, knownSender, which media-gate.ts uses), without a row redrawing whenever another chat gets a message.
type KnownChat = Pick<Chat, "id" | "kind" | "screen" | "memberIds">;
const sameKnownChats = (a: KnownChat[], b: KnownChat[]) =>
  a.length === b.length && a.every((c, i) => c.id === b[i].id && c.kind === b[i].kind && sameScreen(c.screen, b[i].screen) && sameIds(c.memberIds, b[i].memberIds));

// The value from an earlier render while `same` says nothing that matters has changed, so what depends on it by identity
// isn't redrawn. When it has changed, the new value is kept (React redraws this component once more, at once).
function useStable<T>(value: T, same: (a: T, b: T) => boolean): T {
  const [kept, setKept] = useState(value);
  if (kept === value || same(kept, value)) return kept;
  setKept(value);
  return value;
}

export function useRowState(state: State, chatId: Id): State {
  "use memo";
  const users = useStable(state.users, sameShownUsers);
  const chat = useStable(
    state.chats.find((c) => c.id === chatId),
    sameShownChat,
  );
  const known = useMemo(
    () => state.chats.filter((c) => c.id !== chatId).map((c): KnownChat => ({ id: c.id, kind: c.kind, screen: c.screen, memberIds: c.memberIds })),
    [state.chats, chatId],
  );
  const others = useStable(known, sameKnownChats);
  const { me, settings, meet } = state;
  // Rows read only the people, this chat (and who is in the others), you, the settings and Meet people's languages (for
  // translations), so the copy is made again only when one of those changes. The rest of the state rides along as it was
  // then.
  const parts = useMemo(() => ({ users, chat, others, me, settings, meet }), [users, chat, others, me, settings, meet]);
  const [row, setRow] = useState(() => ({ parts, value: rowStateOf(state, users, chat, others) }));
  if (row.parts === parts) return row.value;
  const value = rowStateOf(state, users, chat, others);
  setRow({ parts, value });
  return value;
}

function rowStateOf(state: State, users: State["users"], chat: Chat | undefined, others: KnownChat[]): State {
  return { ...state, users, chats: [...(chat ? [chat] : []), ...(others as Chat[])] };
}

function MessageRowView({ message: m, state, isGroup, groupPrev, groupNext, desktop, flash, fresh, settles = true, onReply, quick = "off", onQuick, replyable = true, onFocus, onReactions, onJump, onOpenMedia, onOpenContact, onOpenPerson, quoted, picking, picked, onPick, outgoing, pinned = false, onSearchWeb, tag }: MessageRowProps) {
  "use memo";
  const { t, dir } = useI18n();
  // Swiping a message towards the middle of the screen replies to it: right in English, left in Arabic.
  // A message is pulled towards the start of the line to reply (left, or right in Arabic or Hebrew), with a finger or a mouse.
  const sign = dir === "rtl" ? 1 : -1;
  const mine = m.senderId === state.me.id;
  const sender = state.users[m.senderId];
  const x = useMotionValue(0);
  const sending = !!outgoing && !outgoing.error;
  const replyHint = useTransform(x, [0, 56 * sign], [0, 1]);
  const replyScale = useTransform(x, [0, 56 * sign], [0.6, 1]);
  const quickHint = useTransform(x, [0, -56 * sign], [0, 1]);
  const quickScale = useTransform(x, [0, -56 * sign], [0.6, 1]);
  const bubbleRef = useRef<HTMLDivElement>(null);
  // A message you have just sent flies in from where you sent it (lib/send-flight.ts) rather than rising in place.
  const [flies] = useState(() => mine && m.ticks === "sending" && hasFlight(m.id, m.chatId));
  // Once, as the bubble first draws.
  const launchFlight = useEffectEvent(() => {
    settleStamps();
    if (flies && bubbleRef.current) launch(bubbleRef.current, m.id, m.chatId);
  });
  useLayoutEffect(() => {
    launchFlight();
  }, []);
  // A message that arrives while its sender's typing bubble shows grows out of that bubble: the dots' capsule stretches into
  // the message, the words fading in as it opens, and the dots go at once (as if they had become the message).
  const [morphs] = useState(() => !!fresh && !mine && typingLive(m.senderId));
  const morphFromTyping = useEffectEvent(() => {
    settleStamps();
    const el = bubbleRef.current;
    const from = typingTake();
    if (el && from) grow(el, from);
  });
  useLayoutEffect(() => {
    if (morphs) morphFromTyping();
  }, []);
  const reactions = Object.entries(m.reactions).filter(([, users]) => users.length);
  // A customer's words about a catalogue item carry the item, shown over them as a reply's quote is.
  const asked = m.kind === "text" ? readProductCard(m.meta.product) : null;
  const emoji = emojiCount(m);
  const jumbo = emoji > 0 && emoji <= 3 ? emoji : 0;
  const bare = (m.kind === "sticker" && !isStickerPack(m)) || jumbo > 0;
  // A swipe that can't reply (a chat you can't write in, a broadcast list) doesn't pull the bubble at all.
  const quicks = quick !== "off" && !!onQuick;
  const noSwipe = !replyable && !quicks;
  // Held: picking starts with this message (a menu is two taps away instead). Tapped twice: its menu.
  const press = useLongPress(
    () => onPick(),
    (x0, y0) => onFocus(x0, y0, true, bubbleRef.current),
    desktop || picking || !!outgoing,
  );
  const replyRef = useRef(onReply);
  useEffect(() => {
    replyRef.current = onReply;
  });
  // The tail marks the first bubble of a run from one person.
  const tail = !groupPrev;
  const showName = isGroup && !mine && !groupPrev && !bare;

  // Past the reply line the arrow fills and pops with a light tick, so the thumb knows letting go will reply; back short of
  // it (with a little give, so it doesn't flicker on the line) it empties again.
  const armed = useRef(false);
  const quickArmed = useRef(false);
  const quickRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);
  const popRef = useRef<HTMLSpanElement>(null);
  const arm = (on: boolean) => {
    armed.current = on;
    const hint = hintRef.current;
    if (!hint) return;
    if (on) hint.dataset.armed = "";
    else delete hint.dataset.armed;
    if (on) {
      haptic("selection");
      popRef.current?.animate([{ transform: "scale(1)" }, { transform: "scale(1.28)" }, { transform: "scale(1)" }], { duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" });
    }
  };
  const onDrag = (_: unknown, info: PanInfo) => {
    if (picking || outgoing) return;
    const along = info.offset.x * sign;
    const other = quicks && -along > (quickArmed.current ? 46 : 56);
    if (other !== quickArmed.current) {
      quickArmed.current = other;
      if (other) haptic("selection");
      if (quickRef.current) quickRef.current.toggleAttribute("data-armed", other);
    }
    if (!armed.current && along > 56) arm(true);
    else if (armed.current && along < 46) arm(false);
  };
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (armed.current) arm(false);
    if (picking || outgoing) {
      springTo(x, 0, spring);
      return;
    }
    quickArmed.current = false;
    quickRef.current?.removeAttribute("data-armed");
    if (info.offset.x * sign > 56) replyRef.current();
    else if (quicks && info.offset.x * -sign > 56) onQuick?.();
    springTo(x, 0, spring);
  };

  // Whether this message's media may load by itself: the chat's own choice, and whether the sender is one of your
  // contacts (media-gate.ts). The same object while neither changes, so the media inside isn't drawn again.
  const from = mediaSourceOf(state, m.chatId, m.senderId);
  const body = (
    <MediaFrom value={from}>
      <Content
        m={m}
        state={state}
        mine={mine}
        tail={tail}
        jumbo={jumbo}
        onOpenMedia={onOpenMedia}
        onOpenContact={onOpenContact}
        showName={showName}
        senderName={sender?.name ?? t("common.unknown")}
        senderTag={tag}
      />
    </MediaFrom>
  );

  return (
    <div
      id={`m-${m.id}`}
      onClick={picking && !outgoing ? onPick : undefined}
      data-outgoing={outgoing ? (outgoing.error ? "failed" : outgoing.paused ? "paused" : outgoing.waiting ? "waiting" : "sending") : undefined}
      className={cn(
        // The space between rows is the row's own padding, so a selected row's wash meets the next one's. The row
        // rises as it scrolls into view; the bubble inside keeps its own drag and layout motion.
        // The room under a bubble for its reactions opens and closes over a moment, so the messages below (or above, with
        // the chat held to its foot) glide to their new places instead of jumping.
        "scroll-rise group relative flex items-end gap-2",
        // Choosing: someone else's message moves over for its circle; one's own, at the other side, has the room already.
        !mine && "ps-(--pick)",
        mine ? "justify-end" : "justify-start",
        groupPrev ? "pt-[3px]" : "pt-3",
        reactions.length > 0 && "pb-[30px]",
        picking && "cursor-pointer select-none",
      )}
      style={pickSlide(picking)}
    >
      {/* A wash across the whole row, edge to edge of the chat and square: while it's selected, and for a moment
          when you jump to it (a quote, a pin, Starred). It reaches halfway into the gap on each side, so the
          washes of two selected rows in a row meet without a seam or an overlap. */}
      <AnimatePresence>
        {(flash || (picking && picked)) && (
          <motion.span
            key={flash ? "flash" : "picked"}
            aria-hidden
            data-row-wash
            className={cn(
              "pointer-events-none absolute -inset-x-[100vw] bg-foreground/[0.07]",
              groupPrev ? "top-px" : "top-1.5",
              groupNext ? "-bottom-px" : "-bottom-1.5",
            )}
            initial={{ opacity: 0 }}
            animate={flash ? { opacity: [0, 1, 1, 0] } : { opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={flash ? { duration: 1.5, times: [0, 0.12, 0.62, 1], ease: "easeOut" } : { duration: 0.15 }}
          />
        )}
      </AnimatePresence>
      {/* Always at the start edge of the chat, whatever the message's length or side (select-foot.tsx). */}
      <PickSlot on={picking} picked={picked} className="start-0" />

      {/* The gutter for the sender's photo in a group. The photo itself sits with the bubble below. */}
      {!mine && isGroup && <div aria-hidden className="w-7 shrink-0" />}

      {desktop && mine && !picking && (
        <HoverTools
          onReact={(r) => onFocus(r.left, r.top, false, bubbleRef.current)}
          onMenu={(r) => onFocus(dir === "rtl" ? r.left : r.right - 264, r.bottom + 4, true, bubbleRef.current)}
        />
      )}

      <motion.div
        ref={bubbleRef}
        data-bubble
        data-message={m.id}
        data-media-src={m.meta.src?.startsWith("/media/") ? m.meta.src : undefined}
        style={{ x, transformOrigin: mine ? "100% 100%" : "0% 100%" }}
        drag={picking || noSwipe ? false : "x"}
        dragConstraints={sign === 1 ? { left: quicks ? -72 : 0, right: replyable ? 72 : 0 } : { left: replyable ? -72 : 0, right: quicks ? 72 : 0 }}
        dragElastic={0.12}
        dragDirectionLock
        onDrag={onDrag}
        onDragEnd={onDragEnd}
        onPointerDown={press.onPointerDown}
        onPointerUp={press.onPointerUp}
        onPointerMove={press.onPointerMove}
        onPointerLeave={() => press.onPointerUp()}
        onPointerCancel={() => press.onPointerUp()}
        onContextMenu={(e) => {
          // On a phone a long press on a photo or a video would bring up the browser's own image menu in place of the
          // message's: the hold is the message's, whatever is in it.
          if (!desktop) {
            e.preventDefault();
            return;
          }
          e.preventDefault();
          // The menu opens under the bubble, at the pointer's side, so it does not cover the words that were clicked.
          const bubble = bubbleRef.current;
          const below = bubble ? bubble.getBoundingClientRect().bottom + 6 : e.clientY;
          onFocus(e.clientX, below, true, bubble);
        }}
        // A new message rises in from the bottom with a quick spring, growing out of its tail's corner (where the typing
        // bubble sat, for one that arrives). One still going out rises and fades in briefly, sits a little faded while it
        // goes, and settles to full strength once it has gone; one that flew from the box keeps its colour throughout.
        initial={!flies && !morphs && (fresh || outgoing) ? (outgoing ? { opacity: 0, y: 12, scale: 0.96 } : { opacity: 0, y: 10, scale: 0.86 }) : false}
        animate={{ opacity: sending && !flies ? 0.72 : 1, y: 0, scale: 1 }}
        transition={sending ? SEND_RISE : spring}
        layout={settles ? "position" : false}
        className={cn(
          "relative flex min-w-0 max-w-[86%] flex-col md:max-w-[min(64%,480px)]",
          mine ? "items-end origin-bottom-right rtl:origin-bottom-left" : "items-start origin-bottom-left rtl:origin-bottom-right",
          picking && "pointer-events-none",
        )}
      >
        {(
          <motion.span
            ref={hintRef}
            aria-hidden
            style={{ opacity: replyHint, scale: replyScale }}
            className="absolute top-1/2 -end-9 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-foreground/[0.08] text-muted-foreground transition-colors duration-150 data-armed:bg-foreground data-armed:text-background"
          >
            <span ref={popRef} className="grid place-items-center">
              <Reply size={15} className="rtl:-scale-x-100" />
            </span>
          </motion.span>
        )}
        {quicks && (
          <motion.span
            ref={quickRef}
            aria-hidden
            style={{ opacity: quickHint, scale: quickScale }}
            className="absolute top-1/2 -start-9 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-foreground/[0.08] text-muted-foreground transition-colors duration-150 data-armed:bg-foreground data-armed:text-background"
          >
            {quick === "forward" ? <Forward size={15} className="rtl:-scale-x-100" /> : quick === "react" ? <Heart size={15} /> : quick === "star" ? <Star size={15} /> : <Copy size={15} />}
          </motion.span>
        )}
        {!quoted && asked && <ProductQuote card={asked} mine={mine} own={asked.seller === state.me.id} />}
        <OutgoingCtx.Provider value={outgoing ?? null}>
          <PinnedCtx.Provider value={pinned}>
            {/* In a group, the sender's photo sits beside the first bubble of their run, level with its top, where the
                tail and their name are, as WhatsApp does: photo, name and tail mark the same message. */}
            <div className="relative max-w-full">
              {!mine && isGroup && !groupPrev && (
                // Tapped, their profile opens (thread.tsx): who they are, and a way to message them.
                <button
                  type="button"
                  data-sender-photo
                  aria-label={sender?.name ?? t("common.unknown")}
                  disabled={picking || !onOpenPerson}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPerson?.(m.senderId);
                  }}
                  className="hit-area absolute top-0 -start-9 rounded-full transition-transform duration-150 active:scale-[0.92] disabled:active:scale-100"
                >
                  <Avatar name={sender?.name ?? "?"} hue={sender?.hue ?? 0} photo={sender?.photo} size={28} />
                </button>
              )}
              <QuoteCtx.Provider value={quoted && !quoted.deleted ? { quoted, onJump } : null}>{body}</QuoteCtx.Provider>
            </div>
          </PinnedCtx.Provider>
          <FailedLine mine={mine} />
          <HeldLine mine={mine} inline={m.kind === "document"} />
        </OutgoingCtx.Provider>

        <AnimatePresence initial={false}>
          {reactions.length > 0 && <ReactionChip key="reactions" reactions={reactions} meId={state.me.id} onOpen={onReactions} disabled={picking || !onReactions} atEnd={reactionsAtEnd(m, dir)} />}
        </AnimatePresence>
      </motion.div>

      {onSearchWeb && !mine && !picking && (
        <button
          type="button"
          data-search-web
          aria-label={t("thread.searchWeb.action")}
          title={t("thread.searchWeb.action")}
          onClick={onSearchWeb}
          className="glass hit-area relative grid size-8 shrink-0 place-items-center self-center rounded-full text-muted-foreground transition-[transform,color,background-color] duration-150 hover:bg-foreground/[0.06] hover:text-foreground active:scale-[0.92]"
        >
          <Search size={15} strokeWidth={2} />
        </button>
      )}

      {desktop && !mine && !picking && (
        <HoverTools
          onReact={(r) => onFocus(r.left, r.top, false, bubbleRef.current)}
          onMenu={(r) => onFocus(dir === "rtl" ? r.left : r.right - 264, r.bottom + 4, true, bubbleRef.current)}
        />
      )}
    </div>
  );
}

// The reactions under a bubble: up to three emoji, most used first, and the total when more than one person
// reacted. It hangs off the bubble's starting corner, away from the time and ticks. Tapping it shows who reacted.
function ReactionChip({ reactions, meId, onOpen, disabled, atEnd }: { reactions: [string, Id[]][]; meId: Id; onOpen?: () => void; disabled: boolean; atEnd: boolean }) {
  const { t, format } = useI18n();
  const total = reactions.reduce((n, [, users]) => n + users.length, 0);
  const top = [...reactions].sort((a, b) => b[1].length - a[1].length).slice(0, 3);
  const mineToo = reactions.some(([, users]) => users.includes(meId));
  return (
    <motion.button
      type="button"
      data-reactions
      disabled={disabled}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onOpen?.();
      }}
      aria-label={t("thread.react.summary", { count: total })}
      initial={{ opacity: 0, transform: "scale(0.5)" }}
      animate={{ opacity: 1, transform: "scale(1)" }}
      exit={{ opacity: 0, transform: "scale(0.5)" }}
      transition={spring}
      className={cn(
        "absolute -bottom-[30px] z-[1] flex h-[26px] origin-top items-center gap-px rounded-full bg-background ring-1 ring-foreground/10 ps-1.5 pe-1.5 text-[14px] leading-none shadow-[0_4px_12px_-6px_rgb(0_0_0/0.35)] transition-transform duration-150 active:scale-[0.96]",
        atEnd ? "end-2.5" : "start-2.5",
        mineToo && "ring-1 ring-foreground/15",
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {top.map(([emoji]) => (
          <motion.span key={emoji} initial={{ transform: "scale(0.3)", opacity: 0 }} animate={{ transform: "scale(1)", opacity: 1 }} exit={{ transform: "scale(0.3)", opacity: 0 }} transition={spring} className="emoji-text grid place-items-center">
            {emoji}
          </motion.span>
        ))}
      </AnimatePresence>
      {total > 1 && <span className="ps-1 text-[11.5px] font-semibold text-muted-foreground tabular-nums">{format.number(total)}</span>}
    </motion.button>
  );
}

// A count beside a poll option, in the reader's digits.
function ReactionCount({ n, className = "text-[11px] font-semibold text-muted-foreground" }: { n: number; className?: string }) {
  const { format } = useI18n();
  return <span className={className}>{format.number(n)}</span>;
}

// ----- Messages on their way out -----

// A message this screen is still sending: its upload's progress, or why it didn't go. The bubble draws a ring with the
// progress on its picture (or in place of its play button or file icon): Pause on it while it goes, Resume once it is
// paused, a breathing arc while it waits for the network (it carries on by itself when the network is back), and once
// something has gone wrong a Retry and the reason under it. Read through context, so every kind of bubble can show it.
interface OutgoingView {
  progress: number | null;
  // "preparing" while a video is made smaller before its upload.
  phase?: "preparing" | null;
  error: Failure | null;
  // How far it had got (0 to 1) while it is paused, waiting or stopped.
  done?: number;
  paused?: boolean;
  // Waiting for the network, with its clock: its files sealed on this device, or stopped on the way. It goes by itself
  // once the network is back.
  waiting?: boolean;
  // A large file's bytes sent and in all, and about how many seconds are left (null until known).
  sent?: number;
  total?: number;
  left?: number | null;
  onRetry: () => void;
  // Stops it: a broadcast list's upload stops and offers Retry. A chat's own pauses instead (onPause).
  onCancel: () => void;
  onPause?: () => void;
  onDiscard: () => void;
}
const OutgoingCtx = createContext<OutgoingView | null>(null);
const useOutgoing = () => useContext(OutgoingCtx);

// When a photo or video finishes going up, a sweep of iridescent light passes over it as the veil lifts (iris.tsx).
function UploadSweep() {
  const out = useOutgoing();
  const pending = !!out && !out.error;
  const [was, setWas] = useState(pending);
  const [played, setPlayed] = useState(0);
  if (pending !== was) {
    setWas(pending);
    if (!pending && was) setPlayed((n) => n + 1);
  }
  return <IrisSweep play={played} duration={1.2} />;
}
// Whether the message is pinned in its chat right now, for the pin beside its time.
const PinnedCtx = createContext(false);

// Errors a second try can fix. Anything else (too big, a kind of file the server won't take, a chat that
// can't take messages, a file that changed or went from this device) offers only Delete.
const RETRYABLE = new Set(["media.uploadFailed", "media.uploadCancelled", "media.fileNeedsAccess", "media.uploadsPending", "media.uploadDailyLimit", "message.notSent", "sync.failed", "sync.offline"]);
export function retryable(error: Failure | null): boolean {
  return !!error && (!error.code || RETRYABLE.has(error.code));
}

// What a message's ring shows while it is on its way, or null when it shows none (not started, or stopped).
function ringState(out: OutgoingView | null): TransferState | null {
  if (!out) return null;
  if (out.progress !== null) return "running";
  if (out.waiting) return "waiting";
  if (out.paused) return "paused";
  return null;
}

// Files this large say their sizes and the time left as they go, rather than a percentage.
const SIZES_FROM = 8 * 1024 * 1024;

// The ring on a message on its way out, in the place each kind of bubble gives it: Pause while it goes (and while it waits
// for the network), Resume once paused, and Retry once it has stopped for a reason a second try can fix.
function OutgoingControl({ size = 48, tone = "dark", label }: { size?: number; tone?: "dark" | "bubble"; label?: boolean }) {
  const out = useOutgoing();
  const state = ringState(out);
  if (!out) return null;
  if (state) {
    return (
      <TransferRing
        value={state === "running" ? (out.progress ?? 0) : (out.done ?? 0)}
        state={state}
        direction="up"
        size={size}
        onToggle={state === "paused" ? out.onRetry : (out.onPause ?? out.onCancel)}
        className={tone === "dark" ? "bg-black/45 text-white ring-1 ring-white/20 backdrop-blur-md" : "bg-current/15"}
      />
    );
  }
  return retryable(out.error) ? <RetryDisc size={size} tone={tone} onRetry={out.onRetry} label={label} /> : null;
}

// The round Retry button that takes the ring's place once an upload has stopped.
function RetryDisc({ size = 48, tone = "dark", onRetry, label }: { size?: number; tone?: "dark" | "bubble"; onRetry: () => void; label?: boolean }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onRetry();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={t("thread.send.retry")}
      data-retry
      className={cn(
        "flex shrink-0 items-center justify-center gap-1.5 rounded-full font-semibold transition-transform duration-150 active:scale-[0.96]",
        tone === "dark" ? "bg-black/50 text-white ring-1 ring-white/25 backdrop-blur-md" : "bg-current/15",
        label ? "h-10 px-4 text-[13.5px]" : "",
      )}
      style={label ? undefined : { width: size, height: size }}
    >
      <RotateCw size={label ? 16 : Math.round(size * 0.4)} strokeWidth={2.2} />
      {label && t("thread.send.retry")}
    </button>
  );
}

// Over a photo, an album or a clip while it uploads: a dimmed picture, the ring, and for an album how many are
// going; a large clip says its sizes and the time left. Paused or waiting for the network, the ring stays where it got to
// and says so. Once it has stopped, Retry (or nothing, when retrying can't help; the line under the bubble says why).
function UploadVeil({ label: given }: { label?: string }) {
  const out = useOutgoing();
  const { t, locale, format } = useI18n();
  const state = ringState(out);
  if (!out || (!state && !out.error)) return null;
  const value = state === "running" ? (out.progress ?? 0) : (out.done ?? 0);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(value);
  const sizes = out.phase !== "preparing" && out.total !== undefined && out.total >= SIZES_FROM && out.sent !== undefined;
  const label = out.phase === "preparing" ? t("media.preparingVideo") : state === "waiting" ? t("thread.send.waiting") : state === "paused" ? t("thread.send.paused") : given;
  // Waiting with nothing gone yet (sent without a network) says only that, not "0%".
  const text = sizes && state ? transferText(t, format, { state, done: out.sent ?? 0, total: out.total ?? 0, left: out.left }) : state === "waiting" && value <= 0 ? (label ?? "") : label ? `${label} · ${percent}` : percent;
  // Waiting for the network: the ring shows its clock under a lighter veil, and the picture still opens (from this device)
  // with a tap anywhere but the ring.
  const waiting = state === "waiting";
  return (
    <div
      data-upload-veil={waiting ? "waiting" : ""}
      className={cn("absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2", waiting ? "pointer-events-none bg-black/15" : "bg-black/30")}
      onClick={waiting ? undefined : (e) => e.stopPropagation()}
    >
      {state ? (
        <>
          <span className={cn("grid", waiting && "pointer-events-auto")}>
            <OutgoingControl />
          </span>
          <span className="max-w-[calc(100%-16px)] rounded-full glass-clear px-2.5 py-1 text-[11.5px] font-medium text-white" aria-hidden={!label && !sizes}>
            <TransferLine text={text} kind={out.phase === "preparing" ? "preparing" : state} />
          </span>
        </>
      ) : retryable(out.error) ? (
        <RetryDisc onRetry={out.onRetry} label />
      ) : (
        <span className="grid size-12 place-items-center rounded-full glass-clear text-white ring-1 ring-white/25">
          <AlertCircle size={22} />
        </span>
      )}
    </div>
  );
}

// Under a bubble that is paused or waits for the network: which, with Resume (when paused) and Delete. A document says it
// on its own card instead (`inline`), with its sizes.
function HeldLine({ mine, inline }: { mine: boolean; inline?: boolean }) {
  const out = useOutgoing();
  const { t } = useI18n();
  const held = out && !out.error && out.progress === null ? (out.paused ? "paused" : out.waiting ? "waiting" : null) : null;
  return (
    <AnimatePresence initial={false}>
      {held && !inline && out && (
        <motion.div
          key={held}
          role="status"
          data-paused={held === "paused" ? "" : undefined}
          data-waiting-line={held === "waiting" ? "" : undefined}
          initial={{ opacity: 0, transform: "translateY(-4px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
          exit={{ opacity: 0, transition: fadeFast, transform: "translateY(0px)" }}
          transition={spring}
          className={cn("mt-1.5 flex w-[300px] max-w-full items-center gap-2 text-muted-foreground", mine ? "self-end" : "self-start")}
        >
          <p className="flex min-w-0 flex-1 items-center gap-1.5 text-[12.5px] leading-[18px]">
            {held === "paused" ? <Pause size={13} strokeWidth={2.2} className="shrink-0" aria-hidden /> : <Clock3 size={13} strokeWidth={2.2} className="shrink-0" aria-hidden />}
            <span className="min-w-0 truncate text-start">{t(held === "paused" ? "thread.send.paused" : "thread.send.waiting")}</span>
          </p>
          {held === "paused" && (
            <button
              type="button"
              onClick={out.onRetry}
              className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full glass-tile px-2.5 text-[12.5px] font-semibold text-foreground transition-colors hover:bg-foreground/[0.11] active:scale-[0.96]"
            >
              <Play size={12} strokeWidth={2.4} aria-hidden />
              {t("thread.send.resume")}
            </button>
          )}
          <button
            type="button"
            onClick={out.onDiscard}
            aria-label={t("common.delete")}
            className="hit-area relative grid size-7 shrink-0 place-items-center rounded-full transition-colors hover:bg-foreground/[0.07] active:scale-[0.96]"
          >
            <Trash2 size={14} strokeWidth={2} aria-hidden />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// A message that didn't go, as Messages on an iPhone marks one: a red mark beside the bubble and "Not sent" under it, with
// Retry beside that when it can go again. The mark or the words open a menu with why (on a phone, over the choices), Retry
// and Delete. The bubble itself stays as it was written. The reason is the words' tooltip on a computer.
function FailedLine({ mine }: { mine: boolean }) {
  const out = useOutgoing();
  const { t, errorText } = useI18n();
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  if (!out?.error) return null;
  const reason = out.error.code === "message.notSent" ? t("thread.send.notSent") : errorText(out.error);
  const again = retryable(out.error);
  const open = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMenu({ x: mine ? r.right : r.left, y: r.bottom + 6 });
  };
  return (
    <>
      <motion.button
        type="button"
        onClick={open}
        aria-label={`${t("thread.send.notSent")}. ${reason}`}
        title={reason}
        data-failed-mark
        initial={{ opacity: 0, transform: "scale(0.5)" }}
        animate={{ opacity: 1, transform: "scale(1)" }}
        transition={popSpring}
        className={cn("absolute bottom-[26px] grid size-[22px] place-items-center rounded-full bg-(--danger) text-[13px] leading-none font-bold text-white transition-transform active:scale-90", mine ? "-start-8" : "-end-8")}
      >
        !
      </motion.button>
      <motion.div
        role="alert"
        data-failed
        initial={{ opacity: 0, transform: "translateY(-3px)" }}
        animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
        transition={spring}
        className={cn("mt-1 flex h-[18px] items-center gap-1.5 px-1 text-[12.5px] font-medium", mine ? "self-end" : "self-start")}
      >
        <button type="button" onClick={open} title={reason} className="text-(--danger) hover:underline">
          {t("thread.send.notSent")}
        </button>
        {again && (
          <>
            <span aria-hidden className="text-muted-foreground">
              ·
            </span>
            <button type="button" onClick={out.onRetry} className="font-semibold text-foreground/75 transition-colors hover:text-foreground">
              {t("thread.send.retry")}
            </button>
          </>
        )}
      </motion.div>
      <ActionMenu
        open={!!menu}
        onClose={() => setMenu(null)}
        anchor={menu}
        title={t("thread.send.notSent")}
        note={reason}
        items={[
          ...(again ? [{ key: "retry", label: t("thread.send.retry"), icon: RotateCw, onSelect: out.onRetry }] : []),
          { key: "delete", label: t("common.delete"), icon: Trash2, danger: true, onSelect: out.onDiscard },
        ]}
      />
    </>
  );
}

// ----- Bubbles -----

// The bubble shell. Text-only bubbles get a time stamp on their last line; media and
// other kinds put the time underneath, so nothing is ever crowded.
// Asks the sender's devices to send a message again to this device (lib/e2e/resend.ts). Once asked, the line says so.
// On one's own dark bubble (a message of yours from another of your devices) it takes the bubble's text colour.
function AskAgain({ id, mine }: { id: Id; mine: boolean }) {
  const { t } = useI18n();
  const [state, setState] = useState<"idle" | "asking" | "asked" | "failed">("idle");
  if (state === "asked") return <p className="mt-1 text-xs text-muted-foreground">{t("thread.askedAgain")}</p>;
  return (
    <>
      <button
        type="button"
        disabled={state === "asking"}
        onClick={() => {
          setState("asking");
          askAgain(id).then(
            (res) => setState(res.ok ? "asked" : "failed"),
            () => setState("failed"),
          );
        }}
        className={cn("mt-1 text-xs font-semibold underline-offset-2 hover:underline disabled:opacity-60", mine ? "text-(--bubble-out-text)" : "text-primary")}
      >
        {t("thread.askAgain")}
      </button>
      {state === "failed" && <p className="mt-1 text-xs text-destructive">{t("thread.askAgainFailed")}</p>}
    </>
  );
}

function Bubble({ mine, tail, bare, className, children }: { mine: boolean; tail: boolean; bare?: boolean; className?: string; children: ReactNode }) {
  if (bare) return <div className={cn("relative min-w-0", className)}>{children}</div>;
  return (
    <div
      data-bubble-face
      data-first-of-run={tail ? "" : undefined}
      data-mine={mine ? "" : undefined}
      className={cn(
        // The shape and the depth come from the chat's bubble style (lib/bubbles.ts, app/globals.css): the sent colour is the
        // chat's own, set on the stage.
        // flow-root: the bubble holds its floated time, so a time that drops to its own line stays inside the bubble.
        "relative flow-root min-w-0 rounded-(--bubble-radius) [backdrop-filter:var(--bubble-backdrop)]",
        mine
          ? "bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]"
          : "bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)]",
        // One shape for every bubble: round all the way round. Only the first of a run, which carries the tail, has its
        // top corner on the sender's side square (--bubble-corner), so the tail runs straight out of it. Logical, so it
        // mirrors in Arabic. Something that fills the bubble's top edge (a photo, a document) follows through --tail-corner.
        mine ? "rounded-se-(--tail-corner)" : "rounded-ss-(--tail-corner)",
        className,
      )}
      style={
        {
          "--tail-corner": tail ? "var(--bubble-corner)" : "var(--bubble-radius)",
          "--tail-inner-corner": tail ? "var(--bubble-inner-corner)" : "var(--bubble-inner-radius)",
        } as CSSProperties
      }
    >
      {tail && <Tail mine={mine} />}
      {children}
    </div>
  );
}

// The corner of something that fills a bubble's top edge (a photo, a document panel), matching the bubble's top corner on
// the sender's side: square under a tail, round otherwise.
function tailCorner(mine: boolean) {
  return mine ? "rounded-se-(--tail-inner-corner)" : "rounded-ss-(--tail-inner-corner)";
}

export { Tail } from "./bubble-tail";

// Time and ticks. Inline ones float to the end of the last line of text, the end in the text's own direction, so
// the words keep a straight edge. Inside, the time and ticks keep the interface's order. Reactions hang off the
// other corner (see reactionsAtEnd).
// `onMedia` puts it in a dark pill in the corner of a photo; `pill` is the same pill where its parent places it (a video
// message lays it out beside its length). `soft` is a light pill for something standing on the chat itself (a sticker).
function Stamp({ m, mine, inline, onMedia, onPage, pill, soft }: { m: Message; mine: boolean; inline?: boolean; onMedia?: boolean; onPage?: boolean; pill?: boolean; soft?: boolean }) {
  const { t, format, dir } = useI18n();
  const failed = !!useOutgoing()?.error;
  const pinned = useContext(PinnedCtx);
  // A reminder set on this message ("Remind me"): a small clock by the time. An event shows its reminder on its card.
  const reminded = !!useReminderFor(m.id) && m.kind !== "event";
  const dark = onMedia || pill;
  const el = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (inline && el.current) return placeStamp(el.current);
  });
  return (
    <span
      ref={el}
      className={cn(
        "leading-none whitespace-nowrap not-italic select-none text-[11px]",
        inline ? "stamp-inline relative float-end ms-2 -me-0.5 flex h-[14px] items-center" : "flex h-[14px] items-center",
        !inline && !dark && "justify-end",
        dark && "pointer-events-none h-6 rounded-full glass-clear px-2 text-white",
        // Over the picture (which sits a layer up in its frame), so it shows once the photo has come in.
        onMedia && "absolute end-1.5 bottom-1.5 z-[3]",
        soft &&
          "pointer-events-none h-[22px] rounded-full bg-[color-mix(in_oklab,var(--bubble-in)_88%,transparent)] px-2 shadow-[inset_0_0_0_1px_rgb(31_29_26/0.06),0_1px_3px_rgb(31_29_26/0.1)] backdrop-blur-sm",
        // Faded by its colour, not by opacity: the read ticks inside are drawn in their own blue at full strength.
        !dark && (mine && !onPage && !soft ? "text-[color-mix(in_oklab,currentColor_70%,transparent)]" : "text-muted-foreground"),
      )}
    >
      <span dir={dir} className="flex items-center gap-1">
        {pinned && <Pin size={10} strokeWidth={2.2} aria-label={t("thread.pinned.one")} className="rotate-45 fill-current opacity-80" />}
        {isEffect(m.meta.effect) && !dark && <EffectReplay messageId={m.id} name={m.meta.effect} />}
        {m.starred && <Star size={10} className="fill-current opacity-80" />}
        {reminded && <AlarmClock data-reminded size={10.5} strokeWidth={2.4} aria-label={t("chats.reminder.set")} className="opacity-80" />}
        {m.edited && (
          <motion.span data-edited initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease: "easeOut" }}>
            {t("thread.edited")}
          </motion.span>
        )}
        {/* The time is always left-to-right, so "10:49 pm" never reorders inside an Arabic or Hebrew line. */}
        <time dir="ltr" dateTime={new Date(m.createdAt).toISOString()} suppressHydrationWarning className="tabular-nums">
          {format.clock(m.createdAt)}
        </time>
        {/* A message that didn't go shows no tick: the red mark beside it says so (FailedLine). */}
        {mine && !failed && <TickMark ticks={m.ticks} tone={dark ? "media" : onPage || soft ? "page" : "bubble"} />}
      </span>
    </span>
  );
}

// The direction of a piece of text from its first letter, as dir="auto" decides it.
const RTL_LETTER = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u;
function textDirection(text: string): "ltr" | "rtl" | null {
  const first = /\p{L}/u.exec(text);
  return first ? (RTL_LETTER.test(first[0]) ? "rtl" : "ltr") : null;
}

// Where a message's words run against the interface: when an Arabic message sits in an English chat (or the other
// way round) its time ends up at the starting corner, so the reactions move to the other one.
function reactionsAtEnd(m: Message, dir: "ltr" | "rtl"): boolean {
  const words = captionOf(m);
  const td = words ? textDirection(words) : null;
  return !!td && td !== dir;
}

// The ticks change in place: the clock gives way to one tick, drawn on with a little pop, then the second is drawn
// beside it; read turns them blue. A message already sent when the chat opens shows its ticks as they are.
function TickMark({ ticks, tone }: { ticks: Message["ticks"]; tone: "bubble" | "media" | "page" }) {
  const shape = ticks === "read" ? "delivered" : ticks;
  const [first] = useState(shape);
  return (
    <span className={cn("relative inline-grid size-[14px] place-items-center", tone === "bubble" && "[--read:var(--read-on-out)]", tone === "media" && "[--read:#7ab2ff]")}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={shape}
          data-shape={shape}
          className={cn("grid place-items-center", shape !== first && shape !== "sending" && "tick-draw")}
          initial={{ transform: "scale(0.55)", opacity: 0 }}
          animate={{ transform: "scale(1)", opacity: 1 }}
          exit={{ transform: "scale(0.3)", opacity: 0, transition: fadeFast }}
          transition={popSpring}
        >
          <Ticks ticks={ticks} className="size-[14px] transition-colors duration-500" />
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// A photo, an album or a clip sits in a thin frame of the bubble's colour, which carries the tail. Under it, the
// caption with the time and ticks at the end of its last line, or, without a caption, the time and ticks alone at
// the end of a slim line: the same place they have in every other bubble, and never on top of the picture.
function MediaFrame({ m, mine, tail, header, media, veil }: { m: Message; mine: boolean; tail: boolean; header: ReactNode; media: ReactNode; veil: ReactNode }) {
  const caption = captionOf(m);
  return (
    // As wide as the photo or video, so a long caption wraps under it instead of widening the bubble past it.
    // Flush with the bubble: the bubble clips the picture to its own corners, so nothing shows as a notch around it.
    <Bubble mine={mine} tail={tail} className="w-min overflow-hidden p-0">
      {header && <div className="px-2 pt-1 pb-0.5">{header}</div>}
      <div className="relative overflow-hidden">
        {media}
        {veil}
        {!caption && <Stamp m={m} mine={mine} onMedia />}
        <UploadSweep />
      </div>
      {caption ? (
        <p dir="auto" className="select-text min-w-full px-2 pt-1.5 pb-1 text-start text-(length:--msg-text,0.9375rem) leading-[1.42] [overflow-wrap:anywhere] whitespace-pre-wrap">
          {linkify(caption)}
          <Stamp m={m} mine={mine} inline />
        </p>
      ) : null}
    </Bubble>
  );
}

function Content({
  m,
  state,
  mine,
  tail,
  jumbo,
  onOpenMedia,
  onOpenContact,
  showName,
  senderName,
  senderTag,
}: {
  m: Message;
  state: State;
  mine: boolean;
  tail: boolean;
  jumbo: number;
  onOpenMedia: (items: ViewerItem[], index: number) => void;
  onOpenContact: (id: Id) => void;
  showName: boolean;
  senderName: string;
  senderTag?: string;
}) {
  const { t, lang } = useI18n();
  const quote = useContext(QuoteCtx);
  // Advanced chat privacy: a document in such a chat has no save button.
  const restricted = state.chats.find((c) => c.id === m.chatId)?.advancedPrivacy === true;
  if (m.kind === "system") return null;

  // Shared name, forwarded label, a status reply's card and a reply's quote sit above the body in every bubble kind.
  const hasHeader = showName || m.forwarded || !!m.meta.status || !!quote;
  const header = (
    <>
      {showName && (
        <p className="mb-0.5 flex min-w-0 items-baseline gap-1.5 text-[calc(var(--msg-text,0.9375rem)*0.87)] leading-[1.42]">
          <span className="min-w-0 shrink truncate font-semibold name-ink" style={{ "--nh": state.users[m.senderId]?.hue ?? 0 } as CSSProperties}>
            {senderName}
          </span>
          {/* The sender's member tag, quieter than the name, in its own direction. */}
          {senderTag && (
            <span data-member-tag dir="auto" className="min-w-0 max-w-[60%] shrink-[2] truncate font-medium text-muted-foreground">
              {senderTag}
            </span>
          )}
        </p>
      )}
      {m.forwarded &&
        (forwardedManyTimes(m) ? (
          <p data-forwarded="many" className="mb-0.5 flex items-center gap-1 text-[12px] font-medium italic opacity-75">
            <ForwardedManyIcon size={13} strokeWidth={2} className="rtl:-scale-x-100" /> {t("thread.forwardedMany")}
          </p>
        ) : (
          <p data-forwarded="once" className="mb-0.5 flex items-center gap-1 text-[12px] italic opacity-70">
            <Forward size={12} className="rtl:-scale-x-100" /> {t("thread.forwarded")}
          </p>
        ))}
      {m.meta.status && <StatusQuoteCard quote={m.meta.status} mine={mine} state={state} />}
      {quote && (
        <ReplyQuote quoted={quote.quoted} moment={typeof m.meta.replyAt === "number" ? m.meta.replyAt : undefined} part={typeof m.meta.replyItem === "number" ? m.meta.replyItem : undefined} mine={mine} bare={jumbo > 0 || m.kind === "sticker" || (m.kind === "video" && isVideoNote(m))} state={state} onJump={quote.onJump} />
      )}
    </>
  );

  // Encrypted here, but its key isn't on this browser (sent before it was linked, or not yet arrived).
  if (m.meta.undecryptable) {
    return (
      <Bubble mine={mine} tail={tail} className="px-3 pt-1.5 pb-1.5">
        <p dir="auto" className="text-[15px] leading-snug italic opacity-80">{t("thread.waiting")}</p>
        <AskAgain id={m.id} mine={mine} />
        <Stamp m={m} mine={mine} inline />
      </Bubble>
    );
  }

  switch (m.kind) {
    case "text": {
      // Words sent view once: a card to open them, once.
      if (m.meta.viewOnce) return <ViewOnceBubble m={m} state={state} mine={mine} tail={tail} header={hasHeader ? header : null} senderName={senderName} />;
      // A note that someone mentioned you in their status update, with View and Reshare while it lasts.
      if (m.meta.statusMention) {
        return (
          <Bubble mine={mine} tail={tail} className="w-[280px] max-w-full p-[3px]">
            {hasHeader && <div className="px-2 pt-1 pb-0.5">{header}</div>}
            <StatusMentionCard quote={m.meta.statusMention} mine={mine} state={state} />
            <div className="flex justify-end px-2 pt-[5px] pb-1">
              <Stamp m={m} mine={mine} />
            </div>
          </Bubble>
        );
      }
      const bill = billOf(m);
      if (bill)
        return (
          <Bubble mine={mine} tail={tail} className="w-[236px] max-w-full overflow-hidden p-0">
            <BillCard m={m} bill={bill} top={hasHeader ? <div className="pb-0.5">{header}</div> : undefined} stamp={<Stamp m={m} mine={mine} />} />
          </Bubble>
        );
      if (m.meta.paid && moneyIn(m, [m.senderId], true))
        return (
          <Bubble mine={mine} tail={tail} className="w-[236px] max-w-full overflow-hidden p-0">
            <PaidCard m={m} paid={m.meta.paid} top={hasHeader ? <div className="pb-0.5">{header}</div> : undefined} stamp={<Stamp m={m} mine={mine} />} />
          </Bubble>
        );
      // One to three emoji: large, with no bubble. The time and ticks sit at their bottom-end corner on the same small pill
      // as a sticker's, for the sender and the receiver alike (BareStamp).
      if (jumbo) {
        return (
          <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
            {hasHeader && <div className="mb-1 max-w-[260px]">{header}</div>}
            <div className="flex flex-col items-end">
              <p dir="auto" className={cn("emoji-text leading-[1.12] tracking-[0.02em]", JUMBO[jumbo])}>{m.body.trim()}</p>
              <BareStamp m={m} mine={mine} low />
            </div>
          </div>
        );
      }
      // The link card shows for people who have Link previews on. It sits at the top of the bubble, which
      // then keeps the card's width, and the words follow under it.
      // A plan's link is drawn as the plan itself, made here from the plan (no card is fetched for it: lib/e2e/flow.ts).
      const plan = planIn(m.body);
      const planAlone = !!plan && m.body.trim() === plan.link;
      const preview = !plan && m.meta.preview && state.settings.linkPreviews ? m.meta.preview : null;
      const translated = null;
      // A song's link on its own is the song's card, edge to edge.
      if (preview && isSong(preview.url) && preview.title && m.body.trim() === firstLink(m.body))
        return (
          <Bubble mine={mine} tail={tail} className="w-[262px] max-w-full overflow-hidden p-0">
            {hasHeader && <div className="dark bg-[#1a1917] px-3 pt-1.5 pb-1 text-white">{header}</div>}
            <SongLink preview={preview} stamp={<Stamp m={m} mine={mine} />} />
          </Bubble>
        );
      return (
        <Bubble mine={mine} tail={tail} className={cn("px-3 pt-1.5 pb-1.5", (preview || plan) && "w-[316px] max-w-full px-[3px] pt-[3px]", planAlone && "overflow-hidden p-0 pt-0 pb-0")}>
          {plan ? (
            <>
              {hasHeader && <div className="px-[9px] pt-[3px]">{header}</div>}
              {/* The link alone is the plan itself: the card is the bubble, edge to edge and cut by its corners, the time in its foot. */}
              <PlanCard id={plan.id} planKey={plan.key} mine={mine} chatId={m.chatId} className={planAlone ? cn("rounded-[inherit]", hasHeader && "rounded-t-none") : !hasHeader ? tailCorner(mine) : undefined} stamp={planAlone ? <Stamp m={m} mine={mine} /> : undefined} />
              {planAlone ? null : (
                <div className="px-[9px] pt-1.5">
                  <TextBody m={m} state={state} mine={mine} onOpenContact={onOpenContact} />
                  {translated}
                </div>
              )}
            </>
          ) : preview ? (
            <>
              {hasHeader && <div className="px-[9px] pt-[3px]">{header}</div>}
              {isSong(preview.url) && preview.title ? <SongLink preview={preview} className="overflow-hidden rounded-[15px]" /> : <LinkCard preview={preview} mine={mine} className={!hasHeader ? tailCorner(mine) : undefined} />}
              <div className="px-[9px] pt-1.5">
                <TextBody m={m} state={state} mine={mine} onOpenContact={onOpenContact} />
                {translated}
              </div>
            </>
          ) : (
            <>
              {header}
              <TextBody m={m} state={state} mine={mine} onOpenContact={onOpenContact} />
              {translated}
            </>
          )}
        </Bubble>
      );
    }

    case "image":
    case "album": {
      if (m.meta.viewOnce) return <ViewOnceBubble m={m} state={state} mine={mine} tail={tail} header={hasHeader ? header : null} senderName={senderName} />;
      const items = m.kind === "album" ? (m.meta.items ?? []) : m.meta.src ? [{ src: m.meta.src, w: m.meta.w ?? 4, h: m.meta.h ?? 3 } as AlbumItem] : [];
      const open = (i: number) => onOpenMedia(mediaItems(m, senderName, lang), i);
      return (
        <MediaFrame
          m={m}
          mine={mine}
          tail={tail}
          header={hasHeader ? header : null}
          media={
            <>
              <PhotoMedia m={m} items={items} mine={mine} onOpen={open} />
              {m.meta.gif && <GifBadge />}
              {/* Sent for the home screen (the app's widget shows it there). */}
              {m.meta.home && (
                <span role="img" aria-label={t("chats.home.tag")} title={t("chats.home.tag")} data-home-photo className="glass-clear pointer-events-none absolute start-[9px] top-[9px] z-[1] grid size-7 place-items-center rounded-full text-white">
                  <Smartphone size={15} strokeWidth={2} aria-hidden />
                </span>
              )}
            </>
          }
          veil={<UploadVeil label={m.kind === "album" && !m.meta.clips ? t("media.sending.photos", { count: items.length }) : undefined} />}
        />
      );
    }

    case "video": {
      if (m.meta.viewOnce) return <ViewOnceBubble m={m} state={state} mine={mine} tail={tail} header={hasHeader ? header : null} senderName={senderName} />;
      // A video message is round and stands on its own, with no bubble (video-note.tsx).
      if (isVideoNote(m)) return <VideoNoteBubble m={m} mine={mine} header={hasHeader ? header : null} stamp={<Stamp m={m} mine={mine} pill />} veil={<UploadVeil />} />;
      if (isGif(m)) return <MediaFrame m={m} mine={mine} tail={tail} header={hasHeader ? header : null} media={<GifClip m={m} mine={mine} onOpen={() => onOpenMedia(mediaItems(m, senderName, lang), 0)} />} veil={<UploadVeil />} />;
      return <MediaFrame m={m} mine={mine} tail={tail} header={hasHeader ? header : null} media={<VideoClip m={m} mine={mine} onOpen={() => onOpenMedia(mediaItems(m, senderName, lang), 0)} />} veil={<UploadVeil />} />;
    }

    case "document":
      return (
        <Bubble mine={mine} tail={tail} className="p-[3px]">
          {hasHeader && <div className="px-2 pt-1 pb-0.5">{header}</div>}
          <DocumentCard m={m} mine={mine} restricted={restricted} className={!hasHeader ? tailCorner(mine) : undefined} />
        </Bubble>
      );

    case "voice":
      if (m.meta.viewOnce) return <ViewOnceBubble m={m} state={state} mine={mine} tail={tail} header={hasHeader ? header : null} senderName={senderName} />;
      if (songIn(m))
        return (
          <Bubble mine={mine} tail={tail} className="w-[262px] max-w-full overflow-hidden p-0">
            {hasHeader && <div className="dark bg-[#1a1917] px-3 pt-1.5 pb-1 text-white">{header}</div>}
            <SongFile m={m} song={songIn(m)!} stamp={<Stamp m={m} mine={mine} />} />
          </Bubble>
        );
      return (
        <Bubble mine={mine} tail={tail} className="px-2.5 py-2">
          {hasHeader && <div className="px-0.5 pb-1.5">{header}</div>}
          <VoiceNote m={m} mine={mine} state={state} stamp={<Stamp m={m} mine={mine} />} />
        </Bubble>
      );

    case "contact":
      return <ContactCard m={m} state={state} mine={mine} tail={tail} header={hasHeader ? header : null} onMessage={onOpenContact} />;

    case "event":
      return (
        <Bubble mine={mine} tail={tail} className="px-3 pt-2.5 pb-1.5">
          {header}
          <EventCard m={m} state={state} stamp={<Stamp m={m} mine={mine} />} />
        </Bubble>
      );

    case "poll":
      return (
        <Bubble mine={mine} tail={tail} className="px-3 pt-2.5 pb-1.5">
          {header}
          <Poll m={m} mine={mine} state={state} stamp={<Stamp m={m} mine={mine} />} />
        </Bubble>
      );

    case "location":
      return <LocationBubble m={m} state={state} mine={mine} tail={tail} header={hasHeader ? header : null} />;

    case "sticker":
      if (isStickerPack(m)) return <StickerPackMessage m={m} mine={mine} tail={tail} header={hasHeader ? header : null} />;
      return <StickerMessage m={m} mine={mine} header={hasHeader ? header : null} />;

    case "product":
      return <ProductMessage m={m} mine={mine} tail={tail} header={hasHeader ? header : null} />;

    default:
      return null;
  }
}

// A catalogue item a business sent (meta.product, lib/business.ts): its picture, name, price and a line of its description,
// the time under it, then View, and for the customer Ask about this, which puts the item over the box as a reply's quote is.
// The card is read from the sealed message, so it stays as it was sent however the catalogue changes.
function ProductMessage({ m, mine, tail, header }: { m: Message; mine: boolean; tail: boolean; header: ReactNode }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const card = readProductCard(m.meta.product);
  if (!card) {
    return (
      <Bubble mine={mine} tail={tail} className="px-3 pt-2 pb-1.5">
        {header}
        <p className="flex items-center gap-2 py-1 text-[14px] opacity-75">
          <ShoppingBag size={16} aria-hidden /> {t("thread.preview.product")}
        </p>
        <div className="flex justify-end"><Stamp m={m} mine={mine} /></div>
      </Bubble>
    );
  }
  const shown = shownFromCard(card);
  const action = cn(
    "flex h-11 items-center justify-center gap-1.5 text-[14px] font-semibold transition-colors",
    mine ? "hover:bg-(--bubble-out-wash)/[0.06] active:bg-(--bubble-out-wash)/10" : "hover:bg-foreground/[0.065] active:bg-foreground/[0.1]",
  );
  return (
    <Bubble mine={mine} tail={tail} className="w-[264px] max-w-full overflow-hidden p-[3px] pb-0">
      {header && <div className="px-2 pt-1 pb-0.5">{header}</div>}
      <button
        type="button"
        data-product-card={card.name}
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        className={cn("block w-full overflow-hidden rounded-(--bubble-inner-radius) text-start", mine ? "bg-(--bubble-out-wash)/[0.08]" : "bg-foreground/[0.045]", !header && tailCorner(mine))}
      >
        {card.photo && <ItemPicture src={card.photo} className="aspect-[4/3] w-full" iconSize={34} />}
        <span className="flex items-start gap-3 px-3 pt-2.5 pb-3">
          {!card.photo && <ItemPicture className="size-12 shrink-0 rounded-[12px]" iconSize={20} />}
          <span className="min-w-0 flex-1">
            <span dir="auto" className="line-clamp-2 text-[15px] leading-snug font-semibold">{card.name}</span>
            <PriceText price={card.price} currency={card.currency} className="mt-0.5 block text-[14px] font-semibold tabular-nums opacity-90" />
            {card.description && <span dir="auto" className="mt-1 line-clamp-2 text-[12.5px] leading-snug opacity-75">{card.description}</span>}
          </span>
        </span>
      </button>
      <div className="flex justify-end px-2 pt-[5px] pb-1.5"><Stamp m={m} mine={mine} /></div>
      <div className={cn("-mx-[3px] grid border-t border-current/[0.12]", mine ? "grid-cols-1" : "grid-cols-2")}>
        <button type="button" onClick={(e) => { e.stopPropagation(); setOpen(true); }} className={action}>
          {t("thread.business.product.view")}
        </button>
        {!mine && (
          <button type="button" data-ask-about onClick={(e) => { e.stopPropagation(); setAsk(m.chatId, card); }} className={cn(action, "border-s border-current/[0.12]")}>
            <MessageCircle size={16} strokeWidth={1.9} aria-hidden />
            {t("info.business.item.ask")}
          </button>
        )}
      </div>
      {/* The sheet is drawn elsewhere on the page, but its taps still reach this bubble's handlers through React: kept here. */}
      <div onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
        <ItemSheet
          item={open ? shown : null}
          onClose={() => setOpen(false)}
          onAsk={
            mine
              ? undefined
              : () => {
                  setOpen(false);
                  setAsk(m.chatId, card);
                }
          }
        />
      </div>
    </Bubble>
  );
}

// The item a customer asked about, above their words, drawn as a reply's quote is (ReplyQuote): its picture, name and
// price in a small bubble, with the thread line into the message. A tap opens the item.
function ProductQuote({ card, mine, own }: { card: ProductCard; mine: boolean; own: boolean }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const price = card.price === null ? t("info.business.item.noPrice") : formatPrice(card.price, card.currency, locale);
  return (
    <div data-reply data-product-quote={card.name} className={cn("relative flex w-full min-w-0 pb-[5px]", mine ? "justify-end pe-[22px]" : "justify-start ps-[22px]")}>
      <button
        type="button"
        data-quote
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={t("info.business.item.open", { name: card.name })}
        className={cn(
          "relative flex max-w-[260px] min-w-0 items-center gap-2.5 rounded-[16px] py-[7px] ps-3 text-start opacity-[0.86] shadow-[0_1px_1px_rgb(31_29_26/0.07)] transition-[opacity,transform] duration-150 hover:opacity-100 active:scale-[0.98] dark:shadow-[0_1px_1px_rgb(0_0_0/0.25)]",
          own ? "bg-(--bubble-out) text-(--bubble-out-text)" : "bg-(--bubble-in) text-foreground ring-1 ring-foreground/[0.05] ring-inset",
          card.photo ? "pe-[7px]" : "pe-3",
        )}
      >
        <span className="min-w-0 flex-1" aria-hidden>
          <span className={cn("flex items-center gap-1 truncate text-[12px] leading-4 font-semibold", own ? "opacity-75" : "text-muted-foreground")}>
            <ShoppingBag size={11} className="shrink-0" /> <span className="truncate">{t("thread.business.asking")}</span>
          </span>
          <span dir="auto" className={cn("block truncate text-[13px] leading-[18px] font-medium", own ? "opacity-90" : "text-foreground/85")}>{card.name}</span>
          <span className={cn("block truncate text-[12px] leading-4 tabular-nums", own ? "opacity-75" : "text-muted-foreground")}>{price}</span>
        </span>
        {card.photo && <ItemPicture src={card.photo} className="size-11 shrink-0 rounded-[10px]" iconSize={16} />}
      </button>
      <span
        aria-hidden
        data-reply-line
        className={cn(
          "pointer-events-none absolute top-[calc(50%-2.5px)] -bottom-1 w-3 border-t-[1.5px] border-foreground/25",
          mine ? "end-[10px] rounded-se-[11px] border-e-[1.5px]" : "start-[10px] rounded-ss-[11px] border-s-[1.5px]",
        )}
      />
      <div onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
        <ItemSheet item={open ? shownFromCard(card) : null} onClose={() => setOpen(false)} />
      </div>
    </div>
  );
}

// A sticker stands on its own, as in WhatsApp and Telegram: no bubble and no tile, about 140 pixels on a phone, with its
// time on a small pill at its foot. A built-in one plays while it's on screen (sticker-art.tsx). One from before the
// animated packs shows as the built-in sticker of the same emoji, or as the emoji itself when there isn't one. One of
// the sender's own shows its upload's progress over it while it goes.
function StickerMessage({ m, mine, header }: { m: Message; mine: boolean; header: ReactNode }) {
  const { t } = useI18n();
  const out = useOutgoing();
  const look = stickerLook(m.meta);
  const alt = look?.kind === "pack" || look?.kind === "plus" ? stickerName(look.sticker, t) : t("thread.preview.sticker");
  return (
    <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
      {header && <div className="mb-1 max-w-[260px]">{header}</div>}
      <div className="flex flex-col items-end">
      {/* A Plus sticker plays in its place like any other: it no longer grows over the whole chat when it arrives or is
          tapped (a tap by mistake set it off again). */}
      <div className="relative size-[140px] md:size-[156px]" data-sticker-message={look?.kind ?? "none"}>
        {look ? (
          <StickerArt look={look} alt={alt} className={cn(out?.error && "opacity-60")} />
        ) : (
          <span className="grid size-full place-items-center rounded-[28px] border border-dashed border-foreground/15 text-[13px] text-muted-foreground">{alt}</span>
        )}
        {out && (ringState(out) || out.error) && (
          <span className="absolute inset-0 grid place-items-center" onClick={(e) => e.stopPropagation()}>
            <OutgoingControl />
          </span>
        )}
      </div>
      <BareStamp m={m} mine={mine} />
      </div>
    </div>
  );
}

// The time and ticks of a message with no bubble (a sticker, one to three emoji): one small pill at the end corner under the
// art, tucked a little into it, in the same place for every such message and on both sides of the chat, as a text bubble
// keeps its time at its own end corner.
// Large emoji are smaller than a sticker: under them it tucks in only a little, so as not to stand on them.
function BareStamp({ m, mine, low }: { m: Message; mine: boolean; low?: boolean }) {
  return (
    <span data-bare-stamp className={cn("relative z-[1] me-0.5 flex", low ? "-mt-0.5" : "-mt-2.5")}>
      <Stamp m={m} mine={mine} soft />
    </span>
  );
}

// The picture a reply's quote shows for a sticker: a built-in or Plus one's first frame, the sender's own picture, or a pack's
// first sticker. A clip sticker has no picture to show.
function stickerThumb(m: Message): string | null {
  if (isStickerPack(m)) return m.meta.stickerPack?.clips?.includes(0) ? null : (m.meta.items?.[0]?.src ?? null);
  const look = stickerLook(m.meta);
  return look?.kind === "pack" || look?.kind === "plus" ? stickerSrc(look.sticker.id, true) : look?.kind === "custom" && !look.clip ? look.src : null;
}

// A pack of stickers sent together (lib/gifs.ts, isStickerPack), as a card: its first six stickers, its name and how many,
// and Add to your stickers, which keeps them all on this device (lib/sticker-store.ts, addPack); they then show in the
// Stickers tab under the pack's name. Its stickers load as photos do (auto-download), so a stranger's waits for a tap.
function StickerPackMessage({ m, mine, tail, header }: { m: Message; mine: boolean; tail: boolean; header: ReactNode }) {
  const { t } = useI18n();
  const { toast } = useApp();
  const gate = useMediaGate(m, mine, "photos");
  const out = useOutgoing();
  const added = useSyncExternalStore(subscribeShelf, () => packAddedFrom(m.id), () => false);
  const [adding, setAdding] = useState(false);
  const items = m.meta.items ?? [];
  const pack = m.meta.stickerPack ?? { name: "" };
  const clips = new Set(pack.clips ?? []);
  const anim = new Set(pack.anim ?? []);
  const add = async () => {
    if (!gate.show) return gate.load();
    setAdding(true);
    const ok = await addPack(m.id, pack.name, items.map((i) => i.src));
    setAdding(false);
    toast(ok ? t("thread.stickerPack.added") : t("thread.stickerPack.addFailed"));
  };
  return (
    <Bubble mine={mine} tail={tail} className="w-[260px] max-w-full p-[3px]">
      {header && <div className="px-2 pt-1 pb-0.5">{header}</div>}
      <div className={cn("rounded-[calc(var(--bubble-radius)-3px)] bg-foreground/[0.045] p-2", !header && tailCorner(mine))} data-sticker-pack-card={items.length}>
        <div className="relative grid grid-cols-3 gap-1">
          {items.slice(0, 6).map((it, i) => (
            <span key={i} className="relative aspect-square">
              {gate.show ? <OwnSticker src={it.src} clip={clips.has(i)} anim={anim.has(i)} alt="" /> : <span className="block size-full rounded-[16px] bg-foreground/[0.07]" />}
            </span>
          ))}
          <UploadVeil />
        </div>
        <div className="mt-2 flex items-end gap-2 px-1">
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] leading-tight font-semibold" dir="auto">{pack.name || t("thread.preview.stickerPack")}</p>
            <p className="mt-0.5 text-[12px] text-muted-foreground">{t("thread.stickerPack.count", { count: items.length })}</p>
          </div>
          <Stamp m={m} mine={mine} />
        </div>
        {!mine && !out && (
          <button
            type="button"
            onClick={() => void add()}
            disabled={adding || added}
            data-sticker-pack-add
            className={cn(
              "hit-area relative mt-2.5 flex h-10 w-full items-center justify-center gap-2 rounded-full text-[14px] font-medium transition-[transform,opacity] active:scale-[0.96] disabled:active:scale-100",
              added ? "bg-foreground/[0.06] text-muted-foreground" : "metal",
            )}
          >
            {adding ? <Loader2 size={16} className="animate-spin" /> : added ? <Check size={16} strokeWidth={2.4} /> : <Plus size={16} strokeWidth={2.2} />}
            {added ? t("thread.stickerPack.addedButton") : gate.show ? t("thread.stickerPack.add") : t("thread.stickerPack.show")}
          </button>
        )}
      </div>
    </Bubble>
  );
}

// "GIF" in the corner of a GIF, as WhatsApp marks one.
function GifBadge() {
  const { t } = useI18n();
  return (
    <span aria-hidden data-gif-badge className="pointer-events-none absolute start-1.5 top-1.5 z-[2] rounded-[6px] bg-black/45 px-1.5 py-[3px] text-[10.5px] leading-none font-bold tracking-[0.06em] text-white backdrop-blur-sm">
      {t("thread.preview.gif")}
    </span>
  );
}

// A GIF in a chat: a silent clip that loops while it's on screen, marked GIF, as WhatsApp shows one. It loads as a photo
// does (auto-download's Photos), shows its tiny picture blurred until it has, and stays on its first frame under reduced
// motion or power saving. A tap opens it in the viewer, still looping and silent.
function GifClip({ m, mine, onOpen }: { m: Message; mine: boolean; onOpen: () => void }) {
  const { t, format } = useI18n();
  const gate = useMediaGate(m, mine, "photos");
  const id = mediaIdOf(m.meta.src);
  const bytes = useMediaSize(id ? [id] : []);
  const [nearRef, near] = useNearScreen<HTMLDivElement>();
  const reduce = useReduceMotion();
  const { powerSave, settings } = usePrefs();
  const still = reduce || powerSave || settings.reduceMotion;
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const progress = useDownloadProgress(gate.show && !ready ? id : undefined);
  const ring = useFinishingRing(progress, ready);
  const supply = useFileSupply(id);
  const size = fitPhoto(m.meta.w ?? 4, m.meta.h ?? 3);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (near && !still) void v.play().catch(() => {});
    else v.pause();
  }, [near, still, gate.show]);
  if (!gate.show) {
    return (
      <MediaPlaceholder
        label={t("thread.preview.gif")}
        aria={t("media.loadGif")}
        size={size}
        bytes={bytes}
        quiet={!gate.ready}
        onLoad={gate.load}
        note={gate.stranger ? t("media.notContact") : undefined}
        backdrop={m.meta.thumb ? <BlurThumb src={m.meta.thumb} /> : null}
        pill={bytes ? format.bytes(bytes) : t("thread.preview.gif")}
        overlay={<GifBadge />}
      />
    );
  }
  return (
    <div ref={nearRef} className="relative max-w-full" style={size} data-gif-message>
      <button type="button" onClick={onOpen} aria-label={t("media.openGif")} className="relative block size-full overflow-hidden bg-foreground/[0.08]">
        {m.meta.thumb && !ready && <BlurThumb src={m.meta.thumb} />}
        <video
          ref={video}
          src={m.meta.src ? supplySrc(m.meta.src, id) : m.meta.src}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onLoadedData={() => setReady(true)}
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={retrySealed}
          data-playing={playing ? "" : undefined}
          className={cn("absolute inset-0 size-full object-cover transition-opacity duration-200", ready ? "opacity-100" : "opacity-0")}
        />
        {ring && (
          <span className="pointer-events-none absolute inset-0 z-[2] grid place-items-center">
            <DownloadRing value={ring.value} leaving={ring.leaving} />
          </span>
        )}
        {supply.waiting && !ready && <FromChat />}
      </button>
      <GifBadge />
    </div>
  );
}

// A photo tile at its natural shape, capped to a comfortable size.
function fitPhoto(w: number, h: number) {
  const ratio = w > 0 && h > 0 ? w / h : 4 / 3;
  let width = PHOTO_MAX_W;
  let height = width / ratio;
  if (height > PHOTO_MAX_H) {
    height = PHOTO_MAX_H;
    width = height * ratio;
  }
  return { width: Math.round(Math.max(120, width)), height: Math.round(Math.max(90, height)) };
}

// A photo or album, or, when auto-download holds it back, a placeholder of the same size until tapped: its tiny pictures
// blurred (sealed in the message, so nothing is downloaded for them), and how big it is.
function PhotoMedia({ m, items, mine, onOpen }: { m: Message; items: AlbumItem[]; mine: boolean; onOpen: (index: number) => void }) {
  const gate = useMediaGate(m, mine, "photos");
  const { t, format } = useI18n();
  const ids = items.map((i) => mediaIdOf(i.src)).filter((x): x is string => !!x);
  const bytes = useMediaSize(gate.show ? [] : ids);
  const thumbs = m.kind === "album" ? m.meta.thumbs : m.meta.thumb ? [m.meta.thumb] : undefined;
  if (items.length === 0) {
    return <div className="grid h-[120px] w-[260px] place-items-center text-muted-foreground"><span className="text-[13px]">{t("media.photoUnavailable")}</span></div>;
  }
  if (!gate.show) {
    const n = items.length;
    const size = n === 1 ? fitPhoto(items[0].w, items[0].h) : { width: 272, height: n === 2 ? 136 : n === 3 ? 204 : 272 };
    const label = n === 1 ? t("thread.preview.photo") : t("thread.preview.photos", { count: n });
    return (
      <MediaPlaceholder
        label={label}
        aria={n === 1 ? t("media.loadPhoto") : t("media.loadPhotos", { count: n })}
        size={size}
        bytes={bytes}
        quiet={!gate.ready}
        onLoad={gate.load}
        note={gate.stranger ? t("media.notContact") : undefined}
        backdrop={thumbs?.length ? n === 1 ? <BlurThumb src={thumbs[0]} /> : <AlbumBlur items={items} thumbs={thumbs} /> : null}
        pill={bytes ? (n === 1 ? format.bytes(bytes) : t("media.photosSize", { count: n, size: format.bytes(bytes) })) : label}
      />
    );
  }
  return items.length === 1 ? (
    <Photo item={items[0]} thumb={thumbs?.[0]} layoutKey={`${m.id}-0`} motion={typeof m.meta.motionClip === "string"} onOpen={() => onOpen(0)} />
  ) : (
    <Album items={items} clips={m.meta.clips} thumbs={thumbs} layoutKey={m.id} mine={mine} onOpen={onOpen} />
  );
}

const MEDIA_SRC = /^\/media\/([A-Za-z0-9_-]{8,64})$/;
const mediaIdOf = (src: string | undefined) => MEDIA_SRC.exec(src ?? "")?.[1];

// An album that waits: the same grid as the album, each of its first four tiles its own blurred tiny picture.
function AlbumBlur({ items, thumbs }: { items: AlbumItem[]; thumbs: string[] }) {
  const n = items.length;
  const grid = n === 2 ? "grid-cols-2 grid-rows-1" : "grid-cols-2 grid-rows-2";
  return (
    <span aria-hidden className={cn("absolute inset-0 grid gap-[3px] overflow-hidden", grid)}>
      {items.slice(0, 4).map((_, i) => (
        <span key={i} className={cn("relative min-h-0 overflow-hidden bg-foreground/[0.08]", n === 3 && i === 0 && "row-span-2")}>
          {thumbs[i] && <BlurThumb src={thumbs[i]} />}
        </span>
      ))}
    </span>
  );
}

// Stands in for a photo, an album or a video that auto-download didn't load. One tap loads it. With its tiny picture it
// shows that, blurred, and a pill with its size; older messages, sent without one, show a soft pattern instead. `note`
// says why it waits when that isn't the lists in Settings: it is from someone who isn't your contact.
function MediaPlaceholder({
  label,
  aria,
  size,
  bytes,
  quiet,
  backdrop,
  pill,
  onLoad,
  overlay,
  note,
}: {
  label: string;
  aria: string;
  size: { width: number; height: number };
  bytes?: number | null;
  // Before this browser knows whether it loads by itself: no button words, so nothing flashes when it does.
  quiet?: boolean;
  backdrop?: ReactNode;
  pill?: string;
  onLoad: () => void;
  overlay?: ReactNode;
  note?: string;
}) {
  const { t, format } = useI18n();
  return (
    <button
      type="button"
      onClick={onLoad}
      aria-label={aria}
      data-media-placeholder
      data-media-size={bytes ?? undefined}
      className="group/load relative grid max-w-full place-items-center overflow-hidden bg-(--bubble-in) text-foreground"
      style={size}
    >
      {backdrop ? (
        <>
          {backdrop}
          <span aria-hidden className="absolute inset-0 bg-black/[0.08]" />
          {!quiet && (
            <span className="relative flex max-w-full flex-col items-center gap-1.5 px-3">
              <DownloadPill text={pill ?? label} className="relative" />
              {note && (
                <span data-media-why className="max-w-full truncate rounded-full glass-clear px-2.5 py-0.5 text-[11px] font-medium text-white">
                  {note}
                </span>
              )}
            </span>
          )}
        </>
      ) : (
        <>
          <span
            aria-hidden
            className="absolute inset-0"
            style={{ backgroundImage: "repeating-linear-gradient(135deg, transparent 0 11px, color-mix(in oklab, var(--foreground) 5%, transparent) 11px 22px)" }}
          />
          {!quiet && (
            <span className="relative flex flex-col items-center gap-2 px-4 text-center">
              <span className="metal grid size-12 place-items-center rounded-full transition-transform duration-200 group-hover/load:scale-105 group-active/load:scale-95">
                <Download size={20} strokeWidth={1.9} />
              </span>
              <span className="text-[13.5px] font-semibold">{label}</span>
              <span className="text-[11.5px] text-muted-foreground">{bytes ? t("media.tapToLoadSize", { size: format.bytes(bytes) }) : t("media.tapToLoad")}</span>
              {note && <span data-media-why className="text-[11.5px] font-medium text-foreground/70">{note}</span>}
            </span>
          )}
        </>
      )}
      {overlay}
    </button>
  );
}

// A picture coming in: its tiny picture blurred until the picture itself has loaded, which then fades in over it, with
// the download's ring while the service worker fetches it. One that opens at once from this device just shows.
const shownAt = new WeakMap<HTMLImageElement, number>();
function useBlurUp() {
  const [loaded, setLoaded] = useState(false);
  const [fade, setFade] = useState(false);
  // Called as the picture is put on the page: one that is already there (from memory) counts as loaded at once.
  const attach = (el: HTMLImageElement | null) => {
    if (!el) return;
    if (!shownAt.has(el)) shownAt.set(el, performance.now());
    if (el.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
  };
  const onLoad = (e: { currentTarget: HTMLImageElement }) => {
    setFade(performance.now() - (shownAt.get(e.currentTarget) ?? 0) > 90);
    setLoaded(true);
  };
  return { loaded, fade, attach, onLoad };
}

function Photo({ item, thumb, layoutKey, motion = false, onOpen }: { item: AlbumItem; thumb?: string; layoutKey: string; motion?: boolean; onOpen: () => void }) {
  const size = fitPhoto(item.w, item.h);
  const { t } = useI18n();
  const { loaded: upLoaded, fade: upFade, attach: upAttach, onLoad: upOnLoad } = useBlurUp();
  const id = mediaIdOf(item.src);
  const progress = useDownloadProgress(upLoaded ? undefined : id);
  const ring = useFinishingRing(progress, upLoaded);
  // A photo whose copy on the server has gone comes back from a device in the chat (lib/file-supply.ts), at a fresh address.
  const supply = useFileSupply(id);
  // Under power saving a GIF shows its first frame (still-frame.ts); the viewer still plays it.
  const { powerSave } = usePrefs();
  const shown = useStillSrc(supplySrc(item.src, id), powerSave);
  return (
    <button
      type="button"
      onClick={onOpen}
      data-photo={layoutKey}
      aria-label={t("media.openPhoto")}
      className="relative block max-w-full overflow-hidden bg-foreground/[0.08]"
      style={size}
    >
      {shown && (
        // The viewer flies the photo out of this tile itself (viewer.tsx), so the tile is a plain picture.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={upAttach}
          src={shown}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={upOnLoad}
          onError={retrySealedImage}
          data-still={shown !== item.src ? "" : undefined}
          className={cn("absolute inset-0 z-[1] size-full object-cover", upFade && "transition-opacity duration-200 ease-out", thumb && !upLoaded && "opacity-0")}
        />
      )}
      {/* After the picture, so the picture is the bubble's image; drawn under it until it has come in. */}
      {thumb && !upLoaded && <BlurThumb src={thumb} />}
      {/* A motion photo carries its mark in the corner, as the Photos app does; the viewer plays its clip. */}
      {motion && (
        <span data-motion-mark className="absolute start-2 top-2 z-[2] grid size-6 place-items-center rounded-full glass-clear text-white">
          <MotionGlyph size={15} />
        </span>
      )}
      {ring && (
        <span className="pointer-events-none absolute inset-0 z-[2] grid place-items-center">
          <DownloadRing value={ring.value} leaving={ring.leaving} />
        </span>
      )}
      {supply.waiting && !upLoaded && <FromChat />}
    </button>
  );
}

// On a photo, clip or file whose copy on the server has gone, while a device in the chat that kept it sends it back
// (lib/file-supply.ts). It opens by itself when it comes. `compact`: an album's tile, too small for the words, which stay for
// screen readers.
function FromChat({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  return (
    <span
      role="status"
      data-from-chat
      className={cn(
        "absolute z-[3] flex items-center justify-center gap-1.5 rounded-full glass-clear text-white",
        // In the middle of the picture, where a download's ring would be, clear of the time in its corner.
        compact ? "end-1.5 bottom-1.5 size-6" : "inset-0 m-auto h-fit w-fit max-w-[calc(100%-1.5rem)] px-3 py-1.5 text-[12px] leading-tight",
      )}
    >
      <span aria-hidden className="size-3 shrink-0 rounded-full border-[1.5px] border-white/35 border-t-white motion-safe:animate-spin" />
      <span className={compact ? "sr-only" : "truncate"}>{t("media.fromChat")}</span>
    </span>
  );
}

function AlbumTile({ it, thumb }: { it: AlbumItem; thumb?: string }) {
  const { loaded: upLoaded, fade: upFade, attach: upAttach, onLoad: upOnLoad } = useBlurUp();
  const { powerSave } = usePrefs();
  const tileId = mediaIdOf(it.src);
  const supply = useFileSupply(tileId);
  const shown = useStillSrc(supplySrc(it.src, tileId), powerSave);
  return (
    <>
      {shown && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={upAttach}
          src={shown}
          alt=""
          loading="lazy"
          decoding="async"
          onLoad={upOnLoad}
          onError={retrySealedImage}
          data-still={shown !== it.src ? "" : undefined}
          className={cn("absolute inset-0 z-[1] size-full object-cover", upFade && "transition-opacity duration-200 ease-out", thumb && !upLoaded && "opacity-0")}
        />
      )}
      {thumb && !upLoaded && <BlurThumb src={thumb} />}
      {supply.waiting && !upLoaded && <FromChat compact />}
    </>
  );
}

// Over a video's still among photos: the play mark, and how long it is at the corner.
function ClipMark({ seconds }: { seconds?: number }) {
  const s = Math.max(1, Math.round(seconds ?? 0));
  return (
    <span data-album-clip aria-hidden className="absolute inset-0 z-[2] grid place-items-center">
      <span className="grid size-10 place-items-center rounded-full bg-black/45 text-white">
        <Play size={18} fill="currentColor" strokeWidth={0} className="ms-0.5" />
      </span>
      <span className="absolute start-1.5 bottom-1.5 flex items-center gap-1 rounded-[8px] bg-black/50 px-1.5 py-0.5 text-[12px] font-medium text-white tabular-nums" dir="ltr">
        <Video size={12} strokeWidth={2} />
        {seconds ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : null}
      </span>
    </span>
  );
}

// Two to a hundred photos: a grid like the one in the chat list. The fourth tile says how many are left.
function Album({ items, clips, thumbs, layoutKey, mine, onOpen }: { items: AlbumItem[]; clips?: AlbumClip[]; thumbs?: string[]; layoutKey: string; mine: boolean; onOpen: (index: number) => void }) {
  const { t, format } = useI18n();
  const n = items.length;
  const more = n - 4;
  const grid =
    n === 2 ? "grid-cols-2 grid-rows-1 aspect-[2/1]" : n === 3 ? "grid-cols-2 grid-rows-2 aspect-[4/3]" : "grid-cols-2 grid-rows-2 aspect-square";
  // The gaps between tiles take the bubble's colour, so the grid reads as one piece.
  return (
    <div className={cn("grid w-[272px] max-w-full gap-[3px] overflow-hidden", grid, mine ? "bg-(--bubble-out)" : "bg-(--bubble-in)")}>
      {items.slice(0, 4).map((it, i) => (
        <button
          key={`${layoutKey}-${i}`}
          type="button"
          onClick={() => onOpen(i)}
          data-photo={`${layoutKey}-${i}`}
          aria-label={t("media.openPhotoOf", { index: i + 1, count: n })}
          className={cn("relative min-h-0 overflow-hidden bg-foreground/[0.08]", n === 3 && i === 0 && "row-span-2")}
        >
          <AlbumTile it={it} thumb={thumbs?.[i]} />
          {!(i === 3 && more > 0) && clips?.some((c) => c.i === i) && <ClipMark seconds={clips.find((c) => c.i === i)?.duration} />}
          {i === 3 && more > 0 && (
            <span className="absolute inset-0 z-[2] grid place-items-center bg-black/50 text-[24px] font-semibold text-white" dir="ltr">+{format.number(more)}</span>
          )}
        </button>
      ))}
    </div>
  );
}

// A video shows its still frame and plays in place when tapped. One that auto-download allows, or that was tapped to
// download, is also read through once in the background (lib/media-cache.ts), so it plays at once and without a network
// later; a small ring at its top corner shows how far that has got, and a tap on the ring stops it.
function VideoClip({ m, mine, overlay, onOpen }: { m: Message; mine: boolean; overlay?: ReactNode; onOpen?: () => void }) {
  const { t, format } = useI18n();
  const [playing, setPlaying] = useState(false);
  const gate = useMediaGate(m, mine, "videos");
  const out = useOutgoing();
  const id = mediaIdOf(m.meta.src);
  const bytes = useMediaSize(id ? [id] : []);
  const kept = !!id && isOnDevice(id);
  const [nearRef, near] = useNearScreen<HTMLDivElement>();
  usePrefetch(m.meta.src, gate.show && near && !out && !m.meta.viewOnce, kept);
  const progress = useDownloadProgress(gate.show && !playing ? id : undefined);
  const { loaded: upLoaded, fade: upFade, attach: upAttach, onLoad: upOnLoad } = useBlurUp();
  const posterId = mediaIdOf(m.meta.poster);
  const supply = useFileSupply(id);
  const posterSupply = useFileSupply(posterId);
  const w = m.meta.w ?? 16;
  const h = m.meta.h ?? 9;
  const size = fitPhoto(w, h);
  const duration = m.meta.duration ? (
    <span dir="ltr" className="absolute start-1.5 bottom-1.5 flex h-6 items-center gap-1 rounded-full glass-clear px-2 text-[11px] font-medium text-white tabular-nums">
      <Video size={12} strokeWidth={2} />
      {format.callDuration(Math.round(m.meta.duration))}
    </span>
  ) : null;
  if (!gate.show) {
    const label = m.meta.duration ? t("media.videoLength", { length: format.callDuration(Math.round(m.meta.duration)) }) : t("thread.preview.video");
    return (
      <MediaPlaceholder
        label={label}
        aria={t("media.loadVideo")}
        size={size}
        bytes={bytes}
        quiet={!gate.ready}
        onLoad={gate.load}
        note={gate.stranger ? t("media.notContact") : undefined}
        backdrop={m.meta.thumb ? <BlurThumb src={m.meta.thumb} /> : null}
        pill={bytes ? format.bytes(bytes) : t("thread.preview.video")}
        overlay={
          <>
            {m.meta.thumb && duration}
            {overlay}
          </>
        }
      />
    );
  }
  if (playing && m.meta.src) {
    return (
      <video
        src={supplySrc(m.meta.src, id)}
        poster={m.meta.poster ? supplySrc(m.meta.poster, posterId) : m.meta.poster}
        controls
        autoPlay
        playsInline
        preload="metadata"
        onError={retrySealed}
        className="block max-w-full bg-black"
        style={size}
      />
    );
  }
  return (
    <div ref={nearRef} className="relative max-w-full" style={size}>
    <button type="button" onClick={() => (onOpen ? onOpen() : setPlaying(true))} aria-label={t("media.playVideo")} className="group/video relative block size-full overflow-hidden bg-black">
      {m.meta.thumb && !upLoaded && <BlurThumb src={m.meta.thumb} />}
      {m.meta.poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={upAttach}
          src={supplySrc(m.meta.poster, posterId)}
          alt=""
          onLoad={upOnLoad}
          onError={retrySealedImage}
          className={cn("absolute inset-0 size-full object-cover", upFade && "transition-opacity duration-200 ease-out", m.meta.thumb && !upLoaded && "opacity-0")}
          loading="lazy"
          decoding="async"
        />
      ) : (
        !m.meta.thumb && <span className="absolute inset-0 grid place-items-center text-white/70"><Video size={36} strokeWidth={1.4} /></span>
      )}
      {/* While it is being sent, the upload's ring takes the play button's place. */}
      {!out && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-[52px] place-items-center rounded-full glass-clear text-white shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)] ring-1 ring-white/25 transition-transform duration-200 group-hover/video:scale-105 group-active/video:scale-95">
            <Play size={22} fill="currentColor" className="ml-0.5" />
          </span>
        </span>
      )}
      {duration}
      {overlay}
      {(supply.waiting || posterSupply.waiting) && <FromChat />}
    </button>
      {progress && progress.total > 0 && !out && (
        <span className="absolute end-1.5 top-1.5 flex h-7 items-center gap-1.5 rounded-full glass-clear ps-0.5 pe-2.5 text-[11px] font-medium text-white tabular-nums" data-video-download>
          <DownloadRing value={progress.loaded / progress.total} size={24} className="bg-transparent ring-0 backdrop-blur-none" onCancel={m.meta.src ? () => cancelPrefetch(m.meta.src!) : undefined} />
          <span dir="ltr">{format.bytes(progress.loaded)} / {format.bytes(progress.total)}</span>
        </span>
      )}
    </div>
  );
}

// A reply to a status update carries a small picture of it: whose update, its words or caption, and a thumbnail.
// It stays after the update itself has gone.
// The little picture of a status update a quote, an answer or a mention note shows: its words on its colour, its picture, or a
// voice update's microphone on its colour.
function StatusQuoteThumb({ quote, className }: { quote: StatusQuote; className?: string }) {
  const coloured = quote.kind === "text" || quote.kind === "voice";
  const light = coloured && isLightStatus(quote.bg);
  const Icon = quote.kind === "video" ? Video : quote.kind === "photo" ? Camera : quote.kind === "voice" ? Mic : null;
  return (
    <span
      aria-hidden
      className={cn("relative grid shrink-0 place-items-center overflow-hidden px-1 text-center text-[7.5px] leading-[1.15] font-bold", light ? "text-[#1d1b18]" : "text-white", className)}
      style={{ background: coloured ? statusBackground(quote.bg) : "#12110f" }}
    >
      {quote.kind === "text" ? (
        <span className="line-clamp-4 [overflow-wrap:anywhere]">{quote.text}</span>
      ) : quote.thumb ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={revealWhenLoaded} src={quote.thumb} alt="" className="absolute inset-0 size-full object-cover" />
          {quote.kind === "video" && <Play size={14} fill="currentColor" className="relative drop-shadow-[0_1px_3px_rgb(0_0_0/0.6)]" />}
        </>
      ) : (
        Icon && <Icon size={16} />
      )}
    </span>
  );
}

function StatusQuoteCard({ quote, mine, state }: { quote: StatusQuote; mine: boolean; state: State }) {
  const { t } = useI18n();
  const owner = quote.ownerId === state.me.id ? t("common.you") : (state.users[quote.ownerId]?.name ?? t("thread.someone"));
  const Icon = quote.kind === "video" ? Video : quote.kind === "photo" ? Camera : quote.kind === "voice" ? Mic : null;
  const line = quote.question || quote.text || (quote.kind === "video" ? t("thread.preview.video") : quote.kind === "photo" ? t("thread.preview.photo") : quote.kind === "voice" ? t("status.tile.voice") : "");
  return (
    <div data-status-quote className={cn("mb-1.5 flex min-h-[54px] w-full min-w-[200px] items-stretch overflow-hidden rounded-[10px]", mine ? "bg-(--bubble-out-wash)/12" : "bg-foreground/[0.06]")}>
      <span className="w-[3px] shrink-0 rounded-full" style={{ background: hueGradient(state.users[quote.ownerId]?.hue ?? state.me.hue) }} />
      <span className="flex min-w-0 flex-1 flex-col justify-center px-2.5 py-1.5">
        <span className="block truncate text-[12.5px] font-semibold">{quote.question ? t("thread.statusAnswer", { name: owner }) : t("thread.statusQuote", { name: owner })}</span>
        <span className="flex min-w-0 items-center gap-1 text-[12.5px] opacity-80">
          {quote.question ? <MessageCircleQuestion size={12} className="shrink-0" /> : Icon && <Icon size={12} className="shrink-0" />}
          <span dir="auto" className="truncate">{line}</span>
        </span>
      </span>
      <StatusQuoteThumb quote={quote} className="w-[46px]" />
    </div>
  );
}

// A note that someone mentioned this person in their status update (status-mentions.tsx): the update's little picture, who and
// what, and while the update is still here, View and Reshare. The sender's own copy says whom they mentioned.
function StatusMentionCard({ quote, mine, state }: { quote: StatusQuote; mine: boolean; state: State }) {
  const { t } = useI18n();
  const router = useRouter();
  const live = state.statuses.find((s) => s.id === quote.id && isLive(s) && !s.meta?.undecryptable);
  const owner = state.users[quote.ownerId]?.name.split(" ")[0] ?? t("thread.someone");
  const line = quote.text || (quote.kind === "video" ? t("thread.preview.video") : quote.kind === "photo" ? t("thread.preview.photo") : quote.kind === "voice" ? t("status.tile.voice") : "");
  return (
    <div data-status-mention-card className={cn("overflow-hidden rounded-(--bubble-inner-radius)",mine ? "bg-(--bubble-out-wash)/[0.09]" : "bg-foreground/[0.05]")}>
      <div className="flex items-center gap-3 p-2">
        <StatusQuoteThumb quote={quote} className="h-[64px] w-[44px] rounded-[10px]" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1 text-[12px] font-semibold opacity-75">
            <AtSign size={12} strokeWidth={2.4} aria-hidden /> {t("thread.statusMention.label")}
          </span>
          <span className="mt-0.5 block text-[14px] leading-snug font-semibold">{mine ? t("thread.statusMention.mine") : t("thread.statusMention.theirs", { name: owner })}</span>
          {line && (
            <span dir="auto" className="mt-0.5 line-clamp-1 text-[12.5px] opacity-75">
              {line}
            </span>
          )}
        </span>
      </div>
      {!mine &&
        (live ? (
          <div className={cn("grid grid-cols-2 border-t", mine ? "border-(--bubble-out-wash)/12" : "border-foreground/[0.08]")}>
            <button type="button" onClick={() => router.push(`/updates?view=${encodeURIComponent(quote.id)}`)} className="flex h-10 items-center justify-center gap-1.5 text-[13.5px] font-semibold transition-colors hover:bg-foreground/[0.065]">
              <Eye size={15} aria-hidden /> {t("thread.statusMention.view")}
            </button>
            <button
              type="button"
              data-reshare
              onClick={() => router.push(`/updates?reshare=${encodeURIComponent(quote.id)}`)}
              className="flex h-10 items-center justify-center gap-1.5 border-s border-foreground/[0.08] text-[13.5px] font-semibold transition-colors hover:bg-foreground/[0.065]"
            >
              <Repeat2 size={15} aria-hidden /> {t("status.reshare.button")}
            </button>
          </div>
        ) : (
          <p className="border-t border-foreground/[0.08] px-3 py-2 text-[12.5px] opacity-70">{t("thread.statusMention.gone")}</p>
        ))}
    </div>
  );
}

// A small picture of a message, for a quote or the reply bar: a photo, a video's still, an album's first photo (or `part`, the
// one photo of it a reply is to).
export function quoteThumb(m: Message, part?: number): string | null {
  if (m.meta.viewOnce) return null;
  if (m.kind === "image") return m.meta.src ?? null;
  if (m.kind === "album") return m.meta.items?.[part ?? 0]?.src ?? m.meta.items?.[0]?.src ?? null;
  if (m.kind === "video") return m.meta.poster ?? null;
  if (m.kind === "sticker") return stickerThumb(m);
  if (m.kind === "product") return m.meta.product?.photo ?? null;
  return null;
}

// The moment of a voice or video message an answer is to: a play sign and the time.
export function MomentMark({ at }: { at: number }) {
  const { format } = useI18n();
  return (
    <span data-moment={at} dir="ltr" className="ms-0.5 inline-flex h-[17px] shrink-0 items-center gap-[3px] rounded-full bg-current/12 px-1.5 text-[11px] leading-none font-semibold tabular-nums">
      <Play size={8} fill="currentColor" strokeWidth={2.5} />
      {format.number(Math.floor(at / 60))}:{format.number(Math.floor((at % 60) / 10))}{format.number(Math.floor(at % 10))}
    </span>
  );
}
function playMoment(m: Message, at: number) {
  if (m.kind === "voice") playVoice(m, at);
  else document.querySelector(`[data-video-note="${m.id}"]`)?.dispatchEvent(new CustomEvent("parley:moment", { detail: at }));
}

// The message a reply answers, as Telegram draws it: inside the reply, at its top, on a wash of the sender's colour with a solid
// bar down its side; whose it was over a line of it, and a small picture for a photo or video. On your own bubble it takes the
// bubble's ink. A sticker or a large emoji has no bubble to hold it, so there it stands on a face of its own (`bare`). Tapping it
// jumps to the original.
const QuoteCtx = createContext<{ quoted: Message; onJump: (id: Id) => void } | null>(null);
function ReplyQuote({ quoted, part, moment, mine, bare, state, onJump }: { quoted: Message; part?: number; moment?: number; mine: boolean; bare: boolean; state: State; onJump: (id: Id) => void }) {
  const { t } = useI18n();
  const own = quoted.senderId === state.me.id;
  const hue = own ? state.me.hue : (state.users[quoted.senderId]?.hue ?? 0);
  const thumb = quoteThumb(quoted, part);
  const name = own ? t("common.you") : (state.users[quoted.senderId]?.name ?? t("common.unknown"));
  const line = quoted.kind === "text" ? previewBody(quoted, t) : captionOf(quoted) || previewBody(quoted, t);
  const note = isVideoNote(quoted);
  const Icon = note ? VideoNoteIcon : quoted.kind === "video" ? Video : quoted.kind === "image" || quoted.kind === "album" ? Camera : quoted.kind === "voice" ? Mic : null;
  const ink = mine && !bare;
  return (
    <div data-reply className={cn("min-w-0", bare ? "mb-1 max-w-[260px] rounded-[10px] bg-(--bubble-in) p-[3px] text-foreground [box-shadow:var(--bubble-in-shadow)]" : "-mx-1 mt-0.5 mb-1.5")}>
      <button
        type="button"
        data-quote
        onClick={(e) => {
          e.stopPropagation();
          onJump(quoted.id);
          // The moment it answers, played from there.
          if (moment !== undefined) playMoment(quoted, moment);
        }}
        aria-label={own ? t("thread.reply.labelYou", { text: line }) : t("thread.reply.label", { name, text: line })}
        className={cn("relative flex w-full min-w-[132px] items-center gap-2 overflow-hidden rounded-[8px] py-[4px] ps-[11px] pe-2.5 text-start transition-[filter,scale] duration-150 active:scale-[0.985]", ink ? "bg-(--bubble-out-wash)/[0.13]" : "quote-wash")}
        style={{ "--nh": hue } as CSSProperties}
      >
        <span aria-hidden className={cn("absolute inset-y-0 start-0 w-[3px]", ink ? "bg-current" : "quote-bar")} />
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={revealWhenLoaded} src={thumb} alt="" className={cn("size-[34px] shrink-0 object-cover", note ? "rounded-full" : "rounded-[5px]")} />
        )}
        <span className="min-w-0 flex-1" aria-hidden>
          <span className={cn("block truncate text-[13px] leading-[17px] font-semibold", !ink && "name-ink")}>{name}</span>
          <span dir="auto" className={cn("flex min-w-0 items-center gap-1 text-start text-[13.5px] leading-[18px]", ink ? "opacity-85" : "text-foreground/85")}>
            {Icon && <Icon size={13} className="shrink-0" />}
            <span className="min-w-0 truncate">{line}</span>
            {moment !== undefined && <MomentMark at={moment} />}
          </span>
        </span>
      </button>
    </div>
  );
}

// A shared contact: their picture and name on a card, the time under it, then Message (your chat with them) and Save
// (a contact card file the phone or computer adds to its address book).
function ContactCard({ m, state, mine, tail, header, onMessage }: { m: Message; state: State; mine: boolean; tail: boolean; header: ReactNode; onMessage: (id: Id) => void }) {
  const { t } = useI18n();
  const id = m.meta.contactId ?? "";
  const known = state.users[id];
  // The card names the person inside the sealed message, so the server can't send their profile along with it. Someone
  // not among this account's people is looked up here, as this account may see them.
  const [found, setFound] = useState<{ id: string; user: User | null } | null>(null);
  useEffect(() => {
    if (known || !id) return;
    let live = true;
    callableUser(id).then(
      (res) => live && setFound({ id, user: res.ok ? res.user : null }),
      () => live && setFound({ id, user: null }),
    );
    return () => {
      live = false;
    };
  }, [id, known]);
  const c = known ?? (found?.id === id ? found.user : null);
  const looking = !known && !!id && found?.id !== id;
  if (looking) {
    return (
      <Bubble mine={mine} tail={tail} className="w-[264px] max-w-full p-[3px]">
        {header && <div className="px-2 pt-1 pb-0.5">{header}</div>}
        <div aria-busy className={cn("flex items-center gap-3 rounded-(--bubble-inner-radius) p-2.5",mine ? "bg-(--bubble-out-wash)/[0.08]" : "bg-foreground/[0.045]", !header && tailCorner(mine))}>
          <span className="size-12 shrink-0 animate-pulse rounded-full bg-current/10" />
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <span className="h-3 w-3/5 animate-pulse rounded-full bg-current/10" />
            <span className="h-2.5 w-2/5 animate-pulse rounded-full bg-current/[0.07]" />
          </span>
        </div>
        <div className="flex justify-end px-2 pt-[5px] pb-1"><Stamp m={m} mine={mine} /></div>
      </Bubble>
    );
  }
  if (!c) {
    return (
      <Bubble mine={mine} tail={tail} className="px-3 pt-2 pb-1.5">
        {header}
        <p className="flex items-center gap-3 py-1">
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", mine ? "bg-(--bubble-out-wash)/12" : "bg-foreground/[0.06] text-muted-foreground")}>
            <UserPlus size={18} strokeWidth={1.8} aria-hidden />
          </span>
          <span className="text-[14px] opacity-75">{t("thread.contact.unavailable")}</span>
        </p>
        <div className="flex justify-end"><Stamp m={m} mine={mine} /></div>
      </Bubble>
    );
  }
  const self = c.id === state.me.id;
  const action = cn(
    "flex h-11 items-center justify-center gap-1.5 text-[14px] font-semibold transition-colors",
    mine ? "hover:bg-(--bubble-out-wash)/[0.06] active:bg-(--bubble-out-wash)/10" : "hover:bg-foreground/[0.065] active:bg-foreground/[0.1]",
  );
  return (
    // The action row runs to the bubble's bottom edge, so the bubble clips its corners rather than the row having its own.
    <Bubble mine={mine} tail={tail} className="w-[264px] max-w-full overflow-hidden p-[3px] pb-0">
      {header && <div className="px-2 pt-1 pb-0.5">{header}</div>}
      <div data-contact-card className={cn("flex items-center gap-3 rounded-(--bubble-inner-radius) p-2.5",mine ? "bg-(--bubble-out-wash)/[0.08]" : "bg-foreground/[0.045]", !header && tailCorner(mine))}>
        <Avatar name={c.name} hue={c.hue} photo={c.photo} size={48} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15.5px] leading-tight font-semibold">{c.name}</span>
          <span className="mt-0.5 block truncate text-[12.5px] opacity-70">
            <bdi dir="ltr">@{c.handle}</bdi>
          </span>
        </span>
      </div>
      <div className="flex justify-end px-2 pt-[5px] pb-1.5"><Stamp m={m} mine={mine} /></div>
      <div className={cn("-mx-[3px] grid border-t border-current/[0.12]", self ? "grid-cols-1" : "grid-cols-2")}>
        {!self && (
          <button type="button" onClick={() => onMessage(c.id)} className={action}>
            <MessageCircle size={16} strokeWidth={1.9} aria-hidden />
            {t("thread.contact.message")}
          </button>
        )}
        <button
          type="button"
          onClick={() => saveContactCard(c)}
          aria-label={t("thread.contact.saveName", { name: c.name })}
          className={cn(action, !self && "border-s border-current/[0.12]")}
        >
          <UserPlus size={16} strokeWidth={1.9} aria-hidden />
          {t("common.save")}
        </button>
      </div>
    </Bubble>
  );
}

// A vCard of the person: their name, their number when they show it, and their Parley username. Opening the file adds
// them to the address book on a phone, and to Contacts on a computer.
function saveContactCard(u: User) {
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${esc(u.name)}`, `N:${esc(u.name)};;;;`];
  if (u.phone) lines.push(`TEL;TYPE=CELL:${u.phone.replace(/[^\d+]/g, "")}`);
  lines.push(`NOTE:Parley @${esc(u.handle)}`, "END:VCARD");
  const url = URL.createObjectURL(new Blob([lines.join("\r\n") + "\r\n"], { type: "text/vcard" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${u.name.replace(/[\\/:*?"<>|]+/g, " ").trim() || u.handle}.vcf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// A group event: its name, when and where, and who is going. Each member answers Going, Maybe or Can't go, and tapping
// the answer already given takes it back. The answers are shown as they arrive for everyone in the group.
const RSVP_OPTIONS = [
  { choice: "yes", label: "thread.event.going" },
  { choice: "maybe", label: "thread.event.maybe" },
  { choice: "no", label: "thread.event.cantGo" },
] as const satisfies readonly { choice: RsvpChoice; label: "thread.event.going" | "thread.event.maybe" | "thread.event.cantGo" }[];

// The answers to an event: an encrypted event's, opened with its key (lib/e2e/event.ts), or a plain event's as they are. Null
// while an encrypted event's answers open, which keeps the last counts on screen meanwhile.
function useEventAnswers(m: Message): Record<Id, EventAnswer> | null {
  const answers = m.meta.answers;
  const key = m.meta.key;
  const [opened, setOpened] = useState<Record<Id, EventAnswer> | null>(null);
  useEffect(() => {
    if (!answers || key === undefined) return;
    let alive = true;
    void openAnswers(key, answers).then((picks) => {
      if (alive) setOpened(picks);
    });
    return () => {
      alive = false;
    };
  }, [answers, key]);
  if (key === undefined) return Object.fromEntries(Object.entries(m.meta.rsvps ?? {}).map(([id, choice]) => [id, { choice, guests: 0 }]));
  return answers ? opened : {};
}

// An event: its name, day and time (and end), what it's about, and place; for one that repeats, the next time it's on; for
// someone in another time zone from its maker, the time where the maker is too. Then Going, Maybe and Can't go with their
// counts, who is going (and the guests they bring, when it allows guests), Join call when it has a call link, this person's
// reminder and Add to calendar. An encrypted event sends each answer sealed (lib/e2e/event.ts). Answering Going to an event
// that reminds those going sets this person's reminder, unless they have one; leaving Going takes back one Parley set.
function EventCard({ m, state, stamp }: { m: Message; state: State; stamp: ReactNode }) {
  const { act, toast } = useApp();
  const { t, format, locale } = useI18n();
  const answers = useEventAnswers(m);
  const reminder = useReminderFor(m.id);
  const answerEvent = useAnswerEvent();
  const now = useNow(60_000);
  const [remindOpen, setRemindOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const rsvps = answers ?? {};
  const counts: Record<RsvpChoice, number> = { yes: 0, maybe: 0, no: 0 };
  let guestCount = 0;
  for (const a of Object.values(rsvps)) {
    counts[a.choice] += 1;
    guestCount += a.guests;
  }
  const mine = rsvps[state.me.id];
  const mineChoice = mine?.choice ?? null;
  const myGuests = mine?.guests ?? 0;
  const going = Object.entries(rsvps)
    .filter(([, a]) => a.choice === "yes")
    .map(([id, a]) => {
      const name = id === state.me.id ? t("common.you") : (state.users[id]?.name ?? t("common.unknown"));
      return a.guests > 0 ? t("thread.event.withGuests", { name, count: a.guests }) : name;
    });
  const key = m.meta.key;
  const sending = m.ticks === "sending";
  const at = now ?? m.createdAt;
  const startsAt = m.meta.startsAt === undefined ? undefined : eventStart(m.meta, at);
  const endsAt = startsAt !== undefined ? eventEnd(m.meta, startsAt) : undefined;
  const allDay = !!m.meta.allDay;
  const hasEnd = m.meta.eventEnds !== undefined && !allDay;
  const past = now !== null && eventPast(m.meta, now);
  const sameDay = startsAt !== undefined && endsAt !== undefined && new Date(startsAt).toDateString() === new Date(endsAt).toDateString();
  // Where its maker is, when that shows a different time from here.
  const myZone = deviceZone();
  const theirZone = !allDay && m.meta.tz && startsAt !== undefined && zonesDiffer(m.meta.tz, myZone, startsAt) ? m.meta.tz : undefined;
  const theirTime =
    theirZone && startsAt !== undefined
      ? new Intl.DateTimeFormat(locale, { timeZone: theirZone, weekday: "short", hour: "numeric", minute: "2-digit" }).format(startsAt)
      : null;
  const maker = m.senderId === state.me.id ? null : (state.users[m.senderId]?.name ?? "").split(" ")[0];
  const send = (choice: RsvpChoice | null, guests: number) => {
    if (key === undefined) {
      act({ type: "rsvp", messageId: m.id, userId: state.me.id, choice });
    } else {
      castAnswer(m.id, choice, async (c) => act({ type: "rsvp", messageId: m.id, userId: state.me.id, cipher: await sealAnswer(key, c, guests) }));
    }
  };
  const answer = (choice: RsvpChoice | null) => answerEvent(m, choice, choice === "yes" ? myGuests : 0);
  const allowsGuests = m.meta.guests === true && key !== undefined;
  return (
    <div className="flex w-[272px] max-w-full flex-col">
      {/* The day as a calendar's own tile beside its name, when and where: read at a glance, as a phone's calendar shows it. */}
      <div className="flex items-center gap-3">
        {startsAt !== undefined && (
          <span suppressHydrationWarning aria-hidden className="flex h-14 w-[52px] shrink-0 flex-col items-center justify-center rounded-[14px] bg-current/[0.08]">
            <span className={cn("text-[11.5px] leading-[13px] font-semibold", past ? "opacity-60" : m.senderId === state.me.id ? "opacity-80" : "text-(--danger)")}>{new Intl.DateTimeFormat(locale, { month: "short" }).format(startsAt)}</span>
            <span className="text-[22px] leading-[25px] font-semibold tracking-[-0.02em] tabular-nums">{new Date(startsAt).getDate()}</span>
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p dir="auto" className="line-clamp-2 text-start text-[15.5px] leading-5 font-semibold tracking-[-0.01em] [overflow-wrap:anywhere]">{m.meta.title}</p>
          {startsAt !== undefined && (
            <p suppressHydrationWarning className="mt-0.5 truncate text-[13px] opacity-70">
              {new Intl.DateTimeFormat(locale, { weekday: "short" }).format(startsAt)}, {allDay ? t("chats.calendar.allDay") : format.clock(startsAt)}
              {allDay && endsAt !== undefined && eventLength(m.meta) > 86_400_000 && ` – ${format.date(endsAt - 1)}`}
              {hasEnd && endsAt !== undefined && (sameDay ? ` – ${format.clock(endsAt)}` : ` – ${format.date(endsAt)} ${format.clock(endsAt)}`)}
            </p>
          )}
          {m.meta.place && (
            <p dir="auto" className="mt-0.5 flex items-center gap-1 text-start text-[13px] opacity-70">
              <MapPin size={12} className="shrink-0" />
              <span className="min-w-0 truncate">{m.meta.place}</span>
            </p>
          )}
        </div>
      </div>
      {m.meta.repeat && (
        <p className="mt-2 flex items-center gap-1.5 text-[13px] opacity-80">
          <Repeat2 size={13} className="shrink-0" />
          <span>{repeatLabel(m.meta.repeat, t)}</span>
        </p>
      )}
      {theirTime && (
        <p suppressHydrationWarning dir="auto" className="mt-1 flex items-center gap-1.5 text-start text-[12.5px] opacity-70">
          <Globe size={13} className="shrink-0" />
          <span className="min-w-0">{maker ? t("thread.event.theirTime", { time: theirTime, place: zoneCity(theirZone!), name: maker }) : t("thread.event.yourZoneTime", { time: theirTime, place: zoneCity(theirZone!) })}</span>
        </p>
      )}
      {m.meta.details && (
        <p dir="auto" className="mt-2.5 ps-0.5 text-start text-[14px] leading-snug whitespace-pre-line opacity-90 [overflow-wrap:anywhere]">{m.meta.details}</p>
      )}
      {/* Going, Maybe, Can't go as one control: the answer given is the filled part; pressing it again takes it back. */}
      {!past && (
        <div className="mt-3 grid h-[38px] grid-cols-3 rounded-full bg-current/[0.07] p-[3px]" role="group" aria-label={m.meta.title}>
          {RSVP_OPTIONS.map(({ choice, label }) => {
            const on = mineChoice === choice;
            const n = choice === "yes" && guestCount > 0 ? `${format.number(counts.yes)} +${format.number(guestCount)}` : counts[choice] > 0 ? format.number(counts[choice]) : "";
            return (
              <button
                key={choice}
                type="button"
                aria-pressed={on}
                disabled={sending || (key !== undefined && answers === null)}
                onClick={() => answer(on ? null : choice)}
                className={cn("relative flex min-w-0 items-center justify-center gap-1 rounded-full px-1 text-[13px] font-semibold transition-colors duration-200 disabled:opacity-60", on ? "event-rsvp-on" : "hover:bg-current/[0.06]")}
              >
                <span className="truncate">{t(label)}</span>
                {n && <span className="text-[12.5px] font-normal tabular-nums opacity-70">{n}</span>}
              </button>
            );
          })}
        </div>
      )}
      {/* Guests, for someone going to an event that allows them: how many they bring. */}
      <AnimatePresence initial={false}>
        {allowsGuests && mineChoice === "yes" && (
          <Unfold key="guests" className="overflow-hidden">
            <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl bg-current/[0.07] py-1 ps-3 pe-1">
              <span className="text-[12.5px] font-semibold">{t("thread.event.guests", { count: myGuests })}</span>
              <span className="flex items-center gap-1">
                <button type="button" aria-label={t("thread.event.guestLess")} disabled={myGuests <= 0} onClick={() => send("yes", myGuests - 1)} className="grid size-8 place-items-center rounded-full transition-colors hover:bg-current/10 disabled:opacity-35">
                  <Minus size={15} strokeWidth={2.4} />
                </button>
                <button type="button" aria-label={t("thread.event.guestMore")} disabled={myGuests >= EVENT_GUESTS_MAX} onClick={() => send("yes", myGuests + 1)} className="grid size-8 place-items-center rounded-full transition-colors hover:bg-current/10 disabled:opacity-35">
                  <Plus size={15} strokeWidth={2.4} />
                </button>
              </span>
            </div>
          </Unfold>
        )}
      </AnimatePresence>
      {going.length > 0 && (
        <p dir="auto" className="mt-2 line-clamp-2 ps-1 text-start text-[12.5px] opacity-70 [overflow-wrap:anywhere]">{t("thread.event.goingNames", { names: going.join(", ") })}</p>
      )}
      {/* Its ways out (the call, a reminder, the calendar) as small round keys, on the same line as the time it was sent. */}
      <div className="mt-2.5 flex items-center gap-1.5">
        {past ? (
          <p data-event-past className="flex-1 text-[12.5px] italic opacity-70">{t("thread.event.past.card")}</p>
        ) : startsAt !== undefined && !sending ? (
          <div className="flex flex-1 items-center gap-1.5">
            {m.meta.callUrl && /^https?:\/\//.test(m.meta.callUrl) && (
              <a href={m.meta.callUrl} data-event-call aria-label={t("thread.event.joinCall")} title={t("thread.event.joinCall")} className="grid size-8 place-items-center rounded-full bg-current/[0.08] transition-colors hover:bg-current/[0.14]">
                <Video size={15} aria-hidden />
              </a>
            )}
            <button
              type="button"
              data-event-remind
              aria-label={reminder ? t("thread.event.remind.on", { when: beforeLabel(reminder.content.before ?? 0, t) }) : t("thread.event.remind.off")}
              title={reminder ? t("thread.event.remind.on", { when: beforeLabel(reminder.content.before ?? 0, t) }) : t("thread.event.remind.off")}
              onClick={() => setRemindOpen(true)}
              // Set, it says when, so a reminder Going set on its own is seen: "1 hour before", beside the clock.
              className={cn(
                "h-8 items-center justify-center rounded-full transition-colors",
                reminder ? "inline-flex gap-1.5 bg-current/20 ps-2.5 pe-3 text-[12.5px] font-medium" : "grid w-8 bg-current/[0.08] hover:bg-current/[0.14]",
              )}
            >
              <AlarmClock size={15} aria-hidden />
              {reminder && <span aria-hidden>{beforeLabel(reminder.content.before ?? 0, t)}</span>}
            </button>
            <button type="button" data-event-calendar aria-label={t("thread.event.calendar.action")} title={t("thread.event.calendar.action")} onClick={() => setCalendarOpen(true)} className="grid size-8 place-items-center rounded-full bg-current/[0.08] transition-colors hover:bg-current/[0.14]">
              <CalendarPlus size={15} aria-hidden />
            </button>
          </div>
        ) : (
          <span className="flex-1" />
        )}
        {stamp}
      </div>
      <EventReminderSheet message={remindOpen ? m : null} onClose={() => setRemindOpen(false)} />
      <CalendarSheet message={calendarOpen ? m : null} before={reminder?.content.before} onClose={() => setCalendarOpen(false)} />
    </div>
  );
}

// Add to calendar: Google Calendar's page with the event filled in, or a calendar file for any other calendar app. Both are made
// here: the event's words leave Parley only for the calendar picked, as the sheet says.
function CalendarSheet({ message, before, onClose }: { message: Message | null; before?: number; onClose: () => void }) {
  const { toast } = useApp();
  const { t } = useI18n();
  const event: CalendarEvent | null =
    message && message.meta.startsAt !== undefined
      ? {
          id: message.id,
          title: message.meta.title ?? t("thread.preview.event"),
          // The series from its first time, so a calendar repeats it the same way.
          startsAt: message.meta.startsAt,
          endsAt: eventEnd(message.meta, message.meta.startsAt),
          allDay: message.meta.allDay,
          repeat: message.meta.repeat,
          place: message.meta.place,
          details: message.meta.details,
          callUrl: message.meta.callUrl,
          note: t("thread.event.calendar.from"),
          before,
        }
      : null;
  const download = () => {
    if (!event) return;
    const url = URL.createObjectURL(new Blob([icsFor(event)], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = icsName(event.title);
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(t("thread.event.calendar.saved"));
    onClose();
  };
  const row = "focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]";
  return (
    <Sheet open={!!event} onClose={onClose} title={t("thread.event.calendar.title")}>
      <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
        <ul className="divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px] glass-tile">
          <li>
            <a href={event ? googleCalendarUrl(event) : undefined} target="_blank" rel="noopener noreferrer" onClick={onClose} className={row} data-calendar-google>
              <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-foreground/[0.07]">
                <CalendarDays size={18} strokeWidth={1.8} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-medium">{t("thread.event.calendar.google")}</span>
              </span>
              <ExternalLink size={16} aria-hidden className="shrink-0 text-muted-foreground" />
            </a>
          </li>
          <li>
            <button type="button" onClick={download} className={row} data-calendar-file>
              <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-foreground/[0.07]">
                <Download size={18} strokeWidth={1.8} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-medium">{t("thread.event.calendar.file")}</span>
              </span>
            </button>
          </li>
        </ul>
      </div>
    </Sheet>
  );
}

// The ballots of an encrypted poll, opened with its key (lib/e2e/poll.ts). Null until they have opened, which keeps the last
// tally on screen meanwhile. A poll with no votes has nothing to open.
// A poll that closes counts only the ballots the server took by its end (meta.voteAt); later ones are left out.
// Ballots already opened, by poll and the votes they were opened from, so a poll drawn again (the chat opened again, scrolled
// back to) shows its counts from its first frame instead of filling them in and growing under the messages around it.
const openedBallots = new Map<string, { sig: string; ballots: Record<Id, Ballot> }>();

function usePollBallots(m: Message): Record<Id, Ballot> | null {
  const votes = m.meta.votes;
  const key = m.meta.key;
  const endsAt = m.meta.endsAt;
  const voteAt = m.meta.voteAt;
  const sig = votes ? `${JSON.stringify(votes)}|${endsAt ?? ""}` : "";
  const kept = openedBallots.get(m.id);
  const [opened, setOpened] = useState<{ sig: string; ballots: Record<Id, Ballot> } | null>(kept && kept.sig === sig ? kept : null);
  useEffect(() => {
    if (!votes || key === undefined) return;
    const was = openedBallots.get(m.id);
    if (was && was.sig === sig) return;
    let alive = true;
    void openBallots(key, votes).then((ballots) => {
      if (typeof endsAt === "number" && voteAt) {
        for (const id of Object.keys(ballots)) if ((voteAt[id] ?? 0) > endsAt) delete ballots[id];
      }
      const got = { sig, ballots };
      openedBallots.set(m.id, got);
      if (openedBallots.size > 400) openedBallots.delete(openedBallots.keys().next().value as string);
      if (alive) setOpened(got);
    });
    return () => {
      alive = false;
    };
  }, [votes, key, endsAt, voteAt, sig, m.id]);
  if (!votes) return {};
  const now = openedBallots.get(m.id);
  if (now && now.sig === sig) return now.ballots;
  return opened && opened.sig === sig ? opened.ballots : null;
}

// Whether a poll has closed, kept true from the moment it does (the screen changes then, without waiting for anything else).
function usePollClosed(endsAt: number | undefined): boolean {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (typeof endsAt !== "number") return;
    const left = endsAt - Date.now();
    // Timers longer than about 24 days fire at once; a poll that far off is checked again each day instead.
    if (left > 0) {
      const id = setTimeout(() => setNow(Date.now()), Math.min(left + 50, 86_400_000));
      return () => clearTimeout(id);
    }
  }, [endsAt, now]);
  return typeof endsAt === "number" && now >= endsAt;
}

// One option as the poll shows it: the poll's own (by index) or one someone added (by id), and who chose it.
interface PollRow {
  key: string;
  text: string;
  votes: Id[];
  index?: number;
  added?: string;
  by?: Id;
}

function pollRows(m: Message, ballots: Record<Id, Ballot> | null): PollRow[] {
  const plain = m.meta.key === undefined;
  const own: PollRow[] = (m.meta.options ?? []).map((o, i) => ({
    key: `o${i}`,
    text: o.text,
    index: i,
    votes: plain ? o.votes : ballots ? Object.keys(ballots).filter((id) => ballots[id].choices.includes(i)) : [],
  }));
  if (plain || !m.meta.addable || !ballots) return own;
  const extra: PollRow[] = addedOptions(ballots).map((o) => ({
    key: o.id,
    text: o.text,
    added: o.id,
    by: o.by,
    votes: Object.keys(ballots).filter((id) => ballots[id].extra.includes(o.id)),
  }));
  return [...own, ...extra];
}

// A poll: the question, each option with its share of the votes as a bar, the count, and once anyone has voted, who voted for
// what. A quiz shows, once you have answered, which answer was right and why; until then it keeps the counts to itself, so the
// crowd doesn't give the answer away. A poll that hides who voted shows only how many. One people can add options to ends with
// "Add option".
function Poll({ m, mine, state, stamp }: { m: Message; mine: boolean; state: State; stamp: ReactNode }) {
  const { act, toast } = useApp();
  const { t, format } = useI18n();
  const [results, setResults] = useState(false);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  // An encrypted poll (its key is in its payload) counts the ballots it opens. A plain poll counts the votes in its options.
  const key = m.meta.key;
  const ballots = usePollBallots(m);
  const endsAt = typeof m.meta.endsAt === "number" ? m.meta.endsAt : undefined;
  const closed = usePollClosed(endsAt);
  const quiz = key !== undefined && m.meta.quiz && Number.isInteger(m.meta.quiz.answer) ? m.meta.quiz : undefined;
  const hidden = key !== undefined && m.meta.hideVoters === true;
  const multi = !quiz && !!m.meta.multi;
  const options = pollRows(m, ballots);
  const myBallot = ballots?.[state.me.id] ?? EMPTY_BALLOT;
  const answered = !!quiz && (myBallot.choices.length > 0 || myBallot.extra.length > 0);
  // A quiz takes one answer for good.
  const ready = (key === undefined || (ballots !== null && m.ticks !== "sending")) && !closed && !answered;
  const total = options.reduce((n, o) => n + o.votes.length, 0);
  // A quiz's counts show once you have answered it, or once it has closed.
  const showCounts = !quiz || answered || closed;
  // The most votes any option has: once the poll has closed, the options with that many are its result.
  const top = Math.max(0, ...options.map((o) => o.votes.length));
  const canAdd = !!m.meta.addable && key !== undefined && !quiz && !closed && ballots !== null && myBallot.added.length < ADDED_OPTIONS_MAX && options.length < 30;
  // When the poll closes, as the person would say it: a time today, or a day and a time.
  const whenOf = (at: number) => {
    const d = new Date(at);
    const today = new Date();
    return d.toDateString() === today.toDateString() ? format.clock(at) : `${format.date(at)}, ${format.clock(at)}`;
  };
  const sendBallot = (change: (b: Ballot) => Ballot) => {
    if (key === undefined) return;
    castBallot(m.id, myBallot, change, async (ballot) => {
      const cipher = await sealBallot(key, ballot);
      act({ type: "vote", messageId: m.id, cipher, userId: state.me.id });
    });
  };
  // Ticking an option adds it (multi) or moves the vote to it (single); ticking the one already picked takes it back. An
  // encrypted poll sends the voter's whole ballot, sealed.
  const choose = (o: PollRow) => {
    if (key === undefined) {
      if (o.index !== undefined) act({ type: "vote", messageId: m.id, index: o.index, userId: state.me.id });
      return;
    }
    sendBallot((b) => {
      const on = o.index !== undefined ? b.choices.includes(o.index) : b.extra.includes(o.added!);
      if (multi) {
        return o.index !== undefined
          ? { ...b, choices: on ? b.choices.filter((x) => x !== o.index) : [...b.choices, o.index] }
          : { ...b, extra: on ? b.extra.filter((x) => x !== o.added) : [...b.extra, o.added!] };
      }
      if (on) return { ...b, choices: [], extra: [] };
      return o.index !== undefined ? { ...b, choices: [o.index], extra: [] } : { ...b, choices: [], extra: [o.added!] };
    });
    // A quiz answer you can feel: success for right, a warning for wrong.
    if (quiz && o.index !== undefined) haptic(o.index === quiz.answer ? "success" : "warning");
  };
  // Adding an option picks it too (in a single-choice poll, instead of what was picked).
  const addOption = () => {
    const text = draft.replace(/\s+/g, " ").trim().slice(0, OPTION_TEXT_MAX);
    if (!text) return;
    if (options.some((o) => o.text.toLocaleLowerCase() === text.toLocaleLowerCase())) {
      toast(t("thread.poll.optionExists"));
      return;
    }
    sendBallot((b) => {
      const id = addedId(state.me.id, b.added.length);
      const added = [...b.added, { text, at: Date.now() }];
      return multi ? { ...b, added, extra: [...b.extra, id] } : { choices: [], extra: [id], added };
    });
    setDraft("");
    setAdding(false);
  };
  const subtitle = [
    closed ? t("thread.poll.closed") : quiz ? t("thread.poll.quiz") : multi ? t("thread.poll.multi") : t("thread.poll.single"),
    hidden ? t("thread.poll.hiddenVoters") : null,
    !closed && endsAt !== undefined ? t("thread.poll.closes", { when: whenOf(endsAt) }) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <div className="flex w-[268px] max-w-full flex-col">
      <p dir="auto" className="text-start text-[15px] leading-snug font-semibold">{pollQuestion(m)}</p>
      <p className="mt-0.5 flex items-center gap-1 text-[12px] opacity-70">
        {closed ? <Lock size={11} strokeWidth={2.2} className="shrink-0" /> : quiz ? <GraduationCap size={12} className="shrink-0" /> : hidden ? <EyeOff size={12} className="shrink-0" /> : <BarChart3 size={12} className="shrink-0" />}
        <span suppressHydrationWarning className="min-w-0 truncate">{subtitle}</span>
      </p>
      <div className="mt-2.5 flex flex-col gap-1.5" role="group" aria-label={pollQuestion(m)}>
        {options.map((o) => {
          const share = total && showCounts ? o.votes.length / total : 0;
          const voted = o.votes.includes(state.me.id);
          // A quiz, once answered: the right answer gets a tick, a wrong pick a cross.
          const right = !!quiz && (answered || closed) && o.index === quiz.answer;
          const wrong = !!quiz && answered && voted && o.index !== quiz.answer;
          return (
            <button
              key={o.key}
              type="button"
              role={multi ? "checkbox" : "radio"}
              aria-checked={voted}
              disabled={!ready}
              // A quiz's answer is felt as right or wrong (choose), not as a plain choice.
              data-haptic={quiz ? "off" : undefined}
              onClick={() => choose(o)}
              data-quiz={right ? "right" : wrong ? "wrong" : undefined}
              className="group/opt block rounded-[12px] transition-transform duration-150 active:scale-[0.98] text-start disabled:cursor-default"
            >
              <PollBar share={share} count={showCounts ? format.number(o.votes.length) : null} on={voted} multi={multi} mine={mine} tone={right ? "right" : wrong ? "wrong" : undefined}>
                <span dir="auto" className={cn("block text-start text-[14.5px] leading-[20px] [overflow-wrap:anywhere]", ((closed && !quiz && o.votes.length > 0 && o.votes.length === top) || right) && "font-semibold")}>
                  {o.text}
                  {o.by && o.by !== state.me.id && !hidden && <span className="ms-1.5 text-[11.5px] font-normal opacity-60">{t("thread.poll.addedBy", { name: (state.users[o.by]?.name ?? t("common.unknown")).split(" ")[0] })}</span>}
                </span>
              </PollBar>
            </button>
          );
        })}
        {canAdd &&
          (adding ? (
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addOption();
              }}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <input
                autoFocus
                data-focus-free
                value={draft}
                maxLength={OPTION_TEXT_MAX}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setAdding(false);
                }}
                placeholder={t("thread.poll.addYours")}
                aria-label={t("thread.poll.addYours")}
                className="h-9 min-w-0 flex-1 rounded-full bg-current/10 px-3.5 text-[14px] outline-none placeholder:text-current/50"
              />
              <button type="submit" disabled={!draft.trim()} aria-label={t("thread.poll.addOption")} className="grid size-9 shrink-0 place-items-center rounded-full bg-current/15 transition-opacity disabled:opacity-40">
                <Check size={16} strokeWidth={2.6} />
              </button>
            </form>
          ) : (
            <button type="button" onClick={() => setAdding(true)} className="-ms-0.5 flex h-8 items-center gap-2 self-start rounded-full pe-2 text-[13.5px] font-medium opacity-75 transition-opacity hover:opacity-100">
              <Plus size={16} strokeWidth={2.2} className="ms-0.5" /> {t("thread.poll.addOption")}
            </button>
          ))}
      </div>
      <AnimatePresence initial={false}>
        {quiz?.explain && (answered || closed) && (
          <Unfold as="p"
            key="why"
            dir="auto"
            className="mt-3 overflow-hidden rounded-xl bg-current/[0.08] px-3 py-2 text-start text-[13.5px] leading-snug"
          >
            <span className="font-semibold">{t("thread.poll.why")} </span>
            {quiz.explain}
          </Unfold>
        )}
      </AnimatePresence>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="text-[12px] opacity-70">{quiz && !showCounts ? t("thread.poll.answerToSee") : t("thread.poll.votes", { count: total })}</span>
        {stamp}
      </div>
      {/* Held while the ballots are opened when there are some, so the row is there from the first frame. */}
      {(total > 0 || (ballots === null && !!m.meta.votes && Object.keys(m.meta.votes).length > 0)) && showCounts && (
        <>
          <span className="-mx-3 mt-1.5 h-px bg-current opacity-[0.12]" />
          <button
            type="button"
            onClick={() => setResults(true)}
            className={cn(
              "-mx-3 -mb-1.5 rounded-b-[18px] py-2.5 text-center text-[14px] font-semibold transition-colors",
              mine ? "hover:bg-(--bubble-out-wash)/[0.06] active:bg-(--bubble-out-wash)/10" : "hover:bg-foreground/[0.065] active:bg-foreground/[0.1]",
            )}
          >
            {hidden ? t("thread.poll.viewResults") : t("thread.poll.viewVotes")}
          </button>
        </>
      )}
      {/* The sheet is drawn over the page, but its touches would still reach the bubble's long press. */}
      <div onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
        <Sheet open={results} onClose={() => setResults(false)} title={hidden ? t("thread.poll.viewResults") : t("thread.poll.viewVotes")}>
          <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
            <p dir="auto" className="text-start text-[15.5px] leading-snug font-semibold">{pollQuestion(m)}</p>
            {options.map((o) => (
              <section key={o.key} className="glass rounded-[20px] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  {/* A quiz marks every answer in the same place, right up against its words: a tick for the right one, a cross
                      for the others, so the words of all of them line up. */}
                  {quiz &&
                    (o.index === quiz.answer ? (
                      <span role="img" aria-label={t("thread.poll.rightAnswer")} className="grid size-5 shrink-0 place-items-center rounded-full bg-[#22A06B] text-white">
                        <Check size={12} strokeWidth={3} aria-hidden />
                      </span>
                    ) : (
                      <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-full bg-[#E5484D] text-white">
                        <X size={12} strokeWidth={3} />
                      </span>
                    ))}
                  <span dir="auto" className={cn("min-w-0 flex-1 text-start text-[15px] font-medium [overflow-wrap:anywhere]", quiz && o.index === quiz.answer && "font-semibold")}>{o.text}</span>
                  <span className="shrink-0 text-[13px] text-muted-foreground">{t("thread.poll.votes", { count: o.votes.length })}</span>
                </div>
                {hidden ? null : o.votes.length > 0 ? (
                  <ul role="list" className="mt-2.5 flex flex-col gap-2.5">
                    {o.votes.map((id) => {
                      const u = state.users[id];
                      return (
                        <li key={id} className="flex items-center gap-3">
                          <Avatar name={u?.name ?? "?"} hue={u?.hue ?? 0} photo={u?.photo} size={32} />
                          <span className="min-w-0 flex-1 truncate text-[14.5px]">{id === state.me.id ? t("common.you") : (u?.name ?? t("common.unknown"))}</span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="mt-1 text-[13px] text-muted-foreground">{t("thread.poll.noVotes")}</p>
                )}
              </section>
            ))}
          </div>
        </Sheet>
      </div>
    </div>
  );
}

export const DOC_KINDS: Record<string, { color: string }> = {
  PDF: { color: "#E5484D" },
  DOC: { color: "#2F6FEB" },
  DOCX: { color: "#2F6FEB" },
  ODT: { color: "#2F6FEB" },
  RTF: { color: "#2F6FEB" },
  XLS: { color: "#1F9D55" },
  XLSX: { color: "#1F9D55" },
  CSV: { color: "#1F9D55" },
  ODS: { color: "#1F9D55" },
  PPT: { color: "#E8590C" },
  PPTX: { color: "#E8590C" },
  ODP: { color: "#E8590C" },
  TXT: { color: "#6B6F76" },
  MD: { color: "#6B6F76" },
  ZIP: { color: "#8E6BD8" },
  RAR: { color: "#8E6BD8" },
  "7Z": { color: "#8E6BD8" },
};

// A document: its type and name in a panel that opens it, a button to save it, then the size and the time.
// The document viewer, loaded the first time a document is opened.
const DocumentViewer = lazy(() => import("./document-viewer").then((mod) => ({ default: mod.DocumentViewer })));

// A document on its way out, or coming down, says how far it has got under its name ("1.2 GB of 3.4 GB · 4 min left"), with
// Pause or Resume on its ring and Cancel beside the line. A download that stops (a lost network, a pause, a reload, the
// browser closed) carries on from the parts already kept on this device; offline it waits and carries on by itself.
// Download on a file that isn't here brings it onto this device that way first, then saves it.
function DocumentCard({ m, mine, className, restricted }: { m: Message; mine: boolean; className?: string; restricted: boolean }) {
  const { t, format } = useI18n();
  const out = useOutgoing();
  // A document that auto-download allows is kept on this device ahead of time, so it opens at once and without a network.
  const gate = useMediaGate(m, mine, "documents");
  const docId = mediaIdOf(m.meta.src);
  const src = m.meta.src;
  const [nearRef, near] = useNearScreen<HTMLDivElement>();
  const kept = useKeptShare(out ? undefined : docId);
  const dl = useDownloadState(out ? undefined : src);
  // Carried on by itself unless it was paused, or stopped for a reason a tap on Retry should see to.
  usePrefetch(src, gate.show && near && !out && dl !== "paused" && dl !== "failed", kept.whole);
  const fetching = useDownloadProgress(out ? undefined : docId);
  // A file whose copy on the server has gone, coming back from a device in the chat (lib/file-supply.ts).
  const supply = useFileSupply(out ? undefined : docId);
  const name = m.meta.name ?? t("thread.preview.document");
  // A document saved from the chat: the button shows it coming down, then a tick (save-feedback.tsx).
  const [saveDocState, saveDoc] = useSaveFile();
  // Where the download stands: nothing to do (all of it is here, or none and not asked for), or on its way, waiting,
  // paused, or stopped. A file partly here with no download going is about to carry on (usePrefetch).
  const down: TransferState | "failed" | null = out || kept.whole || !src ? null : dl === "failed" ? "failed" : dl === "paused" ? "paused" : dl === "waiting" ? "waiting" : dl === "running" || fetching || kept.bytes > 0 ? "running" : null;
  const plainTotal = kept.size ?? m.meta.size ?? 0;
  const sealedTotal = kept.sealed ?? fetching?.total ?? 0;
  const downDone = sealedTotal ? ((fetching && down === "running" ? fetching.loaded : kept.bytes) / sealedTotal) * plainTotal : 0;
  const downShare = plainTotal ? Math.min(1, downDone / plainTotal) : 0;
  const up = ringState(out);
  const upTotal = out?.total ?? m.meta.size ?? 0;
  const upDone = out?.sent ?? (out ? (out.progress ?? out.done ?? 0) * upTotal : 0);
  const line = up
    ? { text: transferText(t, format, { state: up, done: upDone, total: upTotal, left: out?.left }), kind: up }
    : supply.waiting
      ? { text: t("media.fromChat"), kind: "waiting" as const }
      : down && plainTotal
      ? { text: transferText(t, format, { state: down, done: downDone, total: plainTotal, left: down === "running" ? fetching?.left : null }), kind: down }
      : null;
  const startDownload = () => {
    if (!src) return;
    gate.load();
    downloadFile(src, m.meta.name ?? name);
  };
  const ext = (/\.([a-z0-9]{1,5})$/i.exec(m.meta.name ?? "")?.[1] ?? "").toUpperCase();
  // A document on this device opens without a network, so the viewer's code (and a PDF's reader) is fetched ahead, once the
  // page is quiet, while there is a network to fetch it with. The service worker keeps it from then on.
  const onDevice = gate.onDevice && near;
  useEffect(() => {
    if (!onDevice) return;
    return whenIdle(() => import("./document-viewer").then((mod) => (ext === "PDF" ? mod.warmPdf() : undefined)), 1500);
  }, [onDevice, ext]);
  const details = [m.meta.pages ? t("thread.doc.pages", { count: m.meta.pages }) : null, ext || null, m.meta.size ? format.bytes(m.meta.size) : null].filter(Boolean).join(" · ");
  // Each kind of file has its own colour, so a PDF, a sheet and a text file read apart at a glance.
  const kind = DOC_KINDS[ext];
  // Every document opens in Parley's own viewer (components/parley/document-viewer.tsx), growing out of this message.
  const [viewing, setViewing] = useState(false);
  // Kept once opened, so closing plays out (the viewer shrinks back into this card) rather than vanishing.
  const [opened, setOpened] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const face = (
    <>
      <span
        className={cn("group-hover/doc:-translate-y-0.5 relative grid h-[46px] w-[38px] shrink-0 place-items-center rounded-[9px] transition-transform duration-base", !kind && (mine ? "bg-(--bubble-out-wash)/15" : "metal"))}
        style={kind ? { background: kind.color, color: "#fff" } : undefined}
      >
        <FileText size={19} strokeWidth={1.7} className={ext ? "-mt-3" : undefined} />
        {ext && <span className="absolute inset-x-0 bottom-[6px] text-center text-[8.5px] leading-none font-bold tracking-[0.04em]">{ext}</span>}
      </span>
      <span dir="auto" className="line-clamp-2 min-w-0 flex-1 text-start text-[14.5px] leading-snug font-medium [overflow-wrap:anywhere]">{name}</span>
    </>
  );
  return (
    <div ref={nearRef} className="group/doc flex w-full max-w-[272px] min-w-0 flex-col">
      <div ref={cardRef} className={cn("relative flex items-center gap-1 rounded-(--bubble-inner-radius) p-1", mine ? "bg-(--bubble-out-wash)/[0.08]" : "bg-foreground/[0.045]", className)}>
        {m.meta.src && !out ? (
          <a
            href={m.meta.src}
            target="_blank"
            rel="noreferrer"
            aria-label={t("thread.doc.open", { name })}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              setOpened(true);
              setViewing(true);
            }}
            className={cn("flex min-w-0 flex-1 items-center gap-3 rounded-[12px] p-1.5 transition-[background-color,transform] duration-150 active:scale-[0.98]", mine ? "hover:bg-(--bubble-out-wash)/[0.06]" : "hover:bg-foreground/[0.065]")}
          >
            {face}
          </a>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-3 p-1.5">{face}</div>
        )}
        {/* The control beside the name trades places with a small pop: the upload's ring, the download's ring (one ring
            through going, paused and waiting, its glyph turning over inside), Retry, or Download. */}
        <Swap
          id={out && (up || retryable(out.error)) ? "up" : down === "failed" && src ? "retry" : down && src ? "down" : src && !restricted && !out ? "save" : null}
          className="me-1 grid shrink-0 place-items-center"
        >
          {out && (up || retryable(out.error)) ? (
            <OutgoingControl size={36} tone="bubble" />
          ) : down === "failed" && src ? (
            <RetryDisc size={36} tone="bubble" onRetry={() => resumeDownload(src)} />
          ) : down && down !== "failed" && src ? (
            // One control through it all (state-button.tsx): the per cent as it comes, a ring while there is none to tell, and
            // a press to hold it or go on.
            <StateButton
              label={down === "paused" ? t("thread.transfer.resumeDownload") : t("thread.transfer.pauseDownload")}
              data-transfer={down}
              say={down === "paused" ? { id: "go", mark: <Download size={16} aria-hidden /> } : downShare > 0 ? { percent: downShare } : { ring: null }}
              className={mine ? "bg-(--bubble-out-wash)/15 text-current" : "bg-foreground/[0.07] text-foreground"}
              onClick={(e) => {
                e.stopPropagation();
                if (down !== "paused") return pauseDownload(src);
                gate.load();
                resumeDownload(src);
              }}
            />
          ) : src && !restricted && !out ? (
            // All of it here: saved from this device at once. Not here yet: brought onto this device first, part by part,
            // so a download cut off carries on rather than starting again, and saved once it is all here.
            <a
              href={src}
              download={m.meta.name}
              aria-label={t("thread.doc.download")}
              onClick={(e) => {
                e.preventDefault();
                if (kept.whole) {
                  void saveDoc(src, m.meta.name);
                  return;
                }
                startDownload();
              }}
              className={cn("grid size-9 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 active:scale-[0.92]", mine ? "bg-(--bubble-out-wash)/15 hover:bg-(--bubble-out-wash)/25" : "bg-foreground/[0.07] hover:bg-foreground/[0.12]")}
            >
              <SaveGlyph state={saveDocState} icon={<Download size={16} />} iconSize={16} size={36} className={mine ? "bg-(--bubble-out-wash)/15 text-current" : "bg-foreground/[0.07] text-foreground"} />
            </a>
          ) : null}
        </Swap>
      </div>
      <div className="flex min-h-[22px] items-center justify-between gap-3 px-2 pt-1 pb-0.5">
        {line ? (
          <span className="flex min-w-0 flex-1 items-center gap-1.5 text-[11.5px]" data-transfer-line={line.kind}>
            <TransferLine text={line.text} kind={line.kind} className="flex-1 opacity-80" tone={line.kind === "failed" ? "danger" : undefined} />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (out) out.onDiscard();
                else if (src && docId) void cancelDownload(src, docId, m.id);
              }}
              aria-label={out ? t("thread.send.cancelLabel", { name }) : t("thread.transfer.cancelDownload")}
              data-transfer-cancel
              className="hit-area relative -my-1 inline-flex h-6 shrink-0 items-center rounded-full px-2 text-[11.5px] font-semibold transition-[background-color,transform] duration-150 hover:bg-current/10 active:scale-[0.96]"
            >
              {t("thread.send.cancelSend")}
            </button>
          </span>
        ) : (
          <span className="min-w-0 truncate text-[11.5px] opacity-70">{details}</span>
        )}
        <Stamp m={m} mine={mine} />
      </div>
      {m.meta.src && opened && (
        <Suspense fallback={null}>
          <DocumentViewer
            open={viewing}
            src={m.meta.src}
            name={name}
            ext={ext}
            color={kind?.color}
            details={details}
            size={m.meta.size}
            onClose={() => setViewing(false)}
            origin={() => cardRef.current?.closest<HTMLElement>("[data-bubble]") ?? cardRef.current}
          />
        </Suspense>
      )}
    </div>
  );
}

const SPEEDS = [1, 1.5, 2];

// A voice message: play, a waveform you can tap or drag along, and under it how long is left and the time it was sent. While it
// plays, its speed (1×, 1.5×, 2×) stands by the length. Its words, when it has any, show under it once asked for from its menu.
const WAVE = 34;
export function VoiceNote({ m, mine, state, stamp }: { m: Message; mine: boolean; state: State; stamp: ReactNode }) {
  const { t, format } = useI18n();
  const out = useOutgoing();
  // Played by the one player of the whole app (voice-play.ts), so it goes on when the chat is left.
  const now = useVoice(m.id);
  const speed = useVoiceRate();
  const skips = useSkipSilence();
  const playing = !!now?.playing;
  const progress = now?.progress ?? 0;
  const length = now?.length || m.meta.duration || 0;
  // The words that came with it, or the ones this device wrote down (voice-words.ts).
  const heard = useHeard(m.id);
  const words = m.meta.transcript || (heard?.phase === "done" ? heard.text : "");
  const wordsShown = useWordsShown(m.id);
  const waveRef = useRef<HTMLDivElement>(null);
  const seekRef = useRef<(f: number) => void>(() => {});
  const seek = (f: number) => seekVoice(m, f);
  const bars = (m.meta.wave ?? Array.from({ length: 30 }, (_, i) => 0.3 + ((i * 37) % 7) / 10)).slice(0, 32);
  // A note with no known length (an audio file whose length the browser can't tell yet) plays as four seconds.
  const span = length || 4;

  // Voice messages that load by themselves (Settings → Chats → Media auto-download) get their audio made now, so the
  // file starts coming in before anyone taps play. Otherwise the audio is made on the first tap.
  const gate = useMediaGate(m, mine, "audio");
  const prefetch = gate.show;
  const audioSrc = m.meta.src;
  useEffect(() => {
    if (!prefetch || !audioSrc) return;
    const a = new Audio(audioSrc);
    a.preload = "auto";
    return () => {
      a.removeAttribute("src");
    };
  }, [prefetch, audioSrc]);

  useEffect(() => {
    seekRef.current = seek;
  });

  const cycleSpeed = () => setVoiceRate(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]);

  // Tapping or dragging along the waveform moves through the note. The listeners are the element's own, so the
  // touch never reaches the bubble's swipe-to-reply or long press.
  useEffect(() => {
    const el = waveRef.current;
    if (!el) return;
    let dragging = false;
    const at = (x: number) => {
      const r = el.getBoundingClientRect();
      const f = (x - r.left) / r.width;
      return getComputedStyle(el).direction === "rtl" ? 1 - f : f;
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      dragging = true;
      el.setPointerCapture?.(e.pointerId);
      seekRef.current(at(e.clientX));
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      e.stopPropagation();
      seekRef.current(at(e.clientX));
    };
    const up = () => {
      dragging = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  const clockText = (sec: number) => format.callDuration(Math.max(0, Math.round(sec))) || `${format.number(0)}:${format.number(0)}${format.number(0)}`;

  const live = playing || !!now;
  // The waveform as it is drawn: the note's own, brought to the number of bars there is room for.
  const drawn = Array.from({ length: WAVE }, (_, i) => {
    const part = bars.slice(Math.floor((i * bars.length) / WAVE), Math.max(Math.floor((i * bars.length) / WAVE) + 1, Math.floor(((i + 1) * bars.length) / WAVE)));
    return Math.max(...part);
  });

  return (
    <div className="flex w-[258px] max-w-full flex-col">
      <div className="flex items-center gap-2.5">
        {out && (ringState(out) || retryable(out.error)) ? (
          <OutgoingControl size={42} tone="bubble" />
        ) : (
          <button
            type="button"
            data-voice-play
            onClick={() => toggleVoice(m)}
            aria-label={playing ? t("thread.voice.pause") : t("thread.voice.play")}
            className={cn("hit-area relative grid size-[42px] shrink-0 place-items-center rounded-full transition-transform duration-150 active:scale-[0.9]", mine ? "bg-(--bubble-out-wash)/18" : "metal")}
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span key={playing ? "pause" : "play"} initial={{ transform: "scale(0.5)", opacity: 0 }} animate={{ transform: "scale(1)", opacity: 1 }} exit={{ transform: "scale(0.5)", opacity: 0 }} transition={spring} className="grid place-items-center">
                {playing ? <Pause size={18} fill="currentColor" strokeWidth={0} /> : <Play size={17} fill="currentColor" className="ms-0.5" />}
              </motion.span>
            </AnimatePresence>
          </button>
        )}
        <div className="min-w-0 flex-1">
          <div
            ref={waveRef}
            data-wave
            role="slider"
            tabIndex={0}
            aria-label={t("thread.voice.position")}
            aria-valuemin={0}
            aria-valuemax={Math.round(span)}
            aria-valuenow={Math.round(progress * span)}
            aria-valuetext={clockText(progress * span)}
            onKeyDown={(e) => {
              const back = e.key === "ArrowLeft" || e.key === "ArrowDown";
              const on = e.key === "ArrowRight" || e.key === "ArrowUp";
              if (!back && !on) return;
              e.preventDefault();
              const rtl = getComputedStyle(e.currentTarget).direction === "rtl" && (e.key === "ArrowLeft" || e.key === "ArrowRight");
              seek(progress + ((on ? 1 : -1) * (rtl ? -1 : 1)) * 0.05);
            }}
            className="relative flex h-[26px] w-full cursor-pointer touch-none items-center justify-between rounded-md outline-none"
          >
            {drawn.map((h, i) => (
              <span
                key={i}
                className={cn("w-[2.5px] shrink-0 rounded-full transition-colors duration-150", (i + 0.5) / WAVE <= progress ? "bg-current" : "bg-current/35")}
                style={{ height: `${Math.max(12, h * 100)}%` }}
              />
            ))}
          </div>
          <div className="mt-[3px] flex h-[15px] items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              <span className="text-[11.5px] leading-none font-medium tabular-nums opacity-80" dir="ltr">{clockText(live ? span * (1 - progress) : span)}</span>
              <AnimatePresence initial={false}>
                {live && (
                  <motion.button
                    key="speed"
                    type="button"
                    onClick={cycleSpeed}
                    aria-label={t("thread.voice.speed", { speed: `${format.number(speed)}×` })}
                    initial={{ transform: "scale(0.6)", opacity: 0 }}
                    animate={{ transform: "scale(1)", opacity: 1 }}
                    exit={{ transform: "scale(0.6)", opacity: 0 }}
                    transition={spring}
                    className={cn("hit-area relative h-[17px] min-w-[30px] rounded-full px-1.5 text-[11px] leading-none font-semibold tabular-nums", mine ? "bg-(--bubble-out-wash)/15" : "bg-foreground/[0.08]")}
                  >
                    <bdi dir="ltr">{format.number(speed)}×</bdi>
                  </motion.button>
                )}
                {live && (
                  <motion.button
                    key="skip"
                    type="button"
                    role="switch"
                    aria-checked={skips}
                    onClick={() => setSkipSilence(!skips)}
                    aria-label={t("thread.voice.skipSilence")}
                    title={t("thread.voice.skipSilence")}
                    initial={{ transform: "scale(0.6)", opacity: 0 }}
                    animate={{ transform: "scale(1)", opacity: 1 }}
                    exit={{ transform: "scale(0.6)", opacity: 0 }}
                    transition={spring}
                    className={cn("hit-area relative grid h-[17px] w-[26px] place-items-center rounded-full", skips ? "bg-current" : mine ? "bg-(--bubble-out-wash)/15" : "bg-foreground/[0.08]")}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={cn("rtl:-scale-x-100", skips && (mine ? "text-(--bubble-out)" : "text-(--bubble-in)"))}>
                      <path d="M3 10v4M6.5 7v10M20.9 10v4M17.5 7v10M9.3 13.4c1-2.6 4.4-2.6 5.4 0M15.1 10.9l-.3 2.7-2.6-.5" />
                    </svg>
                  </motion.button>
                )}
              </AnimatePresence>
            </span>
            {stamp}
          </div>
        </div>
      </div>
      {words ? (
        <p className={wordsShown ? "mt-2 border-t border-current/12 pt-2 text-start text-[14px] leading-[19px] [overflow-wrap:anywhere]" : "sr-only"} dir="auto">
          <span className="sr-only">{t("thread.voice.transcript")}: </span>
          {words}
        </p>
      ) : (
        // How the writing-down on this device is going (voice-transcribe.tsx).
        <HeardWords messageId={m.id} lang={state.settings.language} />
      )}
      <span className="sr-only">{mine ? t("thread.voice.yours") : t("thread.voice.theirs")}</span>
    </div>
  );
}




// The typing bubble on screen, if any, so the message it turns into can grow out of it (MessageRowView, morphs).
let typingEl: HTMLElement | null = null;
// Where it stood on screen, taken as the message is first drawn: once the message is in the page it has pushed it down.
let typingAt: { rect: DOMRect; photo: DOMRect | null } | null = null;
const typingPhoto = (el: HTMLElement) => el.closest("[data-typing-row]")?.querySelector<HTMLElement>("[data-typing-photo] > *") ?? null;
function typingLive(from: string) {
  if (!typingEl?.isConnected || typingEl.dataset.typer !== from) return false;
  const rect = typingEl.getBoundingClientRect();
  typingAt = { rect, photo: typingPhoto(typingEl)?.getBoundingClientRect() ?? null };
  return rect.height > 0;
}
// Its capsule and photo, where they are, and hidden at once: the message takes over from here.
function typingTake() {
  const el = typingEl;
  const at = typingAt;
  if (!el?.isConnected || !at) return null;
  const row = el.closest<HTMLElement>("[data-typing-row]");
  const face = typingPhoto(el);
  const took = { rect: at.rect, inside: el.cloneNode(true) as HTMLElement, photo: face && at.photo ? { rect: at.photo, copy: face.cloneNode(true) as HTMLElement } : null };
  // Its room goes with it at once: the message has taken it.
  if (row) row.style.display = "none";
  return took;
}

// How wide each kind's capsule is: it stretches from one to the next as someone goes from typing to recording.
const TYPING_WIDTH: Record<TypingKind, number> = { typing: 66, recording: 141, recordingVideo: 141, sendingPhoto: 98, sendingFile: 98 };
const TYPING_IN = { type: "spring", visualDuration: 0.36, bounce: 0.34 } as const;
const TYPING_OUT = { duration: 0.24, ease: [0.4, 0, 0.6, 1] } as const;

// The bubble shown while someone is typing. It swells out of the corner its tail is in as the messages make room for it, its
// dots coming up one after the other; when they stop it draws back into that corner and the room closes. When what they were
// at arrives, it turns into it instead (grow, lib/send-flight.ts).
export function TypingBubble({ id, kind, line, name, hue, photo, isGroup }: { id: string; kind: TypingKind; line: string; name?: string; hue?: number; photo?: string; isGroup: boolean }) {
  const still = useReduceMotion();
  const Icon = kind === "sendingPhoto" ? ImageIcon : kind === "sendingFile" ? FileUp : Mic;
  const row = useRef<HTMLDivElement>(null);
  // At the foot of the chat, the chat stays at its foot while the room opens and closes. Whether it was there is taken before.
  const foot = useRef<HTMLElement | null>(null);
  const [present] = usePresence();
  useLayoutEffect(() => {
    const el = row.current?.closest<HTMLElement>("[data-thread-scroll]") ?? null;
    foot.current = el && el.scrollHeight - el.scrollTop - el.clientHeight < 90 ? el : null;
  }, [present]);
  // A message that grew out of it hid it (takeTyping): gone straight back to typing, or on to recording, it is there again.
  useLayoutEffect(() => {
    if (present && row.current) row.current.style.display = "";
  }, [present, kind]);
  const keep = () => {
    if (foot.current) foot.current.scrollTop = foot.current.scrollHeight;
  };
  const grownFrom = "0% 0%";
  // A voice or video message being recorded says so under it, with a light passing along the words.
  const says = kind === "recording" || kind === "recordingVideo";
  const room = says ? 75 : 54;
  const dots = [0, 1, 2].map((i) => (
    <motion.span key={i} className="block" initial={still ? false : { opacity: 0, scale: 0.2 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.4, delay: 0.09 + i * 0.05 }}>
      <i className="act-dot" style={{ animationDelay: `${i * 150}ms` }} />
    </motion.span>
  ));
  return (
    <motion.div
      ref={row}
      data-typing-row={kind}
      key="typing"
      initial={{ height: still ? room : 0 }}
      animate={{ height: room }}
      exit={{ height: 0, transition: still ? { duration: 0 } : TYPING_OUT }}
      transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }}
      onUpdate={keep}
      className={cn("act relative", still && "act-still")}
      role="status"
      aria-live="polite"
      aria-label={line}
    >
      <div className="absolute inset-x-0 top-3 flex items-end gap-2">
        {isGroup && (
          <motion.div data-typing-photo className="w-7 shrink-0" initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: still ? 1 : 0.4, transition: TYPING_OUT }} transition={TYPING_IN}>
            {name && <Avatar name={name} hue={hue ?? 0} photo={photo} size={28} />}
          </motion.div>
        )}
        <motion.span
          className="flex rtl:origin-top-right"
          style={{ transformOrigin: grownFrom }}
          initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.18, filter: "blur(6px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
          exit={still ? { opacity: 0 } : { opacity: 0, scale: 0.3, filter: "blur(5px)", transition: { ...TYPING_OUT, opacity: { duration: 0.2, delay: 0.04 } } }}
          transition={{ ...TYPING_IN, opacity: { duration: 0.14 }, filter: { duration: 0.2 } }}
        >
          <motion.span
            ref={(el) => {
              if (el) typingEl = el;
              else if (typingEl && !typingEl.isConnected) typingEl = null;
            }}
            data-typer={id}
            initial={false}
            animate={{ width: TYPING_WIDTH[kind] }}
            transition={still ? { duration: 0 } : { type: "spring", visualDuration: 0.34, bounce: 0.22 }}
            className="relative flex h-[42px] items-center rounded-[21px] rounded-ss-none bg-(--bubble-in) shadow-[0_1px_1px_rgb(31_29_26/0.07)]"
          >
            <Tail mine={false} />
            <span className="absolute inset-0 overflow-hidden rounded-[inherit]">
            <AnimatePresence initial={false}>
              <motion.span
                key={kind}
                aria-hidden
                initial={still ? { opacity: 0 } : { opacity: 0, filter: "blur(5px)", scale: 0.86 }}
                animate={{ opacity: 1, filter: "blur(0px)", scale: 1, transitionEnd: { filter: "none" } }}
                exit={{ opacity: 0, filter: "blur(5px)", transition: { duration: 0.14 } }}
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="absolute inset-y-0 start-0 flex items-center gap-2.5 ps-3.5"
              >
                {kind === "typing" ? (
                  <span className="flex items-center gap-[5px] ps-[2.5px]">{dots}</span>
                ) : kind === "recording" || kind === "recordingVideo" ? (
                  <>
                    <VoiceMark video={kind === "recordingVideo"} />
                    <VoiceDots still={still} />
                  </>
                ) : (
                  <>
                    <span className="act-ink grid size-[26px] place-items-center rounded-full text-white">
                      <Icon size={14} strokeWidth={2.4} />
                    </span>
                    <span className="flex items-center gap-[5px]">{dots}</span>
                  </>
                )}
              </motion.span>
            </AnimatePresence>
            </span>
          </motion.span>
        </motion.span>
      </div>
      <AnimatePresence initial={false}>
        {says && (
          <motion.p key="says" aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14 } }} transition={{ duration: 0.24 }} className={cn("absolute end-3 top-[58px] truncate text-[12.5px] leading-[17px]", isGroup ? "start-[38px]" : "start-0.5")}>
            <span className="act-line">{line}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ----- Interaction helpers -----

function HoverTools({ onReact, onMenu }: { onReact: (r: DOMRect) => void; onMenu: (r: DOMRect) => void }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-0.5 self-center opacity-0 transition-opacity duration-150 group-hover:opacity-100 focus-within:opacity-100">
      <button
        aria-label={t("thread.react.open")}
        onClick={(e) => onReact(e.currentTarget.getBoundingClientRect())}
        className="hit-area relative grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.07] hover:text-foreground"
      >
        <Smile size={16} />
      </button>
      <button
        aria-label={t("thread.msg.options")}
        onClick={(e) => onMenu(e.currentTarget.getBoundingClientRect())}
        className="hit-area relative grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.07] hover:text-foreground"
      >
        <ChevronDown size={16} />
      </button>
    </div>
  );
}

// A finger on a message, as Telegram's Android app has it: held (a third of a second), it starts picking messages with this one
// picked; two taps on the bubble (not on a photo, a link or a button in it) open its menu, the message lifting out with its
// reactions. With a mouse neither: the right button and the hover keys do that.
const PRESSABLE = "a, button, input, textarea, select, video, audio, [role=button], [role=slider], [role=link], [data-chip], [contenteditable]";
function useLongPress(onLong: (x: number, y: number) => void, onTap: ((x: number, y: number) => void) | null, disabled: boolean) {
  const timer = useRef<number | undefined>(undefined);
  const once = useRef({ x: 0, y: 0, at: -1000 });
  const start = useRef<{ x: number; y: number; at: number; long: boolean; moved: boolean; target: EventTarget | null } | null>(null);
  return {
    onPointerDown: (e: ReactPointerEvent) => {
      if (disabled || e.pointerType === "mouse") return;
      start.current = { x: e.clientX, y: e.clientY, at: performance.now(), long: false, moved: false, target: e.target };
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        if (!start.current) return;
        start.current.long = true;
        haptic("light");
        // The finger lifting must not also tap what is under it.
        swallowNextClick();
        onLong(start.current.x, start.current.y);
        // A third of a second, as a phone's own long press: at 420 ms the hold felt like waiting before anything happened.
      }, 340);
    },
    onPointerUp: (e?: ReactPointerEvent) => {
      window.clearTimeout(timer.current);
      const s = start.current;
      start.current = null;
      if (!s || s.long || s.moved || !onTap || !e || e.type !== "pointerup") return;
      if (performance.now() - s.at > 340) return;
      // A tap on something of its own (a photo, a link, a button, a chip) is that thing's.
      if (s.target instanceof Element && s.target.closest(PRESSABLE)) return;
      // Words being picked out are the browser's.
      if (window.getSelection()?.toString()) return;
      const now = performance.now();
      const last = once.current;
      if (now - last.at > 320 || Math.hypot(s.x - last.x, s.y - last.y) > 32) {
        once.current = { x: s.x, y: s.y, at: now };
        return;
      }
      once.current.at = -1000;
      // The menu opens under the finger; the click that follows must not tap one of its rows.
      swallowNextClick(true);
      onTap(s.x, s.y);
    },
    onPointerMove: (e: ReactPointerEvent) => {
      if (!start.current) return;
      if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) {
        start.current.moved = true;
        window.clearTimeout(timer.current);
      }
    },
  };
}

// Web addresses stay whole and never break mid-word. The words between them carry WhatsApp's marks (*bold*, _italic_,
// ~strike~, ```mono```), and a web address is never read for marks.
function linkify(text: string, chatId?: string): ReactNode[] {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((p, i) =>
    /^https?:\/\//.test(p) ? (
      <a key={i} href={p} target="_blank" rel="noreferrer" onClick={(e) => guardLink(e, p)} className="break-words underline underline-offset-2 decoration-current/50">
        {p}
      </a>
    ) : (
      <Fragment key={i}>{chatId ? withPlaces(p, chatId) : formatText(p)}</Fragment>
    ),
  );
}

// Places named in the words ("at Elmwood Roasters") underlined, each opening its card (place-card.tsx, off a chat's first load).
function withPlaces(text: string, chatId: string): ReactNode[] {
  const found = findPlaces(text);
  if (!found.length) return formatText(text);
  const out: ReactNode[] = [];
  let at = 0;
  found.forEach((f, i) => {
    if (f.start > at) out.push(<Fragment key={`t${i}`}>{formatText(text.slice(at, f.start))}</Fragment>);
    out.push(<PlaceName key={`p${i}`} name={f.name} chatId={chatId} />);
    at = f.end;
  });
  if (at < text.length) out.push(<Fragment key="end">{formatText(text.slice(at))}</Fragment>);
  return out;
}

// The words with their marks drawn: bold, italic, struck through, or monospace in a small box.
function formatText(text: string): ReactNode[] {
  return parseMarks(text).map((node, i) => markNode(node, i));
}

// An emoji joined from others with U+200D (👩‍💻, 🏳️‍🌈, a family) is drawn in the device's emoji font (globals.css,
// emoji-text): in the app's stack the joiner would fetch every script face that lists it.
const JOINED_EMOJI = /(\p{Extended_Pictographic}(?:\u{FE0F}|\p{Emoji_Modifier})?(?:\u{200D}\p{Extended_Pictographic}(?:\u{FE0F}|\p{Emoji_Modifier})?)+)/u;
const JOINED_SPLIT = new RegExp(JOINED_EMOJI.source, "gu");
function withEmoji(text: string): ReactNode {
  if (!text.includes("\u200D") || !JOINED_EMOJI.test(text)) return text;
  return text.split(JOINED_SPLIT).map((part, i) => (i % 2 ? <span key={i} className="emoji-text">{part}</span> : part));
}

function markNode(node: Inline, key: number): ReactNode {
  if (typeof node === "string") return <Chipped key={key} text={node} />;
  const kids = node.children.map((c, i) => markNode(c, i));
  switch (node.mark) {
    case "bold":
      return <strong key={key} className="font-semibold">{kids}</strong>;
    case "italic":
      return <em key={key}>{kids}</em>;
    case "strike":
      return <s key={key}>{kids}</s>;
    case "mono":
      return <code key={key} className="whitespace-pre-wrap rounded-[5px] bg-foreground/[0.08] px-1 py-px font-mono text-[0.9em]">{kids}</code>;
  }
}

// ----- Dates, times and amounts in text -----

// The patterns behind the chips are built the first time they read something, which held up the first chat opened. They read a
// line of their own while the app rests, so they are ready by then.
if (typeof window !== "undefined") whenIdle(async () => void findChips("Lunch tomorrow at 7:30 pm, $20 each", Date.now()), 1200);

// The chips of the message being drawn (lib/chips.ts), by the words they cover, and what tapping one does.
const ChipContext = createContext<{ byWords: Map<string, Chip>; pattern: RegExp; open: (c: Chip) => void } | null>(null);

// Opening a chip is the chat's business (thread.tsx listens): Remind me at that time, or pay that amount.
export type ChipOpen = { messageId: string; chip: Chip };
export const CHIP_EVENT = "parley:chip";

function ChipProvider({ m, children }: { m: Message; children: ReactNode }) {
  const value = useMemo(() => {
    if (m.kind !== "text" || m.meta.undecryptable) return null;
    const chips = findChips(m.body, m.createdAt);
    if (!chips.length) return null;
    const byWords = new Map(chips.map((c) => [m.body.slice(c.start, c.end), c]));
    const words = [...byWords.keys()].sort((a, b) => b.length - a.length).map(escapeRe);
    return {
      byWords,
      pattern: new RegExp(`(${words.join("|")})`, "g"),
      open: (chip: Chip) => window.dispatchEvent(new CustomEvent<ChipOpen>(CHIP_EVENT, { detail: { messageId: m.id, chip } })),
    };
  }, [m.kind, m.meta.undecryptable, m.body, m.createdAt, m.id]);
  return value ? <ChipContext.Provider value={value}>{children}</ChipContext.Provider> : <>{children}</>;
}

// Plain words, with any chip in them drawn as a quiet dotted underline that opens what it's for.
function Chipped({ text }: { text: string }) {
  const chips = useContext(ChipContext);
  if (!chips) return <>{withEmoji(text)}</>;
  const parts = text.split(chips.pattern);
  if (parts.length === 1) return <>{withEmoji(text)}</>;
  return (
    <>
      {parts.map((part, i) => {
        const chip = i % 2 ? chips.byWords.get(part) : undefined;
        if (!chip) return <Fragment key={i}>{withEmoji(part)}</Fragment>;
        return (
          <button
            key={i}
            type="button"
            data-chip={chip.kind}
            onClick={(e) => {
              e.stopPropagation();
              chips.open(chip);
            }}
            className="inline cursor-pointer rounded-[4px] text-start underline decoration-current/50 decoration-dotted decoration-[1.5px] underline-offset-[3px] transition-[text-decoration-color] duration-150 hover:decoration-current [font:inherit] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current/40"
          >
            {part}
          </button>
        );
      })}
    </>
  );
}

// ----- Mentions and links in text -----

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A message's words, with web links made into links and each mention ("@Ben Pin", "@everyone") shown
// as the person's name in their colour. A mention of you is lifted a little further. Tapping someone
// else's name opens your chat with them.
function RichText({ m, text, state, mine, onOpenContact }: { m: Message; text: string; state: State; mine: boolean; onOpenContact: (id: Id) => void }) {
  const labels = mentionLabels(m, state.users);
  if (!labels.length) return <>{linkify(text, m.kind === "text" ? m.chatId : undefined)}</>;
  const byLabel = new Map(labels.map((l) => [l.label, l.id]));
  const pattern = new RegExp(`(https?:\\/\\/[^\\s]+|${labels.map((l) => escapeRe(l.label)).join("|")})`, "g");
  return (
    <>
      {text.split(pattern).map((part, i) => {
        if (/^https?:\/\//.test(part)) return <Fragment key={i}>{linkify(part)}</Fragment>;
        const id = byLabel.get(part);
        if (!id) return <Fragment key={i}>{m.kind === "text" ? withPlaces(part, m.chatId) : formatText(part)}</Fragment>;
        return <Mention key={i} id={id} label={part} state={state} mine={mine} onOpen={onOpenContact} />;
      })}
    </>
  );
}

// The words of a text message. Without a code block it is the paragraph it always was. With one, the words and the blocks
// stack in the order they were written, and the time sits after the last words, or under a block that ends the message.
// A long message shows its first part, and "Show more" opens the rest. The cut is at a space, so no word is split.
const LONG_TEXT = 600;
function TextBody(props: { m: Message; state: State; mine: boolean; onOpenContact: (id: Id) => void }) {
  return (
    <ChipProvider m={props.m}>
      <TextBodyInner {...props} />
    </ChipProvider>
  );
}

function TextBodyInner({ m, state, mine, onOpenContact }: { m: Message; state: State; mine: boolean; onOpenContact: (id: Id) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (m.meta.locAsk) return <LocationAsk m={m} mine={mine} stamp={<Stamp m={m} mine={mine} />} />;
  const parts = splitCodeBlocks(m.body);
  if (!parts.some((p) => p.code)) {
    const long = m.body.length > LONG_TEXT;
    const cut = long && !open ? Math.max(0, m.body.lastIndexOf(" ", 480)) || 480 : m.body.length;
    const text = long && !open ? `${m.body.slice(0, cut).trimEnd()}…` : m.body;
    return (
      <p data-flight-text dir="auto" className="select-text text-start text-(length:--msg-text,0.9375rem) leading-[1.42] [overflow-wrap:anywhere] whitespace-pre-wrap">
        <RichText m={m} text={text} state={state} mine={mine} onOpenContact={onOpenContact} />
        {long && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="ms-1 inline font-semibold opacity-80 hover:underline"
          >
            {open ? t("thread.text.less") : t("thread.text.more")}
          </button>
        )}
        <Stamp m={m} mine={mine} inline />
      </p>
    );
  }
  const last = parts.length - 1;
  return (
    <div className="flex min-w-0 max-w-full flex-col gap-1.5">
      {parts.map((part, i) =>
        part.code ? (
          <CodeBlock key={i} code={part.text} lang={part.lang} mine={mine} />
        ) : (
          <p key={i} data-flight-text={i === 0 ? "" : undefined} dir="auto" className="select-text text-start text-(length:--msg-text,0.9375rem) leading-[1.42] [overflow-wrap:anywhere] whitespace-pre-wrap">
            <RichText m={m} text={part.text} state={state} mine={mine} onOpenContact={onOpenContact} />
            {i === last && <Stamp m={m} mine={mine} inline />}
          </p>
        ),
      )}
      {parts[last].code && (
        <div className="-mt-0.5 flex justify-end">
          <Stamp m={m} mine={mine} />
        </div>
      )}
    </div>
  );
}

// A code block: monospace, each line as written, in a panel of the bubble's own ink. It shows its language when one was
// given, and a Copy action that copies the code without its fences. A line too long for the bubble scrolls sideways
// rather than wrapping.
function CodeBlock({ code, lang, mine }: { code: string; lang: string; mine: boolean }) {
  const { t } = useI18n();
  const { toast } = useApp();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const scroller = useRef<HTMLPreElement>(null);
  useCodeScroll(scroller);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = () => {
    void copyToClipboard(code).then((ok) => {
      if (!ok) return toast(t("common.copyFailed"));
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    });
  };
  return (
    <div
      dir="ltr"
      className={cn(
        "min-w-0 max-w-full overflow-hidden rounded-[12px] text-start shadow-[inset_0_0_0_1px_rgb(127_127_127/0.14)]",
        mine ? "bg-current/[0.1]" : "bg-current/[0.055]",
      )}
    >
      <div className="flex items-center justify-between gap-2 ps-3 pe-1.5 pt-1">
        <span className="min-w-0 truncate font-mono text-[11px] opacity-60">{lang}</span>
        <button
          type="button"
          aria-live="polite"
          onClick={(e) => {
            e.stopPropagation();
            copy();
          }}
          onPointerDown={(e) => e.stopPropagation()}
          className="flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium opacity-75 transition-[opacity,background-color,transform] duration-150 hover:bg-current/[0.08] hover:opacity-100 active:scale-[0.96]"
        >
          {copied ? <Check size={12} strokeWidth={2.2} aria-hidden /> : <Copy size={12} strokeWidth={1.9} aria-hidden />}
          {copied ? t("common.copied") : t("common.copy")}
        </button>
      </div>
      <pre
        ref={scroller}
        tabIndex={0}
        className="focus-inset overflow-x-auto px-3 pt-1 pb-2.5 font-mono text-[13px] leading-[1.5] whitespace-pre [tab-size:2] [scrollbar-width:thin]"
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

// On a phone the bubble can be dragged sideways (swipe to reply). A sideways swipe that starts on a code block wider than
// the bubble scrolls the block instead: the bubble's drag never starts there, and the block moves with the finger. A
// swipe that is mostly up or down goes to the chat as usual.
function useCodeScroll(ref: { current: HTMLPreElement | null }) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let active = false;
    let sideways = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "touch" || el.scrollWidth <= el.clientWidth) return;
      active = true;
      sideways = false;
      startX = lastX = e.clientX;
      startY = e.clientY;
      e.stopPropagation();
    };
    const move = (e: PointerEvent) => {
      if (!active) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      if (!sideways) {
        const across = Math.abs(e.clientX - startX);
        if (across < 6 || across < Math.abs(e.clientY - startY)) return;
        sideways = true;
      }
      el.scrollLeft -= dx;
    };
    const up = () => {
      active = false;
      sideways = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [ref]);
}

function Mention({ id, label, state, mine, onOpen }: { id: Id; label: string; state: State; mine: boolean; onOpen: (id: Id) => void }) {
  const { t } = useI18n();
  const you = id === state.me.id;
  const everyone = id === EVERYONE;
  const hue = everyone ? state.users[state.me.id]?.hue ?? 0 : (state.users[id]?.hue ?? 0);
  const tone = mine ? "name-ink-bright" : "name-ink";
  const lift = you || everyone ? (mine ? "bg-(--bubble-out-wash)/14" : "bg-[hsl(var(--nh)_70%_50%/0.13)] dark:bg-[hsl(var(--nh)_70%_60%/0.18)]") : "";
  const style = { "--nh": hue } as CSSProperties;
  if (you || everyone) {
    return (
      <span data-mention={id} className={cn("rounded-[5px] px-[2px] font-semibold", everyone ? "" : tone, lift)} style={style}>
        {label}
      </span>
    );
  }
  return (
    <button
      type="button"
      data-mention={id}
      onClick={(e) => {
        e.stopPropagation();
        onOpen(id);
      }}
      aria-label={t("thread.mention.message", { name: label.slice(1) })}
      className={cn("rounded-[5px] font-semibold underline-offset-2 hover:underline", tone)}
      style={style}
    >
      {label}
    </button>
  );
}

// A home page is often titled with the site's own name: it is said once.
const sameName = (a: string, b: string | undefined) => a.trim().toLowerCase() === (b ?? "").trim().toLowerCase();

// A link's card: the page's picture, site name, title and two lines of description. A wide picture runs
// across the top; a small or square one sits beside the words.
function LinkCard({ preview, mine, className }: { preview: LinkPreview; mine: boolean; className?: string }) {
  const ratio = preview.w && preview.h ? preview.w / preview.h : 0;
  const wide = !!preview.image && (preview.w ?? 0) >= 320 && ratio >= 1.3;
  return (
    <a
      href={preview.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => guardLink(e, preview.url)}
      data-link-preview
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-(--bubble-inner-radius) text-start transition-colors",
        mine ? "bg-(--bubble-out-wash)/[0.09] hover:bg-(--bubble-out-wash)/[0.14]" : "bg-foreground/[0.05] hover:bg-foreground/[0.08]",
        className,
      )}
    >
      {wide && (
        // eslint-disable-next-line @next/next/no-img-element
        <img ref={revealWhenLoaded} src={preview.image} alt="" loading="lazy" decoding="async" className="aspect-[1.91/1] w-full bg-foreground/[0.06] object-cover" />
      )}
      <span className="flex items-start gap-3 px-3 pt-2 pb-2.5">
        <span className="min-w-0 flex-1">
          {preview.site && !sameName(preview.site, preview.title) && <span className="block truncate text-[12px] font-medium opacity-70">{preview.site}</span>}
          <span dir="auto" className="mt-0.5 line-clamp-2 text-[14px] leading-snug font-semibold">{preview.title}</span>
          {preview.description && <span dir="auto" className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug opacity-75">{preview.description}</span>}
        </span>
        {!wide && preview.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={revealWhenLoaded} src={preview.image} alt="" loading="lazy" decoding="async" className="mt-0.5 size-[58px] shrink-0 rounded-[9px] bg-foreground/[0.06] object-cover" />
        )}
      </span>
    </a>
  );
}

// ----- View once -----

// A view once photo or video. Nothing of it shows in the chat. The recipient opens it full screen once;
// it then reads "Opened" on every device they have, and the server won't serve the file to them again.
// The sender sees whether it has been opened.
// A file fetched fresh (never from a cache) as a blob: address of its own, or null when it can't be had.
async function fetchObjectUrl(src: string): Promise<string | null> {
  try {
    const r = await fetch(src, { cache: "no-store", credentials: "same-origin" });
    return r.ok ? URL.createObjectURL(await r.blob()) : null;
  } catch {
    return null;
  }
}

function ViewOnceBubble({ m, state, mine, tail, header, senderName }: { m: Message; state: State; mine: boolean; tail: boolean; header: ReactNode; senderName: string }) {
  const { toast, send, sendWithUpload } = useApp();
  const { t, format, errorText } = useI18n();
  const mounted = useMounted();
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<{ url: string; kind: "image" | "video" | "voice" } | null>(null);
  const voice = m.kind === "voice";
  const video = m.kind === "video";
  const isText = m.kind === "text";
  const [words, setWords] = useState<string | null>(null);
  const noun = isText ? t("media.viewOnce.textNoun") : voice ? t("thread.preview.voice") : isVideoNote(m) ? t("thread.preview.videoNote") : video ? t("thread.preview.video") : t("thread.preview.photo");
  const openedBy = m.meta.openedBy ?? [];
  const opened = mine ? openedBy.length > 0 : openedBy.includes(state.me.id);
  const group = state.chats.find((c) => c.id === m.chatId)?.kind !== "direct";
  // Opened, it stays in the chat as Opened. Whoever opened it can ask to see it again; the sender then has Send again under it,
  // which sends it one more time as a message of its own. Asked for once, and sent again once, from each message.
  const [asked, setAsked] = useState(false);
  const asking = asked || !!m.meta.askedBy?.includes(state.me.id);
  const wanted = mine && !m.meta.resent && !!m.meta.askedBy?.length;
  const ask = () => {
    if (asking) return;
    setAsked(true);
    void answered(() => askViewOnceAgain(m.id)).then((res) => {
      if (res.ok) return;
      setAsked(false);
      toast(errorText(res));
    });
  };
  const again = async () => {
    if (busy) return;
    setBusy(true);
    if (isText) send(m.chatId, { kind: "text", body: m.body, meta: { viewOnce: true } });
    else {
      // The sender's own copy, opened on this device and sealed anew under a key of its own.
      const blob = m.meta.src ? await fetch(m.meta.src, { credentials: "same-origin" }).then((r) => (r.ok ? r.blob() : null), () => null) : null;
      if (!blob?.size) {
        setBusy(false);
        return toast(video ? t("errors.media.videoNotLoaded") : t("errors.media.photoNotLoaded"));
      }
      const { w, h, duration, videoNote } = m.meta;
      const meta = { w, h, ...(duration ? { duration } : {}), ...(videoNote ? { videoNote } : {}), viewOnce: true };
      const preview = URL.createObjectURL(blob);
      sendWithUpload(
        m.chatId,
        { kind: voice ? "voice" : video ? "video" : "image", body: "", meta: { src: preview, ...meta } },
        async (report, signal) => {
          const id = mediaIdFor(blob);
          const res = await uploadBlob(id, blob, { encrypt: true, forMessage: true, once: true, signal, onProgress: report });
          return res.ok ? { ok: true, meta: { src: `/media/${id}`, ...meta } } : res;
        },
        () => URL.revokeObjectURL(preview),
      );
    }
    const res = await answered(() => viewOnceSentAgain(m.id));
    setBusy(false);
    if (!res.ok) toast(errorText(res));
  };

  const open = async () => {
    if (busy || opened || mine) return;
    setBusy(true);
    // The words are kept from this copy before opening, which takes them out of it.
    const said = isText ? m.body : null;
    const res = await answered(() => openViewOnceMessage(m.id));
    if (!res.ok) {
      setBusy(false);
      return toast(errorText(res));
    }
    if (res.kind === "text") {
      setBusy(false);
      setWords(said ?? "");
      return;
    }
    const url = await fetchObjectUrl(res.src);
    setBusy(false);
    if (url) setShown({ url, kind: res.kind });
    else toast(video ? t("errors.media.videoNotLoaded") : t("errors.media.photoNotLoaded"));
  };

  const close = () => {
    if (shown) URL.revokeObjectURL(shown.url);
    setShown(null);
  };

  let title: string;
  let detail: string;
  if (mine) {
    title = t("media.viewOnce.title");
    detail = wanted ? t("chats.alert.onceAsked") : `${noun} · ${m.meta.resent ? t("media.viewOnce.sentAgain") : !opened ? t("media.viewOnce.notOpened") : group ? t("media.viewOnce.openedBy", { count: openedBy.length }) : t("media.viewOnce.opened")}`;
  } else {
    title = opened ? t("media.viewOnce.opened") : noun;
    detail = opened ? noun : t("media.viewOnce.title");
  }
  const live = !mine && !opened;

  const out = useOutgoing();
  const face = out && mine && (ringState(out) || retryable(out.error)) ? (
    <>
      <OutgoingControl size={40} tone="bubble" />
      <span className="min-w-0 flex-1 text-start">
        <span className="block text-[14.5px] leading-snug font-medium">{title}</span>
      </span>
    </>
  ) : (
    <>
      {/* Photos not opened yet lie in a stack; opening one spreads it flat, so it reads as a single photo. */}
      <span className="relative grid h-11 w-11 shrink-0 place-items-center transition-transform duration-200 group-hover/once:scale-105 group-active/once:scale-95">
        <span aria-hidden className={cn("absolute inset-0 rounded-[12px] transition-transform duration-300 ease-out", mine ? "bg-(--bubble-out-wash)/10" : "bg-foreground/[0.06]", opened ? "translate-x-0 rotate-0" : "-translate-x-1.5 -rotate-[9deg]")} />
        <span aria-hidden className={cn("absolute inset-0 rounded-[12px] transition-transform duration-300 ease-out", mine ? "bg-(--bubble-out-wash)/15" : "bg-foreground/[0.09]", opened ? "translate-x-0 rotate-0" : "translate-x-1.5 rotate-[7deg]")} />
        <span className={cn("relative grid size-11 place-items-center rounded-[12px] transition-[background-color] duration-300", live ? "metal" : mine ? "bg-(--bubble-out-wash)/20" : "bg-background shadow-[0_1px_3px_var(--glass-shadow)] text-muted-foreground")}>
          {busy ? <Loader2 size={18} className="animate-spin" /> : <ViewOnceIcon size={20} opened={opened} />}
        </span>
      </span>
      <span className="min-w-0 flex-1 text-start">
        <span className="block text-[15px] leading-tight font-semibold">{title}</span>
        <span className="mt-0.5 block text-[13px] leading-snug opacity-70">{detail}</span>
      </span>
    </>
  );

  return (
    <Bubble mine={mine} tail={tail} className="px-2.5 pt-2 pb-1.5">
      {header && <div className="px-0.5">{header}</div>}
      <div data-view-once-bubble={m.id} className="flex w-[236px] max-w-full flex-col">
        {live ? (
          <button type="button" data-view-once={m.id} onClick={() => void open()} disabled={busy} aria-label={isText || voice ? t("media.viewOnce.openText") : video ? t("media.viewOnce.openVideo") : t("media.viewOnce.openPhoto")} className="group/once flex min-w-0 items-center gap-3 rounded-[12px] text-start">
            {face}
          </button>
        ) : (
          <div data-view-once={m.id} data-opened={opened ? "true" : "false"} className="flex min-w-0 items-center gap-3">
            {face}
          </div>
        )}
        {((!mine && opened && !m.meta.resent) || wanted) && (
          <button
            type="button"
            data-once-again={mine ? "send" : "ask"}
            disabled={mine ? busy : asking}
            onClick={mine ? () => void again() : ask}
            className={cn("mt-2.5 mb-0.5 flex h-10 w-full items-center justify-center gap-2 rounded-[13px] text-[14px] font-semibold transition-[scale,opacity] duration-150 active:scale-[0.98]", mine ? "bg-(--bubble-out-wash)/15" : "bg-foreground/[0.07]", asking && !mine && "opacity-60")}
          >
            {asking && !mine ? <Check size={16} strokeWidth={2.4} aria-hidden /> : <RotateCw size={15} strokeWidth={2.2} aria-hidden />}
            {mine ? t("media.viewOnce.sendAgain") : asking ? t("media.viewOnce.asked") : t("thread.askAgain")}
          </button>
        )}
        <span className="flex justify-end pt-0.5"><Stamp m={m} mine={mine} /></span>
      </div>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {shown?.kind === "voice" && <ViewOnceVoice key="once" src={shown.url} seconds={m.meta.duration ?? 0} sub={`${senderName} · ${format.clock(m.createdAt)}`} onClose={close} />}
            {shown && shown.kind !== "voice" && <ViewOnceViewer key="once" src={shown.url} kind={shown.kind as "image" | "video"} round={isVideoNote(m)} senderId={m.senderId} at={m.createdAt} sub={`${senderName} · ${format.clock(m.createdAt)}`} onClose={close} />}
            {words !== null && <ViewOnceWords key="words" words={words} sub={`${senderName} · ${format.clock(m.createdAt)}`} onClose={() => setWords(null)} />}
          </AnimatePresence>,
          document.body,
        )}
    </Bubble>
  );
}

// A voice message that opens once: a round that breathes with it, its ring going round. At its end it is gone.
function ViewOnceVoice({ src, seconds, sub, onClose }: { src: string; seconds: number; sub: string; onClose: () => void }) {
  const { t, format } = useI18n();
  const still = useReduceMotion();
  useLayer(true, onClose);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  useEffect(() => {
    const a = audio.current;
    void a?.play().catch(() => {});
    return () => a?.pause();
  }, []);
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      setAt(audio.current?.currentTime ?? 0);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  const share = Math.min(1, at / Math.max(0.5, seconds));
  return (
    <motion.div role="dialog" aria-label={t("media.viewOnce.textTitle")} data-view-once-voice className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/80 text-white backdrop-blur-2xl select-none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onContextMenu={(e) => e.preventDefault()}>
      <audio ref={audio} src={src} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => window.setTimeout(onClose, 350)} />
      <button type="button" autoFocus onClick={() => (playing ? audio.current?.pause() : void audio.current?.play())} aria-label={playing ? t("thread.voice.pause") : t("thread.voice.play")} className="relative grid size-[196px] place-items-center rounded-full outline-none">
        <span aria-hidden className={cn("absolute -inset-3 rounded-full bg-white/[0.07]", playing && !still && "animate-pulse")} />
        <span aria-hidden className="absolute inset-4 rounded-full bg-white/[0.08]" />
        <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full -rotate-90">
          <circle cx="50" cy="50" r="49" fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="2" />
          <circle cx="50" cy="50" r="49" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 - share * 100} />
        </svg>
        {playing ? <Pause size={44} fill="currentColor" strokeWidth={0} className="relative" /> : <Play size={42} fill="currentColor" className="relative ms-1.5" />}
      </button>
      <p className="mt-6 text-[17px] font-semibold tabular-nums" dir="ltr">{format.number(Math.floor(at / 60))}:{format.number(Math.floor((at % 60) / 10))}{format.number(Math.floor(at % 10))}</p>
      <p className="mt-1.5 text-[13px] text-white/55">{sub}</p>
      <button type="button" onClick={onClose} aria-label={t("common.close")} className="glass-dark focus-light absolute start-4 top-[calc(env(safe-area-inset-top)+14px)] grid size-11 place-items-center rounded-full active:scale-[0.92]"><X size={20} /></button>
    </motion.div>
  );
}

// View once words, over everything: they come in out of a blur, can't be selected or copied, and are gone once closed.
function ViewOnceWords({ words, sub, onClose }: { words: string; sub: string; onClose: () => void }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  useLayer(true, onClose);
  return (
    <motion.div
      role="dialog"
      aria-label={t("media.viewOnce.textTitle")}
      data-view-once-words
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/80 px-8 text-white backdrop-blur-2xl select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      onContextMenu={(e) => e.preventDefault()}
    >
      <motion.p
        dir="auto"
        className="max-h-[70dvh] max-w-[560px] overflow-y-auto text-center text-[24px] leading-[1.35] font-semibold [overflow-wrap:anywhere] whitespace-pre-wrap"
        initial={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(14px)", scale: 0.94 }}
        animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(18px)", scale: 1.04 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {words}
      </motion.p>
      <p className="mt-6 text-[13px] text-white/55">{sub}</p>
      <p className="absolute bottom-[calc(env(safe-area-inset-bottom)+24px)] text-[13px] text-white/55">{t("media.viewOnce.tapToClose")}</p>
    </motion.div>
  );
}

// ----- Location -----

// Re-renders every 30 seconds, and right at a live share's end time, so it ends on screen when it ends.
function useLiveNow(until: number | null): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const every = window.setInterval(tick, 30_000);
    const end = until !== null ? window.setTimeout(tick, Math.max(0, Math.min(until - Date.now() + 120, 2_000_000_000))) : undefined;
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
      window.clearTimeout(end);
    };
  }, [until]);
  return now;
}

// ----- Location: the drawn map, its pin, and the bubble -----

// The drawn map and its pin are in map-art.tsx.

// How long a share took to arrive, as people say it: "23 min", or "1.5 hr" from an hour on.
function tookFor(ms: number, locale: string): string {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes < 60) return new Intl.NumberFormat(locale, { style: "unit", unit: "minute", unitDisplay: "short" }).format(minutes);
  return new Intl.NumberFormat(locale, { style: "unit", unit: "hour", unitDisplay: "short", maximumFractionDigits: 1 }).format(minutes / 60);
}

function LocationBubble({ m, state, mine, tail, header }: { m: Message; state: State; mine: boolean; tail: boolean; header: ReactNode }) {
  // The whole state, not the row's: a share's arrival note comes after the share, and a row's copy of the messages is the one
  // from when its people or chat last changed (useRowState).
  const { act, state: whole } = useApp();
  const { t, format, locale } = useI18n();
  const live = m.meta.live;
  const now = useLiveNow(live && !live.ended ? live.until : null);
  const status = live ? (now === null ? (live.ended ? "ended" : "live") : liveState(m.meta, now)) : null;
  const point = useLivePoint(m.meta);
  // A pin without a name of its own shows the spot's name from Google (when there is a key); a live share has none here.
  const named = usePlaceName(live || m.meta.arrived ? null : point);
  // A live share's line draws itself once, as it comes.
  const [fresh] = useState(() => Date.now() - m.createdAt < 12_000);
  const sender = state.users[m.senderId];
  // The pin carries the sender's photo.
  const who = sender ? { name: sender.name, hue: sender.hue, photo: sender.photo } : null;

  if (m.meta.arrived) {
    // The note a share leaves when its sharer arrives ("Until I arrive"): where, when, and how long it took.
    const arrival = m.meta.arrived;
    const place = m.meta.place;
    return (
      <Bubble mine={mine} tail={tail} className="w-[262px] max-w-full overflow-hidden p-0">
        {header && <div className="px-3 pt-2">{header}</div>}
        <div className="flex w-full min-w-0 flex-col" data-live-arrival={arrival.share} data-arrival-note={m.id}>
          <div className="flex items-center gap-3 px-3 pt-2.5">
            <span className="metal grid size-10 shrink-0 place-items-center rounded-full">
              <MapPinCheck size={18} strokeWidth={1.9} />
            </span>
            <span className="min-w-0">
              <span dir="auto" className="block truncate text-[14.5px] font-medium">{place ? t("thread.location.arrivedAt", { place }) : t("thread.location.arrived")}</span>
              <span suppressHydrationWarning className="block text-[12.5px] opacity-75">
                {t("thread.location.tookAt", { took: tookFor(arrival.at - arrival.from, locale), time: format.clock(arrival.at) })}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-3 px-3 pt-1.5 pb-2.5">
            {point && (
              <MapsAnchor place={m.meta.place ?? (sender ? sender.name : null)} at={point} className="inline-flex items-center gap-1 text-[12.5px] opacity-75 hover:underline">
                {t("thread.location.openMaps")} <ExternalLink size={11} className="rtl:-scale-x-100" />
              </MapsAnchor>
            )}
            <span className="ms-auto"><Stamp m={m} mine={mine} /></span>
          </div>
        </div>
      </Bubble>
    );
  }

  if (!live) {
    return (
      <Bubble mine={mine} tail={tail} className="w-[262px] max-w-full overflow-hidden p-0">
        {header && <div className="px-3 pt-2">{header}</div>}
        <div className="flex w-full min-w-0 flex-col">
          {(() => {
            const map = mapsEnabled && point ? (
              <GoogleMap center={point} who={who} className="h-[132px] w-full rounded-none" />
            ) : (
              <MapArt id={m.id} seed={point ? mapSeed(point.lat, point.lng) : undefined} className="rounded-none">
                {point && <StillMap look={{ lat: point.lat, lng: point.lng, zoom: 15.2 }} />}
                <PinMark who={who} size={36} />
              </MapArt>
            );
            return point ? (
              <MapsAnchor place={m.meta.place ?? (sender ? sender.name : null)} at={point} label={t("thread.location.openMaps")} className="block overflow-hidden">{map}</MapsAnchor>
            ) : (
              <div className="block overflow-hidden">{map}</div>
            );
          })()}
          <div className="flex items-end justify-between gap-2 px-3 pt-2.5 pb-2.5">
            <span className="min-w-0">
              <span dir="auto" className="block truncate text-start text-[14.5px] font-medium">{shownPlace(m.meta.place, named, t)}</span>
              {point && (
                <MapsAnchor place={m.meta.place ?? (sender ? sender.name : null)} at={point} className="mt-0.5 inline-flex items-center gap-1 text-[12.5px] opacity-75 hover:underline">
                  {t("thread.location.openMaps")} <ExternalLink size={11} className="rtl:-scale-x-100" />
                </MapsAnchor>
              )}
            </span>
            <Stamp m={m} mine={mine} />
          </div>
        </div>
      </Bubble>
    );
  }

  const running = status === "live";
  const stop = () => {
    forgetLiveShare(m.id);
    act({ type: "liveStop", messageId: m.id, at: Date.now() });
  };
  // "Until I arrive": where the share is going, how far there is still to go in a straight line, and, once it has stopped,
  // the arrival note it left (which says it arrived, rather than only that it ended).
  const dest = m.meta.dest;
  const left = dest && point ? metersBetween(point, dest) : null;
  const arrival = !running && dest ? arrivalOf(whole.messages[m.chatId], m.id)?.meta.arrived : undefined;
  const headline = running
    ? dest
      ? left !== null
        ? dest.name
          ? t("thread.location.toGoPlace", { distance: format.distance(left), place: dest.name })
          : t("thread.location.toGo", { distance: format.distance(left) })
        : dest.name
          ? t("thread.location.heading", { place: dest.name })
          : t("thread.location.headingPin")
      : t("thread.location.liveUntil", { time: format.clock(live.until) })
    : arrival
      ? dest?.name
        ? t("thread.location.arrivedAt", { place: dest.name })
        : t("thread.location.arrived")
      : t("thread.preview.liveEnded");
  const subline = running
    ? t("thread.location.updated", { time: format.clock(live.at) })
    : arrival
      ? t("thread.location.tookAt", { took: tookFor(arrival.at - arrival.from, locale), time: format.clock(arrival.at) })
      : t("thread.location.lastUpdated", { time: format.clock(live.at) });

  // A live share moves, so its map is drawn from the message rather than from where the person is right now.
  return (
    <Bubble mine={mine} tail={tail} className="w-[262px] max-w-full overflow-hidden p-0">
      {header && <div className="dark bg-[#1c1e22] px-3 pt-2 pb-1 text-white">{header}</div>}
      <div
        className="flex w-full min-w-0 flex-col"
        data-live-location={m.id}
        data-live-state={status ?? "none"}
        data-live-point={point ? `${point.lat.toFixed(4)},${point.lng.toFixed(4)}` : undefined}
        data-live-dest={dest ? "true" : undefined}
        data-live-left={left !== null ? Math.round(left) : undefined}
        data-live-arrived={arrival ? "true" : undefined}
      >
        {(() => {
          const chip = running && left !== null && dest ? <EtaChip id={m.id} left={left} at={live.at} /> : null;
          // Quiet for a while, it says when it was last heard from rather than that it is live.
          const quiet = running && (now ?? live.at) - live.at > 4 * 60_000;
          const card = (
            <WayCard
              id={m.id}
              from={point}
              to={dest && (running || !point) ? dest : null}
              user={sender}
              running={running}
              fresh={fresh}
              chip={chip}
              name={(sender?.name ?? "?").split(" ")[0]}
              since={running && quiet ? t("thread.location.updated", { time: format.clock(live.at) }) : undefined}
              line={
                running || !arrival ? (
                  headline
                ) : (
                  <>
                    <span>{headline}</span> <span className="opacity-70">{subline}</span>
                  </>
                )
              }
              stamp={<Stamp m={m} mine={mine} />}
            />
          );
          // The map is the way into Maps.
          return (
            <div className="relative">
              {point ? <MapsAnchor place={m.meta.place ?? (sender ? sender.name : null)} at={point} label={t("thread.location.openMaps")} className="block">{card}</MapsAnchor> : card}
              {mine && running && (
                <button type="button" onClick={stop} className="absolute end-2.5 top-2.5 z-[3] h-[27px] rounded-full bg-black/62 px-3 text-[12.5px] font-semibold text-[#ff8a75] transition-transform focus-light active:scale-95">
                  {t("thread.location.stop")}
                </button>
              )}
            </div>
          );
        })()}
      </div>
    </Bubble>
  );
}
