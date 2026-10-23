"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Camera, ChevronDown, Clock3, Lock, Send, Smile, Video, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { DEFAULT_STATUS_BACKGROUND, STATUS_FONT_IDS, isLightStatus, statusBackground, statusTextStyle, type StatusFont } from "@/lib/look";
import { STATUS_VIDEO_MAX_SECONDS, STATUS_VIDEO_TYPES, THUMB_MAX_CHARS } from "@/lib/status";
import { failure, type Failure } from "@/lib/i18n/errors";
import type { Translate } from "@/lib/i18n";
import type { Id, Settings, Status } from "@/lib/types";
import { useApp } from "./provider";
import { fadeFast, fade, Sheet, spring, useLayer } from "./ui";
import { EmojiPanel, StatusPicker } from "./pickers";
import { PhotoEditor, type EditedPhoto, type PhotoEditorError } from "./photo-editor";
import { StatusPrivacy } from "./status-privacy";
import { videoPoster } from "./composer";
import { dataUrlToBlob, uploadBlob } from "./upload";
import { useI18n } from "./i18n";

// Writing a status update: a text update set on a background in one of five faces, a photo through the photo
// editor (crop and turn), or a short video. Photos and videos go up in the background: the composer closes at
// once and My status shows the upload, and a Retry if it stops (the pending store below).

const STATUS_TEXT_MAX = 700;
const CAPTION_MAX = 700;

// ----- Updates on their way up -----

export interface PendingStatus {
  key: Id;
  kind: "photo" | "video";
  // What My status shows meanwhile: the picture, or the clip's still frame.
  preview: string;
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

// ----- Reading a picked file -----

// A tiny JPEG of a picture for reply quotes, kept under the server's size limit.
async function makeThumb(src: string): Promise<string | undefined> {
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
}

// Reads a clip for a video update. A refusal is a code the screen shows; a clip over the limit still opens,
// so the composer can say so beside it.
export async function readVideo(file: File): Promise<{ ok: true; video: PickedVideo } | { ok: false; reason: "type" | "size" | "length" | "unreadable" }> {
  if (!STATUS_VIDEO_TYPES.includes(file.type)) return { ok: false, reason: "type" };
  if (file.size > 12 * 1024 * 1024) return { ok: false, reason: "size" };
  try {
    const frame = await videoPoster(file);
    const src = URL.createObjectURL(file);
    const duration = frame.duration > 0 ? frame.duration : await probeDuration(src).catch(() => 0);
    if (!duration) {
      URL.revokeObjectURL(src);
      return { ok: false, reason: "length" };
    }
    return { ok: true, video: { file, src, poster: frame.poster, w: frame.w, h: frame.h, duration } };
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
function AudienceChip({ light = false }: { light?: boolean }) {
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

// ----- The stage -----

// Full screen on a phone; on a computer a card the shape of a phone in the middle of a dark backdrop, the same
// card the viewer uses. Escape closes it, and focus stays inside while it's open.
function Stage({ label, background, onClose, children }: { label: string; background: string; onClose: () => void; children: ReactNode }) {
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
function StageButton({ label, onClick, pressed, light = false, children, className }: { label: string; onClick: () => void; pressed?: boolean; light?: boolean; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 active:scale-[0.92]",
        light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18] hover:bg-[#1d1b18]/[0.14] [--ring:rgb(29_27_24/0.6)]" : "glass-dark hover:bg-black/55 focus-light",
        pressed && (light ? "bg-[#1d1b18]/[0.18]" : "bg-white/25"),
        className,
      )}
    >
      {children}
    </button>
  );
}

// The round share button at the foot of a composer.
function ShareButton({ label, disabled, onClick, light = false }: { label: string; disabled?: boolean; onClick: () => void; light?: boolean }) {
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
      <Send size={21} strokeWidth={2} className="translate-x-[-1px] rtl:translate-x-[1px] rtl:-scale-x-100" />
    </motion.button>
  );
}

// ----- Text -----

export function TextComposer({ onClose, onMedia }: { onClose: () => void; onMedia: () => void }) {
  const { state, act, uid } = useApp();
  const { t } = useI18n();
  const [body, setBody] = useState("");
  const [bg, setBg] = useState<string>(DEFAULT_STATUS_BACKGROUND);
  const [font, setFont] = useState<StatusFont>("sans");
  const [flash, setFlash] = useState(0);
  const [emoji, setEmoji] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const light = isLightStatus(bg);
  const look = statusTextStyle(body || t("status.compose.placeholder"), font);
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
  }, [body, look.fontSize, font]);
  useEffect(() => {
    const id = requestAnimationFrame(() => taRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(0), 1100);
    return () => clearTimeout(id);
  }, [flash]);

  const nextFont = () => {
    setFont((f) => STATUS_FONT_IDS[(STATUS_FONT_IDS.indexOf(f) + 1) % STATUS_FONT_IDS.length]);
    setFlash(Date.now());
  };
  const insert = (e: string) => {
    const el = taRef.current;
    const start = el?.selectionStart ?? body.length;
    const end = el?.selectionEnd ?? body.length;
    const next = (body.slice(0, start) + e + body.slice(end)).slice(0, STATUS_TEXT_MAX);
    setBody(next);
    requestAnimationFrame(() => {
      el?.focus({ preventScroll: true });
      el?.setSelectionRange(start + e.length, start + e.length);
    });
  };
  const share = () => {
    const text = body.trim();
    if (!text) return;
    const meta: Status["meta"] = font !== "sans" ? { font } : undefined;
    act({ type: "addStatus", status: { id: uid(), userId: state.me.id, kind: "text", body: text, bg, createdAt: Date.now(), viewed: true, ...(meta ? { meta } : {}) } });
    onClose();
  };

  const ink = light ? "text-[#1d1b18]" : "text-white";
  return (
    <Stage label={t("status.newUpdate")} background={statusBackground(bg)} onClose={onClose}>
      <div className={cn("relative z-10 flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2", ink)}>
        <StageButton label={t("status.compose.close")} onClick={onClose} light={light}>
          <X size={20} />
        </StageButton>
        <span className="flex-1" />
        <StageButton label={t("status.compose.emoji")} pressed={emoji} onClick={() => setEmoji((v) => !v)} light={light}>
          <Smile size={20} strokeWidth={1.8} />
        </StageButton>
        <StageButton label={t("status.compose.font", { name: t(`status.font.${font}`) })} onClick={nextFont} light={light}>
          <span aria-hidden className="text-[17px] leading-none" style={{ fontFamily: statusTextStyle("Aa", font).fontFamily, fontWeight: statusTextStyle("Aa", font).fontWeight }}>
            Aa
          </span>
        </StageButton>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-7 py-4" onClick={() => taRef.current?.focus()}>
        <textarea
          ref={taRef}
          value={body}
          onChange={(e) => setBody(e.target.value.slice(0, STATUS_TEXT_MAX))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              share();
            }
          }}
          placeholder={t("status.compose.placeholder")}
          maxLength={STATUS_TEXT_MAX}
          dir="auto"
          rows={1}
          aria-label={t("status.compose.textLabel")}
          className={cn(
            "block w-full resize-none overflow-hidden bg-transparent text-center tracking-[-0.015em] outline-none [overflow-wrap:anywhere]",
            light ? "text-[#1d1b18] caret-[#1d1b18] placeholder:text-[#1d1b18]/40" : "text-white caret-white placeholder:text-white/50",
            !light && "drop-shadow-[0_2px_14px_rgb(0_0_0/0.22)]",
          )}
          style={{ fontFamily: look.fontFamily, fontWeight: look.fontWeight, fontSize: look.fontSize, lineHeight: look.lineHeight }}
        />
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
              {t(`status.font.${font}`)}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence initial={false}>
        {emoji && (
          <motion.div key="emoji" className="relative z-10 px-3 pb-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={spring}>
            <EmojiPanel onPick={insert} />
          </motion.div>
        )}
      </AnimatePresence>

      <div className={cn("relative z-10 flex flex-col gap-3 px-3 pb-[max(14px,env(safe-area-inset-bottom))]", ink)}>
        <StatusPicker value={bg} onChange={setBg} light={light} />
        <div className="flex items-center gap-2">
          <AudienceChip light={light} />
          <span className="flex-1" />
          <StageButton label={t("status.compose.photoOrVideo")} onClick={onMedia} light={light} className="size-12">
            <Camera size={20} strokeWidth={1.8} />
          </StageButton>
          <ShareButton label={t("status.compose.share")} disabled={!body.trim()} onClick={share} light={light} />
        </div>
      </div>
    </Stage>
  );
}

// ----- Photo -----

// The chat's photo editor, for a status: crop and turn, a caption, and the audience under it. The picture goes
// up after the editor has closed.
export function PhotoComposer({ file, onClose }: { file: File; onClose: () => void }) {
  const { state, act, uid, toast } = useApp();
  const { t, errorText } = useI18n();
  const onError = (problem: PhotoEditorError) => {
    toast(errorText(problem));
    onClose();
  };
  const onSend = (photo: EditedPhoto) => {
    onClose();
    const preview = URL.createObjectURL(photo.blob);
    const key = uid();
    entries.set(key, {
      item: { key, kind: "photo", preview, progress: 0, error: null },
      job: async (report) => {
        const id = uid();
        // Encrypted before it goes up (lib/e2e/media.ts): the key travels in the update's sealed content, to the people who may see it.
        const res = await uploadBlob(id, photo.blob, { onProgress: report, encrypt: true });
        if (!res.ok) return res;
        const meta: Status["meta"] = { w: photo.w, h: photo.h, caption: photo.caption.trim() || undefined, thumb: await makeThumb(preview) };
        return { ok: true, status: { id: uid(), userId: state.me.id, kind: "photo", body: `/media/${id}`, bg: "dusk", createdAt: Date.now(), viewed: true, meta } };
      },
      done: (status) => act({ type: "addStatus", status }),
      cleanup: () => URL.revokeObjectURL(preview),
    });
    publish();
    void run(key);
  };
  return (
    <PhotoEditor
      file={file}
      allowViewOnce={false}
      allowOriginal={false}
      sendLabel={t("status.compose.sharePhoto")}
      maxCaption={CAPTION_MAX}
      footer={<AudienceChip />}
      onCancel={onClose}
      onSend={onSend}
      onError={onError}
    />
  );
}

// ----- Video -----

export function VideoComposer({ video, onClose, onPickAnother }: { video: PickedVideo; onClose: () => void; onPickAnother: () => void }) {
  const { state, act, uid } = useApp();
  const { t, format: f } = useI18n();
  const [caption, setCaption] = useState("");
  const [sound, setSound] = useState(false);
  const tooLong = video.duration > STATUS_VIDEO_MAX_SECONDS + 0.5;
  const length = f.callDuration(Math.max(1, Math.round(video.duration)));

  const share = () => {
    if (tooLong) return;
    // The clip's address stays alive until the upload has finished: My status plays nothing from it, but a
    // retry reads the same file.
    const v = video;
    const key = uid();
    entries.set(key, {
      item: { key, kind: "video", preview: v.poster, progress: 0, error: null },
      job: async (report) => {
        const posterId = uid();
        const posterRes = await uploadBlob(posterId, await dataUrlToBlob(v.poster), { encrypt: true });
        if (!posterRes.ok) return posterRes;
        report(0.06);
        const id = uid();
        const res = await uploadBlob(id, v.file, { onProgress: (p) => report(0.06 + p * 0.94), encrypt: true });
        if (!res.ok) return res;
        const meta: Status["meta"] = {
          w: v.w,
          h: v.h,
          caption: caption.trim() || undefined,
          thumb: await makeThumb(v.poster),
          poster: `/media/${posterId}`,
          duration: Math.round(v.duration * 10) / 10,
        };
        return { ok: true, status: { id: uid(), userId: state.me.id, kind: "video", body: `/media/${id}`, bg: "dusk", createdAt: Date.now(), viewed: true, meta } };
      },
      done: (status) => act({ type: "addStatus", status }),
    });
    publish();
    void run(key);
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
        <span className={cn("glass-dark flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold tabular-nums", tooLong && "bg-[#9c330b]/70")}>
          {tooLong ? <Clock3 size={14} strokeWidth={2} /> : <Video size={14} strokeWidth={2} />}
          <span dir="ltr">{length}</span>
        </span>
        <StageButton label={sound ? t("status.story.mute") : t("status.story.unmute")} pressed={sound} onClick={() => setSound((v) => !v)}>
          {sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
        </StageButton>
      </div>

      <div className="relative flex-1" />

      <div className="relative z-10 flex flex-col gap-3 px-3 pb-[max(14px,env(safe-area-inset-bottom))] text-white">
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
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={CAPTION_MAX}
              placeholder={t("status.compose.captionPlaceholder")}
              aria-label={t("status.compose.caption")}
              dir="auto"
              className="glass-dark h-12 min-w-0 flex-1 rounded-full px-5 text-[15px] text-white outline-none placeholder:text-white/55 focus:bg-black/50"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  share();
                }
              }}
            />
            <ShareButton label={t("status.compose.shareVideo")} onClick={share} />
          </div>
        )}
        <div className="flex">
          <AudienceChip />
        </div>
      </div>
    </Stage>
  );
}
