"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Hand, Lock, MessageSquare, MicOff, MonitorOff, MonitorUp, Phone, Pin, PinOff, UserPlus, Users, Video } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CallMedia, Id } from "@/lib/types";
import { openDirect } from "@/app/actions";
import type { CallReaction } from "./call-controller";
import { CallButton, CallHalo, CallMenu, CallNotices, CallSheet, ControlBar, EncryptedLine, EndButton, EndedActions, CallStatusLine, FloatingReactions, MinimiseIcon, ProblemNote, SheetAction, StreamView, TopButton, useCanShareScreen } from "./call-screen";
import { problemDevice } from "./call-media";
import { GROUP_END_KEY, type GroupLive, type GroupView } from "./group-call-controller";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Band } from "./banner";
import { Avatar, useIsDesktop, useNow } from "./ui";

// Where the group's call button leads: joining when a call is already going on, starting one otherwise.
export function groupCallHref(chatId: Id, media: CallMedia, live?: GroupLive) {
  return `/group-call/${chatId}?media=${media}&dir=${live ? "join" : "start"}`;
}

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
    meterContext ??= new AudioContext();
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
      <span aria-hidden data-on={live || undefined} className="call-wave flex h-7 min-w-0 flex-1 items-center gap-[3px] overflow-hidden">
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
}) {
  const { t } = useI18n();
  const speaking = useSpeaking(tile.stream, !!tile.muted);
  const ref = useRef<HTMLDivElement>(null);
  useTileReport(ref, tile.mine ? null : tile.key, fit);
  const ink = nameInk(tile.hue);
  const name = label ?? tile.name;
  return (
    <div
      ref={ref}
      data-peer={tile.name}
      data-speaking={speaking || undefined}
      data-hand={tile.hand || undefined}
      style={style}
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
      className={cn("relative min-h-0 min-w-0 overflow-hidden rounded-[18px] bg-(--call-card)", onPress && "cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white", className)}
    >
      <StreamView
        stream={tile.stream}
        muted={tile.mine}
        fit={fit}
        mirror={tile.mine && !tile.screen}
        className={cn("absolute inset-0 size-full", !tile.video && "opacity-0")}
      />
      {tile.video ? (
        <div className={cn("pointer-events-none absolute inset-x-0 top-0 flex items-center gap-1.5 bg-gradient-to-b from-black/50 to-transparent [text-shadow:0_1px_2px_rgb(0_0_0/0.55)]", compact ? "px-2 pt-1.5 pb-4" : "px-3 pt-2.5 pb-7")}>
          <span className={cn("min-w-0 truncate font-semibold text-white", compact ? "text-[12px]" : "text-[14px]")}>
            {name}
            {tile.status ? ` · ${tile.status}` : ""}
          </span>
          {tile.muted && <MicOff size={compact ? 12 : 14} className="shrink-0 text-white" role="img" aria-label={t("calls.tile.muted")} />}
        </div>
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
          <div className="absolute start-3.5 end-3.5 top-3 min-w-0">
            <p className="truncate text-[20px] leading-tight font-semibold md:text-[22px]" style={{ color: ink }}>
              {name}
            </p>
            {tile.status && <p className="mt-0.5 truncate text-[13px] text-(--call-dim)">{tile.status}</p>}
          </div>
          <div className="absolute start-3 end-3.5 bottom-3 flex items-center gap-3">
            <Avatar name={tile.full} hue={tile.hue} photo={tile.photo} size={avatar} />
            <VoiceLine on={speaking} muted={!!tile.muted} />
          </div>
        </>
      )}
      {tile.hand && (
        <span role="img" aria-label={t("calls.hand.raised")} className={cn("absolute end-2 top-2 grid place-items-center rounded-full bg-white leading-none shadow-[0_4px_12px_-4px_rgb(0_0_0/0.6)]", compact ? "size-6 text-[13px]" : "size-8 text-[17px]")}>
          ✋
        </span>
      )}
      <FloatingReactions reactions={reactions} className={compact ? "start-1 bottom-1 h-24" : "start-2 bottom-12"} />
      <span aria-hidden className={cn("pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200", speaking ? "opacity-100" : "opacity-0")} style={{ boxShadow: `inset 0 0 0 2.5px ${ink}` }} />
    </div>
  );
}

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
  // Seven or more: as square as the count allows (nine people is three by three).
  return { cols: Math.ceil(Math.sqrt(count)), place: () => ({}) };
}

// The people in a group call (or a call link's room): a grid, or, while someone shares a screen, the screen
// large with everyone else in a strip under it.
export function CallGrid({ tiles, pinned = null, reactions = [], onPress }: { tiles: Tile[]; pinned?: string | null; reactions?: CallReaction[]; onPress?: (tile: Tile) => void }) {
  const { t } = useI18n();
  const desktop = useIsDesktop();
  // A shared screen takes the big space; otherwise whoever this person pinned does.
  const spotlight = tiles.find((x) => x.screen && x.stream) ?? tiles.find((x) => x.key === pinned) ?? null;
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
        />
        <div className="no-scrollbar -my-1 flex shrink-0 justify-center-safe gap-2 overflow-x-auto px-1 py-1">
          {tiles
            .filter((x) => x !== spotlight)
            .map((x) => (
              <GroupTile key={x.key} tile={x} avatar={36} compact reactions={reactionsOf(x)} onPress={press(x)} className="h-[96px] w-[76px] shrink-0 rounded-[14px] md:h-[112px] md:w-[168px]" />
            ))}
        </div>
      </div>
    );
  }
  const plan = gridPlan(tiles.length, desktop);
  // The picture at the foot of a tile with no video: larger while the tiles are few and large.
  const avatar = tiles.length === 1 ? (desktop ? 112 : 96) : tiles.length === 2 ? (desktop ? 88 : 72) : tiles.length <= 4 ? (desktop ? 72 : 60) : desktop ? 56 : 48;
  // On a phone, nine people or more would make every tile too small to see: the grid keeps about the size it has for eight
  // (two across, four down) and scrolls, with the top of the next row showing so it's plain there are more. It scrolls below
  // the call's title, never under it. A tile scrolled out of view receives no video until it's back (useTileReport).
  const scroll = !desktop && tiles.length > 8;
  return (
    <div
      data-scroll={scroll || undefined}
      className={cn(
        "relative z-10 grid min-h-0 flex-1 gap-2 px-2 pb-1 md:gap-2.5 md:px-4",
        scroll ? "no-scrollbar mt-[calc(env(safe-area-inset-top)+60px)] overflow-y-auto overscroll-contain" : "auto-rows-fr pt-[calc(env(safe-area-inset-top)+60px)]",
      )}
      style={{ gridTemplateColumns: `repeat(${plan.cols}, minmax(0, 1fr))`, gridAutoRows: scroll ? "calc((100% - 4 * 0.5rem) / 4.4)" : undefined }}
    >
      {tiles.map((x, i) => (
        <GroupTile key={x.key} tile={x} avatar={avatar} style={plan.place(i)} reactions={reactionsOf(x)} onPress={press(x)} className="min-h-[96px]" />
      ))}
    </div>
  );
}

// How long a "Ringing…" stays beside someone rung from the list of people (the server rings them about this long).
const RING_SHOWN_MS = 40_000;

// The middle of a group call or a call link's room: the tiles; what tapping one offers (pin it large, mute them, message
// them, or for your own tile raise your hand); the list of people in the call, with the group's others to ring; and the
// line over the call that says who joined, left or raised a hand. `others` are the people in the group who aren't in the call (none for a call link's room).
export function GroupStage({ tiles, others, people, onPeople }: { tiles: Tile[]; others: Id[]; people: boolean; onPeople: (open: boolean) => void }) {
  const { state, group, groupController: controller, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const now = useNow(1000);
  const [pinned, setPinned] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Tile | null>(null);
  const [rung, setRung] = useState<Record<Id, number>>({});
  const pin = pinned && tiles.some((x) => x.key === pinned) ? pinned : null;
  // The tile the sheet is for, as it is now (it may have muted, or left, since the sheet opened).
  const current = sheet ? (tiles.find((x) => x.key === sheet.key) ?? null) : null;
  const firstName = (id: Id) => state.users[id]?.name.split(" ")[0] ?? t("common.someone");
  const notices = group.notices.map((n) => {
    const name = firstName(n.userId);
    const text =
      n.kind === "joined" ? t("calls.notice.joined", { name }) : n.kind === "left" ? t("calls.notice.left", { name }) : n.kind === "hand" ? t("calls.notice.hand", { name }) : t("calls.notice.mutedYou", { name });
    return { id: n.id, text };
  });
  const message = async (userId: Id) => {
    setSheet(null);
    const r = await openDirect(userId);
    if (!r.ok) return toast(errorText(r));
    // The call goes on in the call bar while the chat is open.
    router.push(`/chats/${r.chatId}`);
  };
  const ring = async (userId: Id) => {
    const r = await controller.ring(userId);
    if (!r.ok) return toast(errorText(r));
    setRung((prev) => ({ ...prev, [userId]: Date.now() }));
  };
  // You first, then everyone else in the call, as the list in WhatsApp's call does.
  const listed = [...tiles.filter((x) => x.mine), ...tiles.filter((x) => !x.mine)];
  return (
    <>
      <CallGrid tiles={tiles} pinned={pin} reactions={group.reactions} onPress={(x) => setSheet(x)} />
      <CallNotices items={notices} lifted={tiles.some((x) => x.screen && x.stream) || !!pin} />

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
                {!current.muted && (
                  <SheetAction
                    icon={MicOff}
                    label={t("calls.tile.mute", { name: current.name })}
                    onClick={() => {
                      controller.muteOther(current.key);
                      setSheet(null);
                    }}
                  />
                )}
                <SheetAction icon={MessageSquare} label={t("calls.tile.message", { name: current.name })} onClick={() => void message(current.key)} />
              </>
            )}
          </>
        )}
      </CallSheet>

      <CallSheet open={people} onClose={() => onPeople(false)} label={t("calls.participants.open")}>
        <h2 className="px-5 pt-1 pb-2 text-[16px] font-semibold">{t("calls.participants.title", { count: tiles.length })}</h2>
        <ul>
          {listed.map((x) => (
            <li key={x.key} className="flex items-center gap-3 px-5 py-2.5">
              <Avatar name={x.full} hue={x.hue} photo={x.photo} size={40} />
              <span className="min-w-0 flex-1 truncate text-[15.5px]">{x.mine ? t("common.you") : x.full}</span>
              {x.hand && (
                <span role="img" aria-label={t("calls.hand.raised")} className="text-[18px] leading-none">
                  ✋
                </span>
              )}
              {x.muted && <MicOff size={17} className="shrink-0 text-(--call-dim)" role="img" aria-label={t("calls.tile.muted")} />}
            </li>
          ))}
        </ul>
        {others.length > 0 && (
          <>
            <h3 className="px-5 pt-4 pb-1 text-[13px] font-medium text-(--call-dim)">{t("calls.participants.others")}</h3>
            <ul>
              {others.map((id) => {
                const u = state.users[id];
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
                        onClick={() => void ring(id)}
                        aria-label={`${t("calls.participants.ring")} ${name}`}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-(--call-accept) px-4 text-[14px] font-semibold text-white transition-[transform,background-color] hover:bg-(--call-accept-hover) active:scale-[0.97] focus-light"
                      >
                        <Phone size={15} fill="currentColor" strokeWidth={1.4} aria-hidden />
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
    </>
  );
}

// Everyone in a group call as tiles: the others in the order they came, and you last, as WhatsApp does.
export function callTiles(group: GroupView, inCall: boolean, me: { name: string; full: string; hue: number; photo?: string }, users: Record<Id, { name: string; hue: number; photo?: string } | undefined>, words: { someone: string; connecting: string; failed: string }): Tile[] {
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
  };
  return [
    ...group.peers.map((p): Tile => {
      const u = users[p.id];
      return {
        key: p.id,
        name: u?.name.split(" ")[0] ?? words.someone,
        full: u?.name ?? words.someone,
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

// The controls of a group call or a call link's room, in WhatsApp's order: more (reactions, raise hand, the people in the
// call), camera, mute, then the red key to leave. A computer adds screen sharing before it.
export function GroupControls({ onPeople }: { onPeople: () => void }) {
  const { group, groupController: controller } = useApp();
  const { t } = useI18n();
  const canShare = useCanShareScreen();
  return (
    <ControlBar>
      <CallMenu
        onReact={(emoji) => controller.react(emoji)}
        items={[
          { label: group.hand ? t("calls.hand.lower") : t("calls.hand.raise"), icon: Hand, onSelect: () => controller.toggleHand() },
          { label: t("calls.participants.open"), icon: Users, onSelect: onPeople },
        ]}
      />
      <CallButton label={group.cameraOn ? t("calls.control.cameraOff") : t("calls.control.cameraOn")} icon={Video} on={group.cameraOn} onClick={() => controller.toggleCamera()} />
      <CallButton label={group.muted ? t("calls.control.unmute") : t("calls.control.mute")} icon={MicOff} on={group.muted} pressed={group.muted} onClick={() => controller.toggleMute()} />
      {canShare && (
        <CallButton
          label={group.sharing ? t("calls.control.stopSharing") : t("calls.control.shareScreen")}
          icon={group.sharing ? MonitorOff : MonitorUp}
          on={group.sharing}
          onClick={() => (group.sharing ? void controller.stopScreen() : void controller.startScreen())}
        />
      )}
      <EndButton label={t("calls.control.leave")} onClick={() => void controller.leave()} />
    </ControlBar>
  );
}

// The call screen for one group. "start" rings the group, "join" joins a call already going, and "in" is a
// person who has just accepted (or came back to the page mid-call, which joins again to re-link).
export function GroupCallScreen({ chatId, media, dir }: { chatId: Id; media: CallMedia; dir: "start" | "join" | "in" }) {
  const { state, group, groupController: controller } = useApp();
  const { t, format, errorText } = useI18n();
  const router = useRouter();
  const desktop = useIsDesktop();
  const now = useNow(1000);
  const started = useRef(false);
  const chat = state.chats.find((c) => c.id === chatId);
  const onThis = group.chatId === chatId;
  const inCall = onThis && group.phase === "live";
  const ended = onThis && group.phase === "ended";
  const liveHere = group.live[chatId];
  const [closed, setClosed] = useState<GroupView["error"]>(null);
  const [attempt, setAttempt] = useState(0);
  const [people, setPeople] = useState(false);

  // Starting or joining happens once per visit, and again after "Try again".
  useEffect(() => {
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
      void controller.accept();
      return;
    }
    if (group.phase === "live" || group.phase === "incoming") return;
    if (dir === "start") {
      started.current = true;
      void controller.start(chat.id, chat.name, chat.hue, media);
    } else if (liveHere) {
      started.current = true;
      void controller.join(chat.id, chat.name, chat.hue);
    }
    // Only the first visit should start or join.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dir, media, chat?.id, group.phase, liveHere, attempt]);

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
  });
  const deviceStop = ended && group.endReason === "permission" && !!group.error;

  // While the call runs with others in it, the status line is its clock (see CallStatusLine).
  const timerShown = !elsewhere && !nothingHere && group.phase === "live" && others.length > 0;
  const statusText = (() => {
    if (elsewhere) return t("calls.status.elsewhere");
    if (nothingHere) return t("group-call.nothingHere");
    switch (group.phase) {
      case "live":
        return others.length === 0 ? t("calls.status.ringing") : format.callDuration(elapsed);
      case "ended":
        return group.error && !problemDevice(group.error) ? errorText(group.error) : t(GROUP_END_KEY[group.endReason ?? ""] ?? "calls.status.ended");
      default:
        return t("calls.status.connecting");
    }
  })();

  const done = () => {
    controller.reset();
    router.replace(`/chats/${chatId}`);
  };
  const back = () => router.push(`/chats/${chatId}`);
  const retry = () => {
    controller.reset();
    started.current = false;
    setAttempt((n) => n + 1);
  };
  const pill = inCall && group.error && group.error !== closed ? group.error : null;
  // The group's others, who can be rung from the list of people in the call.
  const inIds = new Set(group.peers.map((p) => p.id));
  const outside = inCall ? chat.memberIds.filter((id) => id !== state.me.id && !inIds.has(id)) : [];

  return (
    <div className="focus-light relative flex min-h-0 flex-1 flex-col overflow-hidden bg-(--call-stage) text-white select-none">
      {/* Top bar: fold the call away, and the group's name with its lock and clock (or, before the call is up, "End-to-end
          encrypted" alone, as WhatsApp shows it). */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-1.5 pt-[max(8px,env(safe-area-inset-top))] md:px-3">
        {inCall ? (
          <TopButton label={t("calls.control.minimise")} onClick={back}>
            <MinimiseIcon />
          </TopButton>
        ) : (
          <span className="size-11 shrink-0" />
        )}
        <div className="min-w-0 flex-1 pt-1 text-center">
          {inCall ? (
            <>
              <p className="truncate text-[16px] font-semibold">{chat.name}</p>
              <div className="flex items-center justify-center gap-1.5 text-[12.5px] text-(--call-dim)">
                <Lock size={11} strokeWidth={2.5} className="shrink-0" role="img" aria-label={t("calls.screen.encrypted")} />
                <CallStatusLine className="tabular-nums" text={statusText} running={timerShown} />
              </div>
            </>
          ) : (
            <EncryptedLine className="pt-3.5" />
          )}
        </div>
        {inCall ? (
          <TopButton label={t("calls.participants.open")} onClick={() => setPeople(true)}>
            <UserPlus size={22} strokeWidth={2} />
          </TopButton>
        ) : (
          <span className="size-11 shrink-0" />
        )}
      </div>

      {inCall && <GroupStage tiles={tiles} others={outside} people={people} onPeople={setPeople} />}

      {!inCall && (
        <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center px-6 pt-[calc(max(8px,env(safe-area-inset-top))+64px)] text-center">
          <div className="max-w-full">
            <h1 className="truncate text-[28px] font-semibold tracking-[-0.01em] md:text-[32px]">{chat.name}</h1>
            {!deviceStop && <CallStatusLine className="mt-1 text-[15px] text-(--call-dim) tabular-nums" text={statusText} running={timerShown} />}
          </div>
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

      {inCall && <GroupControls onPeople={() => setPeople(true)} />}

      {ended && <EndedActions onDone={done} again={deviceStop ? { label: t("calls.end.tryAgain"), onClick: retry } : undefined} />}
      {(elsewhere || nothingHere) && !ended && (
        <div className="relative z-20 flex justify-center pb-[max(28px,env(safe-area-inset-bottom))]">
          <button onClick={back} className="h-12 rounded-full bg-white px-8 text-[15px] font-semibold text-(--call-stage) transition-transform active:scale-[0.97] focus-light">
            {t("info.backToChat")}
          </button>
        </div>
      )}
    </div>
  );
}

// A call going on in this group, shown above the messages, with a way in. Hidden while the person is in it.
export function GroupCallBanner({ chatId }: { chatId: Id }) {
  const { group, state } = useApp();
  const t = useI18n().t;
  const chat = state.chats.find((c) => c.id === chatId);
  const router = useRouter();
  const live = group.live[chatId];
  const inThis = group.chatId === chatId && group.phase === "live";
  const show = !!live && !inThis;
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
          <span className="metal grid h-9 shrink-0 place-items-center rounded-full px-4 text-[14px] font-semibold">{t("group-call.banner.join")}</span>
        </Band>
      )}
    </AnimatePresence>
  );
}
