"use client";

// Picture in picture for calls: the call in a small window that floats over other apps and tabs.
// - On a computer whose browser has the Document Picture-in-Picture API (Chrome, Edge), the window is Parley's own: the
//   other person's picture filling it (in a group call, whoever is talking), or their photo while there's no picture,
//   with mute, camera and hang-up keys drawn as the call screen's. It opens from the call's key, and by itself when the
//   tab is left during a video call where the browser allows that (Chrome's automatic picture in picture for video calls,
//   which arrives as the Media Session's "enterpictureinpicture").
// - Elsewhere, the browser's own floating video (video.requestPictureInPicture, or Safari's presentation mode). Its mute,
//   camera and hang-up buttons come from the Media Session, where the browser draws them (Chrome does).
// - In the Android app, the phone's picture in picture (MainActivity.java): the app's whole window shrinks as it is left
//   during a video call, so while it is small NativePipStage covers the app with the call's picture alone, and the phone
//   draws the window's mute and hang-up buttons.
// The floating window is drawn by React into the other window's document (a portal), with the page's styles copied in.
// It moves with CSS only: while the tab is hidden, the page's animation frames stop.

import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/cn";
import { hasNativePlugin, inPhoneApp } from "@/lib/native/plugin";
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { callGlow } from "./call-light";
import { useI18n } from "./i18n";
import { useApp, useCallView, useGroupView } from "./provider";
import { aspectOf, noteAspect } from "./stream-aspect";
import { Avatar, useNow } from "./ui";

export interface PipPerson {
  name: string;
  hue: number;
  photo?: string;
}

// What the floating window shows and does, built from the call's state (useOnePip, useGroupPip).
export interface PipCall {
  // The person's or the group's name, and the line under it: the clock, "Ringing…", "On hold".
  title: string;
  status: string;
  // The picture that fills the window, and whether it's a shared screen (shown whole rather than filling).
  stream: MediaStream | null;
  screen: boolean;
  // Who is shown: the other person, or in a group whoever is talking (named on their picture), and whether they are.
  person: PipPerson;
  group: boolean;
  speaking: boolean;
  muted: boolean;
  cameraOn: boolean;
  canCamera: boolean;
  endLabel: string;
  // A video call: the window opens by itself as the tab is left, where the browser allows it.
  video: boolean;
  onMute: () => void;
  onCamera: () => void;
  onEnd: () => void;
}

type DocumentPip = { requestWindow(options?: { width?: number; height?: number }): Promise<Window>; window: Window | null };
type Kind = "document" | "video" | "native" | null;
type Session = MediaSession & { setCameraActive?: (on: boolean) => Promise<void> };

const subscribeNever = () => () => {};

function documentPip(): DocumentPip | null {
  if (typeof window === "undefined" || inPhoneApp()) return null;
  return (window as unknown as { documentPictureInPicture?: DocumentPip }).documentPictureInPicture ?? null;
}

// The standard floating video, or the WebKit one that iPhone and iPad Safari use.
function videoPipSupported(): boolean {
  return (typeof document !== "undefined" && document.pictureInPictureEnabled === true) || (typeof HTMLVideoElement !== "undefined" && "webkitSupportsPresentationMode" in HTMLVideoElement.prototype);
}

function pipKind(): Kind {
  if (hasNativePlugin("ParleyCall", "android")) return "native";
  if (documentPip()) return "document";
  return videoPipSupported() ? "video" : null;
}

function mediaSession(): Session | null {
  if (typeof navigator === "undefined" || inPhoneApp() || !("mediaSession" in navigator)) return null;
  return navigator.mediaSession as Session;
}

// The Media Session's call actions aren't all in TypeScript's list yet.
function setAction(session: Session, action: string, handler: (() => void) | null) {
  try {
    session.setActionHandler(action as MediaSessionAction, handler);
  } catch {
    // This browser doesn't know the action.
  }
}

// Floats a video in the browser's own small window, or brings it back. Returns false when the browser refuses.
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

// The window's size: the picture's own shape, or a card for a photo and the keys.
function windowSize(call: PipCall | null): { width: number; height: number } {
  const shape = aspectOf(call?.stream);
  if (!shape) return { width: 300, height: 360 };
  return shape >= 1 ? { width: 480, height: Math.round(480 / shape) } : { width: Math.round(440 * shape), height: 440 };
}

// The new window gets the page's styles (Parley's stylesheet and fonts), its theme and language, and the call's name.
function dress(target: Document, title: string) {
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const style = target.createElement("style");
      style.textContent = Array.from(sheet.cssRules, (rule) => rule.cssText).join("\n");
      target.head.append(style);
    } catch {
      // A stylesheet from another address can't be read from here: it is linked instead.
      if (!sheet.href) continue;
      const link = target.createElement("link");
      link.rel = "stylesheet";
      link.href = sheet.href;
      target.head.append(link);
    }
  }
  const root = document.documentElement;
  for (const name of root.getAttributeNames()) target.documentElement.setAttribute(name, root.getAttribute(name) ?? "");
  target.title = title;
  target.body.className = "m-0 h-dvh overflow-hidden bg-(--call-stage)";
}

export interface CallPip {
  // The key can float the call now (the browser's own floating video needs a picture playing).
  available: boolean;
  open: boolean;
  toggle: () => Promise<void>;
  // The floating window's content, rendered with the call's screen.
  portal: ReactNode;
}

// Picture in picture for the call on screen. `video` finds the video element the browser's own floating video would
// take (the other person's, or whoever is talking); it is only asked when needed.
export function useCallPip(call: PipCall | null, video: () => HTMLVideoElement | null): CallPip {
  const kind = useSyncExternalStore(subscribeNever, pipKind, () => null);
  const [win, setWin] = useState<Window | null>(null);
  const [floating, setFloating] = useState(false);
  const latest = useRef({ call, video });
  useEffect(() => {
    latest.current = { call, video };
  });
  const live = call !== null;
  const isVideo = call?.video === true;
  const muted = call?.muted === true;
  const cameraOn = call?.cameraOn === true;
  const pictured = !!call?.stream;

  // requestWindow comes first, before anything is awaited, so the browser's allowance (a tap, or its automatic picture in
  // picture) still holds when it is asked.
  const openWindow = useCallback(async (): Promise<boolean> => {
    const api = documentPip();
    if (!api) return false;
    try {
      const opened = await api.requestWindow(windowSize(latest.current.call));
      dress(opened.document, latest.current.call?.title ?? "");
      opened.addEventListener("pagehide", () => setWin((now) => (now === opened ? null : now)), { once: true });
      setWin(opened);
      return true;
    } catch {
      return false;
    }
  }, []);

  const floatVideo = useCallback(async () => {
    await togglePip(latest.current.video());
  }, []);

  const toggle = useCallback(async () => {
    if (kind === "native") {
      const { enterNativePip } = await import("@/lib/native/call-service");
      await enterNativePip();
      return;
    }
    const opened = documentPip()?.window;
    if (opened) {
      opened.close();
      return;
    }
    if (kind === "document" && (await openWindow())) return;
    await floatVideo();
  }, [kind, openWindow, floatVideo]);

  // The browser's own floating video as it comes and goes (its own close button too). The events bubble to the page.
  useEffect(() => {
    const on = () => setFloating(true);
    const off = () => setFloating(false);
    document.addEventListener("enterpictureinpicture", on);
    document.addEventListener("leavepictureinpicture", off);
    return () => {
      document.removeEventListener("enterpictureinpicture", on);
      document.removeEventListener("leavepictureinpicture", off);
    };
  }, []);

  // The call's keys in the browser's floating video, and Chrome's automatic picture in picture as the tab is left during
  // a video call (for Parley's own window where there is one).
  useEffect(() => {
    const session = mediaSession();
    if (!live || !session || kind === "native") return;
    const actions: [string, () => void][] = [
      ["togglemicrophone", () => latest.current.call?.onMute()],
      ["togglecamera", () => latest.current.call?.onCamera()],
      ["hangup", () => latest.current.call?.onEnd()],
      [
        "enterpictureinpicture",
        () => {
          if (!latest.current.call?.video) return;
          if (documentPip()) void openWindow();
          else void floatVideo();
        },
      ],
    ];
    for (const [action, handler] of actions) setAction(session, action, handler);
    return () => {
      for (const [action] of actions) setAction(session, action, null);
    };
  }, [live, kind, openWindow, floatVideo]);
  useEffect(() => {
    const session = mediaSession();
    if (!live || !session) return;
    // Some browsers return nothing rather than a promise from these, and some throw: either way the call goes on.
    try {
      void Promise.resolve(session.setMicrophoneActive?.(!muted)).catch(() => {});
      void Promise.resolve(session.setCameraActive?.(cameraOn)).catch(() => {});
    } catch {
      // Not allowed here: the system's own buttons just don't show the state.
    }
  }, [live, muted, cameraOn]);

  // A browser without automatic picture in picture may still float a video marked autopictureinpicture by itself as the
  // tab is left (Safari, and installed web apps).
  useEffect(() => {
    if (kind !== "video") return;
    latest.current.video()?.toggleAttribute("autopictureinpicture", isVideo && pictured);
  }, [kind, isVideo, pictured]);

  // The call ended: the floating window goes with it.
  useEffect(() => {
    if (!live && win) win.close();
  }, [live, win]);
  useEffect(() => {
    if (!live && floating) void document.exitPictureInPicture?.().catch(() => {});
  }, [live, floating]);
  // Leaving the call's screen closes it too (the call's bar has the call then).
  useEffect(() => () => win?.close(), [win]);

  const available = kind === "document" ? live : kind === "video" ? live && pictured : kind === "native" ? live && isVideo : false;
  const portal = win && call ? createPortal(<PipStage call={call} keys />, win.document.body) : null;
  return { available, open: !!win || floating, toggle, portal };
}

// ----- What the window shows -----

function PipVideo({ stream, contain }: { stream: MediaStream; contain: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.srcObject !== stream) el.srcObject = stream;
  }, [stream]);
  // Muted: the call's sound plays from its screen in the page, once.
  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      muted
      onResize={(e) => noteAspect(stream, e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
      className={cn("absolute inset-0 size-full bg-black", contain ? "object-contain" : "object-cover")}
    />
  );
}

// A round key in the window: the call screen's keys, a size down. White while its thing is on (muted, the camera).
function PipKey({ label, on, end = false, onClick, children }: { label: string; on?: boolean; end?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={end ? undefined : on}
      onClick={onClick}
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-full transition-[transform,background-color,color] duration-200 active:scale-[0.92] focus-light motion-reduce:transition-none",
        end ? "bg-(--call-end) text-white hover:bg-(--call-end-hover)" : on ? "bg-white text-(--call-stage)" : "bg-(--call-key) text-(--call-ink) hover:bg-(--call-key-hover)",
      )}
    >
      {children}
    </button>
  );
}

// The call in the floating window (`keys`), or in the Android app while it is small (the phone draws its own buttons).
// Over a picture, the name and the keys show while the pointer is on the window or a key has the focus, as the call
// screen's controls fade over a picture.
export function PipStage({ call, keys }: { call: PipCall; keys: boolean }) {
  const { t } = useI18n();
  const pictured = !!call.stream;
  const chrome = pictured ? "opacity-0 group-hover/pip:opacity-100 group-focus-within/pip:opacity-100" : "opacity-100";
  return (
    <div
      data-call-pip
      role="region"
      aria-label={t("calls.control.pip")}
      // With no picture, the call screen's light in their colour, behind their picture.
      style={pictured ? undefined : { backgroundImage: callGlow(call.person.hue) }}
      className="group/pip absolute inset-0 overflow-hidden bg-(--call-stage) text-white select-none"
    >
      {pictured && call.stream ? (
        <PipVideo stream={call.stream} contain={call.screen} />
      ) : (
        <div className={cn("absolute inset-x-0 top-0 flex flex-col items-center justify-center gap-2 px-4 text-center", keys ? "bottom-[76px]" : "bottom-0")}>
          <span className={cn("rounded-full transition-shadow duration-200 motion-reduce:transition-none", call.speaking && "shadow-[0_0_0_3px_var(--call-accept)]")}>
            <Avatar name={call.person.name} hue={call.person.hue} photo={call.person.photo} size={keys ? 84 : 56} />
          </span>
          <p className={cn("max-w-full truncate font-semibold", keys ? "text-[17px]" : "text-[14px]")}>{call.group ? call.person.name : call.title}</p>
          {keys && <p className="max-w-full truncate text-[13px] text-(--call-dim) tabular-nums">{call.status}</p>}
        </div>
      )}
      {/* Whoever is talking in a group call: a ring in the call's green round their picture. */}
      {pictured && call.group && <span aria-hidden className={cn("pointer-events-none absolute inset-0 shadow-[inset_0_0_0_3px_var(--call-accept)] transition-opacity duration-200 motion-reduce:transition-none", call.speaking ? "opacity-100" : "opacity-0")} />}
      {/* Over a picture: the name and the clock in the window; in the phone's small window, only who is talking in a
          group (one person's picture needs no name). */}
      {pictured && (keys || call.group) && (
        <div className={cn("pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent ps-3 pt-2.5 pb-8 transition-opacity duration-300 motion-reduce:transition-none [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]", call.muted ? "pe-11" : "pe-3", keys ? chrome : "opacity-100")}>
          <p className={cn("truncate font-semibold", keys ? "text-[14.5px]" : "text-[12px]")}>{call.group ? call.person.name : call.title}</p>
          {keys && <p className="truncate text-[12.5px] text-white/85 tabular-nums">{call.status}</p>}
        </div>
      )}
      {call.muted && (
        <span role="img" aria-label={t("calls.tile.muted")} className="absolute end-2 top-2 grid size-7 place-items-center rounded-full bg-black/55 backdrop-blur-md">
          <MicOff size={14} strokeWidth={2.4} aria-hidden />
        </span>
      )}
      {keys && (
        <div className={cn("absolute inset-x-0 bottom-0 flex justify-center px-2 pb-3 transition-opacity duration-300 motion-reduce:transition-none", chrome)}>
          <div className="flex items-center gap-2.5 rounded-[22px] bg-(--call-island) px-2.5 py-2 shadow-[0_14px_36px_-14px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.06] backdrop-blur-xl">
            <PipKey label={call.muted ? t("calls.control.unmute") : t("calls.control.mute")} on={call.muted} onClick={call.onMute}>
              {call.muted ? <MicOff size={20} strokeWidth={2} aria-hidden /> : <Mic size={20} strokeWidth={2} aria-hidden />}
            </PipKey>
            {call.canCamera && (
              <PipKey label={call.cameraOn ? t("calls.control.cameraOff") : t("calls.control.cameraOn")} on={call.cameraOn} onClick={call.onCamera}>
                <Video size={20} strokeWidth={2} />
              </PipKey>
            )}
            <PipKey label={call.endLabel} end onClick={call.onEnd}>
              <Phone size={20} fill="currentColor" strokeWidth={1.4} className="rotate-[135deg]" aria-hidden />
            </PipKey>
          </div>
        </div>
      )}
    </div>
  );
}

// ----- The calls as the window shows them -----

// A one-to-one call, while it rings out, connects or is on.
export function useOnePip(): PipCall | null {
  const { state, controller } = useApp();
  const call = useCallView();
  const { t, format } = useI18n();
  const now = useNow(1000);
  const other = call.other;
  if (!other || !(call.phase === "outgoing" || call.phase === "connecting" || call.phase === "active")) return null;
  const pictured = call.phase === "active" && call.remoteVideo && !!call.remoteStream;
  const elapsed = call.startedAt && now ? Math.max(0, Math.floor((now - call.startedAt) / 1000)) : 0;
  let status: string;
  if (call.phase === "outgoing") status = call.calleeBusy ? t("calls.status.inAnotherCall") : call.callId ? t("calls.status.ringing") : t("calls.status.placing");
  else if (call.phase === "connecting") status = t("calls.status.connecting");
  else if (call.reconnecting) status = t("calls.status.reconnecting");
  else status = call.held ? t("calls.status.onHold") : format.callDuration(elapsed);
  const person = { name: other.name, hue: other.hue, photo: state.users[other.id]?.photo ?? other.photo };
  return {
    title: other.name,
    status,
    stream: pictured ? call.remoteStream : null,
    screen: call.remoteScreen,
    person,
    group: false,
    speaking: false,
    muted: call.muted,
    cameraOn: call.cameraOn,
    canCamera: call.phase === "active" || call.phase === "connecting",
    endLabel: call.phase === "outgoing" ? t("calls.control.cancel") : t("calls.control.end"),
    video: call.media === "video" || call.cameraOn || pictured,
    onMute: () => controller.toggleMute(),
    onCamera: () => controller.toggleCamera(),
    onEnd: () => void controller.hangUp(),
  };
}

// One of the others in a group call, for finding whoever is talking.
interface Voice {
  id: string;
  stream: MediaStream | null;
  muted: boolean;
}

// One audio context for every level meter here.
let meterContext: AudioContext | null = null;
// Louder than this is someone talking (the same threshold as the call's tiles); quiet this long and they've stopped.
const TALKING = 0.035;
const QUIET_MS = 700;

// Whoever in a group call is talking, by the level of each voice, read five times a second while `on`: the loudest
// above a murmur, kept until someone else talks. `speaking` says they are talking now.
export function useActiveSpeaker(voices: Voice[], on: boolean): { id: string | null; speaking: boolean } {
  const [heard, setHeard] = useState<{ id: string | null; speaking: boolean }>({ id: null, speaking: false });
  const latest = useRef(voices);
  useEffect(() => {
    latest.current = voices;
  });
  // The meters are made again only when someone's stream or mute changes.
  const key = voices.map((v) => `${v.id}:${v.stream?.id ?? ""}:${v.muted ? 1 : 0}`).join(",");
  useEffect(() => {
    if (!on || typeof window === "undefined" || !window.AudioContext) return;
    meterContext ??= new AudioContext();
    const ctx = meterContext;
    if (ctx.state === "suspended") void ctx.resume().catch(() => {});
    const meters = latest.current.flatMap((v) => {
      const track = v.stream?.getAudioTracks()[0];
      if (!track || v.muted) return [];
      try {
        const source = ctx.createMediaStreamSource(new MediaStream([track]));
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);
        return [{ id: v.id, source, analyser, data: new Uint8Array(analyser.fftSize) }];
      } catch {
        return [];
      }
    });
    if (meters.length === 0) return;
    let lastHeard = 0;
    const timer = window.setInterval(() => {
      let loudest: string | null = null;
      let level = TALKING;
      for (const m of meters) {
        m.analyser.getByteTimeDomainData(m.data);
        let sum = 0;
        for (const x of m.data) sum += ((x - 128) / 128) ** 2;
        const rms = Math.sqrt(sum / m.data.length);
        if (rms > level) {
          level = rms;
          loudest = m.id;
        }
      }
      const now = Date.now();
      if (loudest) lastHeard = now;
      const speaking = !!loudest || now - lastHeard < QUIET_MS;
      setHeard((prev) => {
        const id = loudest ?? prev.id;
        return prev.id === id && prev.speaking === speaking ? prev : { id, speaking };
      });
    }, 200);
    return () => {
      window.clearInterval(timer);
      for (const m of meters) {
        m.source.disconnect();
        m.analyser.disconnect();
      }
    };
  }, [key, on]);
  const present = heard.id !== null && voices.some((v) => v.id === heard.id);
  return { id: present ? heard.id : null, speaking: present && heard.speaking };
}

// A group call or a call link's room: whoever is talking, or before anyone has, the first with a picture (or the first).
// `on`: the window is open, so the voices are listened to.
export function useGroupPip(on: boolean): PipCall | null {
  const { state, groupController: controller } = useApp();
  const group = useGroupView();
  const { t, format } = useI18n();
  const now = useNow(1000);
  const live = group.phase === "live" && !!group.chatId;
  const others = group.peers.filter((p) => p.connected);
  const talker = useActiveSpeaker(
    others.map((p) => ({ id: p.id, stream: p.stream, muted: p.muted })),
    on && live,
  );
  if (!live || !group.chatId) return null;
  const peer = others.find((p) => p.id === talker.id) ?? others.find((p) => p.video || p.screen) ?? others[0];
  const user = peer ? state.users[peer.id] : undefined;
  const link = group.room === "link";
  const title = (!link && state.chats.find((c) => c.id === group.chatId)?.name) || group.chatName;
  const going = group.peers.length > 0 || group.voiceChat;
  const elapsed = group.startedAt && now ? Math.max(0, Math.floor((now - group.startedAt) / 1000)) : 0;
  let status: string;
  if (group.reconnecting) status = t("calls.status.reconnecting");
  else if (group.held) status = t("calls.status.onHold");
  else if (going) status = format.callDuration(elapsed);
  else status = link ? t("calls.mini.waiting") : t("calls.status.ringing");
  const pictured = !!peer && (peer.video || peer.screen) && !!peer.stream;
  return {
    title,
    status,
    stream: pictured && peer ? peer.stream : null,
    screen: !!peer?.screen,
    person: peer ? { name: user?.name ?? t("common.someone"), hue: user?.hue ?? 200, photo: user?.photo } : { name: title, hue: group.chatHue },
    group: !!peer,
    speaking: !!peer && peer.id === talker.id && talker.speaking,
    muted: group.muted,
    cameraOn: group.cameraOn,
    canCamera: true,
    endLabel: t("calls.control.leave"),
    video: group.media === "video" || group.cameraOn || others.some((p) => p.video || p.screen),
    onMute: () => controller.toggleMute(),
    onCamera: () => controller.toggleCamera(),
    onEnd: () => void controller.leave(),
  };
}

// The Android app while it is small (picture in picture): the call's picture over everything, since the window shows
// only that. Mounted by NativeCalls (call-gates.tsx) while the phone says the app is in picture in picture.
export function NativePipStage() {
  const one = useOnePip();
  const group = useGroupPip(true);
  const call = one ?? group;
  if (!call) return null;
  return (
    <div className="fixed inset-0 z-[200]">
      <PipStage call={call} keys={false} />
    </div>
  );
}
