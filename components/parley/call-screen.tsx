"use client";

import { useRouter } from "next/navigation";
import { animate, motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ChevronDown, Mic, MicOff, MessageSquare, MonitorOff, MonitorUp, Phone, PhoneOff, PictureInPicture2, RotateCw, SwitchCamera, Video, VideoOff, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CallMedia, Id, User } from "@/lib/types";
import { callableUser, openDirect, type Result } from "@/app/actions";
import type { Failure } from "@/lib/i18n/errors";
import { END_KEY } from "./call-controller";
import { DEVICE_FIX, problemDevice } from "./call-media";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Avatar, Reveal, spring, useIsDesktop, useNow } from "./ui";

type Problem = Pick<Failure, "error" | "code" | "vars">;

// One hue, three depths: a clear top light falling into a deep base. Built from a single colour family so it never goes muddy.
export function callBackdrop(hue: number) {
  return `radial-gradient(130% 80% at 50% -10%, hsl(${hue} 62% 50%) 0%, hsl(${hue} 55% 26%) 52%, hsl(${hue} 50% 11%) 100%)`;
}

// A stream in a video element. Its audio plays through the same element, so each stream is played once.
export function StreamView({ stream, muted, fit = "cover", mirror, className, elementRef }: { stream: MediaStream | null; muted?: boolean; fit?: "cover" | "contain"; mirror?: boolean; className?: string; elementRef?: (el: HTMLVideoElement | null) => void }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.srcObject !== stream) el.srcObject = stream;
  }, [stream]);
  return (
    <video
      ref={(el) => {
        ref.current = el;
        elementRef?.(el);
      }}
      autoPlay
      playsInline
      muted={muted}
      className={cn("bg-black", fit === "contain" ? "object-contain" : "object-cover", mirror && "-scale-x-100", className)}
    />
  );
}

// Whether this browser can share a screen. Phone browsers can't, so the button isn't offered there.
export function useCanShareScreen() {
  return useSyncExternalStore(
    () => () => {},
    () => typeof navigator.mediaDevices?.getDisplayMedia === "function",
    () => false,
  );
}

// Whether this browser can float a video in a small window over other apps (picture in picture): the standard API, or
// the WebKit one that iPhone and iPad Safari use for video.
export function useCanPip() {
  return useSyncExternalStore(
    () => () => {},
    () => (typeof document !== "undefined" && document.pictureInPictureEnabled === true) || (typeof HTMLVideoElement !== "undefined" && "webkitSupportsPresentationMode" in HTMLVideoElement.prototype),
    () => false,
  );
}

// Floats the other person's picture in a small window, or brings it back. Returns false when the browser refuses.
export async function togglePip(el: HTMLVideoElement | null): Promise<boolean> {
  if (!el) return false;
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
      return true;
    }
    if (document.pictureInPictureEnabled && typeof el.requestPictureInPicture === "function") {
      await el.requestPictureInPicture();
      return true;
    }
    const webkit = el as HTMLVideoElement & { webkitSupportsPresentationMode?: (mode: string) => boolean; webkitPresentationMode?: string; webkitSetPresentationMode?: (mode: string) => void };
    if (webkit.webkitSupportsPresentationMode?.("picture-in-picture")) {
      webkit.webkitSetPresentationMode?.(webkit.webkitPresentationMode === "picture-in-picture" ? "inline" : "picture-in-picture");
      return true;
    }
  } catch {
    // The browser refused (no video playing yet, or the window is not allowed): nothing to float.
  }
  return false;
}

// How many cameras the device has, kept up to date as they come and go. Two or more means a phone's front
// and back cameras (or a laptop with a second one), so the switch camera button is offered.
function useCameraCount(active: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active || !navigator.mediaDevices?.enumerateDevices) return;
    let alive = true;
    const read = () =>
      void navigator.mediaDevices
        .enumerateDevices()
        .then((list) => alive && setCount(list.filter((d) => d.kind === "videoinput").length))
        .catch(() => {});
    read();
    navigator.mediaDevices.addEventListener?.("devicechange", read);
    return () => {
      alive = false;
      navigator.mediaDevices.removeEventListener?.("devicechange", read);
    };
  }, [active]);
  return count;
}

// A round control on the call bar. "Lit" means the thing is off or on in the way the label says.
export function CallButton({ label, icon: Icon, lit, disabled, onClick }: { label: string; icon: typeof Mic; lit?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={lit}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "grid size-14 shrink-0 place-items-center rounded-full transition-[transform,background-color,color,opacity] duration-200 active:scale-90 focus-light disabled:opacity-35 md:size-[60px]",
        lit ? "bg-white text-[#1f1d1a] shadow-[0_8px_20px_-8px_rgb(0_0_0/0.6)]" : "bg-white/14 text-white ring-1 ring-white/10 ring-inset hover:bg-white/22",
      )}
    >
      <Icon size={22} strokeWidth={1.9} />
    </button>
  );
}

// The red button that ends a call, or leaves a group call.
export function EndButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-14 shrink-0 place-items-center rounded-full bg-(--call-end) text-white shadow-[0_10px_24px_-8px_rgb(229_72_77/0.75)] transition-[transform,background-color] duration-200 hover:bg-[#d83c41] active:scale-90 focus-light md:size-[60px]"
    >
      <PhoneOff size={24} />
    </button>
  );
}

// The bar the call controls sit on, at the foot of every call screen. It fades with the rest of the chrome
// while a picture fills the screen.
export function ControlBar({ hidden, children }: { hidden?: boolean; children: ReactNode }) {
  return (
    <div className={cn("relative z-20 flex justify-center px-4 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] transition-[opacity,transform] duration-300", hidden && "pointer-events-none translate-y-3 opacity-0")}>
      <div className="flex items-center gap-2.5 rounded-full bg-black/35 p-2 ring-1 ring-white/10 backdrop-blur-xl md:gap-3">{children}</div>
    </div>
  );
}

// The round control at the top corners of a call screen: minimise, switch camera, link details.
export function TopButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-white/14 ring-1 ring-white/10 ring-inset backdrop-blur-md transition-colors hover:bg-white/22 focus-light"
    >
      {children}
    </button>
  );
}

// The person's picture while there is no video: large, softly lit from behind, and with rings spreading out
// from it while the call rings.
export function CallHalo({ name, hue, photo, size, ringing = false }: { name: string; hue: number; photo?: string; size: number; ringing?: boolean }) {
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <span
        aria-hidden
        className="pointer-events-none absolute rounded-full blur-2xl"
        style={{ inset: -Math.round(size * 0.42), background: `radial-gradient(closest-side, hsl(${hue} 80% 72% / 0.42), hsl(${hue} 70% 55% / 0.14) 62%, transparent)` }}
      />
      {ringing && [0, 1, 2].map((i) => <span key={i} aria-hidden className="call-ring pointer-events-none absolute inset-0 rounded-full border border-white/45" style={{ animationDelay: `${i * 0.8}s` }} />)}
      <span className="relative rounded-full shadow-[0_28px_60px_-22px_rgb(0_0_0/0.75)] ring-[5px] ring-white/10">
        <Avatar name={name} hue={hue} photo={photo} size={size} />
      </span>
    </div>
  );
}

// What went wrong with the microphone or camera, said plainly, with how to put it right.
export function ProblemNote({ problem, onDismiss, className }: { problem: Problem; onDismiss?: () => void; className?: string }) {
  const { t, errorText } = useI18n();
  const device = problemDevice(problem);
  const fix = problem.code ? DEVICE_FIX[problem.code] : undefined;
  const Icon = device === "camera" ? VideoOff : device === "mic" ? MicOff : null;
  return (
    <div role="alert" className={cn("flex items-start gap-3 rounded-[20px] bg-black/45 p-3.5 text-start ring-1 ring-white/12 backdrop-blur-xl", className)}>
      {Icon && (
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white/14">
          <Icon size={18} />
        </span>
      )}
      <div className="min-w-0 flex-1 self-center">
        <p className="text-[14.5px] leading-snug font-semibold">{errorText(problem)}</p>
        {fix && <p className="mt-0.5 text-[13px] leading-relaxed text-white/75">{t(fix)}</p>}
      </div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} aria-label={t("common.close")} className="hit-area relative -me-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

// The two buttons under an ended call: put it away, and (when it never connected) try it again.
export function EndedActions({ onDone, again }: { onDone: () => void; again?: { label: string; icon?: typeof Phone; onClick: () => void } }) {
  const { t } = useI18n();
  return (
    <div className="relative z-20 flex items-center justify-center gap-3 px-6 pb-[max(28px,env(safe-area-inset-bottom))]">
      <button onClick={onDone} className={cn("h-12 min-w-[120px] rounded-full px-7 text-[15px] font-semibold transition-transform active:scale-[0.97]", again ? "bg-white/14 text-white ring-1 ring-white/12 ring-inset hover:bg-white/22" : "metal")}>
        {t("common.done")}
      </button>
      {again && (
        <button onClick={again.onClick} className="inline-flex h-12 min-w-[120px] items-center justify-center gap-2 rounded-full bg-white px-7 text-[15px] font-semibold text-[#1f1d1a] shadow-[0_12px_28px_-12px_rgb(0_0_0/0.7)] transition-transform active:scale-[0.97]">
          {again.icon ? <again.icon size={17} /> : <RotateCw size={17} />} {again.label}
        </button>
      )}
    </div>
  );
}

// Decline and accept, side by side and big enough for a thumb. Used by the ring and by a call screen that is
// open when a call comes in.
export function AnswerButtons({ video, onDecline, onAccept, compact = false }: { video: boolean; onDecline: () => void; onAccept: () => void; compact?: boolean }) {
  const { t } = useI18n();
  const size = compact ? "size-14" : "size-[72px]";
  return (
    <div className={cn("relative flex items-start justify-center", compact ? "gap-8" : "gap-16")}>
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onDecline}
          aria-label={t("calls.decline")}
          className={cn("grid place-items-center rounded-full bg-(--call-end) text-white shadow-[0_14px_30px_-10px_rgb(229_72_77/0.8)] transition-transform active:scale-90 focus-light", size)}
        >
          <PhoneOff size={compact ? 24 : 28} />
        </button>
        <span className="text-[13px] font-medium text-white/85">{t("calls.decline")}</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onAccept}
          aria-label={t("calls.accept")}
          className={cn("call-answer grid place-items-center rounded-full bg-(--call-accept) text-white shadow-[0_14px_30px_-10px_rgb(47_179_111/0.85)] transition-transform active:scale-90 focus-light", size)}
        >
          {video ? <Video size={compact ? 24 : 28} /> : <Phone size={compact ? 24 : 28} />}
        </button>
        <span className="text-[13px] font-medium text-white/85">{t("calls.accept")}</span>
      </div>
    </div>
  );
}

const MARGIN = 16;

// Your own picture in a corner of a video call. Drag it anywhere; let go and it settles into the nearest corner.
function SelfView({ stage, stream, mirror, contain, label, top, bottom }: { stage: React.RefObject<HTMLDivElement | null>; stream: MediaStream | null; mirror: boolean; contain: boolean; label: string; top: number; bottom: string }) {
  const el = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const snap = () => {
    const box = stage.current?.getBoundingClientRect();
    const me = el.current?.getBoundingClientRect();
    if (!box || !me) return;
    // Where it sits with no offset: the bottom corner at the end of the line.
    const homeLeft = me.left - x.get();
    const homeTop = me.top - y.get();
    const left = me.left + me.width / 2 < box.left + box.width / 2 ? box.left + MARGIN : box.right - MARGIN - me.width;
    const toTop = me.top + me.height / 2 < box.top + box.height / 2;
    void animate(x, left - homeLeft, spring);
    void animate(y, toTop ? box.top + top - homeTop : 0, spring);
  };
  // A corner on the far side stays a corner when the window changes size.
  useEffect(() => {
    const onResize = () => {
      x.set(0);
      y.set(0);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [x, y]);
  return (
    <motion.div
      ref={el}
      drag
      dragMomentum={false}
      dragConstraints={stage}
      dragElastic={0.08}
      onDragEnd={snap}
      style={{ x, y, bottom }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={spring}
      onClick={(e) => e.stopPropagation()}
      className="absolute end-4 z-10 h-[168px] w-[112px] cursor-grab touch-none overflow-hidden rounded-[20px] bg-black shadow-[0_18px_40px_-12px_rgb(0_0_0/0.6)] ring-1 ring-white/20 active:cursor-grabbing md:end-8 md:h-[180px] md:w-[240px]"
      aria-label={label}
    >
      <StreamView stream={stream} muted fit={contain ? "contain" : "cover"} mirror={mirror} className="pointer-events-none size-full" />
    </motion.div>
  );
}

export function CallScreen({ id, media, dir }: { id: Id; media: CallMedia; dir: "in" | "out" }) {
  const { state, call, controller, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const router = useRouter();
  const desktop = useIsDesktop();
  const canShare = useCanShareScreen();
  const canPip = useCanPip();
  const remoteVideoEl = useRef<HTMLVideoElement | null>(null);
  const started = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const now = useNow(1000);
  const known = state.users[id];
  // Someone found by search isn't in this account's state yet: their card is fetched so the call can start.
  const [lookup, setLookup] = useState<Result<{ user: User }> | null>(null);
  const person = known ?? (lookup?.ok ? lookup.user : undefined);
  const hue = person?.hue ?? 200;
  const name = person?.name ?? t("common.unknown");
  const onThisCall = call.other?.id === id;
  const live = onThisCall && (call.phase === "outgoing" || call.phase === "incoming" || call.phase === "connecting" || call.phase === "active");
  const active = onThisCall && call.phase === "active";
  const remoteVideoOn = active && call.remoteVideo && !!call.remoteStream;
  const selfVideoOn = onThisCall && (call.cameraOn || call.sharing) && !!call.localStream;
  const hasCamera = onThisCall && !!call.localStream?.getVideoTracks().length;
  const cameras = useCameraCount(onThisCall && call.cameraOn);
  // A problem the person has read and closed stays closed until a new one comes.
  const [closed, setClosed] = useState<Problem | null>(null);

  const knownHere = !!known;
  useEffect(() => {
    if (dir !== "out" || knownHere) return;
    let live = true;
    void callableUser(id).then((res) => {
      if (live) setLookup(res);
    });
    return () => {
      live = false;
    };
  }, [dir, id, knownHere]);

  // Starting an outgoing call from this screen. Runs once per visit.
  useEffect(() => {
    if (dir !== "out" || started.current || !person) return;
    if (call.phase !== "idle" && call.phase !== "ended") return;
    started.current = true;
    void controller.start(person, media);
    // Only the first mount should place the call.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dir, media, person?.id]);

  // With video on, the controls fade away after a few quiet seconds and return on movement.
  // Idle is worked out from the last movement and the once-a-second clock, so nothing is set inside an effect.
  const [lastMove, setLastMove] = useState(0);
  const idle = (remoteVideoOn || selfVideoOn) && lastMove > 0 && !!now && now - lastMove > 3500;
  const chrome = !idle;

  const elapsed = call.startedAt && now ? Math.max(0, Math.floor(((call.phase === "ended" && call.endedAt ? call.endedAt : now) - call.startedAt) / 1000)) : 0;
  const ended = call.phase === "ended" || (!onThisCall && call.phase !== "idle");
  const endedHere = onThisCall && call.phase === "ended";
  // A refused or missing microphone ends the call before it starts. That gets its own explanation.
  const deviceStop = endedHere && call.endReason === "permission" && !!call.error;
  const neverConnected = endedHere && !call.startedAt;

  // While the call runs, the status line is its clock: screen readers hear "Connected" once, not every second.
  const timerShown = onThisCall && call.phase === "active";
  const statusText = (() => {
    if (!onThisCall) return call.phase === "ended" ? t("calls.status.ended") : t("calls.status.calling");
    switch (call.phase) {
      case "outgoing":
        // "Calling…" until the other person's Parley is ringing.
        return call.callId ? t("calls.status.ringing") : t("calls.status.placing");
      case "incoming":
        return media === "video" ? t("calls.videoCall") : t("calls.voiceCall");
      case "connecting":
        return t("calls.status.connecting");
      case "active":
        return format.callDuration(elapsed);
      case "ended":
        // A refusal from the server says what happened better than "the connection dropped".
        if (call.error && !problemDevice(call.error)) return errorText(call.error);
        return t((call.endReason && END_KEY[call.endReason]) || "calls.status.ended");
      default:
        return "";
    }
  })();

  const end = async () => {
    if (live) await controller.hangUp();
  };

  const done = () => {
    controller.reset();
    router.replace("/calls");
  };

  const again = () => {
    if (!person) return;
    void controller.start(person, onThisCall ? call.media : media);
  };

  // The call keeps going: the floating call bar takes over once this screen is left.
  const minimise = () => router.push("/chats");
  // Opens this person's chat while the call goes on: the call bar stays at the top until the call ends.
  const messageDuringCall = async () => {
    const r = await openDirect(id);
    if (!r.ok) return toast(errorText(r));
    router.push(`/chats/${r.chatId}`);
  };

  if (!person) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
        <p className="text-muted-foreground">{lookup && !lookup.ok ? errorText(lookup) : dir === "out" ? t("calls.screen.connecting") : t("calls.screen.gone")}</p>
        <button onClick={() => router.replace("/calls")} className="glass h-11 rounded-full px-5 text-[15px] font-medium">{t("calls.backToCalls")}</button>
      </div>
    );
  }

  const incoming = onThisCall && call.phase === "incoming";
  const ringing = onThisCall && (call.phase === "outgoing" || call.phase === "incoming");
  const kind = (onThisCall ? call.media : media) === "video" ? t("calls.screen.videoLabel") : t("calls.screen.voiceLabel");
  const pill = live && call.error && call.error !== closed ? call.error : null;
  // Below the top bar, and above the controls (which are taller while they show).
  const selfBottom = desktop ? "124px" : "calc(env(safe-area-inset-bottom) + 132px)";

  return (
    <div
      ref={stage}
      onPointerMove={() => setLastMove(Date.now())}
      onClick={() => setLastMove(Date.now())}
      className="focus-light relative flex min-h-0 flex-1 flex-col overflow-hidden bg-black text-white select-none"
    >
      <div className="absolute inset-0" style={{ background: callBackdrop(hue) }} aria-hidden />

      {/* One element carries the other person's picture and voice. Hidden when there is no picture. */}
      {onThisCall && call.remoteStream && (
        <StreamView
          stream={call.remoteStream}
          elementRef={(el) => (remoteVideoEl.current = el)}
          fit={call.remoteScreen ? "contain" : "cover"}
          className={remoteVideoOn ? "absolute inset-0 size-full" : "pointer-events-none absolute size-px opacity-0"}
        />
      )}
      {remoteVideoOn && (
        <>
          <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/55 to-transparent transition-opacity duration-300", !chrome && "opacity-0")} aria-hidden />
          <div className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/55 to-transparent transition-opacity duration-300", !chrome && "opacity-0")} aria-hidden />
        </>
      )}

      {selfVideoOn && (
        <SelfView
          stage={stage}
          stream={call.sharing ? call.screenStream : call.localStream}
          mirror={!call.sharing && call.facing === "user"}
          contain={call.sharing}
          label={t("calls.control.yourVideo")}
          top={76}
          bottom={selfBottom}
        />
      )}

      {/* Top bar: fold the call away, what kind of call it is (or who, once their picture fills the screen),
          and the switch between front and back cameras. */}
      <div className={cn("absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 px-4 pt-[max(14px,env(safe-area-inset-top))] transition-opacity duration-300", chrome || !remoteVideoOn ? "opacity-100" : "pointer-events-none opacity-0")}>
        {live ? (
          <TopButton label={t("calls.control.minimise")} onClick={minimise}>
            <ChevronDown size={22} />
          </TopButton>
        ) : (
          <span className="size-11 shrink-0" />
        )}
        {remoteVideoOn ? (
          <div className="min-w-0 pt-0.5 text-center">
            <p className="truncate text-[15px] font-semibold drop-shadow">{name}</p>
            <CallStatusLine className="text-[12.5px] tabular-nums text-white/80" text={call.remoteScreen ? t("calls.status.sharing", { status: statusText }) : statusText} running={timerShown} />
          </div>
        ) : (
          <p className="min-w-0 truncate pt-3 text-center text-[12.5px] font-medium tracking-wide text-white/70">{kind}</p>
        )}
        {live && call.cameraOn && !call.sharing && cameras > 1 ? (
          <TopButton label={t("calls.control.flip")} onClick={() => void controller.flipCamera()}>
            <SwitchCamera size={20} />
          </TopButton>
        ) : (
          <span className="size-11 shrink-0" />
        )}
      </div>

      {/* Name and status while there is no picture to show. */}
      {!remoteVideoOn && (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-7 px-6 pt-16 text-center">
          <CallHalo name={name} hue={hue} photo={person.photo} size={desktop ? 148 : 136} ringing={ringing} />
          <div className="max-w-full">
            <h1 className="truncate text-[28px] font-semibold tracking-[-0.02em] drop-shadow-sm md:text-[32px]">{name}</h1>
            {!deviceStop && (
              <CallStatusLine className="mt-1.5 text-[15.5px] text-white/80 tabular-nums" text={statusText} running={timerShown} />
            )}
            {endedHere && call.startedAt && !deviceStop && <p className="mt-1 text-[13.5px] text-white/60 tabular-nums">{format.callDuration(elapsed)}</p>}
          </div>
          {deviceStop && call.error && <ProblemNote problem={call.error} className="w-full max-w-[400px]" />}
        </div>
      )}
      {remoteVideoOn && <div className="flex-1" />}

      {pill && (
        <Reveal>
          <div className={cn("relative z-20 mx-auto mb-1 w-[calc(100%-32px)] max-w-[420px] transition-opacity duration-300", !chrome && remoteVideoOn && "opacity-0")}>
            <ProblemNote problem={pill} onDismiss={() => setClosed(pill)} />
          </div>
        </Reveal>
      )}

      {/* Call controls. */}
      {live && !incoming && (
        <Reveal>
          <ControlBar hidden={!chrome && remoteVideoOn}>
            <CallButton label={call.muted ? t("calls.control.unmute") : t("calls.control.mute")} icon={call.muted ? MicOff : Mic} lit={call.muted} onClick={() => controller.toggleMute()} />
            <CallButton
              label={call.cameraOn ? t("calls.control.cameraOff") : t("calls.control.cameraOn")}
              icon={call.cameraOff ? VideoOff : Video}
              lit={call.cameraOff}
              disabled={!hasCamera && !active && call.phase !== "connecting"}
              onClick={() => controller.toggleCamera()}
            />
            <CallButton label={t("thread.contact.message")} icon={MessageSquare} onClick={() => void messageDuringCall()} />
            {canPip && remoteVideoOn && (
              <CallButton label={t("calls.control.pip")} icon={PictureInPicture2} onClick={() => void togglePip(remoteVideoEl.current)} />
            )}
            {canShare && (
              <CallButton
                label={call.sharing ? t("calls.control.stopSharing") : t("calls.control.shareScreen")}
                icon={call.sharing ? MonitorOff : MonitorUp}
                lit={call.sharing}
                disabled={!active}
                onClick={() => (call.sharing ? void controller.stopScreen() : void controller.startScreen())}
              />
            )}
            <EndButton label={call.phase === "outgoing" ? t("calls.control.cancel") : t("calls.control.end")} onClick={() => void end()} />
          </ControlBar>
        </Reveal>
      )}

      {incoming && (
        <Reveal>
          <div className="relative z-20 pb-[max(28px,env(safe-area-inset-bottom))]">
            <AnswerButtons video={media === "video"} onDecline={() => void controller.decline().then(() => toast(t("calls.declined")))} onAccept={() => void controller.accept()} />
          </div>
        </Reveal>
      )}

      {ended && (
        <Reveal>
          <EndedActions
            onDone={done}
            again={
              deviceStop
                ? { label: t("calls.end.tryAgain"), onClick: again }
                : (neverConnected && call.direction === "out") || (endedHere && call.endReason === "failed")
                  ? { label: t("calls.end.callAgain"), icon: Phone, onClick: again }
                  : undefined
            }
          />
        </Reveal>
      )}
    </div>
  );
}

// A call's status line ("Ringing…", then its clock, then "Call ended"). It is a status for screen readers, but
// while the clock runs they hear "Connected" once (the line beside it) rather than every second ticking by.
export function CallStatusLine({ text, running, className }: { text: string; running: boolean; className?: string }) {
  const { t } = useI18n();
  return (
    <>
      <p className={className} role="status" aria-live={running ? "off" : "polite"}>
        {text}
      </p>
      <span className="sr-only" role="status" aria-live="polite">
        {running ? t("calls.status.connected") : ""}
      </span>
    </>
  );
}
