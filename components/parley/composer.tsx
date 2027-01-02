"use client";

import dynamic from "next/dynamic";
import type { EffectName } from "@/lib/effects";
import { AnimatePresence, useMotionValue, useTransform } from "motion/react";
import * as motion from "motion/react-m";
import { springTo } from "./motion-lazy";
import { MorphPanel } from "./morph-panel";
import { haptic } from "@/lib/haptics";
import { startTransition, useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import { useAppRouter } from "./app-nav";
import { AtSign, LocateFixed, BarChart3, Camera, CalendarDays, Check, Clock3, Contact, Ellipsis, FileText, Headphones, Images, Keyboard, MapPin, MicOff, Pencil, Plus, ReceiptText, ScanLine, ShoppingBag, Smile, Tag, VideoOff, X, Zap, type LucideIcon, Video } from "lucide-react";
import { quickMatches, type QuickReply } from "@/lib/business";
import { AwayBar, ItemPicture, PriceText, SendItemSheet, setAsk, useAsk } from "./business-view";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { hueGradient } from "@/lib/hues";
import { failure, type Failure } from "@/lib/i18n/errors";
import { newKey } from "@/lib/e2e/secret";
import { warmLinkCard } from "@/lib/e2e/flow";
import { pinChange } from "@/lib/pins";
import type { AlbumClip, AlbumItem, Bill, Chat, Id, LiveDest, MediaQuality, Message, Meta, User } from "@/lib/types";
import type { TypingKind } from "@/lib/protocol";
import { quoteOf } from "@/lib/private-reply";
import { EVERYONE, UNTIL_ARRIVAL_MS, findMentions, isVideoNote } from "@/lib/message-meta";
import { loadNamePinyin, namePinyinReady, rankNames } from "@/lib/name-match";
import { slowStep } from "@/lib/slow-mode";
import { useApp, type SendInput, type UploadJob } from "./provider";
import { PollSheet, SearchField, useDirectory, useFileInput } from "./pickers";
import { EmojiPanel } from "./emoji-panel";
import { EventSheet, EVENT_DRAFT } from "./event-sheet";
import { LocationSheet, warmLocation } from "./location-sheet";
import { useTooltip } from "./tooltip";
import { useEventReminder } from "./reminders";
import { REPEAT_KEY, ScheduleMessageSheet } from "./schedule";
import type { Repeat } from "@/lib/repeat";
import { ScheduledBar } from "./scheduled-bar";
import { useSendGuard } from "./send-guard";
import { SlowCountdown } from "./slow-countdown";
import { captionOf, previewBody, quoteThumb } from "./messages";
import { Unfold, Avatar, BackChevron, Button, Sheet, spring, useFinePointer, useIsDesktop, useIsSplit, useLayer, VideoNoteIcon, useAreaPathname, PickMark } from "./ui";
import { lazyPart, useLatch } from "./lazy";
// Held Send's effects (message-effects.tsx), fetched when first held.
const SendEffects = lazyPart(() => import("./message-effects").then((m) => m.SendEffects));
import type { EditedPhoto, PhotoEditorError } from "./photo-editor";
import { VideoSend } from "./video-send";
import { rememberCheckIn, rememberLiveShare } from "./live-location";
import { LOCATION_ANSWER, LOCATION_GO, LOCATION_WAY } from "./location-ask";
import { MAX_UPLOAD_BYTES, VIEW_ONCE_MAX_BYTES, canvasToJpeg, mediaIdFor, sendFile, uploadAhead, uploadBlob as uploadBlobRaw, uploadSpec, type SendSpec } from "./upload";
import { PHOTO_SIDE, drawScaled, encodePhoto, primeImageFormats, tinyThumb, tinyThumbOf } from "@/lib/media/image";
import { planVideo } from "@/lib/media/video-plan";
import { stripPhotoMetadata } from "@/lib/media/strip-metadata";
import { compressVideo } from "@/lib/media/video-compress";

// Every file in a message is encrypted before it goes up (lib/e2e/media.ts).
const uploadMessageBlob = (id: string, blob: Blob, opts: Parameters<typeof uploadBlobRaw>[2] = {}) => uploadBlobRaw(id, blob, { ...opts, encrypt: true, forMessage: true });
import { LockPill, RecordRings, RecordSide } from "./record-side";
import { HoldBar, LockedBar, ReviewBar, SendVoiceButton, useVoiceRecorder, type VoiceNote } from "./voice-recorder";
import { UndoSend, type JustSent } from "./undo-send";
import { MomentMark } from "./messages";
import { pauseVoice as pauseVoicePlayer, voiceNow } from "./voice-play";
import { NoteReview, RecordFace, VideoLockedBar, VideoNoteStage, setRecordMode, useRecordMode, useVideoNoteRecorder, type VideoNoteTake } from "./video-note-recorder";
import { useI18n } from "./i18n";
import { useMemberTags } from "./member-tags";
import { SPEECH_LANG } from "./transcript";
import type { StickerPick } from "./sticker-panel";
import type { MadeSticker } from "./sticker-maker";
import type { GifSend } from "./gif-panel";
import type { MadeGifClip } from "./gif-maker";
import { armNext, armText, placeOrigin, textOrigin } from "@/lib/send-flight";
import { addOwnSticker, noteStickerSent, pictureBlob, pictureRef, stickerFlags } from "@/lib/sticker-store";
import { STICKER_SIDE } from "@/lib/stickers";
import { GIF_MAX_SECONDS } from "@/lib/gifs";
import { pageVar, setPageVar } from "@/lib/page-vars";
import { addOwnGif, noteGifSent } from "@/lib/gif-store";

const BillSheet = dynamic(() => import("./money-sheets").then((m) => m.BillSheet));

// The sticker maker, Make a GIF and the pack sheet load when they first open, so the composer doesn't carry them.
const StickerMaker = lazyPart(() => import("./sticker-maker").then((m) => m.StickerMaker));
const GifMaker = lazyPart(() => import("./gif-maker").then((m) => m.GifMaker));
const StickerPackSheet = lazyPart(() => import("./sticker-pack-sheet").then((m) => m.StickerPackSheet));
// The photo editor loads when a photo is first picked to edit, so the composer doesn't carry it.
const PhotoEditor = lazyPart(() => import("./photo-editor").then((m) => m.PhotoEditor));

// A photo of an album as it goes up: at most 1280 pixels on its longer side (2560 in HD), as WebP or JPEG
// (lib/media/image.ts), with a tiny picture of it for the message. In full quality the file goes up as it was taken, less its
// location and camera details.
async function imageToBlob(file: File, fullQuality: boolean, quality: MediaQuality, withThumb: boolean): Promise<{ blob: Blob; w: number; h: number; thumb?: string }> {
  const bmp = await createImageBitmap(file);
  try {
    const thumb = withThumb ? tinyThumb(bmp, bmp.width, bmp.height) : undefined;
    if (fullQuality) {
      // Full quality is the picture pixel for pixel, but never where it was taken or what took it (lib/media/strip-metadata.ts).
      // A kind of file whose side-blocks can't be cut out here is drawn again at its full size instead.
      const clean = await stripPhotoMetadata(file).catch(() => null);
      if (clean) return { blob: clean.blob, w: bmp.width, h: bmp.height, thumb };
      const { canvas, w, h } = drawScaled(bmp, Math.max(bmp.width, bmp.height));
      return { blob: await encodePhoto(canvas, "hd"), w, h, thumb };
    }
    const { canvas, w, h } = drawScaled(bmp, PHOTO_SIDE[quality]);
    return { blob: await encodePhoto(canvas, quality), w, h, thumb };
  } finally {
    bmp.close();
  }
}

// A live share's timing as it starts: from now, for `ms`. Called when the person shares, never while drawing.
function liveFrom(ms: number): { until: number; at: number } {
  const now = Date.now();
  return { until: now + ms, at: now };
}

// One thing in the attach menu: its name, its icon and what a tap does.
interface AttachItem {
  key: string;
  label: string;
  icon: LucideIcon | typeof VideoNoteIcon;
  run: () => void;
}

// The document scanner, loaded only when it is opened (components/parley/doc-scanner.tsx).
const DocScanner = lazyPart(() => import("./doc-scanner").then((m) => m.DocScanner));

// Each attach item's colour. Its tile is a soft round tint of it with the icon drawn in it, as in WhatsApp's attach sheet:
// one calm shape for all of them, told apart by colour and icon.
const ATTACH_TONES: Record<string, string> = {
  gallery: "#2f6feb",
  camera: "#e0366f",
  videoNote: "#b4308f",
  location: "#1d9a57",
  contact: "#0a8fc2",
  document: "#6e52e0",
  scan: "#3f5bd8",
  audio: "#e5602a",
  bill: "#2a9d74",
  poll: "#b98300",
  event: "#e0434a",
  payment: "#0e8a62",
  catalogue: "#c2541d",
  schedule: "#0f8577",
};

// What people send most, in the order it stands; the rest is one tap away behind More.
const ATTACH_MAIN = ["gallery", "camera", "document", "location", "contact", "poll", "event"];

// `fit`: in the phone's dock, no taller than its rows leave room for (each row a tile, a gap and two lines of its name).
function AttachIcon({ item, large, fit = false }: { item: AttachItem; large: boolean; fit?: boolean }) {
  const tone = ATTACH_TONES[item.key] ?? "var(--foreground)";
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-full transition-transform duration-150 group-active:scale-[0.92]", large ? "size-[64px]" : "size-8")}
      style={{
        background: `color-mix(in oklab, ${tone} 13%, transparent)`,
        color: `color-mix(in oklab, ${tone} 92%, var(--foreground))`,
        ...(fit ? { width: "clamp(48px, calc((100cqh - 24px) / 2 - 46px), 66px)", height: "clamp(48px, calc((100cqh - 24px) / 2 - 46px), 66px)" } : null),
      }}
    >
      <item.icon size={large ? 28 : 16} strokeWidth={large ? 1.8 : 2} />
    </span>
  );
}

// A business's quick replies over the box, as the @ list is: each one's shortcut and its words. Picking one puts its words in
// the box (Composer, chooseQuick); Manage opens them in Settings.
function QuickList({ id, options, active, onHover, onPick, onManage }: { id: string; options: QuickReply[]; active: string | null; onHover: (index: number) => void; onPick: (reply: QuickReply) => void; onManage: () => void }) {
  const { t } = useI18n();
  return (
    <motion.div
      data-quick-list
      className="absolute inset-x-0 bottom-full z-30 mb-2 md:end-auto md:w-[400px]"
      initial={{ opacity: 0, transform: "translateY(10px) scale(0.98)" }}
      animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
      exit={{ opacity: 0, transform: "translateY(6px) scale(0.98)" }}
      transition={spring}
    >
      <div className="menu-glass overflow-hidden rounded-[32px]">
        <div className="flex items-center justify-between gap-3 ps-4 pe-2 pt-2 pb-0.5">
          <span className="flex items-center gap-1.5 text-[12px] font-semibold text-muted-foreground">
            <Zap size={12} aria-hidden /> {t("thread.business.quick.list")}
          </span>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={onManage}
            className="hit-area relative rounded-full px-2 py-1 text-[12px] font-semibold text-foreground transition-colors hover:bg-foreground/[0.06]"
          >
            {t("thread.business.quick.manage")}
          </button>
        </div>
        <ul id={id} role="listbox" aria-label={t("thread.business.quick.list")} className="no-scrollbar max-h-[268px] overflow-y-auto overscroll-contain p-1.5 pt-1">
          {options.map((r, i) => (
            <li
              key={r.id}
              id={`${id}-${r.id}`}
              role="option"
              aria-selected={active === r.id}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => onHover(i)}
              onClick={() => onPick(r)}
              className={cn("flex min-h-11 cursor-pointer flex-col justify-center rounded-[22px] px-3.5 py-2 transition-colors", active === r.id ? "bg-foreground/[0.08]" : "hover:bg-foreground/[0.065]")}
            >
              <span dir="ltr" className="self-start font-mono text-[13.5px] leading-tight font-semibold">/{r.shortcut}</span>
              <span dir="auto" className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">{r.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

// A still frame of a video, taken a moment in, so the chat has something to show before playback.
async function grabFrame(file: File): Promise<{ canvas: HTMLCanvasElement; w: number; h: number; duration: number }> {
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = url;
    await new Promise<void>((resolve, reject) => {
      video.onloadeddata = () => resolve();
      video.onerror = () => reject(new Error("unreadable video"));
    });
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    if (duration > 0.4) {
      await new Promise<void>((resolve) => {
        video.onseeked = () => resolve();
        video.currentTime = Math.min(0.5, duration / 2);
      });
    }
    const w = video.videoWidth;
    const h = video.videoHeight;
    if (!w || !h) throw new Error("unreadable video");
    const scale = Math.min(1, 720 / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    return { canvas, w, h, duration };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// The still frame as a data: URL (status updates).
export async function videoPoster(file: File): Promise<{ poster: string; w: number; h: number; duration: number }> {
  const { canvas, w, h, duration } = await grabFrame(file);
  return { poster: canvas.toDataURL("image/jpeg", 0.82), w, h, duration };
}

// Runs fn over items with at most `limit` in flight. Results keep the order of items.
async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i], i);
    }
  });
  await Promise.all(workers);
  return out;
}

const MAX_PHOTOS = 100;
// Whether the browser sizes a text box to its words (CSS field-sizing). Read in an effect only, so the server's copy and
// the browser's agree.
const FIELD_SIZING = typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("field-sizing", "content");
// How much of a video's ring making it smaller fills, before its upload fills the rest.
const PREPARE_SHARE = 0.5;
// How long the box waits after the last keystroke before saving its words as the chat's draft.
const DRAFT_SAVE_MS = 1000;

// Where the caret goes once the new words are on screen (the layout effect in Composer moves it there).
function placeCaret(ref: { current: number | null }, at: number) {
  ref.current = at;
}

interface Props {
  chat: Chat;
  replyTo: Message | null;
  // A reply to one photo of an album: which one (Meta.replyItem).
  replyPart?: number;
  onCancelReply: () => void;
  editing: Message | null;
  onCancelEdit: () => void;
  // Writing to a broadcast list: messages go through the list instead of a chat, with no drafts or typing,
  // and only words, photos and voice messages.
  // The wallpaper behind the box is dark, so its glass is too (glass-tone.ts).
  darkGlass?: boolean;
  broadcast?: { send: (input: SendInput) => void; upload: (input: SendInput, job: UploadJob, cleanup?: () => void) => void };
}

// How far a held microphone slides before it cancels (towards the start of the line) or locks (upwards).
const CANCEL_AT = 110;
const LOCK_AT = 80;
// How long a finger rests on the camera button before the camera turns on: longer than a tap, too short to notice.
const NOTE_HOLD_DELAY = 200;
// How tall the emoji panel stands on a touch screen, where it is a keyboard: the keyboard's own height, as it is now if the
// keys are up, or as it was the last time they were (lib/keyboard-viewport.ts keeps it), or a usual keyboard's for the
// screen until the keys have once been seen.
function dockHeight() {
  const d = document.documentElement;
  const ih = window.innerHeight;
  const live = parseFloat(pageVar("--kb")) || 0;
  let kept = 0;
  try {
    kept = Number(localStorage.getItem("parley.kb")) || Number(localStorage.getItem("parley.kbr")) || 0;
  } catch {}
  const usual = window.innerWidth < 768 ? ih * 0.4 : ih > window.innerWidth ? ih * 0.28 : ih * 0.45;
  const h = d.hasAttribute("data-keyboard") && live > 120 ? live : kept > 120 ? kept : usual;
  return Math.round(Math.min(Math.max(h, 220), ih * 0.6));
}

// How much of the screen the emoji panel stands on at the least: none of its own. It keeps to the keys' height, as it opens and
// however far it is browsed, so the chat over it keeps its room (Dock.kt has the same).
const EMOJI_OPEN = 0;
const EMOJI_BROWSED = 0;

// The look of the + menu's card and the emoji panel's: plain and solid (globals.css, menu-surface).
const PANEL_CARD = "menu-surface";
// The + turns into a × as its menu opens, on a spring with a little life.
const TURN = { type: "spring", visualDuration: 0.3, bounce: 0.32 } as const;
// The emoji panel is built ahead in every chat (on a quiet moment), so it opens at once; sooner once used in this visit.
let emojiUsed = false;

export function Composer({ chat, replyTo, replyPart, onCancelReply, editing, onCancelEdit, broadcast, darkGlass = false }: Props) {
  "use memo";
  const { discardSend, state, act, send, sendWithUpload, scheduleSend, toast, notifyTyping } = useApp();
  // A guest writing from a contact link (guest-chat.tsx) sends words only: no files, voice, stickers or anything from +.
  const wordsOnly = state.me.guest === true;
  const remindEvent = useEventReminder();
  const { t, format, errorText, dir } = useI18n();
  // The largest file, as people say it: "4 GB", not "4.0 GB".
  const sizeLimit = t("common.size.gigabytes", { n: format.number(MAX_UPLOAD_BYTES / 1024 ** 3) });
  // A reply to a message in this chat points at it. One to a message in another chat (Message privately) carries a copy.
  const reply = replyTo && replyTo.chatId === chat.id ? replyTo.id : null;
  const quote = replyTo && replyTo.chatId !== chat.id ? quoteOf(replyTo) : null;
  const answering = replyTo?.id;
  const [playedTo, setPlayedTo] = useState<{ id: string; at: number } | null>(null);
  const moment = playedTo && playedTo.id === answering ? playedTo.at : null;
  useEffect(() => {
    if (!answering) return;
    const id = requestAnimationFrame(() => {
      const said = voiceNow();
      const note = document.querySelector<HTMLElement>(`[data-video-note="${answering}"]:not([data-note-mode="loop"])`)?.querySelector("video");
      const at = said?.id === answering ? said.at : (note?.currentTime ?? 0);
      setPlayedTo(at >= 1 ? { id: answering, at: Math.floor(at) } : null);
      if (said?.id === answering) pauseVoicePlayer();
    });
    return () => cancelAnimationFrame(id);
  }, [answering]);
  // What was just sent, while it can still be taken back.
  const [justSent, setJustSent] = useState<JustSent | null>(null);
  const sentNow = (id: string | null, words?: string) => {
    if (id && !broadcast && state.settings.undoSend !== false) setJustSent({ id, words });
    return id;
  };
  const forgetSent = useCallback(() => setJustSent(null), []);
  const takeBack = (s: JustSent) => {
    setJustSent(null);
    haptic("light");
    // One whose files are still going up stops there; anything else is taken off everyone's copy.
    const there = state.messages[chat.id]?.find((m) => m.id === s.id);
    if (there?.ticks === "sending" && there.meta.src?.startsWith("blob:")) discardSend(s.id);
    else act({ type: "delete", messageId: s.id, forEveryone: true, undo: true });
    if (s.words && !text.trim()) {
      setText(s.words);
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-composer-pill] textarea")?.focus({ preventScroll: true }));
    }
  };
  // A reply to one photo of an album says which (Meta.replyItem), so its quote shows that photo.
  const withQuote = (input: SendInput): SendInput => {
    let out = quote ? { ...input, meta: { ...(input.meta ?? {}), quote } } : input;
    if (replyPart !== undefined && reply && out.replyToId === reply) out = { ...out, meta: { ...(out.meta ?? {}), replyItem: replyPart } };
    // To a moment of a voice or video message: the one it was playing at when it was answered.
    if (moment !== null && reply && out.replyToId === reply) out = { ...out, meta: { ...(out.meta ?? {}), replyAt: moment } };
    return out;
  };
  // Everything sent from here flies into the chat from where it was sent (lib/send-flight.ts): words from the box (armed
  // in submit), the rest from the preview, tile or bar it left from, else from the box.
  // Every send from here is felt as a light tap (lib/haptics.ts). A voice or video message is felt as its recording stops.
  const sendTo = (input: SendInput): string | null => {
    // A send is felt as a light tap, with its own sound (tones.ts), not the sheet-open sound a light tap usually makes.
    haptic("light", false, "send");
    if (!broadcast && input.kind !== "text") armNext(chat.id, placeOrigin());
    if (!broadcast) return sentNow(send(chat.id, withQuote(input)), input.kind === "text" && !input.meta?.viewOnce ? input.body : undefined);
    broadcast.send(input);
    return null;
  };
  // `wait`: said that much later, unless something else is said first. What someone sees being recorded or sent turns into
  // the message on their screen (messages.tsx, TypingBubble), so it stays until the message has had time to get there.
  const typingNow = useCallback(
    (kind: TypingKind | null, wait = 0) => {
      if (!broadcast) notifyTyping(chat.id, kind, wait);
    },
    [broadcast, notifyTyping, chat.id],
  );
  const desktop = useIsDesktop();
  // The quiet voice-or-video switch beside the record button is for a mouse on a wide screen. A finger switches with a tap
  // on the record button itself, as in WhatsApp, so a phone's box keeps that room for words; a mouse in a narrow window
  // finds Video message in the + menu instead.
  const finePointer = useFinePointer();
  const split = useIsSplit();
  const recordSwitch = desktop && split && finePointer && !broadcast && !wordsOnly;
  // Keys and a mouse, not just a wide screen: on an iPad (wide, but a finger and the keyboard on the glass) the box acts as on
  // a phone, so an emoji picked, a message sent with the emoji panel up, or the panel closing never brings the keyboard up
  // over what the person was doing. The panel's place and shape still follow the screen's width (`desktop`).
  const keys = desktop && finePointer;
  const guard = useSendGuard(chat);
  const [text, setText] = useState(chat.draft);
  // The saved copy is opened after the first render (lib/e2e/flow.ts), so a draft can arrive after the box opened, and a draft
  // can be cleared elsewhere (a message sent from another device, or resent after a reload). The box follows the chat's draft
  // while the person hasn't typed in it: it takes a draft that arrives, and clears what it took when the draft is cleared.
  const typedHere = useRef(false);
  const taken = useRef(chat.draft);
  const lastMine = useRef<string | undefined>(undefined);
  useEffect(() => {
    lastMine.current = state.messages[chat.id]?.findLast((m) => m.senderId === state.me.id)?.body;
  }, [state.messages, chat.id, state.me.id]);
  useEffect(() => {
    if (typedHere.current) return;
    // The update runs later, during the next render, so the value it compares with is taken now.
    const previous = taken.current;
    // Any message from here clears the saved draft, a sticker or a GIF too: the words being typed stay, and are saved again, unless
    // they are what was sent (from another device).
    if (!chat.draft && previous.trim() && (lastMine.current ?? "").trim() !== previous.trim()) {
      const keep = window.setTimeout(() => act({ type: "chat", chatId: chat.id, patch: { draft: previous } }), 600);
      return () => window.clearTimeout(keep);
    }
    taken.current = chat.draft;
    setText((current) => (current === previous ? chat.draft : current));
  }, [chat.draft, chat.id, act]);
  // A link typed or pasted has its card fetched while the rest is written, so Send doesn't wait on it (when previews are on,
  // which the server checks).
  useEffect(() => {
    if (!text.includes("http")) return;
    const id = window.setTimeout(() => warmLinkCard(text), 600);
    return () => window.clearTimeout(id);
  }, [text]);
  // One popover at a time over the box: emoji (with GIFs and stickers), or the attach menu.
  const [panel, setPanel] = useState<null | "emoji" | "attach">(null);
  // The attach menu opening is the moment to start finding where you are, so Location opens on a spot (location-sheet.tsx).
  useEffect(() => {
    if (panel === "attach") warmLocation();
  }, [panel]);
  // The dock's two icon-only buttons say what they do on hover or focus, above them (tooltip.tsx).
  const attachTip = useTooltip(panel === "attach" ? t("thread.composer.closeAttach") : t("thread.composer.attach"), "top");
  const emojiTip = useTooltip(panel === "emoji" && !keys ? t("thread.composer.keyboard") : t("thread.composer.emoji"), "top");
  const [sheet, setSheet] = useState<null | "contact" | "poll" | "event" | "location" | "schedule" | "catalogue" | "bill">(null);
  const [billed, setBilled] = useState(false);
  if (sheet === "bill" && !billed) setBilled(true);
  // An event begun from a time in a message (a chip, thread.tsx): its name and time filled in.
  const [eventDraft, setEventDraft] = useState<{ title: string; at: number } | null>(null);
  // The ask for where they are being answered (location-ask.tsx): the answer goes as a reply to it.
  const [askFor, setAskFor] = useState<string | null>(null);
  // A plan's place to share the way to (plan-way.tsx): the sheet opens on "Until I arrive" there.
  const [goTo, setGoTo] = useState<LiveDest | null>(null);
  // Opened to share the way somewhere, with where still to be said (eta-share.tsx).
  const [onWay, setOnWay] = useState(false);
  useEffect(() => {
    const go = (e: Event) => {
      const d = (e as CustomEvent<{ chatId: string; dest: LiveDest | null }>).detail;
      if (d.chatId !== chat.id) return;
      setGoTo(d.dest);
      setOnWay(!d.dest);
      setSheet("location");
    };
    window.addEventListener(LOCATION_GO, go);
    return () => window.removeEventListener(LOCATION_GO, go);
  }, [chat.id]);
  useEffect(() => {
    const answer = (e: Event) => {
      const d = (e as CustomEvent<{ chatId: string; askId: string }>).detail;
      if (d.chatId !== chat.id) return;
      setAskFor(d.askId);
      setSheet("location");
    };
    window.addEventListener(LOCATION_ANSWER, answer);
    return () => window.removeEventListener(LOCATION_ANSWER, answer);
  }, [chat.id]);
  useEffect(() => {
    const begin = (e: Event) => {
      const d = (e as CustomEvent<{ chatId: string; title: string; at: number }>).detail;
      if (d.chatId !== chat.id) return;
      setEventDraft({ title: d.title, at: d.at });
      setSheet("event");
    };
    window.addEventListener(EVENT_DRAFT, begin);
    return () => window.removeEventListener(EVENT_DRAFT, begin);
  }, [chat.id]);
  // A catalogue item the person is asking about (business-view.tsx): it waits over the box, as a reply's quote does, and goes
  // with the next words, sealed in the message.
  const ask = useAsk(chat.id);
  const withAsk = (meta: Meta | undefined): Meta | undefined => (ask && !broadcast ? { ...(meta ?? {}), product: ask } : meta);
  // A business's quick replies: "/" at the start of the box lists them, and picking one puts its words in the box. The list
  // stays away for words it was closed on (Escape), until they change.
  const [quickClosed, setQuickClosed] = useState<string | null>(null);
  const [quickIndex, setQuickIndex] = useState(0);
  // The document scanner, open (Scan in the attach menu).
  const [scanning, setScanning] = useState(false);
  // Bumped when a message is booked or changed from the bar, so the bar reloads its list.
  const [bookings, setBookings] = useState(0);
  // The photo editor, for one chosen photo. `seed` is the composer's words, carried in as the caption.
  const [editor, setEditor] = useState<{ file: File; viewOnce: boolean; seed: string } | null>(null);
  // Videos chosen in the gallery, each shown before it goes (VideoSend), one after another. `src` is the clip's preview.
  const [clips, setClips] = useState<{ id: string; file: File; src: string }[]>([]);
  // The sticker maker, for the photo, video or GIF chosen from the Stickers tab's Create tile.
  const [stickerPhoto, setStickerPhoto] = useState<File | null>(null);
  // Make a GIF, for the video chosen from the GIF tab's tile.
  const [gifVideo, setGifVideo] = useState<File | null>(null);
  // The sheet that sends Your stickers as one pack.
  const [packOpen, setPackOpen] = useState(false);
  // Those three sheets stay mounted once opened, so they can slide away when they close.
  const [sheetsUsed, setSheetsUsed] = useState({ maker: false, gif: false, pack: false });
  if ((stickerPhoto && !sheetsUsed.maker) || (gifVideo && !sheetsUsed.gif) || (packOpen && !sheetsUsed.pack)) {
    setSheetsUsed({ maker: sheetsUsed.maker || !!stickerPhoto, gif: sheetsUsed.gif || !!gifVideo, pack: sheetsUsed.pack || packOpen });
  }
  // The photos chosen, in the message box itself over the words (InlinePhotos), and whether they go in HD.
  const [tray, setTray] = useState<TrayPhoto[] | null>(null);
  const [trayHd, setTrayHd] = useState<boolean | null>(null);
  const hd = trayHd ?? state.settings.mediaQuality === "hd";
  // The @ list in a group: where the "@" is, what has been typed after it, and which row is picked.
  const [mention, setMention] = useState<{ start: number; query: string } | null>(null);
  const [mentionIndex, setMentionIndex] = useState(0);
  // A problem worth more than a passing notice (the microphone refused), above the box until dismissed.
  const [notice, setNotice] = useState<Failure | null>(null);
  // A short tip over the microphone ("Hold to record, release to send").
  const [hint, setHint] = useState<string | null>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // How tall the message box is, as it grows with the words or a reply above it: the chat list's pull tab (chats-frame.tsx)
  // keeps clear of it by that much.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setPageVar("--composer-h", `${Math.round(el.offsetHeight)}px`));
    ro.observe(el);
    return () => {
      ro.disconnect();
      setPageVar("--composer-h", null);
    };
  }, []);
  // The emoji panel stays built once it has been opened (it is heavy to build), and shows and hides in place.
  const emojiRef = useRef<HTMLDivElement | null>(null);
  const attachRef = useRef<HTMLDivElement | null>(null);
  const [emojiBuilt, setEmojiBuilt] = useState(false);
  if (panel === "emoji" && !emojiBuilt) setEmojiBuilt(true);
  // Whether it has really been opened in this chat, not only built ahead (it fetches its GIFs and stickers only then).
  const emojiSeen = useLatch(panel === "emoji");
  // On a touch screen (a phone, or a tablet such as an iPad) the emoji panel and the + menu are keyboards, as in WhatsApp:
  // each stands where the keys stand, at their height, along the foot of the chat, and the box sits on it as it sits on the
  // keys. Switched from the keys (the emoji button or the + with the keys up) it is there as they go down, and the box
  // doesn't move; switched back (the keyboard button, or a tap in the box), the keys come up over it as it holds its place
  // under them. From one to the other, only what is in it changes. Opened or closed on its own, it rises and falls on the
  // keys' curve with the box riding it. A computer keeps the cards that grow out of their buttons. The rules are in
  // globals.css (data-emoji-kb).
  const docked = !keys;
  const dockOpen = docked && (panel === "emoji" || panel === "attach");
  // What the dock shows: the last of the two asked for, kept while it falls away.
  const [dockKind, setDockKind] = useState<"emoji" | "attach">("emoji");
  if ((panel === "emoji" || panel === "attach") && panel !== dockKind) setDockKind(panel);
  // Whether the panel's next coming or going is a swap with the keys (at once, nothing moving) rather than a rise or a fall.
  const swapNext = useRef(false);
  // Whether its next going is at once, gone in the frame (the chat itself is being left).
  const goneNext = useRef(false);
  const dockTimer = useRef<number | undefined>(undefined);
  const growTimer = useRef<number | undefined>(undefined);
  // The emoji panel has a height of its own, more than the keys': about half the screen as it opens ("open"), two thirds once
  // it is browsed on down ("browse"), the box riding up with it on the keys' curve. The + menu keeps to the keys' height.
  const tallDock = useRef<false | "open" | "browse">(false);
  const growDock = useCallback((to: "open" | "browse" = "browse") => {
    const d = document.documentElement;
    if (tallDock.current === "browse" || tallDock.current === to || !d.hasAttribute("data-emoji-kb") || d.hasAttribute("data-keyboard")) return;
    const ih = window.innerHeight;
    const base = parseFloat(pageVar("--ekb")) || dockHeight();
    const next = Math.round(Math.max(dockHeight(), ih * (to === "open" ? EMOJI_OPEN : EMOJI_BROWSED)));
    tallDock.current = to;
    if (next - base < 4) return;
    window.clearTimeout(dockTimer.current);
    d.removeAttribute("data-emoji-swap");
    d.setAttribute("data-emoji-move", "");
    setPageVar("--ekb", `${next}px`);
    // It is as tall as it will be at once, and rises into it from under the screen's edge as the box rides up.
    const dock = emojiRef.current;
    if (dock && !matchMedia("(prefers-reduced-motion: reduce)").matches && d.dataset.reduceMotion !== "true")
      dock.animate([{ transform: `translateY(${next - base}px)` }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(0.32, 0.72, 0, 1)" });
    dockTimer.current = window.setTimeout(() => d.removeAttribute("data-emoji-move"), 480);
  }, []);
  // Back to the keys' height while it stays up (the + menu opened from a grown emoji panel): the dock slides down into it
  // as the box rides down with it, and is then cut to that height out of sight.
  const shrinkDock = useCallback(() => {
    if (!tallDock.current) return;
    tallDock.current = false;
    const d = document.documentElement;
    const dock = emojiRef.current;
    const tall = parseFloat(pageVar("--ekb")) || 0;
    const base = dockHeight();
    window.clearTimeout(dockTimer.current);
    d.removeAttribute("data-emoji-swap");
    d.setAttribute("data-emoji-move", "");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || d.dataset.reduceMotion === "true";
    if (dock && tall - base > 1 && !still) {
      dock.style.height = `${tall}px`;
      // What shows in it is laid out at the height it ends at from the first frame, along the top of the sliding dock, so
      // the dock only slides: before, the + menu was spread over the tall dock as it slid and then closed up at the end, a
      // second movement after the first.
      // Its height is the dock's at the keys' height less the dock's own edge and foot, worked out rather than read from what
      // is in it: just put in, the + menu could read as no height at all, and it slid down empty, its tiles showing only once
      // it had landed (seen as a blank flash).
      const inner = Array.from(dock.children).find((c): c is HTMLElement => c instanceof HTMLElement && getComputedStyle(c).display !== "none");
      if (inner) {
        const cs = getComputedStyle(dock);
        const edges = parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderBottomWidth);
        inner.style.flex = "none";
        inner.style.height = `${Math.max(0, base - (edges || 0))}px`;
      }
      const slide = dock.animate([{ transform: "none" }, { transform: `translateY(${tall - base}px)` }], { duration: 320, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" });
      slide.onfinish = slide.oncancel = () => {
        dock.style.height = "";
        if (inner) {
          inner.style.flex = "";
          inner.style.height = "";
        }
        slide.cancel();
      };
    }
    setPageVar("--ekb", `${base}px`);
    dockTimer.current = window.setTimeout(() => d.removeAttribute("data-emoji-move"), 480);
  }, []);
  // Before the frame is drawn, so the + menu's first frame is already the one sliding down, not one spread over the tall dock.
  useLayoutEffect(() => {
    if (dockKind === "emoji") growDock("open");
    else shrinkDock();
  }, [dockKind, shrinkDock, growDock]);
  // `keys`: it takes the keys' place at their own height, and grows to its own once they have gone (below).
  const placeDock = useCallback((keys = false) => {
    const r = rootRef.current?.getBoundingClientRect();
    const own = dockKind === "emoji" && !keys;
    tallDock.current = own ? "open" : false;
    setPageVar("--ekb", `${own ? Math.round(Math.max(dockHeight(), window.innerHeight * EMOJI_OPEN)) : dockHeight()}px`);
    // Along the foot of the chat it is in: the whole width on a phone, the conversation's pane on a tablet.
    if (r) {
      setPageVar("--ekb-x", `${Math.round(r.left)}px`);
      setPageVar("--ekb-w", `${Math.round(r.width)}px`);
    }
  }, [dockKind]);
  // The dock as it stood after the last change was drawn (below).
  const drawnDock = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!docked) return;
    const d = document.documentElement;
    const open = dockOpen;
    if (open === d.hasAttribute("data-emoji-kb")) return;
    const gone = goneNext.current;
    goneNext.current = false;
    // A dock grown for browsing is taller than the keys, so it can't simply trade places with them (the box jumped down to the
    // foot of the screen and back up with the keys, a flicker): it falls and the box rides down onto the rising keys.
    const swap = (swapNext.current && !tallDock.current) || gone;
    if (!open) tallDock.current = false;
    swapNext.current = false;
    const dock = emojiRef.current;
    window.clearTimeout(dockTimer.current);
    d.removeAttribute("data-emoji-swap");
    d.removeAttribute("data-emoji-move");
    // Its resting place drawn first, so a panel just built still rises rather than appearing. Only then: one already drawn
    // at rest in an earlier frame rises from there by itself, and laying the whole chat out here first, only to lay it out
    // again for the move, was most of the cost of opening it.
    if (dock && drawnDock.current !== dock) void dock.offsetHeight;
    d.setAttribute(swap ? "data-emoji-swap" : "data-emoji-move", "");
    if (open) {
      placeDock(swap);
      d.setAttribute("data-emoji-kb", "");
      if (swap && dockKind === "emoji") {
        const grow = (left: number) => {
          if (d.hasAttribute("data-keyboard") && left > 0) growTimer.current = window.setTimeout(() => grow(left - 1), 50);
          else growDock("open");
        };
        window.clearTimeout(growTimer.current);
        growTimer.current = window.setTimeout(() => grow(16), 60);
      }
    } else {
      // A search field in it with the keys up for it goes down with it.
      if (dock?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
      if (swap && !gone) dock?.setAttribute("data-leaving", "");
      d.removeAttribute("data-emoji-kb");
    }
    dockTimer.current = window.setTimeout(() => {
      d.removeAttribute("data-emoji-swap");
      d.removeAttribute("data-emoji-move");
      emojiRef.current?.removeAttribute("data-leaving");
    }, 480);
  }, [dockOpen, docked, placeDock, growDock, dockKind]);
  useEffect(() => {
    drawnDock.current = emojiRef.current;
  });
  // Turned or resized while up, it keeps to the chat's foot; and it goes with the chat.
  useEffect(() => {
    if (!dockOpen) return;
    const place = () => placeDock();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [dockOpen, placeDock]);
  // Back closes it first, as it does the keys (back-button.tsx, through the layer stack).
  useLayer(dockOpen, () => setPanel(null));
  // Leaving the chat (back, a browser's back on a phone, a link): the panel, and the keys with the box's focus, go in the
  // frame the chat starts to go, rather than staying over the screen it goes back to until the chat has slid away.
  useEffect(() => {
    if (keys) return;
    const leave = () => {
      if (document.activeElement === taRef.current) taRef.current?.blur();
      setPanel((p) => {
        if (p === "emoji" || p === "attach") goneNext.current = true;
        return null;
      });
    };
    window.addEventListener("popstate", leave);
    return () => window.removeEventListener("popstate", leave);
  }, [keys]);
  useEffect(
    () => () => {
      window.clearTimeout(dockTimer.current);
      window.clearTimeout(growTimer.current);
      const d = document.documentElement;
      for (const a of ["data-emoji-kb", "data-emoji-swap", "data-emoji-move"]) d.removeAttribute(a);
    },
    [],
  );
  // Built ahead, hidden, once the chat has settled, so even the first opening is only the move and not the build (which
  // made the first one stutter). Sooner in a visit where it has been used already.
  useEffect(() => {
    if (emojiBuilt) return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 600));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    let id = 0;
    // As a transition, so React builds it in small slices between frames and drops them for anything the person does (a
    // move back to the list, a tap): built in one go, it landed in the middle of those moves and stalled them on a phone.
    const wait = window.setTimeout(() => (id = idle(() => startTransition(() => setEmojiBuilt(true)), { timeout: 3000 })), emojiUsed ? 300 : 2500);
    return () => {
      window.clearTimeout(wait);
      if (id) cancel(id);
    };
  }, [emojiBuilt]);
  useEffect(() => {
    if (panel === "emoji") emojiUsed = true;
  }, [panel]);
  const draftTimer = useRef<number | undefined>(undefined);
  const hintTimer = useRef<number | undefined>(undefined);
  const noticeTimer = useRef<number | undefined>(undefined);

  // A draft typed in the last moment before leaving the chat is saved on the way out, not lost with the timer.
  const pendingDraft = useRef<{ chatId: string; value: string } | null>(null);
  useEffect(
    () => () => {
      const pending = pendingDraft.current;
      if (!pending) return;
      window.clearTimeout(draftTimer.current);
      pendingDraft.current = null;
      act({ type: "chat", chatId: pending.chatId, patch: { draft: pending.value } });
    },
    [act],
  );

  // The unsent words in the box are kept while an edit uses the box, and put back when the edit ends.
  const [seenEditId, setSeenEditId] = useState<string | null>(null);
  const [beforeEdit, setBeforeEdit] = useState<string | null>(null);
  if ((editing?.id ?? null) !== seenEditId) {
    setSeenEditId(editing?.id ?? null);
    if (editing) {
      if (beforeEdit === null) setBeforeEdit(text);
      // A photo's or clip's words are its caption.
      setText(captionOf(editing));
    } else if (beforeEdit !== null) {
      setText(beforeEdit);
      setBeforeEdit(null);
    }
  }

  // Only a change made while the chat is open moves focus: a chat opened (or the app started) with a reply or an edit
  // already in its draft doesn't put the keyboard up by itself.
  const settled = useRef(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => (settled.current = true));
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (editing && settled.current) requestAnimationFrame(() => taRef.current?.focus());
  }, [editing]);

  // Choosing Reply puts you straight into the message box, as editing does.
  useEffect(() => {
    if (replyTo && settled.current) requestAnimationFrame(() => taRef.current?.focus({ preventScroll: true }));
  }, [replyTo]);

  // The box grows with the words, up to about seven lines, then scrolls. Browsers that size a box to its words themselves
  // (field-sizing, on the textarea's class) do it without measuring the page on every key.
  useLayoutEffect(() => {
    const ta = taRef.current;
    if (!ta || FIELD_SIZING) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 168)}px`;
  }, [text]);

  useEffect(
    () => () => {
      window.clearTimeout(draftTimer.current);
      window.clearTimeout(hintTimer.current);
      window.clearTimeout(noticeTimer.current);
    },
    [],
  );

  // An open popover closes on Escape and on a tap anywhere outside the composer. Escape in a search field with
  // words in it clears the words first.
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const el = e.target as HTMLElement | null;
      if (el instanceof HTMLInputElement && el.value && (panel === "emoji" ? emojiRef : attachRef).current?.contains(el)) return;
      // A sticker's menu inside the panel closes first (sticker-panel.tsx).
      if ((panel === "emoji" ? emojiRef : attachRef).current?.querySelector("[data-sticker-menu-open]") || document.querySelector("[data-sticker-peek]")) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      setPanel(null);
      if (keys) taRef.current?.focus({ preventScroll: true });
    };
    const onDown = (e: PointerEvent) => {
      // A sticker seen large (sticker-peek.tsx) is over everything, and the panel's own.
      if ((e.target as HTMLElement).closest?.("[data-sticker-peek]")) return;
      // The emoji panel standing as a keyboard is outside the composer (along the screen's foot), and counts as in it.
      if (!rootRef.current?.contains(e.target as Node) && !emojiRef.current?.contains(e.target as Node)) setPanel(null);
    };
    window.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [panel, keys]);

  const showHint = (words: string) => {
    window.clearTimeout(hintTimer.current);
    setHint(words);
    hintTimer.current = window.setTimeout(() => setHint(null), 2200);
  };
  const showNotice = useCallback((problem: Failure) => {
    window.clearTimeout(noticeTimer.current);
    setNotice(problem);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 9000);
  }, []);

  const isGroup = chat.kind === "group";
  const isAdmin = chat.admins.includes(state.me.id);
  const members = chat.memberIds.filter((id) => id !== state.me.id).map((id) => state.users[id]).filter((u): u is User => !!u);
  // The group's member tags, each with who has it (not counting this person), for "@Treasurer" to mention all of them.
  const memberTags = useMemberTags(isGroup ? chat : undefined);
  const tagGroups = useMemo(() => {
    const out = new Map<string, { tag: string; ids: Id[] }>();
    for (const [id, tag] of Object.entries(memberTags)) {
      if (id === state.me.id || !tag) continue;
      const k = tag.toLocaleLowerCase();
      const g = out.get(k) ?? { tag, ids: [] };
      g.ids.push(id);
      out.set(k, g);
    }
    return out;
  }, [memberTags, state.me.id]);

  // ----- Files -----

  // A message with files. It shows at once, its upload's progress on the bubble, and goes once the files are up:
  // in a chat through components/parley/provider.tsx, to a broadcast list through the list's own thread.
  const sendFiles = (input: SendInput, job: UploadJob, cleanup?: () => void) => {
    if (input.kind !== "voice" && !input.meta?.videoNote) haptic("light");
    if (broadcast) {
      broadcast.upload(input, job, cleanup);
      return;
    }
    armNext(chat.id, placeOrigin());
    // While it goes up, the others in the chat see that a photo (or a file) is on its way.
    const kind: TypingKind = input.kind === "voice" ? "recording" : input.meta?.videoNote ? "recordingVideo" : input.kind === "image" || input.kind === "album" || input.kind === "video" ? "sendingPhoto" : "sendingFile";
    const told: UploadJob = async (report, signal) => {
      typingNow(kind);
      const again = window.setInterval(() => typingNow(kind), 2600);
      try {
        const res = await job(report, signal);
        typingNow(null, res.ok ? 1600 : 0);
        return res;
      } catch (e) {
        typingNow(null);
        throw e;
      } finally {
        window.clearInterval(again);
      }
    };
    sentNow(sendWithUpload(chat.id, withQuote(input), told, cleanup));
    onCancelReply();
  };

  // ----- Voice and video messages -----

  const sendVoice = (note: VoiceNote) => {
    const preview = URL.createObjectURL(note.blob);
    // One that opens once says nothing of itself before it is opened: no bars, no words.
    const meta = { duration: note.duration, ...(note.once ? { viewOnce: true } : { wave: note.wave, ...(note.transcript ? { transcript: note.transcript } : {}) }) };
    sendFiles(
      { kind: "voice", meta: { src: preview, ...meta }, replyToId: reply },
      async (report, signal) => {
        const id = mediaIdFor(note.blob);
        const res = await uploadMessageBlob(id, note.blob, { once: note.once, signal, onProgress: report });
        return res.ok ? { ok: true, meta: { src: `/media/${id}`, ...meta } } : res;
      },
      () => URL.revokeObjectURL(preview),
    );
  };
  const voice = useVoiceRecorder({
    chatId: broadcast ? undefined : chat.id,
    onSend: sendVoice,
    onProblem: showNotice,
    // A recording is held in memory while it is made, so it stops just under 100 MB (voice-recorder.tsx), not at the 4 GB a
    // file may be.
    onLimit: () => showNotice(failure("media.voiceLimit", { mb: 100 })),
    transcribe: state.settings.voiceTranscripts ? SPEECH_LANG[state.settings.language] : null,
  });
  const recState = voice.state;
  const beginVoice = (mode: "hold" | "locked") => {
    setVoiceOnce(false);
    void voice.start(mode);
  };
  // Paused: where it is cut, and whether it opens only once.
  const [cut, setCut] = useState<[number, number]>([0, 1]);
  const [voiceOnce, setVoiceOnce] = useState(false);
  const pauseVoice = () => {
    setCut([0, 1]);
    voice.stop("review");
  };

  // A video message is a clip marked as one (meta.videoNote). It goes the way a video from the gallery goes (sendClip), so
  // it is sealed the same way. View once is chosen on the locked recorder; a view once note carries no still, as a view
  // once video doesn't.
  const [noteOnce, setNoteOnce] = useState(false);
  const sendVideoNote = async (take: VideoNoteTake) => {
    const once = noteOnce && !broadcast;
    if (once && take.blob.size > VIEW_ONCE_MAX_BYTES) return toast(t("errors.media.viewOnceTooBig", { mb: VIEW_ONCE_MAX_BYTES / 1024 / 1024 }));
    // Recorded small already (video-note-recorder.tsx), so it goes as it is.
    const thumb = !once && take.poster ? await tinyThumbOf(take.poster) : undefined;
    sendClip(take.blob, once ? null : take.poster, { w: take.side, h: take.side, duration: take.duration, videoNote: true, ...(once ? { viewOnce: true } : {}), ...(thumb ? { thumb } : {}) }, once);
  };
  const note = useVideoNoteRecorder({
    chatId: broadcast ? undefined : chat.id,
    onSend: (take) => void sendVideoNote(take),
    onProblem: showNotice,
    onLimit: () => toast(t("thread.videoNote.limitSent")),
  });
  const noteState = note.state;
  const beginNote = (mode: "hold" | "locked") => {
    setNoteOnce(false);
    void note.start(mode);
  };

  // Which message the button records. A tap on it switches between voice and video, as WhatsApp's does, and the choice
  // is kept for next time (video-note-recorder.tsx). A broadcast list takes voice messages only.
  const storedMode = useRecordMode();
  const recordMode = broadcast ? "voice" : storedMode;
  const switchMode = (withHint: boolean) => {
    const next = recordMode === "voice" ? "video" : "voice";
    setRecordMode(next);
    haptic("selection");
    if (withHint) showHint(next === "video" ? t("thread.videoNote.holdHint") : t("thread.voice.holdHint"));
  };

  // Opened from a call nobody answered ("Record voice message" or "Record video note"): the microphone or the camera starts
  // recording at once, locked, as WhatsApp does. The address loses its ?record= so a reload doesn't start another.
  const searchParams = useSearchParams();
  const pathname = useAreaPathname(/^\/(?:chats|channels|communities)(?:\/|$)/);
  const router = useAppRouter();
  const asked = broadcast ? null : searchParams.get("record");
  const autoRecord = asked === "voice" || asked === "video" ? asked : null;
  const autoRecorded = useRef(false);
  // Only on the visit that asked for it: the address loses its ?record and the recorder starts, as it is then.
  const startAsked = useEffectEvent((kind: "voice" | "video") => {
    router.replace(pathname);
    if (kind === "video") void note.start("locked");
    else beginVoice("locked");
  });
  useEffect(() => {
    if (!autoRecord || autoRecorded.current) return;
    autoRecorded.current = true;
    startAsked(autoRecord);
  }, [autoRecord]);
  const recording = recState.phase === "starting" || recState.phase === "recording";
  const noteReview = noteState.phase === "review" ? noteState : null;
  const noteOn = noteState.phase === "starting" || noteState.phase === "recording";
  // The paused one plays in the round over the chat, driven from its strip in the box.
  const noteVideo = useRef<HTMLVideoElement | null>(null);
  const noteMedia = useCallback(() => noteVideo.current, []);
  const setNoteVideo = useCallback((v: HTMLVideoElement | null) => void (noteVideo.current = v), []);
  const noteAt = useMotionValue(0);
  const noteToggle = useRef(() => {});
  const holding = (recording && recState.mode === "hold") || (noteOn && noteState.mode === "hold");
  const lockedRec = recording && recState.mode === "locked";
  const noteLocked = noteOn && noteState.mode === "locked";

  // The other people in the chat see "recording audio…" or "recording video…" for as long as the microphone or camera is on.
  const recordingKind: TypingKind | null = noteOn ? "recordingVideo" : recording ? "recording" : null;
  useEffect(() => {
    if (!recordingKind) return;
    typingNow(recordingKind);
    const id = window.setInterval(() => typingNow(recordingKind), 2600);
    return () => {
      window.clearInterval(id);
      typingNow(null, 900);
    };
  }, [recordingKind, typingNow]);

  // The held button follows the finger: towards the start of the line to cancel, up to lock.
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const sign = dir === "rtl" ? -1 : 1;
  const micX = useTransform(dragX, (v) => v * sign);
  // Going up it only leans after the finger: the lock over it comes down to meet it.
  const micY = useTransform(dragY, (v) => v * 0.22);
  // `started`: the recording was asked for, the microphone or the camera (it waits NOTE_HOLD_DELAY after the finger lands).
  const gesture = useRef<{ id: number; x0: number; y0: number; t0: number; done: boolean; mode: "voice" | "video"; timer: number; started: boolean } | null>(null);
  // When a finger last came off the button: the click the browser sends after it is the same tap.
  // (Never, to begin with: a click in the page's first moments is a real click, not a tap's echo.)
  const touchEnded = useRef(Number.NEGATIVE_INFINITY);
  const settleMic = () => {
    springTo(dragX, 0, spring);
    springTo(dragY, 0, spring);
  };
  const stopFor = (mode: "voice" | "video", then: "send" | "cancel") => (mode === "video" ? note.stop(then) : voice.stop(then));

  // Escape lets go of a recording in progress, whichever it is.
  const anyRecording = recording || noteOn;
  const stopVoice = voice.stop;
  const stopNote = note.stop;
  useEffect(() => {
    if (!anyRecording) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (gesture.current) window.clearTimeout(gesture.current.timer);
      gesture.current = null;
      stopVoice("cancel");
      stopNote("cancel");
      springTo(dragX, 0, spring);
      springTo(dragY, 0, spring);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [anyRecording, stopVoice, stopNote, dragX, dragY]);

  // A recording started with a click or a key hands the focus to its Send, so Enter or Space sends it. One started with a
  // finger doesn't (a focus ring there would only be in the way).
  const [focusSend, setFocusSend] = useState(false);

  const micDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === "mouse" || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const g = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: performance.now(), done: false, mode: recordMode, timer: 0, started: false };
    gesture.current = g;
    setHint(null);
    setFocusSend(false);
    // Nothing starts until the press has lasted a moment, the microphone no more than the camera: a tap only switches the
    // button between voice and video, at once, with nothing turned on, drawn or swollen in between (which made the
    // switch a flicker of a recording starting and stopping).
    g.timer = window.setTimeout(() => {
      if (gesture.current !== g || g.done) return;
      g.started = true;
      if (g.mode === "voice") beginVoice("hold");
      else beginNote("hold");
    }, NOTE_HOLD_DELAY);
  };
  const micMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId || g.done) return;
    const dx = (e.clientX - g.x0) * sign;
    const dy = e.clientY - g.y0;
    // Mostly one way or the other, as WhatsApp does: a slide sideways doesn't also lift the lock.
    if (Math.abs(dx) > Math.abs(dy)) {
      dragX.set(Math.min(0, dx));
      dragY.set(0);
    } else {
      dragY.set(Math.min(0, dy));
      dragX.set(0);
    }
    if (dx < -CANCEL_AT) {
      g.done = true;
      window.clearTimeout(g.timer);
      haptic("warning");
      stopFor(g.mode, "cancel");
      settleMic();
      showHint(t("thread.voice.cancelled"));
    } else if (dy < -LOCK_AT) {
      g.done = true;
      window.clearTimeout(g.timer);
      haptic("selection");
      // A slide up before anything started starts it locked.
      if (!g.started) {
        if (g.mode === "video") beginNote("locked");
        else beginVoice("locked");
      } else if (g.mode === "video") note.lock();
      else voice.lock();
      settleMic();
    }
  };
  const micUp = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    window.clearTimeout(g.timer);
    touchEnded.current = performance.now();
    settleMic();
    if (g.done) return;
    const held = performance.now() - g.t0;
    if (!g.started || held < 450) {
      // A tap: recording needs a hold. The tap switches the button between voice and video messages, as WhatsApp's
      // does, and says how to record with it. (A broadcast list, voice only, just says how.)
      if (g.started) stopFor(g.mode, "cancel");
      if (broadcast) showHint(t("thread.voice.holdHint"));
      else switchMode(true);
      return;
    }
    stopFor(g.mode, "send");
  };
  const micCancel = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    window.clearTimeout(g.timer);
    touchEnded.current = performance.now();
    settleMic();
    if (!g.done) stopFor(g.mode, "cancel");
  };
  // A mouse click, Enter or Space, or a screen reader's activation: one click starts a recording that stays on
  // until it's sent or deleted. The click a browser adds after a finger's hold or tap is ignored. (Chrome can send that
  // click with a detail of 0, like a key's, so only the time tells them apart.)
  const micClick = () => {
    if (performance.now() - touchEnded.current < 800) return;
    setFocusSend(true);
    if (recordMode === "video") beginNote("locked");
    else beginVoice("locked");
  };

  // ----- Words -----

  // Set once the Chinese-name tables have loaded, so the suggestion is ranked again with them (lib/name-match.ts).
  const [, setNamesReady] = useState(false);

  // An "@" at the start of a word, with the caret after it, opens the list of people in the group.
  const detectMention = (value: string, caret: number | null) => {
    if (!isGroup || caret === null) return setMention(null);
    const match = /(^|\s)@([^\s@]{0,32})$/.exec(value.slice(0, caret));
    if (!match) return setMention(null);
    // The pinyin tables (about a megabyte) load the first time "@" is typed in a group, not before.
    if (!namePinyinReady()) void loadNamePinyin().then(() => setNamesReady(true));
    const next = { start: caret - match[2].length - 1, query: match[2] };
    if (mention?.query === next.query && mention.start === next.start) return;
    setMentionIndex(0);
    setMention(next);
  };

  // The "@" list. Nothing typed after it lists the member tags, the people and, for admins, everyone. Once a name is typed
  // it suggests the one tag, person or "everyone" that fits best (lib/name-match.ts: the name, the handle, the Chinese
  // characters and their pinyin, and "all" for everyone). A tie or a weak fit suggests nothing rather than guess.
  const mentionOptions: { id: string; name: string; sub: string; user?: User }[] = (() => {
    if (!mention) return [];
    const people = [...members]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((u) => ({ id: u.id, name: u.name, sub: `@${u.handle}`, user: u }));
    // Member tags: one mention reaches everyone with the tag.
    const tagged = [...tagGroups.values()]
      .sort((a, b) => a.tag.localeCompare(b.tag))
      .map((g) => ({ id: `tag:${g.tag}`, name: g.tag, sub: t("thread.mention.tag", { count: g.ids.length }) }));
    const all = isAdmin ? [{ id: EVERYONE, name: EVERYONE, sub: t("thread.mention.everyone") }] : [];
    const options = [...tagged, ...people, ...all];
    if (!mention.query) return options.slice(0, 30);
    const names = [
      ...people.map((p) => ({ id: p.id, name: p.name })),
      ...people.map((p) => ({ id: p.id, name: p.user.handle })),
      ...tagged.map((g) => ({ id: g.id, name: g.name })),
      // Both words a mention of everyone can be written as (lib/message-meta.ts EVERYONE_WORDS).
      ...(isAdmin ? [{ id: EVERYONE, name: "everyone" }, { id: EVERYONE, name: "all" }] : []),
    ];
    const best = rankNames(mention.query, names)[0];
    return best ? options.filter((o) => o.id === best.id) : [];
  })();
  const mentionOpen = !!mention && mentionOptions.length > 0;
  const activeMention = mentionOpen ? mentionOptions[Math.min(mentionIndex, mentionOptions.length - 1)] : null;

  const chooseMention = (option: { id: string; name: string }) => {
    const ta = taRef.current;
    if (!mention || !ta) return;
    const caret = ta.selectionStart ?? text.length;
    const insert = `@${option.name} `;
    const next = text.slice(0, mention.start) + insert + text.slice(caret);
    setMention(null);
    onTextChange(next, false);
    // The caret goes after the name as soon as the new text is on screen, before the next key lands.
    caretAfter.current = mention.start + insert.length;
  };

  const caretAfter = useRef<number | null>(null);
  useLayoutEffect(() => {
    const at = caretAfter.current;
    const ta = taRef.current;
    if (at === null || !ta) return;
    caretAfter.current = null;
    // On a phone with the emoji panel up, the caret moves without bringing the keyboard back over it.
    if (keys || panel !== "emoji") ta.focus();
    ta.setSelectionRange(at, at);
  }, [text, keys, panel]);

  const onTextChange = (value: string, detect = true) => {
    typedHere.current = true;
    setText(value);
    if (detect) detectMention(value, taRef.current?.selectionStart ?? value.length);
    typingNow(value.trim().length > 0 ? "typing" : null);
    if (editing || broadcast) return;
    window.clearTimeout(draftTimer.current);
    const chatId = chat.id;
    pendingDraft.current = { chatId, value };
    // Saved after a second without typing: a message is usually sent sooner than that, and a draft still on its way
    // would hold the message up behind it (changes go to the server one at a time). Leaving the chat saves it at once.
    draftTimer.current = window.setTimeout(() => {
      pendingDraft.current = null;
      act({ type: "chat", chatId, patch: { draft: value } });
    }, DRAFT_SAVE_MS);
  };

  // The @ mentions in a group's words, as a message carries them (none outside a group).
  const mentionsFor = (body: string) => {
    const found = isGroup ? findMentions(body, members, isAdmin, tagGroups) : { mentions: [], mentionAll: false, mentionRole: false };
    if (!found.mentions.length && !found.mentionAll) return undefined;
    return {
      ...(found.mentions.length ? { mentions: found.mentions } : {}),
      ...(found.mentionAll ? { mentionAll: true } : {}),
      ...(found.mentionRole ? { mentionRole: true } : {}),
    };
  };

  // Slow mode (a group's, for everyone but its admins): the wait it sets, and when this person last sent here. Only the
  // newest 200 messages are looked at, which is enough to find their own last one.
  const slowSeconds = isGroup && !isAdmin ? slowStep(chat.slowSeconds) : 0;
  const lastSentAt = useMemo(() => {
    const list = state.messages[chat.id] ?? [];
    for (let i = list.length - 1; i >= 0 && i >= list.length - 200; i--) if (list[i].senderId === state.me.id) return list[i].createdAt;
    return 0;
  }, [state.messages, chat.id, state.me.id]);
  // Whether the countdown above the box is running: the send waits for it (SlowCountdown reports each change).
  const [slowWaiting, setSlowWaiting] = useState(false);

  // ----- Quick replies: a business's saved answers, listed by "/" at the start of the box -----

  const quickOptions: QuickReply[] = state.me.business && !editing ? quickMatches(state.settings.quickReplies ?? [], text) : [];
  // Not while the + menu is open: it opens in the same place, and the list lay over it, taking its taps (a kept draft that
  // starts with "/" brings the list back whenever the chat opens).
  const quickOpen = quickOptions.length > 0 && quickClosed !== text && !mentionOpen && panel !== "attach";
  const activeQuick = quickOpen ? quickOptions[Math.min(quickIndex, quickOptions.length - 1)] : null;
  // The reply's words take the place of the "/": they go when the person sends them, sealed like anything typed.
  const chooseQuick = (r: QuickReply) => {
    setQuickIndex(0);
    onTextChange(r.text, false);
    placeCaret(caretAfter, r.text.length);
  };

  // Asking about an item puts the person straight into the box, as Reply does.
  useEffect(() => {
    if (ask) requestAnimationFrame(() => taRef.current?.focus({ preventScroll: true }));
  }, [ask]);

  // `checked`: the person has seen the private-number check (send-guard.tsx) and chose Send anyway.
  // `typing`: the box had the keys when Send was pressed (pressing Send leaves them with the box: see the Send button).
  // Message effects: held Send opens them (message-effects.tsx); the one picked rides on the next submit.
  const [fx, setFx] = useState<DOMRect | null>(null);
  const fxTimer = useRef<number | undefined>(undefined);
  const fxHeld = useRef(false);
  const effectNext = useRef<EffectName | null>(null);
  // Held Send's "Send without sound": the next message alerts quietly.
  const silentNext = useRef(false);
  // And "Send as view once": the words open once for each person, then go.
  const onceNext = useRef(false);
  // Kept mounted once opened, so it closes with its own motion.
  const fxSeen = useLatch(!!fx);
  const openEffects = (el: HTMLElement) => {
    haptic("light");
    setFx(el.getBoundingClientRect());
  };
  const submit = (checked = false, typing = typeof document !== "undefined" && document.activeElement === taRef.current) => {
    const body = text.trim();
    if (!body && !tray) return;
    // Slow mode: the countdown above the box says how long to wait, and the words stay in the box until then.
    if (!editing && slowWaiting) return;
    // A card number, a one-time code, a password or an ID number asks first, and stays in the box until then.
    // The effect picked from held Send, if any, goes with this message only.
    const effect = effectNext.current;
    effectNext.current = null;
    const hush = silentNext.current;
    silentNext.current = false;
    const once = onceNext.current;
    onceNext.current = false;
    if (
      !editing &&
      !checked &&
      guard.check(body, () => {
        effectNext.current = effect;
        silentNext.current = hush;
        onceNext.current = once;
        submit(true, typing);
      })
    )
      return;
    typingNow(null);
    if (tray && !editing) {
      // The photos go with the words under them as their caption. One to be seen once goes by the editor, which seals it so.
      if (once && tray.length === 1 && tray[0].clip) return openClip(tray[0]);
      if (once && tray.length === 1) return setEditor({ file: tray[0].file, viewOnce: true, seed: text });
      sendPhotos(tray, body, hd ? "hd" : "standard");
      setTray(null);
      setTrayHd(null);
      onCancelReply();
      window.clearTimeout(draftTimer.current);
      pendingDraft.current = null;
      if (chat.draft) act({ type: "chat", chatId: chat.id, patch: { draft: "" } });
      setText("");
    } else if (editing) {
      // The box goes back to the unsent words it held before the edit (see above).
      // A poll's question is one line, no longer than one written new.
      act({ type: "edit", messageId: editing.id, body: editing.kind === "poll" ? body.replace(/\s+/g, " ").slice(0, 120) : body });
      onCancelEdit();
    } else {
      const from = taRef.current ? textOrigin(taRef.current) : null;
      const sent = sendTo({ kind: "text", body, meta: { ...withAsk(mentionsFor(body)), ...(effect ? { effect } : {}), ...(hush ? { silent: true } : {}), ...(once ? { viewOnce: true } : {}) }, replyToId: reply });
      if (sent) armText(sent, from);
      if (sent && ask) setAsk(chat.id, null);
      // The box's placeholder waits until the words have lifted out of it, then fades back in (lib/send-flight.ts lets it
      // back; the timer is a fallback).
      const ta = taRef.current;
      if (sent && from && ta) {
        ta.dataset.sent = "";
        window.setTimeout(() => delete ta.dataset.sent, 1200);
      }
      onCancelReply();
      window.clearTimeout(draftTimer.current);
      pendingDraft.current = null;
      // A message sent takes its chat's draft with it (lib/ops.ts). Only one that couldn't go clears the draft here.
      if (chat.draft && !sent) act({ type: "chat", chatId: chat.id, patch: { draft: "" } });
      setText("");
    }
    setMention(null);
    // On a phone or a tablet the keys go down once the message has gone (and the emoji panel with them, the keyboard it
    // stands in for), so the chat is seen whole with the new message in it. The message flies from the box to its place
    // following its bubble frame by frame (lib/send-flight.ts), so the chat growing under it as the keys go doesn't throw
    // it off. With keys and a mouse the box keeps them, ready for the next message.
    const box = taRef.current;
    if (!keys) {
      if (box && document.activeElement === box) box.blur();
      if (panel === "emoji") setPanel(null);
    } else if (box && document.activeElement !== box) box.focus({ preventScroll: true });
  };

  // Books the box's words to go at sendAt, then clears the box. Resolves to whether the server took the message.
  const scheduleLater = async (sendAt: number, repeat?: Repeat): Promise<boolean> => {
    const body = text.trim();
    if (!body) return false;
    let res: Awaited<ReturnType<typeof scheduleSend>>;
    try {
      res = await scheduleSend(chat.id, withQuote({ kind: "text", body, meta: withAsk(mentionsFor(body)), replyToId: reply }), sendAt, repeat);
    } catch {
      toast(t("errors.sync.offline"));
      return false;
    }
    if (!res.ok) {
      toast(errorText(res));
      return false;
    }
    setText("");
    setMention(null);
    onCancelReply();
    if (ask) setAsk(chat.id, null);
    window.clearTimeout(draftTimer.current);
    if (chat.draft) act({ type: "chat", chatId: chat.id, patch: { draft: "" } });
    setBookings((n) => n + 1);
    const when = `${format.date(sendAt)}, ${format.clock(sendAt)}`;
    toast(repeat ? t("thread.schedule.bookedRepeat", { rule: t(REPEAT_KEY[repeat]), when }) : t("thread.schedule.booked", { when }));
    return true;
  };

  // Wraps the selected words in a text mark (Ctrl+B and the rest). With nothing selected, the caret sits between the marks.
  const wrapWith = (mark: string) => {
    const ta = taRef.current;
    if (!ta) return;
    const start = ta.selectionStart ?? text.length;
    const end = ta.selectionEnd ?? text.length;
    const next = `${text.slice(0, start)}${mark}${text.slice(start, end)}${mark}${text.slice(end)}`;
    onTextChange(next);
    placeCaret(caretAfter, start === end ? start + mark.length : end + 2 * mark.length);
  };

  // Inserts a code block: a line of ``` above and below the code, each on a line of its own. The selected words become the
  // code; with nothing selected the caret sits inside an empty block. Afterwards the caret is on the line below the block.
  const insertCodeBlock = () => {
    const ta = taRef.current;
    const start = ta?.selectionStart ?? text.length;
    const end = ta?.selectionEnd ?? text.length;
    const code = text.slice(start, end);
    const after = text.slice(end);
    const lead = start > 0 && text[start - 1] !== "\n" ? "\n" : "";
    const trail = after !== "" && after[0] !== "\n" ? "\n" : "";
    const block = `${lead}\`\`\`\n${code}\n\`\`\`${trail}`;
    onTextChange(text.slice(0, start) + block + after);
    placeCaret(caretAfter, code ? start + block.length : start + lead.length + 4);
  };

  const insertEmoji = (emoji: string) => {
    const ta = taRef.current;
    if (!ta) return setText((x) => x + emoji);
    const start = ta.selectionStart ?? text.length;
    const end = ta.selectionEnd ?? text.length;
    const next = text.slice(0, start) + emoji + text.slice(end);
    onTextChange(next);
    placeCaret(caretAfter, start + emoji.length);
  };

  // The panel's delete key: what is selected, or the one character (a whole emoji, however it is made up) before the caret.
  const deleteBack = () => {
    const ta = taRef.current;
    const end = ta?.selectionEnd ?? text.length;
    let start = ta?.selectionStart ?? text.length;
    if (start === end) {
      if (!start) return;
      const before = text.slice(0, start);
      const last = typeof Intl.Segmenter === "function" ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(before.slice(-40))].at(-1)?.segment : [...before].at(-1);
      start -= last?.length ?? 1;
    }
    onTextChange(text.slice(0, start) + text.slice(end));
    placeCaret(caretAfter, start);
  };

  // On a phone or a tablet a panel takes the keyboard's place: with the keys up, straight into it, as they go. From the
  // other panel, only what the dock shows changes.
  const intoDock = () => {
    if (!docked || dockOpen) return;
    const ta = taRef.current;
    swapNext.current = !!ta && document.activeElement === ta && document.documentElement.hasAttribute("data-keyboard");
    ta?.blur();
  };
  const toggleEmoji = () => {
    if (panel === "emoji") {
      // Back to the keys: they come up over the panel, which holds its place under them until they are up.
      if (docked) swapNext.current = true;
      setPanel(null);
      taRef.current?.focus();
      return;
    }
    intoDock();
    setPanel("emoji");
  };
  // The + with its menu up closes it (the × it has turned into); with the keys up, the menu takes their place.
  const toggleAttach = () => {
    if (panel === "attach") return setPanel(null);
    intoDock();
    setPanel("attach");
  };

  // The gallery, as in WhatsApp: photos and videos together, as one album; a video on its own opens VideoSend (a caption, view
  // once). A video over the size limit is refused at once, before anything is read.
  const onGallery = (files: FileList) => {
    const all = Array.from(files);
    const images = all.filter((f) => f.type.startsWith("image/"));
    const videos = all.filter((f) => f.type.startsWith("video/"));
    // Several together, or more for the ones already waiting, go in the message box as one album, in the order they were picked.
    if (videos.length && !broadcast && (images.length + videos.length > 1 || tray)) return void onMixed(all.filter((f) => /^(image|video)\//.test(f.type)));
    if (images.length) onImages(images);
    const fit = videos.filter((f) => f.size <= MAX_UPLOAD_BYTES);
    if (fit.length < videos.length) toast(t("errors.media.videoTooBig", { size: sizeLimit }));
    if (!fit.length) return;
    setPanel(null);
    setClips((list) => [...list, ...fit.map((file, i) => ({ id: `${file.name}-${file.size}-${file.lastModified}-${list.length + i}`, file, src: URL.createObjectURL(file) }))]);
  };
  // The video on show goes (or is let go), and the next one, if any, comes up. Its preview is let go once it has faded.
  const nextClip = () => {
    const gone = clips[0];
    if (gone) window.setTimeout(() => URL.revokeObjectURL(gone.src), 600);
    setClips((list) => list.slice(1));
    if (clips.length <= 1) requestAnimationFrame(() => taRef.current?.focus({ preventScroll: true }));
  };

  // Photos chosen in the gallery, taken with the camera or pasted go into the message box, over the words, which become their
  // caption. More can be added and any taken out; one on its own opens the editor at a tap (crop, draw, view once). Several go
  // together as one album.
  const onImages = (files: FileList | File[]) => {
    const all = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!all.length) return;
    setPanel(null);
    const have = tray?.length ?? 0;
    const room = Math.max(0, MAX_PHOTOS - have);
    if (all.length > room) toast(t("errors.media.tooManyPhotos", { max: MAX_PHOTOS }));
    const added = all.slice(0, room).map((file) => ({ id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`, file, url: URL.createObjectURL(file), w: 4, h: 3 }));
    if (!added.length) return;
    setTray((items) => [...(items ?? []), ...added]);
  };

  // Photos and videos picked together: each video waits as its still frame. One whose still can't be made here is shown on its own.
  const onMixed = async (files: File[]) => {
    setPanel(null);
    const room = Math.max(0, MAX_PHOTOS - (tray?.length ?? 0));
    if (files.length > room) toast(t("errors.media.tooManyPhotos", { max: MAX_PHOTOS }));
    if (files.some((f) => f.type.startsWith("video/") && f.size > MAX_UPLOAD_BYTES)) toast(t("errors.media.videoTooBig", { size: sizeLimit }));
    const fit = files.filter((f) => !f.type.startsWith("video/") || f.size <= MAX_UPLOAD_BYTES).slice(0, room);
    await primeImageFormats();
    const added = await mapLimit(fit, 2, async (file): Promise<TrayPhoto | null> => {
      const id = `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`;
      if (!file.type.startsWith("video/")) return { id, file, url: URL.createObjectURL(file), w: 4, h: 3 };
      try {
        const g = await grabFrame(file);
        const still = await canvasToJpeg(g.canvas, 0.82);
        return { id, file, url: URL.createObjectURL(still), w: g.w, h: g.h, clip: { still, seconds: g.duration, thumb: tinyThumb(g.canvas, g.canvas.width, g.canvas.height) } };
      } catch {
        return null;
      }
    });
    const good = added.filter((p): p is TrayPhoto => p !== null);
    if (good.length) setTray((items) => [...(items ?? []), ...good]);
    const alone = fit.filter((_, i) => added[i] === null);
    if (alone.length) setClips((list) => [...list, ...alone.map((file, i) => ({ id: `${file.name}-${file.size}-${file.lastModified}-${list.length + i}`, file, src: URL.createObjectURL(file) }))]);
  };

  // The tray's photos as one message: an album, or a photo when one is left. It shows at once from this device while
  // the photos upload, at their real shapes.
  const sendPhotos = (picked: TrayPhoto[], caption: string, quality: MediaQuality) => {
    if (!picked.length) return;
    if (picked.length === 1 && picked[0].clip) return void sendVideo(picked[0].file, false, caption, quality);
    if (state.settings.fullQualityPhotos && picked.some((p) => p.file.size > MAX_UPLOAD_BYTES)) return toast(t("errors.media.fileTooBig", { size: sizeLimit }));
    const cap = caption.trim() || undefined;
    const previews = picked.map((p) => p.url);
    const shown = picked.map((p) => ({ src: p.url, w: p.w, h: p.h }));
    // Its videos play from this device while they go up.
    const playing = picked.flatMap((p, i) => (p.clip ? [{ i, src: URL.createObjectURL(p.file), duration: p.clip.seconds, size: p.file.size }] : []));
    // Videos are made smaller one at a time, whatever goes up beside them.
    let turn: Promise<unknown> = Promise.resolve();
    const inTurn = <T,>(work: () => Promise<T>): Promise<T> => {
      const next = turn.then(work, work);
      turn = next.catch(() => null);
      return next;
    };
    sendFiles(
      picked.length === 1
        ? { kind: "image", body: "", meta: { ...shown[0], ...(cap ? { caption: cap } : {}) }, replyToId: reply }
        : { kind: "album", body: "", meta: { items: shown, ...(playing.length ? { clips: playing } : {}), ...(cap ? { caption: cap } : {}) }, replyToId: reply },
      async (report, signal) => {
        const videos = new Array<AlbumClip | undefined>(picked.length).fill(undefined);
        const done = new Array<number>(picked.length).fill(0);
        const tick = () => report(done.reduce((a, b) => a + b, 0) / picked.length);
        let problem: Failure | null = null;
        // The first four photos are the ones an album shows, so they each get a tiny picture for the message.
        const thumbs = new Array<string | undefined>(picked.length).fill(undefined);
        await primeImageFormats();
        const results = await mapLimit(picked, 3, async ({ file: f, clip, w: cw, h: ch }, i): Promise<AlbumItem | null> => {
          if (signal.aborted) return null;
          try {
            if (clip) {
              thumbs[i] = clip.thumb;
              const plan = planVideo({ bytes: f.size, seconds: clip.seconds, width: cw, height: ch }, quality);
              const made = plan.compress
                ? await inTurn(async () => (signal.aborted ? null : await compressVideo(f, quality, { signal, onProgress: (p) => { done[i] = 0.45 * p; tick(); } })))
                : null;
              if (signal.aborted) return null;
              const file = made?.blob ?? f;
              const sid = mediaIdFor(clip.still);
              const vid = mediaIdFor(file);
              const still = await uploadMessageBlob(sid, clip.still, { signal });
              const res = still.ok ? await uploadMessageBlob(vid, file, { signal, onProgress: (p) => { done[i] = 0.45 + 0.55 * p; tick(); } }) : still;
              if (!res.ok) {
                if (problem === null) problem = res;
                return null;
              }
              done[i] = 1;
              tick();
              videos[i] = { i, src: `/media/${vid}`, duration: clip.seconds, size: file.size };
              return { src: `/media/${sid}`, w: cw, h: ch };
            }
            const { blob, w, h, thumb } = await imageToBlob(f, state.settings.fullQualityPhotos, quality, i < 4);
            thumbs[i] = thumb;
            done[i] = 0.15;
            tick();
            const id = mediaIdFor(blob);
            const res = await uploadMessageBlob(id, blob, {
              signal,
              onProgress: (p) => {
                done[i] = 0.15 + 0.85 * p;
                tick();
              },
            });
            if (!res.ok) {
              if (problem === null) problem = res;
              return null;
            }
            done[i] = 1;
            tick();
            return { src: `/media/${id}`, w, h };
          } catch {
            if (problem === null) problem = failure("media.someSkipped");
            return null;
          }
        });
        const items = results.filter((r): r is AlbumItem => r !== null);
        if (signal.aborted || items.length === 0) return problem ?? failure("media.uploadFailed");
        if (items.length < picked.length) toast(t("errors.media.someSkipped"));
        const withCaption = cap ? { caption: cap } : {};
        const kept = thumbs.filter((_, i) => results[i] !== null);
        const clips = videos.filter((_, i) => results[i] !== null).flatMap((c, at) => (c ? [{ ...c, i: at }] : []));
        if (items.length === 1 && clips[0]) return { ok: true, kind: "video", meta: { ...items[0], src: clips[0].src, poster: items[0].src, duration: clips[0].duration, size: clips[0].size, ...withCaption, ...(kept[0] ? { thumb: kept[0] } : {}) } };
        if (items.length === 1) {
          // A motion photo sent straight from the box takes its clip along, as it does from the editor with Motion on. A clip
          // that can't go leaves a plain photo.
          let clip: { motionClip?: string; motionCover?: number } = {};
          const found = picked.length === 1 ? await import("@/lib/media/motion-photo").then((m) => m.motionPhotoOf(picked[0].file)).catch(() => null) : null;
          if (found && !signal.aborted) {
            const cid = mediaIdFor(found.clip);
            const cr = await uploadMessageBlob(cid, found.clip, { signal });
            if (cr.ok) clip = { motionClip: `/media/${cid}`, ...(found.stillAt !== null ? { motionCover: Math.round(found.stillAt * 1000) / 1000 } : {}) };
          }
          return { ok: true, kind: "image", meta: { ...items[0], ...withCaption, ...(kept[0] ? { thumb: kept[0] } : {}), ...clip } };
        }
        const first = kept.slice(0, 4);
        return { ok: true, kind: "album", meta: { items, ...(clips.length ? { clips } : {}), ...withCaption, ...(first.every(Boolean) ? { thumbs: first as string[] } : {}) } };
      },
      () => [...previews, ...playing.map((c) => c.src)].forEach((u) => URL.revokeObjectURL(u)),
    );
  };

  // A video left on its own in the box opens as one picked alone does.
  const openClip = (p: TrayPhoto) => {
    letGo([p.url]);
    setTray(null);
    setClips([{ id: p.id, file: p.file, src: URL.createObjectURL(p.file) }]);
  };

  // Previews are let go once the tray has faded away, so nothing on it blanks while it goes.
  const letGo = (urls: string[]) => window.setTimeout(() => urls.forEach((u) => URL.revokeObjectURL(u)), 600);

  // A clip up to 4 GB with its caption, from VideoSend, with its still frame (and a tiny picture of it) made here. In
  // standard quality it is made smaller before it goes, and in HD too when it's larger than HD (lib/media/video-plan.ts); a
  // clip this browser can't make smaller, or one that would still be over 256 MB made smaller, goes as it is. A view once
  // clip: 12 MB once made, and no still frame or caption.
  // A clip this browser can't read still goes, without a still.
  const sendVideo = async (f: File, viewOnce: boolean, caption: string, quality: MediaQuality, gif = false) => {
    if (f.size > MAX_UPLOAD_BYTES) return toast(t("errors.media.videoTooBig", { size: sizeLimit }));
    const cap = viewOnce ? undefined : caption.trim() || undefined;
    if (gif) {
      // The GIF switch (six seconds or less): the clip goes as a GIF, made silent and small first (lib/media/gif-clip.ts).
      let shape: { w: number; h: number; duration: number; thumb?: string } | null = null;
      try {
        const g = await grabFrame(f);
        shape = { w: g.w, h: g.h, duration: g.duration, thumb: tinyThumb(g.canvas, g.canvas.width, g.canvas.height) };
      } catch {
        shape = null;
      }
      const end = Math.min(shape?.duration ?? GIF_MAX_SECONDS, GIF_MAX_SECONDS);
      sendGifClip({ blob: f, w: shape?.w ?? 16, h: shape?.h ?? 9, thumb: shape?.thumb }, cap, async (signal, report) => {
        const { makeGifClip } = await import("@/lib/media/gif-clip");
        const made = await makeGifClip(f, { start: 0, end }, { signal, onProgress: report });
        return made ? { blob: made.blob, w: made.width, h: made.height } : null;
      });
      return;
    }
    let frame: { blob: Blob; w: number; h: number; duration: number; thumb?: string } | null = null;
    try {
      await primeImageFormats();
      const g = await grabFrame(f);
      frame = { blob: await canvasToJpeg(g.canvas, 0.82), w: g.w, h: g.h, duration: g.duration, thumb: tinyThumb(g.canvas, g.canvas.width, g.canvas.height) };
    } catch {
      frame = null;
    }
    const plan = frame ? planVideo({ bytes: f.size, seconds: frame.duration, width: frame.w, height: frame.h }, quality) : { compress: true, bytes: f.size };
    if (viewOnce && plan.bytes > VIEW_ONCE_MAX_BYTES) return toast(t("errors.media.viewOnceTooBig", { mb: VIEW_ONCE_MAX_BYTES / 1024 / 1024 }));
    // A view once clip carries no still frame, no tiny picture and no caption, so nothing of it shows before it's opened.
    const still = frame && !viewOnce ? frame.blob : null;
    const base = {
      w: frame?.w ?? 16,
      h: frame?.h ?? 9,
      ...(frame?.duration ? { duration: Math.round(frame.duration) } : {}),
      ...(cap ? { caption: cap } : {}),
      ...(viewOnce ? { viewOnce: true } : {}),
      ...(frame?.thumb && !viewOnce ? { thumb: frame.thumb } : {}),
    };
    sendClip(f, still, base, viewOnce, plan.compress ? quality : null);
  };

  // A clip with its still frame (if any). It shows at once from this device and goes through the sealed upload
  // (lib/e2e/media.ts): first made smaller when `compress` says so (the ring fills its first half while that runs, and a tap
  // on it pauses it), then the still, then the clip. A Resume or Retry doesn't make it again, and a large clip carries on
  // after a reload (the provider keeps its files once they are known: SendSpec). A video from the gallery and a recorded
  // video message both go this way.
  const sendClip = (clip: Blob, still: Blob | null, base: Meta, viewOnce: boolean, compress: MediaQuality | null = null) => {
    const src = URL.createObjectURL(clip);
    const poster = still ? URL.createObjectURL(still) : undefined;
    // What goes up once it's been made smaller: undefined until tried, null to send the clip as it is.
    let made: Blob | null | undefined = compress ? undefined : null;
    sendFiles(
      { kind: "video", body: "", meta: { src, ...(poster ? { poster } : {}), ...base }, replyToId: reply },
      async (report, signal, resumable) => {
        const prep = compress ? PREPARE_SHARE : 0;
        if (made === undefined) {
          const out = await compressVideo(clip, compress ?? "standard", { signal, onProgress: (p) => report(p * prep, "preparing") });
          if (signal.aborted) return failure("media.uploadCancelled");
          made = out?.blob ?? null;
        }
        const file = made ?? clip;
        if (viewOnce && file.size > VIEW_ONCE_MAX_BYTES) return failure("media.viewOnceTooBig", { mb: VIEW_ONCE_MAX_BYTES / 1024 / 1024 });
        if (!viewOnce) {
          const parts = [...(still ? [sendFile(mediaIdFor(still), still, { role: "poster" })] : []), sendFile(mediaIdFor(file), file, { role: "src" })];
          const spec: SendSpec = { files: parts, meta: { src: `/media/${parts[parts.length - 1].media}`, ...(still ? { poster: `/media/${parts[0].media}` } : {}), ...base } };
          return resumable ? resumable(spec, prep) : uploadSpec(spec, (f, phase, bytes) => report(prep + (1 - prep) * f, phase, bytes), signal);
        }
        const total = file.size + (still?.size ?? 0);
        const up = (done: number) => report(prep + (1 - prep) * (done / total));
        let posterSrc: string | undefined;
        if (still) {
          const pid = mediaIdFor(still);
          const pr = await uploadMessageBlob(pid, still, { signal, onProgress: (p) => up(p * still.size) });
          if (!pr.ok) return pr;
          posterSrc = `/media/${pid}`;
        }
        const id = mediaIdFor(file);
        const res = await uploadMessageBlob(id, file, { signal, once: viewOnce, onProgress: (p) => up((still?.size ?? 0) + p * file.size) });
        if (!res.ok) return res;
        return { ok: true, meta: { src: `/media/${id}`, ...(posterSrc ? { poster: posterSrc } : {}), ...base } };
      },
      () => {
        URL.revokeObjectURL(src);
        if (poster) URL.revokeObjectURL(poster);
      },
    );
  };

  const closeEditor = useCallback(() => {
    setEditor(null);
    requestAnimationFrame(() => taRef.current?.focus());
  }, [setEditor]);
  // The editor reports its problems as codes. A photo that can't be read can't be edited, so the editor closes.
  const editorError = useCallback(
    (problem: PhotoEditorError) => {
      toast(errorText(problem));
      if (problem.code === "media.photoUnreadable") setEditor(null);
    },
    [toast, errorText, setEditor],
  );

  // A photo in the editor goes up ahead of Send (upload.ts uploadAhead): Send then finds it there.
  const sendAhead = useCallback((blob: Blob) => uploadAhead(mediaIdFor(blob), blob), []);

  // The photo from the editor: the edited picture (cropped, zoomed and turned in the browser) is what's uploaded. A motion
  // photo's clip comes with it from the editor when it goes (Motion on, the photo as the camera made it, not view once),
  // with the moment of the clip the photo is, which the message carries sealed (meta.motionCover).
  const onEdited = (photo: EditedPhoto, seed: string) => {
    const clip = photo.motion?.clip ?? null;
    const cover = photo.motion?.cover;
    setEditor(null);
    if (tray) letGo(tray.map((p) => p.url));
    setTray(null);
    if (seed) {
      setText("");
      if (chat.draft) act({ type: "chat", chatId: chat.id, patch: { draft: "" } });
    }
    const preview = URL.createObjectURL(photo.blob);
    const meta = { w: photo.w, h: photo.h, ...(photo.caption ? { caption: photo.caption } : {}), ...(photo.viewOnce ? { viewOnce: true } : photo.home ? { home: true } : {}), ...(photo.thumb ? { thumb: photo.thumb } : {}) };
    sendFiles(
      { kind: "image", body: "", meta: { src: preview, ...meta }, replyToId: reply },
      async (report, signal) => {
        const total = photo.blob.size + (clip?.size ?? 0);
        const id = mediaIdFor(photo.blob);
        const res = await uploadMessageBlob(id, photo.blob, { signal, once: photo.viewOnce, onProgress: (p) => report((p * photo.blob.size) / total) });
        if (!res.ok) return res;
        let motion: string | undefined;
        if (clip) {
          const cid = mediaIdFor(clip);
          const cr = await uploadMessageBlob(cid, clip, { signal, onProgress: (p) => report((photo.blob.size + p * clip.size) / total) });
          // A clip that doesn't go up leaves the photo as a plain photo.
          if (cr.ok) motion = `/media/${cid}`;
        }
        return { ok: true, meta: { src: `/media/${id}`, ...meta, ...(motion ? { motionClip: motion, ...(typeof cover === "number" ? { motionCover: Math.round(cover * 1000) / 1000 } : {}) } : {}) } };
      },
      () => URL.revokeObjectURL(preview),
    );
  };

  // A document, up to 4 GB. It goes as plain data (SendSpec), so a large one carries on after a lost network, a pause or a
  // reload from the next part the server doesn't have. `handle` is the file on the disk, when the system picker gave one.
  const onDocs = (files: ArrayLike<File>, handle?: FileSystemFileHandle) => {
    const f = files[0];
    if (!f) return;
    if (f.size > MAX_UPLOAD_BYTES) return toast(t("errors.media.fileTooBig", { size: sizeLimit }));
    const meta = { name: f.name, size: f.size };
    sendFiles({ kind: "document", meta, replyToId: reply }, (report, signal, resumable) => {
      const id = mediaIdFor(f);
      const spec: SendSpec = { files: [sendFile(id, f, handle ? { handle } : {})], meta: { src: `/media/${id}`, ...meta } };
      return resumable ? resumable(spec) : uploadSpec(spec, report, signal);
    });
  };

  // Document in the attach menu. On a computer with Chrome or Edge the system picker hands over the file's handle on the
  // disk with it, so a send cut off by a reload or a closed browser reads it again from there rather than this browser
  // keeping a copy of it (lib/outgoing-files.ts). Elsewhere, and if the picker can't be used, the file input as before.
  const pickDocument = async () => {
    const pick = (window as Window & { showOpenFilePicker?: (o: { multiple: boolean }) => Promise<FileSystemFileHandle[]> }).showOpenFilePicker;
    if (!pick) return docs.open();
    let handle: FileSystemFileHandle | undefined;
    try {
      [handle] = await pick.call(window, { multiple: false });
    } catch (err) {
      // Closed without choosing: nothing to do. Refused for any other reason: the file input instead.
      if (err instanceof DOMException && err.name === "AbortError") return;
      return docs.open();
    }
    const file = handle ? await handle.getFile().catch(() => null) : null;
    if (file && handle) onDocs([file], handle);
  };

  const onAudioFile = (files: FileList) => {
    const f = files[0];
    if (!f) return;
    if (f.size > MAX_UPLOAD_BYTES) return toast(t("errors.media.fileTooBig", { size: sizeLimit }));
    const preview = URL.createObjectURL(f);
    const meta = { duration: 0, wave: wave(28, f.size % 97) };
    sendFiles(
      { kind: "voice", meta: { src: preview, ...meta }, replyToId: reply },
      async (report, signal, resumable) => {
        const id = mediaIdFor(f);
        // A song keeps its name, whose it is and its small cover (message-cards.tsx, SongFile).
        const tags = await import("@/lib/media/music").then((x) => x.songTags(f, 480)).catch(() => null);
        const title = tags?.title || f.name.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/_+/g, " ").trim();
        const song = title ? { title: title.slice(0, 120), ...(tags?.artist ? { artist: tags.artist.slice(0, 120) } : {}), ...(tags?.art ? { art: tags.art } : {}) } : undefined;
        const spec: SendSpec = { files: [sendFile(id, f, { role: "src" })], meta: { src: `/media/${id}`, ...meta, ...(song ? { song } : {}) } };
        return resumable ? resumable(spec) : uploadSpec(spec, report, signal);
      },
      () => URL.revokeObjectURL(preview),
    );
  };

  // ----- GIFs -----

  // A GIF goes as sealed media, the way a video does (lib/e2e/media.ts): its file is read here (through Parley's GIF proxy,
  // or from Your GIFs), sealed and uploaded, and the message carries its key. So the people it goes to fetch it from
  // Parley, sealed, and never from GIPHY, and the server sees a video or a photo. A clip goes as kind video and a WebP or
  // GIF picture as kind image; both are marked gif inside the sealed payload, so they loop silently in the chat.
  const sendGif = (gif: GifSend) => {
    setPanel(null);
    const kind = gif.type.startsWith("video/") ? "video" : "image";
    const meta = { w: gif.w, h: gif.h, gif: true, ...(gif.thumb ? { thumb: gif.thumb } : {}) };
    sendFiles({ kind, body: "", meta: { src: gif.src, ...meta }, replyToId: reply }, async (report, signal) => {
      let file: Blob;
      try {
        file = await gif.load(signal);
      } catch {
        return signal.aborted ? failure("media.uploadCancelled") : failure("media.gifNotLoaded");
      }
      // A new copy of the bytes each time, so each send is its own upload.
      const blob = new Blob([file], { type: file.type || gif.type });
      const id = mediaIdFor(blob);
      const res = await uploadMessageBlob(id, blob, { signal, onProgress: report });
      if (!res.ok) return res;
      void noteGifSent({ id: gif.keepAs, blob: file, w: gif.w, h: gif.h, thumb: gif.thumb });
      return { ok: true, meta: { src: `/media/${id}`, ...meta } };
    });
  };

  // A clip that goes as a GIF: from Make a GIF (already made) or from the video send screen's GIF switch (made silent and
  // small here first, `prepare`, while the ring fills its first half). A browser that can't make it sends the clip as the
  // ordinary video it is, sound and all, rather than a "GIF" that still carries its sound. It shows at once from this device.
  const sendGifClip = (
    base: { blob: Blob; w: number; h: number; thumb?: string },
    caption?: string,
    prepare?: (signal: AbortSignal, report: (fraction: number) => void) => Promise<{ blob: Blob; w: number; h: number } | null>,
    keep?: (made: { blob: Blob; w: number; h: number }) => void,
  ) => {
    const src = URL.createObjectURL(base.blob);
    const meta = (w: number, h: number, gif: boolean) => ({ w, h, ...(gif ? { gif: true } : {}), ...(base.thumb ? { thumb: base.thumb } : {}), ...(caption ? { caption } : {}) });
    let made: { blob: Blob; w: number; h: number; gif: boolean } | undefined = prepare ? undefined : { ...base, gif: true };
    sendFiles(
      { kind: "video", body: "", meta: { src, ...meta(base.w, base.h, true) }, replyToId: reply },
      async (report, signal) => {
        const prep = prepare ? PREPARE_SHARE : 0;
        if (!made) {
          const out = await prepare!(signal, (p) => report(p * prep, "preparing"));
          if (signal.aborted) return failure("media.uploadCancelled");
          made = out ? { ...out, gif: true } : { ...base, gif: false };
        }
        const file = made.blob;
        const id = mediaIdFor(file);
        const res = await uploadMessageBlob(id, file, { signal, onProgress: (p) => report(prep + (1 - prep) * p) });
        if (!res.ok) return res;
        if (made.gif) keep?.(made);
        return { ok: true, meta: { src: `/media/${id}`, ...meta(made.w, made.h, made.gif) } };
      },
      () => URL.revokeObjectURL(src),
    );
  };

  // Make a GIF: the clip it made goes, and is kept under Made by you.
  const sendMadeGif = (gif: MadeGifClip) => {
    setGifVideo(null);
    sendGifClip({ blob: gif.blob, w: gif.w, h: gif.h, thumb: gif.thumb }, undefined, undefined, (made) => {
      void addOwnGif({ blob: made.blob, w: made.w, h: made.h, thumb: gif.thumb }).then((id) => noteGifSent({ id, blob: made.blob, w: made.w, h: made.h, thumb: gif.thumb }));
    });
  };
  const gifInput = useRef<HTMLInputElement>(null);

  // ----- Stickers -----

  // A built-in sticker goes as its id alone (lib/stickers.ts), sealed like any message. A picture sticker (one made here,
  // or someone's kept as a favourite) goes the way a photo does: sealed and uploaded, then the message points at it. One
  // that moves says so in its sealed payload: `anim` for an animated WebP, `clip` for a looping clip. A new copy of the
  // bytes each time, so each send is its own upload.
  const sendPictureSticker = (picture: Blob, flags: { anim?: boolean; clip?: boolean }) => {
    const blob = new Blob([picture], { type: picture.type || "image/webp" });
    const preview = URL.createObjectURL(blob);
    const size = { w: STICKER_SIDE, h: STICKER_SIDE, ...(flags.anim ? { anim: true } : {}), ...(flags.clip ? { clip: true } : {}) };
    sendFiles(
      { kind: "sticker", meta: { src: preview, ...size }, replyToId: reply },
      async (report, signal) => {
        const id = mediaIdFor(blob);
        const res = await uploadMessageBlob(id, blob, { signal, onProgress: report });
        return res.ok ? { ok: true, meta: { src: `/media/${id}`, ...size } } : res;
      },
      () => URL.revokeObjectURL(preview),
    );
  };
  const sendSticker = (pick: StickerPick) => {
    setPanel(null);
    // One of Parley Plus's (lib/stickers.ts, PLUS_STICKERS): only its id goes, like a built-in one.
    if (pick.kind === "plus") {
      sendTo({ kind: "sticker", meta: { sticker: pick.id }, replyToId: reply });
      onCancelReply();
      return;
    }
    if (pick.kind === "pack") {
      sendTo({ kind: "sticker", meta: { sticker: pick.id }, replyToId: reply });
      onCancelReply();
      noteStickerSent(pick.id);
      return;
    }
    const picture = pictureBlob(pick.id);
    if (!picture) return;
    void stickerFlags(picture).then((flags) => sendPictureSticker(picture, flags));
    noteStickerSent(pictureRef(pick.id));
  };
  // A sticker made here (from a photo, a video or a GIF) is kept under Your stickers, then sent.
  const sendMadeSticker = async (made: MadeSticker) => {
    setStickerPhoto(null);
    sendPictureSticker(made.blob, made);
    const id = await addOwnSticker(made.blob).catch(() => null);
    if (id) noteStickerSent(pictureRef(id));
  };
  // Your stickers, as one pack (sticker-pack-sheet.tsx): each sticker sealed and uploaded as its own file, and one sticker
  // message carrying them all, with the pack's name inside the sealed payload. The other side adds them with one tap.
  const sendStickerPack = (picked: Blob[], name: string) => {
    setPackOpen(false);
    if (!picked.length) return;
    const blobs = picked.map((b) => new Blob([b], { type: b.type || "image/webp" }));
    const previews = blobs.map((b) => URL.createObjectURL(b));
    const size = { w: STICKER_SIDE, h: STICKER_SIDE };
    const clips = blobs.map((b, i) => (b.type.startsWith("video/") ? i : -1)).filter((i) => i >= 0);
    const pack = (anim: number[]) => ({ name, ...(clips.length ? { clips } : {}), ...(anim.length ? { anim } : {}) });
    sendFiles(
      { kind: "sticker", body: "", meta: { items: previews.map((src) => ({ src, ...size })), stickerPack: pack([]) }, replyToId: reply },
      async (report, signal) => {
        const done = new Array<number>(blobs.length).fill(0);
        const flags = await Promise.all(blobs.map((b) => stickerFlags(b)));
        let problem: Failure | null = null;
        const items = await mapLimit(blobs, 3, async (blob, i) => {
          if (signal.aborted || problem) return null;
          const id = mediaIdFor(blob);
          const res = await uploadMessageBlob(id, blob, {
            signal,
            onProgress: (p) => {
              done[i] = p;
              report(done.reduce((a, b) => a + b, 0) / blobs.length);
            },
          });
          if (!res.ok) {
            problem ??= res;
            return null;
          }
          return { src: `/media/${id}`, ...size };
        });
        if (signal.aborted) return failure("media.uploadCancelled");
        if (problem || items.some((x) => !x)) return problem ?? failure("media.uploadFailed");
        const anim = flags.map((f, i) => (f.anim ? i : -1)).filter((i) => i >= 0);
        return { ok: true, meta: { items: items as AlbumItem[], stickerPack: pack(anim) } };
      },
      () => previews.forEach((u) => URL.revokeObjectURL(u)),
    );
  };
  const stickerInput = useRef<HTMLInputElement>(null);

  const gallery = useFileInput("image/*,video/*", true, onGallery);
  const camera = useFileInput("image/*;capture=camera", false, onImages);
  const docs = useFileInput(".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip", false, onDocs);
  const audio = useFileInput("audio/*", false, onAudioFile);

  // Only the real position is shared (see LocationSheet). A live share is remembered by this browser,
  // which keeps sending its position until the share ends (live-location.tsx). The place names below are
  // markers that travel with the message; each reader sees them in their own language (placeLabel). A pin
  // carries the name of the place the sheet found for it, when it found one.
  const sendPin = (pos: { lat: number; lng: number; place?: string }) => {
    setSheet(null);
    sendTo({ kind: "location", meta: { place: pos.place || "My current location", lat: pos.lat, lng: pos.lng }, replyToId: askFor ?? reply });
    setAskFor(null);
    onCancelReply();
  };
  // Asking where they are (location-ask.tsx): a card in the chat with a way for them to answer in one tap.
  const withMyself = chat.kind === "direct" && chat.memberIds.every((id) => id === state.me.id);
  const askLocation = () => {
    sendTo({ kind: "text", body: t("thread.askLocation.body"), meta: { locAsk: 1 } });
  };
  const shareLive = (pos: { lat: number; lng: number }, ms: number, dest?: LiveDest, checkIn?: number) => {
    setSheet(null);
    // The share's own key: the message carries it to the people it is sent to, and each position is sealed with it. A
    // destination ("Until I arrive") is sealed in the message like the first position.
    const id = sendTo({ kind: "location", meta: { place: "Live location", lat: pos.lat, lng: pos.lng, live: liveFrom(ms), key: newKey(), ...(dest ? { dest } : {}) }, replyToId: askFor ?? reply });
    setAskFor(null);
    if (id) rememberLiveShare(id);
    // Check in: the message that tells them you haven't arrived, sealed now and held by the server until its time, as a reply
    // to the share so it sits with the map. Arriving takes it back (live-location.tsx).
    if (id && dest && checkIn) {
      const first = state.me.name.split(" ")[0] || state.me.name;
      const body = dest.name
        ? t("thread.checkIn.alertPlace", { name: first, place: dest.name, time: format.clock(checkIn) })
        : t("thread.checkIn.alert", { name: first, time: format.clock(checkIn) });
      void scheduleSend(chat.id, { kind: "text", body, replyToId: id }, checkIn).then((res) => {
        if (res.ok && res.id) rememberCheckIn(id, res.id);
        else toast(t("thread.checkIn.failed"));
      });
    }
    onCancelReply();
  };

  // Share ETA, from the card under someone's "How far away are you?" (eta-share.tsx): its position is already known.
  const shareWay = useRef(shareLive);
  useEffect(() => {
    shareWay.current = shareLive;
  });
  useEffect(() => {
    const go = (e: Event) => {
      const d = (e as CustomEvent<{ chatId: string; from: { lat: number; lng: number }; dest: LiveDest }>).detail;
      if (d.chatId === chat.id) shareWay.current(d.from, UNTIL_ARRIVAL_MS, d.dest);
    };
    window.addEventListener(LOCATION_WAY, go);
    return () => window.removeEventListener(LOCATION_WAY, go);
  }, [chat.id]);
  const sendBill = (bill: Bill, body: string) => {
    sendTo({ kind: "text", body, meta: { bill, keep: true } });
  };

  // WhatsApp's set and order: the gallery (photos and videos) and the camera, then location, contact, document (with Scan, the
  // document scanner, beside it) and audio,
  // then a poll and (in a group) an event; scheduling the words in the box comes last. View once is the "1" on a photo or
  // video before it goes, and a code block is Ctrl+Shift+M (⌘ on a Mac) on the lines picked, so neither is listed here.
  const allItems: AttachItem[] = [
    { key: "gallery", label: t("media.attach.gallery"), icon: Images, run: () => gallery.open() },
    { key: "camera", label: t("media.attach.camera"), icon: Camera, run: () => camera.open() },
    ...(!broadcast && finePointer && !recordSwitch
      ? [
          {
            key: "videoNote",
            label: t("thread.preview.videoNote"),
            icon: VideoNoteIcon,
            run: () => {
              setFocusSend(true);
              beginNote("locked");
            },
          },
        ]
      : []),
    // (With yourself there is nobody to share where you are with, or to ask.)
    ...(!withMyself ? [{ key: "location", label: t("thread.preview.location"), icon: MapPin, run: () => setSheet("location") }] : []),
    // Ask where they are (WhatsApp is testing the same; KakaoTalk asks the other person to agree before a map shows anyone).
    ...(!broadcast && !withMyself ? [{ key: "askLocation", label: t("thread.askLocation.menu"), icon: LocateFixed, run: askLocation }] : []),
    { key: "contact", label: t("thread.preview.contact"), icon: Contact, run: () => setSheet("contact") },
    { key: "document", label: t("thread.preview.document"), icon: FileText, run: () => void pickDocument() },
    { key: "scan", label: t("media.attach.scan"), icon: ScanLine, run: () => setScanning(true) },
    { key: "audio", label: t("media.attach.audio"), icon: Headphones, run: () => audio.open() },
    { key: "poll", label: t("thread.preview.poll"), icon: BarChart3, run: () => setSheet("poll") },
    { key: "event", label: t("media.attach.event"), icon: CalendarDays, run: () => setSheet("event") },
    { key: "bill", label: t("thread.bill.menu"), icon: ReceiptText, run: () => setSheet("bill") },
    // A business sends an item from its catalogue as a card (business-view.tsx).
    ...(state.me.business ? [{ key: "catalogue", label: t("thread.business.attach"), icon: ShoppingBag, run: () => setSheet("catalogue") }] : []),
    { key: "schedule", label: t("thread.schedule.menu"), icon: Clock3, run: () => (text.trim() ? setSheet("schedule") : toast(t("thread.schedule.typeFirst"))) },
  ];
  // Events are for groups and one-to-one chats with someone else (not Message yourself, a community's announcements or a
  // broadcast). A broadcast list sends photos and videos.
  const payable = chat.kind === "group" || (chat.kind === "direct" && chat.memberIds.some((id) => id !== state.me.id));
  const attachAll = broadcast ? allItems.filter((i) => i.key === "gallery" || i.key === "camera") : allItems.filter((i) => (i.key !== "event" && i.key !== "bill") || payable);
  // Two pages: the seven most used, and everything else behind More, whose own tile turns into the way back. With one missing
  // (no event with yourself), Audio takes its place.
  const attachMain = attachAll.length <= 8 ? attachAll : ATTACH_MAIN.flatMap((k) => attachAll.find((i) => i.key === k) ?? []);
  if (attachAll.length > 8 && attachMain.length < ATTACH_MAIN.length) attachMain.push(...attachAll.filter((i) => i.key === "audio"));
  const attachRest = attachAll.filter((i) => !attachMain.includes(i));
  const [attachMore, setAttachMore] = useState(false);
  if (attachMore && panel !== "attach") setAttachMore(false);
  const attachTurn: AttachItem | null = attachRest.length === 0 ? null : attachMore ? { key: "back", label: t("common.back"), icon: BackChevron, run: () => setAttachMore(false) } : { key: "more", label: t("common.more"), icon: Ellipsis, run: () => setAttachMore(true) };
  const attachItems = [...(attachMore ? attachRest : attachMain), ...(attachTurn ? [attachTurn] : [])];
  const attachCols = Math.min(4, attachItems.length);
  const runAttach = (item: AttachItem) => {
    if (item === attachTurn) return item.run();
    setPanel(null);
    item.run();
  };

  const disabled = chat.exited;

  // The emoji, sticker and GIF panel is drawn once and kept: it doesn't draw again with each letter typed (its callbacks are
  // read from a ref that follows them), which made every key in the box redraw the whole panel behind it.
  const panelActs = useRef({ insertEmoji, deleteBack, sendSticker, sendGif, growDock });
  useLayoutEffect(() => {
    panelActs.current = { insertEmoji, deleteBack, sendSticker, sendGif, growDock };
  });
  const worded = text.length > 0;
  const emojiPanel = useMemo(
    () => (
      <EmojiPanel
        surface={false}
        fill={docked}
        ahead={!emojiSeen}
        onPick={(e) => panelActs.current.insertEmoji(e)}
        onDelete={() => panelActs.current.deleteBack()}
        canDelete={worded}
        onSticker={broadcast || wordsOnly ? undefined : (pick) => panelActs.current.sendSticker(pick)}
        // The panel stays while a photo or video is picked, and goes once one is: a picker closed without one
        // leaves it where it was.
        onCreateSticker={() => stickerInput.current?.click()}
        onSharePack={
          broadcast
            ? undefined
            : () => {
                setPanel(null);
                setPackOpen(true);
              }
        }
        onGif={(gif) => panelActs.current.sendGif(gif)}
        onMakeGif={() => gifInput.current?.click()}
        onBrowse={docked ? () => panelActs.current.growDock() : undefined}
      />
    ),
    [broadcast, docked, emojiSeen, wordsOnly, worded],
  );
  if (disabled) {
    return (
      <div className="pointer-events-none flex justify-center px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+10px)] md:px-6 md:pb-5">
        <p className="glass-strong pointer-events-auto max-w-full rounded-full px-4 py-2.5 text-center text-[13.5px] text-muted-foreground shadow-[0_18px_44px_-22px_rgb(0_0_0/0.5)]">
          {t("thread.composer.exited")}
        </p>
      </div>
    );
  }

  const hasWords = !!text.trim() || !!editing || !!tray;
  const reviewing = recState.phase === "review";
  const voiceBusy = recording || reviewing || noteOn || !!noteReview;
  const emojiOpen = panel === "emoji";
  const keyboardIcon = emojiOpen && !keys;

  return (
    // The composer floats over the foot of the chat (thread.tsx): only its own pieces take touches, so the messages
    // under the gaps around it still scroll.
    <div ref={rootRef} data-composer-root className="pointer-events-none relative px-3 pt-2 pb-[calc(env(safe-area-inset-bottom)+10px)] *:pointer-events-auto md:px-6 md:pb-5">
      {gallery.input}
      {camera.input}
      {docs.input}
      {audio.input}
      <input
        ref={stickerInput}
        type="file"
        accept="image/*,video/*"
        className="hidden"
        data-sticker-input
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          if (!f.type.startsWith("image/") && !f.type.startsWith("video/")) return toast(t("errors.media.choosePhoto"));
          if (f.size > MAX_UPLOAD_BYTES) return toast(t("errors.media.fileTooBig", { size: sizeLimit }));
          setPanel(null);
          setStickerPhoto(f);
        }}
      />
      <input
        ref={gifInput}
        type="file"
        accept="video/*"
        className="hidden"
        data-gif-input
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          if (!f.type.startsWith("video/")) return toast(t("errors.media.videoUnreadable"));
          if (f.size > MAX_UPLOAD_BYTES) return toast(t("errors.media.videoTooBig", { size: sizeLimit }));
          setPanel(null);
          setGifVideo(f);
        }}
      />
      {/* While a video message records: the camera, large and round over the chat (under this dock). */}
      <AnimatePresence>
        {(noteOn || noteReview) && (
          <VideoNoteStage
            key="note-stage"
            preview={note.preview}
            startedAt={noteState.phase === "recording" ? noteState.startedAt : null}
            elapsed={note.elapsed}
            locked={noteLocked}
            canFlip={note.canFlip}
            onFlip={() => void note.flip()}
            zoom={note.zoom}
            onZoom={note.zoomTo}
            lit={note.lit}
            onLight={note.light}
            review={noteReview ? { url: noteReview.url, at: noteAt, attach: setNoteVideo, onTap: () => noteToggle.current() } : null}
          />
        )}
      </AnimatePresence>

      {/* A business's away note, while it is closed or away (business-view.tsx). Made here from its profile; nothing is sent. */}
      {!broadcast && <AwayBar chat={chat} />}

      {!broadcast && <ScheduledBar chatId={chat.id} refreshKey={bookings} />}

      <AnimatePresence initial={false}>
        {notice && (
          <motion.div
            key="notice"
            // Folds open; once open, nothing clips its shadow.
            initial={{ opacity: 0, transform: "translateY(8px)", height: 0, overflow: "hidden" }}
            animate={{ opacity: 1, transform: "translateY(0px)", height: "auto", transitionEnd: { overflow: "visible", transform: "none" } }}
            exit={{ opacity: 0, transform: "translateY(6px)", height: 0, overflow: "hidden" }}
            transition={spring}
          >
            <div role="alert" className="glass-strong mb-2 flex items-start gap-3 rounded-2xl py-2.5 ps-3.5 pe-2" data-composer-notice>
              <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full danger-tile">
                {notice.code?.startsWith("media.camera") ? <VideoOff size={16} strokeWidth={2} /> : <MicOff size={16} strokeWidth={2} />}
              </span>
              <p className="min-w-0 flex-1 py-1 text-[13.5px] leading-snug">{errorText(notice)}</p>
              <button type="button" aria-label={t("common.close")} onClick={() => setNotice(null)} className="hit-area relative grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground">
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The item being asked about, as the reply bar shows a message: the seller's colour, the item's name and price, and its
          picture. It goes with the next words. */}
      <AnimatePresence initial={false}>
        {ask && !editing && !broadcast && (
          <motion.div
            key={`ask-${ask.id}`}
            initial={{ opacity: 0, transform: "translateY(10px)", height: 0, overflow: "hidden" }}
            animate={{ opacity: 1, transform: "translateY(0px)", height: "auto", transitionEnd: { overflow: "visible", transform: "none" } }}
            exit={{ opacity: 0, transform: "translateY(6px)", height: 0, overflow: "hidden" }}
            transition={spring}
          >
            <div data-ask-bar className="glass-strong mb-2 flex items-center gap-3 overflow-hidden rounded-2xl py-2 ps-3 pe-2">
              <span className="h-10 w-[3px] shrink-0 rounded-full" style={{ background: hueGradient(ask.seller === state.me.id ? state.me.hue : (state.users[ask.seller]?.hue ?? 0)) }} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                  <ShoppingBag size={12} className="shrink-0" aria-hidden /> {t("thread.business.asking")}
                </p>
                <p className="flex min-w-0 items-center gap-1 text-[13px] text-muted-foreground">
                  <span dir="auto" className="truncate">{ask.name}</span>
                  <span aria-hidden>·</span>
                  <PriceText price={ask.price} currency={ask.currency} className="shrink-0 tabular-nums" />
                </p>
              </div>
              {ask.photo && <ItemPicture src={ask.photo} className="size-10 shrink-0 rounded-[9px]" iconSize={16} />}
              <button
                type="button"
                aria-label={t("common.cancel")}
                onClick={() => setAsk(chat.id, null)}
                className="hit-area relative grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground active:scale-[0.92]"
              >
                <X size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* The dock: the attach button, the message pill, and the menus that open from them. It is its own layer above
          the scheduled list and the reply bar, so a menu opening from it covers them rather than hiding behind them. */}
      <div data-composer-dock className="relative z-20">
        {slowSeconds > 0 && <SlowCountdown lastAt={lastSentAt} seconds={slowSeconds} onWaiting={setSlowWaiting} />}
        <AnimatePresence>
          {mentionOpen && (
            <motion.div
              key="mentions"
              className="absolute inset-x-0 bottom-full z-30 mb-2 md:end-auto md:w-[360px]"
              initial={{ opacity: 0, transform: "translateY(10px) scale(0.98)" }}
              animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
              exit={{ opacity: 0, transform: "translateY(6px) scale(0.98)" }}
              transition={spring}
            >
              <ul
                id={`mentions-${chat.id}`}
                role="listbox"
                aria-label={t("thread.mention.list")}
                className="menu-glass no-scrollbar max-h-[268px] overflow-y-auto overscroll-contain rounded-[32px] p-1.5"
              >
                {mentionOptions.map((o, i) => {
                  const active = activeMention?.id === o.id;
                  return (
                    <li
                      key={o.id}
                      id={`mention-${chat.id}-${o.id}`}
                      role="option"
                      aria-selected={active}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setMentionIndex(i)}
                      onClick={() => chooseMention(o)}
                      className={cn("flex min-h-11 cursor-pointer items-center gap-3.5 rounded-[22px] px-3 py-[5px] transition-colors", active ? "bg-foreground/[0.08]" : "hover:bg-foreground/[0.065]")}
                    >
                      {o.user ? (
                        <Avatar name={o.user.name} hue={o.user.hue} photo={o.user.photo} size={34} />
                      ) : o.id.startsWith("tag:") ? (
                        <span className="grid size-[34px] shrink-0 place-items-center rounded-full glass-tile"><Tag size={16} /></span>
                      ) : (
                        <span className="metal grid size-[34px] shrink-0 place-items-center rounded-full"><AtSign size={16} /></span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14.5px] font-medium">{o.id === EVERYONE ? "@everyone" : o.name}</span>
                        <span className="block truncate text-[12.5px] text-muted-foreground" dir={o.id === EVERYONE ? undefined : "ltr"}>{o.sub}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
          {quickOpen && (
            <QuickList
              key="quick"
              id={`quick-${chat.id}`}
              options={quickOptions}
              active={activeQuick?.id ?? null}
              onHover={setQuickIndex}
              onPick={chooseQuick}
              onManage={() => router.push("/settings/business")}
            />
          )}
          {panel === "attach" && !docked && (
            // Out of the +: the menu scales up from the button with its tiles rising in just behind (morph-panel.tsx);
            // closing shrinks it back towards the button.
            <MorphPanel
              key="attach"
              ref={attachRef}
              from="[data-attach-button]"
              radius={desktop ? 20 : 26}
              card={PANEL_CARD}
              role="group"
              aria-label={t("thread.composer.attach")}
              className={cn("absolute bottom-full z-[15] mb-2", desktop ? "start-0 w-[236px]" : "inset-x-0")}
            >
              {desktop ? (
                <div className="relative flex flex-col p-1.5">
                  {attachItems.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      data-morph-item
                      onClick={() => runAttach(item)}
                      onKeyDown={(e) => {
                        const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
                        if (!step) return;
                        e.preventDefault();
                        const list = [...(attachRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
                        list[(list.indexOf(e.currentTarget) + step + list.length) % list.length]?.focus();
                      }}
                      data-attach={item.key}
                      className="focus-inset group flex items-center gap-3 rounded-[14px] px-2 py-1.5 text-start text-[14px] font-medium transition-colors hover:bg-foreground/[0.06] focus-visible:bg-foreground/[0.08]"
                    >
                      <AttachIcon item={item} large={false} />
                      {item.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="relative grid gap-x-1 gap-y-4 px-2 pt-5 pb-4" style={{ gridTemplateColumns: `repeat(${attachCols}, minmax(0, 1fr))` }}>
                  {attachItems.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      data-morph-item
                      onClick={() => runAttach(item)}
                      data-attach={item.key}
                      className="group flex min-w-0 flex-col items-center gap-2 rounded-2xl py-0.5 transition-transform duration-150 active:scale-[0.92]"
                    >
                      <AttachIcon item={item} large />
                      <span className="line-clamp-2 max-w-full px-0.5 text-center text-[13px] leading-tight font-medium text-foreground/80">{item.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </MorphPanel>
          )}
          {hint && (
            <motion.div
              key="hint"
              role="status"
              className="menu-surface pointer-events-none absolute end-0 bottom-full z-30 mb-2 rounded-full px-3.5 py-2 text-[13px] font-medium"
              initial={{ opacity: 0, transform: "translateY(8px) scale(0.95)" }}
              animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
              exit={{ opacity: 0, transform: "translateY(4px) scale(0.97)" }}
              transition={spring}
            >
              {hint}
            </motion.div>
          )}
        </AnimatePresence>
        {docked &&
          (emojiBuilt || panel !== null || dockKind === "attach") &&
          createPortal(
            // The keyboard-high dock (above): solid, along the foot of the screen, square at the top as a keyboard is.
            <div
              ref={emojiRef}
              data-emoji-dock
              aria-hidden={!dockOpen || undefined}
              inert={!dockOpen || undefined}
              className="flex flex-col border-t border-(--glass-line) bg-surface dark:border-transparent pb-[env(safe-area-inset-bottom)]"
            >
              {emojiBuilt && <div className={cn("min-h-0 flex-1 flex-col", dockKind === "emoji" ? "flex" : "hidden")}>{emojiPanel}</div>}
              {dockKind === "attach" && (
                // The + menu's tiles, as on a phone's: a few across, their names under them. They fit the dock whatever its
                // height (the rows spread over it, the tiles a little smaller in a short one), so it is a still panel, as a
                // keyboard is, never a list to scroll.
                <div
                  ref={attachRef}
                  role="group"
                  aria-label={t("thread.composer.attach")}
                  className="min-h-0 flex-1 touch-none overflow-hidden [container-type:size]"
                  style={{ ["--attach-rows" as string]: Math.ceil(attachItems.length / attachCols) }}
                >
                  <div className="mx-auto grid h-full w-full max-w-[560px] content-evenly gap-x-1 px-3 py-2" style={{ gridTemplateColumns: `repeat(${attachCols}, minmax(0, 1fr))` }}>
                    {attachItems.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => runAttach(item)}
                        data-attach={item.key}
                        className="group flex min-w-0 flex-col items-center gap-1.5 rounded-2xl py-0.5 transition-transform duration-150 active:scale-[0.92]"
                      >
                        <AttachIcon item={item} large fit />
                        <span className="line-clamp-2 max-w-full px-0.5 text-center text-[13px] leading-tight font-medium text-foreground/80">{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>,
            document.body,
          )}
        {emojiBuilt && !docked && (
          // Out of the emoji button, the same way the + menu comes out of the +, floating over the chat (which stays
          // where it is). It stays built once opened, so opening it again is only the move, on the compositor.
          <MorphPanel
            ref={emojiRef}
            open={emojiOpen}
            from="[data-emoji-button]"
            radius={22}
            card={PANEL_CARD}
            // On a phone it spans the whole dock, as the + menu does, rather than hanging off to one side of it.
            className="absolute inset-x-0 bottom-full z-[15] mb-2 md:start-14 md:end-auto md:w-[420px]"
          >
            <div data-morph-body className="relative">{emojiPanel}</div>
          </MorphPanel>
        )}

        <div className="relative z-20 flex items-end gap-2">
          <UndoSend sent={voiceBusy ? null : justSent} onUndo={takeBack} onDone={forgetSent} />
          {/* Attach: its own round button at the start of the dock, the same height as the pill beside it. */}
          <AnimatePresence initial={false} mode="popLayout">
            {!voiceBusy && !wordsOnly && !tray && (
              <motion.button
                key="attach-button"
                type="button"
                aria-label={panel === "attach" ? t("thread.composer.closeAttach") : t("thread.composer.attach")}
                aria-expanded={panel === "attach"}
                data-attach-button
                data-glass-dark={darkGlass ? "" : undefined}
                {...attachTip.props}
                // The box keeps the focus through the press, as with the emoji button, so the menu can swap with the keys.
                onMouseDown={(e) => e.preventDefault()}
                onClick={toggleAttach}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={spring}
                className="hit-area relative grid size-12 shrink-0 place-items-center crisp-face rounded-full text-foreground transition-transform duration-150 active:scale-[0.92]"
              >
                {/* The + turns into a × as the panel opens, on a spring. */}
                <motion.span className="grid" initial={false} animate={{ transform: `rotate(${panel === "attach" ? 135 : 0}deg)` }} transition={TURN}>
                  <Plus size={24} strokeWidth={1.9} />
                </motion.span>
              </motion.button>
            )}
          </AnimatePresence>
          {attachTip.node}

          <div data-composer-pill data-glass-dark={darkGlass ? "" : undefined} className="relative flex min-h-12 min-w-0 flex-1 flex-col crisp-face rounded-[24px] p-1">
            {/* Replying or editing: a slim quote inside the box, over the words, as a phone's messengers show it: whose message
                ("You" for your own) in their colour, a line of it, and a thumbnail for a photo or video. */}
            <AnimatePresence initial={false}>
              {(replyTo || editing) && (
                <motion.div
                  key={editing ? `e-${editing.id}` : `r-${replyTo?.id}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={spring}
                  className="overflow-hidden"
                >
                  {(() => {
                    const target = (editing ?? replyTo) as Message;
                    const own = target.senderId === state.me.id;
                    const hue = own ? state.me.hue : (state.users[target.senderId]?.hue ?? 0);
                    const thumb = editing ? null : quoteThumb(target, replyPart);
                    return (
                      <div data-reply-quote className="mb-1 flex items-center gap-2.5 overflow-hidden rounded-[19px] glass-tile py-1.5 ps-2 pe-1" style={{ "--nh": hue } as CSSProperties}>
                        <span className="w-[3px] shrink-0 self-stretch rounded-full" style={{ background: editing ? "var(--dusk)" : hueGradient(hue) }} />
                        <div className="min-w-0 flex-1 py-0.5">
                          <p className={cn("flex items-center gap-1.5 text-[12.5px] leading-tight font-semibold", !editing && "name-ink")}>
                            {editing ? (
                              <>
                                <Pencil size={12} className="shrink-0" /> {t("thread.composer.editing")}
                              </>
                            ) : (
                              <span className="truncate">{own ? t("common.you") : (state.users[target.senderId]?.name ?? t("common.unknown"))}</span>
                            )}
                          </p>
                          <p dir="auto" className="mt-0.5 truncate text-start text-[13px] leading-tight text-muted-foreground">
                            {editing ? captionOf(editing) : captionOf(target) || previewBody(target, t)}
                            {!editing && moment !== null && (
                              <button type="button" aria-label={t("common.cancel")} onMouseDown={(e) => e.preventDefault()} onClick={() => setPlayedTo(null)} className="hit-area relative ms-1 inline-flex align-[-2px] text-foreground active:scale-[0.94]">
                                <MomentMark at={moment} />
                              </button>
                            )}
                          </p>
                        </div>
                        {thumb && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={thumb} alt="" className={cn("size-9 shrink-0 object-cover", isVideoNote(target) ? "rounded-full" : "rounded-[8px]")} />
                        )}
                        <button
                          type="button"
                          aria-label={t("common.cancel")}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => (editing ? onCancelEdit() : onCancelReply())}
                          className="hit-area relative grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.07] hover:text-foreground active:scale-[0.92]"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    );
                  })()}
                </motion.div>
              )}
            </AnimatePresence>
            <AnimatePresence initial={false}>
              {tray && !editing && (
                <motion.div key="photos" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={spring} className="overflow-hidden">
                  <InlinePhotos
                    items={tray}
                    max={MAX_PHOTOS}
                    hd={hd}
                    onHd={() => setTrayHd(!hd)}
                    onAdd={() => gallery.open()}
                    onOpen={(p) => (p.clip ? openClip(p) : setEditor({ file: p.file, viewOnce: false, seed: text }))}
                    onMeasure={(id, w, h) => setTray((items) => items?.map((p) => (p.id === id && (p.w !== w || p.h !== h) ? { ...p, w, h } : p)) ?? null)}
                    onRemove={(id) => {
                      const gone = tray.find((p) => p.id === id);
                      if (gone) letGo([gone.url]);
                      const rest = tray.filter((p) => p.id !== id);
                      setTray(rest.length ? rest : null);
                      if (!rest.length) setTrayHd(null);
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          <div className={cn("relative flex min-w-0 gap-0.5", voiceBusy ? "items-center" : "items-end")}>
            {holding ? (
              <HoldBar elapsed={noteOn ? note.elapsed : voice.elapsed} dragX={dragX} starting={noteOn ? noteState.phase === "starting" : recState.phase === "starting"} />
            ) : lockedRec ? (
              <LockedBar elapsed={recState.phase === "recording" ? voice.elapsed : 0} onDelete={() => {
                haptic("warning");
                voice.stop("cancel");
              }} />
            ) : noteLocked ? (
              <VideoLockedBar
                elapsed={noteState.phase === "recording" ? note.elapsed : 0}
                onDelete={() => {
                  haptic("warning");
                  note.stop("cancel");
                }}
              />
            ) : noteReview ? (
              <NoteReview url={noteReview.url} seconds={noteReview.seconds} making={noteReview.making} cut={cut} onCut={typeof VideoEncoder === "undefined" ? undefined : setCut} media={noteMedia} at={noteAt} toggleRef={noteToggle} onDelete={() => {
                haptic("warning");
                void note.finish("cancel");
              }} />
            ) : reviewing ? (
              <ReviewBar cut={cut} onCut={setCut} url={recState.url} duration={recState.duration} wave={recState.wave} onDelete={() => {
                haptic("warning");
                voice.discardReview();
              }} />
            ) : (
              <>
                {/* Emoji, stickers and GIFs: at the start of the pill. On a phone, while its panel is up, the same button
                    brings the keyboard back. The two faces cross-fade in place. */}
                <button
                  type="button"
                  aria-label={keyboardIcon ? t("thread.composer.keyboard") : t("thread.composer.emoji")}
                  aria-expanded={emojiOpen}
                  data-emoji-button
                  {...emojiTip.props}
                  // The box keeps the focus through the press (so the keys, if up, are still up when the panel is asked for,
                  // and the two swap in place).
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={toggleEmoji}
                  className={cn(
                    "hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color,transform] duration-150 hover:bg-foreground/[0.07] hover:text-foreground active:scale-[0.92]",
                    emojiOpen ? "bg-foreground/[0.07] text-foreground" : "text-muted-foreground",
                  )}
                >
                  <Smile size={22} strokeWidth={1.8} aria-hidden className={cn("col-start-1 row-start-1 transition-[opacity,transform] duration-200", keyboardIcon ? "scale-50 opacity-0" : "scale-100 opacity-100")} />
                  <Keyboard size={22} strokeWidth={1.8} aria-hidden className={cn("col-start-1 row-start-1 transition-[opacity,transform] duration-200", keyboardIcon ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
                </button>
                {emojiTip.node}
                <textarea
                  ref={taRef}
                  // Every focus the message box is given is the person's own doing (reply, edit, the keys key): lib/focus-gate.ts.
                  data-focus-free
                  value={text}
                  rows={1}
                  onChange={(e) => onTextChange(e.target.value)}
                  onSelect={(e) => detectMention(e.currentTarget.value, e.currentTarget.selectionStart)}
                  onBlur={() => setMention(null)}
                  onFocus={() => {
                    // A tap in the box with the emoji panel or the + menu up brings the keys up in its place, as the keyboard
                    // button does.
                    if (!keys && (panel === "emoji" || panel === "attach")) swapNext.current = true;
                    if (!keys && panel) setPanel(null);
                  }}
                  aria-autocomplete={isGroup || state.me.business ? "list" : undefined}
                  aria-controls={mentionOpen ? `mentions-${chat.id}` : quickOpen ? `quick-${chat.id}` : undefined}
                  aria-activedescendant={activeMention ? `mention-${chat.id}-${activeMention.id}` : activeQuick ? `quick-${chat.id}-${activeQuick.id}` : undefined}
                  onKeyDown={(e) => {
                    // The quick replies list: arrows move, Enter or Tab picks, Escape closes it for these words.
                    if (quickOpen) {
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        const n = quickOptions.length;
                        setQuickIndex((i) => (Math.min(i, n - 1) + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
                        return;
                      }
                      if ((e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) || e.key === "Tab") {
                        e.preventDefault();
                        if (activeQuick) chooseQuick(activeQuick);
                        return;
                      }
                      if (e.key === "Escape") {
                        e.preventDefault();
                        e.stopPropagation();
                        setQuickClosed(text);
                        return;
                      }
                    }
                    // The @ list: arrows move, Enter or Tab picks, Escape closes it.
                    if (mentionOpen) {
                      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        const n = mentionOptions.length;
                        setMentionIndex((i) => (Math.min(i, n - 1) + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
                        return;
                      }
                      if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
                        e.preventDefault();
                        if (activeMention) chooseMention(activeMention);
                        return;
                      }
                      if (e.key === "Escape") {
                        e.preventDefault();
                        e.stopPropagation();
                        setMention(null);
                        return;
                      }
                    }
                    // WhatsApp's marks: Ctrl+B bold, Ctrl+I italic, Ctrl+Shift+X strikethrough, Ctrl+Shift+M monospace (⌘ on a Mac).
                    // Monospace on more than one line makes a code block: a line of ``` above and below the lines picked.
                    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
                      const key = e.key.toLowerCase();
                      const mark = e.shiftKey ? (key === "x" ? "~" : key === "m" ? "```" : "") : key === "b" ? "*" : key === "i" ? "_" : "";
                      if (mark) {
                        e.preventDefault();
                        const ta = e.currentTarget;
                        if (mark === "```" && text.slice(ta.selectionStart, ta.selectionEnd).includes("\n")) insertCodeBlock();
                        else wrapWith(mark);
                        return;
                      }
                    }
                    // Enter sends when "Enter sends" is on; Ctrl+Enter (⌘+Enter on a Mac) always sends.
                    // Never while an input method is still composing a word (Hindi, Arabic and other keyboards use Enter to pick it).
                    const sendKey = e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && ((keys && state.settings.enterToSend) || e.ctrlKey || e.metaKey);
                    if (sendKey) {
                      e.preventDefault();
                      submit();
                    }
                    // Escape lets go of an edit (and its words) or a reply, as in WhatsApp.
                    if (e.key === "Escape" && editing) {
                      onCancelEdit();
                    } else if (e.key === "Escape" && replyTo) {
                      e.preventDefault();
                      onCancelReply();
                    } else if (e.key === "Escape" && ask) {
                      e.preventDefault();
                      setAsk(chat.id, null);
                    }
                  }}
                  placeholder={editing ? t("thread.composer.editPlaceholder") : tray ? t("thread.tray.caption") : t("thread.composer.placeholder")}
                  aria-label={t("thread.composer.placeholder")}
                  dir="auto"
                  className="max-h-[168px] min-h-10 min-w-0 flex-1 resize-none [field-sizing:content] bg-transparent px-1 py-[9px] text-start text-[0.96875rem] leading-[22px] outline-none placeholder:text-foreground/65"
                />
                {/* With a mouse a click on the record button records, so switching between voice and video messages is
                    this quiet button beside it, showing the other kind (on a wide screen only: recordSwitch). On a phone a
                    tap on the record button switches, and the box keeps the room. */}
                <AnimatePresence initial={false} mode="popLayout">
                  {recordSwitch && !hasWords && (
                    <motion.button
                      key="record-switch"
                      type="button"
                      aria-label={recordMode === "voice" ? t("thread.videoNote.switchToVideo") : t("thread.videoNote.switchToVoice")}
                      title={recordMode === "voice" ? t("thread.videoNote.switchToVideo") : t("thread.videoNote.switchToVoice")}
                      data-record-switch={recordMode === "voice" ? "video" : "voice"}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => switchMode(false)}
                      initial={{ opacity: 0, transform: "scale(0.6)" }}
                      animate={{ opacity: 1, transform: "scale(1)" }}
                      exit={{ opacity: 0, transform: "scale(0.6)" }}
                      transition={spring}
                      className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full text-muted-foreground transition-[background-color,color] duration-150 hover:bg-foreground/[0.07] hover:text-foreground active:scale-[0.92]"
                    >
                      <RecordFace mode={recordMode === "voice" ? "video" : "voice"} />
                    </motion.button>
                  )}
                </AnimatePresence>
                {/* No camera key in the box: the camera is in + with the rest of what can be sent, so the box keeps its room. */}
              </>
            )}
            <AnimatePresence>{holding && (recState.phase === "recording" || noteState.phase === "recording") && <LockPill key="lock" dragY={dragY} />}</AnimatePresence>
            {/* Over Send once it goes on by itself: Pause (then Keep recording), and whether it opens only once. */}
            <AnimatePresence>
              {(lockedRec || reviewing || noteLocked || noteReview) && (
                <RecordSide
                  key="side"
                  video={noteLocked || !!noteReview}
                  paused={reviewing || !!noteReview}
                  once={noteLocked || noteReview ? noteOnce : voiceOnce}
                  onOnce={broadcast ? undefined : () => (noteLocked || noteReview ? setNoteOnce((v) => !v) : setVoiceOnce((v) => !v))}
                  onPause={() => {
                    if (!noteLocked) return pauseVoice();
                    setCut([0, 1]);
                    note.stop("review");
                  }}
                  onMore={() => {
                    if (noteReview) void note.finish("more", cut);
                    else void voice.more(cut);
                    setCut([0, 1]);
                  }}
                />
              )}
            </AnimatePresence>
            <AnimatePresence initial={false} mode="popLayout">
              {lockedRec ? (
                <SendVoiceButton key="send-voice" autoFocus={focusSend} onClick={() => voice.stop("send")} rings={() => voice.level.current} />
              ) : noteLocked ? (
                <SendVoiceButton key="send-note" autoFocus={focusSend} label={t("thread.videoNote.send")} onClick={() => note.stop("send")} rings={() => 0.3} />
              ) : noteReview ? (
                <SendVoiceButton key="send-note-review" label={t("thread.videoNote.send")} onClick={() => void note.finish("send", cut)} />
              ) : reviewing ? (
                <SendVoiceButton key="send-review" onClick={() => voice.sendReview(cut, voiceOnce)} />
              ) : hasWords || wordsOnly ? (
                <motion.button
                  key="send"
                  type="button"
                  disabled={!hasWords}
                  aria-label={editing ? t("thread.composer.saveEdit") : t("thread.composer.send")}
                  title={editing || !keys ? undefined : t("thread.effects.hint")}
                  onMouseDown={(e) => e.preventDefault()}
                  // Held (or right-clicked), Send opens the effects to send the message with.
                  onPointerDown={(e) => {
                    if (editing || !hasWords) return;
                    fxHeld.current = false;
                    const el = e.currentTarget;
                    window.clearTimeout(fxTimer.current);
                    fxTimer.current = window.setTimeout(() => {
                      fxHeld.current = true;
                      openEffects(el);
                    }, 420);
                  }}
                  onPointerUp={() => window.clearTimeout(fxTimer.current)}
                  onPointerLeave={() => window.clearTimeout(fxTimer.current)}
                  onPointerCancel={() => window.clearTimeout(fxTimer.current)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    if (editing || !hasWords || fx) return;
                    openEffects(e.currentTarget);
                  }}
                  onClick={() => {
                    if (fxHeld.current) {
                      fxHeld.current = false;
                      return;
                    }
                    submit();
                  }}
                  initial={{ transform: "scale(0.5) rotate(-45deg)", opacity: 0 }}
                  animate={{ transform: "scale(1) rotate(0deg)", opacity: 1 }}
                  exit={{ transform: "scale(0.5) rotate(30deg)", opacity: 0 }}
                  transition={spring}
                  className="metal hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-opacity select-none [-webkit-touch-callout:none] active:scale-[0.92] disabled:opacity-45"
                >
                  {editing ? <Check size={18} strokeWidth={2.2} /> : <Send size={18} strokeWidth={2} className="rtl:-scale-x-100" />}
                </motion.button>
              ) : (
                <motion.button
                  key="mic"
                  type="button"
                  data-record={recordMode}
                  aria-label={recordMode === "video" ? t("thread.videoNote.record") : t("thread.voice.record")}
                  title={keys ? (recordMode === "video" ? t("thread.videoNote.record") : t("thread.voice.record")) : recordMode === "video" ? t("thread.videoNote.holdHint") : t("thread.voice.holdHint")}
                  onPointerDown={micDown}
                  onPointerMove={micMove}
                  onPointerUp={micUp}
                  onPointerCancel={micCancel}
                  onClick={micClick}
                  onContextMenu={(e) => e.preventDefault()}
                  style={{ x: micX, y: micY, touchAction: "none" }}
                  initial={{ scale: 0.5, opacity: 0, rotate: 45 }}
                  animate={{ scale: holding ? 1.95 : 1, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={spring}
                  className={cn("metal hit-area relative z-10 grid size-10 shrink-0 place-items-center rounded-full select-none [-webkit-touch-callout:none]", holding && "shadow-[0_10px_22px_-12px_rgb(0_0_0/0.6)]")}
                >
                  {/* Drawn at the size it is seen: the button itself is grown (1.95). */}
                  <AnimatePresence>{holding && <span key="rings" className="absolute inset-0 -z-10 scale-[0.513]"><RecordRings level={() => (noteOn ? 0.3 : voice.level.current)} /></span>}</AnimatePresence>
                  <span className="grid place-items-center transition-transform duration-200" style={{ transform: holding ? "scale(0.82)" : undefined }}><RecordFace mode={recordMode} /></span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          </div>
        </div>
      </div>

      <ShareContactSheet
        open={sheet === "contact"}
        onClose={() => setSheet(null)}
        onSend={(ids) => {
          ids.forEach((userId, i) => sendTo({ kind: "contact", meta: { contactId: userId }, replyToId: i === 0 ? reply : null }));
          setSheet(null);
          onCancelReply();
        }}
      />
      <PollSheet open={sheet === "poll"} onClose={() => setSheet(null)} onCreate={(meta) => sendTo({ kind: "poll", meta })} />
      <EventSheet
        open={sheet === "event"}
        draft={eventDraft}
        onClose={() => {
          setSheet(null);
          setEventDraft(null);
        }}
        onCreate={(meta, pin) => {
          const id = sendTo({ kind: "event", meta });
          if (id && pin && !broadcast) {
            const days = ((meta.startsAt ?? 0) - Date.now()) / 86_400_000;
            send(chat.id, { kind: "pin", meta: pinChange(id, true, meta.repeat || days > 29 ? "always" : days > 6 ? "month" : days > 0.9 ? "week" : "day") });
          }
          // Whoever makes an event with a reminder for those going is reminded too.
          if (id && typeof meta.remind === "number") void remindEvent({ id, chatId: chat.id, meta } as Message, meta.remind, undefined, true);
        }}
      />
      {!broadcast && !!state.me.business && (
        <SendItemSheet
          open={sheet === "catalogue"}
          onClose={() => setSheet(null)}
          onSend={(product) => {
            // A card, sealed like any message: the server never reads which item it is.
            sendTo({ kind: "product", body: "", meta: { product }, replyToId: reply });
            onCancelReply();
          }}
        />
      )}
      {guard.sheet}
      {fxSeen && (
      <SendEffects
        anchor={fx}
        who={chat.kind === "direct" ? chat.name.split(" ")[0] : undefined}
        onSchedule={
          editing || broadcast
            ? undefined
            : () => {
                setFx(null);
                setSheet("schedule");
              }
        }
        onClose={() => setFx(null)}
        onPick={(name) => {
          setFx(null);
          effectNext.current = name;
          submit();
        }}
        onSilent={() => {
          setFx(null);
          silentNext.current = true;
          submit();
        }}
        onViewOnce={
          editing || broadcast
            ? undefined
            : () => {
                setFx(null);
                onceNext.current = true;
                submit();
              }
        }
      />
      )}
      <ScheduleMessageSheet open={sheet === "schedule"} words={text.trim()} online={chat.kind === "direct"} chat={chat} onClose={() => setSheet(null)} onSchedule={scheduleLater} />
      {billed && <BillSheet open={sheet === "bill"} people={chat.memberIds.flatMap((id) => (id !== state.me.id && state.users[id] ? [state.users[id]] : []))} onClose={() => setSheet(null)} onSend={sendBill} />}
      <LocationSheet
        open={sheet === "location"}
        onClose={() => {
          setSheet(null);
          setAskFor(null);
          setGoTo(null);
          setOnWay(false);
        }}
        onSendPin={sendPin}
        onShareLive={(...args) => {
          setGoTo(null);
          setOnWay(false);
          shareLive(...args);
        }}
        preset={goTo}
        way={onWay}
      />
      {sheetsUsed.maker && <StickerMaker file={stickerPhoto} onClose={() => setStickerPhoto(null)} onDone={(made) => void sendMadeSticker(made)} />}
      {sheetsUsed.gif && <GifMaker file={gifVideo} onClose={() => setGifVideo(null)} onDone={sendMadeGif} />}
      {sheetsUsed.pack && <StickerPackSheet open={packOpen} onClose={() => setPackOpen(false)} onSend={sendStickerPack} />}
      <AnimatePresence>
        {scanning && (
          <DocScanner
            key="scanner"
            onClose={() => setScanning(false)}
            onSend={(file) => {
              setScanning(false);
              onDocs([file]);
            }}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {editor && (
          <PhotoEditor
            keepOriginal={state.settings.fullQualityPhotos}
            initialQuality={state.settings.mediaQuality}
            key="editor"
            file={editor.file}
            initialCaption={editor.seed}
            initialViewOnce={editor.viewOnce}
            allowViewOnce={!broadcast}
            allowHome={!broadcast && chat.kind === "direct" && chat.memberIds.some((id) => id !== state.me.id)}
            motion
            ahead={broadcast ? undefined : sendAhead}
            onCancel={closeEditor}
            onError={editorError}
            onSend={(photo) => onEdited(photo, editor.seed)}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {clips[0] && (
          <VideoSend
            key={clips[0].id}
            file={clips[0].file}
            src={clips[0].src}
            allowViewOnce={!broadcast}
            viewOnceMax={VIEW_ONCE_MAX_BYTES}
            initialQuality={state.settings.mediaQuality}
            onTooBigForViewOnce={() => toast(t("errors.media.viewOnceTooBig", { mb: VIEW_ONCE_MAX_BYTES / 1024 / 1024 }))}
            onCancel={nextClip}
            gifMax={GIF_MAX_SECONDS}
            onSend={({ caption: words, viewOnce, quality, gif }) => {
              void sendVideo(clips[0].file, viewOnce, words, quality, gif);
              nextClip();
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ----- The photo tray -----

// One photo chosen for the tray: the file, a preview address made from it on this device, and its shape once the
// preview has loaded (4:3 until then).
export interface TrayPhoto {
  id: string;
  file: File;
  url: string;
  w: number;
  h: number;
  // A video: `url` is its still frame, and this is what goes with it.
  clip?: { still: Blob; seconds: number; thumb?: string };
}

// The photos in the message box, over the words: one large, as it will go (a tap opens the editor), or several in a row to
// swipe, with a tile at its end for more. Each grows into its place out of the corner the + was in.
function InlinePhotos({ items, max, hd, onHd, onAdd, onOpen, onMeasure, onRemove }: { items: TrayPhoto[]; max: number; hd: boolean; onHd: () => void; onAdd: () => void; onOpen: (p: TrayPhoto) => void; onMeasure: (id: string, w: number, h: number) => void; onRemove: (id: string) => void }) {
  const { t, dir } = useI18n();
  const count = items.length;
  const strip = useRef<HTMLDivElement>(null);
  const counted = useRef(count);
  useEffect(() => {
    if (strip.current && count > counted.current) strip.current.scrollTo({ left: strip.current.scrollWidth * (dir === "rtl" ? -1 : 1), behavior: "smooth" });
    counted.current = count;
  }, [count, dir]);
  const one = count === 1;
  return (
    <div data-photo-tray className="relative pb-1">
      <div ref={strip} className="no-scrollbar flex gap-1.5 overflow-x-auto" role="group" aria-label={t("thread.preview.photos", { count })}>
        <AnimatePresence initial mode="popLayout">
          {items.map((p, i) => (
            <motion.div
              key={p.id}
              layout="position"
              data-tray-id={p.id}
              initial={{ opacity: 0, scale: 0.25 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: "spring", visualDuration: 0.36, bounce: 0.16 }}
              style={{ transformOrigin: dir === "rtl" ? "100% 100%" : "0% 100%" }}
              className={cn("relative shrink-0 overflow-hidden rounded-[20px] glass-tile", one ? "w-full" : "h-[128px]")}
            >
              <button type="button" onClick={() => one && onOpen(p)} aria-label={t("thread.tray.photo", { index: i + 1, total: count })} className="block size-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  data-flight-source={i === 0 ? "solid" : undefined}
                  src={p.url}
                  alt=""
                  draggable={false}
                  onLoad={(e) => onMeasure(p.id, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
                  className={cn("block object-cover", one ? "h-[min(34dvh,300px)] w-full" : "h-full w-auto max-w-[190px] min-w-[84px]")}
                  style={one ? undefined : { aspectRatio: `${p.w} / ${p.h}` }}
                />
                {p.clip && (
                  <span data-tray-clip aria-hidden className="absolute start-1.5 bottom-1.5 flex items-center gap-1 rounded-[8px] bg-black/50 px-1.5 py-0.5 text-[12px] font-medium text-white tabular-nums" dir="ltr">
                    <Video size={12} strokeWidth={2} />
                    {`${Math.floor(p.clip.seconds / 60)}:${String(Math.max(1, Math.round(p.clip.seconds % 60))).padStart(2, "0")}`}
                  </span>
                )}
              </button>
              <button type="button" onClick={() => onRemove(p.id)} aria-label={t("thread.tray.remove")} className="hit-area absolute end-2 top-2 grid size-7 place-items-center rounded-full glass-clear text-white active:scale-90">
                <X size={16} strokeWidth={2.2} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        {!one && count < max && (
          <button type="button" data-tray-add onClick={onAdd} aria-label={t("thread.tray.add")} className="grid h-[128px] w-[72px] shrink-0 place-items-center rounded-[20px] glass-tile active:scale-[0.96]">
            <Plus size={24} strokeWidth={1.8} />
          </button>
        )}
      </div>
      <div className="absolute start-2 bottom-3 flex gap-1.5">
        <button type="button" onClick={onHd} aria-pressed={hd} aria-label="HD" className={cn("h-7 rounded-full px-2.5 text-[12px] font-bold active:scale-90", hd ? "metal-bright" : "glass-clear")}>
          HD
        </button>
        {one && (
          <button type="button" data-tray-add onClick={onAdd} aria-label={t("thread.tray.add")} className="grid size-7 place-items-center rounded-full glass-clear text-white active:scale-90">
            <Plus size={17} strokeWidth={2.2} />
          </button>
        )}
      </div>
    </div>
  );
}

// ----- Sharing contacts -----

const SHARE_MAX = 10;

// Choose people to share: your contacts in alphabetical order under their letters, then anyone on Parley who matches
// the search. Each row is a tick box; Send shares everyone ticked, each as their own contact card.
function ShareContactSheet({ open, onClose, onSend }: { open: boolean; onClose: () => void; onSend: (ids: Id[]) => void }) {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<User[]>([]);
  const { results, searching } = useDirectory(q);
  const needle = q.trim().toLowerCase();
  // Sorted only while the sheet is open: closed, it is drawn with the composer on every message, and its sliding away keeps the
  // list it last showed.
  const people = useMemo(() => {
    if (!open) return [];
    const collator = new Intl.Collator(locale, { sensitivity: "base" });
    return Object.values(state.users)
      .filter((u) => !u.isMe && !state.blocked.includes(u.id))
      .sort((a, b) => collator.compare(a.name, b.name));
  }, [open, state.users, state.blocked, locale]);
  const contacts = needle ? people.filter((u) => u.name.toLowerCase().includes(needle) || u.handle.toLowerCase().includes(needle) || (!!u.phone && u.phone.replace(/\D/g, "").includes(needle.replace(/\D/g, "") || "\u0000"))) : people;
  const others = results.filter((u) => !u.isMe && !state.users[u.id]);
  const nothing = contacts.length === 0 && others.length === 0;
  const ids = picked.map((u) => u.id);

  const toggle = (u: User) => setPicked((list) => (list.some((x) => x.id === u.id) ? list.filter((x) => x.id !== u.id) : list.length >= SHARE_MAX ? list : [...list, u]));
  const reset = () => {
    setQ("");
    setPicked([]);
  };
  const close = () => {
    onClose();
    reset();
  };

  // Under their first letter, while the whole list shows; a search shows one list.
  const groups: { letter: string; list: User[] }[] = [];
  for (const u of contacts) {
    const letter = needle ? "" : (u.name.trim()[0] ?? "#").toLocaleUpperCase(locale);
    const last = groups.at(-1);
    if (last && last.letter === letter) last.list.push(u);
    else groups.push({ letter, list: [u] });
  }

  const row = (u: User) => {
    const on = ids.includes(u.id);
    return (
      <li key={u.id}>
        <button
          type="button"
          role="checkbox"
          aria-checked={on}
          onClick={() => toggle(u)}
          className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]"
        >
          <Avatar name={u.name} hue={u.hue} photo={u.photo} size={44} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
            <span className="block truncate text-[13px] text-muted-foreground">
              <bdi dir="ltr">@{u.handle}</bdi>
            </span>
          </span>
          <PickMark on={on} size={24} />
        </button>
      </li>
    );
  };

  return (
    <Sheet open={open} onClose={close} title={t("thread.contactSheet.title")}>
      <div className="flex min-h-full flex-col">
        {/* The search sits straight under the title, on the sheet itself: no band of its own round it. */}
        <div className="px-5 pb-3">
          <SearchField value={q} onChange={setQ} placeholder={t("thread.contactSheet.search")} />
          <AnimatePresence initial={false}>
            {picked.length > 0 && (
              <Unfold key="picked" className="overflow-hidden">
                <ul role="list" className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pt-3">
                  {picked.map((u) => (
                    <li key={u.id} className="shrink-0">
                      <button type="button" onClick={() => toggle(u)} aria-label={t("thread.contactSheet.unpick", { name: u.name })} className="flex w-14 flex-col items-center gap-1">
                        <span className="relative">
                          <Avatar name={u.name} hue={u.hue} photo={u.photo} size={44} />
                          <span className="glass-strong absolute -end-1 -top-1 grid size-5 place-items-center rounded-full text-foreground">
                            <X size={11} strokeWidth={2.6} />
                          </span>
                        </span>
                        <span className="w-full truncate text-center text-[11.5px] text-muted-foreground">{u.name.split(" ")[0]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Unfold>
            )}
          </AnimatePresence>
        </div>

        <div className="flex-1 px-3 pb-3">
          {contacts.length > 0 && <h4 className="px-2 pt-1 pb-1 text-[12px] font-semibold text-muted-foreground">{t("thread.contactSheet.contacts")}</h4>}
          {groups.map((g) => (
            <section key={g.letter || "all"} aria-label={g.letter || undefined}>
              {g.letter && <h5 aria-hidden className="px-2 pt-2 pb-0.5 text-[12.5px] font-semibold text-muted-foreground/80">{g.letter}</h5>}
              <ul role="list" className="flex flex-col">{g.list.map(row)}</ul>
            </section>
          ))}
          {others.length > 0 && (
            <>
              <h4 className="px-2 pt-4 pb-1 text-[12px] font-semibold text-muted-foreground">{t("chats.new.onParley")}</h4>
              <ul role="list" className="flex flex-col">{others.map(row)}</ul>
            </>
          )}
          {searching && <p className="px-2 pt-3 text-[13px] text-muted-foreground">{t("common.searching")}</p>}
          {!searching && nothing && <p className="px-4 pt-8 pb-4 text-center text-[14px] leading-relaxed text-muted-foreground">{needle ? t("thread.contactSheet.noMatch") : t("thread.contactSheet.empty")}</p>}
        </div>

        <div className="sheet-bar">
          <Button
            className="w-full"
            disabled={picked.length === 0}
            onClick={() => {
              onSend(ids);
              reset();
            }}
          >
            {picked.length ? t("thread.contactSheet.send", { count: picked.length }) : t("thread.contactSheet.pick")}
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

function wave(n: number, seed: number): number[] {
  const out: number[] = [];
  let x = seed * 9301 + 49297;
  for (let i = 0; i < n; i++) {
    x = (x * 9301 + 49297) % 233280;
    out.push(0.2 + (x / 233280) * 0.8);
  }
  return out;
}
