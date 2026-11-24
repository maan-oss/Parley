"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, useIsPresent } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { CalendarClock, ChevronDown, Clock3, Link2, Lock, Music, Repeat2, Sticker, Volume2, VolumeX, X } from "lucide-react";
import { Send } from "./glyphs";
import { VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import { DEFAULT_STATUS_BACKGROUND, STATUS_COLOUR_HEXES, STATUS_FONT_IDS, fitStatusText, isLightStatus, refitStatusText, statusBackground, statusColourHex, statusEdges, statusFontsFor, statusTextStyle, type StatusFont } from "@/lib/look";
import { STATUS_DECOR_MAX, STATUS_MENTIONS_MAX, STATUS_VIDEO_MAX_BYTES, STATUS_VIDEO_MAX_SECONDS, STATUS_VIDEO_SOURCE_MAX_BYTES, STATUS_VIDEO_TYPES, THUMB_MAX_CHARS } from "@/lib/status";
import { failure } from "@/lib/i18n/errors";
import { postingChannels } from "@/app/channel-actions";
import { firstLink } from "@/lib/message-meta";
import { planVideo } from "@/lib/media/video-plan";
import { compressVideo } from "@/lib/media/video-compress";
import { statusLinkCard } from "@/lib/e2e/flow";
import type { Translate } from "@/lib/i18n";
import type { Id, LinkPreview, Settings, Status, StatusDecor, StatusMeta, StatusPlace, StatusSticker } from "@/lib/types";
import { useApp } from "./provider";
import { retryStatus, shareInBackground, usePendingStatuses, type PendingStatus } from "./status-pending";
import { DUR, EASE, fade, RadioMark, Sheet, spring, useLayer } from "./ui";
import { ColourButtonFace, ColourPanel, ColourPicker, PEN_SWATCHES, PanelSwitch, type Swatch } from "./colour-popover";
import { useStatusSwatches } from "./pickers";
import { EDIT_PLACE, EmojiArt, MentionSheet, MusicRecord, NameTag, PLACE_SCALE, PlaceLayer, StickerTray, cleanPlace, keepPlace, type PlacedItem, type TrayPick } from "./status-place";
import type { EditedPhoto, PhotoEditorError } from "./photo-editor";
import { CloseFriendsSheet, StatusPrivacy, closeFriendsLabel } from "./status-privacy";
import { SCHEDULED_EVENT, useScheduleWhen, useShareChoice } from "./status-share";
import { ScheduleStatusSheet, bookStatus } from "./status-schedule";
import { CloseMark } from "./status-bits";
import { videoPoster } from "./composer";
import { dataUrlToBlob, uploadBlob } from "./upload";

// The photo editor loads when a status photo is first being edited, so the status composer doesn't carry it.
const PhotoEditor = dynamic(() => import("./photo-editor").then((m) => m.PhotoEditor), { ssr: false });
import { mentionsIn, sendMentionNotes, useMentionPicker, useMentionable } from "./status-mentions";
import { PollSticker, QuestionSticker, STICKER_WIDTH, StickerSheet, type StickerDraft } from "./status-stickers";
import { useI18n } from "./i18n";
import { MusicChip, MusicSheet, uploadMusic, type MusicPick } from "./status-music";
import { VOICE_NOTE_SECONDS, VoiceNoteArt, VoiceNoteSheet, type VoiceNotePick } from "./status-voice-note";

// Writing a status update: a text update set on a background in one of five faces (with @mentions, a link's card, and a
// question or poll sticker), a photo through the photo editor (crop and turn), or a video of up to a minute, made smaller in
// the browser first. Voice updates and collages have composers of their own (status-voice.tsx, status-collage.tsx). A photo or
// video goes up in the background while its composer stays open with the progress; once it is shared the composer closes and
// the viewer opens on the new update, and if it stops the composer says so with a way to try again. Voice updates and collages
// close at once, and My status shows their upload (the pending store in status-pending.ts), with a Retry if it stops.

const STATUS_TEXT_MAX = 700;
const CAPTION_MAX = 700;

export { discardStatus, retryStatus, usePendingStatuses, shareInBackground } from "./status-pending";
export type { PendingStatus } from "./status-pending";

// Shares an update and sends each person it mentions their note (status-mentions.tsx), in that order. The composer's choices
// (status-share.tsx) go with it: a close friends update is marked for close friends, and one with a time picked is sealed and
// booked for then (status-schedule.tsx) instead of going now. Says which it was: "later" means it isn't on the status yet.
// The choices are read as the composer last drew, so an upload that finishes after the composer has closed keeps them.
export function useShareStatus() {
  const app = useApp();
  const { choice } = useShareChoice();
  const { t, errorText } = useI18n();
  const when = useScheduleWhen();
  return (status: Status): "now" | "later" => {
    const { circle, scope } = choice;
    const s: Status =
      (circle === "group" || circle === "channel") && scope ? { ...status, audience: circle, scope } : circle === "close" ? { ...status, audience: "close" } : status;
    const at = choice.at;
    if (at !== null) {
      void bookStatus(app, s, at)
        .catch(() => failure("sync.offline"))
        .then((res) => {
          if (!res.ok) return app.toast(errorText(res));
          app.toast(t("status.schedule.booked", { when: when(at) }));
          window.dispatchEvent(new Event(SCHEDULED_EVENT));
        });
      return "later";
    }
    app.act({ type: "addStatus", status: s });
    if (s.meta?.mentions?.length) void sendMentionNotes(app, s);
    return "now";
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

// The chips at the foot of every composer: who gets the update, and when it goes. Who opens a sheet with the two choices (the
// status privacy, or close friends), each with a way to change its people; when opens the date and time (status-schedule.tsx).
// Both sheets open over the composer, so what's been written stays, and both only set the composer's choice (status-share.tsx)
// until the update is shared.
export function AudienceChip({ light = false }: { light?: boolean }) {
  const { state } = useApp();
  const { t } = useI18n();
  const when = useScheduleWhen();
  const { choice, setChoice } = useShareChoice();
  const [open, setOpen] = useState<"who" | "when" | null>(null);
  const close = choice.circle === "close";
  const scoped = (choice.circle === "group" || choice.circle === "channel") && choice.scope !== null;
  const who = close ? t("status.close.title") : scoped && choice.label ? choice.label : audienceText(state.settings, t);
  const chip = cn(
    "inline-flex h-10 max-w-full min-w-0 items-center gap-1.5 rounded-full text-[13px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.96] hit-area relative",
    light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18] hover:bg-[#1d1b18]/[0.13]" : "glass-dark hover:bg-black/50",
  );
  return (
    <>
      <button type="button" onClick={() => setOpen("who")} aria-label={t("status.compose.audience", { audience: who })} data-audience={choice.circle} className={cn(chip, "shrink justify-start", close ? "ps-1.5 pe-2.5" : "ps-3 pe-2.5")}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span key={choice.circle} initial={{ opacity: 0, transform: "scale(0.6)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.6)" }} transition={spring} className="grid shrink-0 place-items-center">
            {close ? <CloseMark size={22} /> : <Lock size={13} strokeWidth={2} className="opacity-80" />}
          </motion.span>
        </AnimatePresence>
        <span className="truncate">{who}</span>
        <ChevronDown size={14} strokeWidth={2} className="shrink-0 opacity-70" />
      </button>
      {/* When: a round button until a time is picked, then the time, with a way to go back to sharing now. */}
      <AnimatePresence initial={false} mode="popLayout">
        {scoped ? null : choice.at === null ? (
          <motion.button
            key="now"
            type="button"
            onClick={() => setOpen("when")}
            aria-label={t("status.schedule.button")}
            title={t("status.schedule.button")}
            initial={{ opacity: 0, transform: "scale(0.9)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{ opacity: 0, transform: "scale(0.9)" }}
            transition={spring}
            className={cn(chip, "w-10 shrink-0 justify-center")}
            data-schedule-button
          >
            <CalendarClock size={16} strokeWidth={1.9} />
          </motion.button>
        ) : (
          <motion.span key="later" initial={{ opacity: 0, transform: "scale(0.9)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.9)" }} transition={spring} className={cn(chip, "gap-0 p-0")} data-scheduled-at={choice.at}>
            <button type="button" onClick={() => setOpen("when")} aria-label={t("status.schedule.set", { when: when(choice.at) })} className="hit-area relative inline-flex h-10 min-w-0 items-center gap-1.5 rounded-full ps-2.5 pe-1">
              <CalendarClock size={14} strokeWidth={2} className="shrink-0" />
              <span suppressHydrationWarning className="truncate tabular-nums">
                {when(choice.at, undefined, true)}
              </span>
            </button>
            <button type="button" onClick={() => setChoice({ at: null })} aria-label={t("status.schedule.clear")} title={t("status.schedule.clear")} className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full opacity-75 hover:opacity-100">
              <X size={14} strokeWidth={2.2} />
            </button>
          </motion.span>
        )}
      </AnimatePresence>
      {/* The chip is as wide as its words; the room after it keeps the buttons at the end. */}
      <span aria-hidden className="min-w-0 flex-1" />
      <AudienceSheet open={open === "who"} onClose={() => setOpen(null)} />
      <ScheduleStatusSheet open={open === "when"} onClose={() => setOpen(null)} />
    </>
  );
}

// One row of the audience sheet: the person's status privacy, their close friends, a group they are in, or a channel they run.
interface ShareOption {
  key: string;
  value: "rule" | "close" | "group" | "channel";
  scope: string | null;
  label: string;
  sub?: string;
  edit?: string;
  onEdit?: () => void;
}

// Who gets this update: the person's status privacy as it stands (with a way to change it), or their close friends (with a way to
// change the list). Picking one closes the sheet; picking close friends with nobody on the list opens the list first.
function AudienceSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state } = useApp();
  const { t, locale } = useI18n();
  const { choice, setChoice } = useShareChoice();
  const [inner, setInner] = useState<"privacy" | "close" | null>(null);
  // Set when the list was opened by picking close friends with nobody on it: once it has people, the update goes to them.
  const [toClose, setToClose] = useState(false);
  const s = state.settings;
  // The channels I run, asked for when the sheet opens. Groups are the ones I'm in, not locked away.
  const [channels, setChannels] = useState<{ id: string; name: string; hue: number }[]>([]);
  useEffect(() => {
    if (!open) return;
    let live = true;
    void postingChannels()
      .then((res) => {
        if (live && res.ok) setChannels(res.channels);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [open]);
  const groups = state.chats.filter((c) => c.kind === "group" && !c.locked && !c.archived && c.memberIds.includes(state.me.id));
  const options: ShareOption[] = [
    { key: "rule", value: "rule", scope: null, label: t("status.share.rule"), sub: audienceText(s, t), edit: t("status.audience.change"), onEdit: () => setInner("privacy") },
    { key: "close", value: "close", scope: null, label: t("status.close.title"), sub: closeFriendsLabel(s, state.users, t, locale), edit: t("status.close.editShort"), onEdit: () => setInner("close") },
    ...groups.map((g): ShareOption => ({ key: `group:${g.id}`, value: "group", scope: g.id, label: g.name })),
    ...channels.map((c): ShareOption => ({ key: `channel:${c.id}`, value: "channel", scope: c.id, label: c.name })),
  ];
  const pick = (o: ShareOption) => {
    if (o.value === "close" && s.statusClose.length === 0) {
      setToClose(true);
      setInner("close");
      return;
    }
    // A group's or channel's update is not booked for later, so picking one clears any time that was set.
    const was = choice.circle === o.value && choice.scope === o.scope;
    if (o.value === "group" || o.value === "channel") setChoice({ circle: o.value, scope: o.scope, label: o.label, at: null });
    else setChoice({ circle: o.value, scope: null, label: null });
    // The disc moves to the choice, and the sheet goes a moment later, so the pick is seen.
    if (was) onClose();
    else window.setTimeout(onClose, 260);
  };
  const radios = useId();
  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("status.share.whoTitle")} layer="z-[80]">
        <div className="flex flex-col px-4 pt-1 pb-5">
          <div role="radiogroup" aria-label={t("status.share.whoTitle")} className="divide-y divide-foreground/[0.07] overflow-hidden rounded-[20px] border border-foreground/[0.07] bg-foreground/[0.035]">
            {options.map((o) => {
              const on = choice.circle === o.value && choice.scope === o.scope;
              return (
                // The whole row is the choice, with its disc at the far end as every list of choices has it. Where the choice
                // has its own settings (who your contacts are, who your close friends are), a small button for them sits
                // under its line, inside the row, rather than crowding the disc.
                <div key={o.key} className="relative flex min-h-[64px] items-center gap-3.5 ps-4 pe-4 py-3 transition-colors hover:bg-foreground/[0.04]">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={o.sub ? `${o.label}, ${o.sub}` : o.label}
                    data-circle={o.value}
                    onClick={() => pick(o)}
                    className="focus-inset absolute inset-0 active:bg-foreground/[0.06]"
                  />
                  <span aria-hidden className="pointer-events-none shrink-0">
                    {o.value === "close" ? <CloseMark size={26} /> : <span className="grid size-[26px] place-items-center rounded-full bg-foreground/[0.07]"><Lock size={13} strokeWidth={2} /></span>}
                  </span>
                  <span className="pointer-events-none min-w-0 flex-1">
                    <span aria-hidden className="block text-[15.5px] leading-snug font-medium">{o.label}</span>
                    {o.sub && <span aria-hidden className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-muted-foreground">{o.sub}</span>}
                    {o.onEdit && o.edit ? (
                      <button type="button" onClick={o.onEdit} className="pointer-events-auto relative mt-2 inline-flex h-7 items-center rounded-full bg-foreground/[0.07] px-3 text-[12.5px] font-semibold transition-colors hover:bg-foreground/[0.12] active:scale-[0.97]">
                        {o.edit}
                      </button>
                    ) : null}
                  </span>
                  <span aria-hidden className="pointer-events-none shrink-0">
                    <RadioMark on={on} group={radios} fill={o.value === "close" ? "bg-(--close) text-(--close-ink)" : "metal"} />
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </Sheet>
      <Sheet open={inner === "privacy"} onClose={() => setInner(null)} title={t("status.privacyButton")} layer="z-[90]">
        <div className="px-4 pt-1 pb-5">
          <StatusPrivacy inSheet layer="z-[95]" />
        </div>
      </Sheet>
      <CloseFriendsSheet
        open={inner === "close"}
        layer="z-[90]"
        onClose={() => {
          setInner(null);
          setToClose(false);
        }}
        onDone={(ids) => {
          setInner(null);
          if (toClose && ids.length) {
            setChoice({ circle: "close" });
            onClose();
          }
          // An emptied list can't take an update: it goes to the status privacy instead.
          if (!ids.length && choice.circle === "close") setChoice({ circle: "rule" });
          setToClose(false);
        }}
      />
    </>
  );
}

// The colour panel of a text or voice update. On a text update it colours the background or the words (the switch at its head),
// each with the ready colours and the sliders to make any other; the words can be made see-through too. Everything changes on
// the card behind the panel as it is picked. `ink` null: the words' own colour, white or dark by the background.
export function StatusColours({ open, onClose, bg, onBg, ink, onInk, light }: { open: boolean; onClose: () => void; bg: string; onBg: (v: string) => void; ink?: string | null; onInk?: (v: string | null) => void; light: boolean }) {
  const { t } = useI18n();
  const backgrounds = useStatusSwatches();
  const [target, setTarget] = useState<"bg" | "ink">("bg");
  const words = !!onInk && target === "ink";
  const inks: Swatch[] = [
    { key: "auto", label: t("settings.appearance.themeAuto"), fill: "linear-gradient(135deg, #ffffff 0 50%, #1d1b18 50% 100%)", light: true },
    ...PEN_SWATCHES.map((s) => ({ key: s.value, label: t(`media.editor.color.${s.key}`), fill: s.value, light: s.key === "white" || s.key === "yellow" })),
  ];
  const title = onInk ? (words ? t("status.compose.mode.text") : t("thread.wallpaper.tabBackground")) : t("thread.wallpaper.tabBackground");
  return (
    <ColourPanel
      open={open}
      onClose={onClose}
      title={title}
      light={light}
      header={
        onInk ? (
          <PanelSwitch
            label={t("media.editor.colour")}
            light={light}
            value={target}
            onChange={setTarget}
            options={[
              { value: "bg", label: t("thread.wallpaper.tabBackground") },
              { value: "ink", label: t("status.compose.mode.text") },
            ]}
          />
        ) : undefined
      }
    >
      {words ? (
        <ColourPicker
          value={ink ?? "auto"}
          hex={ink ?? (light ? "#1d1b18" : "#ffffff")}
          presets={inks}
          onPreset={(k) => onInk?.(k === "auto" ? null : k)}
          onMix={(hex) => onInk?.(hex)}
          alpha
          light={light}
          label={title}
        />
      ) : (
        <ColourPicker value={bg} hex={statusColourHex(bg)} presets={backgrounds} onPreset={onBg} onMix={onBg} light={light} label={title} />
      )}
    </ColourPanel>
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
// How many stages are on screen. One opening while another is still there (Layout from the text composer, say) takes over
// in place: it is there at once, over the one going, so the page behind never shows through between them.
let stagesShown = 0;
// Whether a stage is on screen now: a composer that isn't a Stage (the photo editor) takes over in place too.
export const stageShowing = () => stagesShown > 0;
// A full-screen composer that isn't a Stage counts as one while it is up, so a stage taking over from it does so in place.
function useCountAsStage() {
  useLayoutEffect(() => {
    takeOver();
    // A stage drawn before the one it replaces (the text composer comes ahead of the voice one on the page) has its layout
    // run before that one is marked as going, so it looks again once this commit is done, still before anything is painted.
    queueMicrotask(takeOver);
    stagesShown += 1;
    return () => {
      stagesShown -= 1;
    };
  }, []);
}
// How a stage leaves. Closed, it sinks and fades, as it rose. Swapped for another composer (AnimatePresence's custom is
// true), it stays just as it is a moment longer, under the one taking its place (which may take a beat to load the first
// time), and then goes at once: the page behind never shows between them.
const SWAP_OUT = { opacity: 0, transition: { duration: 0, delay: 1.5 } };
// The stages on their way out after a swap. The one taking over hides them the moment it is on screen (takeOver).
const leaving = new Set<HTMLElement>();
function takeOver() {
  for (const el of leaving) el.style.visibility = "hidden";
  leaving.clear();
}
// Marks this stage as going once AnimatePresence has let go of it.
function useLeaving(ref: React.RefObject<HTMLElement | null>) {
  const present = useIsPresent();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (present) {
      // Called back before it had gone (Voice, then Text again at once): it shows again, and takes over from the one that
      // was taking its place, as a stage opening does.
      if (el.style.visibility === "hidden") {
        el.style.visibility = "";
        takeOver();
        queueMicrotask(takeOver);
      }
      return;
    }
    leaving.add(el);
    return () => {
      leaving.delete(el);
    };
  }, [present, ref]);
}
const stageOut = (swap?: boolean) => (swap ? SWAP_OUT : { opacity: 0, transition: { ...fade, delay: 0.04 } });
const cardOut = (swap?: boolean) => (swap ? SWAP_OUT : { opacity: 0, y: 34, scale: 0.97, transition: { duration: DUR.slow, ease: EASE } });

export function Stage({ label, background, onClose, children, stageRef }: { label: string; background: string; onClose: () => void; children: ReactNode; stageRef?: React.Ref<HTMLDivElement> }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayer(true, onClose, ref);
  const [handover] = useState(() => stagesShown > 0);
  useLeaving(ref);
  useLayoutEffect(() => {
    takeOver();
    // A stage drawn before the one it replaces (the text composer comes ahead of the voice one on the page) has its layout
    // run before that one is marked as going, so it looks again once this commit is done, still before anything is painted.
    queueMicrotask(takeOver);
    stagesShown += 1;
    return () => {
      stagesShown -= 1;
    };
  }, []);
  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className="fixed inset-0 z-[60] flex items-center justify-center outline-none md:p-6"
      initial={handover ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      variants={{ out: stageOut }}
      exit="out"
      transition={fade}
    >
      <div aria-hidden className="absolute inset-0 bg-[#0b0b0a]/90" onClick={onClose} />
      <motion.div
        ref={stageRef}
        data-status-stage
        className="relative flex h-dvh w-full flex-col overflow-hidden md:h-[86vh] md:w-[calc(86vh*9/16)] md:rounded-[28px] md:shadow-[0_40px_90px_-30px_rgb(0_0_0/0.8),0_0_0_1px_rgb(255_255_255/0.08)]"
        style={{ background }}
        initial={handover ? false : { opacity: 0, y: 28, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        variants={{ out: cardOut }}
        exit="out"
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

// The round share button at the foot of a composer. With `icon` it does something else first (records a voice update). With a
// time picked (status-share.tsx) it books the update instead, and says so: a calendar in place of the arrow.
export function ShareButton({ label, disabled, onClick, light = false, icon }: { label: string; disabled?: boolean; onClick: () => void; light?: boolean; icon?: ReactNode }) {
  const { t } = useI18n();
  const { choice } = useShareChoice();
  const later = !icon && choice.at !== null;
  const name = later ? t("status.schedule.shareLater") : label;
  const mark = later ? <CalendarClock size={22} strokeWidth={2} /> : icon;
  return (
    <motion.button
      type="button"
      aria-label={name}
      title={name}
      data-share-later={later ? "" : undefined}
      disabled={disabled}
      onClick={onClick}
      whileTap={{ scale: 0.92 }}
      animate={{ scale: disabled ? 0.92 : 1, opacity: disabled ? 0.45 : 1 }}
      transition={spring}
      className={cn("grid size-13 shrink-0 place-items-center rounded-full focus-light disabled:cursor-not-allowed", light ? "metal-ink" : "metal-bright")}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={later ? "later" : icon ? "icon" : "send"} initial={{ opacity: 0, transform: "scale(0.6)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.6)" }} transition={spring} className="grid place-items-center">
          {mark ?? <Send size={22} strokeWidth={2} className="rtl:-scale-x-100" />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

// The kinds of update, as an iPhone's camera names its modes: words under the share bar, the one you're in lit. Text and voice
// are made here; a photo, a video or a collage starts by picking from your files.
export function ModeBar({ mode, light, onText, onPhoto, onVoice, onCollage }: { mode: "text" | "voice"; light: boolean; onText?: () => void; onPhoto: () => void; onVoice?: () => void; onCollage: () => void }) {
  const { t } = useI18n();
  const items: { key: string; label: string; run?: () => void }[] = [
    { key: "text", label: t("status.compose.mode.text"), run: onText },
    { key: "photo", label: t("status.compose.mode.photo"), run: onPhoto },
    { key: "voice", label: t("status.compose.mode.voice"), run: onVoice },
    { key: "collage", label: t("status.compose.mode.collage"), run: onCollage },
  ];
  return (
    <div role="group" aria-label={t("status.compose.modes")} className="flex justify-center gap-0.5">
      {items.map(({ key, label, run }) => {
        const on = key === mode;
        return (
          <button
            key={key}
            type="button"
            aria-current={on ? "true" : undefined}
            disabled={!on && !run}
            onClick={(e) => {
              e.stopPropagation();
              if (!on) run?.();
            }}
            className={cn(
              "h-8 rounded-full px-3.5 text-[13px] font-semibold transition-[background-color,color,transform] duration-150 active:scale-[0.96]",
              on
                ? light
                  ? "bg-[#1d1b18] text-white"
                  : "bg-white text-[#1d1b18]"
                : light
                  ? "text-[#1d1b18]/60 hover:text-[#1d1b18]"
                  : "text-white/70 hover:text-white",
            )}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

// The card's text area, for fitting words to it (lib/look.ts, fitStatusText): the card's width less the side margins, and a
// height in proportion, so the words break the same way in the composer, the viewer and on every phone of that width.
// On a short screen the words also fit the height there is (`room`). The composer and the viewer fit the words on a card
// 360 wide (textBox(360, …)) and draw them grown to the card they are on (`grow`), with the margins grown the same, so the
// words break alike and keep their size to what is placed beside them on a phone and on a computer.
export const STATUS_TEXT_INSET = 56;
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

// The bars stepping aside while something is arranged on the card, and coming back: each control lifts away in turn and
// settles back on a spring, the top bar's going up and the foot's going down, rather than the whole bar blinking out.
const BARS = {
  shown: { transition: { staggerChildren: 0.04, delayChildren: 0.03 } },
  gone: { transition: { staggerChildren: 0.025, staggerDirection: -1 } },
};
const TOP_ITEM = {
  shown: { opacity: 1, y: 0, scale: 1, transition: spring },
  gone: { opacity: 0, y: -14, scale: 0.86, transition: { duration: 0.18, ease: EASE } },
};
const FOOT_ITEM = {
  shown: { opacity: 1, y: 0, scale: 1, transition: spring },
  gone: { opacity: 0, y: 18, scale: 0.94, transition: { duration: 0.18, ease: EASE } },
};

// ----- Text -----

// What a text composer starts with: the update being reshared, words and look kept.
export interface TextStart {
  body: string;
  bg: string;
  font?: string;
  preview?: LinkPreview;
  reshare?: StatusMeta["reshare"];
}

// Something put on the card, with the key the composer knows it by while it's being made.
type Decor = StatusDecor & { key: string };
const withoutKey = ({ key, ...d }: Decor): StatusDecor => (void key, d);
// The music's record starts near the top, over the words' space but clear of the bar.
const MUSIC_PLACE: StatusPlace = { x: 0.5, dy: -0.6 };

export function TextComposer({ onClose, onMedia, onLayout, onVoice, onPosted, start }: { onClose: () => void; onMedia: (draft: TextStart) => void; onLayout: () => void; onVoice: (bg: string) => void; onPosted?: (id: Id) => void; start?: TextStart }) {
  const { state, uid } = useApp();
  const share = useShareStatus();
  const later = useShareChoice().choice.at !== null;
  const { t } = useI18n();
  const [body, setBody] = useState(start?.body ?? "");
  const [bg, setBg] = useState<string>(start?.bg ?? DEFAULT_STATUS_BACKGROUND);
  const [font, setFont] = useState<StatusFont>(STATUS_FONT_IDS.includes(start?.font as StatusFont) ? (start!.font as StatusFont) : "sans");
  // Words in an Indian script don't take the typewriter face, which has none of their letters: they cycle through the others.
  const faces = statusFontsFor(body);
  const face: StatusFont = faces.includes(font) ? font : "sans";
  const [flash, setFlash] = useState(0);
  const [sticker, setSticker] = useState<StickerDraft | null>(null);
  const [stickerOpen, setStickerOpen] = useState(false);
  // Which of the two the sticker sheet opens on, when a tile in the tray opened it.
  const [stickerStart, setStickerStart] = useState<StatusSticker["kind"] | undefined>();
  // Music from the person's files and its sheet (status-music.tsx), and where its record sits on the card.
  const [music, setMusic] = useState<MusicPick | null>(null);
  const [musicAt, setMusicAt] = useState<StatusPlace>(MUSIC_PLACE);
  const [musicOpen, setMusicOpen] = useState(false);
  // Or a voice note in its place (status-voice-note.tsx): an update has one sound, and its record or capsule sits at musicAt.
  const [voice, setVoice] = useState<VoiceNotePick | null>(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  // Emoji and name tags put on the card (status-place.tsx), the one picked out, and whether one is being dragged.
  const [decor, setDecor] = useState<Decor[]>([]);
  const decorKey = useRef(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [moving, setMoving] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  // The link's card: looked up a moment after the link is typed. `off` once taken off, for that link.
  const [card, setCard] = useState<{ url: string; preview: LinkPreview | null; off: boolean } | null>(start?.preview ? { url: start.preview.url, preview: start.preview, off: false } : null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stage = useSize(stageRef);
  const width = stage.w;
  const fontsTick = useFontsTick();
  const people = useMentionable(state.settings);
  const light = isLightStatus(bg);
  const shown = body || t("status.compose.placeholder");
  const look = statusTextStyle(shown, face);
  // The words are fitted on a card 360 wide (textBox) and drawn at that size, grown with the card as everything put on it is
  // (status-place.tsx). They start in the middle, and can be moved, made bigger or smaller and turned like a sticker; while
  // they are being typed they come back to the middle, upright, at their own size.
  const grow = width ? width / 360 : 1;
  const box = textBox(360, (stage.h - 224) / grow);
  // Measured against the fonts as they are now (useFontsTick runs this again once a face has loaded).
  void fontsTick;
  const size = width ? fitStatusText(shown, face, box.w, box.h) : look.fontSize;
  const [wordsAt, setWordsAt] = useState<StatusPlace>(EDIT_PLACE);
  // The words' own colour, when one is picked (StatusColours); null is white, or dark on a light background.
  const [wordsInk, setWordsInk] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  // As wide as the longest line (a short line has a short ring round it when picked), up to the width the words break at.
  const mirrorRef = useRef<HTMLSpanElement>(null);
  const [lineW, setLineW] = useState(box.w);
  const picker = useMentionPicker({ value: body, people, inputRef: taRef, onPicked: (next) => setBody(next.slice(0, STATUS_TEXT_MAX)) });
  // The colours open in a panel over the card (ColourPanel), so the words stay where they are and the card changes behind it.
  const [colourOpen, setColourOpen] = useState(false);
  // How far the card's contents rise while the colour panel covers its foot: enough to bring the words clear of the panel,
  // never under the top bar. Measured from where the words are put, as the panel settles and changes height.
  const [lift, setLift] = useState(0);
  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    if (!colourOpen || !stageEl) {
      setLift(0);
      return;
    }
    let frame = 0;
    const measure = () => {
      const panel = stageEl.querySelector<HTMLElement>("[data-colour-panel]");
      const words = stageEl.querySelector<HTMLElement>('[data-placed="words"] > div');
      if (!panel || !words) return;
      const st = stageEl.getBoundingClientRect();
      const w = words.getBoundingClientRect();
      const shown = new DOMMatrixReadOnly(getComputedStyle(words.parentElement?.parentElement?.parentElement ?? words).transform).m42 || 0;
      const top = st.bottom - 8 - panel.offsetHeight;
      const need = w.bottom - shown + 20 - top;
      const room = w.top - shown - st.top - 76;
      setLift(Math.max(0, Math.min(need, room)));
    };
    frame = requestAnimationFrame(measure);
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    const panel = stageEl.querySelector<HTMLElement>("[data-colour-panel]");
    if (panel) ro.observe(panel);
    const id = window.setTimeout(() => {
      const p = stageEl.querySelector<HTMLElement>("[data-colour-panel]");
      if (p) ro.observe(p);
      measure();
    }, 60);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(id);
      ro.disconnect();
    };
  }, [colourOpen]);

  // The box grows with the words, measured again once a face has loaded or the width changes.
  useLayoutEffect(() => {
    const el = taRef.current;
    const m = mirrorRef.current;
    if (!el) return;
    const fit = () => {
      if (m) {
        const w = Math.min(box.w, Math.ceil(m.offsetWidth) + 6);
        setLineW((v) => (v === w ? v : w));
      }
      el.style.height = "0px";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    if (m) ro.observe(m);
    document.fonts?.addEventListener("loadingdone", fit);
    return () => {
      ro.disconnect();
      document.fonts?.removeEventListener("loadingdone", fit);
    };
  }, [body, size, face, box.w]);
  useEffect(() => {
    const id = requestAnimationFrame(() => taRef.current?.focus({ preventScroll: true }));
    // The photo editor's code, fetched now, so a photo picked from here opens in place at once, with no gap while it loads.
    const warm = window.setTimeout(() => void import("./photo-editor"), 400);
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(warm);
    };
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

  const text = body.trim();
  const named = mentionsIn(text, people);
  const tagged = new Set(decor.flatMap((d) => (d.kind === "mention" ? [d.id] : [])));
  const mentionOff = people.length === 0 || named.length + tagged.size >= STATUS_MENTIONS_MAX;

  // ----- What is put on the card -----
  // Where something new goes: right beside the words, above them or below, at the nearest spot clear of the words and of
  // what is on the card already. Close to the words is where it stays put on every screen (a computer's card is shorter
  // than a phone's). `w` and `h` are its size on a card 360 wide. When nothing that size fits beside the words, it goes in
  // the larger space, made as much smaller as it may be (`least`), and never under the composer's bars.
  const stickerH = (s: StatusSticker) => (s.kind === "poll" ? 112 + 52 * s.options.length : 160);
  const sizes = (skip?: string): { place: StatusPlace; w: number; h: number }[] => [
    ...decor.map((d) => ({ place: d as StatusPlace, w: d.kind === "emoji" ? 84 : 130, h: d.kind === "emoji" ? 84 : 42 })),
    ...(skip === "music" ? [] : music ? [{ place: musicAt, w: 236, h: 66 }] : voice ? [{ place: musicAt, w: 228, h: 56 }] : []),
    ...(sticker && skip !== "sticker" ? [{ place: sticker.sticker as StatusPlace, w: 280, h: stickerH(sticker.sticker) }] : []),
  ];
  // `skip`: the one being placed again, which doesn't count as in its own way.
  const spot = (w: number, h: number, least = 1, skip?: string): StatusPlace => {
    const st = stageRef.current?.getBoundingClientRect();
    const words = taRef.current?.getBoundingClientRect();
    if (!st?.height || !words) return { x: 0.5, dy: 0.5 };
    const W = st.width;
    const k = W / 360;
    const mid = st.height / 2;
    const [wide, tall] = [w * k, h * k];
    const gap = 22 * k;
    const top = words.top - st.top;
    const bottom = words.bottom - st.top;
    // Under the viewer's name row at the top (taller than the composer's bar), and over the composer's foot.
    const [ceil, floor] = [88, st.height - 132];
    const boxes = sizes(skip).map((q) => {
      const p = cleanPlace(q.place);
      return { x: p.x * W, y: mid + p.dy * W, w: q.w * p.s * k, h: q.h * p.s * k };
    });
    const clear = (x: number, y: number) => boxes.every((b) => Math.abs(x - b.x) * 2 >= wide + b.w + 6 * k || Math.abs(y - b.y) * 2 >= tall + b.h + 6 * k);
    const xs = wide > 0.5 * W ? [0.5] : [0.5, 0.25, 0.75, 0.16, 0.84];
    for (let r = 0; r < 5; r++) {
      for (const y of [top - gap - tall / 2 - r * (tall + 10 * k), bottom + gap + tall / 2 + r * (tall + 10 * k)]) {
        if (y - tall / 2 < ceil || y + tall / 2 > floor) continue;
        for (const x of xs) if (x * W - wide / 2 >= 8 && x * W + wide / 2 <= W - 8 && clear(x * W, y)) return { x, dy: (y - mid) / W };
      }
    }
    // Nothing clear: made as much smaller as it may be to fit above or below the words, at the place, in either space, that
    // covers the least of the words (which count double) and of what is there already.
    const overlap = (x: number, y: number, ww: number, hh: number) => {
      const cut = (b: { x: number; y: number; w: number; h: number }) => Math.max(0, Math.min(x + ww / 2, b.x + b.w / 2) - Math.max(x - ww / 2, b.x - b.w / 2)) * Math.max(0, Math.min(y + hh / 2, b.y + b.h / 2) - Math.max(y - hh / 2, b.y - b.h / 2));
      return cut({ x: W / 2, y: (top + bottom) / 2, w: words.width, h: bottom - top }) * 2 + boxes.reduce((sum, b) => sum + cut(b), 0);
    };
    let best = { cost: Infinity, x: 0.5, y: bottom + gap + tall / 2, size: 1 };
    for (const [a, b] of [
      [ceil, top - gap],
      [bottom + gap, floor],
    ]) {
      const size = Math.max(least, Math.min(1, (b - a) / tall));
      const [ww, t] = [wide * size, tall * size];
      const ys = t <= b - a ? [a + t / 2, (a + b) / 2, b - t / 2] : [a === ceil ? ceil + t / 2 : floor - t / 2];
      for (const y of ys)
        for (const x of xs) {
          if (x * W - ww / 2 < 8 || x * W + ww / 2 > W - 8) continue;
          const cost = overlap(x * W, y, ww, t) + Math.abs(y - (top + bottom) / 2) * 0.01;
          if (cost < best.cost) best = { cost, x, y, size };
        }
    }
    return { x: best.x, dy: (best.y - mid) / W, ...(best.size < 1 ? { s: Math.round(best.size * 1000) / 1000 } : {}) };
  };
  const addDecor = (d: StatusDecor) => {
    if (decor.length >= STATUS_DECOR_MAX) return;
    decorKey.current += 1;
    const key = `d${decorKey.current}`;
    setDecor((list) => [...list, { ...d, key }]);
  };
  const fromTray = (pick: TrayPick) => {
    setTrayOpen(false);
    if (pick.kind === "emoji") return addDecor({ kind: "emoji", e: pick.e, ...spot(84, 84, PLACE_SCALE.emoji.min) });
    if (pick.kind === "question" || pick.kind === "poll") {
      setStickerStart(pick.kind);
      setStickerOpen(true);
      return;
    }
    if (pick.kind === "music") return setMusicOpen(true);
    if (pick.kind === "voice") return setVoiceOpen(true);
    setTagOpen(true);
  };
  const placeOne = (key: string, p: StatusPlace) => {
    const at = { x: p.x, dy: p.dy, s: p.s, r: p.r };
    if (key === "words") return setWordsAt(at);
    if (key === "music") return setMusicAt(at);
    if (key === "sticker") return setSticker((d) => (d ? { ...d, sticker: { ...d.sticker, ...at } } : d));
    setDecor((list) => list.map((d) => (d.key === key ? { ...d, ...at } : d)));
  };
  const removeOne = (key: string) => {
    if (key === "words") {
      setBody("");
      setWordsAt(EDIT_PLACE);
    } else if (key === "music") {
      setMusic(null);
      setVoice(null);
      setMusicAt(MUSIC_PLACE);
    } else if (key === "sticker") setSticker(null);
    else setDecor((list) => list.filter((d) => d.key !== key));
  };
  // The one picked out comes to the front of the others.
  const pickOne = (key: string | null) => {
    setPicked(key);
    if (!key) return;
    setDecor((list) => {
      const i = list.findIndex((d) => d.key === key);
      return i < 0 || i === list.length - 1 ? list : [...list.slice(0, i), ...list.slice(i + 1), list[i]];
    });
  };
  const placed: PlacedItem[] = [];
  if (music) placed.push({ key: "music", place: musicAt, label: t("status.place.music", { title: music.title }), scale: PLACE_SCALE.music, onEdit: () => setMusicOpen(true), children: <MusicRecord title={music.title} /> });
  else if (voice) placed.push({ key: "music", place: musicAt, label: t("status.compose.mode.voice"), scale: PLACE_SCALE.music, onEdit: () => setVoiceOpen(true), children: <VoiceNoteArt wave={voice.wave} duration={voice.duration} /> });
  for (const d of decor) {
    if (d.kind === "emoji") placed.push({ key: d.key, place: d, label: d.e, scale: PLACE_SCALE.emoji, children: <EmojiArt e={d.e} /> });
    else placed.push({ key: d.key, place: d, label: `@${d.name}`, scale: PLACE_SCALE.mention, children: <NameTag name={d.name} hue={state.users[d.id]?.hue} photo={state.users[d.id]?.photo} /> });
  }
  if (sticker) {
    const s = sticker.sticker;
    placed.push({
      key: "sticker",
      place: s,
      label: s.kind === "question" ? t("status.place.question", { prompt: s.prompt }) : t("status.place.poll", { question: s.question }),
      scale: PLACE_SCALE.sticker,
      width: STICKER_WIDTH,
      onEdit: () => {
        setStickerStart(undefined);
        setStickerOpen(true);
      },
      children: s.kind === "question" ? <QuestionSticker prompt={s.prompt} mode="compose" /> : <PollSticker sticker={s} mode="compose" />,
    });
  }

  const ready = !!text || !!sticker || decor.length > 0 || !!music || !!voice;
  const send = () => {
    if (!ready) return;
    const meta: StatusMeta = {};
    if (face !== "sans") meta.font = face;
    // People with a name tag are mentioned as the ones named in the words are: each is sent a note.
    const mentions = [...named];
    for (const d of decor) if (d.kind === "mention" && !mentions.some((m) => m.id === d.id) && mentions.length < STATUS_MENTIONS_MAX) mentions.push({ id: d.id, name: d.name });
    if (mentions.length) meta.mentions = mentions;
    if (decor.length) meta.decor = decor.map(withoutKey);
    // Where the words were put, when they were moved, resized or turned from the middle.
    const wp = cleanPlace(wordsAt);
    if (text && (Math.abs(wp.x - 0.5) > 0.002 || Math.abs(wp.dy) > 0.002 || Math.abs(wp.s - 1) > 0.005 || Math.abs(wp.r) >= 0.5)) meta.words = keepPlace(wp);
    if (text && wordsInk) meta.ink = wordsInk;
    if (sticker) {
      meta.sticker = sticker.sticker;
      if (sticker.pollKey) meta.pollKey = sticker.pollKey;
    }
    if (start?.reshare) meta.reshare = start.reshare;
    const id = uid();
    const status: Status = { id, userId: state.me.id, kind: "text", body: text, bg, createdAt: Date.now(), viewed: true };
    if (music || voice) {
      // The music or the voice note goes up first (My status shows it on its way, with a Retry), then the update is shared
      // with it. A voice note is sealed before it goes up, as a voice update is.
      const pick = music;
      const note = voice;
      const at = musicAt;
      onClose();
      shareInBackground(
        { key: id, kind: "text", preview: "", bg },
        async (report) => {
          if (note) {
            const mid = uid();
            const res = await uploadBlob(mid, note.blob, { onProgress: report, encrypt: true });
            if (!res.ok) return res;
            const sound = { src: `/media/${mid}`, title: "", start: 0, dur: Math.max(1, Math.min(VOICE_NOTE_SECONDS, note.duration)), at, voice: true, wave: note.wave };
            return { ok: true, status: { ...status, meta: { ...meta, music: sound } } };
          }
          if (!pick) return failure("media.uploadFailed");
          const up = await uploadMusic(pick, report);
          if (!up.ok) return failure("media.uploadFailed");
          return { ok: true, status: { ...status, meta: { ...meta, music: { ...up.music, at } } } };
        },
        (s) => {
          if (share(s) === "now") onPosted?.(s.id);
        },
      );
      return;
    }
    onClose();
    // One booked for later isn't on the status yet, so there is nothing to open.
    if (!later) onPosted?.(id);
    // A link whose card is still being looked up waits for it, a few seconds at most (statusLinkCard).
    const cardLink = firstLink(text);
    const known = cardLink && card?.url === cardLink ? card : null;
    const finish = (p: LinkPreview | null) => share({ ...status, ...(p ? { meta: { ...meta, preview: p } } : Object.keys(meta).length ? { meta } : {}) });
    if (!cardLink || known?.off) return finish(null);
    if (known?.preview) return finish(known.preview);
    void statusLinkCard(cardLink).then(finish, () => finish(null));
  };

  // Typing: the words come to the middle with the caret at their end.
  const startTyping = () => {
    const el = taRef.current;
    if (!el) return;
    setPicked(null);
    el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  };
  const glow = !light && "drop-shadow-[0_2px_14px_rgb(0_0_0/0.22)]";
  const words = (
    <div className="flex flex-col items-center" style={{ width: preview ? Math.max(lineW, box.w) : undefined }}>
      <textarea
        ref={taRef}
        value={body}
        onChange={(e) => {
          const value = e.target.value.slice(0, STATUS_TEXT_MAX);
          setBody(value);
          picker.detect(value, e.target.selectionStart);
        }}
        onFocus={() => {
          setPicked(null);
          setColourOpen(false);
          setEditing(true);
        }}
        onBlur={() => setEditing(false)}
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
        // Until it's being typed, the words are picked up and moved like anything else on the card: a tap or a key
        // reaches the words through their handles (a second tap, Enter or the pencil).
        tabIndex={editing || !body ? 0 : -1}
        aria-label={t("status.compose.textLabel")}
        {...picker.aria}
        className={cn(
          "block resize-none overflow-hidden bg-transparent text-center tracking-[-0.015em] outline-none [overflow-wrap:anywhere]",
          !editing && "pointer-events-none",
          light ? "text-[#1d1b18] caret-[#1d1b18] placeholder:text-[#1d1b18]/40" : "text-white caret-white placeholder:text-white/50",
          glow,
        )}
        style={{ width: lineW, fontFamily: look.fontFamily, fontWeight: look.fontWeight, fontStretch: look.fontStretch, fontSize: size, lineHeight: look.lineHeight, ...(wordsInk ? { color: wordsInk, caretColor: wordsInk } : {}) }}
      />
      <span
        ref={mirrorRef}
        aria-hidden
        className="pointer-events-none invisible absolute top-0 left-0 w-max text-center tracking-[-0.015em] whitespace-pre-wrap [overflow-wrap:anywhere]"
        style={{ maxWidth: box.w, fontFamily: look.fontFamily, fontWeight: look.fontWeight, fontStretch: look.fontStretch, fontSize: size, lineHeight: look.lineHeight }}
      >
        {shown}
      </span>
      <AnimatePresence>
        {preview && (
          <motion.div key={preview.url} className="mt-5 w-full" initial={{ opacity: 0, transform: "translateY(8px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(6px)" }} transition={spring} onPointerDown={(e) => editing && e.stopPropagation()}>
            <StatusLinkCard preview={preview} light={light} onRemove={() => setCard((c) => (c ? { ...c, off: true } : c))} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
  const wordsItem: PlacedItem = {
    key: "words",
    place: wordsAt,
    label: t("status.compose.textLabel"),
    scale: PLACE_SCALE.words,
    editing,
    editPlace: EDIT_PLACE,
    passThrough: !body && !editing,
    still: true,
    onEdit: startTyping,
    children: words,
  };
  const items: PlacedItem[] = [wordsItem, ...placed];

  const ink = light ? "text-[#1d1b18]" : "text-white";
  // While something is picked out or dragged, the bars step aside: the whole card is there to arrange it on, from the very
  // top to the very foot, and the bin has the foot to itself. A tap on the card (or Escape) lets it go, and they come back.
  const arranging = picked !== null || moving;
  // The colour panel rises over the foot, which steps aside for it the same way.
  const footGone = arranging || colourOpen;
  const edges = statusEdges(bg);
  return (
    <Stage label={t("status.newUpdate")} background={statusBackground(bg)} onClose={onClose} stageRef={stageRef}>
      {/* The bar: close at the start; at the end the three things that change how the update looks — the face, the colour,
          and stickers — side by side, as an iPhone keeps them. */}
      {/* Where something put on the card goes under the bars, the card's own colour deepens softly behind them, so the bars
          read clearly over it without hiding it; only the last strip at the foot, where the kinds of update are written with
          nothing behind them, is frosted too. Words moved to the top stay sharp. On the bare card it shows nothing. It goes
          with the bars while something is arranged. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[10] h-[92px]"
        initial={false}
        animate={{ opacity: arranging ? 0 : 1 }}
        transition={{ duration: 0.28, ease: EASE }}
        style={{ background: `linear-gradient(to bottom, color-mix(in oklab, ${edges.top} 50%, transparent), transparent)` }}
        data-edge="top"
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[10] h-[168px]"
        initial={false}
        animate={{ opacity: footGone ? 0 : 1 }}
        transition={{ duration: 0.28, ease: EASE }}
        style={{ background: `linear-gradient(to top, color-mix(in oklab, ${edges.bottom} 62%, transparent) 0%, color-mix(in oklab, ${edges.bottom} 45%, transparent) 38%, transparent 100%)` }}
        data-edge="bottom"
      >
        <span
          className="absolute inset-x-0 bottom-0 h-[78px] backdrop-blur-[6px]"
          style={{ maskImage: "linear-gradient(to top, #000 40%, transparent)", WebkitMaskImage: "linear-gradient(to top, #000 40%, transparent)" }}
        />
      </motion.div>
      <motion.div
        initial={false}
        animate={arranging ? "gone" : "shown"}
        variants={BARS}
        inert={arranging || undefined}
        className={cn("relative z-20 flex items-center gap-2 px-3 pt-[max(12px,env(safe-area-inset-top))] pb-2", ink, arranging && "pointer-events-none")}
      >
        <motion.span variants={TOP_ITEM} className="flex">
          <StageButton label={t("status.compose.close")} onClick={onClose} light={light}>
            <X size={20} />
          </StageButton>
        </motion.span>
        <span className="min-w-0 flex-1" />
        <div role="toolbar" aria-label={t("status.compose.tools")} className="flex items-center gap-2">
          <motion.span variants={TOP_ITEM} className="flex">
            <StageButton label={t("status.compose.font", { name: t(`status.font.${face}`) })} onClick={nextFont} light={light}>
              <span aria-hidden className="text-[17px] leading-none" style={{ fontFamily: statusTextStyle("Aa", face).fontFamily, fontWeight: statusTextStyle("Aa", face).fontWeight, fontStretch: statusTextStyle("Aa", face).fontStretch }}>
                Aa
              </span>
            </StageButton>
          </motion.span>
          <motion.span variants={TOP_ITEM} className="flex" data-colour-toggle>
            <StageButton label={t("status.compose.backgrounds")} pressed={colourOpen} onClick={() => setColourOpen((v) => !v)} light={light}>
              <ColourButtonFace colour={statusColourHex(bg)} all={STATUS_COLOUR_HEXES} light={light} />
            </StageButton>
          </motion.span>
          <motion.span variants={TOP_ITEM} className="flex">
            <StageButton
              label={t("thread.emoji.stickers")}
              pressed={trayOpen}
              onClick={() => {
                setPicked(null);
                setColourOpen(false);
                setTrayOpen(true);
              }}
              light={light}
            >
              <Sticker size={20} strokeWidth={1.8} />
            </StageButton>
          </motion.span>
        </div>
      </motion.div>
      <StatusColours open={colourOpen} onClose={() => setColourOpen(false)} bg={bg} onBg={setBg} ink={wordsInk} onInk={setWordsInk} light={light} />
      {start?.reshare && (
        <div className="relative z-10 flex justify-center px-3">
          <ReshareLine name={start.reshare.name} light={light} />
        </div>
      )}

      {/* The card itself: a tap on it ends the typing, lets go of what is picked out, or starts the typing again. */}
      <div
        aria-hidden
        className="absolute inset-0"
        onPointerDown={(e) => {
          // Kept from taking the focus, so a tap while typing can end it (below) rather than the textarea losing it first.
          if (editing) e.preventDefault();
        }}
        onClick={() => {
          setColourOpen(false);
          if (picked) return setPicked(null);
          if (editing) return taRef.current?.blur();
          startTyping();
        }}
      />
      <AnimatePresence>
        {flash > 0 && (
          <motion.span
            key={flash}
            aria-live="polite"
            initial={{ opacity: 0, transform: "translateY(6px) scale(0.94)" }}
            animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            exit={{ opacity: 0, transform: "translateY(-4px) scale(1)" }}
            transition={spring}
            className={cn("pointer-events-none absolute top-[calc(max(12px,env(safe-area-inset-top))+60px)] left-1/2 z-20 -translate-x-1/2 rounded-full px-3 py-1 text-[12.5px] font-semibold", light ? "bg-[#1d1b18]/10 text-[#1d1b18]" : "glass-dark")}
          >
            {t(`status.font.${face}`)}
          </motion.span>
        )}
      </AnimatePresence>


      <span aria-hidden className="min-h-0 flex-1" />

      {/* With the colour panel up, what is on the card rises just enough to be seen above it. */}
      <motion.div className="pointer-events-none absolute inset-0 z-[9] [&>*]:pointer-events-none" initial={false} animate={{ y: -lift }} transition={spring}>
        <PlaceLayer items={items} picked={picked} onPick={pickOne} onPlace={placeOne} onRemove={removeOne} onMoving={setMoving} light={light} />
      </motion.div>

      {/* The people to mention open under the top bar, which a phone's keyboard never covers. */}
      {picker.open && <div className="absolute inset-x-3 top-[calc(max(12px,env(safe-area-inset-top))+56px)] z-20">{picker.list}</div>}

      <motion.div
        initial={false}
        animate={footGone ? "gone" : "shown"}
        variants={BARS}
        inert={footGone || undefined}
        className={cn("relative z-[11] flex flex-col gap-3 px-3 pb-[max(12px,env(safe-area-inset-bottom))]", ink, footGone && "pointer-events-none")}
      >
        <motion.div variants={FOOT_ITEM} className="flex items-center gap-2">
          <AudienceChip light={light} />
          <ShareButton label={t("status.compose.share")} onClick={send} disabled={!ready} light={light} />
        </motion.div>
        <motion.div variants={FOOT_ITEM}>
          <ModeBar mode="text" light={light} onPhoto={() => onMedia({ body, bg, font: face, reshare: start?.reshare })} onVoice={() => onVoice(bg)} onCollage={onLayout} />
        </motion.div>
      </motion.div>

      <StickerTray open={trayOpen} onClose={() => setTrayOpen(false)} bg={bg} me={state.me} onPick={fromTray} mentionOff={mentionOff} />
      <MentionSheet
        open={tagOpen}
        onClose={() => setTagOpen(false)}
        people={people}
        taken={new Set([...tagged, ...named.map((m) => m.id)])}
        onPick={(u) => {
          setTagOpen(false);
          addDecor({ kind: "mention", id: u.id, name: u.name, ...spot(130, 42, PLACE_SCALE.mention.min) });
        }}
      />
      <StickerSheet
        open={stickerOpen}
        onClose={() => setStickerOpen(false)}
        draft={sticker}
        start={stickerStart}
        onDone={(d) => {
          // A new sticker goes clear of the words; one changed stays where it was put, unless it is now a different kind
          // or much taller (a question made a poll of four), when it finds its place again.
          const s = d.sticker;
          const grew = !!sticker && (sticker.sticker.kind !== s.kind || stickerH(s) > stickerH(sticker.sticker) * 1.2);
          const at = sticker && !grew ? null : spot(280, stickerH(s), PLACE_SCALE.sticker.min, "sticker");
          setSticker(at ? { ...d, sticker: { ...s, ...at } } : d);
          setStickerOpen(false);
          // Done with it: it is let go, and the bars come back.
          setPicked(null);
        }}
        onRemove={() => {
          setSticker(null);
          setStickerOpen(false);
        }}
      />
      <VoiceNoteSheet
        open={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        initial={voice}
        onDone={(note) => {
          if (!music && !voice) setMusicAt(spot(228, 56, PLACE_SCALE.music.min));
          setMusic(null);
          setVoice(note);
          setVoiceOpen(false);
          setPicked(null);
        }}
      />
      <MusicSheet
        open={musicOpen}
        initial={music}
        onClose={() => setMusicOpen(false)}
        onDone={(pick) => {
          if (!music && !voice) setMusicAt(spot(236, 66, PLACE_SCALE.music.min));
          setVoice(null);
          setMusic(pick);
          setMusicOpen(false);
          setPicked(null);
        }}
      />
    </Stage>
  );
}

// ----- While it goes up -----

// Whether the composer is still on screen, for an upload that finishes after it has been closed.
function useAlive() {
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  return alive;
}

// A picture or clip going up, shown in the composer: its progress, or if it stopped, what went wrong with a way to try again. It
// reads the pending store itself, so the progress doesn't redraw the composer around it. Nothing shows once the update is shared.
function Sharing({ sentKey, onClose }: { sentKey: Id; onClose: () => void }) {
  const pending = usePendingStatuses();
  const { t, errorText } = useI18n();
  const item: PendingStatus | undefined = pending.find((p) => p.key === sentKey);
  if (!item) return null;
  if (item.error) {
    return (
      <motion.div role="alert" initial={{ opacity: 0, transform: "translateY(12px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring} className="glass-dark flex flex-col gap-4 rounded-[24px] p-4 text-white">
        <div>
          <p className="text-[15px] font-semibold">{t("status.compose.failed")}</p>
          <p className="mt-1 text-[13px] leading-snug text-white/75">{errorText(item.error)}</p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button type="button" onClick={onClose} className="glass-dark h-11 rounded-full text-[14px] font-semibold transition-colors hover:bg-black/55 focus-light">
            {t("common.close")}
          </button>
          <button type="button" onClick={() => retryStatus(item.key)} className="metal-bright h-11 rounded-full text-[14px] font-semibold transition-transform active:scale-[0.96] focus-light">
            {t("common.tryAgain")}
          </button>
        </div>
      </motion.div>
    );
  }
  return (
    <motion.div role="status" aria-live="polite" initial={{ opacity: 0, transform: "translateY(12px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring} className="glass-dark flex flex-col gap-3 rounded-[24px] px-5 py-4 text-white">
      <p className="text-[14.5px] font-semibold">{t("status.compose.sharing")}</p>
      <div role="progressbar" aria-label={t("status.compose.sharing")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(item.progress * 100)} className="h-1.5 overflow-hidden rounded-full bg-white/20">
        <span className="block h-full origin-left rounded-full bg-white transition-transform duration-300 rtl:origin-right" style={{ transform: `scaleX(${item.progress})` }} />
      </div>
    </motion.div>
  );
}

// ----- Photo -----

// The chat's photo editor, for a status: crop and turn, a caption (with @mentions), and the audience under it. The picture goes
// up in the background while the composer stays open over the editor; once it is shared the composer closes and the viewer opens
// on it (onPosted). If it stops, the composer shows why, with a way to try again.
export function PhotoComposer({ file, onClose, onPosted, reshare, caption: startCaption = "" }: { file: File; onClose: (sent?: boolean) => void; onPosted?: (id: Id) => void; reshare?: StatusMeta["reshare"]; caption?: string }) {
  const { state, uid, toast } = useApp();
  // Opened from another composer (a photo picked in the text one): there at once, in its place.
  const [instant] = useState(stageShowing);
  useCountAsStage();
  const share = useShareStatus();
  const { t, errorText } = useI18n();
  const people = useMentionable(state.settings);
  const [sentKey, setSentKey] = useState<Id | null>(null);
  const [music, setMusic] = useState<MusicPick | null>(null);
  const [musicOpen, setMusicOpen] = useState(false);
  const alive = useAlive();
  const onError = (problem: PhotoEditorError) => {
    toast(errorText(problem));
    onClose();
  };
  const onSend = (photo: EditedPhoto) => {
    if (sentKey) return;
    const pick = music;
    const preview = URL.createObjectURL(photo.blob);
    const caption = photo.caption.trim();
    const mentions = mentionsIn(caption, people);
    const key = uid();
    setSentKey(key);
    shareInBackground(
      { key, kind: "photo", preview },
      async (report) => {
        const id = uid();
        // Encrypted before it goes up (lib/e2e/media.ts): the key travels in the update's sealed content, to the people who may see it.
        const part = pick ? 0.8 : 1;
        const res = await uploadBlob(id, photo.blob, { onProgress: (p) => report(p * part), encrypt: true });
        if (!res.ok) return res;
        const meta: StatusMeta = { w: photo.w, h: photo.h, caption: caption || undefined, thumb: await makeThumb(preview) };
        if (pick) {
          const up = await uploadMusic(pick, (p) => report(part + p * (1 - part)));
          if (!up.ok) return failure("media.uploadFailed");
          meta.music = up.music;
        }
        if (mentions.length) meta.mentions = mentions;
        if (reshare) meta.reshare = reshare;
        return { ok: true, status: { id: uid(), userId: state.me.id, kind: "photo", body: `/media/${id}`, bg: "dusk", createdAt: Date.now(), viewed: true, meta } };
      },
      (status) => {
        const went = share(status);
        if (alive.current) {
          onClose(true);
          if (went === "now") onPosted?.(status.id);
        }
      },
      () => URL.revokeObjectURL(preview),
    );
  };
  return (
    <>
      <PhotoEditor
        file={file}
        instant={instant}
        initialCaption={startCaption.slice(0, CAPTION_MAX)}
        allowViewOnce={false}
        allowOriginal={false}
        sendLabel={t("status.compose.sharePhoto")}
        maxCaption={CAPTION_MAX}
        mentionPeople={people}
        footer={
          <div className="flex flex-wrap items-center gap-2">
            <AudienceChip />
            <AnimatePresence initial={false} mode="popLayout">
              {music ? (
                <MusicChip key="music" pick={music} onEdit={() => setMusicOpen(true)} onRemove={() => setMusic(null)} />
              ) : (
                <motion.button
                  key="add"
                  type="button"
                  onClick={() => setMusicOpen(true)}
                  initial={{ opacity: 0, transform: "scale(0.9)" }}
                  animate={{ opacity: 1, transform: "scale(1)" }}
                  exit={{ opacity: 0, transform: "scale(0.9)" }}
                  transition={spring}
                  className="glass-dark inline-flex h-9 items-center gap-1.5 rounded-full ps-3 pe-3.5 text-[13px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-black/50 active:scale-[0.96]"
                >
                  <Music size={14} strokeWidth={2} /> {t("status.music.add")}
                </motion.button>
              )}
            </AnimatePresence>
            {reshare && <ReshareLine name={reshare.name} />}
          </div>
        }
        onCancel={() => onClose()}
        onSend={onSend}
        onError={onError}
      />
      <MusicSheet
        open={musicOpen}
        initial={music}
        onClose={() => setMusicOpen(false)}
        onDone={(pick) => {
          setMusic(pick);
          setMusicOpen(false);
        }}
      />
      {sentKey && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-3 pb-[max(14px,env(safe-area-inset-bottom))] md:items-center">
          <div className="w-full max-w-sm">
            <Sharing sentKey={sentKey} onClose={() => onClose(true)} />
          </div>
        </div>
      )}
    </>
  );
}

// ----- Video -----

// The clip plays as it will be shared, with a caption (and @mentions) under it. It is made smaller in the browser before it goes
// up, at standard quality as a video message is (lib/media/video-compress.ts), so a minute comes to about 9 MB.
export function VideoComposer({ video, onClose, onPickAnother, onPosted, reshare, caption: startCaption = "" }: { video: PickedVideo; onClose: (sent?: boolean) => void; onPickAnother: () => void; onPosted?: (id: Id) => void; reshare?: StatusMeta["reshare"]; caption?: string }) {
  const { state, uid } = useApp();
  const share = useShareStatus();
  const { t, format: f } = useI18n();
  const [caption, setCaption] = useState(() => startCaption.slice(0, CAPTION_MAX));
  const [sound, setSound] = useState(false);
  const [sentKey, setSentKey] = useState<Id | null>(null);
  const alive = useAlive();
  const inputRef = useRef<HTMLInputElement>(null);
  const people = useMentionable(state.settings);
  const picker = useMentionPicker({ value: caption, people, inputRef, onPicked: (next) => setCaption(next.slice(0, CAPTION_MAX)) });
  const tooLong = video.duration > STATUS_VIDEO_MAX_SECONDS + 0.5;
  const length = f.callDuration(Math.max(1, Math.round(video.duration)));

  // The clip goes up in the background while the composer stays open with its progress; once it is shared the composer closes
  // and the viewer opens on it (onPosted). If it stops, the composer shows why, with a way to try again.
  const send = () => {
    if (tooLong || sentKey) return;
    // The clip's address stays alive until the upload has finished: My status plays nothing from it, but a
    // retry reads the same file.
    const v = video;
    const words = caption.trim();
    const mentions = mentionsIn(words, people);
    // Made smaller once; a Retry uploads what was made.
    let made: { blob: Blob; w: number; h: number } | null | undefined = v.compress ? undefined : null;
    const key = uid();
    setSentKey(key);
    shareInBackground(
      { key, kind: "video", preview: v.poster },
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
      (status) => {
        const went = share(status);
        if (alive.current) {
          onClose(true);
          if (went === "now") onPosted?.(status.id);
        }
      },
    );
  };

  return (
    <Stage label={t("status.newUpdate")} background="#0b0b0a" onClose={() => onClose()}>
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
        <StageButton label={t("status.compose.close")} onClick={() => onClose()}>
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
          <motion.div initial={{ opacity: 0, transform: "translateY(12px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring} role="alert" className="glass-dark mx-1 flex flex-col items-center gap-3 rounded-[24px] px-5 py-5 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-white/12">
              <Clock3 size={22} strokeWidth={1.8} />
            </span>
            <div>
              <p className="text-[16px] font-semibold">{t("status.compose.tooLongTitle", { length })}</p>
              <p className="mt-1 text-[13.5px] leading-snug text-white/75">{t("status.compose.tooLongText", { max: STATUS_VIDEO_MAX_SECONDS })}</p>
            </div>
            <button type="button" onClick={onPickAnother} className="metal-bright inline-flex h-10 items-center gap-2 rounded-full px-5 text-[14px] font-semibold transition-transform active:scale-[0.96]">
              <Video size={16} strokeWidth={2} /> {t("status.compose.chooseAnother")}
            </button>
          </motion.div>
        ) : sentKey ? (
          <Sharing sentKey={sentKey} onClose={() => onClose(true)} />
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
