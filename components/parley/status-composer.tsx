"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Camera, ChevronDown, Clock3, LayoutGrid, Link2, Lock, Mic, Repeat2, Send, Smile, Sticker, Video, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { DEFAULT_STATUS_BACKGROUND, STATUS_FONT_IDS, fitStatusText, isLightStatus, refitStatusText, statusBackground, statusFontsFor, statusTextStyle, type StatusFont } from "@/lib/look";
import { STATUS_VIDEO_MAX_BYTES, STATUS_VIDEO_MAX_SECONDS, STATUS_VIDEO_SOURCE_MAX_BYTES, STATUS_VIDEO_TYPES, THUMB_MAX_CHARS } from "@/lib/status";
import { failure, type Failure } from "@/lib/i18n/errors";
import { firstLink } from "@/lib/message-meta";
import { planVideo } from "@/lib/media/video-plan";
import { compressVideo } from "@/lib/media/video-compress";
import { statusLinkCard } from "@/lib/e2e/flow";
import type { Translate } from "@/lib/i18n";
import type { Id, LinkPreview, Settings, Status, StatusMeta } from "@/lib/types";
import { useApp } from "./provider";
import { fadeFast, fade, Sheet, spring, useLayer } from "./ui";
import { EmojiPanel, StatusPicker } from "./pickers";
import { PhotoEditor, type EditedPhoto, type PhotoEditorError } from "./photo-editor";
import { StatusPrivacy } from "./status-privacy";
import { videoPoster } from "./composer";
import { dataUrlToBlob, uploadBlob } from "./upload";
import { MentionButton, mentionsIn, sendMentionNotes, useMentionPicker, useMentionable } from "./status-mentions";
import { PlacedSticker, PollSticker, QuestionSticker, StickerSheet, wordsBeside, type StickerDraft } from "./status-stickers";
import { useI18n } from "./i18n";

// Writing a status update: a text update set on a background in one of five faces (with @mentions, a link's card, and a
// question or poll sticker), a photo through the photo editor (crop and turn), or a video of up to a minute, made smaller in
// the browser first. Voice updates and collages have composers of their own (status-voice.tsx, status-collage.tsx). Photos,
// videos, voice and collages go up in the background: the composer closes at once and My status shows the upload, and a Retry
// if it stops (the pending store below).

const STATUS_TEXT_MAX = 700;
const CAPTION_MAX = 700;

// ----- Updates on their way up -----

export interface PendingStatus {
  key: Id;
  kind: "photo" | "video" | "voice";
  // What My status shows meanwhile: the picture, or the clip's still frame. Empty for a voice update, which shows its colour.
  preview: string;
  // A voice update's background.
  bg?: string;
  // 0 to 1.
  progress: number;
  error: Failure | null;
}

type Job = (report: (fraction: number) => void) => Promise<{ ok: true; status: Status } | Failure>;
interface Entry {
  item: PendingStatus;
  job: Job;
  done: (status: Status) => void;
  cleanup?: () => void;
}

const entries = new Map<Id, Entry>();
const EMPTY: PendingStatus[] = [];
let list: PendingStatus[] = EMPTY;
const listeners = new Set<() => void>();
function publish() {
  list = entries.size ? [...entries.values()].map((e) => e.item) : EMPTY;
  for (const l of listeners) l();
}
function patch(key: Id, change: Partial<PendingStatus>) {
  const e = entries.get(key);
  if (!e) return;
  e.item = { ...e.item, ...change };
  publish();
}
async function run(key: Id) {
  const e = entries.get(key);
  if (!e) return;
  patch(key, { progress: 0, error: null });
  let res: Awaited<ReturnType<Job>>;
  try {
    res = await e.job((f) => patch(key, { progress: Math.min(1, Math.max(0, f)) }));
  } catch {
    res = failure("media.uploadFailed");
  }
  // Discarded while it was going up.
  if (entries.get(key) !== e) return;
  if (!res.ok) return patch(key, { error: res });
  entries.delete(key);
  publish();
  e.done(res.status);
  e.cleanup?.();
}

// Puts an update with files on its way: `job` uploads them and builds the update, `done` shares it.
export function shareInBackground(item: Omit<PendingStatus, "progress" | "error">, job: Job, done: (status: Status) => void, cleanup?: () => void) {
  entries.set(item.key, { item: { ...item, progress: 0, error: null }, job, done, cleanup });
  publish();
  void run(item.key);
}

export function retryStatus(key: Id) {
  void run(key);
}
export function discardStatus(key: Id) {
  const e = entries.get(key);
  if (!e) return;
  entries.delete(key);
  publish();
  e.cleanup?.();
}
export function usePendingStatuses(): PendingStatus[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => list,
    () => EMPTY,
  );
}

// Shares an update and sends each person it mentions their note (status-mentions.tsx), in that order.
export function useShareStatus() {
  const app = useApp();
  return (status: Status) => {
    app.act({ type: "addStatus", status });
    if (status.meta?.mentions?.length) void sendMentionNotes(app, status);
  };
}

// ----- Reading a picked file -----

// A tiny JPEG of a picture for reply quotes, kept under the server's size limit.
export async function makeThumb(src: string): Promise<string | undefined> {
  try {
    const img = new window.Image();
    img.src = src;
    await img.decode();
    for (const [side, quality] of [[96, 0.62], [64, 0.5]] as const) {
      const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL("image/jpeg", quality);
      if (url.length <= THUMB_MAX_CHARS) return url;
    }
  } catch {
    // No preview: the reply quote shows an icon instead.
  }
  return undefined;
}

// Some recordings don't say how long they are until the browser has looked at the end.
async function probeDuration(url: string): Promise<number> {
  const v = document.createElement("video");
  v.preload = "metadata";
  v.muted = true;
  v.src = url;
  await new Promise<void>((resolve, reject) => {
    v.onloadedmetadata = () => resolve();
    v.onerror = () => reject(new Error("unreadable"));
  });
  if (Number.isFinite(v.duration) && v.duration > 0) return v.duration;
  await new Promise<void>((resolve) => {
    const done = () => resolve();
    v.ondurationchange = done;
    window.setTimeout(done, 1500);
    v.currentTime = 1e101;
  });
  return Number.isFinite(v.duration) ? v.duration : 0;
}

export interface PickedVideo {
  file: File;
  // The clip itself (a blob: address, freed when the composer closes) and its still frame (a data: URL).
  src: string;
  poster: string;
  w: number;
  h: number;
  duration: number;
  // About how big it goes up, once made smaller (lib/media/video-plan.ts), and whether it is made smaller at all.
  bytes: number;
  compress: boolean;
}

// Reads a clip for a video update. A refusal is a code the screen shows; a clip over the length still opens, so the composer
// can say so beside it. A clip is made smaller before it goes up, so what counts is the size it will go up at.
export async function readVideo(file: File): Promise<{ ok: true; video: PickedVideo } | { ok: false; reason: "type" | "size" | "length" | "unreadable" }> {
  if (!STATUS_VIDEO_TYPES.includes(file.type)) return { ok: false, reason: "type" };
  if (file.size > STATUS_VIDEO_SOURCE_MAX_BYTES) return { ok: false, reason: "size" };
  try {
    const frame = await videoPoster(file);
    const src = URL.createObjectURL(file);
    const duration = frame.duration > 0 ? frame.duration : await probeDuration(src).catch(() => 0);
    if (!duration) {
      URL.revokeObjectURL(src);
      return { ok: false, reason: "length" };
    }
    const plan = planVideo({ bytes: file.size, seconds: duration, width: frame.w, height: frame.h }, "standard");
    if (plan.bytes > STATUS_VIDEO_MAX_BYTES && duration <= STATUS_VIDEO_MAX_SECONDS + 0.5) {
      URL.revokeObjectURL(src);
      return { ok: false, reason: "size" };
    }
    return { ok: true, video: { file, src, poster: frame.poster, w: frame.w, h: frame.h, duration, bytes: plan.bytes, compress: plan.compress } };
  } catch {
    return { ok: false, reason: "unreadable" };
  }
}

// ----- Who sees it -----

// Who an update goes to, in words, from the owner's status privacy choice.
function audienceText(s: Settings, t: Translate) {
  if (s.statusAudience === "except") return s.statusExcept.length ? t("status.audience.except", { count: s.statusExcept.length }) : t("status.audience.contacts");
  if (s.statusAudience === "only") return s.statusOnly.length ? t("status.audience.only", { count: s.statusOnly.length }) : t("status.audience.noOne");
  return t("status.audience.contacts");
}

// The audience chip at the foot of every composer. It opens the status privacy choice in a sheet over the
// composer, so what's been written stays.
export function AudienceChip({ light = false }: { light?: boolean }) {
  const { state } = useApp();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const who = audienceText(state.settings, t);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t("status.compose.audience", { audience: who })}
        className={cn(
          "inline-flex h-9 max-w-full min-w-0 items-center gap-1.5 rounded-full ps-3 pe-2.5 text-[13px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.97]",
          light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18] hover:bg-[#1d1b18]/[0.13]" : "glass-dark hover:bg-black/50",
        )}
      >
        <Lock size={13} strokeWidth={2} className="shrink-0 opacity-80" />
        <span className="truncate">{who}</span>
        <ChevronDown size={14} strokeWidth={2} className="shrink-0 opacity-70" />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("status.privacyButton")} layer="z-[80]">
        <div className="px-4 pt-1 pb-5">
          <StatusPrivacy inSheet layer="z-[90]" />
        </div>
      </Sheet>
    </>
  );
}

// "Reshared from Ada": the line a reshared update carries, on the composer and in the viewer.
export function ReshareLine({ name, light = false, className }: { name: string; light?: boolean; className?: string }) {
  const { t } = useI18n();
  return (
    <span className={cn("inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium", light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18]" : "glass-dark", className)} data-reshare-line>
      <Repeat2 size={13} strokeWidth={2.2} className="shrink-0" aria-hidden />
      <span className="truncate">{t("status.reshare.from", { name })}</span>
    </span>
  );
}

// ----- The stage -----

// Full screen on a phone; on a computer a card the shape of a phone in the middle of a dark backdrop, the same
// card the viewer uses. Escape closes it, and focus stays inside while it's open.
export function Stage({ label, background, onClose, children, stageRef }: { label: string; background: string; onClose: () => void; children: ReactNode; stageRef?: React.Ref<HTMLDivElement> }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayer(true, onClose, ref);
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className="fixed inset-0 z-[60] flex items-center justify-center outline-none md:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: fadeFast }}
      transition={fade}
    >
      <div aria-hidden className="absolute inset-0 bg-[#0b0b0a]/85 backdrop-blur-md" onClick={onClose} />
      <motion.div
        ref={stageRef}
        data-status-stage
        className="relative flex h-dvh w-full flex-col overflow-hidden md:h-[min(860px,92vh)] md:max-w-[440px] md:rounded-[30px] md:shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.08)]"
        style={{ background }}
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={spring}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

// A round control on the stage: a dark glass on pictures and dark backgrounds, a soft ink on the light ones.
export function StageButton({ label, onClick, pressed, light = false, children, className, disabled }: { label: string; onClick: () => void; pressed?: boolean; light?: boolean; children: ReactNode; className?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,transform,opacity] duration-150 active:scale-[0.92] disabled:opacity-40",
        light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18] hover:bg-[#1d1b18]/[0.14] [--ring:rgb(29_27_24/0.6)]" : "glass-dark hover:bg-black/55 focus-light",
        pressed && (light ? "bg-[#1d1b18]/[0.18]" : "bg-white/25"),
        className,
      )}
    >
      {children}
    </button>
  );
}

// The round share button at the foot of a composer. With `icon` it does something else first (records a voice update).
export function ShareButton({ label, disabled, onClick, light = false, icon }: { label: string; disabled?: boolean; onClick: () => void; light?: boolean; icon?: ReactNode }) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      animate={{ scale: disabled ? 0.92 : 1, opacity: disabled ? 0.45 : 1 }}
      transition={spring}
      className={cn("grid size-14 shrink-0 place-items-center rounded-full focus-light disabled:cursor-not-allowed", light ? "metal-ink" : "metal-bright")}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={icon ? "icon" : "send"} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring} className="grid place-items-center">
          {icon ?? <Send size={21} strokeWidth={2} className="translate-x-[-1px] rtl:translate-x-[1px] rtl:-scale-x-100" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

// The card's text area, for fitting words to it (lib/look.ts, fitStatusText): the card's width less the side margins, and a
// height in proportion, so the words break the same way in the composer, the viewer and on every phone of that width.
// On a short screen the words also fit the height there is (`room`).
export const STATUS_TEXT_INSET = 28;
export function textBox(cardWidth: number, room = Infinity) {
  const w = Math.max(120, cardWidth - STATUS_TEXT_INSET * 2);
  return { w, h: Math.max(120, Math.min(Math.round(w * 1.55), room)) };
}

// The size of an element, and how far down its positioned parent it starts, kept up to date. Fitted text is measured again
// once a face has loaded too.
export function useSize(ref: React.RefObject<HTMLElement | null>): { w: number; h: number; top: number } {
  const [size, setSize] = useState({ w: 0, h: 0, top: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () =>
      setSize((s) => (s.w === el.clientWidth && s.h === el.clientHeight && s.top === el.offsetTop ? s : { w: el.clientWidth, h: el.clientHeight, top: el.offsetTop }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}
export function useFontsTick(): number {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const again = () => {
      refitStatusText();
      setTick((n) => n + 1);
    };
    document.fonts?.addEventListener("loadingdone", again);
    return () => document.fonts?.removeEventListener("loadingdone", again);
  }, []);
  return tick;
}

// A link's card under the words: on the composer with a way to take it off, in the viewer as the way to open the link.
export function StatusLinkCard({ preview, light = false, onRemove, href = false }: { preview: LinkPreview; light?: boolean; onRemove?: () => void; href?: boolean }) {
  const { t } = useI18n();
  const body = (
    <>
      {preview.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview.image} alt="" loading="lazy" className="size-[52px] shrink-0 rounded-[12px] bg-black/10 object-cover" />
      ) : (
        <span className={cn("grid size-[52px] shrink-0 place-items-center rounded-[12px]", light ? "bg-[#1d1b18]/[0.08]" : "bg-white/12")}>
          <Link2 size={20} />
        </span>
      )}
      <span className="min-w-0 flex-1 text-start">
        {preview.site && <span className="block truncate text-[11.5px] font-medium opacity-70">{preview.site}</span>}
        <span dir="auto" className="line-clamp-2 text-[13.5px] leading-snug font-semibold">
          {preview.title}
        </span>
      </span>
    </>
  );
  const look = cn("flex w-full items-center gap-3 rounded-[18px] p-2 pe-3", light ? "bg-[#1d1b18]/[0.07] text-[#1d1b18]" : "glass-dark text-white");
  if (href) {
    return (
      <a href={preview.url} target="_blank" rel="noopener noreferrer" data-no-hold data-status-link onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} className={cn(look, "transition-transform active:scale-[0.98]")}>
        {body}
      </a>
    );
  }
  return (
    <div className={look} data-status-link>
      {body}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={t("status.compose.removeLink")} title={t("status.compose.removeLink")} className="hit-area relative -me-1 grid size-8 shrink-0 place-items-center rounded-full opacity-75 hover:opacity-100">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

// ----- Text -----

// What a text composer starts with: the update being reshared, words and look kept.
export interface TextStart {
  body: string;
  bg: string;
  font?: string;
  preview?: LinkPreview;
  reshare?: StatusMeta["reshare"];
}

export function TextComposer({ onClose, onMedia, onLayout, onVoice, start }: { onClose: () => void; onMedia: () => void; onLayout: () => void; onVoice: (bg: string) => void; start?: TextStart }) {
  const { state, uid } = useApp();
  const share = useShareStatus();
  const { t } = useI18n();
  const [body, setBody] = useState(start?.body ?? "");
  const [bg, setBg] = useState<string>(start?.bg ?? DEFAULT_STATUS_BACKGROUND);
  const [font, setFont] = useState<StatusFont>(STATUS_FONT_IDS.includes(start?.font as StatusFont) ? (start!.font as StatusFont) : "sans");
  // Words in an Indian script don't take the typewriter face, which has none of their letters: they cycle through the others.
  const faces = statusFontsFor(body);
  const face: StatusFont = faces.includes(font) ? font : "sans";
  const [flash, setFlash] = useState(0);
  const [emoji, setEmoji] = useState(false);
  const [sticker, setSticker] = useState<StickerDraft | null>(null);
  const [stickerOpen, setStickerOpen] = useState(false);
  const [stickerH, setStickerH] = useState(0);
  // The link's card: looked up a moment after the link is typed. `off` once taken off, for that link.
  const [card, setCard] = useState<{ url: string; preview: LinkPreview | null; off: boolean } | null>(start?.preview ? { url: start.preview.url, preview: start.preview, off: false } : null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stage = useSize(stageRef);
  const wordsRef = useRef<HTMLDivElement>(null);
  const area = useSize(wordsRef);
  const width = stage.w;
  const fontsTick = useFontsTick();
  const people = useMentionable(state.settings);
  const light = isLightStatus(bg);
  const shown = body || t("status.compose.placeholder");
  const look = statusTextStyle(shown, face);
  // The middle of the stage, between its top bar and its foot, is what the words have on a short screen; with a sticker,
  // the larger part of it the sticker leaves (the paddings below are in the words' area, which starts under the top bar).
  const room = sticker ? wordsBeside(sticker.sticker, stickerH, stage.h, area.top + 16, stage.h - area.top - area.h + 16) : null;
  const box = textBox(width, room ? room.h : stage.h - 224);
  // Measured against the fonts as they are now (useFontsTick runs this again once a face has loaded).
  void fontsTick;
  const size = width ? fitStatusText(shown, face, box.w, box.h) : look.fontSize;
  const picker = useMentionPicker({ value: body, people, inputRef: taRef, onPicked: (next) => setBody(next.slice(0, STATUS_TEXT_MAX)) });
  useLayer(emoji, () => setEmoji(false));

  // The words stay in the middle and the box grows with them, measured again once a face has loaded or the
  // width changes.
  useLayoutEffect(() => {
    const el = taRef.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "0px";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el.parentElement ?? el);
    document.fonts?.addEventListener("loadingdone", fit);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener("loadingdone", fit);
    };
  }, [body, size, face]);
  useEffect(() => {
    const id = requestAnimationFrame(() => taRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(0), 1100);
    return () => clearTimeout(id);
  }, [flash]);

  // A link's card is looked up once the typing pauses on it.
  const link = firstLink(body);
  useEffect(() => {
    if (!link || card?.url === link) return;
    const id = window.setTimeout(() => {
      setCard({ url: link, preview: null, off: false });
      void statusLinkCard(link).then((preview) => setCard((c) => (c && c.url === link ? { ...c, preview } : c)));
    }, 700);
    return () => clearTimeout(id);
  }, [link, card?.url]);
  const preview = link && card && card.url === link && !card.off ? card.preview : null;

  const nextFont = () => {
    setFont(faces[(faces.indexOf(face) + 1) % faces.length] ?? "sans");
    setFlash(Date.now());
  };

  const insert = (e: string) => {
    const el = taRef.current;
    const from = el?.selectionStart ?? body.length;
    const to = el?.selectionEnd ?? body.length;
    const next = (body.slice(0, from) + e + body.slice(to)).slice(0, STATUS_TEXT_MAX);
    setBody(next);
    requestAnimationFrame(() => {
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(from + e.length, from + e.length);
    });
  };
  const text = body.trim();
  const ready = !!text || !!sticker;
  const send = () => {
    if (!ready) return;
    const meta: StatusMeta = {};
    if (face !== "sans") meta.font = face;
    const mentions = mentionsIn(text, people);
    if (mentions.length) meta.mentions = mentions;
    if (sticker) {
      meta.sticker = sticker.sticker;
      if (sticker.pollKey) meta.pollKey = sticker.pollKey;
    }
    if (start?.reshare) meta.reshare = start.reshare;
    const status: Status = { id: uid(), userId: state.me.id, kind: "text", body: text, bg, createdAt: Date.now(), viewed: true };
    onClose();
    // A link whose card is still being looked up waits for it, a few seconds at most (statusLinkCard).
    const cardLink = firstLink(text);
    const known = cardLink && card?.url === cardLink ? card : null;
    const finish = (p: LinkPreview | null) => share({ ...status, ...(p ? { meta: { ...meta, preview: p } } : Object.keys(meta).length ? { meta } : {}) });
    if (!cardLink || known?.off) return finish(null);
    if (known?.preview) return finish(known.preview);
    void statusLinkCard(cardLink).then(finish, () => finish(null));
  };

  const ink = light ? "text-[#1d1b18]" : "text-white";
  const glow = !light && "drop-shadow-[0_2px_14px_rgb(0_0_0/0.22)]";
  return (
    <Stage label={t("status.newUpdate")} background={statusBackground(bg)} onClose={onClose} stageRef={stageRef}>
      <div className={cn("relative z-10 flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2", ink)}>
        <StageButton label={t("status.compose.close")} onClick={onClose} light={light}>
          <X size={20} />
        </StageButton>
        <span className="flex-1" />
        <MentionButton light={light} onClick={picker.startMention} disabled={picker.full || people.length === 0} />
        <StageButton label={sticker ? t("status.sticker.editTitle") : t("status.sticker.add")} pressed={!!sticker} onClick={() => setStickerOpen(true)} light={light}>
          <Sticker size={19} strokeWidth={1.8} />
        </StageButton>
        <StageButton label={t("status.compose.emoji")} pressed={emoji} onClick={() => setEmoji((v) => !v)} light={light}>
          <Smile size={20} strokeWidth={1.8} />
        </StageButton>
        <StageButton label={t("status.compose.font", { name: t(`status.font.${face}`) })} onClick={nextFont} light={light}>
          <span aria-hidden className="text-[17px] leading-none" style={{ fontFamily: statusTextStyle("Aa", face).fontFamily, fontWeight: statusTextStyle("Aa", face).fontWeight, fontStretch: statusTextStyle("Aa", face).fontStretch }}>
            Aa
          </span>
        </StageButton>
      </div>
      {start?.reshare && (
        <div className="relative z-10 flex justify-center px-3">
          <ReshareLine name={start.reshare.name} light={light} />
        </div>
      )}

      <div
        ref={wordsRef}
        className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto py-4"
        style={{ paddingInline: STATUS_TEXT_INSET, ...(room ? { paddingTop: Math.max(16, room.top - area.top), paddingBottom: Math.max(16, room.bottom - (stage.h - area.top - area.h)) } : {}) }}
        onClick={() => taRef.current?.focus()}
      >
        <textarea
          ref={taRef}
          value={body}
          onChange={(e) => {
            const value = e.target.value.slice(0, STATUS_TEXT_MAX);
            setBody(value);
            picker.detect(value, e.target.selectionStart);
          }}
          onSelect={(e) => picker.detect(e.currentTarget.value, e.currentTarget.selectionStart)}
          onKeyDown={(e) => {
            if (picker.onKeyDown(e)) return;
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={t("status.compose.placeholder")}
          maxLength={STATUS_TEXT_MAX}
          dir="auto"
          rows={1}
          aria-label={t("status.compose.textLabel")}
          {...picker.aria}
          className={cn(
            "block w-full resize-none overflow-hidden bg-transparent text-center tracking-[-0.015em] outline-none [overflow-wrap:anywhere]",
            light ? "text-[#1d1b18] caret-[#1d1b18] placeholder:text-[#1d1b18]/40" : "text-white caret-white placeholder:text-white/50",
            glow,
          )}
          style={{ fontFamily: look.fontFamily, fontWeight: look.fontWeight, fontStretch: look.fontStretch, fontSize: size, lineHeight: look.lineHeight }}
        />
        <AnimatePresence>
          {preview && (
            <motion.div key={preview.url} className="mt-5 w-full max-w-[320px]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={spring} onClick={(e) => e.stopPropagation()}>
              <StatusLinkCard preview={preview} light={light} onRemove={() => setCard((c) => (c ? { ...c, off: true } : c))} />
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {flash > 0 && (
            <motion.span
              key={flash}
              aria-live="polite"
              initial={{ opacity: 0, y: 6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4 }}
              transition={spring}
              className={cn("pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[12.5px] font-semibold", light ? "bg-[#1d1b18]/10 text-[#1d1b18]" : "glass-dark")}
            >
              {t(`status.font.${face}`)}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {sticker && (
        <PlacedSticker sticker={sticker.sticker} onMove={(x, y) => setSticker((d) => (d ? { ...d, sticker: { ...d.sticker, x, y } } : d))} onTap={() => setStickerOpen(true)} onHeight={setStickerH}>
          {sticker.sticker.kind === "question" ? <QuestionSticker prompt={sticker.sticker.prompt} mode="compose" /> : <PollSticker sticker={sticker.sticker} mode="compose" />}
        </PlacedSticker>
      )}

      <AnimatePresence initial={false}>
        {emoji && (
          <motion.div key="emoji" className="relative z-10 px-3 pb-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={spring}>
            <EmojiPanel onPick={insert} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* The people to mention open under the top bar, which a phone's keyboard never covers. */}
      {picker.open && <div className="absolute inset-x-3 top-[calc(max(12px,env(safe-area-inset-top))+56px)] z-20">{picker.list}</div>}

      <div className={cn("relative z-10 flex flex-col gap-3 px-3 pb-[max(14px,env(safe-area-inset-bottom))]", ink)}>
        <StatusPicker value={bg} onChange={setBg} light={light} />
        <div className="flex items-center gap-2">
          <AudienceChip light={light} />
          <span className="flex-1" />
          <StageButton label={t("status.collage.open")} onClick={onLayout} light={light} className="size-12">
            <LayoutGrid size={19} strokeWidth={1.8} />
          </StageButton>
          <StageButton label={t("status.compose.photoOrVideo")} onClick={onMedia} light={light} className="size-12">
            <Camera size={20} strokeWidth={1.8} />
          </StageButton>
          {ready ? (
            <ShareButton label={t("status.compose.share")} onClick={send} light={light} />
          ) : (
            <ShareButton label={t("status.voice.record")} onClick={() => onVoice(bg)} light={light} icon={<Mic size={22} strokeWidth={2} />} />
          )}
        </div>
      </div>

      <StickerSheet
        open={stickerOpen}
        onClose={() => setStickerOpen(false)}
        draft={sticker}
        onDone={(d) => {
          setSticker(d);
          setStickerOpen(false);
        }}
        onRemove={() => {
          setSticker(null);
          setStickerOpen(false);
        }}
      />
    </Stage>
  );
}

// ----- Photo -----

// The chat's photo editor, for a status: crop and turn, a caption (with @mentions), and the audience under it. The picture
// goes up after the editor has closed.
export function PhotoComposer({ file, onClose, reshare }: { file: File; onClose: () => void; reshare?: StatusMeta["reshare"] }) {
  const { state, uid, toast } = useApp();
  const share = useShareStatus();
  const { t, errorText } = useI18n();
  const people = useMentionable(state.settings);
  const onError = (problem: PhotoEditorError) => {
    toast(errorText(problem));
    onClose();
  };
  const onSend = (photo: EditedPhoto) => {
    onClose();
    const preview = URL.createObjectURL(photo.blob);
    const caption = photo.caption.trim();
    const mentions = mentionsIn(caption, people);
    shareInBackground(
      { key: uid(), kind: "photo", preview },
      async (report) => {
        const id = uid();
        // Encrypted before it goes up (lib/e2e/media.ts): the key travels in the update's sealed content, to the people who may see it.
        const res = await uploadBlob(id, photo.blob, { onProgress: report, encrypt: true });
        if (!res.ok) return res;
        const meta: StatusMeta = { w: photo.w, h: photo.h, caption: caption || undefined, thumb: await makeThumb(preview) };
        if (mentions.length) meta.mentions = mentions;
        if (reshare) meta.reshare = reshare;
        return { ok: true, status: { id: uid(), userId: state.me.id, kind: "photo", body: `/media/${id}`, bg: "dusk", createdAt: Date.now(), viewed: true, meta } };
      },
      share,
      () => URL.revokeObjectURL(preview),
    );
  };
  return (
    <PhotoEditor
      file={file}
      allowViewOnce={false}
      allowOriginal={false}
      sendLabel={t("status.compose.sharePhoto")}
      maxCaption={CAPTION_MAX}
      mentionPeople={people}
      footer={
        <div className="flex flex-wrap items-center gap-2">
          <AudienceChip />
          {reshare && <ReshareLine name={reshare.name} />}
        </div>
      }
      onCancel={onClose}
      onSend={onSend}
      onError={onError}
    />
  );
}

// ----- Video -----

// The clip plays as it will be shared, with a caption (and @mentions) under it. It is made smaller in the browser before it goes
// up, at standard quality as a video message is (lib/media/video-compress.ts), so a minute comes to about 9 MB.
export function VideoComposer({ video, onClose, onPickAnother, reshare }: { video: PickedVideo; onClose: () => void; onPickAnother: () => void; reshare?: StatusMeta["reshare"] }) {
  const { state, uid } = useApp();
  const share = useShareStatus();
  const { t, format: f } = useI18n();
  const [caption, setCaption] = useState("");
  const [sound, setSound] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const people = useMentionable(state.settings);
  const picker = useMentionPicker({ value: caption, people, inputRef, onPicked: (next) => setCaption(next.slice(0, CAPTION_MAX)) });
  const tooLong = video.duration > STATUS_VIDEO_MAX_SECONDS + 0.5;
  const length = f.callDuration(Math.max(1, Math.round(video.duration)));

  const send = () => {
    if (tooLong) return;
    // The clip's address stays alive until the upload has finished: My status plays nothing from it, but a
    // retry reads the same file.
    const v = video;
    const words = caption.trim();
    const mentions = mentionsIn(words, people);
    // Made smaller once; a Retry uploads what was made.
    let made: { blob: Blob; w: number; h: number } | null | undefined = v.compress ? undefined : null;
    shareInBackground(
      { key: uid(), kind: "video", preview: v.poster },
      async (report) => {
        // The first half of the ring while the clip is made smaller, the rest while it goes up.
        const prep = made === undefined ? 0.5 : 0;
        if (made === undefined) {
          const out = await compressVideo(v.file, "standard", { signal: new AbortController().signal, onProgress: (p) => report(p * prep) });
          made = out ? { blob: out.blob, w: out.width, h: out.height } : null;
        }
        const file = made?.blob ?? v.file;
        if (file.size > STATUS_VIDEO_MAX_BYTES) return failure("status.videoTooBig", { mb: STATUS_VIDEO_MAX_BYTES / 1024 / 1024 });
        const posterId = uid();
        const posterRes = await uploadBlob(posterId, await dataUrlToBlob(v.poster), { encrypt: true });
        if (!posterRes.ok) return posterRes;
        report(prep + (1 - prep) * 0.06);
        const id = uid();
        const res = await uploadBlob(id, file, { onProgress: (p) => report(prep + (1 - prep) * (0.06 + p * 0.94)), encrypt: true });
        if (!res.ok) return res;
        const meta: StatusMeta = {
          w: made?.w ?? v.w,
          h: made?.h ?? v.h,
          caption: words || undefined,
          thumb: await makeThumb(v.poster),
          poster: `/media/${posterId}`,
          duration: Math.round(v.duration * 10) / 10,
        };
        if (mentions.length) meta.mentions = mentions;
        if (reshare) meta.reshare = reshare;
        return { ok: true, status: { id: uid(), userId: state.me.id, kind: "video", body: `/media/${id}`, bg: "dusk", createdAt: Date.now(), viewed: true, meta } };
      },
      share,
    );
    onClose();
  };

  return (
    <Stage label={t("status.newUpdate")} background="#0b0b0a" onClose={onClose}>
      <video
        src={video.src}
        poster={video.poster}
        autoPlay
        muted={!sound}
        loop
        playsInline
        aria-label={t("status.compose.videoAlt")}
        className={cn("absolute inset-0 size-full object-contain transition-[filter,opacity] duration-300", tooLong && "opacity-60 blur-[2px]")}
      />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/55 to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/75 to-transparent" />

      <div className="relative z-10 flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2 text-white">
        <StageButton label={t("status.compose.close")} onClick={onClose}>
          <X size={20} />
        </StageButton>
        <span className="flex-1" />
        <span className={cn("glass-dark flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold tabular-nums", tooLong && "bg-[#9c330b]/70")} data-video-length>
          {tooLong ? <Clock3 size={14} strokeWidth={2} /> : <Video size={14} strokeWidth={2} />}
          <span dir="ltr">{length}</span>
        </span>
        <StageButton label={sound ? t("status.story.mute") : t("status.story.unmute")} pressed={sound} onClick={() => setSound((v) => !v)}>
          {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </StageButton>
      </div>

      <div className="relative flex-1" />

      <div className="relative z-10 flex flex-col gap-3 px-3 pb-[max(14px,env(safe-area-inset-bottom))] text-white">
        {picker.open && <div className="absolute inset-x-3 bottom-full mb-2">{picker.list}</div>}
        {tooLong ? (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring} role="alert" className="glass-dark mx-1 flex flex-col items-center gap-3 rounded-[24px] px-5 py-5 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-white/12">
              <Clock3 size={22} strokeWidth={1.8} />
            </span>
            <div>
              <p className="text-[16px] font-semibold">{t("status.compose.tooLongTitle", { length })}</p>
              <p className="mt-1 text-[13.5px] leading-snug text-white/75">{t("status.compose.tooLongText", { max: STATUS_VIDEO_MAX_SECONDS })}</p>
            </div>
            <button type="button" onClick={onPickAnother} className="metal-bright inline-flex h-10 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-transform active:scale-[0.97]">
              <Video size={16} strokeWidth={2} /> {t("status.compose.chooseAnother")}
            </button>
          </motion.div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              value={caption}
              onChange={(e) => {
                setCaption(e.target.value);
                picker.detect(e.target.value, e.target.selectionStart);
              }}
              maxLength={CAPTION_MAX}
              placeholder={t("status.compose.captionPlaceholder")}
              aria-label={t("status.compose.caption")}
              dir="auto"
              {...picker.aria}
              className="glass-dark h-12 min-w-0 flex-1 rounded-full px-5 text-[15px] text-white outline-none placeholder:text-white/55 focus:bg-black/50"
              onKeyDown={(e) => {
                if (picker.onKeyDown(e)) return;
                if (e.key === "Enter") {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <ShareButton label={t("status.compose.shareVideo")} onClick={send} />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <AudienceChip />
          {reshare && <ReshareLine name={reshare.name} />}
          {!tooLong && video.compress && (
            <span className="ms-auto text-[12px] text-white/60 tabular-nums" data-video-size>
              {t("status.compose.videoSmaller", { size: f.bytes(video.bytes) })}
            </span>
          )}
        </div>
      </div>
    </Stage>
  );
}
