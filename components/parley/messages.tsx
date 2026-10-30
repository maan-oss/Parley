"use client";

import { AnimatePresence, useMotionValue, useTransform, type PanInfo } from "motion/react";
import * as motion from "motion/react-m";
import { springTo } from "./motion-lazy";
import { buzz } from "@/lib/buzz";
import { Fragment, createContext, memo, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { AlarmClock, AlertCircle, AtSign, BarChart3, Camera, Check, CalendarDays, CalendarPlus, ChevronDown, CircleSlash, Copy, Download, ExternalLink, Eye, FileText, Forward, Loader2, MapPin, MessageCircle, MessageCircleQuestion, Mic, Pause, Pin, Play, Repeat2, Reply, RotateCw, Search, Smile, Star, Trash2, UserPlus, Video, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { isLive } from "@/lib/status";
import { castAnswer, openAnswers, sealAnswer } from "@/lib/e2e/event";
import { beforeLabel, googleCalendarUrl, icsFor, icsName, type CalendarEvent } from "@/lib/events";
import { EventReminderSheet, useEventReminder, useReminderFor } from "./reminders";
import { forwardedManyTimes } from "@/lib/forwarding";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { hueGradient, isLightStatus, statusBackground } from "@/lib/look";
import { StickerArt, stickerName } from "./sticker-art";
import { stickerLook, stickerSrc } from "@/lib/stickers";
import { clock } from "@/lib/format";
import { plainMarks } from "@/lib/format-text";
import { translator, type Lang, type Translate } from "@/lib/i18n";
import { openWith } from "@/lib/e2e/secret";
import { castVote, openVotes, sealVote } from "@/lib/e2e/poll";
import type { AlbumItem, Chat, Id, LinkPreview, Message, Meta, RsvpChoice, State, StatusQuote, User } from "@/lib/types";
import { EVERYONE, isVideoNote, liveState, mentionLabels } from "@/lib/message-meta";
import { parseMarks, splitCodeBlocks, type Inline } from "@/lib/format-text";
import { copyToClipboard } from "@/lib/clipboard";
import { askAgain, callableUser, openViewOnceMessage } from "@/app/actions";
import { Avatar, ForwardedManyIcon, Sheet, Ticks, VideoNoteIcon, ViewOnceIcon, fadeFast, popSpring, progressSpring, spring, useMounted, useNow, useReduceMotion } from "./ui";
import { TypingDots } from "./activity";
import { GoogleMap, shownPlace, usePlaceName } from "./google-map";
import { mapsEnabled, mapsLink } from "@/lib/google-maps";
import { VideoNoteBubble } from "./video-note";
import { PaymentCard } from "./payments";
import { useApp, usePrefs } from "./provider";
import { useStillSrc } from "./still-frame";
import { useDownloadProgress, useMediaGate, useMediaSize, useNearScreen, usePrefetch } from "./media-gate";
import { BlurThumb, DownloadPill, DownloadRing } from "./media-preview";
import { cancelPrefetch, isOnDevice } from "@/lib/media-cache";
import { forgetLiveShare } from "./live-location";
import { ViewOnceViewer, type ViewerItem } from "./viewer";
import { TranslatedText } from "./translation";
import { useI18n } from "./i18n";
import { answered, type Failure } from "@/lib/i18n/errors";

const EMOJI_ONLY = /^(?:\p{Extended_Pictographic}️?(?:‍\p{Extended_Pictographic}️?)*|\s){1,6}$/u;
const PHOTO_MAX_W = 300;
const PHOTO_MAX_H = 360;

const ENGLISH = translator("en");

// One line for a message where there is no room for the message itself: a quote, a pin, Starred messages.
// `t` is the reader's language; callers not yet converted get English.
export function previewBody(m: Message, t: Translate = ENGLISH) {
  if (m.deleted) return t("thread.preview.deleted");
  if (m.meta.viewOnce) return m.kind === "video" ? t("media.viewOnce.videoTitle") : t("media.viewOnce.photoTitle");
  if (m.kind === "location" && m.meta.live) return t("thread.preview.live");
  switch (m.kind) {
    case "text":
      if (m.meta.statusMention) return t("thread.preview.statusMention");
      return plainMarks(m.body);
    case "image":
      return t("thread.preview.photo");
    case "album":
      return t("thread.preview.photos", { count: m.meta.items?.length ?? 0 });
    case "video":
      return isVideoNote(m) ? t("thread.preview.videoNote") : t("thread.preview.video");
    case "document":
      return t("thread.preview.document");
    case "voice":
      return t("thread.preview.voice");
    case "contact":
      return t("thread.preview.contact");
    case "poll":
      return t("thread.preview.poll");
    case "event":
      return t("thread.preview.eventNamed", { title: m.meta.title ?? "" });
    case "payment":
      return m.meta.pay?.type === "request" ? t("thread.preview.paymentRequest") : t("thread.preview.payment");
    case "location":
      return t("thread.preview.location");
    case "sticker":
      return t("thread.preview.sticker");
    default:
      return "";
  }
}

// The words under a photo, an album or a clip. Editing one changes its body, which then stands in for the caption
// it was sent with.
export function captionOf(m: Message): string {
  if (m.kind === "text") return m.body;
  if (m.kind !== "image" && m.kind !== "album" && m.kind !== "video") return "";
  if (m.edited && m.body) return m.body;
  return m.meta.caption || (m.kind === "image" ? m.body : "");
}



// Photos a viewer can step through, from one message.
export function mediaItems(m: Message, senderName: string, lang: Lang = "en"): ViewerItem[] {
  if (m.meta.viewOnce) return [];
  const sub = `${senderName} · ${clock(m.createdAt, lang)}`;
  if (m.kind === "album") {
    return (m.meta.items ?? []).map((it, i) => ({ key: `${m.id}-${i}`, messageId: m.id, src: it.src, w: it.w, h: it.h, caption: i === 0 ? m.meta.caption || undefined : undefined, sub }));
  }
  if (m.kind === "video" && m.meta.src) {
    return [{ key: `${m.id}-0`, messageId: m.id, src: m.meta.src, w: m.meta.w ?? 16, h: m.meta.h ?? 9, kind: "video", poster: m.meta.poster, caption: m.meta.caption || m.body || undefined, sub }];
  }
  if (m.kind === "image" && m.meta.src) {
    return [{ key: `${m.id}-0`, messageId: m.id, src: m.meta.src, w: m.meta.w ?? 4, h: m.meta.h ?? 3, caption: m.meta.caption || m.body || undefined, sub }];
  }
  return [];
}

// How many emoji a message is, when it is nothing but emoji (0 otherwise). One to three show large, with no
// bubble; four or more are an ordinary bubble.
const graphemes = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
function emojiCount(m: Message): number {
  if (m.kind !== "text" || m.deleted) return 0;
  const body = m.body.trim();
  if (!body || !EMOJI_ONLY.test(body)) return 0;
  const bare = body.replace(/\s+/g, "");
  return graphemes ? [...graphemes.segment(bare)].length : Array.from(bare).length;
}
// A message going out rises and fades in quickly: short, with the same soft landing as the rest of the app.
const SEND_RISE = { duration: 0.22, ease: [0.22, 1, 0.36, 1] } as const;
const JUMBO: Record<number, string> = { 1: "text-[3.25rem]", 2: "text-[2.75rem]", 3: "text-[2.25rem]" };

interface MessageRowProps {
  message: Message;
  state: State;
  isGroup: boolean;
  groupPrev: boolean;
  groupNext: boolean;
  desktop: boolean;
  flash: boolean;
  fresh: boolean;
  onReply: () => void;
  // Whether swiping replies now. Callbacks are not compared when a row decides whether to draw again (MessageRow), so what
  // onReply depends on comes as a prop too.
  replyable?: boolean;
  // The bubble's own element comes along, so the reaction row and the menu can be placed around it.
  onFocus: (x: number, y: number, showMenu: boolean, bubble: HTMLElement | null) => void;
  onReactions?: () => void;
  onJump: (id: Id) => void;
  onOpenMedia: (items: ViewerItem[], index: number) => void;
  onOpenContact: (id: Id) => void;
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
  const sameOutgoing = ao === bo || (!!ao && !!bo && ao.progress === bo.progress && ao.error === bo.error);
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
    a.picking === b.picking &&
    a.picked === b.picked &&
    a.pinned === b.pinned &&
    a.replyable === b.replyable &&
    a.tag === b.tag &&
    !!a.onReactions === !!b.onReactions &&
    sameOutgoing
  );
});

// What a chat's rows read of the app's state, kept the same object while nothing they show changes: people's names,
// handles, colours and photos (not whether they're online), this chat's own settings that a bubble reads, your own
// profile and the settings. MessageRow compares it by identity.
const SHOWN: (keyof User)[] = ["name", "handle", "hue", "photo", "isMe", "guest"];
const CHAT_SHOWN: (keyof Chat)[] = ["id", "kind", "name", "advancedPrivacy", "autoTranslate"];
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
// your contacts" (payments.tsx isKnownPerson), without a row redrawing whenever another chat gets a message.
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
  // translations), so the copy is made again only when one of those changes. The rest of the state rides along as it was.
  return useMemo(
    () => ({ ...state, users, chats: [...(chat ? [chat] : []), ...(others as Chat[])] }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [users, chat, others, me, settings, meet],
  );
}

function MessageRowView({ message: m, state, isGroup, groupPrev, groupNext, desktop, flash, fresh, onReply, onFocus, onReactions, onJump, onOpenMedia, onOpenContact, quoted, picking, picked, onPick, outgoing, pinned = false, onSearchWeb, tag }: MessageRowProps) {
  const { t, dir } = useI18n();
  // Swiping a message towards the middle of the screen replies to it: right in English, left in Arabic.
  const sign = dir === "rtl" ? -1 : 1;
  const mine = m.senderId === state.me.id;
  const sender = state.users[m.senderId];
  const x = useMotionValue(0);
  const sending = !!outgoing && !outgoing.error;
  const replyHint = useTransform(x, [0, 56 * sign], [0, 1]);
  const replyScale = useTransform(x, [0, 56 * sign], [0.6, 1]);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const reactions = Object.entries(m.reactions).filter(([, users]) => users.length);
  const emoji = emojiCount(m);
  const jumbo = emoji > 0 && emoji <= 3 ? emoji : 0;
  const bare = m.kind === "sticker" || jumbo > 0;
  // A message deleted for everyone is only a line saying so: nothing to press, react to or open a menu on.
  const inert = m.deleted;
  const press = useLongPress((x0, y0) => onFocus(x0, y0, true, bubbleRef.current), desktop || picking || inert);
  const replyRef = useRef(onReply);
  useEffect(() => {
    replyRef.current = onReply;
  });
  // The tail marks the first bubble of a run from one person.
  const tail = !groupPrev;
  const showName = isGroup && !mine && !groupPrev && !bare;

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (picking || outgoing || inert) {
      springTo(x, 0, spring);
      return;
    }
    if (info.offset.x * sign > 56) replyRef.current();
    springTo(x, 0, spring);
  };

  const body = (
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
  );

  return (
    <div
      id={`m-${m.id}`}
      onClick={picking && !m.deleted && !outgoing ? onPick : undefined}
      data-outgoing={outgoing ? (outgoing.error ? "failed" : "sending") : undefined}
      className={cn(
        // The space between rows is the row's own padding, so a selected row's wash meets the next one's. The row
        // rises as it scrolls into view; the bubble inside keeps its own drag and layout motion.
        "scroll-rise group relative flex items-end gap-2",
        mine ? "justify-end" : "justify-start",
        groupPrev ? "pt-[3px]" : "pt-3",
        reactions.length > 0 && "pb-[30px]",
        picking && !m.deleted && "cursor-pointer select-none",
      )}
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
      <AnimatePresence initial={false}>
        {picking && !m.deleted && (
          <motion.span
            key="pick"
            aria-hidden
            initial={{ opacity: 0, x: -14 * sign }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 * sign }}
            transition={spring}
            className={cn(
              "grid size-[22px] shrink-0 place-items-center self-center rounded-full border-[1.5px] transition-[background-color,border-color] duration-150",
              picked ? "border-foreground bg-foreground text-background" : "border-foreground/35",
            )}
          >
            <AnimatePresence initial={false}>
              {picked && (
                <motion.span key="tick" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring} className="grid place-items-center">
                  <Check size={13} strokeWidth={2.8} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.span>
        )}
      </AnimatePresence>

      {/* The gutter for the sender's photo in a group. The photo itself sits with the bubble below. */}
      {!mine && isGroup && <div aria-hidden className="w-7 shrink-0" />}

      {desktop && mine && !picking && !inert && (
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
        style={{ x: desktop ? 0 : x, transformOrigin: mine ? "100% 100%" : "0% 100%" }}
        drag={desktop || picking || inert ? false : "x"}
        dragConstraints={sign === 1 ? { left: 0, right: 72 } : { left: -72, right: 0 }}
        dragElastic={0.12}
        dragDirectionLock
        onDragEnd={onDragEnd}
        onPointerDown={press.onPointerDown}
        onPointerUp={press.onPointerUp}
        onPointerMove={press.onPointerMove}
        onPointerLeave={press.onPointerUp}
        onPointerCancel={press.onPointerUp}
        onContextMenu={(e) => {
          if (!desktop || inert) return;
          e.preventDefault();
          // The menu opens under the bubble, at the pointer's side, so it does not cover the words that were clicked.
          const bubble = bubbleRef.current;
          const below = bubble ? bubble.getBoundingClientRect().bottom + 6 : e.clientY;
          onFocus(e.clientX, below, true, bubble);
        }}
        // A new message rises in from the bottom with a quick spring. One still going out rises and fades in briefly, sits a
        // little faded while it goes, and settles to full strength once it has gone.
        initial={fresh || outgoing ? (outgoing ? { opacity: 0, y: 12, scale: 0.96 } : { opacity: 0, y: 14, scale: 0.94 }) : false}
        animate={{ opacity: sending ? 0.72 : 1, y: 0, scale: 1 }}
        transition={sending ? SEND_RISE : spring}
        layout="position"
        className={cn(
          "relative flex min-w-0 max-w-[84%] flex-col md:max-w-[min(64%,480px)]",
          mine ? "items-end" : "items-start",
          picking && "pointer-events-none",
        )}
      >
        {!desktop && (
          <motion.span
            aria-hidden
            style={{ opacity: replyHint, scale: replyScale }}
            className="absolute top-1/2 -start-9 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-foreground/[0.08] text-muted-foreground"
          >
            <Reply size={15} className="rtl:-scale-x-100" />
          </motion.span>
        )}
        {quoted && !m.deleted && <ReplyQuote quoted={quoted} mine={mine} state={state} onJump={onJump} />}
        <OutgoingCtx.Provider value={outgoing ?? null}>
          <PinnedCtx.Provider value={pinned && !m.deleted}>
            {/* In a group, the sender's photo sits beside the first bubble of their run, level with its top, where the
                tail and their name are, as WhatsApp does: photo, name and tail mark the same message. */}
            <div className="relative max-w-full">
              {!mine && isGroup && !groupPrev && (
                <span data-sender-photo className="absolute top-0 -start-9">
                  <Avatar name={sender?.name ?? "?"} hue={sender?.hue ?? 0} photo={sender?.photo} size={28} />
                </span>
              )}
              {body}
            </div>
          </PinnedCtx.Provider>
          <FailedLine mine={mine} />
        </OutgoingCtx.Provider>

        <AnimatePresence initial={false}>
          {reactions.length > 0 && <ReactionChip key="reactions" reactions={reactions} meId={state.me.id} onOpen={onReactions} disabled={picking || !onReactions} atEnd={reactionsAtEnd(m, dir)} />}
        </AnimatePresence>
      </motion.div>

      {onSearchWeb && !mine && !picking && !inert && (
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

      {desktop && !mine && !picking && !inert && (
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
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={spring}
      className={cn(
        "absolute -bottom-[30px] z-[1] flex h-[26px] origin-top items-center gap-px rounded-full bg-background ring-1 ring-foreground/10 ps-1.5 pe-1.5 text-[14px] leading-none shadow-[0_4px_12px_-6px_rgb(0_0_0/0.35)] transition-transform duration-150 active:scale-95",
        atEnd ? "end-2.5" : "start-2.5",
        mineToo && "ring-1 ring-foreground/15",
      )}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {top.map(([emoji]) => (
          <motion.span key={emoji} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }} transition={spring} className="grid place-items-center">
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

// A message this screen is still sending: its upload's progress, or why it didn't go. The bubble draws a ring
// with the progress on its picture (or in place of its play button or file icon), and once something has gone
// wrong a Retry and the reason under it. Read through context, so every kind of bubble can show it.
interface OutgoingView {
  progress: number | null;
  // "preparing" while a video is made smaller before its upload.
  phase?: "preparing" | null;
  error: Failure | null;
  onRetry: () => void;
  onCancel: () => void;
  onDiscard: () => void;
}
const OutgoingCtx = createContext<OutgoingView | null>(null);
const useOutgoing = () => useContext(OutgoingCtx);
// Whether the message is pinned in its chat right now, for the pin beside its time.
const PinnedCtx = createContext(false);

// Errors a second try can fix. Anything else (too big, a kind of file the server won't take, a chat that
// can't take messages) offers only Delete.
const RETRYABLE = new Set(["media.uploadFailed", "media.uploadCancelled", "message.notSent", "sync.failed", "sync.offline"]);
export function retryable(error: Failure | null): boolean {
  return !!error && (!error.code || RETRYABLE.has(error.code));
}

// A ring that fills as the upload goes, with a cross to stop it. It spins until the first bytes have gone.
function UploadRing({ value, size = 48, tone = "dark", onCancel }: { value: number; size?: number; tone?: "dark" | "bubble"; onCancel: () => void }) {
  const { t, locale } = useI18n();
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  const started = value > 0.015;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(value);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onCancel();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={`${t("thread.send.cancel")}. ${t("thread.send.progress", { percent })}`}
      data-upload-ring
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full transition-transform duration-150 active:scale-90",
        tone === "dark" ? "bg-black/45 text-white ring-1 ring-white/20 backdrop-blur-md" : "bg-current/15",
      )}
      style={{ width: size, height: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden className={cn("absolute inset-0 -rotate-90", !started && "animate-spin")}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={2.5} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: started ? c * (1 - value) : c * 0.75 }}
          transition={progressSpring}
        />
      </svg>
      <X size={Math.round(size * 0.36)} strokeWidth={2.2} className="relative" />
    </button>
  );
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
        "flex shrink-0 items-center justify-center gap-1.5 rounded-full font-semibold transition-transform duration-150 active:scale-95",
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
// going. Once it has stopped, Retry (or nothing, when retrying can't help; the line under the bubble says why).
function UploadVeil({ label: given }: { label?: string }) {
  const out = useOutgoing();
  const { t, locale } = useI18n();
  if (!out || (out.progress === null && !out.error)) return null;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(out.progress ?? 0);
  const label = out.phase === "preparing" ? t("media.preparingVideo") : given;
  return (
    <div data-upload-veil className="absolute inset-0 z-[2] flex flex-col items-center justify-center gap-2 bg-black/30" onClick={(e) => e.stopPropagation()}>
      {out.progress !== null ? (
        <>
          <UploadRing value={out.progress} onCancel={out.onCancel} />
          <span className="rounded-full bg-black/45 px-2.5 py-1 text-[11.5px] font-medium text-white tabular-nums backdrop-blur-sm" aria-hidden={!label}>
            {label ? `${label} · ${percent}` : percent}
          </span>
        </>
      ) : retryable(out.error) ? (
        <RetryDisc onRetry={out.onRetry} label />
      ) : (
        <span className="grid size-12 place-items-center rounded-full bg-black/50 text-white ring-1 ring-white/25 backdrop-blur-md">
          <AlertCircle size={22} />
        </span>
      )}
    </div>
  );
}

// Under a bubble that didn't go: why, with Retry and Delete. The reason may take two lines; the icon sits on the
// middle of its first line, and the buttons on the middle of the whole note.
function FailedLine({ mine }: { mine: boolean }) {
  const out = useOutgoing();
  const { t, errorText } = useI18n();
  if (!out?.error) return null;
  return (
    <motion.div
      role="alert"
      data-failed
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={spring}
      className={cn("mt-1.5 flex w-[300px] max-w-full items-center gap-2 text-(--danger)", mine ? "self-end" : "self-start")}
    >
      <p className="flex min-w-0 flex-1 items-start gap-1.5 text-[12.5px] leading-[18px]">
        <AlertCircle size={14} strokeWidth={2} className="mt-[2px] shrink-0" aria-hidden />
        <span className="line-clamp-2 min-w-0 text-start">{out.error.code === "message.notSent" ? t("thread.send.notSent") : errorText(out.error)}</span>
      </p>
      {retryable(out.error) && (
        <button
          type="button"
          onClick={out.onRetry}
          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full bg-(--danger)/10 px-2.5 text-[12.5px] font-semibold transition-colors hover:bg-(--danger)/15 active:scale-95"
        >
          <RotateCw size={13} strokeWidth={2.2} aria-hidden />
          {t("thread.send.retry")}
        </button>
      )}
      <button
        type="button"
        onClick={out.onDiscard}
        aria-label={t("common.delete")}
        className="hit-area relative grid size-7 shrink-0 place-items-center rounded-full transition-colors hover:bg-(--danger)/10 active:scale-95"
      >
        <Trash2 size={14} strokeWidth={2} aria-hidden />
      </button>
    </motion.div>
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
      className={cn(
        // The shape and the depth come from the chat's bubble style (lib/bubbles.ts, app/globals.css): the sent colour is the
        // chat's own, set on the stage.
        // flow-root: the bubble holds its floated time, so a time that drops to its own line stays inside the bubble.
        "relative flow-root min-w-0 rounded-(--bubble-radius) [backdrop-filter:var(--bubble-backdrop)]",
        mine
          ? "bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]"
          : "bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)]",
        // The tail's corner is square (--bubble-corner), so the tail runs straight out of it. Logical, so it mirrors in Arabic.
        tail && (mine ? "rounded-se-(--bubble-corner)" : "rounded-ss-(--bubble-corner)"),
        className,
      )}
    >
      {tail && <Tail mine={mine} />}
      {children}
    </div>
  );
}

// The corner of something that fills a bubble's top edge (a photo, a document panel), matching the tail.
function tailCorner(mine: boolean, tail: boolean) {
  return tail ? (mine ? "rounded-se-(--bubble-inner-corner)" : "rounded-ss-(--bubble-inner-corner)") : "";
}

// The point at the top corner of the first bubble in a run: flush with the bubble's top edge, curving back
// into its side. It overlaps the bubble by two pixels, so the bubble's own edge ring (its inset shadow) sits under the
// tail's fill wherever the tail meets it. A one-pixel overlap let that ring show through as a thin line at fractional
// positions, so the fill now runs well into the bubble, which is the same colour and hides it.
export function Tail({ mine }: { mine: boolean }) {
  return (
    <svg
      aria-hidden
      data-tail
      viewBox="0 0 11 14"
      className={cn(
        "pointer-events-none absolute top-0 h-3.5 w-[11px] [display:var(--bubble-tail)]",
        mine ? "-end-[9px] scale-x-[-1] rtl:scale-x-100 fill-(--bubble-out)" : "-start-[9px] rtl:scale-x-[-1] fill-(--bubble-in)",
      )}
    >
      <path d="M11 0H1.9C.45 0-.25 1.5.85 2.5 3.9 5.3 7.6 9 10 14H11Z" />
    </svg>
  );
}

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
  return (
    <span
      className={cn(
        "leading-none whitespace-nowrap not-italic select-none text-[11px]",
        inline ? "relative top-[3px] float-end ms-2.5 mt-[6px] flex h-[14px] items-center" : "flex h-[14px] items-center",
        !inline && !dark && "justify-end",
        dark && "pointer-events-none h-6 rounded-full bg-black/45 px-2 text-white backdrop-blur-sm",
        onMedia && "absolute end-1.5 bottom-1.5",
        soft &&
          "pointer-events-none h-[22px] rounded-full bg-[color-mix(in_oklab,var(--bubble-in)_88%,transparent)] px-2 shadow-[inset_0_0_0_1px_rgb(31_29_26/0.06),0_1px_3px_rgb(31_29_26/0.1)] backdrop-blur-sm",
        !dark && (mine && !onPage && !soft ? "text-current opacity-70" : "text-muted-foreground"),
      )}
    >
      <span dir={dir} className="flex items-center gap-1">
        {pinned && <Pin size={10} strokeWidth={2.2} aria-label={t("thread.pinned.one")} className="rotate-45 fill-current opacity-80" />}
        {m.starred && <Star size={10} className="fill-current opacity-80" />}
        {reminded && <AlarmClock data-reminded size={10.5} strokeWidth={2.4} aria-label={t("chats.reminder.set")} className="opacity-80" />}
        {m.edited && !m.deleted && (
          <motion.span data-edited initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease: "easeOut" }}>
            {t("thread.edited")}
          </motion.span>
        )}
        {/* The time is always left-to-right, so "10:49 pm" never reorders inside an Arabic or Hebrew line. */}
        <time dir="ltr" dateTime={new Date(m.createdAt).toISOString()} suppressHydrationWarning className="tabular-nums">
          {format.clock(m.createdAt)}
        </time>
        {mine && !m.deleted && (failed ? <AlertCircle aria-label={t("thread.send.notSent")} className="size-[14px] text-[#ff8a6b]" /> : <TickMark ticks={m.ticks} tone={dark ? "media" : onPage || soft ? "page" : "bubble"} />)}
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
  if (m.deleted) return false;
  const words = captionOf(m);
  const td = words ? textDirection(words) : null;
  return !!td && td !== dir;
}

// The ticks change in place: the clock gives way to one tick with a little pop, then two; read turns them blue.
function TickMark({ ticks, tone }: { ticks: Message["ticks"]; tone: "bubble" | "media" | "page" }) {
  const shape = ticks === "read" ? "delivered" : ticks;
  return (
    <span className={cn("relative inline-grid size-[14px] place-items-center", tone === "bubble" && "[--read:var(--read-on-out)]", tone === "media" && "[--read:#9bb8ff]")}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={shape}
          className="grid place-items-center"
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.3, opacity: 0, transition: fadeFast }}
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
      </div>
      {caption ? (
        <p dir="auto" className="select-text min-w-full px-2 pt-1.5 pb-1 text-start text-[0.9375rem] leading-[1.42] [overflow-wrap:anywhere] whitespace-pre-wrap">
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
  // Advanced chat privacy: a document in such a chat has no save button.
  const restricted = state.chats.find((c) => c.id === m.chatId)?.advancedPrivacy === true;
  if (m.kind === "system") return null;

  // A deleted message keeps its place, muted and in italics, with its time on the same line.
  if (m.deleted) {
    return (
      <Bubble mine={mine} tail={tail} className="px-3 pt-1.5 pb-1.5">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25, ease: "easeOut" }} className="text-[0.9375rem] leading-[1.42] italic">
          <span data-deleted className={cn("me-0.5 inline-flex items-center gap-1.5 align-[-1px]", mine ? "opacity-65" : "text-muted-foreground")}>
            <CircleSlash size={14} className="shrink-0" />
            {mine ? t("thread.preview.deletedYou") : t("thread.preview.deleted")}
          </span>
          <Stamp m={m} mine={mine} inline />
        </motion.p>
      </Bubble>
    );
  }

  // Shared name, forwarded label and a status reply's card sit above the body in every bubble kind. A reply's
  // quote is a bubble of its own above this one (ReplyQuote).
  const hasHeader = showName || m.forwarded || !!m.meta.status;
  const header = (
    <>
      {showName && (
        <p className="mb-0.5 flex min-w-0 items-baseline gap-1.5 text-[12.5px]">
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
    </>
  );

  // Encrypted here, but its key isn't on this browser (sent before it was linked, or not yet arrived).
  if (m.meta.undecryptable) {
    return (
      <Bubble mine={mine} tail={tail} className="px-3 pt-1.5 pb-1.5">
        <p dir="auto" className="text-[15px] leading-snug italic text-muted-foreground">{t("thread.waiting")}</p>
        <AskAgain id={m.id} mine={mine} />
        <Stamp m={m} mine={mine} inline />
      </Bubble>
    );
  }

  switch (m.kind) {
    case "text": {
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
      // One to three emoji: large, with no bubble. The time sits under them.
      if (jumbo) {
        return (
          <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
            {hasHeader && <div className="mb-1 max-w-[260px]">{header}</div>}
            <p dir="auto" className={cn("leading-[1.12] tracking-[0.02em]", JUMBO[jumbo])}>{m.body.trim()}</p>
            <div className="mt-0.5 self-end px-1"><Stamp m={m} mine={mine} onPage /></div>
          </div>
        );
      }
      // The link card shows for people who have Link previews on. It sits at the top of the bubble, which
      // then keeps the card's width, and the words follow under it.
      const preview = m.meta.preview && state.settings.linkPreviews ? m.meta.preview : null;
      // The translation (when asked for, or when the chat translates) sits under the words, inside the bubble.
      const chat = state.chats.find((c) => c.id === m.chatId);
      const translated = chat ? <TranslatedText chat={chat} message={m} mine={mine} /> : null;
      return (
        <Bubble mine={mine} tail={tail} className={cn("px-3 pt-1.5 pb-1.5", preview && "w-[316px] max-w-full px-[3px] pt-[3px]")}>
          {preview ? (
            <>
              {hasHeader && <div className="px-[9px] pt-[3px]">{header}</div>}
              <LinkCard preview={preview} mine={mine} className={!hasHeader ? tailCorner(mine, tail) : undefined} />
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
          media={<PhotoMedia m={m} items={items} mine={mine} onOpen={open} />}
          veil={<UploadVeil label={m.kind === "album" ? t("media.sending.photos", { count: items.length }) : undefined} />}
        />
      );
    }

    case "video": {
      if (m.meta.viewOnce) return <ViewOnceBubble m={m} state={state} mine={mine} tail={tail} header={hasHeader ? header : null} senderName={senderName} />;
      // A video message is round and stands on its own, with no bubble (video-note.tsx).
      if (isVideoNote(m)) return <VideoNoteBubble m={m} mine={mine} header={hasHeader ? header : null} stamp={<Stamp m={m} mine={mine} pill />} veil={<UploadVeil />} />;
      return <MediaFrame m={m} mine={mine} tail={tail} header={hasHeader ? header : null} media={<VideoClip m={m} mine={mine} onOpen={() => onOpenMedia(mediaItems(m, senderName, lang), 0)} />} veil={<UploadVeil />} />;
    }

    case "document":
      return (
        <Bubble mine={mine} tail={tail} className="p-[3px]">
          {hasHeader && <div className="px-2 pt-1 pb-0.5">{header}</div>}
          <DocumentCard m={m} mine={mine} restricted={restricted} className={!hasHeader ? tailCorner(mine, tail) : undefined} />
        </Bubble>
      );

    case "voice":
      return (
        <Bubble mine={mine} tail={tail} className="px-2.5 pt-2 pb-1.5">
          {header}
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

    case "payment":
      // A UPI payment card (payments.tsx): the amount, the note, where it stands and Pay with UPI.
      return (
        <Bubble mine={mine} tail={tail} className="p-[3px]">
          {hasHeader && <div className="px-2 pt-1 pb-0.5">{header}</div>}
          <PaymentCard m={m} mine={mine} state={state} stamp={<Stamp m={m} mine={mine} />} panelClassName={!hasHeader ? tailCorner(mine, tail) : undefined} />
        </Bubble>
      );

    case "sticker":
      return <StickerMessage m={m} mine={mine} header={hasHeader ? header : null} />;

    default:
      return null;
  }
}

// A sticker stands on its own, as in WhatsApp and Telegram: no bubble and no tile, about 140 pixels on a phone, with its
// time on a small pill at its foot. A built-in one plays while it's on screen (sticker-art.tsx). One from before the
// animated packs shows as the built-in sticker of the same emoji, or as the emoji itself when there isn't one. One of
// the sender's own shows its upload's progress over it while it goes.
function StickerMessage({ m, mine, header }: { m: Message; mine: boolean; header: ReactNode }) {
  const { t } = useI18n();
  const out = useOutgoing();
  const look = stickerLook(m.meta);
  const alt = look?.kind === "pack" ? stickerName(look.sticker, t) : t("thread.preview.sticker");
  return (
    <div className={cn("flex flex-col", mine ? "items-end" : "items-start")}>
      {header && <div className="mb-1 max-w-[260px]">{header}</div>}
      <div className="relative size-[140px] md:size-[156px]" data-sticker-message={look?.kind ?? "none"}>
        {look ? (
          <StickerArt look={look} alt={alt} className={cn(out?.error && "opacity-60")} />
        ) : (
          <span className="grid size-full place-items-center rounded-[28px] border border-dashed border-foreground/15 text-[13px] text-muted-foreground">{alt}</span>
        )}
        {out && (out.progress !== null || out.error) && (
          <span className="absolute inset-0 grid place-items-center" onClick={(e) => e.stopPropagation()}>
            {out.progress !== null ? <UploadRing value={out.progress} onCancel={out.onCancel} /> : retryable(out.error) ? <RetryDisc onRetry={out.onRetry} /> : null}
          </span>
        )}
        <span className="absolute end-0.5 bottom-0.5">
          <Stamp m={m} mine={mine} soft />
        </span>
      </div>
    </div>
  );
}

// The picture a reply's quote shows for a sticker: a built-in one's first frame, or the sender's own picture.
function stickerThumb(m: Message): string | null {
  const look = stickerLook(m.meta);
  return look?.kind === "pack" ? stickerSrc(look.sticker.id, true) : look?.kind === "custom" ? look.src : null;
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
        backdrop={thumbs?.length ? n === 1 ? <BlurThumb src={thumbs[0]} /> : <AlbumBlur items={items} thumbs={thumbs} /> : null}
        pill={bytes ? (n === 1 ? format.bytes(bytes) : t("media.photosSize", { count: n, size: format.bytes(bytes) })) : label}
      />
    );
  }
  return items.length === 1 ? (
    <Photo item={items[0]} thumb={thumbs?.[0]} layoutKey={`${m.id}-0`} onOpen={() => onOpen(0)} />
  ) : (
    <Album items={items} thumbs={thumbs} layoutKey={m.id} mine={mine} onOpen={onOpen} />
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
// shows that, blurred, and a pill with its size; older messages, sent without one, show a soft pattern instead.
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
          {!quiet && <DownloadPill text={pill ?? label} className="relative" />}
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

function Photo({ item, thumb, layoutKey, onOpen }: { item: AlbumItem; thumb?: string; layoutKey: string; onOpen: () => void }) {
  const size = fitPhoto(item.w, item.h);
  const { t } = useI18n();
  const { loaded: upLoaded, fade: upFade, attach: upAttach, onLoad: upOnLoad } = useBlurUp();
  const progress = useDownloadProgress(upLoaded ? undefined : mediaIdOf(item.src));
  // Under power saving a GIF shows its first frame (still-frame.ts); the viewer still plays it.
  const { powerSave } = usePrefs();
  const shown = useStillSrc(item.src, powerSave);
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
        <motion.img
          ref={upAttach}
          layoutId={layoutKey}
          src={shown}
          alt=""
          loading="lazy"
          onLoad={upOnLoad}
          data-still={shown !== item.src ? "" : undefined}
          className={cn("absolute inset-0 z-[1] size-full object-cover", upFade && "transition-opacity duration-200 ease-out", thumb && !upLoaded && "opacity-0")}
        />
      )}
      {/* After the picture, so the picture is the bubble's image; drawn under it until it has come in. */}
      {thumb && !upLoaded && <BlurThumb src={thumb} />}
      {progress && progress.total > 0 && (
        <span className="absolute inset-0 z-[2] grid place-items-center">
          <DownloadRing value={progress.loaded / progress.total} />
        </span>
      )}
    </button>
  );
}

function AlbumTile({ it, thumb, layoutId }: { it: AlbumItem; thumb?: string; layoutId: string }) {
  const { loaded: upLoaded, fade: upFade, attach: upAttach, onLoad: upOnLoad } = useBlurUp();
  const { powerSave } = usePrefs();
  const shown = useStillSrc(it.src, powerSave);
  return (
    <>
      {shown && (
        <motion.img
          ref={upAttach}
          layoutId={layoutId}
          src={shown}
          alt=""
          loading="lazy"
          onLoad={upOnLoad}
          data-still={shown !== it.src ? "" : undefined}
          className={cn("absolute inset-0 z-[1] size-full object-cover", upFade && "transition-opacity duration-200 ease-out", thumb && !upLoaded && "opacity-0")}
        />
      )}
      {thumb && !upLoaded && <BlurThumb src={thumb} />}
    </>
  );
}

// Two to a hundred photos: a grid like the one in the chat list. The fourth tile says how many are left.
function Album({ items, thumbs, layoutKey, mine, onOpen }: { items: AlbumItem[]; thumbs?: string[]; layoutKey: string; mine: boolean; onOpen: (index: number) => void }) {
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
          <AlbumTile it={it} thumb={thumbs?.[i]} layoutId={`${layoutKey}-${i}`} />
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
  const w = m.meta.w ?? 16;
  const h = m.meta.h ?? 9;
  const size = fitPhoto(w, h);
  const duration = m.meta.duration ? (
    <span dir="ltr" className="absolute start-1.5 bottom-1.5 flex h-6 items-center gap-1 rounded-full bg-black/45 px-2 text-[11px] font-medium text-white tabular-nums backdrop-blur-sm">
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
        src={m.meta.src}
        poster={m.meta.poster}
        controls
        autoPlay
        playsInline
        preload="metadata"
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
          src={m.meta.poster}
          alt=""
          onLoad={upOnLoad}
          className={cn("absolute inset-0 size-full object-cover", upFade && "transition-opacity duration-200 ease-out", m.meta.thumb && !upLoaded && "opacity-0")}
          loading="lazy"
        />
      ) : (
        !m.meta.thumb && <span className="absolute inset-0 grid place-items-center text-white/70"><Video size={36} strokeWidth={1.4} /></span>
      )}
      {/* While it is being sent, the upload's ring takes the play button's place. */}
      {!out && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-[52px] place-items-center rounded-full bg-black/45 text-white shadow-[0_8px_24px_-8px_rgb(0_0_0/0.6)] ring-1 ring-white/25 backdrop-blur-md transition-transform duration-200 group-hover/video:scale-105 group-active/video:scale-95">
            <Play size={22} fill="currentColor" className="ml-0.5" />
          </span>
        </span>
      )}
      {duration}
      {overlay}
    </button>
      {progress && progress.total > 0 && !out && (
        <span className="absolute end-1.5 top-1.5 flex h-7 items-center gap-1.5 rounded-full bg-black/45 ps-0.5 pe-2.5 text-[11px] font-medium text-white tabular-nums backdrop-blur-sm" data-video-download>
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
          <img src={quote.thumb} alt="" className="absolute inset-0 size-full object-cover" />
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
    <div data-status-quote className={cn("mb-1.5 flex min-h-[54px] w-full min-w-[200px] items-stretch overflow-hidden rounded-[10px]", mine ? "bg-white/12" : "bg-foreground/[0.06]")}>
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
    <div data-status-mention-card className={cn("overflow-hidden rounded-(--bubble-inner-radius)",mine ? "bg-white/[0.09]" : "bg-foreground/[0.05]")}>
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
          <div className={cn("grid grid-cols-2 border-t", mine ? "border-white/12" : "border-foreground/[0.08]")}>
            <button type="button" onClick={() => router.push(`/updates?view=${encodeURIComponent(quote.id)}`)} className="flex h-10 items-center justify-center gap-1.5 text-[13.5px] font-semibold transition-colors hover:bg-foreground/[0.05]">
              <Eye size={15} aria-hidden /> {t("thread.statusMention.view")}
            </button>
            <button
              type="button"
              data-reshare
              onClick={() => router.push(`/updates?reshare=${encodeURIComponent(quote.id)}`)}
              className="flex h-10 items-center justify-center gap-1.5 border-s border-foreground/[0.08] text-[13.5px] font-semibold transition-colors hover:bg-foreground/[0.05]"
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

// A small picture of a message, for a quote or the reply bar: a photo, a video's still, the first of an album.
export function quoteThumb(m: Message): string | null {
  if (m.deleted || m.meta.viewOnce) return null;
  if (m.kind === "image") return m.meta.src ?? null;
  if (m.kind === "album") return m.meta.items?.[0]?.src ?? null;
  if (m.kind === "video") return m.meta.poster ?? null;
  if (m.kind === "sticker") return stickerThumb(m);
  return null;
}

// The message a reply answers, as iMessage draws it: a smaller bubble of its own above the reply, in the colours of
// whoever sent it, set in from the outer edge. A thin line leaves its outer side, turns down on a soft curve and runs
// into the top of the reply, so the two read as one exchange. It shows whose it was in their colour, up to two lines of
// it, and a thumbnail for a photo or video. Tapping it jumps to the original.
function ReplyQuote({ quoted, mine, state, onJump }: { quoted: Message; mine: boolean; state: State; onJump: (id: Id) => void }) {
  const { t } = useI18n();
  const own = quoted.senderId === state.me.id;
  const hue = own ? state.me.hue : (state.users[quoted.senderId]?.hue ?? 0);
  const thumb = quoteThumb(quoted);
  const name = own ? t("common.you") : (state.users[quoted.senderId]?.name ?? t("common.unknown"));
  const line = quoted.kind === "text" || quoted.deleted ? previewBody(quoted, t) : captionOf(quoted) || previewBody(quoted, t);
  const note = isVideoNote(quoted);
  const Icon = quoted.deleted ? null : note ? VideoNoteIcon : quoted.kind === "video" ? Video : quoted.kind === "image" || quoted.kind === "album" ? Camera : quoted.kind === "voice" ? Mic : null;
  return (
    <div data-reply className={cn("relative flex w-full min-w-0 pb-[5px]", mine ? "justify-end pe-[22px]" : "justify-start ps-[22px]")}>
      <button
        type="button"
        data-quote
        onClick={(e) => {
          e.stopPropagation();
          onJump(quoted.id);
        }}
        aria-label={own ? t("thread.reply.labelYou", { text: line }) : t("thread.reply.label", { name, text: line })}
        className={cn(
          "relative flex max-w-[260px] min-w-0 items-center gap-2.5 rounded-[16px] py-[7px] ps-3 text-start opacity-[0.86] shadow-[0_1px_1px_rgb(31_29_26/0.07)] transition-[opacity,transform] duration-150 hover:opacity-100 active:scale-[0.98] dark:shadow-[0_1px_1px_rgb(0_0_0/0.25)]",
          own ? "bg-(--bubble-out) text-(--bubble-out-text)" : "bg-(--bubble-in) text-foreground ring-1 ring-foreground/[0.05] ring-inset",
          thumb ? "pe-[7px]" : "pe-3",
        )}
        style={{ "--nh": hue } as CSSProperties}
      >
        <span className="min-w-0 flex-1" aria-hidden>
          <span className={cn("block truncate text-[12px] leading-4 font-semibold", own ? "opacity-75" : "name-ink")}>{name}</span>
          <span dir="auto" className={cn("flex min-w-0 items-start gap-1 text-start text-[13px] leading-[18px]", own ? "opacity-85" : "text-foreground/80")}>
            {Icon && <Icon size={12} className="mt-[3px] shrink-0" />}
            <span className={cn("line-clamp-2 [overflow-wrap:anywhere]", quoted.deleted && "italic")}>{line}</span>
          </span>
        </span>
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb} alt="" className={cn("size-9 shrink-0 object-cover", note ? "rounded-full" : "rounded-[10px]")} />
        )}
      </button>
      {/* The thread line: out of the quote's outer side at its middle, a curve, then down into the reply. Drawn as the
          top and outer border of a box with one rounded corner, so it is crisp at any size and mirrors in Arabic. */}
      <span
        aria-hidden
        data-reply-line
        className={cn(
          "pointer-events-none absolute top-[calc(50%-2.5px)] -bottom-1 w-3 border-t-[1.5px] border-foreground/25",
          mine ? "end-[10px] rounded-se-[11px] border-e-[1.5px]" : "start-[10px] rounded-ss-[11px] border-s-[1.5px]",
        )}
      />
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
        <div aria-busy className={cn("flex items-center gap-3 rounded-(--bubble-inner-radius) p-2.5",mine ? "bg-white/[0.08]" : "bg-foreground/[0.045]", !header && tailCorner(mine, tail))}>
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
          <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", mine ? "bg-white/12" : "bg-foreground/[0.06] text-muted-foreground")}>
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
    mine ? "hover:bg-white/[0.06] active:bg-white/10" : "hover:bg-foreground/[0.04] active:bg-foreground/[0.07]",
  );
  return (
    // The action row runs to the bubble's bottom edge, so the bubble clips its corners rather than the row having its own.
    <Bubble mine={mine} tail={tail} className="w-[264px] max-w-full overflow-hidden p-[3px] pb-0">
      {header && <div className="px-2 pt-1 pb-0.5">{header}</div>}
      <div data-contact-card className={cn("flex items-center gap-3 rounded-(--bubble-inner-radius) p-2.5",mine ? "bg-white/[0.08]" : "bg-foreground/[0.045]", !header && tailCorner(mine, tail))}>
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
function useEventAnswers(m: Message): Record<Id, RsvpChoice> | null {
  const answers = m.meta.answers;
  const key = m.meta.key;
  const [opened, setOpened] = useState<Record<Id, RsvpChoice> | null>(null);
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
  if (key === undefined) return m.meta.rsvps ?? {};
  return answers ? opened : {};
}

// An event: its name, day and time, and place; Going, Maybe and Can't go with their counts, and who is going; then this
// person's reminder and Add to calendar. An encrypted event sends each answer sealed (lib/e2e/event.ts). Answering Going to an
// event that reminds those going sets this person's reminder, unless they have one; leaving Going takes back one Parley set.
function EventCard({ m, state, stamp }: { m: Message; state: State; stamp: ReactNode }) {
  const { act, toast } = useApp();
  const { t, format } = useI18n();
  const answers = useEventAnswers(m);
  const reminder = useReminderFor(m.id);
  const remind = useEventReminder();
  const now = useNow(60_000);
  const [remindOpen, setRemindOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const rsvps = answers ?? {};
  const counts: Record<RsvpChoice, number> = { yes: 0, maybe: 0, no: 0 };
  for (const choice of Object.values(rsvps)) counts[choice] += 1;
  const mineChoice = rsvps[state.me.id] ?? null;
  const going = Object.entries(rsvps)
    .filter(([, choice]) => choice === "yes")
    .map(([id]) => (id === state.me.id ? t("common.you") : (state.users[id]?.name ?? t("common.unknown"))));
  const startsAt = m.meta.startsAt;
  const key = m.meta.key;
  const sending = m.ticks === "sending";
  const past = now !== null && startsAt !== undefined && startsAt < now;
  const answer = (choice: RsvpChoice | null) => {
    if (key === undefined) {
      act({ type: "rsvp", messageId: m.id, userId: state.me.id, choice });
    } else {
      castAnswer(m.id, choice, async (c) => act({ type: "rsvp", messageId: m.id, userId: state.me.id, cipher: await sealAnswer(key, c) }));
    }
    if (choice === "yes" && !reminder && typeof m.meta.remind === "number") {
      void remind(m, m.meta.remind, undefined, true).then((res) => {
        if (res === "set") toast(t("thread.event.remind.done", { when: beforeLabel(m.meta.remind ?? 0, t) }));
      });
    } else if (choice !== "yes" && reminder?.content.auto) {
      act({ type: "unremind", id: reminder.id });
    }
  };
  return (
    <div className="flex w-[268px] max-w-full flex-col">
      <p dir="auto" className="text-start text-[15px] leading-snug font-semibold [overflow-wrap:anywhere]">{m.meta.title}</p>
      {startsAt !== undefined && (
        <p suppressHydrationWarning className="mt-1.5 flex flex-wrap items-center gap-x-1.5 text-[13px] opacity-80">
          <CalendarDays size={13} className="shrink-0" />
          <span>{format.date(startsAt)}</span>
          <span>{format.clock(startsAt)}</span>
        </p>
      )}
      {m.meta.place && (
        <p dir="auto" className="mt-1 flex items-start gap-1.5 text-start text-[13px] opacity-80">
          <MapPin size={13} className="mt-[2px] shrink-0" />
          <span className="min-w-0 [overflow-wrap:anywhere]">{m.meta.place}</span>
        </p>
      )}
      <div className="mt-3 grid grid-cols-3 gap-1.5" role="group" aria-label={m.meta.title}>
        {RSVP_OPTIONS.map(({ choice, label }) => {
          const on = mineChoice === choice;
          return (
            <button
              key={choice}
              type="button"
              aria-pressed={on}
              disabled={sending || (key !== undefined && answers === null)}
              onClick={() => answer(on ? null : choice)}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-center text-[12.5px] font-semibold transition-colors disabled:opacity-60",
                on ? "bg-current/20 ring-1 ring-current/40" : "bg-current/[0.07] hover:bg-current/[0.12]",
              )}
            >
              <span>{t(label)}</span>
              <span className="text-[12px] font-normal tabular-nums opacity-75">{format.number(counts[choice])}</span>
            </button>
          );
        })}
      </div>
      {going.length > 0 && (
        <p dir="auto" className="mt-2 text-start text-[12.5px] opacity-80 [overflow-wrap:anywhere]">{t("thread.event.goingNames", { names: going.join(", ") })}</p>
      )}
      {/* This person's reminder, and the event into their calendar. */}
      {past ? (
        <p data-event-past className="mt-2.5 text-[12.5px] italic opacity-70">{t("thread.event.past.card")}</p>
      ) : (
        startsAt !== undefined &&
        !sending && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            <button
              type="button"
              data-event-remind
              onClick={() => setRemindOpen(true)}
              className={cn("inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold transition-colors", reminder ? "bg-current/20 ring-1 ring-current/30" : "bg-current/[0.07] hover:bg-current/[0.12]")}
            >
              <AlarmClock size={14} aria-hidden className="shrink-0" />
              <span className="truncate">{reminder ? t("thread.event.remind.on", { when: beforeLabel(reminder.content.before ?? 0, t) }) : t("thread.event.remind.off")}</span>
            </button>
            <button type="button" data-event-calendar onClick={() => setCalendarOpen(true)} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-current/[0.07] px-3 text-[12.5px] font-semibold transition-colors hover:bg-current/[0.12]">
              <CalendarPlus size={14} aria-hidden className="shrink-0" />
              {t("thread.event.calendar.action")}
            </button>
          </div>
        )
      )}
      <div className="mt-2.5 flex items-center justify-end">{stamp}</div>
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
      ? { id: message.id, title: message.meta.title ?? t("thread.preview.event"), startsAt: message.meta.startsAt, place: message.meta.place, note: t("thread.event.calendar.from"), before }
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
  const row = "focus-inset flex min-h-[60px] w-full items-center gap-3.5 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.07]";
  return (
    <Sheet open={!!event} onClose={onClose} title={t("thread.event.calendar.title")}>
      <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
        <ul className="divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]">
          <li>
            <a href={event ? googleCalendarUrl(event) : undefined} target="_blank" rel="noopener noreferrer" onClick={onClose} className={row} data-calendar-google>
              <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-foreground/[0.07]">
                <CalendarDays size={18} strokeWidth={1.8} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-medium">{t("thread.event.calendar.google")}</span>
                <span className="block text-[13px] leading-snug text-muted-foreground">{t("thread.event.calendar.googleHint")}</span>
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
                <span className="block text-[13px] leading-snug text-muted-foreground">{t("thread.event.calendar.fileHint")}</span>
              </span>
            </button>
          </li>
        </ul>
        <p className="px-1 text-[12.5px] leading-snug text-muted-foreground">{t("thread.event.calendar.note")}</p>
      </div>
    </Sheet>
  );
}

// The votes of an encrypted poll, opened with its key (lib/e2e/poll.ts): each voter's selection as option indexes. Null until
// they have opened, which keeps the last tally on screen meanwhile. A poll with no votes has nothing to open.
function usePollVotes(m: Message): Record<Id, number[]> | null {
  const votes = m.meta.votes;
  const key = m.meta.key;
  const [opened, setOpened] = useState<Record<Id, number[]> | null>(null);
  useEffect(() => {
    if (!votes || key === undefined) return;
    let alive = true;
    void openVotes(key, votes).then((picks) => {
      if (alive) setOpened(picks);
    });
    return () => {
      alive = false;
    };
  }, [votes, key]);
  return votes ? opened : {};
}

// Who chose an option, from each voter's selection.
function votersOf(picks: Record<Id, number[]> | null, index: number): Id[] {
  return picks ? Object.keys(picks).filter((id) => picks[id].includes(index)) : [];
}

// A poll: the question, each option with its share of the votes as a bar, the count, and once anyone has
// voted, who voted for what.
function Poll({ m, mine, state, stamp }: { m: Message; mine: boolean; state: State; stamp: ReactNode }) {
  const { act } = useApp();
  const { t } = useI18n();
  const [results, setResults] = useState(false);
  // An encrypted poll (its key is in its payload) counts the votes it opens. A plain poll counts the votes in its options.
  const key = m.meta.key;
  const picks = usePollVotes(m);
  const ready = key === undefined || (picks !== null && m.ticks !== "sending");
  const options = (m.meta.options ?? []).map((o, i) => (key === undefined ? o : { ...o, votes: votersOf(picks, i) }));
  const total = options.reduce((n, o) => n + o.votes.length, 0);
  // Ticking an option adds it (multi) or moves the vote to it (single); ticking the one already picked takes it back. An
  // encrypted poll sends the voter's whole selection, sealed.
  const choose = (i: number) => {
    if (key === undefined) {
      act({ type: "vote", messageId: m.id, index: i, userId: state.me.id });
      return;
    }
    const multi = !!m.meta.multi;
    castVote(
      m.id,
      picks?.[state.me.id] ?? [],
      (current) => (multi ? (current.includes(i) ? current.filter((x) => x !== i) : [...current, i]) : current.includes(i) ? [] : [i]),
      async (choices) => {
        const cipher = await sealVote(key, choices);
        act({ type: "vote", messageId: m.id, cipher, userId: state.me.id });
      },
    );
  };
  return (
    <div className="flex w-[268px] max-w-full flex-col">
      <p dir="auto" className="text-start text-[15px] leading-snug font-semibold">{m.meta.question}</p>
      <p className="mt-0.5 flex items-center gap-1 text-[12px] opacity-70">
        <BarChart3 size={12} className="shrink-0" />
        {m.meta.multi ? t("thread.poll.multi") : t("thread.poll.single")}
      </p>
      <div className="mt-3 flex flex-col gap-3" role="group" aria-label={m.meta.question}>
        {options.map((o, i) => {
          const share = total ? o.votes.length / total : 0;
          const voted = o.votes.includes(state.me.id);
          return (
            <button
              key={i}
              type="button"
              role={m.meta.multi ? "checkbox" : "radio"}
              aria-checked={voted}
              disabled={!ready}
              onClick={() => choose(i)}
              className="group/opt flex flex-col gap-1.5 rounded-lg text-start"
            >
              <span className="flex w-full items-center gap-2.5">
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center border-[1.5px] transition-[background-color,border-color] duration-200",
                    m.meta.multi ? "rounded-[6px]" : "rounded-full",
                    voted ? (mine ? "border-current bg-current" : "metal border-transparent") : "border-current/40 group-hover/opt:border-current/70",
                  )}
                >
                  <AnimatePresence initial={false}>
                    {voted && (
                      <motion.span key="on" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring} className="grid place-items-center">
                        <Check size={12} strokeWidth={3} className={mine ? "text-(--bubble-out)" : undefined} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span dir="auto" className="min-w-0 flex-1 text-start text-[14.5px] leading-snug [overflow-wrap:anywhere]">{o.text}</span>
                <ReactionCount n={o.votes.length} className={cn("shrink-0 text-[12.5px] tabular-nums", o.votes.length ? "opacity-80" : "opacity-40")} />
              </span>
              <span className="ms-[30px] h-[5px] overflow-hidden rounded-full bg-current/15">
                <motion.span
                  className="block h-full rounded-full bg-current"
                  initial={false}
                  animate={{ width: `${share * 100}%` }}
                  transition={progressSpring}
                />
              </span>
            </button>
          );
        })}
      </div>
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className="text-[12px] opacity-70">{t("thread.poll.votes", { count: total })}</span>
        {stamp}
      </div>
      {total > 0 && (
        <>
          <span className="-mx-3 mt-1.5 h-px bg-current opacity-[0.12]" />
          <button
            type="button"
            onClick={() => setResults(true)}
            className={cn(
              "-mx-3 -mb-1.5 rounded-b-[18px] py-2.5 text-center text-[14px] font-semibold transition-colors",
              mine ? "hover:bg-white/[0.06] active:bg-white/10" : "hover:bg-foreground/[0.04] active:bg-foreground/[0.07]",
            )}
          >
            {t("thread.poll.viewVotes")}
          </button>
        </>
      )}
      {/* The sheet is drawn over the page, but its touches would still reach the bubble's long press. */}
      <div onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
        <Sheet open={results} onClose={() => setResults(false)} title={t("thread.poll.viewVotes")}>
          <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
            <p dir="auto" className="text-start text-[15.5px] leading-snug font-semibold">{m.meta.question}</p>
            {options.map((o, i) => (
              <section key={i} className="glass rounded-[20px] px-4 py-3">
                <div className="flex items-center gap-3">
                  <span dir="auto" className="min-w-0 flex-1 text-start text-[15px] font-medium [overflow-wrap:anywhere]">{o.text}</span>
                  <span className="shrink-0 text-[13px] text-muted-foreground">{t("thread.poll.votes", { count: o.votes.length })}</span>
                </div>
                {o.votes.length > 0 ? (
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
function DocumentCard({ m, mine, className, restricted }: { m: Message; mine: boolean; className?: string; restricted: boolean }) {
  const { t, format } = useI18n();
  const out = useOutgoing();
  // A document that auto-download allows is kept on this device ahead of time, so it opens at once and without a network.
  const gate = useMediaGate(m, mine, "documents");
  const docId = mediaIdOf(m.meta.src);
  const [nearRef, near] = useNearScreen<HTMLDivElement>();
  usePrefetch(m.meta.src, gate.show && near && !out, gate.onDevice);
  const fetching = useDownloadProgress(out ? undefined : docId);
  const name = m.meta.name ?? t("thread.preview.document");
  const ext = (/\.([a-z0-9]{1,5})$/i.exec(m.meta.name ?? "")?.[1] ?? "").toUpperCase();
  const details = [m.meta.pages ? t("thread.doc.pages", { count: m.meta.pages }) : null, ext || null, m.meta.size ? format.bytes(m.meta.size) : null].filter(Boolean).join(" · ");
  // Each kind of file has its own colour, so a PDF, a sheet and a text file read apart at a glance.
  const kind = DOC_KINDS[ext];
  const face = (
    <>
      <span
        className={cn("group-hover/doc:-translate-y-0.5 relative grid h-[46px] w-[38px] shrink-0 place-items-center rounded-[9px] transition-transform duration-base", !kind && (mine ? "bg-white/15" : "metal"))}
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
      <div className={cn("flex items-center gap-1 rounded-(--bubble-inner-radius) p-1",mine ? "bg-white/[0.08]" : "bg-foreground/[0.045]", className)}>
        {m.meta.src && !out ? (
          <a
            href={m.meta.src}
            target="_blank"
            rel="noreferrer"
            aria-label={t("thread.doc.open", { name })}
            className={cn("flex min-w-0 flex-1 items-center gap-3 rounded-[12px] p-1.5 transition-colors", mine ? "hover:bg-white/[0.06]" : "hover:bg-foreground/[0.04]")}
          >
            {face}
          </a>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-3 p-1.5">{face}</div>
        )}
        {out && out.progress !== null ? (
          <span className="me-1"><UploadRing value={out.progress} size={36} tone="bubble" onCancel={out.onCancel} /></span>
        ) : fetching && fetching.total > 0 ? (
          <span className="me-1">
            <DownloadRing value={fetching.loaded / fetching.total} size={36} className={mine ? "bg-white/15 text-current ring-0 backdrop-blur-none" : "bg-foreground/[0.07] text-foreground ring-0 backdrop-blur-none"} onCancel={m.meta.src ? () => cancelPrefetch(m.meta.src!) : undefined} />
          </span>
        ) : out?.error && retryable(out.error) ? (
          <span className="me-1"><RetryDisc size={36} tone="bubble" onRetry={out.onRetry} /></span>
        ) : m.meta.src && !restricted && (
          <a
            href={m.meta.src}
            download={m.meta.name}
            aria-label={t("thread.doc.download")}
            className={cn("me-1 grid size-9 shrink-0 place-items-center rounded-full transition-colors", mine ? "bg-white/15 hover:bg-white/25" : "bg-foreground/[0.07] hover:bg-foreground/[0.12]")}
          >
            <Download size={16} />
          </a>
        )}
      </div>
      <div className="flex items-center justify-between gap-3 px-2 pt-1 pb-0.5">
        <span className="min-w-0 truncate text-[11.5px] opacity-70">{details}</span>
        <Stamp m={m} mine={mine} />
      </div>
    </div>
  );
}

const SPEEDS = [1, 1.5, 2];

// A voice message: play, a waveform you can tap or drag along, and the sender's picture with a microphone,
// which becomes the speed (1×, 1.5×, 2×) once it has been played. Underneath, the length, or how far in it is
// while playing, and the time.
export function VoiceNote({ m, mine, state, stamp, showWho = true }: { m: Message; mine: boolean; state: State; stamp: ReactNode; showWho?: boolean }) {
  const { t, format } = useI18n();
  const out = useOutgoing();
  const sender = state.users[m.senderId];
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [length, setLength] = useState(m.meta.duration ?? 0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const raf = useRef(0);
  const sim = useRef({ pos: 0, last: 0 });
  const rate = useRef(1);
  const waveRef = useRef<HTMLDivElement>(null);
  const seekRef = useRef<(f: number) => void>(() => {});
  const bars = (m.meta.wave ?? Array.from({ length: 30 }, (_, i) => 0.3 + ((i * 37) % 7) / 10)).slice(0, 32);
  // A note with no known length (an audio file whose length the browser can't tell yet) plays as four seconds.
  const span = length || 4;

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current);
      audio.current?.pause();
    },
    [],
  );

  const player = () => {
    if (!m.meta.src) return null;
    if (!audio.current) {
      const a = new Audio(m.meta.src);
      a.preload = "auto";
      a.onloadedmetadata = () => {
        if (Number.isFinite(a.duration) && a.duration > 0) setLength((l) => l || a.duration);
      };
      a.onended = () => {
        cancelAnimationFrame(raf.current);
        setPlaying(false);
        setProgress(0);
      };
      audio.current = a;
    }
    audio.current.playbackRate = rate.current;
    return audio.current;
  };

  // Voice messages that load by themselves (Settings → Chats → Media auto-download) get their audio made now, so the
  // file starts coming in before anyone taps play. Otherwise the audio is made on the first tap.
  const gate = useMediaGate(m, mine, "audio");
  const prefetch = gate.show;
  useEffect(() => {
    if (prefetch && m.meta.src) player();
    // player is rebuilt on every render. Only the message and its setting decide when the audio is fetched.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefetch, m.meta.src]);

  // One loop for both: the audio's own clock, or a stand-in clock for a note without a file.
  const frame = (now: number) => {
    const a = audio.current;
    if (a) {
      const d = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : span;
      setProgress(Math.min(1, a.currentTime / d));
    } else {
      const s = sim.current;
      s.pos += ((now - s.last) / 1000) * rate.current;
      s.last = now;
      if (s.pos >= span) {
        s.pos = 0;
        setProgress(0);
        setPlaying(false);
        return;
      }
      setProgress(s.pos / span);
    }
    raf.current = requestAnimationFrame(frame);
  };

  const toggle = () => {
    cancelAnimationFrame(raf.current);
    if (playing) {
      audio.current?.pause();
      setPlaying(false);
      return;
    }
    setPlaying(true);
    setStarted(true);
    const a = player();
    if (a) {
      void a.play().catch(() => {
        cancelAnimationFrame(raf.current);
        setPlaying(false);
      });
    } else {
      sim.current.last = performance.now();
    }
    raf.current = requestAnimationFrame(frame);
  };

  const seek = (f: number) => {
    const p = Math.max(0, Math.min(1, f));
    setProgress(p);
    setStarted(true);
    const a = player();
    if (a) {
      const d = Number.isFinite(a.duration) && a.duration > 0 ? a.duration : span;
      a.currentTime = p * d;
    } else {
      sim.current.pos = p * span;
    }
  };
  useEffect(() => {
    seekRef.current = seek;
  });

  const cycleSpeed = () => {
    const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    rate.current = next;
    setSpeed(next);
    if (audio.current) audio.current.playbackRate = next;
  };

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

  const shown = playing || progress > 0 ? progress * span : span;
  const clockText = (sec: number) => format.callDuration(Math.max(0, Math.round(sec))) || `${format.number(0)}:${format.number(0)}${format.number(0)}`;

  return (
    <div className="flex w-[260px] max-w-full flex-col">
      <div className="flex items-center gap-2.5">
        {out && out.progress !== null ? (
          <UploadRing value={out.progress} size={40} tone="bubble" onCancel={out.onCancel} />
        ) : out?.error && retryable(out.error) ? (
          <RetryDisc size={40} tone="bubble" onRetry={out.onRetry} />
        ) : (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t("thread.voice.pause") : t("thread.voice.play")}
          className={cn("hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-transform duration-150 active:scale-90", mine ? "bg-white/18 hover:bg-white/25" : "metal")}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={playing ? "pause" : "play"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={spring} className="grid place-items-center">
              {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
            </motion.span>
          </AnimatePresence>
        </button>
        )}
        <div
          ref={waveRef}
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
          className="relative flex h-8 min-w-0 flex-1 cursor-pointer touch-none items-center justify-between rounded-md outline-none"
        >
          {bars.map((h, i) => (
            <span
              key={i}
              className={cn("w-[3px] shrink-0 rounded-full transition-colors duration-150", (i + 0.5) / bars.length <= progress ? "bg-current" : "bg-current/35")}
              style={{ height: `${Math.max(16, h * 100)}%` }}
            />
          ))}
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute top-1/2 size-3 -translate-y-1/2 rounded-full shadow-[0_1px_3px_rgb(0_0_0/0.35)] transition-opacity",
              mine ? "bg-(--bubble-out-text)" : "bg-foreground",
              started ? "opacity-100" : "opacity-0",
            )}
            style={{ insetInlineStart: `calc(${progress * 100}% - 6px)` }}
          />
        </div>
        <span className="relative grid size-[38px] shrink-0 place-items-center">
          <AnimatePresence initial={false} mode="popLayout">
            {started ? (
              <motion.button
                key="speed"
                type="button"
                onClick={cycleSpeed}
                aria-label={t("thread.voice.speed", { speed: `${format.number(speed)}×` })}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={spring}
                className={cn("h-[26px] min-w-[40px] rounded-full px-1.5 text-[12px] font-semibold tabular-nums transition-colors", mine ? "bg-white/15 hover:bg-white/22" : "bg-foreground/[0.08] hover:bg-foreground/[0.12]")}
              >
                <bdi dir="ltr">{format.number(speed)}×</bdi>
              </motion.button>
            ) : !showWho ? null : (
              <motion.span key="who" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={spring} className="relative">
                <Avatar name={sender?.name ?? "?"} hue={sender?.hue ?? 0} photo={sender?.photo} size={38} />
                <span className={cn("absolute -end-1 -bottom-0.5 grid size-[18px] place-items-center rounded-full", mine ? "bg-(--bubble-out) text-(--bubble-out-text)" : "bg-(--bubble-in) text-foreground")}>
                  <Mic size={11} strokeWidth={2.2} />
                </span>
              </motion.span>
            )}
          </AnimatePresence>
        </span>
      </div>
      {m.meta.transcript && (
        <p dir="auto" className="mt-1 ps-[50px] text-[13.5px] leading-snug opacity-85">
          <span className="sr-only">{t("thread.voice.transcript")}: </span>
          {m.meta.transcript}
        </p>
      )}
      <div className="mt-0.5 flex items-center justify-between gap-2 ps-[50px]">
        <span className="text-[11.5px] tabular-nums opacity-75" dir="ltr">{clockText(shown)}</span>
        {stamp}
      </div>
      <span className="sr-only">{mine ? t("thread.voice.yours") : t("thread.voice.theirs")}</span>
    </div>
  );
}




// The bubble shown while someone is typing. It rises in and folds away when they stop.
export function TypingBubble({ name, hue, photo, isGroup }: { name?: string; hue?: number; photo?: string; isGroup: boolean }) {
  const { t } = useI18n();
  return (
    <motion.div
      key="typing"
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.96, transition: fadeFast }}
      transition={spring}
      className="mt-3 flex items-end gap-2"
      role="status"
      aria-live="polite"
      aria-label={name ? t("thread.typingNamed", { name }) : t("thread.typingSomeone")}
    >
      {isGroup && <div className="w-7 shrink-0">{name && <Avatar name={name} hue={hue ?? 0} photo={photo} size={28} />}</div>}
      <span className="relative rounded-[18px] rounded-ss-none bg-(--bubble-in) px-3.5 py-3 shadow-[0_1px_1px_rgb(31_29_26/0.07)]">
        <Tail mine={false} />
        <TypingDots />
      </span>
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

function useLongPress(onLong: (x: number, y: number) => void, disabled: boolean) {
  const timer = useRef<number | undefined>(undefined);
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: ReactPointerEvent) => {
      if (disabled || e.pointerType === "mouse") return;
      start.current = { x: e.clientX, y: e.clientY };
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        buzz(8);
        onLong(start.current?.x ?? 0, start.current?.y ?? 0);
      }, 420);
    },
    onPointerUp: () => window.clearTimeout(timer.current),
    onPointerMove: (e: ReactPointerEvent) => {
      if (!start.current) return;
      if (Math.hypot(e.clientX - start.current.x, e.clientY - start.current.y) > 10) window.clearTimeout(timer.current);
    },
  };
}

// Web addresses stay whole and never break mid-word. The words between them carry WhatsApp's marks (*bold*, _italic_,
// ~strike~, ```mono```), and a web address is never read for marks.
function linkify(text: string): ReactNode[] {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((p, i) =>
    /^https?:\/\//.test(p) ? (
      <a key={i} href={p} target="_blank" rel="noreferrer" className="break-words underline underline-offset-2 decoration-current/50">
        {p}
      </a>
    ) : (
      <Fragment key={i}>{formatText(p)}</Fragment>
    ),
  );
}

// The words with their marks drawn: bold, italic, struck through, or monospace in a small box.
function formatText(text: string): ReactNode[] {
  return parseMarks(text).map((node, i) => markNode(node, i));
}

function markNode(node: Inline, key: number): ReactNode {
  if (typeof node === "string") return <Fragment key={key}>{node}</Fragment>;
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

// ----- Mentions and links in text -----

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// A message's words, with web links made into links and each mention ("@Ben Pin", "@everyone") shown
// as the person's name in their colour. A mention of you is lifted a little further. Tapping someone
// else's name opens your chat with them.
function RichText({ m, text, state, mine, onOpenContact }: { m: Message; text: string; state: State; mine: boolean; onOpenContact: (id: Id) => void }) {
  const labels = mentionLabels(m, state.users);
  if (!labels.length) return <>{linkify(text)}</>;
  const byLabel = new Map(labels.map((l) => [l.label, l.id]));
  const pattern = new RegExp(`(https?:\\/\\/[^\\s]+|${labels.map((l) => escapeRe(l.label)).join("|")})`, "g");
  return (
    <>
      {text.split(pattern).map((part, i) => {
        if (/^https?:\/\//.test(part)) return <Fragment key={i}>{linkify(part)}</Fragment>;
        const id = byLabel.get(part);
        if (!id) return <Fragment key={i}>{formatText(part)}</Fragment>;
        return <Mention key={i} id={id} label={part} state={state} mine={mine} onOpen={onOpenContact} />;
      })}
    </>
  );
}

// The words of a text message. Without a code block it is the paragraph it always was. With one, the words and the blocks
// stack in the order they were written, and the time sits after the last words, or under a block that ends the message.
// A long message shows its first part, and "Show more" opens the rest. The cut is at a space, so no word is split.
const LONG_TEXT = 600;
function TextBody({ m, state, mine, onOpenContact }: { m: Message; state: State; mine: boolean; onOpenContact: (id: Id) => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const parts = splitCodeBlocks(m.body);
  if (!parts.some((p) => p.code)) {
    const long = m.body.length > LONG_TEXT;
    const cut = long && !open ? Math.max(0, m.body.lastIndexOf(" ", 480)) || 480 : m.body.length;
    const text = long && !open ? `${m.body.slice(0, cut).trimEnd()}…` : m.body;
    return (
      <p dir="auto" className="select-text text-start text-[0.9375rem] leading-[1.42] [overflow-wrap:anywhere] whitespace-pre-wrap">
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
          <p key={i} dir="auto" className="select-text text-start text-[0.9375rem] leading-[1.42] [overflow-wrap:anywhere] whitespace-pre-wrap">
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
          className="flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium opacity-75 transition-[opacity,background-color,transform] duration-150 hover:bg-current/[0.08] hover:opacity-100 active:scale-95"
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
  const lift = you || everyone ? (mine ? "bg-white/14" : "bg-[hsl(var(--nh)_70%_50%/0.13)] dark:bg-[hsl(var(--nh)_70%_60%/0.18)]") : "";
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
      data-link-preview
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-(--bubble-inner-radius) text-start transition-colors",
        mine ? "bg-white/[0.09] hover:bg-white/[0.14]" : "bg-foreground/[0.05] hover:bg-foreground/[0.08]",
        className,
      )}
    >
      {wide && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview.image} alt="" loading="lazy" className="aspect-[1.91/1] w-full bg-foreground/[0.06] object-cover" />
      )}
      <span className="flex items-start gap-3 px-3 pt-2 pb-2.5">
        <span className="min-w-0 flex-1">
          {preview.site && <span className="block truncate text-[12px] font-medium opacity-70">{preview.site}</span>}
          <span dir="auto" className="mt-0.5 line-clamp-2 text-[14px] leading-snug font-semibold">{preview.title}</span>
          {preview.description && <span dir="auto" className="mt-0.5 line-clamp-2 text-[12.5px] leading-snug opacity-75">{preview.description}</span>}
        </span>
        {!wide && preview.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview.image} alt="" loading="lazy" className="mt-0.5 size-[58px] shrink-0 rounded-[9px] bg-foreground/[0.06] object-cover" />
        )}
      </span>
    </a>
  );
}

// ----- View once -----

// A view once photo or video. Nothing of it shows in the chat. The recipient opens it full screen once;
// it then reads "Opened" on every device they have, and the server won't serve the file to them again.
// The sender sees whether it has been opened.
function ViewOnceBubble({ m, state, mine, tail, header, senderName }: { m: Message; state: State; mine: boolean; tail: boolean; header: ReactNode; senderName: string }) {
  const { toast } = useApp();
  const { t, format, errorText } = useI18n();
  const mounted = useMounted();
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<{ url: string; kind: "image" | "video" } | null>(null);
  const video = m.kind === "video";
  const noun = isVideoNote(m) ? t("thread.preview.videoNote") : video ? t("thread.preview.video") : t("thread.preview.photo");
  const openedBy = m.meta.openedBy ?? [];
  const opened = mine ? openedBy.length > 0 : openedBy.includes(state.me.id);
  const chat = state.chats.find((c) => c.id === m.chatId);
  const group = chat?.kind !== "direct";

  const open = async () => {
    if (busy || opened || mine) return;
    setBusy(true);
    const res = await answered(() => openViewOnceMessage(m.id));
    if (!res.ok) {
      setBusy(false);
      return toast(errorText(res));
    }
    try {
      const r = await fetch(res.src, { cache: "no-store", credentials: "same-origin" });
      if (!r.ok) throw new Error(String(r.status));
      setShown({ url: URL.createObjectURL(await r.blob()), kind: res.kind });
    } catch {
      toast(video ? t("errors.media.videoNotLoaded") : t("errors.media.photoNotLoaded"));
    } finally {
      setBusy(false);
    }
  };

  const close = () => {
    if (shown) URL.revokeObjectURL(shown.url);
    setShown(null);
  };

  let title: string;
  let detail: string | null = null;
  if (mine) {
    title = t("media.viewOnce.title");
    detail = `${noun} · ${!opened ? t("media.viewOnce.notOpened") : group ? t("media.viewOnce.openedBy", { count: openedBy.length }) : t("media.viewOnce.opened")}`;
  } else {
    title = opened ? t("media.viewOnce.opened") : `${noun} · ${t("media.viewOnce.title")}`;
  }
  const live = !mine && !opened;

  const out = useOutgoing();
  const face = out && mine && (out.progress !== null || retryable(out.error)) ? (
    <>
      {out.progress !== null ? <UploadRing value={out.progress} size={40} tone="bubble" onCancel={out.onCancel} /> : <RetryDisc size={40} tone="bubble" onRetry={out.onRetry} />}
      <span className="min-w-0 flex-1 text-start">
        <span className="block text-[14.5px] leading-snug font-medium">{title}</span>
      </span>
    </>
  ) : (
    <>
      {/* Photos not opened yet lie in a stack; opening one spreads it flat, so it reads as a single photo. */}
      <span className="relative grid h-11 w-11 shrink-0 place-items-center transition-transform duration-200 group-hover/once:scale-105 group-active/once:scale-95">
        <span aria-hidden className={cn("absolute inset-0 rounded-[12px] transition-transform duration-300 ease-out", mine ? "bg-white/10" : "bg-foreground/[0.06]", opened ? "translate-x-0 rotate-0" : "-translate-x-1.5 -rotate-[9deg]")} />
        <span aria-hidden className={cn("absolute inset-0 rounded-[12px] transition-transform duration-300 ease-out", mine ? "bg-white/15" : "bg-foreground/[0.09]", opened ? "translate-x-0 rotate-0" : "translate-x-1.5 rotate-[7deg]")} />
        <span className={cn("relative grid size-11 place-items-center rounded-[12px] transition-colors duration-300", live ? "metal" : mine ? "bg-white/20" : "bg-background shadow-sm text-muted-foreground")}>
          {busy ? <Loader2 size={18} className="animate-spin" /> : <ViewOnceIcon size={20} opened={opened && !mine} />}
        </span>
      </span>
      <span className="min-w-0 flex-1 text-start">
        <span className={cn("block text-[14.5px] leading-snug font-medium", !mine && opened && "text-muted-foreground")}>{title}</span>
      </span>
    </>
  );

  return (
    <Bubble mine={mine} tail={tail} className="px-2.5 pt-2 pb-1.5">
      {header && <div className="px-0.5">{header}</div>}
      <div data-view-once-bubble={m.id} className="flex w-[228px] max-w-full flex-col">
        {live ? (
          <button type="button" data-view-once={m.id} onClick={() => void open()} disabled={busy} aria-label={video ? t("media.viewOnce.openVideo") : t("media.viewOnce.openPhoto")} className="group/once flex min-w-0 items-center gap-3 rounded-[12px] text-start">
            {face}
          </button>
        ) : (
          <div data-view-once={m.id} data-opened={opened ? "true" : "false"} className="flex min-w-0 items-center gap-3">
            {face}
          </div>
        )}
        <span className="flex items-center justify-between gap-2 ps-[52px] pt-0.5">{detail && <span className="line-clamp-2 min-w-0 text-[12.5px] leading-snug opacity-70">{detail}</span>}<Stamp m={m} mine={mine} /></span>
      </div>
      {mounted &&
        createPortal(
          <AnimatePresence>{shown && <ViewOnceViewer key="once" src={shown.url} kind={shown.kind} round={isVideoNote(m)} senderId={m.senderId} at={m.createdAt} sub={`${senderName} · ${format.clock(m.createdAt)}`} onClose={close} />}</AnimatePresence>,
          document.body,
        )}
    </Bubble>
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

// A steady random sequence from a number (mulberry32), so a place always gets the same drawing.
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function seedOf(text: string) {
  let h = 2166136261;
  for (const ch of text) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// The drawing is a fixed 640 × 320 sheet centred on the map, never scaled, so a street is as wide in the sheet that
// shares a place as in the bubble that shows it, and the bubble shows the middle of what the sheet showed.
const MAP_W = 640;
const MAP_H = 320;

interface MapPlan {
  angle: number;
  xs: number[];
  ys: number[];
  avenue: { vertical: boolean; at: number };
  road: string;
  water: { kind: "river"; d: string } | { kind: "lake"; cx: number; cy: number; rx: number; ry: number; turn: number };
  parks: { x: number; y: number; w: number; h: number }[];
}

// Streets on a slightly turned grid with a corner at the middle (where the pin stands), one avenue, one road
// across, water near an edge, and a park or two, all picked from the seed.
function mapPlan(seed: number): MapPlan {
  const r = seeded(seed);
  const cx = MAP_W / 2;
  const cy = MAP_H / 2;
  const lines = (mid: number, reach: number) => {
    const out = [mid];
    for (let p = mid; p < mid + reach; ) out.push((p += 54 + r() * 34));
    for (let p = mid; p > mid - reach; ) out.push((p -= 54 + r() * 34));
    return out.sort((a, b) => a - b);
  };
  const xs = lines(cx, 460);
  const ys = lines(cy, 380);
  const vertical = r() < 0.5;
  const list = vertical ? xs : ys;
  const centre = list.indexOf(vertical ? cx : cy);
  const avenue = { vertical, at: list[centre + (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 2))] };
  const y0 = cy + (r() - 0.5) * 150;
  const y3 = cy + (r() - 0.5) * 150;
  const road = `M -40 ${y0.toFixed(1)} C ${(cx - 120).toFixed(1)} ${(y0 + (r() - 0.5) * 90).toFixed(1)}, ${(cx + 120).toFixed(1)} ${(y3 + (r() - 0.5) * 90).toFixed(1)}, ${MAP_W + 40} ${y3.toFixed(1)}`;
  const side = r() < 0.5 ? -1 : 1;
  let water: MapPlan["water"];
  if (r() < 0.55) {
    // A river along the top or the foot of what the bubble shows.
    const base = cy + side * (40 + r() * 14);
    const d = `M -40 ${(base + (r() - 0.5) * 24).toFixed(1)} C ${(cx - 140).toFixed(1)} ${(base + side * 22).toFixed(1)}, ${(cx + 60).toFixed(1)} ${(base - side * 20).toFixed(1)}, ${MAP_W + 40} ${(base + (r() - 0.5) * 24).toFixed(1)}`;
    water = { kind: "river", d };
  } else {
    water = { kind: "lake", cx: cx + (r() < 0.5 ? -1 : 1) * (96 + r() * 40), cy: cy + side * (48 + r() * 16), rx: 46 + r() * 26, ry: 24 + r() * 12, turn: (r() - 0.5) * 40 };
  }
  // A park fills a block or two near the middle, never one of the four around the pin.
  const ix = xs.indexOf(cx);
  const iy = ys.indexOf(cy);
  const parks: MapPlan["parks"] = [];
  for (let n = 0; n < 2; n++) {
    const i = ix + Math.floor(r() * 6) - 3;
    const j = iy + Math.floor(r() * 4) - 2;
    if ((i === ix || i === ix - 1) && (j === iy || j === iy - 1)) continue;
    if (i < 0 || j < 0 || i + 1 >= xs.length || j + 1 >= ys.length) continue;
    const wide = r() < 0.35 && i + 2 < xs.length;
    parks.push({ x: xs[i], y: ys[j], w: xs[wide ? i + 2 : i + 1] - xs[i], h: ys[j + 1] - ys[j] });
  }
  return { angle: (r() - 0.5) * 22, xs, ys, avenue, road, water, parks };
}

// A drawn map: streets, an avenue and a road, water and parks, the same drawing every time for the same `seed`.
// Without a Maps key (google-map.tsx has the real map), Parley doesn't load map tiles from anyone, so nothing about a
// location leaves the server until someone opens it in Maps. The middle of the map is the spot itself.
export function MapArt({ id, seed, dim = false, className, children }: { id: string; seed?: string; dim?: boolean; className?: string; children?: ReactNode }) {
  const key = seed ?? id;
  const plan = mapPlan(seedOf(key));
  const cx = MAP_W / 2;
  const cy = MAP_H / 2;
  const far = 520;
  const turn = `rotate(${plan.angle} ${cx} ${cy})`;
  return (
    <div
      className={cn(
        "relative isolate h-[132px] overflow-hidden rounded-[14px] bg-[#f1eee8] transition-[filter] duration-500 dark:bg-[#262b2f]",
        dim && "grayscale-[0.85]",
        className,
      )}
    >
      <motion.svg
        key={key}
        aria-hidden
        width={MAP_W}
        height={MAP_H}
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className="pointer-events-none absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
      >
        {/* Land first: the blocks between the streets, a shade deeper than the pavement around them, and the parks. */}
        <g transform={turn}>
          <g className="fill-[#e5e0d5] dark:fill-[#2d3338]">
            {plan.xs.slice(0, -1).flatMap((x, i) =>
              plan.ys.slice(0, -1).map((y, j) => <rect key={`b${i}-${j}`} x={x + 5} y={y + 5} width={plan.xs[i + 1] - x - 10} height={plan.ys[j + 1] - y - 10} rx={3} />),
            )}
          </g>
          {plan.parks.map((p, i) => (
            <rect key={i} x={p.x + 5} y={p.y + 5} width={Math.max(0, p.w - 10)} height={Math.max(0, p.h - 10)} rx={4} className="fill-[#cde4bf] dark:fill-[#27392c]" />
          ))}
        </g>
        {/* A river runs over the land, and the streets cross it on bridges. */}
        {plan.water.kind === "river" && (
          <>
            <path d={plan.water.d} fill="none" strokeWidth={32} strokeLinecap="round" className="stroke-[#d3e3ea] dark:stroke-[#22343f]" />
            <path d={plan.water.d} fill="none" strokeWidth={26} strokeLinecap="round" className="stroke-[#a9cde2] dark:stroke-[#1c3a4f]" />
          </>
        )}
        <g transform={turn}>
          <g strokeLinecap="butt" className="stroke-white dark:stroke-[#3b434a]" strokeWidth={6}>
            {plan.xs.map((x) => (
              <line key={`x${x}`} x1={x} y1={cy - far} x2={x} y2={cy + far} />
            ))}
            {plan.ys.map((y) => (
              <line key={`y${y}`} x1={cx - far} y1={y} x2={cx + far} y2={y} />
            ))}
          </g>
          {plan.avenue.at !== undefined && (
            <g>
              <line {...(plan.avenue.vertical ? { x1: plan.avenue.at, y1: cy - far, x2: plan.avenue.at, y2: cy + far } : { x1: cx - far, y1: plan.avenue.at, x2: cx + far, y2: plan.avenue.at })} strokeWidth={12} className="stroke-[#e2c47e] dark:stroke-[#4c4330]" />
              <line {...(plan.avenue.vertical ? { x1: plan.avenue.at, y1: cy - far, x2: plan.avenue.at, y2: cy + far } : { x1: cx - far, y1: plan.avenue.at, x2: cx + far, y2: plan.avenue.at })} strokeWidth={9} className="stroke-[#f7dc96] dark:stroke-[#6a5b38]" />
            </g>
          )}
        </g>
        {/* A lake has no streets through it. */}
        {plan.water.kind === "lake" && (
          <ellipse cx={plan.water.cx} cy={plan.water.cy} rx={plan.water.rx} ry={plan.water.ry} transform={`rotate(${plan.water.turn} ${plan.water.cx} ${plan.water.cy})`} className="fill-[#a9cde2] stroke-[#d3e3ea] dark:fill-[#1c3a4f] dark:stroke-[#22343f]" strokeWidth={5} />
        )}
        <path d={plan.road} fill="none" strokeWidth={11} strokeLinecap="round" className="stroke-[#d9d3c6] dark:stroke-[#2c3237]" />
        <path d={plan.road} fill="none" strokeWidth={8} strokeLinecap="round" className="stroke-white dark:stroke-[#434c54]" />
      </motion.svg>
      {/* A soft light over the drawing, so it reads as a surface rather than flat paper. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.18),transparent_60%)] dark:bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.04),transparent_60%)]" />
      {children}
    </div>
  );
}

// The seed for a pinned place: its point to about 10 m, so the sheet that sent it and the bubble draw the same map.
export function mapSeed(lat: number, lng: number) {
  return `${lat.toFixed(4)},${lng.toFixed(4)}`;
}

// The pin on a drawn map: brushed metal, its point on the middle of the map, with a small shadow under the point.
// `waiting` fades it while the place is still being found.
export function PinMark({ waiting = false }: { waiting?: boolean }) {
  return (
    <>
      <span aria-hidden className="absolute top-1/2 left-1/2 h-[7px] w-4 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-black/30 blur-[1.5px]" />
      {/* One ordinary map pin, its point on the spot. */}
      <span aria-hidden className={cn("absolute left-1/2 -translate-x-1/2 transition-opacity duration-300", waiting && "opacity-55")} style={{ top: "calc(50% - 40px)" }}>
        <MapPin size={40} strokeWidth={1.9} className="fill-background text-foreground drop-shadow-[0_8px_10px_rgb(0_0_0/0.35)]" />
      </span>
    </>
  );
}

// Where a location points. A live share's latest position is sealed (meta.liveCipher) and opens with the share's key, which
// the message carries; until it opens there is no point, so no coordinates are drawn. A pin or a share in the clear has its
// position in meta.lat and meta.lng.
function usePosition(meta: Meta): { lat: number; lng: number } | null {
  const sealed = meta.liveCipher;
  const key = meta.key;
  const [opened, setOpened] = useState<{ lat: number; lng: number } | null>(null);
  useEffect(() => {
    if (!sealed || !key) return;
    let alive = true;
    void openWith<{ lat: number; lng: number }>(key, sealed).then((p) => {
      const ok = !!p && Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
      if (alive) setOpened(ok ? p : null);
    });
    return () => {
      alive = false;
    };
  }, [sealed, key]);
  if (sealed) return key ? opened : null;
  return typeof meta.lat === "number" && typeof meta.lng === "number" ? { lat: meta.lat, lng: meta.lng } : null;
}

function LocationBubble({ m, state, mine, tail, header }: { m: Message; state: State; mine: boolean; tail: boolean; header: ReactNode }) {
  const { act } = useApp();
  // The live pin's ripples stop under reduced motion; the green dot still says it's live.
  const still = useReduceMotion();
  const { t, format } = useI18n();
  const live = m.meta.live;
  const now = useLiveNow(live && !live.ended ? live.until : null);
  const status = live ? (now === null ? (live.ended ? "ended" : "live") : liveState(m.meta, now)) : null;
  const point = usePosition(m.meta);
  // A pin without a name of its own shows the spot's name from Google (when there is a key); a live share has none here.
  const named = usePlaceName(live ? null : point);
  const maps = point ? mapsLink(point) : undefined;
  const sender = state.users[m.senderId];

  if (!live) {
    return (
      <Bubble mine={mine} tail={tail} className="w-[262px] max-w-full overflow-hidden p-0">
        {header && <div className="px-3 pt-2">{header}</div>}
        <div className="flex w-full min-w-0 flex-col">
          <a href={maps} target="_blank" rel="noreferrer" aria-label={t("thread.location.openGoogle")} className="block overflow-hidden">
            {mapsEnabled && point ? (
              <GoogleMap center={point} className="h-[132px] w-full rounded-none" />
            ) : (
              <MapArt id={m.id} seed={point ? mapSeed(point.lat, point.lng) : undefined} className="rounded-none">
                <PinMark />
              </MapArt>
            )}
          </a>
          <div className="flex items-end justify-between gap-2 px-3 pt-2.5 pb-2.5">
            <span className="min-w-0">
              <span dir="auto" className="block truncate text-start text-[14.5px] font-medium">{shownPlace(m.meta.place, named, t)}</span>
              <a href={maps} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-[12.5px] opacity-75 hover:underline">
                {t("thread.location.openGoogle")} <ExternalLink size={11} className="rtl:-scale-x-100" />
              </a>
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

  // A live share moves, so its map is drawn from the message rather than from where the person is right now.
  return (
    <Bubble mine={mine} tail={tail} className="w-[262px] max-w-full overflow-hidden p-0">
      {header && <div className="px-3 pt-2">{header}</div>}
      <div className="flex w-full min-w-0 flex-col" data-live-location={m.id} data-live-state={status ?? "none"} data-live-point={point ? `${point.lat.toFixed(4)},${point.lng.toFixed(4)}` : undefined}>
        {mapsEnabled && point ? (
          <GoogleMap center={point} dim={!running} className="h-[132px] w-full rounded-none" />
        ) : (
          <MapArt id={m.id} dim={!running} className="rounded-none">
            <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              {running && !still && (
                <>
                  <motion.span aria-hidden className="absolute inset-0 rounded-full bg-(--fresh)/35" animate={{ scale: [1, 2.3], opacity: [0.7, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }} />
                  <motion.span aria-hidden className="absolute inset-0 rounded-full bg-(--fresh)/30" animate={{ scale: [1, 2.3], opacity: [0.6, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 1.1 }} />
                </>
              )}
              <span className={cn("relative block rounded-full p-[3px] shadow-[0_8px_18px_-8px_rgb(0_0_0/0.6)]", running ? "bg-(--fresh)" : "bg-white/80")}>
                <Avatar name={sender?.name ?? "?"} hue={sender?.hue ?? 0} photo={sender?.photo} size={38} />
              </span>
            </span>
          </MapArt>
        )}
        <div className="px-3 pt-2.5 pb-2.5">
          <p className="flex items-center gap-1.5 text-[14.5px] font-medium">
            {running && <span aria-hidden className="size-2 shrink-0 rounded-full bg-(--fresh) shadow-[0_0_0_3px_rgb(52_199_123/0.22)]" />}
            <span suppressHydrationWarning>{running ? t("thread.location.liveUntil", { time: format.clock(live.until) }) : t("thread.preview.liveEnded")}</span>
          </p>
          <p suppressHydrationWarning className="mt-0.5 text-[12.5px] opacity-70">{running ? t("thread.location.updated", { time: format.clock(live.at) }) : t("thread.location.lastUpdated", { time: format.clock(live.at) })}</p>
          <div className="mt-1.5 flex items-center gap-3">
            <a href={maps} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12.5px] opacity-75 hover:underline">
              {t("thread.location.openGoogle")} <ExternalLink size={11} className="rtl:-scale-x-100" />
            </a>
            <span className="ms-auto"><Stamp m={m} mine={mine} /></span>
          </div>
          {mine && running && (
            <button type="button" onClick={stop} className="mt-2 h-9 w-full rounded-[12px] bg-white/12 text-[13.5px] font-semibold text-[#ffb59e] transition-colors hover:bg-white/18 focus-light">
              {t("thread.location.stop")}
            </button>
          )}
        </div>
      </div>
    </Bubble>
  );
}
