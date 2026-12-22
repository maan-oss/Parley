"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { Check, Hand, LayoutGrid, Lock, MessageSquareText, Mic, MicOff, MonitorOff, MonitorUp, Pin, PinOff, Rows2, ShieldAlert, SwitchCamera, UserMinus, UserPlus, Users, Volume2, X, PictureInPicture2 } from "lucide-react";
// The camera of a video call, drawn to match the chat header's call keys (call-glyphs.tsx).
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { cn } from "@/lib/cn";
import type { CallMedia, Id } from "@/lib/types";
import { openDirect } from "@/app/actions";
import type { CallReaction } from "./call-controller";
import { AddPeopleSheet, CallButton, callGlow, useFirstFrame, CallHalo, CallHeader, CallMore, CallNotices, CallSheet, CallSwitch, useCameraCount, ControlBar, DeviceKey, EncryptedLine, EndButton, EndedActions, CallStatusLine, FloatingReactions, IslandRule, MinimiseIcon, PoorConnection, ProblemNote, ReactKey, SheetAction, StreamView, TopButton, useCanShareScreen, type MoreItem, type NoticeItem } from "./call-screen";
import { useCallSpeaker, useDeviceChoice } from "./call-devices";
import { useEffectsSupported } from "./camera-effects";
import { EffectsIcon, EffectsLayer, EffectsTray } from "./call-effects";
import { problemDevice } from "./call-media";
import { canMuteNow, GROUP_END_KEY, handQueue, MUTE_LIMIT, type GroupView } from "./group-call-controller";
import { lookalikeOf, mixedScripts } from "@/lib/guest-name";
import { useI18n } from "./i18n";
import { useApp, useCalmMotion, useGroupView } from "./provider";
import { enterCall, fadeAway, foldIfLeft, foldIntoBar, frameOf } from "./call-motion";
import { Band } from "./banner";
import { screenBefore } from "./shell";
import { Avatar, useIsDesktop, useNow, usePrefersReducedMotion } from "./ui";
import { useScreenShareGuard } from "./screen-share-guard";
import { groupCallHref } from "./call-href";
import { useCallPip, useGroupPip } from "./call-pip";

export { groupCallHref };

interface Tile {
  key: string;
  name: string;
  full: string;
  hue: number;
  photo?: string;
  video: boolean;
  stream: MediaStream | null;
  screen: boolean;
  mine?: boolean;
  muted?: boolean;
  hand?: boolean;
  status?: string;
  // Your own camera shows mirrored while it faces you (not the back camera).
  mirror?: boolean;
}

// One shared audio context for every tile's level meter.
let meterContext: AudioContext | null = null;

// Whether a stream has someone talking on it now: its level, read a few times a second. It stays on for a
// moment after the voice stops, so the highlight doesn't flicker between words.
function useSpeaking(stream: MediaStream | null, off: boolean) {
  const [speaking, setSpeaking] = useState(false);
  const audio = stream?.getAudioTracks()[0] ?? null;
  useEffect(() => {
    if (!stream || !audio || off || typeof window === "undefined" || !window.AudioContext) return;
    if (!meterContext) meterContext = new AudioContext();
    const ctx = meterContext;
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    let source: MediaStreamAudioSourceNode;
    try {
      source = ctx.createMediaStreamSource(new MediaStream([audio]));
    } catch {
      return;
    }
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);
    const data = new Uint8Array(analyser.fftSize);
    let on = false;
    let heard = 0;
    const id = window.setInterval(() => {
      analyser.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += ((v - 128) / 128) ** 2;
      const level = Math.sqrt(sum / data.length);
      const now = Date.now();
      if (level > 0.035) {
        heard = now;
        if (!on) {
          on = true;
          setSpeaking(true);
        }
      } else if (on && now - heard > 700) {
        on = false;
        setSpeaking(false);
      }
    }, 160);
    return () => {
      window.clearInterval(id);
      source.disconnect();
      analyser.disconnect();
    };
  }, [stream, audio, off]);
  return speaking && !!audio && !off;
}

// A person's colour on the call's dark stage: the colour of their name in a group chat (name-ink in globals.css, as it
// is in the dark theme), so someone is the same colour in the call as in the chat.
const nameInk = (hue: number) => `oklch(0.79 0.11 ${hue + 25})`;

// A tile with no picture takes a soft light in the person's colour from behind their picture, in the middle of the tile,
// as the one-to-one stage does: the card is theirs, not an empty slate.
const tileWash = (hue: number, compact: boolean) =>
  compact
    ? `radial-gradient(75% 70% at 50% 42%, hsl(${hue} 45% 40% / 0.26) 0%, transparent 78%)`
    : `radial-gradient(62% 60% at 50% 48%, hsl(${hue} 45% 40% / 0.26) 0%, hsl(${hue} 40% 30% / 0.08) 55%, transparent 82%)`;

// How high each dot of a voice line rises while the person talks. Uneven, so the line moves like a voice.
const WAVE = [1.8, 2.6, 3.8, 2.4, 4.6, 3.2, 2, 4, 2.8, 1.8, 3.4, 2.2, 1.6, 2.8, 3.6, 2.2, 4.2, 2.6, 1.8, 3, 2.4, 1.6];

// Someone's voice beside their picture on a tile with no video, as WhatsApp draws it: a dotted line that rises into
// bars while they talk, with a crossed-out microphone before it while they're muted.
function VoiceLine({ on, muted }: { on: boolean; muted: boolean }) {
  const { t } = useI18n();
  const live = on && !muted;
  return (
    <span className="flex min-w-0 flex-1 items-center gap-2">
      {muted && <MicOff size={16} className="shrink-0 text-(--call-dim)" role="img" aria-label={t("calls.tile.muted")} />}
      <span aria-hidden data-on={live || undefined} className="call-wave flex h-7 min-w-0 flex-1 items-center justify-between gap-[3px] overflow-hidden">
        {WAVE.map((h, i) => (
          <span key={i} className={cn("size-[3px] shrink-0 rounded-full transition-colors", live ? "bg-(--call-ink)" : "bg-(--call-dim)/60")} style={{ "--wave": h, animationDelay: `${(i * 0.13) % 0.8}s` } as CSSProperties} />
        ))}
      </span>
    </span>
  );
}

// One person in the call, as WhatsApp draws them. With a picture (their camera or a screen), it fills the tile, with
// their name over its top. Without one, the tile is a slate card: their name across the top in their colour, and their
// picture at the foot with their voice beside it. A ring in their colour shows who is talking. The stream plays
// through the element either way, so a tile with no picture still carries the voice. `compact` is the small tile in
// the strip under a shared screen.
function GroupTile({
  tile,
  fit = "cover",
  avatar,
  className,
  style,
  label,
  compact = false,
  reactions = [],
  onPress,
  onSpeaking,
  moves,
}: {
  tile: Tile;
  fit?: "cover" | "contain";
  avatar: number;
  className?: string;
  style?: CSSProperties;
  label?: string;
  compact?: boolean;
  reactions?: CallReaction[];
  onPress?: () => void;
  onSpeaking?: (key: string) => void;
  // In the grid: what decides where this tile goes. When it changes (someone joins or leaves), the tile moves and resizes to
  // its new place rather than jumping there.
  moves?: string;
}) {
  const { t } = useI18n();
  const speaking = useSpeaking(tile.stream, !!tile.muted);
  // Whoever starts talking becomes the call's current speaker (the speaker view and the spotlight follow them).
  const mine = !!tile.mine;
  useEffect(() => {
    if (speaking && !mine) onSpeaking?.(tile.key);
  }, [speaking, mine, onSpeaking, tile.key]);
  const ref = useRef<HTMLDivElement>(null);
  useTileReport(ref, tile.mine ? null : tile.key, fit);
  // Someone's picture shows once it has a frame to draw; until then their card stays, rather than a black tile. Their card
  // comes back as soon as their picture's track is gone (they are leaving), before the call says they left.
  const videoEl = useRef<HTMLVideoElement | null>(null);
  const pictureEl = useCallback(() => videoEl.current, []);
  const hasPicture = tile.video && !!tile.stream?.getVideoTracks().some((track) => track.readyState === "live");
  const drawn = useFirstFrame(hasPicture, pictureEl);
  // Back on the call from its bar, a picture that was already on starts from a still of it (the bar keeps everyone's video
  // playing), so the card doesn't stand in while the video starts again. The still stays under the video until the picture
  // goes.
  const [poster, setPoster] = useState(() => (hasPicture ? frameOf(tile.stream ?? null, 480) : null));
  if (poster && !hasPicture) setPoster(null);
  const pictured = drawn || (!!poster && hasPicture);
  const mirrored = tile.mine && !tile.screen && tile.mirror !== false;
  const ink = nameInk(tile.hue);
  const name = label ?? tile.name;
  // The corners are drawn from the style, so they stay round while the tile changes size.
  const corner = { borderRadius: compact ? 14 : 18 };
  return (
    <motion.div
      ref={ref}
      layout={moves !== undefined}
      layoutDependency={moves}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={tileMove}
      data-peer={tile.name}
      data-call-tile={tile.key}
      data-speaking={speaking || undefined}
      data-hand={tile.hand || undefined}
      style={pictured ? { ...style, ...corner } : { ...style, ...corner, backgroundImage: tileWash(tile.hue, compact) }}
      role={onPress ? "button" : undefined}
      tabIndex={onPress ? 0 : undefined}
      aria-label={onPress ? tile.full : undefined}
      onClick={onPress}
      onKeyDown={
        onPress
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPress();
              }
            }
          : undefined
      }
      className={cn("relative min-h-0 min-w-0 overflow-hidden bg-(--call-card)", onPress && "cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white", className)}
    >
      {poster && hasPicture && (
        // eslint-disable-next-line @next/next/no-img-element -- a still drawn on this device, under the video until it draws
        <img src={poster} alt="" aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", fit === "contain" ? "object-contain" : "object-cover object-[50%_30%]", mirrored && "-scale-x-100")} />
      )}
      <StreamView
        stream={tile.stream}
        elementRef={(el) => (videoEl.current = el)}
        muted={tile.mine}
        fit={fit}
        mirror={mirrored}
        className={cn("absolute inset-0 size-full transition-opacity duration-300", !drawn && "opacity-0")}
      />
      {pictured ? (
        <motion.div layout="position" layoutDependency={moves} className={cn("pointer-events-none absolute inset-x-0 top-0 flex items-center gap-1.5 bg-gradient-to-b from-black/50 to-transparent [text-shadow:0_1px_2px_rgb(0_0_0/0.55)]", compact ? "px-2 pt-1.5 pb-4" : "px-3 pt-2.5 pb-7")}>
          <span className={cn("min-w-0 truncate font-semibold text-white", compact ? "text-[12px]" : "text-[14px]")}>
            {name}
            {tile.status ? ` · ${tile.status}` : ""}
          </span>
          {tile.muted && <MicOff size={compact ? 12 : 14} className="shrink-0 text-white" role="img" aria-label={t("calls.tile.muted")} />}
        </motion.div>
      ) : compact ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 p-2">
          <Avatar name={tile.full} hue={tile.hue} photo={tile.photo} size={avatar} />
          <span className="flex max-w-full items-center gap-1 text-[12px] font-medium text-(--call-ink)">
            {tile.muted && <MicOff size={12} className="shrink-0 text-(--call-dim)" role="img" aria-label={t("calls.tile.muted")} />}
            <span className="truncate">{name}</span>
          </span>
        </div>
      ) : (
        <>
          <motion.div layout="position" layoutDependency={moves} className="absolute start-3.5 end-3.5 top-3 min-w-0">
            <p className="truncate text-[17px] leading-tight font-semibold md:text-[19px]" style={{ color: ink }}>
              {name}
            </p>
            {tile.status && <p className="mt-0.5 truncate text-[13px] text-(--call-dim)">{tile.status}</p>}
          </motion.div>
          {/* Their picture in the middle, with a crossed-out microphone on its corner while they're muted, and their voice
              as a dotted line across the foot of the tile. */}
          <motion.div layout="position" layoutDependency={moves} className="absolute inset-0 grid place-items-center">
            <span className="relative">
              <Avatar name={tile.full} hue={tile.hue} photo={tile.photo} size={avatar} />
              {tile.muted && (
                <span role="img" aria-label={t("calls.tile.muted")} className="absolute -end-0.5 -bottom-0.5 grid place-items-center rounded-full bg-(--call-key) text-(--call-ink) ring-2 ring-(--call-card)" style={{ width: Math.max(24, Math.min(32, avatar * 0.34)), height: Math.max(24, Math.min(32, avatar * 0.34)) }}>
                  <MicOff size={Math.round(Math.max(24, Math.min(32, avatar * 0.34)) * 0.52)} strokeWidth={2.2} aria-hidden />
                </span>
              )}
            </span>
          </motion.div>
          <motion.div layout="position" layoutDependency={moves} className="absolute inset-x-3.5 bottom-2.5 flex">
            <VoiceLine on={speaking} muted={false} />
          </motion.div>
        </>
      )}
      {tile.hand && (
        <motion.span layout="position" layoutDependency={moves} role="img" aria-label={t("calls.hand.raised")} className={cn("absolute end-2 top-2 grid place-items-center rounded-full bg-white leading-none shadow-[0_4px_12px_-4px_rgb(0_0_0/0.6)]", compact ? "size-6 text-[13px]" : "size-8 text-[17px]")}>
          ✋
        </motion.span>
      )}
      <FloatingReactions reactions={reactions} className={compact ? "start-1 bottom-1 h-24" : "start-2 bottom-12"} />
      <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200", speaking ? "opacity-100" : "opacity-0")} style={{ boxShadow: `inset 0 0 0 2.5px ${ink}` }} />
    </motion.div>
  );
}

// How a tile moves to its new place in the grid: quick, with no give, so the grid settles at once.
const tileMove = { type: "spring", visualDuration: 0.38, bounce: 0 } as const;

// Tells the call how big someone's picture is drawn and whether any of it is on screen (setTile in group-call-controller.ts),
// so the media server sends the size the tile needs, and nothing while it can't be seen.
function useTileReport(ref: RefObject<HTMLDivElement | null>, peerId: Id | null, fit: "cover" | "contain") {
  const { groupController } = useApp();
  useEffect(() => {
    const el = ref.current;
    if (!el || !peerId) return;
    let onScreen = true;
    const video = el.querySelector("video");
    const report = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      const aspect = video?.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : 16 / 9;
      groupController.setTile(peerId, { width, height, aspect, fit, visible: onScreen && width > 0 && height > 0 });
    };
    const sizes = new ResizeObserver(report);
    const seen = new IntersectionObserver((entries) => {
      onScreen = entries[entries.length - 1]?.isIntersecting ?? onScreen;
      report();
    });
    sizes.observe(el);
    seen.observe(el);
    video?.addEventListener("resize", report);
    report();
    return () => {
      sizes.disconnect();
      seen.disconnect();
      video?.removeEventListener("resize", report);
      groupController.setTile(peerId, null);
    };
  }, [ref, peerId, fit, groupController]);
}

// Where each tile goes for two to six people. A phone is tall, so tiles stack, with the first person across
// the top when the count is odd. A computer is wide, so tiles sit side by side, and an odd last row is
// centred under the one above.
// On a computer, more than this many people (six by six) scroll, so no tile gets too small to see a face in.
const DESKTOP_SCROLL_AT = 36;

function gridPlan(count: number, wide: boolean): { cols: number; place: (i: number) => CSSProperties } {
  const span = (n: number, start?: number): CSSProperties => ({ gridColumn: start ? `${start} / span ${n}` : `span ${n} / span ${n}` });
  if (count <= 1) return { cols: 1, place: () => ({}) };
  if (!wide) {
    if (count === 2) return { cols: 1, place: () => ({}) };
    if (count === 3 || count === 5) return { cols: 2, place: (i) => (i === 0 ? span(2) : {}) };
    return { cols: 2, place: () => ({}) };
  }
  if (count === 2 || count === 4) return { cols: 2, place: () => ({}) };
  if (count === 3) return { cols: 4, place: (i) => (i < 2 ? span(2) : span(2, 2)) };
  if (count === 5) return { cols: 6, place: (i) => (i < 3 ? span(2) : span(2, i === 3 ? 2 : 4)) };
  // Seven or more: as square as the count allows (nine people is three by three), and seven across once the grid scrolls.
  if (count > DESKTOP_SCROLL_AT) return { cols: 7, place: () => ({}) };
  return { cols: Math.ceil(Math.sqrt(count)), place: () => ({}) };
}

// The people in a group call (or a call link's room): a grid, or one person large with everyone else in a strip under it:
// a shared screen, the person this person pinned, or in the speaker view whoever is talking.
export type CallLayout = "grid" | "speaker";

function CallGrid({
  tiles,
  pinned = null,
  layout = "grid",
  speaker = null,
  reactions = [],
  onPress,
  onSpeaking,
  solo,
}: {
  tiles: Tile[];
  pinned?: string | null;
  layout?: CallLayout;
  speaker?: string | null;
  reactions?: CallReaction[];
  onPress?: (tile: Tile) => void;
  onSpeaking?: (key: string) => void;
  solo?: ReactNode;
}) {
  const { t } = useI18n();
  const desktop = useIsDesktop();
  // Nobody else here yet and no picture of your own: the call's picture in the middle, as a one-to-one call shows while it
  // rings, not a large empty tile with your name on it.
  if (solo && tiles.length === 1 && tiles[0].mine && !tiles[0].video) {
    return (
      <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center px-6 pt-[calc(max(8px,env(safe-area-inset-top))+96px)]">
        <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-5 py-6">{solo}</div>
      </div>
    );
  }
  // A shared screen takes the big space; then whoever this person pinned; then, in the speaker view, whoever is talking
  // (or the first of the others until someone does).
  const others = tiles.filter((x) => !x.mine);
  const talking = layout === "speaker" ? (others.find((x) => x.key === speaker) ?? others[0] ?? null) : null;
  const spotlight = tiles.find((x) => x.screen && x.stream) ?? tiles.find((x) => x.key === pinned) ?? talking;
  const reactionsOf = (x: Tile) => reactions.filter((r) => r.from === (x.mine ? "me" : x.key));
  const press = (x: Tile) => (onPress ? () => onPress(x) : undefined);
  if (spotlight) {
    const shared = spotlight.screen && !!spotlight.stream;
    return (
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-2 px-2 pt-[calc(env(safe-area-inset-top)+60px)] pb-1 md:gap-2.5 md:px-4">
        <GroupTile
          tile={spotlight}
          fit={shared ? "contain" : "cover"}
          avatar={96}
          className={cn("min-h-0 flex-1", shared && "bg-black")}
          label={shared ? (spotlight.mine ? t("calls.tile.yourScreen") : t("calls.tile.screen", { name: spotlight.name })) : undefined}
          reactions={reactionsOf(spotlight)}
          onPress={press(spotlight)}
          onSpeaking={onSpeaking}
        />
        <div className="no-scrollbar -my-1 flex shrink-0 justify-center-safe gap-2 overflow-x-auto px-1 py-1">
          {tiles
            .filter((x) => x !== spotlight)
            .map((x) => (
              <GroupTile key={x.key} tile={x} avatar={36} compact reactions={reactionsOf(x)} onPress={press(x)} onSpeaking={onSpeaking} className="h-[96px] w-[76px] shrink-0 md:h-[112px] md:w-[168px]" />
            ))}
        </div>
      </div>
    );
  }
  const plan = gridPlan(tiles.length, desktop);
  // The picture at the foot of a tile with no video: larger while the tiles are few and large.
  const avatar = tiles.length === 1 ? (desktop ? 128 : 112) : tiles.length === 2 ? (desktop ? 104 : 88) : tiles.length <= 4 ? (desktop ? 84 : 72) : desktop ? 64 : 56;
  // On a phone, nine people or more would make every tile too small to see: the grid keeps about the size it has for eight
  // (two across, four down) and scrolls, with the top of the next row showing so it's plain there are more. It scrolls below
  // the call's title, never under it. A tile scrolled out of view receives no video until it's back (useTileReport).
  const scroll = desktop ? tiles.length > DESKTOP_SCROLL_AT : tiles.length > 8;
  // In a call that scrolls, whoever is talking moves to the top (WhatsApp's speaker spotlight), so they're never out of sight.
  const lead = scroll ? tiles.find((x) => x.key === speaker && !x.mine) : undefined;
  const ordered = lead ? [lead, ...tiles.filter((x) => x !== lead)] : tiles;
  return (
    <div
      data-scroll={scroll || undefined}
      className={cn(
        "relative z-10 grid min-h-0 flex-1 gap-2 px-2 pb-1 md:gap-2.5 md:px-4",
        scroll ? "no-scrollbar mt-[calc(env(safe-area-inset-top)+60px)] overflow-y-auto overscroll-contain" : "auto-rows-fr pt-[calc(env(safe-area-inset-top)+60px)]",
      )}
      style={{ gridTemplateColumns: `repeat(${plan.cols}, minmax(0, 1fr))`, gridAutoRows: scroll ? (desktop ? "calc((100% - 5 * 0.625rem) / 6.4)" : "calc((100% - 4 * 0.5rem) / 4.4)") : undefined }}
    >
      {/* Someone joining comes in at their place as the others make room; when someone leaves, the rest close up. A grid that
          scrolls doesn't move its tiles: there are too many to follow. */}
      {ordered.map((x, i) => (
        <GroupTile key={x.key} tile={x} avatar={avatar} style={plan.place(i)} reactions={reactionsOf(x)} onPress={press(x)} onSpeaking={onSpeaking} className="min-h-[96px]" moves={scroll ? undefined : `${ordered.length}:${i}:${desktop ? "w" : "n"}`} />
      ))}
    </div>
  );
}

// How long a "Ringing…" stays beside someone rung from the list of people (the server rings them about this long).
const RING_SHOWN_MS = 40_000;

// The middle of a group call or a call link's room: the tiles; what tapping one offers (pin it large, mute them, message
// them, or for your own tile raise your hand); the list of people in the call, with Add people and the group's others to
// ring; and the notice over the call that says who joined, left or raised a hand. `others` are the people in the group who
// aren't in the call (none for a call link's room). `host` is for the person who made a call link, in its room: they let
// people in from its waiting room, can turn "Require approval to join" on and off, and can remove people from the call.
// `admin`: this person is an admin of the group whose voice chat this is: they invite people to speak, put hands down, and
// mute without the limits everyone else has. A call link's maker can also lock the room (`host.locked`). `solo` is what
// the middle shows while this person is alone in the call with their camera off (the group's picture, ringing).
export function GroupStage({
  tiles,
  others,
  people,
  onPeople,
  layout,
  host,
  admin = false,
  solo,
}: {
  tiles: Tile[];
  others: Id[];
  people: boolean;
  onPeople: (open: boolean) => void;
  layout: CallLayout;
  host?: { approval: boolean; onApproval: (on: boolean) => void; locked: boolean; onLock: (on: boolean) => void };
  admin?: boolean;
  solo?: ReactNode;
}) {
  const { state, groupController: controller, toast } = useApp();
  const group = useGroupView();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const now = useNow(1000, true);
  const [pinned, setPinned] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Tile | null>(null);
  const [adding, setAdding] = useState(false);
  const [rung, setRung] = useState<Record<Id, number>>({});
  // The person the link's maker is about to remove, while "Remove {name}?" is up.
  const [removing, setRemoving] = useState<Tile | null>(null);
  // The guest whose name the link's maker is checking before letting them in.
  const [checking, setChecking] = useState<Id | null>(null);
  // Whoever spoke last, for the speaker view and the spotlight.
  const [speaker, setSpeaker] = useState<string | null>(null);
  const onSpeaking = useCallback((key: string) => setSpeaker(key), []);
  const pin = pinned && tiles.some((x) => x.key === pinned) ? pinned : null;
  // The tile the sheet is for, as it is now (it may have muted, or left, since the sheet opened).
  const current = sheet ? (tiles.find((x) => x.key === sheet.key) ?? null) : null;
  const currentPeer = current && !current.mine ? group.peers.find((p) => p.id === current.key) : undefined;
  const person = (id: Id) => state.users[id];
  // A guest's name as the call shows it: "Name (Guest)".
  const guestly = (id: Id, name: string) => (person(id)?.guest ? t("calls.guest.label", { name }) : name);
  const firstName = (id: Id) => guestly(id, person(id)?.name.split(" ")[0] ?? t("common.someone"));
  const fullName = (id: Id) => guestly(id, person(id)?.name ?? t("common.someone"));
  // A guest can't message anyone, and nobody can message a guest: they have no account.
  const iAmGuest = state.me.guest === true;
  const notices: NoticeItem[] = group.notices.map((n) => {
    const u = person(n.userId);
    const name = firstName(n.userId);
    const text =
      n.kind === "joined"
        ? t("calls.notice.joined", { name })
        : n.kind === "left"
          ? t("calls.notice.left", { name })
          : n.kind === "hand"
            ? t("calls.notice.hand", { name })
            : n.kind === "loweredYou"
              ? t("calls.notice.loweredYou", { name })
              : t("calls.notice.mutedYou", { name });
    const line =
      n.kind === "joined"
        ? t("calls.notice.joinedLine")
        : n.kind === "left"
          ? t("calls.notice.leftLine")
          : n.kind === "hand"
            ? t("calls.notice.handLine")
            : n.kind === "loweredYou"
              ? t("calls.notice.loweredYouLine")
              : t("calls.notice.mutedYouLine");
    return { id: n.id, name: fullName(n.userId), hue: u?.hue ?? 200, photo: u?.photo, line, text };
  });
  const message = async (userId: Id) => {
    setSheet(null);
    const r = await openDirect(userId);
    if (!r.ok) return toast(errorText(r));
    // The call goes on in the call bar while the chat is open, in the call screen's place (so its back arrow doesn't open
    // the call again).
    router.replace(`/chats/${r.chatId}`);
  };
  const ring = async (ids: Id[]) => {
    for (const userId of ids) {
      const r = await controller.ring(userId);
      if (!r.ok) {
        toast(errorText(r));
        continue;
      }
      setRung((prev) => ({ ...prev, [userId]: Date.now() }));
    }
  };
  // Why "Mute {name}" can't be used right now, when it can't (WhatsApp's limits on muting someone else).
  const muteBlock =
    currentPeer && !currentPeer.muted && now && !canMuteNow(group, currentPeer, now, admin && group.voiceChat)
      ? (group.muteCounts[currentPeer.id] ?? 0) >= MUTE_LIMIT
        ? t("calls.mute.limit", { name: current!.name })
        : t("calls.mute.wait", { name: current!.name })
      : null;
  // The raised hands in the order they went up: the first is next to speak.
  const queue = handQueue(group.peers).map((p) => p.id);
  const placeOf = (key: string) => queue.indexOf(key) + 1;
  // You first, then the raised hands in their order, then everyone else in the call, as the list in WhatsApp's call does.
  const listed = [
    ...tiles.filter((x) => x.mine),
    ...tiles.filter((x) => !x.mine && x.hand).sort((a, b) => placeOf(a.key) - placeOf(b.key)),
    ...tiles.filter((x) => !x.mine && !x.hand),
  ];
  const addable = others.map((id) => ({ id, name: person(id)?.name ?? t("common.someone"), hue: person(id)?.hue ?? 200, photo: person(id)?.photo }));
  const spotlit = !!pin || layout === "speaker" || tiles.some((x) => x.screen && x.stream);
  // The waiting room, for the link's maker: who asked to join, oldest first.
  const waiting = host ? group.lobby : [];
  const answer = async (userId: Id, allow: boolean) => {
    const r = await controller.answerRequest(userId, allow);
    if (!r.ok) toast(errorText(r));
  };
  const remove = async (x: Tile, block: boolean) => {
    setRemoving(null);
    const r = await controller.removePerson(x.key, block);
    toast(r.ok ? t("calls.remove.done", { name: x.name }) : errorText(r));
  };
  const asking = waiting[0];
  const askingName = asking ? fullName(asking) : "";
  const askingGuest = !!asking && person(asking)?.guest === true;
  const admitAll = async () => {
    const count = waiting.length;
    const r = await controller.answerAll(true);
    toast(r.ok ? t("calls.request.admitted", { count }) : errorText(r));
  };
  // A guest's name, for the check: what they typed, and anyone you know on Parley it looks like (lib/guest-name.ts).
  const checkingName = checking ? (person(checking)?.name ?? "") : "";
  const lookalike = checking ? lookalikeOf(checkingName, Object.values(state.users).filter((u) => !u.guest && u.id !== state.me.id && u.id !== checking)) : null;
  return (
    <>
      <CallGrid tiles={tiles} pinned={pin} layout={layout} speaker={speaker} reactions={group.reactions} onPress={(x) => setSheet(x)} onSpeaking={onSpeaking} solo={solo} />
      <CallNotices
        items={notices}
        lifted={spotlit}
        onDismiss={(id) => controller.dismissNotice(id)}
        before={
          // Someone asking to join, as WhatsApp's waiting room shows it over the call: who, with Deny and Approve. Anyone
          // else waiting is counted under it, and the list of people has them all.
          <AnimatePresence initial={false}>
            {/* A voice chat's admin asked this person to speak: they choose, their microphone is never opened for them. */}
            {group.speakAsk && (
              <motion.div
                key="speak-ask"
                role="alertdialog"
                aria-label={t("group-call.voiceChat.askTitle", { name: firstName(group.speakAsk) })}
                data-speak-ask
                initial={{ opacity: 0, transform: "translateY(10px) scale(0.97)" }}
                animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
                exit={{ opacity: 0, transform: "translateY(6px) scale(0.98)" }}
                transition={{ duration: 0.2 }}
                className="pointer-events-auto mb-2 flex w-full max-w-[380px] items-center gap-3 rounded-[20px] bg-(--call-card)/95 p-2.5 ps-3 text-(--call-ink) shadow-[0_14px_36px_-14px_rgb(0_0_0/0.85)] ring-1 ring-white/[0.07] backdrop-blur-md"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#f5b400] text-[#1f1d1a]" aria-hidden>
                  <Mic size={17} strokeWidth={2.2} />
                </span>
                <p className="min-w-0 flex-1 text-[14px] leading-snug font-medium">{t("group-call.voiceChat.askTitle", { name: firstName(group.speakAsk) })}</p>
                <button type="button" onClick={() => controller.answerSpeak(false)} className="h-9 shrink-0 rounded-full px-3 text-[14px] font-semibold text-(--call-dim) transition-colors hover:bg-white/[0.06] hover:text-white focus-light">
                  {t("group-call.voiceChat.askNotNow")}
                </button>
                <button type="button" onClick={() => controller.answerSpeak(true)} className="h-9 shrink-0 rounded-full bg-white px-3.5 text-[14px] font-semibold text-(--call-stage) transition-transform active:scale-[0.96] focus-light">
                  {t("group-call.voiceChat.askUnmute")}
                </button>
              </motion.div>
            )}
            {asking && (
              <motion.div
                key={`ask-${asking}`}
                role="group"
                aria-label={t("calls.request.text", { name: askingName })}
                initial={{ opacity: 0, transform: "translateY(10px) scale(0.97)" }}
                animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
                exit={{ opacity: 0, transform: "translateY(6px) scale(0.98)" }}
                transition={{ duration: 0.2 }}
                className="pointer-events-auto mb-2 w-full max-w-[380px] rounded-[20px] bg-(--call-card)/95 p-2.5 text-(--call-ink) shadow-[0_14px_36px_-14px_rgb(0_0_0/0.85)] ring-1 ring-white/[0.07] backdrop-blur-md"
              >
                <p role="status" aria-live="polite" className="sr-only">
                  {t("calls.request.text", { name: askingName })}
                </p>
                <div className="flex items-center gap-3 ps-0.5">
                  <Avatar name={askingName} hue={person(asking)?.hue ?? 200} photo={person(asking)?.photo} size={36} />
                  <span className="min-w-0 flex-1">
                    <span aria-hidden className="block truncate text-[14.5px] leading-tight font-semibold">
                      {askingName}
                    </span>
                    {askingGuest ? (
                      // A guest's name is only what they typed: a tap checks it before they're let in.
                      <button
                        type="button"
                        onClick={() => setChecking(asking)}
                        aria-label={t("calls.guestCheck.openName", { name: askingName })}
                        className="-ms-1 inline-flex items-center gap-1 rounded-full px-1 text-[13px] font-medium text-(--call-dim) underline decoration-white/30 underline-offset-2 transition-colors hover:text-white"
                      >
                        <ShieldAlert size={13} aria-hidden /> {t("calls.guestCheck.open")}
                      </button>
                    ) : (
                      <span aria-hidden className="block truncate text-[13px] text-(--call-dim)">
                        {t("calls.request.line")}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => void answer(asking, false)}
                    aria-label={t("calls.request.denyName", { name: askingName })}
                    className="h-9 shrink-0 rounded-full bg-(--call-end) px-3.5 text-[14px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-end-hover) active:scale-[0.96] focus-light"
                  >
                    {t("calls.request.deny")}
                  </button>
                  <button
                    type="button"
                    onClick={() => void answer(asking, true)}
                    aria-label={t("calls.request.approveName", { name: askingName })}
                    className="h-9 shrink-0 rounded-full bg-white/[0.14] px-3.5 text-[14px] font-semibold text-white transition-[transform,background-color] hover:bg-white/[0.2] active:scale-[0.96] focus-light"
                  >
                    {t("calls.request.approve")}
                  </button>
                </div>
                {waiting.length > 1 && (
                  <div className="mt-2 flex items-center gap-2 border-t border-white/[0.07] pt-2">
                    <button type="button" onClick={() => onPeople(true)} className="h-9 min-w-0 flex-1 truncate rounded-full px-3 text-start text-[13px] text-(--call-dim) transition-colors hover:bg-white/[0.06] hover:text-white">
                      {t("calls.request.more", { count: waiting.length - 1 })}
                    </button>
                    <button
                      type="button"
                      onClick={() => void admitAll()}
                      className="h-9 shrink-0 rounded-full bg-(--call-accept) px-3.5 text-[13.5px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.96] focus-light"
                    >
                      {t("calls.request.admitAll", { count: waiting.length })}
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        }
      />

      <CallSheet open={!!current} onClose={() => setSheet(null)} label={current?.full ?? ""}>
        {current && (
          <>
            <div className="flex items-center gap-3 px-5 pt-1 pb-2.5">
              <Avatar name={current.full} hue={current.hue} photo={current.photo} size={44} />
              <p className="min-w-0 truncate text-[16px] font-semibold">{current.mine ? t("common.you") : current.full}</p>
            </div>
            <SheetAction
              icon={pin === current.key ? PinOff : Pin}
              label={pin === current.key ? t("thread.msg.unpin") : t("thread.msg.pin")}
              onClick={() => {
                setPinned(pin === current.key ? null : current.key);
                setSheet(null);
              }}
            />
            {current.mine ? (
              <SheetAction
                icon={Hand}
                label={group.hand ? t("calls.hand.lower") : t("calls.hand.raise")}
                onClick={() => {
                  controller.toggleHand();
                  setSheet(null);
                }}
              />
            ) : (
              <>
                {/* A voice chat's admins ask someone muted to speak: they're asked, their microphone stays theirs. */}
                {admin && group.voiceChat && current.muted && (
                  <SheetAction
                    icon={Mic}
                    label={t("group-call.voiceChat.inviteName", { name: current.name })}
                    onClick={() => {
                      controller.inviteToSpeak(current.key);
                      toast(t("group-call.voiceChat.invited", { name: current.name }));
                      setSheet(null);
                    }}
                  />
                )}
                {!current.muted && (
                  <SheetAction
                    icon={MicOff}
                    label={t("calls.tile.mute", { name: current.name })}
                    note={muteBlock ?? undefined}
                    disabled={!!muteBlock}
                    onClick={() => {
                      controller.muteOther(current.key, admin && group.voiceChat);
                      setSheet(null);
                    }}
                  />
                )}
                {admin && group.voiceChat && current.hand && (
                  <SheetAction
                    icon={Hand}
                    label={t("group-call.voiceChat.lowerName", { name: current.name })}
                    onClick={() => {
                      controller.lowerHandOf(current.key);
                      setSheet(null);
                    }}
                  />
                )}
                {!iAmGuest && !person(current.key)?.guest && <SheetAction icon={MessageSquareText} label={t("calls.tile.message", { name: current.name })} onClick={() => void message(current.key)} />}
                {host && (
                  <SheetAction
                    icon={UserMinus}
                    label={t("calls.remove.name", { name: current.name })}
                    onClick={() => {
                      setRemoving(current);
                      setSheet(null);
                    }}
                  />
                )}
              </>
            )}
          </>
        )}
      </CallSheet>

      <CallSheet open={people} onClose={() => onPeople(false)} label={t("calls.participants.open")}>
        <h2 className="px-5 pt-1 pb-2 text-[16px] font-semibold">{t("calls.participants.title", { count: tiles.length })}</h2>
        {host && (
          <button
            type="button"
            role="switch"
            aria-checked={host.approval}
            onClick={() => host.onApproval(!host.approval)}
            className="flex w-full items-center gap-3 px-5 py-2.5 text-start transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.08] focus-visible:outline-none"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px]">{t("calls.approval.title")}</span>
              <span className="block text-[13px] leading-snug text-(--call-dim)">{t("calls.approval.sub")}</span>
            </span>
            <CallSwitch on={host.approval} />
          </button>
        )}
        {/* Locking the room: nobody new joins or asks to, for the rest of this call. */}
        {host && (
          <button
            type="button"
            role="switch"
            aria-checked={host.locked}
            onClick={() => host.onLock(!host.locked)}
            className="flex w-full items-center gap-3 px-5 py-2.5 text-start transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.08] focus-visible:outline-none"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px]">{t("calls.lock.title")}</span>
              <span className="block text-[13px] leading-snug text-(--call-dim)">{t("calls.lock.sub")}</span>
            </span>
            <CallSwitch on={host.locked} />
          </button>
        )}
        {waiting.length > 0 && (
          <>
            <div className="flex items-center justify-between gap-3 px-5 pt-3 pb-1">
              <h3 className="text-[13px] font-medium text-(--call-dim)">{t("calls.participants.waiting")}</h3>
              {waiting.length > 1 && (
                <button type="button" onClick={() => void admitAll()} className="h-9 rounded-full px-2.5 text-[13.5px] font-semibold text-(--call-accept) transition-colors hover:bg-white/[0.06]">
                  {t("calls.request.admitAll", { count: waiting.length })}
                </button>
              )}
            </div>
            <ul>
              {waiting.map((id) => {
                const u = person(id);
                const name = fullName(id);
                return (
                  <li key={id} className="flex items-center gap-3 px-5 py-2">
                    <Avatar name={name} hue={u?.hue ?? 200} photo={u?.photo} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15.5px]">{name}</span>
                      {u?.guest && (
                        <button type="button" onClick={() => setChecking(id)} aria-label={t("calls.guestCheck.openName", { name })} className="inline-flex items-center gap-1 text-[12.5px] text-(--call-dim) underline decoration-white/30 underline-offset-2 hover:text-white">
                          <ShieldAlert size={12} aria-hidden /> {t("calls.guestCheck.open")}
                        </button>
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => void answer(id, false)}
                      aria-label={t("calls.request.denyName", { name })}
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-white/[0.1] text-white transition-[transform,background-color] hover:bg-(--call-end) active:scale-[0.92] focus-light"
                    >
                      <X size={17} strokeWidth={2.4} aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => void answer(id, true)}
                      aria-label={t("calls.request.approveName", { name })}
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-(--call-accept) text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.92] focus-light"
                    >
                      <Check size={17} strokeWidth={2.6} aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
            <h3 className="px-5 pt-3 pb-1 text-[13px] font-medium text-(--call-dim)">{t("calls.participants.inCall")}</h3>
          </>
        )}
        {others.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onPeople(false);
              setAdding(true);
            }}
            className="flex w-full items-center gap-3 px-5 py-2.5 text-start text-[15.5px] transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.08] focus-visible:outline-none"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--call-accept) text-white">
              <UserPlus size={19} strokeWidth={2.2} aria-hidden />
            </span>
            {t("calls.participants.add")}
          </button>
        )}
        {/* Tapping someone opens what can be done with them, as tapping their tile does. */}
        <ul>
          {listed.map((x) => (
            <li key={x.key}>
              <button
                type="button"
                onClick={() => {
                  onPeople(false);
                  setSheet(x);
                }}
                className="flex w-full items-center gap-3 px-5 py-2.5 text-start transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.08] focus-visible:outline-none"
              >
                <Avatar name={x.full} hue={x.hue} photo={x.photo} size={40} />
                <span className="min-w-0 flex-1 truncate text-[15.5px]">{x.mine ? t("common.you") : x.full}</span>
                {x.hand && (
                  <span
                    role="img"
                    aria-label={!x.mine && placeOf(x.key) > 0 ? t("group-call.voiceChat.handPlace", { count: placeOf(x.key) }) : t("calls.hand.raised")}
                    className="inline-flex items-center gap-1 text-[18px] leading-none"
                  >
                    ✋{!x.mine && placeOf(x.key) > 0 && <span className="text-[13px] font-semibold text-(--call-dim) tabular-nums">{placeOf(x.key)}</span>}
                  </span>
                )}
                {x.muted && <MicOff size={17} className="shrink-0 text-(--call-dim)" role="img" aria-label={t("calls.tile.muted")} />}
              </button>
            </li>
          ))}
        </ul>
        {others.length > 0 && (
          <>
            <h3 className="px-5 pt-4 pb-1 text-[13px] font-medium text-(--call-dim)">{t("calls.participants.others")}</h3>
            <ul>
              {others.map((id) => {
                const u = person(id);
                const name = u?.name ?? t("common.someone");
                const ringing = !!now && now - (rung[id] ?? 0) < RING_SHOWN_MS;
                return (
                  <li key={id} className="flex items-center gap-3 px-5 py-2.5">
                    <Avatar name={name} hue={u?.hue ?? 200} photo={u?.photo} size={40} />
                    <span className="min-w-0 flex-1 truncate text-[15.5px]">{name}</span>
                    {ringing ? (
                      <span className="text-[13.5px] text-(--call-dim)">{t("calls.status.ringing")}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void ring([id])}
                        aria-label={t("calls.participants.ringName", { name })}
                        className="inline-flex h-9 items-center rounded-full bg-white/[0.12] px-4 text-[14px] font-semibold text-white transition-[transform,background-color] hover:bg-white/[0.18] active:scale-[0.96] focus-light"
                      >
                        {t("calls.participants.ring")}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </CallSheet>

      <AddPeopleSheet open={adding} onClose={() => setAdding(false)} people={addable} onAdd={(ids) => void ring(ids)} />

      {/* "Remove {name}?", as WhatsApp asks it of a call link's maker: Remove, or Remove & block. */}
      <CallSheet open={!!removing} onClose={() => setRemoving(null)} label={removing ? t("calls.remove.title", { name: removing.name }) : ""}>
        {removing && (
          <div className="px-5 pt-1">
            <div className="flex items-center gap-3">
              <Avatar name={removing.full} hue={removing.hue} photo={removing.photo} size={44} />
              <h2 className="min-w-0 text-[17px] leading-snug font-semibold">{t("calls.remove.title", { name: removing.name })}</h2>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-(--call-dim)">{t("calls.remove.body")}</p>
            <div className="mt-4 flex flex-col gap-2">
              <button type="button" onClick={() => void remove(removing, false)} className="h-12 rounded-full bg-(--call-end) text-[15.5px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-end-hover) active:scale-[0.98] focus-light">
                {t("calls.remove.remove")}
              </button>
              {/* A guest has no account to block: Remove only, as WhatsApp offers for guests. */}
              {!person(removing.key)?.guest && (
                <button type="button" onClick={() => void remove(removing, true)} className="h-12 rounded-full bg-white/[0.1] text-[15.5px] font-semibold text-white transition-[transform,background-color] hover:bg-white/[0.16] active:scale-[0.98] focus-light">
                  {t("calls.remove.block")}
                </button>
              )}
              <button type="button" onClick={() => setRemoving(null)} className="h-12 rounded-full text-[15.5px] font-semibold text-(--call-dim) transition-colors hover:bg-white/[0.06] hover:text-white focus-light">
                {t("common.cancel")}
              </button>
            </div>
          </div>
        )}
      </CallSheet>

      {/* Checking a guest before letting them in: the name exactly as they typed it, that nobody has checked it, and anyone
          you know on Parley it looks like (someone with an account would join with it, not as a guest). */}
      <CallSheet open={!!checking && waiting.includes(checking)} onClose={() => setChecking(null)} label={checking ? t("calls.guestCheck.title", { name: fullName(checking) }) : ""}>
        {checking && (
          <div className="px-5 pt-1" data-guest-check>
            <div className="flex items-center gap-3">
              <Avatar name={checkingName} hue={person(checking)?.hue ?? 200} size={44} />
              <h2 className="min-w-0 text-[17px] leading-snug font-semibold">{t("calls.guestCheck.title", { name: fullName(checking) })}</h2>
            </div>
            <div className="mt-3 rounded-[16px] bg-white/[0.06] px-4 py-3">
              <p className="text-[12.5px] font-medium text-(--call-dim)">{t("calls.guestCheck.typed")}</p>
              <p className="mt-0.5 text-[17px] leading-snug font-semibold break-words" dir="auto">
                <bdi>{checkingName}</bdi>
              </p>
            </div>
            <p className="mt-2.5 text-[13.5px] leading-relaxed text-(--call-dim)">{t("calls.guestCheck.none")}</p>
            {(lookalike || mixedScripts(checkingName)) && (
              <div role="alert" className="mt-3 flex gap-2.5 rounded-[16px] bg-[#f5b400]/[0.16] px-3.5 py-3 text-[13.5px] leading-relaxed text-[#ffd666]">
                <ShieldAlert size={18} className="mt-0.5 shrink-0" aria-hidden />
                <span>{lookalike ? t("calls.guestCheck.lookalike", { contact: lookalike.name }) : t("calls.guestCheck.mixed")}</span>
              </div>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setChecking(null);
                  void answer(checking, false);
                }}
                className="h-12 rounded-full bg-white/[0.1] text-[15.5px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-end) active:scale-[0.98] focus-light"
              >
                {t("calls.request.deny")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setChecking(null);
                  void answer(checking, true);
                }}
                className="h-12 rounded-full bg-(--call-accept) text-[15.5px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.98] focus-light"
              >
                {t("calls.request.approve")}
              </button>
            </div>
          </div>
        )}
      </CallSheet>
    </>
  );
}

// Everyone in a group call as tiles: the others in the order they came, and you last, as WhatsApp does.
// A guest (no account) is named as WhatsApp names them: "Name (Guest)", on the tile and everywhere in the call.
export function callTiles(
  group: GroupView,
  inCall: boolean,
  me: { name: string; full: string; hue: number; photo?: string },
  users: Record<Id, { name: string; hue: number; photo?: string; guest?: boolean } | undefined>,
  words: { someone: string; connecting: string; failed: string; guest?: (name: string) => string },
): Tile[] {
  if (!inCall) return [];
  const mine: Tile = {
    key: "me",
    name: me.name,
    full: me.full,
    hue: me.hue,
    photo: me.photo,
    video: group.cameraOn || group.sharing,
    stream: group.sharing ? group.screenStream : group.localStream,
    screen: group.sharing,
    mine: true,
    muted: group.muted,
    hand: group.hand,
    mirror: group.facing === "user",
  };
  return [
    ...group.peers.map((p): Tile => {
      const u = users[p.id];
      const asGuest = (name: string) => (u?.guest && words.guest ? words.guest(name) : name);
      return {
        key: p.id,
        name: u ? asGuest(u.name.split(" ")[0]) : words.someone,
        full: u ? asGuest(u.name) : words.someone,
        hue: u?.hue ?? 200,
        photo: u?.photo,
        video: p.video && !!p.stream,
        stream: p.stream,
        screen: p.screen,
        muted: p.muted,
        hand: p.hand,
        status: p.failed ? words.failed : p.connected ? undefined : words.connecting,
      };
    }),
    mine,
  ];
}

// The camera's chips at the top of a group call (or a call link's room) while it's on: switch camera on a phone with two,
// and the effects wand.
export function CameraChips({ onEffects }: { onEffects: () => void }) {
  const { groupController: controller, state } = useApp();
  const group = useGroupView();
  const { t } = useI18n();
  const on = group.phase === "live" && group.cameraOn && !group.sharing;
  const cameras = useCameraCount(on);
  const effectsOk = useEffectsSupported() && state.settings.allowCameraEffects !== false;
  if (!on) return null;
  return (
    <>
      {cameras > 1 && (
        <TopButton label={t("calls.control.flip")} onClick={() => void controller.flipCamera()}>
          <SwitchCamera size={19} strokeWidth={2} />
        </TopButton>
      )}
      {effectsOk && (
        <TopButton label={t("calls.effects.open")} onClick={onEffects}>
          <EffectsIcon size={19} strokeWidth={2} />
        </TopButton>
      )}
    </>
  );
}

// The effects tray over a group call (or a call link's room).
export function GroupEffects({ onClose }: { onClose: () => void }) {
  const { groupController: controller } = useApp();
  const group = useGroupView();
  return (
    <EffectsLayer>
      <EffectsTray stream={group.localStream} mirror={group.facing === "user"} onChange={(patch) => void controller.setEffects(patch)} onClose={onClose} />
    </EffectsLayer>
  );
}

// The controls of a group call or a call link's room, in WhatsApp's order: more (reactions, raise hand, the people in the
// call, the speaker view), camera, mute, then the red key to leave. A computer picks devices from the camera and microphone
// keys, has the reactions and raise hand on the island, adds screen sharing, and sets the red key apart with a hairline.
export function GroupControls({ onPeople, layout, onLayout }: { onPeople: () => void; layout: CallLayout; onLayout: (layout: CallLayout) => void }) {
  const { groupController: controller } = useApp();
  const group = useGroupView();
  const { t } = useI18n();
  const desktop = useIsDesktop();
  const canShare = useCanShareScreen();
  const choice = useDeviceChoice();
  // Sharing the screen while someone in the call wasn't a contact before it (a call link's guests, say) asks first.
  const shareGuard = useScreenShareGuard(group.phase === "live" ? group.callId : null, group.peers.map((p) => p.id).sort().join(","));
  const toggleShare = () => (group.sharing ? void controller.stopScreen() : shareGuard.guard(() => void controller.startScreen()));
  // Picture in picture shows whoever is talking (call-pip.tsx). Their voices are only listened to while it is open.
  const [floating, setFloating] = useState(false);
  const pipCall = useGroupPip(floating);
  const speakerId = pipCall?.group && pipCall.stream ? (group.peers.find((p) => p.stream === pipCall.stream)?.id ?? null) : null;
  const speakerVideo = useCallback(() => (speakerId ? document.querySelector<HTMLVideoElement>(`[data-call-tile="${CSS.escape(speakerId)}"] video`) : null), [speakerId]);
  const pip = useCallPip(pipCall, speakerVideo);
  if (floating !== pip.open) setFloating(pip.open);
  const pipLabel = pip.open ? t("calls.pip.close") : t("calls.control.pip");
  const items: MoreItem[] = [
    { label: t("calls.participants.open"), icon: Users, onSelect: onPeople },
    layout === "grid" ? { label: t("calls.layout.speaker"), icon: Rows2, onSelect: () => onLayout("speaker") } : { label: t("calls.layout.grid"), icon: LayoutGrid, onSelect: () => onLayout("grid") },
    ...(canShare && !desktop ? [{ label: group.sharing ? t("calls.control.stopSharing") : t("calls.control.shareScreen"), icon: group.sharing ? MonitorOff : MonitorUp, onSelect: toggleShare }] : []),
    ...(!desktop && pip.available ? [{ label: pipLabel, icon: PictureInPicture2, onSelect: () => void pip.toggle() }] : []),
  ];
  const cameraKey = <CallButton label={group.cameraOn ? t("calls.control.cameraOff") : t("calls.control.cameraOn")} icon={Video} on={group.cameraOn} onClick={() => controller.toggleCamera()} />;
  const micKey = <CallButton label={group.muted ? t("calls.control.unmute") : t("calls.control.mute")} icon={MicOff} on={group.muted} pressed={group.muted} onClick={() => controller.toggleMute()} />;
  const speaker = useCallSpeaker(group.phase === "live", group.cameraOn || group.peers.some((p) => p.video || p.screen));
  return (
    <ControlBar>
      <CallMore
        onReact={(emoji) => controller.react(emoji)}
        hand={desktop ? undefined : { up: group.hand, toggle: () => controller.toggleHand() }}
        items={items}
        noise={{ on: choice.noise, set: (on) => void controller.setNoise(on) }}
        quality={group.quality}
      />
      {desktop ? (
        <DeviceKey kind="camera" onPick={(deviceId) => void controller.switchCamera(deviceId)}>
          {cameraKey}
        </DeviceKey>
      ) : (
        cameraKey
      )}
      {speaker.available && <CallButton label={speaker.on ? t("calls.control.speakerOff") : t("calls.control.speakerOn")} icon={Volume2} on={speaker.on} pressed={speaker.on} onClick={speaker.toggle} />}
      {desktop ? (
        <DeviceKey kind="mic" onPick={(deviceId) => void controller.switchMic(deviceId)}>
          {micKey}
        </DeviceKey>
      ) : (
        micKey
      )}
      {desktop && <ReactKey onReact={(emoji) => controller.react(emoji)} />}
      {desktop && <CallButton label={group.hand ? t("calls.hand.lower") : t("calls.hand.raise")} icon={Hand} on={group.hand} pressed={group.hand} onClick={() => controller.toggleHand()} />}
      {canShare && desktop && (
        <CallButton
          label={group.sharing ? t("calls.control.stopSharing") : t("calls.control.shareScreen")}
          icon={group.sharing ? MonitorOff : MonitorUp}
          on={group.sharing}
          onClick={toggleShare}
        />
      )}
      {desktop && pip.available && <CallButton label={pipLabel} icon={PictureInPicture2} on={pip.open} pressed={pip.open} onClick={() => void pip.toggle()} />}
      {desktop && <IslandRule />}
      <EndButton label={t("calls.control.leave")} onClick={() => void controller.leave()} />
      {shareGuard.sheet}
      {pip.portal}
    </ControlBar>
  );
}

// The call screen for one group. "start" rings the group, "join" joins a call already going, and "in" is a
// person who has just accepted (or came back to the page mid-call, which joins again to re-link).
// The group call screen for the address it is on, read on the device (as CallScreenHere), so it opens with nothing fetched.
// `cam=off` joins with the camera off ("Turn off your video" on the ring); `ring` lists the people picked to ring (Select
// people), comma-separated.
export function GroupCallScreenHere() {
  const { id } = useParams<{ id: string }>();
  const query = useSearchParams();
  const dir = query.get("dir");
  const ring = query.get("ring");
  return (
    <GroupCallScreen
      chatId={id}
      media={query.get("media") === "video" ? "video" : "voice"}
      dir={dir === "start" ? "start" : dir === "in" ? "in" : "join"}
      cameraOff={query.get("cam") === "off"}
      ring={ring ? ring.split(",").filter(Boolean) : undefined}
    />
  );
}

export function GroupCallScreen({ chatId, media, dir, cameraOff = false, ring }: { chatId: Id; media: CallMedia; dir: "start" | "join" | "in"; cameraOff?: boolean; ring?: Id[] }) {
  const { state, groupController: controller } = useApp();
  const group = useGroupView();
  const { t, format, errorText } = useI18n();
  const router = useRouter();
  const desktop = useIsDesktop();
  const now = useNow(1000, true);
  const started = useRef(false);
  const chat = state.chats.find((c) => c.id === chatId);
  const onThis = group.chatId === chatId;
  const inCall = onThis && group.phase === "live";
  const ended = onThis && group.phase === "ended";
  const liveHere = group.live[chatId];
  const [closed, setClosed] = useState<GroupView["error"]>(null);
  const [attempt, setAttempt] = useState(0);
  const [people, setPeople] = useState(false);
  const [layout, setLayout] = useState<CallLayout>("grid");
  const [effects, setEffects] = useState(false);
  const calmMotion = useCalmMotion();
  const reduceMotion = usePrefersReducedMotion() || calmMotion;
  // The screen's way in, as its stage is put in the page (call-motion.ts). Opened under the group's ring, it is already
  // covered and needs none: the ring fades off it.
  const stage = useRef<HTMLDivElement | null>(null);
  const entered = useRef(false);
  const answering = dir === "in" && group.chatId === chatId && group.phase === "incoming";
  const placeStage = (el: HTMLDivElement | null) => {
    stage.current = el;
    if (!el || entered.current) return;
    entered.current = true;
    if (!answering) enterCall(el, reduceMotion);
  };

  // Starting or joining happens once per visit, and again after "Try again".
  // Only the first visit starts or joins; the rest is read as it is then.
  const startOrJoin = useEffectEvent(() => {
    if (started.current || !chat) return;
    // Already in this call (accepted on the ring, so the visit opens with dir "in"): that is this visit's start. Otherwise
    // leaving the call would find no start and join it again.
    if (onThis && group.phase === "live") {
      started.current = true;
      return;
    }
    // Accepted on the ring: the join starts here, once this page is on screen (see IncomingGroupCall).
    if (dir === "in" && onThis && group.phase === "incoming") {
      started.current = true;
      void controller.accept({ camera: !cameraOff });
      return;
    }
    if (group.phase === "live" || group.phase === "incoming") return;
    if (dir === "start") {
      started.current = true;
      void controller.start(chat.id, chat.name, chat.hue, media, { ring });
    } else if (liveHere) {
      started.current = true;
      void controller.join(chat.id, chat.name, chat.hue, { camera: !cameraOff });
    }
  });
  const callChatId = chat?.id;
  const phase = group.phase;
  useEffect(() => {
    startOrJoin();
  }, [dir, media, callChatId, phase, liveHere, attempt]);
  // The group's admins, whose asks to speak and lowered hands a voice chat takes.
  const adminList = chat?.admins.join(",") ?? "";
  useEffect(() => {
    controller.setAdmins(adminList ? adminList.split(",") : []);
  }, [controller, adminList]);

  // A call that was on and ended plainly (everyone left, or this person did) closes by itself after a moment, as a
  // one-to-one call's does; one that ended any other way waits for Done, so its reason can be read.
  const closesItself = ended && group.endReason === "hangup" && !group.error;
  const closeNow = useEffectEvent(() => {
    fadeAway(stage.current, reduceMotion);
    controller.reset();
    router.replace(`/chats/${chatId}`);
  });
  useEffect(() => {
    if (!closesItself) return;
    const timer = window.setTimeout(closeNow, 2400);
    return () => window.clearTimeout(timer);
  }, [closesItself]);

  // Left by the phone's back gesture (or the browser's back) while in the call: it folds into the call bar all the same.
  const leaving = useRef({ inCall, reduceMotion });
  useLayoutEffect(() => {
    leaving.current = { inCall, reduceMotion };
  });
  useLayoutEffect(
    () => () => {
      if (leaving.current.inCall) foldIfLeft(stage.current, leaving.current.reduceMotion);
    },
    [],
  );

  if (!chat) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-muted-foreground">{t("group-call.gone")}</p>
        <button onClick={() => router.replace("/calls")} className="glass h-11 rounded-full px-5 text-[15px] font-medium">{t("calls.backToCalls")}</button>
      </div>
    );
  }

  const elsewhere = !onThis && group.phase === "live";
  const nothingHere = !onThis && !liveHere;
  const elapsed = group.startedAt && now ? Math.max(0, Math.floor((now - group.startedAt) / 1000)) : 0;
  const others = inCall ? group.peers : [];
  const tiles = callTiles(group, inCall, { name: t("common.you"), full: state.me.name, hue: state.me.hue, photo: state.me.photo }, state.users, {
    someone: t("common.someone"),
    connecting: t("calls.status.connecting"),
    failed: t("calls.tile.failed"),
    guest: (name) => t("calls.guest.label", { name }),
  });
  const deviceStop = ended && group.endReason === "permission" && !!group.error;
  // Alone in the call so far, with no picture: the group's picture rings in the middle, under a large title.
  const solo = inCall && others.length === 0 && !group.cameraOn && !group.sharing;

  // While the call runs with others in it, the status line is its clock (see CallStatusLine).
  const timerShown = !elsewhere && !nothingHere && group.phase === "live" && others.length > 0 && !group.reconnecting && !group.held;
  const statusText = (() => {
    if (elsewhere) return t("calls.status.elsewhere");
    if (nothingHere) return t("group-call.nothingHere");
    switch (group.phase) {
      case "live":
        if (group.reconnecting) return t("calls.status.reconnecting");
        if (group.held) return t("calls.status.onHold");
        // Alone so far: ringing the group, unless others are in the call already and this person's link to them is still
        // being made (they joined it).
        if (others.length === 0) return (liveHere?.count ?? 0) > 1 ? t("calls.status.connecting") : t("calls.status.ringing");
        return format.callDuration(elapsed);
      case "ended":
        return group.error && !problemDevice(group.error) ? errorText(group.error) : t(GROUP_END_KEY[group.endReason ?? ""] ?? "calls.status.ended");
      default:
        return t("calls.status.connecting");
    }
  })();

  const done = () => {
    fadeAway(stage.current, reduceMotion);
    controller.reset();
    router.replace(`/chats/${chatId}`);
  };
  // Minimised, the call screen folds up into the call bar as the chat comes in under it (call-motion.ts).
  const back = () => {
    if (inCall) foldIntoBar(stage.current, reduceMotion);
    if (screenBefore() === `/chats/${chatId}`) router.back();
    else router.replace(`/chats/${chatId}`);
  };
  const retry = () => {
    controller.reset();
    started.current = false;
    setAttempt((n) => n + 1);
  };
  const pill = inCall && group.error && group.error !== closed ? group.error : null;
  const effectsShown = effects && inCall && group.cameraOn && !group.sharing;
  // The group's others, who can be rung from the list of people in the call.
  const inIds = new Set(group.peers.map((p) => p.id));
  const outside = inCall ? chat.memberIds.filter((id) => id !== state.me.id && !inIds.has(id)) : [];

  return (
    <div ref={placeStage} className="focus-light relative flex min-h-0 flex-1 flex-col overflow-hidden bg-(--call-stage) text-white select-none">
      {/* Before anyone else is in the call and after it ends, the group's colour lights the stage behind its picture, as on a
          one-to-one call, and dims once it's over. */}
      {(!inCall || solo) && <div aria-hidden className={cn("pointer-events-none absolute inset-0 transition-opacity duration-700 ease-out", ended ? "opacity-40" : "opacity-100")} style={{ background: callGlow(chat.hue) }} />}
      {/* The top, as WhatsApp lays it out: the minimise chip, the group's name with its lock and clock (or, before the call
          is up, "End-to-end encrypted" alone), and the add-people chip that opens the list of people in the call. */}
      {inCall ? (
        <CallHeader
          large={solo}
          start={
            <TopButton label={t("calls.control.minimise")} onClick={back}>
              <MinimiseIcon />
            </TopButton>
          }
          title={chat.name}
          status={
            <>
              <Lock size={11} strokeWidth={2.5} className="shrink-0" role="img" aria-label={t("calls.screen.encrypted")} />
              <CallStatusLine className="truncate tabular-nums" text={statusText} running={timerShown} />
            </>
          }
          end={
            <>
              <TopButton label={t("calls.participants.open")} onClick={() => setPeople(true)}>
                <UserPlus size={19} strokeWidth={2.1} />
              </TopButton>
              <CameraChips onEffects={() => setEffects(true)} />
            </>
          }
        />
      ) : ended && !deviceStop ? (
        // Over: the name where it was during the call, over how it ended, as a one-to-one call's end.
        <CallHeader
          large
          start={null}
          title={chat.name}
          status={
            <>
              <CallStatusLine className="truncate" text={statusText} running={false} />
              {group.endReason === "hangup" && group.startedAt && group.endedAt && (
                <>
                  <span aria-hidden>·</span>
                  <span className="shrink-0 tabular-nums">{format.callDuration(Math.max(0, Math.floor((group.endedAt - group.startedAt) / 1000)))}</span>
                </>
              )}
            </>
          }
        />
      ) : !deviceStop ? (
        // Joining, or nothing to join here: the name where the ring had it and the call will keep it.
        <CallHeader
          large
          start={null}
          title={chat.name}
          status={
            <>
              <Lock size={11} strokeWidth={2.5} className="shrink-0" role="img" aria-label={t("calls.screen.encrypted")} />
              <CallStatusLine className="truncate tabular-nums" text={statusText} running={timerShown} />
            </>
          }
        />
      ) : (
        <div className="absolute inset-x-0 top-0 z-20 px-3 pt-[max(10px,env(safe-area-inset-top))]">
          <EncryptedLine className="pt-3.5" />
        </div>
      )}
      {inCall && group.quality === "poor" && !group.reconnecting && <PoorConnection className="absolute inset-x-0 top-[calc(max(10px,env(safe-area-inset-top))+60px)] z-20" />}

      {inCall && (
        <GroupStage
          tiles={tiles}
          others={outside}
          people={people}
          onPeople={setPeople}
          layout={layout}
          admin={chat.admins.includes(state.me.id)}
          solo={solo ? <CallHalo name={chat.name} hue={chat.hue} photo={chat.photo} size={desktop ? 168 : 156} ringing /> : undefined}
        />
      )}

      {!inCall && (
        <div className={cn("relative z-10 flex min-h-0 flex-1 flex-col items-center px-6 text-center", deviceStop ? "pt-[calc(max(8px,env(safe-area-inset-top))+64px)]" : "pt-[calc(max(8px,env(safe-area-inset-top))+96px)]")}>
          {deviceStop && (
            <div className="max-w-full">
              <h1 className="truncate text-[28px] font-semibold tracking-[-0.01em] md:text-[32px]">{chat.name}</h1>
            </div>
          )}
          <div className="flex min-h-0 w-full flex-1 flex-col items-center justify-center gap-6 py-6">
            <CallHalo name={chat.name} hue={chat.hue} photo={chat.photo} size={desktop ? 168 : 156} />
            {deviceStop && group.error && <ProblemNote problem={group.error} className="w-full max-w-[400px]" />}
          </div>
        </div>
      )}

      {pill && (
        <div className="relative z-20 mx-auto mt-2 w-[calc(100%-32px)] max-w-[420px]">
          <ProblemNote problem={pill} onDismiss={() => setClosed(pill)} />
        </div>
      )}

      {/* The foot: the controls, the keys after the call, or the way back to the chat. While the group's picture is in the
          middle it is as tall as the ring's keys, so the picture holds its place from the ring into the call. */}
      <div data-call-keys className={cn("relative z-20 flex shrink-0 flex-col justify-end", (!inCall || solo) && "min-h-[calc(max(16px,env(safe-area-inset-bottom))+162px)] md:min-h-[calc(max(32px,env(safe-area-inset-bottom))+105px)]")}>
        {inCall && <GroupControls onPeople={() => setPeople(true)} layout={layout} onLayout={setLayout} />}
        {ended && <EndedActions onDone={done} again={deviceStop ? { label: t("calls.end.tryAgain"), onClick: retry } : undefined} />}
        {(elsewhere || nothingHere) && !ended && (
          <div className="flex justify-center pb-[max(28px,env(safe-area-inset-bottom))]">
            <button onClick={back} className="h-12 rounded-full bg-white px-8 text-[15px] font-semibold text-(--call-stage) transition-transform active:scale-[0.96] focus-light">
              {t("info.backToChat")}
            </button>
          </div>
        )}
      </div>
      <AnimatePresence>{effectsShown && <GroupEffects key="effects" onClose={() => setEffects(false)} />}</AnimatePresence>
    </div>
  );
}

// A call going on in this group, shown above the messages, with a way in. Hidden while the person is in it.
export function GroupCallBanner({ chatId }: { chatId: Id }) {
  const { state } = useApp();
  const group = useGroupView();
  const t = useI18n().t;
  const chat = state.chats.find((c) => c.id === chatId);
  const router = useRouter();
  const live = group.live[chatId];
  const inThis = group.chatId === chatId && group.phase === "live";
  // A voice chat shows docked at the foot of the chat instead (voice-chat.tsx).
  const show = !!live && !inThis && !live.voiceChat;
  return (
    <AnimatePresence initial={false}>
      {show && live && (
        <Band key="group-live" onClick={() => router.push(groupCallHref(chatId, live.media, live))} label={t("group-call.banner.label")}>
          <span className="relative shrink-0">
            <Avatar name={chat?.name ?? t("chats.palette.group")} hue={chat?.hue ?? 200} photo={chat?.photo} size={34} />
            <span className="metal absolute -end-1 -bottom-1 grid size-[18px] place-items-center rounded-full ring-2 ring-background">
              {live.media === "video" ? <Video size={10} /> : <Phone size={10} />}
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 text-[12px] font-semibold text-(--fresh-ink)">
              <span aria-hidden className="relative grid size-2 place-items-center">
                <span className="absolute size-2 animate-ping rounded-full bg-(--fresh) opacity-60" />
                <span className="size-1.5 rounded-full bg-(--fresh)" />
              </span>
              {t("group-call.banner.title")}
            </span>
            <span className="block truncate text-[14px] tabular-nums">{t("group-call.banner.count", { count: live.count })}</span>
          </span>
          {/* In this call on another device: WhatsApp's green Join here moves it to this one. */}
          {live.members?.includes(state.me.id) ? (
            <span className="grid h-9 shrink-0 place-items-center rounded-full bg-(--call-accept) px-4 text-[14px] font-semibold text-white">{t("calls.start.joinHere")}</span>
          ) : (
            <span className="metal grid h-9 shrink-0 place-items-center rounded-full px-4 text-[14px] font-semibold">{t("group-call.banner.join")}</span>
          )}
        </Band>
      )}
    </AnimatePresence>
  );
}
