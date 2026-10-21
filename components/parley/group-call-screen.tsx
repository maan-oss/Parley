"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ChevronDown, Mic, MicOff, MonitorOff, MonitorUp, Phone, Video, VideoOff } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CallMedia, Id } from "@/lib/types";
import { CallButton, CallHalo, ControlBar, EndButton, EndedActions, CallStatusLine, ProblemNote, StreamView, TopButton, callBackdrop, useCanShareScreen } from "./call-screen";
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

// One person in the call. Their picture when the camera or a screen is on, otherwise their picture on the
// call's colours. The stream plays through the element, so a tile with no picture still carries the voice.
// A light ring shows who is talking.
function GroupTile({ tile, fit = "cover", avatar, className, style, label }: { tile: Tile; fit?: "cover" | "contain"; avatar: number; className?: string; style?: CSSProperties; label?: string }) {
  const { t } = useI18n();
  const speaking = useSpeaking(tile.stream, !!tile.muted);
  const ref = useRef<HTMLDivElement>(null);
  useTileReport(ref, tile.mine ? null : tile.key, fit);
  return (
    <div
      ref={ref}
      data-peer={tile.name}
      data-speaking={speaking || undefined}
      style={style}
      className={cn(
        "relative grid min-h-0 min-w-0 place-items-center overflow-hidden rounded-[22px] bg-black/30 ring-1 ring-white/12 transition-[box-shadow] duration-300",
        speaking && "shadow-[0_0_0_2.5px_rgb(255_255_255/0.9),0_0_0_7px_rgb(255_255_255/0.14)]",
        className,
      )}
    >
      <StreamView
        stream={tile.stream}
        muted={tile.mine}
        fit={fit}
        mirror={tile.mine && !tile.screen}
        className={cn("absolute inset-0 size-full", !tile.video && "opacity-0")}
      />
      {!tile.video && <Avatar name={tile.full} hue={tile.hue} photo={tile.photo} size={avatar} />}
      <span className="absolute start-2.5 bottom-2.5 flex max-w-[calc(100%-20px)] items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 text-[12.5px] font-medium text-white backdrop-blur">
        {tile.muted && <MicOff size={13} className="shrink-0" aria-label={t("calls.tile.muted")} />}
        <span className="truncate">
          {label ?? tile.name}
          {tile.status ? ` · ${tile.status}` : ""}
        </span>
      </span>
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
export function CallGrid({ tiles }: { tiles: Tile[] }) {
  const { t } = useI18n();
  const desktop = useIsDesktop();
  const spotlight = tiles.find((x) => x.screen && x.stream) ?? null;
  if (spotlight) {
    return (
      <div className="relative z-10 flex min-h-0 flex-1 flex-col gap-2.5 px-2.5 pt-[calc(env(safe-area-inset-top)+72px)] pb-1 md:px-6">
        <GroupTile tile={spotlight} fit="contain" avatar={96} className="min-h-0 flex-1 bg-black/70" label={spotlight.mine ? t("calls.tile.yourScreen") : t("calls.tile.screen", { name: spotlight.name })} />
        <div className="no-scrollbar -my-2 flex shrink-0 justify-center-safe gap-2.5 overflow-x-auto px-2 py-2">
          {tiles
            .filter((x) => x !== spotlight)
            .map((x) => (
              <GroupTile key={x.key} tile={x} avatar={36} className="h-[96px] w-[76px] shrink-0 md:h-[112px] md:w-[168px]" />
            ))}
        </div>
      </div>
    );
  }
  const plan = gridPlan(tiles.length, desktop);
  const avatar = tiles.length === 1 ? (desktop ? 132 : 120) : tiles.length === 2 ? (desktop ? 112 : 88) : desktop ? 84 : 60;
  // On a phone, nine people or more would make every tile too small to see: the grid keeps about the size it has for eight
  // (two across, four down) and scrolls, with the top of the next row showing so it's plain there are more. It scrolls below
  // the call's title, never under it. A tile scrolled out of view receives no video until it's back (useTileReport).
  const scroll = !desktop && tiles.length > 8;
  return (
    <div
      data-scroll={scroll || undefined}
      className={cn(
        "relative z-10 grid min-h-0 flex-1 gap-2.5 px-2.5 pb-1 md:gap-3 md:px-6",
        scroll ? "no-scrollbar mt-[calc(env(safe-area-inset-top)+72px)] overflow-y-auto overscroll-contain" : "auto-rows-fr pt-[calc(env(safe-area-inset-top)+72px)]",
      )}
      style={{ gridTemplateColumns: `repeat(${plan.cols}, minmax(0, 1fr))`, gridAutoRows: scroll ? "calc((100% - 4 * 0.625rem) / 4.4)" : undefined }}
    >
      {tiles.map((x, i) => (
        <GroupTile key={x.key} tile={x} avatar={avatar} style={plan.place(i)} className="min-h-[96px]" />
      ))}
    </div>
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
        status: p.failed ? words.failed : p.connected ? undefined : words.connecting,
      };
    }),
    mine,
  ];
}

// The controls of a group call or a call link's room: the same as a one-to-one call, with Leave in place of End.
export function GroupControls() {
  const { group, groupController: controller } = useApp();
  const { t } = useI18n();
  const canShare = useCanShareScreen();
  // Switched off by the person, as opposed to a voice call that never had a camera on.
  const switchedOff = !group.cameraOn && !group.sharing && !!group.localStream?.getVideoTracks().length;
  return (
    <ControlBar>
      <CallButton label={group.muted ? t("calls.control.unmute") : t("calls.control.mute")} icon={group.muted ? MicOff : Mic} lit={group.muted} onClick={() => controller.toggleMute()} />
      <CallButton label={group.cameraOn ? t("calls.control.cameraOff") : t("calls.control.cameraOn")} icon={switchedOff ? VideoOff : Video} lit={switchedOff} onClick={() => controller.toggleCamera()} />
      {canShare && (
        <CallButton
          label={group.sharing ? t("calls.control.stopSharing") : t("calls.control.shareScreen")}
          icon={group.sharing ? MonitorOff : MonitorUp}
          lit={group.sharing}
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

  return (
    <div className="focus-light relative flex min-h-0 flex-1 flex-col overflow-hidden bg-black text-white select-none">
      <div className="absolute inset-0" style={{ background: callBackdrop(chat.hue) }} aria-hidden />

      <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-4 pt-[max(14px,env(safe-area-inset-top))]">
        {inCall ? (
          <TopButton label={t("calls.control.minimise")} onClick={back}>
            <ChevronDown size={22} />
          </TopButton>
        ) : (
          <span className="size-11 shrink-0" />
        )}
        {inCall && (
          <div className="min-w-0 pt-0.5 text-center">
            <p className="truncate text-[15px] font-semibold drop-shadow">{chat.name}</p>
            <CallStatusLine className="text-[12.5px] tabular-nums text-white/80" text={statusText} running={timerShown} />
          </div>
        )}
        <span className="size-11 shrink-0" />
      </div>

      {inCall && <CallGrid tiles={tiles} />}

      {!inCall && (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-7 px-6 pt-16 text-center">
          <CallHalo name={chat.name} hue={chat.hue} photo={chat.photo} size={desktop ? 148 : 136} />
          <div className="max-w-full">
            <h1 className="truncate text-[28px] font-semibold tracking-[-0.02em] drop-shadow-sm md:text-[32px]">{chat.name}</h1>
            {!deviceStop && (
              <CallStatusLine className="mt-1.5 text-[15.5px] text-white/80 tabular-nums" text={statusText} running={timerShown} />
            )}
          </div>
          {deviceStop && group.error && <ProblemNote problem={group.error} className="w-full max-w-[400px]" />}
        </div>
      )}

      {pill && (
        <div className="relative z-20 mx-auto mt-2 w-[calc(100%-32px)] max-w-[420px]">
          <ProblemNote problem={pill} onDismiss={() => setClosed(pill)} />
        </div>
      )}

      {inCall && <GroupControls />}

      {ended && <EndedActions onDone={done} again={deviceStop ? { label: t("calls.end.tryAgain"), onClick: retry } : undefined} />}
      {(elsewhere || nothingHere) && !ended && (
        <div className="relative z-20 flex justify-center pb-[max(28px,env(safe-area-inset-bottom))]">
          <button onClick={back} className="metal h-12 rounded-full px-8 text-[15px] font-semibold">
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
