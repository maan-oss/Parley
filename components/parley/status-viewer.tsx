"use client";

import { useRouter } from "next/navigation";
import { answered } from "@/lib/i18n/errors";
import { AnimatePresence, animate, useDragControls, useMotionValue, useTransform, type MotionValue } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject, type WheelEvent as ReactWheelEvent } from "react";
import { Mic, Music, AtSign, Bell, BellOff, ChevronLeft, ChevronRight, ChevronUp, Eye, Heart, MessageCircle, Ellipsis, Pause, Play, Plus, Repeat2, Smile, Trash2, Volume2, VolumeX, X } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { isLightStatus, statusBackground } from "@/lib/look";
import { STATUS_REACTIONS, STATUS_VIDEO_MAX_SECONDS, isLive, scopeUserOf, storyKeyOf } from "@/lib/status";
import type { Id, Status } from "@/lib/types";
import { openDirect } from "@/app/actions";
import { plainFor } from "@/lib/e2e/client";
import { sealOwnVote, sealPollVote } from "@/lib/e2e/status-poll";
import { useApp } from "./provider";
import { fadeSlow, fade, ActionMenu, Avatar, Button, Sheet, spring, useIsDesktop, useIsComputer, useLayer, useNow, usePrefersReducedMotion, revealWhenLoaded } from "./ui";
import { EmojiPanel } from "./emoji-panel";
import { MentionOpen, MentionWords, directChatWith, quoteOf } from "./status-mentions";
import { PersonSheet } from "./person-sheet";
import { PollResults, PollSticker, QuestionSticker, STICKER_WIDTH } from "./status-stickers";
import { EmojiArt, StickerArt, MusicRecord, NameTag, PlacedView, TextArt, cleanDecor } from "./status-place";
import { VoiceNoteArt } from "./status-voice-note";
import { VoiceStory } from "./status-voice";
import { ReshareLine, STATUS_TEXT_INSET, StatusLinkCard, textBox, useFontsTick } from "./status-composer";
import { ClosePill, StatusWords, useStatusTime } from "./status-bits";
import { useI18n } from "./i18n";
import { retrySealed } from "./sealed-retry";

// The status viewer, as a stories screen. One person's updates play one after another: a segment along the top for each
// update fills as it plays, then the next person's begin. A text or photo update runs for five seconds, a video for its
// length (at most a minute, the longest a video update can be), a voice update for its own. Tap the left third to go back and the rest to go on, hold to
// pause (the controls step aside), and reply from the reply bar. A vertical swipe anywhere on the story moves between people,
// with a spring slide; a pull down from the top bar closes it. On a computer it's a centred card at the shape of a phone, with
// arrows, the keys (up and down move between people), and the mouse wheel, one person a turn.

const STORY_MS = 5000;
// A video plays for as long as an update can be: a minute.
const VIDEO_CAP_S = STATUS_VIDEO_MAX_SECONDS;
// A drag that starts within this many pixels of the top is in the top bar: a pull down there closes.
const TOP_PULL = 120;
const EASE = [0.32, 0.72, 0, 1] as const;

export { StatusWords, useStatusTime } from "./status-bits";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
const boxOf = (r: DOMRect): Box => ({ x: r.left, y: r.top, w: r.width, h: r.height });

// Where a person's picture is in the Updates list, if it's on screen.
function thumbBox(userId: Id): Box | null {
  const thumb = document.querySelector<HTMLElement>(`[data-status-thumb="${CSS.escape(userId)}"]`);
  // A list row closes into the ring round the person's photo (updates.tsx, originOf), as it opened out of it.
  const el = thumb?.querySelector<HTMLElement>("[data-row-ring]") ?? thumb;
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.bottom < 0 || r.top > window.innerHeight) return null;
  return boxOf(r);
}

// The run: the updates it opened with, and any their people post while it is open. A sync can bring those after the viewer has
// opened (a device draws from its copy first), and they belong at the end of their person's updates.
export function withArrivals(opened: Id[], statuses: Status[]): Id[] {
  const owner = new Map<Id, Id>();
  for (const s of statuses) owner.set(s.id, s.userId);
  const people = new Set<Id>();
  for (const id of opened) {
    const who = owner.get(id);
    if (who) people.add(who);
  }
  const have = new Set(opened);
  const arrived = statuses.filter((s) => !have.has(s.id) && people.has(s.userId) && isLive(s)).sort((a, b) => a.createdAt - b.createdAt);
  let run = opened;
  for (const s of arrived) {
    // Each goes after the last update of its person in the run; there is always one, since the person came from the run.
    let after = -1;
    run.forEach((id, i) => {
      if (owner.get(id) === s.userId) after = i;
    });
    run = [...run.slice(0, after + 1), s.id, ...run.slice(after + 1)];
  }
  return run;
}

export function StatusViewer({ ids: opened, start, origin, onClose, onReshare }: { ids: Id[]; start: number; origin: Box | null; onClose: () => void; onReshare?: (status: Status) => void }) {
  const { state } = useApp();
  const { dir, t } = useI18n();
  const desktop = useIsDesktop();
  // A finger pulls the card down to close it and sideways to the next person, on a tablet's card too.
  const pc = useIsComputer();
  const reduce = usePrefersReducedMotion();
  const ids = useMemo(() => withArrivals(opened, state.statuses), [opened, state.statuses]);
  // Only the updates of the run still here: one deleted, expired or hidden from you while open drops out.
  const present = useMemo(() => {
    const map = new Map<Id, Status>();
    for (const s of state.statuses) if (ids.includes(s.id) && isLive(s)) map.set(s.id, s);
    return map;
  }, [state.statuses, ids]);
  // The update on screen is held by id, so an update that arrives before it in the run doesn't move it.
  const [shown, setShown] = useState<Id | undefined>(opened[start]);
  const pos = shown === undefined ? -1 : ids.indexOf(shown);
  // The update at pos, or if it has gone, the next one still here (else the one before).
  let at = pos;
  if (!present.has(ids[at])) {
    at = ids.findIndex((id, i) => i > pos && present.has(id));
    if (at === -1) at = ids.findLastIndex((id, i) => i < pos && present.has(id));
  }
  if (at !== -1 && at !== pos) setShown(ids[at]);
  const current = at === -1 ? undefined : present.get(ids[at]);

  // Which way the person changed (1 down the list, -1 back up), so the next person slides in from that side.
  const [moved, setMoved] = useState<{ owner: Id | undefined; at: number; slide: number }>({ owner: current?.userId, at, slide: 0 });
  if (current && moved.owner !== current.userId) setMoved({ owner: current.userId, at, slide: at > moved.at ? 1 : -1 });
  const slide = moved.owner === current?.userId ? moved.slide : 0;

  useEffect(() => {
    if (!current) onClose();
  }, [current, onClose]);

  // The next two updates' pictures (a photo, or a clip's still frame) are fetched while this one plays, so tapping on finds
  // them ready instead of waiting on the network.
  useEffect(() => {
    if (at < 0) return;
    const held: HTMLImageElement[] = [];
    for (const id of ids.slice(at + 1, at + 3)) {
      const s = present.get(id);
      const src = s?.kind === "photo" ? s.body : s?.kind === "video" ? s.meta?.poster : undefined;
      if (!src) continue;
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      held.push(img);
    }
    return () => {
      held.length = 0;
    };
  }, [at, ids, present]);

  // ----- Opening out of the list, closing back into it -----
  const overlayRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const p = useMotionValue(reduce ? 1 : 0);
  const dragY = useMotionValue(0);
  const drag = useDragControls();
  const from = useRef<Box | null>(origin);
  const rest = useRef<Box & { r: number }>({ x: 0, y: 0, w: 1, h: 1, r: 0 });
  const closing = useRef(false);
  const closeStale = useRef(false);
  const radius = desktop ? 28 : 0;

  // The card's resting place, unaffected by the pull or the zoom (offsets ignore transforms).
  const measure = () => {
    const el = frameRef.current;
    if (!el) return;
    rest.current = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight, r: radius };
  };
  // Measured once, as it opens: the card doesn't move after that except by a finger.
  const openCard = useEffectEvent(() => {
    measure();
    if (reduce || !from.current) {
      animate(p, 1, { duration: reduce ? 0 : 0.22, ease: EASE });
      return;
    }
    animate(p, 1, { duration: 0.38, ease: EASE });
  });
  useLayoutEffect(() => {
    openCard();
  }, []);

  const zoomed = (q: number) => {
    const b = rest.current;
    const f = from.current;
    if (!f) return null;
    const side = Math.min(b.w, b.h);
    const s = f.w / side;
    return {
      x: (f.x + f.w / 2 - (b.x + b.w / 2)) * (1 - q),
      y: (f.y + f.h / 2 - (b.y + b.h / 2)) * (1 - q),
      scale: s + (1 - s) * q,
      ix: ((b.w - side) / 2) * (1 - q),
      iy: ((b.h - side) / 2) * (1 - q),
      r: side / 2 + (b.r - side / 2) * q,
    };
  };
  const zx = useTransform(p, (q) => zoomed(q)?.x ?? 0);
  const zy = useTransform(p, (q) => zoomed(q)?.y ?? 0);
  const zscale = useTransform(p, (q) => zoomed(q)?.scale ?? 0.94 + 0.06 * q);
  const zopacity = useTransform(p, (q) => (from.current ? Math.min(1, q * 4) : q));
  // A pulled card rounds its corners on a phone, as it shrinks away.
  const clip = useTransform([p, dragY], ([q, d]: number[]) => {
    const z = zoomed(q);
    const drift = rest.current.r ? 0 : Math.min(26, Math.max(0, d) * 0.25);
    if (!z) return `inset(0px round ${rest.current.r + drift}px)`;
    return `inset(${z.iy}px ${z.ix}px ${z.iy}px ${z.ix}px round ${z.r + drift * q}px)`;
  });
  const backdrop = useTransform([p, dragY], ([q, d]: number[]) => q * (1 - Math.min(0.85, Math.max(0, d) / 420)));
  const dragScale = useTransform(dragY, [0, 500], [1, 0.84], { clamp: true });
  // Swiped sideways, the card follows the finger and dims a little as it goes; let go far or fast enough, it slides off and
  // the next person's (or the one before's) slides in from the other side.
  const dragX = useMotionValue(0);
  const swipeFade = useTransform(dragX, (x) => 1 - Math.min(0.45, Math.abs(x) / ((rest.current.w || 400) * 1.5)));
  const chrome = useTransform(p, [0.55, 1], [0, 1]);

  const requestClose = () => {
    // Already on its way out: a second tap does nothing, unless the first never finished (its animation cut off with the
    // screen put away), when it goes at once rather than leaving the viewer stuck open.
    if (closing.current) {
      if (closeStale.current) onClose();
      return;
    }
    closing.current = true;
    window.setTimeout(() => {
      closeStale.current = true;
    }, 900);
    // Its sound and pictures stop the moment it starts to go, not when the card has finished shrinking away.
    for (const media of overlayRef.current?.querySelectorAll<HTMLMediaElement>("audio, video") ?? []) media.pause();
    if (reduce) return onClose();
    measure();
    from.current = current ? thumbBox(current.userId) : null;
    animate(dragY, 0, { duration: 0.3, ease: EASE });
    void animate(p, 0, { duration: from.current ? 0.32 : 0.2, ease: EASE }).then(onClose);
  };

  // ----- Stepping -----
  const nextIndex = ids.findIndex((id, i) => i > at && present.has(id));
  const prevIndex = ids.findLastIndex((id, i) => i < at && present.has(id));
  const goNext = () => (nextIndex === -1 ? requestClose() : setShown(ids[nextIndex]));
  const goPrev = () => {
    if (prevIndex !== -1) setShown(ids[prevIndex]);
  };
  // Between people: the first update of the next person, or the first of this person's before (or of the one before).
  const owner = current?.userId;
  const nextPerson = ids.findIndex((id, i) => i > at && present.has(id) && present.get(id)?.userId !== owner);
  const prevPerson = ids.findLastIndex((id, i) => i < at && present.has(id) && present.get(id)?.userId !== owner);
  const canOn = nextPerson !== -1 || nextIndex !== -1;
  const canBack = prevPerson !== -1 || prevIndex !== -1;
  const goNextPerson = () => {
    if (nextPerson === -1) return requestClose();
    setShown(ids[nextPerson]);
  };
  const goPrevPerson = () => {
    if (prevPerson === -1) return;
    const who = present.get(ids[prevPerson])?.userId;
    const first = ids.findIndex((id) => present.get(id)?.userId === who);
    if (first !== -1) setShown(ids[first]);
  };

  // A finger drags the card. From the top bar, a pull down far or fast enough closes it; from anywhere lower, a drag down goes to
  // the person before and a drag up to the person after. A pull isn't a tap.
  const dragged = useRef(false);
  const fromTop = useRef(false);
  const grab = (e: ReactPointerEvent) => {
    dragged.current = false;
    if (pc || e.pointerType === "mouse") return;
    fromTop.current = e.clientY - (frameRef.current?.getBoundingClientRect().top ?? 0) < TOP_PULL;
    drag.start(e);
  };
  const wasDragged = () => {
    const was = dragged.current;
    dragged.current = false;
    return was;
  };

  // The mouse wheel moves between people on a computer, one person a turn: small scrolls are ignored, and the next turn waits a
  // moment. A list that scrolls, a sheet, a menu, or a field being typed in keeps its own wheel.
  const wheelLocked = useRef(false);
  const onWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (closing.current || wheelLocked.current || Math.abs(e.deltaY) < 30 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const from = e.target as HTMLElement;
    const inner = from.closest<HTMLElement>('[role="dialog"], [role="menu"], [role="listbox"], input, textarea, select');
    if (inner && inner !== overlayRef.current) return;
    for (let el: HTMLElement | null = from; el && el !== e.currentTarget; el = el.parentElement) {
      if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return;
    }
    wheelLocked.current = true;
    window.setTimeout(() => {
      wheelLocked.current = false;
    }, 350);
    if (e.deltaY > 0) goNextPerson();
    else goPrevPerson();
  };

  if (!current) return null;
  // The tiny preview made for replies is enough for a blurred backdrop, and cheap to blur. Text and voice show their colour.
  const coloured = current.kind === "text" || current.kind === "voice";
  const backPhoto = coloured ? undefined : (current.meta?.thumb ?? (current.kind === "photo" ? current.body : current.meta?.poster));
  const owned = current.userId === state.me.id;
  // A group's or channel's update is shown as the group or channel it went to.
  const scopedRow = current.audience === "group" || current.audience === "channel";
  const who = scopedRow ? scopeUserOf(storyKeyOf(current), state.chats, current) : owned ? state.me : state.users[current.userId];
  return (
    <div
      ref={overlayRef}
      tabIndex={-1}
      onWheel={onWheel}
      role="dialog"
      aria-modal="true"
      aria-label={t("status.story.label", { name: who?.name ?? t("common.someone") })}
      className="focus-light fixed inset-0 z-[60] flex items-center justify-center outline-none md:p-6"
    >
      {/* The backdrop: black, and on a computer the update itself, blurred and darkened, behind the card. */}
      <motion.div aria-hidden className="absolute inset-0 overflow-hidden bg-black" style={{ opacity: backdrop }} onClick={requestClose}>
        <div className="absolute inset-0 hidden scale-110 opacity-60 md:block" style={{ background: coloured ? statusBackground(current.bg) : undefined }}>
          {backPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={revealWhenLoaded} src={backPhoto} alt="" className="size-full scale-125 object-cover blur-3xl" />
          )}
        </div>
        <div className="absolute inset-0 hidden bg-black/55 md:block" />
      </motion.div>

      {desktop && (
        <motion.div style={{ opacity: chrome }} className="pointer-events-none absolute inset-0 z-[2] hidden md:block">
          {/* Each arrow is there only when there is an update that way. */}
          <SideArrow side="start" label={t("status.story.previous")} disabled={prevIndex === -1} onClick={goPrev} dir={dir} />
          <SideArrow side="end" label={t("status.story.next")} disabled={nextIndex === -1} onClick={goNext} dir={dir} />
        </motion.div>
      )}

      <motion.div
        ref={frameRef}
        data-story-frame
        className="relative h-dvh w-full md:h-[86vh] md:w-[calc(86vh*9/16)]"
        style={{ x: dragX, y: dragY, scale: dragScale, opacity: swipeFade }}
        drag={pc ? false : true}
        dragDirectionLock
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0, left: 0, right: 0 }}
        dragElastic={{ top: 0.04, bottom: 0.9, left: (dir === "rtl" ? canBack : canOn) ? 0.95 : 0.16, right: (dir === "rtl" ? canOn : canBack) ? 0.95 : 0.16 }}
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true;
        }}
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.x) > Math.abs(info.offset.y)) {
            const w = rest.current.w || window.innerWidth;
            const toEnd = info.offset.x < 0 !== (dir === "rtl");
            const go = toEnd ? (nextPerson !== -1 ? goNextPerson : nextIndex !== -1 ? goNext : null) : prevPerson !== -1 ? goPrevPerson : prevIndex !== -1 ? goPrev : null;
            animate(dragY, 0, spring);
            if (go && (Math.abs(info.offset.x) > w * 0.2 || Math.abs(info.velocity.x) > 450)) {
              const out = info.offset.x < 0 ? -w : w;
              void animate(dragX, out, { duration: 0.17, ease: [0.4, 0, 1, 1] }).then(() => {
                go();
                dragX.jump(-out * 0.45);
                animate(dragX, 0, { type: "spring", visualDuration: 0.3, bounce: 0 });
              });
            } else animate(dragX, 0, spring);
            return;
          }
          // Pulled down, from anywhere on it, it closes; a drag up does nothing.
          if (info.offset.y > 110 || info.velocity.y > 650) return requestClose();
          animate(dragY, 0, spring);
          animate(dragX, 0, spring);
        }}
      >
        <motion.div
          className="absolute inset-0 overflow-hidden will-change-transform md:shadow-[0_40px_90px_-30px_rgb(0_0_0/0.85)]"
          style={{ x: zx, y: zy, scale: zscale, opacity: zopacity, clipPath: clip, WebkitClipPath: clip, background: coloured ? statusBackground(current.bg) : "#000", borderRadius: desktop ? 28 : 0 }}
        >
          <Story
            ids={ids}
            current={current}
            present={present}
            slide={slide}
            goNext={goNext}
            goPrev={goPrev}
            goNextPerson={goNextPerson}
            goPrevPerson={goPrevPerson}
            requestClose={requestClose}
            grab={grab}
            wasDragged={wasDragged}
            chrome={chrome}
            layerRef={overlayRef}
            onReshare={onReshare}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

// The arrows beside the card on a computer.
// A song's cover as it came in the sealed update: only a small JPEG or PNG data URL is shown, never an address to fetch.
const songArtOf = (art: unknown): string | undefined => (typeof art === "string" && art.length < 60_000 && /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=]+$/i.test(art) ? art : undefined);

// The controls going and coming: the top ones up and out of the top, the bottom ones down and out of the foot.
const chromeSlide = { type: "spring", visualDuration: 0.32, bounce: 0 } as const;

function SideArrow({ side, label, disabled, onClick, dir }: { side: "start" | "end"; label: string; disabled: boolean; onClick: () => void; dir: "ltr" | "rtl" }) {
  const Icon = (side === "start") === (dir === "ltr") ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        // A soft frosted circle that only brightens a little under the pointer: the same colour at rest and on hover.
        "pointer-events-auto absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full glass-clear text-white transition-[opacity,transform,background-color] duration-200 ease-out hover:bg-white/[0.22] active:scale-[0.94] focus-light disabled:pointer-events-none disabled:opacity-0",
        side === "start" ? "start-[max(24px,calc(50%-330px))]" : "end-[max(24px,calc(50%-330px))]",
      )}
    >
      <Icon size={24} strokeWidth={1.8} />
    </button>
  );
}

// A pulled box's side as a share of the text area, kept in range whoever made it; a side that wasn't pulled is the whole.
function share(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) ? Math.max(0.12, Math.min(1, v)) : 1;
}

// One update on screen, inside the run it was opened in. Everything about it is one card: the media or words, the bars and the
// person along the top, and the reply bar or the viewers at the foot. Between people the whole card slides in from its side.
function Story({
  ids,
  current,
  present,
  slide,
  goNext,
  goPrev,
  goNextPerson,
  goPrevPerson,
  requestClose,
  grab,
  wasDragged,
  chrome,
  layerRef,
  onReshare,
}: {
  ids: Id[];
  current: Status;
  present: Map<Id, Status>;
  slide: number;
  goNext: () => void;
  goPrev: () => void;
  goNextPerson: () => void;
  goPrevPerson: () => void;
  requestClose: () => void;
  grab: (e: ReactPointerEvent) => void;
  wasDragged: () => boolean;
  chrome: MotionValue<number>;
  layerRef: RefObject<HTMLDivElement | null>;
  onReshare?: (status: Status) => void;
}) {
  const { state, act, send, toast, sync, chat } = useApp();
  const { t, format: f, dir, errorText } = useI18n();
  const router = useRouter();
  // A finger taps the card's outer quarters to step, as on a phone, on a tablet's card too.
  const desktop = useIsComputer();
  const reduce = usePrefersReducedMotion();
  const now = useNow(30_000);
  const when = useStatusTime();
  const meId = state.me.id;
  const user =
    current.audience === "group" || current.audience === "channel"
      ? scopeUserOf(storyKeyOf(current), state.chats, current)
      : current.userId === meId
        ? state.me
        : state.users[current.userId];
  const own = current.userId === meId;
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const [held, setHeld] = useState(false);
  const [still, setStill] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [typing, setTyping] = useState(false);
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState("");
  const [reactOpen, setReactOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [viewersOpen, setViewersOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  // Someone mentioned on the update, whose profile is open over it (person-sheet.tsx).
  const [profile, setProfile] = useState<{ id: Id; name: string } | null>(null);
  const [away, setAway] = useState(false);
  const [burst, setBurst] = useState<{ emoji: string; key: number } | null>(null);
  const [announce, setAnnounce] = useState("");
  // Videos wait for a tap, then play with sound unless muted. The choice to mute carries on to the next clip.
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVideo = current.kind === "video";
  // A voice update plays as soon as it's on screen, and runs for its own length.
  const isVoice = current.kind === "voice";
  // A text or photo update with music plays it, and lasts as long as the music does.
  const music = !isVideo && !isVoice && !current.meta?.undecryptable ? current.meta?.music : undefined;
  // Typing an answer into a question sticker holds the story as the reply bar does.
  const [answering, setAnswering] = useState(false);
  // An update this browser has no key for yet (lib/e2e/flow.ts): nothing of it shows, only that it is on its way.
  const waiting = current.meta?.undecryptable === true;
  const sheetOpen = viewersOpen || confirm || !!profile;
  // The story holds still while you hold it, pause it, type, react, a menu or sheet is over it, or the tab is away.
  const holding = held || stopped || typing || answering || replying || reactOpen || moreOpen || sheetOpen || !!menu || away;
  const musicMs = music ? Math.max(3, Math.min(15, music.dur)) * 1000 : 0;
  // The music plays from its start, holds while the update is held, and is quiet when muted.
  const musicRef = useRef<HTMLAudioElement>(null);
  const musicFor = useRef<string | null>(null);
  useEffect(() => {
    const a = musicRef.current;
    if (!a || !music) return;
    if (musicFor.current !== current.id) {
      musicFor.current = current.id;
      try {
        a.currentTime = music.start;
      } catch {
        // Not loaded yet: it starts from its start once it has.
      }
    }
    a.muted = muted;
    if (holding) a.pause();
    else void a.play().catch(() => {});
  }, [music, current.id, holding, muted]);
  // The words of a text update are fitted to the card's text area, measured again once a face has loaded.
  const cardRef = useRef<HTMLDivElement>(null);
  const [card, setCard] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const measure = () => setCard((c) => (c.w === el.clientWidth && c.h === el.clientHeight ? c : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fontsTick = useFontsTick();

  // Escape puts away the reply and reaction tools first, then closes. Focus stays in the viewer while it's open.
  useLayer(true, () => {
    if (reactOpen || moreOpen || replying) {
      setReactOpen(false);
      setMoreOpen(false);
      setReplying(false);
      return;
    }
    requestClose();
  }, layerRef);

  useEffect(() => {
    const onVisibility = () => setAway(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // A new update starts from the beginning, with any reply tools put away.
  const [shownId, setShownId] = useState(current.id);
  if (shownId !== current.id) {
    setShownId(current.id);
    setProgress(0);
    setStopped(false);
    setStarted(false);
    setReactOpen(false);
    setMoreOpen(false);
    setReplying(false);
    setAnswering(false);
  }
  useEffect(() => {
    progressRef.current = 0;
  }, [current.id]);

  // Seen once it can be seen: an update still waiting for its key (nothing of it on screen) isn't counted as viewed, here or
  // for its owner, until it has opened.
  useEffect(() => {
    if (!current.viewed && !waiting) act({ type: "viewStatus", id: current.id });
  }, [current.id, current.viewed, waiting, act]);

  // The timer and a clip's end call the latest goNext.
  const nextRef = useRef(goNext);
  useEffect(() => {
    nextRef.current = goNext;
  });

  // Text and photos run on a timer. A video runs for its own length (at most VIDEO_CAP_S), and a voice update for its own.
  useEffect(() => {
    if (holding || isVideo || isVoice) return;
    const length = musicMs || STORY_MS;
    const begun = performance.now() - progressRef.current * length;
    let raf = 0;
    const tick = (time: number) => {
      const q = (time - begun) / length;
      if (q >= 1) return nextRef.current();
      progressRef.current = q;
      setProgress(q);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [current.id, holding, isVideo, isVoice, musicMs]);

  useEffect(() => {
    const v = videoRef.current;
    if (!isVideo || !started || !v) return;
    v.muted = muted;
    if (holding) {
      v.pause();
      return;
    }
    v.play().catch((err: unknown) => {
      // A browser that won't play sound without a fresh tap still plays it muted. Only that refusal mutes it: a play cut
      // short by a pause (a press held on the update, the next clip) is just started again by this effect.
      if ((err as { name?: string } | null)?.name !== "NotAllowedError") return;
      v.muted = true;
      setMuted(true);
      void v.play().catch(() => {});
    });
    let raf = 0;
    const tick = () => {
      if (v.currentTime >= VIDEO_CAP_S) return nextRef.current();
      if (v.duration > 0) setProgress(Math.min(1, v.currentTime / Math.min(v.duration, VIDEO_CAP_S)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isVideo, started, holding, muted, current.id]);

  // Keys: the arrows step (the arrow toward the end of the line goes forward, so right in English and left in Arabic), up and
  // down move between people, Space pauses (or starts a video), M mutes.
  const onKey = (e: KeyboardEvent) => {
    if (sheetOpen || menu || e.defaultPrevented) return;
    if ((e.target as HTMLElement | null)?.closest("input, textarea")) return;
    const forward = dir === "rtl" ? "ArrowLeft" : "ArrowRight";
    const back = dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (e.key === forward) goNext();
    else if (e.key === back) goPrev();
    else if (e.key === "ArrowDown") goNextPerson();
    else if (e.key === "ArrowUp") goPrevPerson();
    else if (e.key === " " && !(e.target as HTMLElement | null)?.closest("button")) {
      e.preventDefault();
      if (isVideo && !started) setStarted(true);
      else setStopped((v) => !v);
    } else if ((e.key === "m" || e.key === "M") && (isVideo || isVoice)) setMuted((v) => !v);
  };
  const keyRef = useRef(onKey);
  useEffect(() => {
    keyRef.current = onKey;
  });
  useEffect(() => {
    const listener = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  // Holding: the story stops at once; held a moment, the controls step aside so the picture can be seen. Letting
  // go after a hold (or a pull) doesn't count as a tap.
  const holdTimer = useRef(0);
  const longHold = useRef(false);
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("[data-no-hold]")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    setHeld(true);
    longHold.current = false;
    clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      longHold.current = true;
      setStill(true);
    }, 240);
    grab(e);
  };
  const onUp = () => {
    clearTimeout(holdTimer.current);
    setHeld(false);
    setStill(false);
  };
  useEffect(() => () => clearTimeout(holdTimer.current), []);
  const tap = (go: () => void) => () => {
    const pulled = wasDragged();
    if (longHold.current || pulled) {
      longHold.current = false;
      return;
    }
    go();
  };

  const light = (current.kind === "text" || isVoice) && isLightStatus(current.bg);
  const ink = light ? "text-[#1d1b18]" : "text-white";
  const name = user?.name ?? t("common.someone");
  const first = user?.name.split(" ")[0] ?? t("info.them");
  // The bars along the top count this person's updates in the run.
  const group = ids.filter((id) => present.get(id)?.userId === current.userId);
  const mineInGroup = group.indexOf(current.id);
  // What muting mutes: the row this update sits in (the person's own, or the group's or channel's), as muting from the list does.
  const rowKey = storyKeyOf(current);
  const mutedPerson = (state.mutedUpdates ?? []).includes(rowKey);
  // A group's update is answered in the group, and a channel's isn't answered at all: a channel speaks as itself, and the
  // admin who shared it isn't someone its followers can message from it.
  const scopeKind = current.audience === "group" || current.audience === "channel" ? current.audience : null;
  const groupChat = scopeKind === "group" ? state.chats.find((c) => c.id === current.scope && c.kind === "group") : undefined;
  const canReply = scopeKind !== "channel" && (scopeKind !== "group" || !!groupChat);

  const react = (emoji: string) => {
    act({ type: "statusReact", statusId: current.id, userId: meId, emoji, at: Date.now() });
    setReactOpen(false);
    setMoreOpen(false);
    if (!reduce) setBurst({ emoji, key: Date.now() });
    setAnnounce(t("status.story.reacted", { emoji, name: first }));
  };

  // A second tap on the heart takes it back, quietly.
  const unreact = () => {
    act({ type: "statusReact", statusId: current.id, userId: meId, emoji: "", at: Date.now() });
    setReactOpen(false);
    setMoreOpen(false);
  };

  const directChat = () => state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(current.userId) && c.memberIds.includes(meId))?.id;

  // Replies go to the one-to-one chat with the person, started first if there isn't one, quoting the update. An answer to the
  // update's question sticker goes the same way, with the question in its quote.
  const sendReply = async (text: string, question?: string): Promise<boolean> => {
    const quote = quoteOf(current);
    if (question) quote.question = question;
    if (!canReply) return false;
    let chatId = groupChat?.id ?? directChat();
    if (!chatId) {
      const res = await directChatWith({ chat, sync }, current.userId);
      if (!res.ok) {
        toast(errorText(res));
        return false;
      }
      chatId = res.chatId;
    }
    send(chatId, { kind: "text", body: text, meta: { status: quote } });
    toast(question ? t("status.sticker.answerSent", { name: first }) : t("status.story.replySent", { name: first }));
    return true;
  };

  // A vote on the poll sticker: sealed to the poll for its owner, and under the update's key for this person's own devices
  // (lib/e2e/status-poll.ts). The pick shows here at once; only the sealed copies leave the browser.
  const vote = async (choice: number) => {
    const sticker = current.meta?.sticker;
    if (sticker?.kind !== "poll" || own) return;
    const kept = await plainFor(current.id);
    const key = kept?.meta.key;
    if (typeof key !== "string") return toast(t("thread.waiting"));
    const [cipher, self] = await Promise.all([sealPollVote(sticker.pub, current.id, meId, choice), sealOwnVote(key, choice)]);
    act({ type: "statusVote", statusId: current.id, userId: meId, at: Date.now(), cipher, self, choice });
    setAnnounce(t("status.sticker.voted", { option: sticker.options[choice] ?? "" }));
  };
  const mentionsMe = !own && (current.meta?.mentions ?? []).some((m) => m.id === meId);

  const message = async () => {
    if (groupChat) return router.push(`/chats/${groupChat.id}`);
    let chatId = directChat();
    if (!chatId) {
      const res = await answered(() => openDirect(current.userId));
      if (!res.ok) return toast(errorText(res));
      chatId = res.chatId;
    }
    router.push(`/chats/${chatId}`);
  };

  const viewers = current.viewers ?? [];
  const reactions = current.reactions ?? [];
  const seenBy = viewers.map((v) => state.users[v.id]).filter((u): u is NonNullable<typeof u> => !!u).slice(0, 3);
  const dim = typing || reactOpen || moreOpen;
  const hearted = current.myReaction === "❤️";
  // A picture about the card's own shape fills it; anything wider or taller shows whole, on black.
  const fit = useFit(current.meta?.w, current.meta?.h);
  // The controls step aside a couple of seconds after they show, so the update is seen whole; a tap on the middle of it
  // brings them back, or puts them away. Anything being done with them (typing, reacting, a menu, a pause) keeps them up.
  const [bare, setBare] = useState(false);
  const [poke, setPoke] = useState(0);
  const busy = typing || answering || replying || reactOpen || moreOpen || sheetOpen || !!menu || stopped || waiting || (isVideo && !started);
  useEffect(() => {
    if (bare || busy) return;
    const id = window.setTimeout(() => setBare(true), 2000);
    return () => clearTimeout(id);
  }, [bare, busy, poke, current.id]);
  const showChrome = () => {
    setBare(false);
    setPoke((n) => n + 1);
  };
  const chromeHidden = still || (bare && !busy);
  const lastMove = useRef(0);
  // A video's own state, for the play and pause button: it shows what the clip is doing, whatever paused it.
  const [clipPlaying, setClipPlaying] = useState(false);
  const pausedLook = stopped || (isVideo ? !started || !clipPlaying : holding && !held);

  void fontsTick;
  const sticker = waiting ? undefined : current.meta?.sticker;
  // What the poster put on a text update, where they put it: the words stay in the middle, under it. On a video it is put on
  // the picture, wherever the picture shows on the card.
  const decor = !waiting && (current.kind === "text" || current.kind === "video") ? cleanDecor(current.meta?.decor) : [];
  const decorBox = current.kind === "video" ? shownAt(current.meta?.w, current.meta?.h, card, fit) : null;
  const record = !waiting && current.kind === "text" && music?.at ? music : undefined;
  const preview = !waiting && current.kind === "text" ? current.meta?.preview : undefined;
  const wordsAt = !waiting && current.kind === "text" && current.meta?.words && typeof current.meta.words === "object" ? current.meta.words : undefined;
  const collage = current.meta?.collage;
  // A name mentioned on the update opens that person's profile over it, the update held still under it. Closing the profile
  // goes back to the update; Message goes to the chat with them, and the viewer goes.
  const openMention = (id: Id) => {
    if (id === meId) return;
    const named = (current.meta?.mentions ?? []).find((m) => m.id === id)?.name ?? decor.flatMap((d) => (d.kind === "mention" && d.id === id ? [d.name] : []))[0] ?? state.users[id]?.name ?? "";
    setProfile({ id, name: named });
  };
  const messagePerson = (id: Id) => {
    setProfile(null);
    void directChatWith({ chat, sync }, id).then((res) => {
      if (!res.ok) return toast(errorText(res));
      requestClose();
      router.push(`/chats/${res.chatId}`);
    });
  };
  return (
    <MentionOpen.Provider value={openMention}>
    <div
      ref={cardRef}
      className="absolute inset-0 touch-none select-none [-webkit-touch-callout:none]"
      onPointerDown={onDown}
      // A mouse moving over the update brings its controls back, as a video player's do.
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const now = performance.now();
        if (now - lastMove.current < 400) return;
        lastMove.current = now;
        showChrome();
      }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onPointerLeave={onUp}
      onContextMenu={(e) => e.preventDefault()}
    >
      <motion.div
        key={current.userId}
        className="absolute inset-0"
        initial={slide ? { opacity: 0.5 } : false}
        animate={{ transform: "translateY(0px)", opacity: 1, transitionEnd: { transform: "none" } }}
        transition={reduce ? { duration: 0 } : spring}
      >
        {/* The update itself. */}
        {waiting && (
          <div className="absolute inset-0 grid place-items-center px-8 py-28 text-center text-white" role="status">
            <p className="text-[15px] text-white/75">{t("thread.waiting")}</p>
          </div>
        )}
        {/* Words the poster moved, resized or turned: where they put them, as anything else put on the card is. */}
        {!waiting && current.kind === "text" && wordsAt && (
          <PlacedView key={`words-${current.id}`} place={wordsAt} cardW={card.w} cardH={card.h}>
            <motion.div
              className="flex flex-col items-center justify-center"
              // A box whose sides the poster pulled: its own width and height, the words fitted inside it.
              style={{ width: textBox(360).w * share(wordsAt.bw), minHeight: wordsAt.bh ? textBox(360, ((card.h - 224) * 360) / (card.w || 360)).h * share(wordsAt.bh) : undefined }}
              aria-live="polite"
              initial={{ opacity: 0, filter: "blur(6px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={reduce ? { duration: 0 } : fadeSlow}
            >
              {current.body && (
                <StatusWords
                  status={current}
                  box={(() => {
                    const b = textBox(360, ((card.h - 224) * 360) / (card.w || 360));
                    return { w: b.w * share(wordsAt.bw), h: b.h * share(wordsAt.bh) };
                  })()}
                  className={cn("w-full", !light && "drop-shadow-[0_2px_16px_rgb(0_0_0/0.28)]")}
                />
              )}
              {preview && (
                <div className={cn("pointer-events-auto w-full", current.body && "mt-5")}>
                  <StatusLinkCard preview={preview} light={light} href />
                </div>
              )}
            </motion.div>
          </PlacedView>
        )}
        {!waiting && current.kind === "text" && !wordsAt && (
          <div
            className="pointer-events-none absolute inset-0 z-[6] flex flex-col items-center justify-center overflow-hidden py-28"
            style={{ paddingInline: STATUS_TEXT_INSET * ((card.w || 360) / 360) }}
            aria-live="polite"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                className="flex w-full flex-col items-center"
                initial={{ opacity: 0, transform: "translateY(12px)", filter: "blur(6px)" }}
                animate={{ opacity: 1, transform: "translateY(0px)", filter: "blur(0px)", transitionEnd: { transform: "none" } }}
                exit={{ opacity: 0, transform: "translateY(-8px)", filter: "blur(6px)" }}
                transition={reduce ? { duration: 0 } : fadeSlow}
              >
                {current.body && <StatusWords status={current} box={textBox(360, ((card.h - 224) * 360) / (card.w || 360))} grow={(card.w || 360) / 360} className={cn("w-full", !light && "drop-shadow-[0_2px_16px_rgb(0_0_0/0.28)]")} />}
                {preview && (
                  <div className={cn("pointer-events-auto w-full max-w-[320px]", current.body && "mt-5")}>
                    <StatusLinkCard preview={preview} light={light} href />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
        {!waiting && current.kind === "photo" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img ref={revealWhenLoaded}
            key={current.id}
            src={current.body}
            alt={current.meta?.caption || (collage ? t("status.story.collageFrom", { name, count: collage.n }) : t("status.story.photoFrom", { name }))}
            draggable={false}
            data-status-photo
            className={cn("absolute inset-0 size-full", fit)}
          />
        )}
        {music && <audio key={`music-${current.id}`} ref={musicRef} src={music.src} preload="auto" data-status-music-audio onError={retrySealed} />}
        {!waiting && isVoice && (
          <VoiceStory
            key={current.id}
            status={current}
            holding={holding}
            muted={muted}
            onProgress={(q) => {
              progressRef.current = q;
              setProgress(q);
            }}
            onEnded={() => nextRef.current()}
          />
        )}
        {!waiting && isVideo &&
          (started ? (
            <video
              key={current.id}
              ref={videoRef}
              src={current.body}
              poster={current.meta?.poster}
              playsInline
              preload="auto"
              onEnded={() => nextRef.current()}
              onPlay={() => setClipPlaying(true)}
              onPause={() => setClipPlaying(false)}
              aria-label={current.meta?.caption || t("status.story.videoFrom", { name })}
              className={cn("absolute inset-0 size-full", fit)}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={revealWhenLoaded} key={current.id} src={current.meta?.poster} alt="" draggable={false} className={cn("absolute inset-0 size-full", fit)} />
          ))}

        {current.kind !== "text" && !isVoice && <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[6] h-40 bg-gradient-to-b from-black/65 to-transparent" />}
        {current.kind !== "text" && !isVoice && <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] h-64 bg-gradient-to-t from-black/80 to-transparent" />}
        <motion.span aria-hidden className="pointer-events-none absolute inset-0 z-[7] bg-black" initial={false} animate={{ opacity: dim ? 0.45 : 0 }} transition={fade} />

        {/* Back is the left third, on the side a line starts from: the left in English, the right in Arabic. Forward is the rest.
            On a computer the arrows beside the card do the same, so these stay out of the way of a screen reader there. */}
        {/* On a phone the outer quarters step back and on; the middle shows or puts away the controls. On a computer the arrows
            beside the card step, and a click anywhere on it shows or hides the controls. */}
        {!desktop && (
          <>
            <button type="button" aria-label={t("status.story.previous")} className="absolute inset-y-0 start-0 z-[5] w-[25%] cursor-default outline-none" onClick={tap(goPrev)} />
            <button type="button" aria-label={t("status.story.next")} className="absolute inset-y-0 end-0 z-[5] w-[25%] cursor-default outline-none" onClick={tap(goNext)} />
          </>
        )}
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          data-story-reveal
          className={cn("absolute inset-y-0 z-[5] cursor-default outline-none", desktop ? "inset-x-0" : "start-[25%] end-[25%]")}
          onClick={tap(() => (chromeHidden ? showChrome() : setBare(true)))}
        />
        {/* While the reactions are open, a tap anywhere else puts them away (and nothing more): the update stays. */}
        {(reactOpen || moreOpen) && (
          <div
            aria-hidden
            data-no-hold
            className="absolute inset-0 z-[9]"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setReactOpen(false);
              setMoreOpen(false);
            }}
          />
        )}

        {/* The play button over a video's still frame. */}
        {!waiting && isVideo && !started && (
          <button
            type="button"
            data-no-hold
            aria-label={t("status.story.playVideo")}
            onClick={(e) => {
              e.stopPropagation();
              setStarted(true);
            }}
            className="absolute top-1/2 left-1/2 z-[8] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-2.5 text-white"
          >
            <span className="glass-dark grid size-[68px] place-items-center rounded-full transition-transform duration-200 hover:scale-105 active:scale-[0.96]">
              <Play size={28} fill="currentColor" className="ms-1 rtl:-scale-x-100" />
            </span>
            {current.meta?.duration ? (
              <span dir="ltr" className="glass-dark rounded-full px-2.5 py-0.5 text-[12.5px] font-medium tabular-nums">
                {f.callDuration(Math.max(1, Math.round(Math.min(current.meta.duration, VIDEO_CAP_S))))}
              </span>
            ) : null}
          </button>
        )}

        {/* The music's record, emoji and name tags, where the poster put them, under the sticker. A tap goes through them. */}
        {record?.at && (
          <PlacedView key={`record-${current.id}`} place={record.at} cardW={card.w} cardH={card.h}>
            {record.voice ? <VoiceNoteArt wave={Array.isArray(record.wave) ? record.wave.filter((v) => typeof v === "number") : []} duration={record.dur} progress={musicMs ? progress : 1} playing={!holding} /> : <MusicRecord title={record.title} playing={!holding} audio={musicRef} art={songArtOf(record.art)} />}
          </PlacedView>
        )}
        {decor.length > 0 && (
          // On a video, under its play button and the dimming while a reply is typed; on words, as it was put.
          <div className={cn("pointer-events-none absolute", decorBox ? "z-[6]" : "z-[8]")} style={decorBox ? { left: decorBox.left, top: decorBox.top, width: decorBox.w, height: decorBox.h } : { inset: 0 }}>
            {decor.map((d, i) => (
              <PlacedView key={`${current.id}-${i}`} place={d} cardW={decorBox?.w ?? card.w} cardH={decorBox?.h ?? card.h}>
                {d.kind === "emoji" ? (
                  <EmojiArt e={d.e} />
                ) : d.kind === "sticker" ? (
                  <StickerArt id={d.id} />
                ) : d.kind === "text" ? (
                  <TextArt text={d.text} color={d.color} look={d.look} font={d.font} size={d.size} wrap={d.wrap} />
                ) : (
                  // A name tag opens that person, as a mention in the words does.
                  <button
                    type="button"
                    data-no-hold
                    aria-label={state.users[d.id]?.name ?? d.name}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      openMention(d.id);
                    }}
                    className="pointer-events-auto block transition-transform duration-150 active:scale-[0.96]"
                  >
                    <NameTag name={state.users[d.id]?.name ?? d.name} hue={state.users[d.id]?.hue} photo={state.users[d.id]?.photo} />
                  </button>
                )}
              </PlacedView>
            ))}
          </div>
        )}
        {/* A question or poll sticker, where the poster put it. It takes its own taps. */}
        {sticker && (
          <PlacedView key={current.id} place={sticker} cardW={card.w} cardH={card.h} width={STICKER_WIDTH} interactive>
            {sticker.kind === "question" ? (
              <QuestionSticker prompt={sticker.prompt} mode={own ? "own" : "other"} ownerName={first} onTyping={setAnswering} onAnswer={(text) => sendReply(text, sticker.prompt)} />
            ) : (
              <PollSticker sticker={sticker} mode={own ? "own" : "other"} ownerName={first} myChoice={current.myChoice} tally={current.tally} onVote={(i) => void vote(i)} onResults={() => setViewersOpen(true)} />
            )}
          </PlacedView>
        )}

        {/* The top: a segment for each of the person's updates, then who and when, and the controls. */}
        <motion.div style={{ opacity: chrome }} className="pointer-events-none absolute inset-x-0 top-0 z-10" onFocusCapture={showChrome}>
            <motion.div initial={false} animate={{ opacity: still ? 0 : 1 }} transition={fade} className="flex gap-1 px-3 pt-[max(12px,env(safe-area-inset-top))]" aria-hidden>
              {group.map((id, i) => (
                <span key={id} className={cn("h-[3px] flex-1 overflow-hidden rounded-full", light ? "bg-[#1d1b18]/22" : "bg-white/30")} data-segment-close={present.get(id)?.audience === "close" ? "" : undefined}>
                  {/* The fill is a whole round-ended bar slid in from the start, not one stretched: stretched, its leading end
                      was squashed flat, a square edge running along the line. */}
                  <span
                    className={cn(
                      "block h-full rounded-full",
                      // A close friends update's segment fills green, as its mark is.
                      present.get(id)?.audience === "close" ? "bg-(--close-ring-a)" : light ? "bg-[#1d1b18]" : "bg-white shadow-[0_0_6px_rgb(255_255_255/0.4)]",
                    )}
                    style={{ transform: `translateX(${((i < mineInGroup ? 1 : i === mineInGroup ? progress : 0) - 1) * (dir === "rtl" ? -100 : 100)}%)` }}
                  />
                </span>
              ))}
            </motion.div>
          <motion.div
            initial={false}
            animate={{ opacity: chromeHidden ? 0 : 1, transform: `translateY(${chromeHidden ? -44 : 0}px)` }}
            transition={chromeSlide}
            className={chromeHidden ? "pointer-events-none" : "pointer-events-auto"}
          >
            <div data-no-hold className={cn("flex items-center gap-1 ps-2 pe-3 pt-2.5 pb-2", ink)}>
              <Avatar name={user?.name ?? ""} hue={user?.hue ?? 0} photo={user?.photo} size={36} className="ms-1" />
              <div className="ms-2 min-w-0 flex-1">
                <p className={cn("truncate text-[15px] leading-tight font-semibold", !light && "drop-shadow-[0_1px_6px_rgb(0_0_0/0.45)]")}>{own ? t("status.mine.title") : user?.name}</p>
                <p suppressHydrationWarning className="mt-0.5 flex items-center gap-1.5 text-[12.5px] leading-tight opacity-85">
                  <span className={cn("truncate", music && "shrink-0")}>{when(current.createdAt, now)}</span>
                  {music && (
                    // It gives way first when the line is short (a phone, with Paused beside it): cut off cleanly, never under Paused.
                    <span data-status-music className="flex min-w-0 items-center gap-1 overflow-hidden">
                      <span aria-hidden>·</span>
                      {music.voice ? (
                        <Mic size={12} strokeWidth={2.2} className="shrink-0" />
                      ) : songArtOf(music.art) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={songArtOf(music.art)} alt="" className="size-4 shrink-0 rounded-[4px] object-cover" />
                      ) : (
                        <Music size={12} strokeWidth={2.2} className="shrink-0" />
                      )}
                      <span className="truncate">{music.voice ? t("status.compose.mode.voice") : music.title}</span>
                    </span>
                  )}
                  <AnimatePresence>
                    {stopped && (
                      <motion.span key="paused" initial={{ opacity: 0, transform: "scale(0.9)" }} animate={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(0.9)" }} className="shrink-0 rounded-full bg-current/15 px-1.5 text-[11px] font-medium">
                        {t("status.story.paused")}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </p>
              </div>
              {/* What it does, on one pill; the way out on a key of its own beside it, as in the photo viewer. */}
              <div data-light={light || undefined} className="key-row glass-clear me-2 flex shrink-0 items-center rounded-full">
              {(isVoice || !!music || (isVideo && started)) && (
                <ViewerButton label={muted ? t("status.story.unmute") : t("status.story.mute")} pressed={muted} onClick={() => setMuted((v) => !v)}>
                  {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </ViewerButton>
              )}
              {!waiting && (
                <ViewerButton
                  label={pausedLook ? t("status.story.play") : t("status.story.pause")}
                  onClick={() => {
                    if (isVideo && !started) return setStarted(true);
                    // Paused by the reaction picker rather than by this button: playing again puts the picker away.
                    if (pausedLook && !stopped) {
                      setReactOpen(false);
                      setMoreOpen(false);
                      return;
                    }
                    setStopped((v) => !v);
                  }}
                >
                  {pausedLook ? <Play size={19} fill="currentColor" className="rtl:-scale-x-100" /> : <Pause size={19} fill="currentColor" />}
                </ViewerButton>
              )}
              <ViewerButton
                label={t("status.story.more")}
                haspopup
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 6 });
                }}
              >
                <Ellipsis size={23} strokeWidth={2} />
              </ViewerButton>
              </div>
              <span data-light={light || undefined} className="contents">
                <ViewerButton label={t("status.story.close")} onClick={requestClose}>
                  <X size={22} strokeWidth={2} />
                </ViewerButton>
              </span>
            </div>
            {/* Shared with close friends, shared again from someone else's update, and an update that names you. */}
            {(current.audience === "close" || (!waiting && (current.meta?.reshare || mentionsMe))) && (
              <div className="flex flex-wrap items-center gap-1.5 px-3 pb-1" data-no-hold>
                {current.audience === "close" && <ClosePill onPicture light={light} />}
                {!waiting && current.meta?.reshare && <ReshareLine name={current.meta.reshare.name} light={light} />}
                {!waiting && mentionsMe && (
                  <span data-mentioned-you className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium", light ? "bg-[#1d1b18]/[0.08] text-[#1d1b18]" : "glass-dark text-white")}>
                    <AtSign size={13} strokeWidth={2.2} aria-hidden /> {t("status.mention.you")}
                  </span>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>

        {current.kind !== "text" && current.meta?.caption && (
          <motion.p
            style={{ opacity: chrome }}
            dir="auto"
            className="pointer-events-none absolute inset-x-0 bottom-[calc(max(14px,env(safe-area-inset-bottom))+84px)] z-[8] px-6 text-center text-[15.5px] leading-snug text-white drop-shadow-[0_1px_8px_rgb(0_0_0/0.55)]"
          >
            {current.meta.mentions?.length ? <MentionWords text={current.meta.caption} mentions={current.meta.mentions} /> : current.meta.caption}
          </motion.p>
        )}

        {/* A heart's burst: restrained, rising from the heart button, and not at all under reduced motion. */}
        <AnimatePresence>
          {burst && !reduce && (
            <motion.span
              key={burst.key}
              aria-hidden
              className="pointer-events-none absolute bottom-24 end-6 z-20 text-[40px] leading-none"
              initial={{ y: 0, scale: 0.6, opacity: 0 }}
              animate={{ y: -150, scale: [0.6, 1.25, 1], opacity: [0, 1, 0] }}
              transition={{ duration: 1, ease: "easeOut" }}
              onAnimationComplete={() => setBurst(null)}
            >
              {burst.emoji}
            </motion.span>
          )}
        </AnimatePresence>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>

        {/* The foot: who has seen your own update, or the reply bar under someone else's. */}
        <motion.div style={{ opacity: chrome }} className="pointer-events-none absolute inset-x-0 bottom-0 z-10" onFocusCapture={showChrome}>
          <motion.div
            initial={false}
            animate={{ opacity: chromeHidden ? 0 : 1, transform: `translateY(${chromeHidden ? 72 : 0}px)` }}
            transition={chromeSlide}
            className={chromeHidden ? "pointer-events-none" : "pointer-events-auto"}
          >
            {own ? (
              <div className="flex justify-center px-3 pb-[max(16px,env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  data-no-hold
                  data-viewers-button
                  onClick={(e) => {
                    e.stopPropagation();
                    setViewersOpen(true);
                  }}
                  aria-label={
                    viewers.length === 0 && reactions.length === 0
                      ? t("status.story.noViews")
                      : reactions.length
                        ? t("status.story.viewsAndReactions", { views: t("status.story.views", { count: viewers.length }), reactions: t("status.story.reactions", { count: reactions.length }) })
                        : t("status.story.views", { count: viewers.length })
                  }
                  className="glass-dark flex h-12 items-center gap-3 rounded-full ps-2 pe-4 text-[14px] font-medium whitespace-nowrap transition-[transform,background-color] duration-150 hover:bg-black/55 active:scale-[0.96]"
                >
                  {seenBy.length > 0 && (
                    <span aria-hidden className="flex -space-x-2">
                      {seenBy.map((u, i) => (
                        <Avatar key={`${u.id}-${i}`} name={u.name} hue={u.hue} photo={u.photo} size={28} className="ring-2 ring-black/50" />
                      ))}
                    </span>
                  )}
                  <span>{viewers.length === 0 ? t("status.story.noViews") : t("status.story.seenBy")}</span>
                  {viewers.length > 0 && <span className="tabular-nums opacity-85">{f.number(viewers.length)}</span>}
                  <ChevronUp size={16} strokeWidth={2.2} className="opacity-70" aria-hidden />
                </button>
              </div>
            ) : (
              <div data-no-hold className="flex flex-col gap-2.5 px-3 pb-[max(16px,env(safe-area-inset-bottom))]">
                {mentionsMe && onReshare && !reactOpen && !moreOpen && !replying && !waiting && (
                  <div className="flex justify-center">
                    <button
                      type="button"
                      data-reshare
                      onClick={(e) => {
                        e.stopPropagation();
                        onReshare(current);
                      }}
                      className="glass-dark inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-semibold text-white transition-[transform,background-color] duration-150 hover:bg-black/55 active:scale-[0.96]"
                    >
                      <Repeat2 size={17} strokeWidth={2} aria-hidden /> {t("status.reshare.button")}
                    </button>
                  </div>
                )}
                <AnimatePresence>
                  {moreOpen && (
                    <motion.div key="more" initial={{ opacity: 0, transform: "translateY(12px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(8px)" }} transition={spring}>
                      <EmojiPanel onPick={react} />
                    </motion.div>
                  )}
                  {reactOpen && !moreOpen && (
                    <motion.div
                      key="quick"
                      role="group"
                      aria-label={t("status.story.quick")}
                      initial={{ opacity: 0, transform: "translateY(12px) scale(0.96)" }}
                      animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
                      exit={{ opacity: 0, transform: "translateY(8px) scale(0.97)" }}
                      transition={spring}
                      className="glass-dark mx-auto flex items-center gap-0.5 rounded-full p-1.5"
                    >
                      {STATUS_REACTIONS.map((emoji, i) => (
                        <motion.button
                          key={emoji}
                          type="button"
                          aria-label={t("status.story.reactWith", { emoji })}
                          aria-pressed={current.myReaction === emoji}
                          initial={{ opacity: 0, transform: "translateY(8px) scale(0.6)" }}
                          animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
                          transition={{ ...spring, delay: 0.02 * i }}
                          onClick={() => react(emoji)}
                          className={cn(
                            "grid size-11 place-items-center rounded-full text-[25px] leading-none transition-[transform,background-color] duration-150 hover:scale-110 hover:bg-white/12 active:scale-[0.92]",
                            current.myReaction === emoji && "bg-white/20",
                          )}
                        >
                          {emoji}
                        </motion.button>
                      ))}
                      <button type="button" aria-label={t("status.story.moreReactions")} onClick={() => setMoreOpen(true)} className="ms-0.5 grid size-11 place-items-center rounded-full bg-white/12 transition-colors hover:bg-white/20">
                        <Plus size={20} />
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-react-toggle
                    aria-label={current.myReaction ? t("status.story.reactToMine", { emoji: current.myReaction }) : t("status.story.reactTo")}
                    aria-expanded={reactOpen}
                    onClick={() => {
                      setMoreOpen(false);
                      setReactOpen((v) => !v);
                    }}
                    className="glass-dark grid size-12 shrink-0 place-items-center rounded-full text-white/90 transition-colors hover:bg-black/55"
                  >
                    {current.myReaction ? <span className="text-[20px] leading-none">{current.myReaction}</span> : <Smile size={21} strokeWidth={1.8} />}
                  </button>
                  {!canReply ? (
                    <span className="min-w-0 flex-1" aria-hidden />
                  ) : replying ? (
                    <form
                      className="glass-dark flex h-12 min-w-0 flex-1 items-center gap-1 rounded-full ps-4 pe-1.5"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const text = reply.trim();
                        if (!text) return;
                        setReply("");
                        setReactOpen(false);
                        setReplying(false);
                        (document.activeElement as HTMLElement | null)?.blur();
                        void sendReply(text);
                      }}
                    >
                      <input
                        autoFocus
                        data-focus-free
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        onFocus={() => setTyping(true)}
                        onBlur={() => {
                          setTyping(false);
                          if (!reply.trim()) setReplying(false);
                        }}
                        placeholder={t("status.story.replyTo", { name: first })}
                        dir="auto"
                        className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-white outline-none placeholder:text-white/60"
                        aria-label={t("status.story.replyLabel")}
                        maxLength={4000}
                      />
                      <motion.button
                        type="submit"
                        aria-label={t("status.story.sendReply")}
                        disabled={!reply.trim()}
                        animate={{ transform: `scale(${reply.trim() ? 1 : 0.92})`, opacity: reply.trim() ? 1 : 0.55 }}
                        transition={spring}
                        className="metal-bright grid size-10 shrink-0 place-items-center rounded-full"
                      >
                        <Send size={18} className="rtl:-scale-x-100" />
                      </motion.button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReplying(true)}
                      aria-label={t("status.story.replyTo", { name: first })}
                      className="glass-dark flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-full px-5 text-start text-[15px] text-white/85 transition-colors hover:bg-black/55"
                    >
                      <MessageCircle size={17} strokeWidth={1.9} className="shrink-0 opacity-80" aria-hidden />
                      <span className="truncate">{t("status.story.replyPill")}</span>
                    </button>
                  )}
                  <motion.button
                    type="button"
                    aria-label={t("status.story.reactWith", { emoji: "❤️" })}
                    aria-pressed={hearted}
                    whileTap={reduce ? undefined : { scale: 0.82 }}
                    onClick={() => (hearted ? unreact() : react("❤️"))}
                    className="glass-dark grid size-12 shrink-0 place-items-center rounded-full transition-colors hover:bg-black/55"
                  >
                    <Heart size={22} strokeWidth={2} className={cn("transition-colors duration-200", hearted ? "fill-[#ff4d6d] text-[#ff4d6d]" : "text-white")} aria-hidden />
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>

        <ActionMenu
          open={!!menu}
          onClose={() => setMenu(null)}
          anchor={menu}
          layer="z-[75]"
          title={name}
          items={
            own
              ? [{ key: "delete", label: t("status.story.delete"), icon: Trash2, onSelect: () => setConfirm(true) }]
              : [
                  mutedPerson
                    ? {
                        key: "unmute",
                        label: t("status.unmute"),
                        icon: Bell,
                        onSelect: () => {
                          act({ type: "muteUpdates", userId: rowKey, value: false });
                          toast(t("status.unmutedToast", { name: first }));
                        },
                      }
                    : {
                        key: "mute",
                        label: t("status.mute"),
                        icon: BellOff,
                        onSelect: () => {
                          act({ type: "muteUpdates", userId: rowKey, value: true });
                          toast(t("status.mutedToast", { name: first }));
                        },
                      },
                  ...(canReply ? [{ key: "message", label: t("status.story.message", { name: first }), icon: MessageCircle, onSelect: () => void message() }] : []),
                ]
          }
        />
        {own && <ViewersSheet open={viewersOpen} onClose={() => setViewersOpen(false)} status={current} />}
        <PersonSheet person={profile} onClose={() => setProfile(null)} onMessage={messagePerson} layer="z-[75]" />
        <Sheet open={confirm} onClose={() => setConfirm(false)} title={t("status.story.deleteTitle")} layer="z-[70]">
          <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
            <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("status.story.deleteBody")}</p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="glass" onClick={() => setConfirm(false)}>
                {t("common.cancel")}
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  setConfirm(false);
                  act({ type: "removeStatus", id: current.id });
                  // Deleted, not expired: it leaves the archive on this device too (lib/status-archive.ts).
                  void import("@/lib/status-archive").then((archive) => archive.removeArchived(meId, current.id)).catch(() => undefined);
                  toast(t("status.story.deleted"));
                }}
              >
                <Trash2 size={16} /> {t("common.delete")}
              </Button>
            </div>
          </div>
        </Sheet>
      </motion.div>
    </div>
    </MentionOpen.Provider>
  );
}

// object-cover when the picture is within about an eighth of the card's shape, else object-contain.
// Where a picture of w by h shows on a card, drawn to fill it (cover) or whole (contain): what is put on a video is put there.
function shownAt(w: number | undefined, h: number | undefined, card: { w: number; h: number }, fit: string) {
  if (!w || !h || !card.w || !card.h) return { left: 0, top: 0, w: card.w, h: card.h };
  const k = fit === "object-cover" ? Math.max(card.w / w, card.h / h) : Math.min(card.w / w, card.h / h);
  return { left: (card.w - w * k) / 2, top: (card.h - h * k) / 2, w: w * k, h: h * k };
}

function useFit(w: number | undefined, h: number | undefined) {
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    // The frame is an ancestor, already in the page (its ref isn't attached yet when this runs).
    const el = document.querySelector<HTMLElement>("[data-story-frame]");
    if (!el) return;
    const measure = () => setBox({ w: el.offsetWidth, h: el.offsetHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (!w || !h || !box || !box.h) return "object-contain";
  const media = w / h;
  const frame = box.w / box.h;
  return Math.abs(media - frame) / frame < 0.13 ? "object-cover" : "object-contain";
}

function ViewerButton({ label, pressed, haspopup, onClick, children }: { label: string; pressed?: boolean; haspopup?: boolean; onClick: (e: React.MouseEvent<HTMLButtonElement>) => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      aria-haspopup={haspopup ? "menu" : undefined}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      className="glass-clear press-quiet hit-area relative grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-150 active:scale-[0.92] focus-light"
    >
      {children}
    </button>
  );
}

// Who has seen your update and when, newest first, with the reaction each person sent beside them.
function ViewersSheet({ open, onClose, status }: { open: boolean; onClose: () => void; status: Status }) {
  const { state } = useApp();
  const { t, format: f } = useI18n();
  const now = useNow(30_000);
  const when = useStatusTime();
  const reactions = useMemo(() => new Map((status.reactions ?? []).map((r) => [r.id, r])), [status.reactions]);
  const rows = useMemo(() => {
    const seenAt = new Map((status.viewers ?? []).map((v) => [v.id, v.at]));
    for (const r of status.reactions ?? []) if (!seenAt.has(r.id)) seenAt.set(r.id, r.at);
    return [...seenAt.entries()].map(([id, at]) => ({ id, at })).sort((a, b) => b.at - a.at);
  }, [status.viewers, status.reactions]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of status.reactions ?? []) m.set(r.emoji, (m.get(r.emoji) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [status.reactions]);
  const viewed = status.viewers?.length ?? 0;
  const poll = status.meta?.sticker?.kind === "poll" ? status.meta.sticker : null;
  return (
    <Sheet open={open} onClose={onClose} title={viewed ? t("status.viewers.title", { count: viewed }) : t("status.viewers.views")} layer="z-[70]">
      <div className="px-5 pt-1 pb-6">
        {poll && <PollResults sticker={poll} tally={status.tally ?? []} users={state.users} />}
        {counts.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label={t("status.viewers.reactions")}>
            {counts.map(([emoji, n]) => (
              <span key={emoji} className="glass flex items-center gap-1.5 rounded-full py-1 ps-2 pe-3 text-[14px]">
                <span className="text-[17px] leading-none">{emoji}</span>
                <span className="text-[12.5px] font-semibold text-muted-foreground tabular-nums">{f.number(n)}</span>
              </span>
            ))}
          </div>
        )}
        {rows.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <span className="glass grid size-14 place-items-center rounded-[20px] text-muted-foreground">
              <Eye size={24} strokeWidth={1.6} />
            </span>
            <p className="max-w-[28ch] text-[14px] leading-relaxed text-muted-foreground">{t("status.viewers.none")}</p>
          </div>
        ) : (
          <ul role="list" className="-mx-2 flex flex-col">
            {rows.map((v, i) => {
              const u = state.users[v.id];
              if (!u) return null;
              const r = reactions.get(v.id);
              return (
                <motion.li
                  key={v.id}
                  initial={{ opacity: 0, transform: "translateY(6px)" }}
                  animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
                  transition={{ ...spring, delay: 0.04 + Math.min(i, 12) * 0.035 }}
                  className="flex items-center gap-3.5 rounded-2xl px-2 py-2.5"
                >
                  <Avatar name={u.name} hue={u.hue} photo={u.photo} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-semibold">{u.name}</span>
                    <span suppressHydrationWarning className="block truncate text-[13px] text-muted-foreground">
                      {when(v.at, now)}
                    </span>
                  </span>
                  {r && (
                    <motion.span
                      key={r.emoji}
                      role="img"
                      aria-label={t("status.viewers.reacted", { emoji: r.emoji })}
                      title={t("status.viewers.reacted", { emoji: r.emoji })}
                      initial={{ transform: "scale(0.4)", opacity: 0 }}
                      animate={{ transform: "scale(1)", opacity: 1 }}
                      transition={{ ...spring, delay: 0.12 + Math.min(i, 12) * 0.035 }}
                      className="glass grid size-10 shrink-0 place-items-center rounded-full text-[20px] leading-none"
                    >
                      {r.emoji}
                    </motion.span>
                  )}
                </motion.li>
              );
            })}
          </ul>
        )}
      </div>
    </Sheet>
  );
}
