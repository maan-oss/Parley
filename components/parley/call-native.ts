import type { CallController, CallView } from "./call-controller";
import type { GroupCallController, GroupView } from "./group-call-controller";
import type { Key } from "@/lib/i18n";
import { initials } from "@/lib/format";
import { dismissRing, onCallServiceEvent, startCallService, stopCallService, updateCallService, type NativeCall, type NativeCallEvent } from "@/lib/native/call-service";
import { aspectOf, onAspect } from "./stream-aspect";

// The Android app's side of the calls (lib/native/call-service.ts): while a one-to-one or group call is on, the phone
// runs it as a foreground service with the ongoing-call notification, so it goes on when Parley is left or the phone is
// locked. This follows both call controllers and keeps the service in step: started as the call is placed or answered
// (Android only allows that while Parley is on screen), changed when its state does (connected, muted, a camera turned
// on, on hold), and stopped when it ends. The notification's Mute and Hang up act on the call, a tap on it opens the
// call's screen, and a phone call on the mobile network puts the call on hold until it's over. The full-screen ring's
// Accept and Decline (IncomingCallActivity) answer or turn down the call they rang for, once its ring reaches here.
// The same state puts the call in the phone's call system (ParleyTelecom.java: its push tag, dialing or active) and
// tells picture in picture the shape of the picture to float during a video call; "pip" says when the app is small.
// Loaded only in the Android app (NativeCalls in call-gates.tsx).

type OneCalls = Pick<CallController, "getView" | "subscribe" | "toggleMute" | "hangUp" | "setHeld" | "accept" | "decline">;
type GroupCalls = Pick<GroupCallController, "getView" | "subscribe" | "toggleMute" | "leave" | "setHeld" | "decline">;

export interface NativeCallDeps {
  one: OneCalls;
  group: GroupCalls;
  text: (key: Key) => string;
  // The photo the app has for a person or a group now ("" for none), and a group's name as the app shows it now: a sealed
  // name may only open on this device after the call has started, while the call controller keeps the one it began with.
  photoOf: (kind: "user" | "chat", id: string) => string;
  chatName: (id: string) => string | undefined;
  // Goes to a screen of the app.
  open: (path: string) => void;
  // Whether the server lets calls into the phone's call system (PARLEY_ANDROID_TELECOM), as the app's state says now.
  telecom: () => boolean;
  // The SIM cover is up (sim-gate.tsx): an answer from the phone's own ring isn't taken, since the call couldn't be seen
  // or ended under the cover.
  covered?: () => boolean;
  // The app went into picture in picture (true) or came back out of it.
  onPip: (on: boolean) => void;
}

// A call the service should show: which one (`key`, so a new call starts afresh), the screen it lives on, and what the
// notification says, less the photo.
interface Live {
  key: string;
  kind: "one" | "group";
  path: string;
  name: string;
  hue: number;
  photo: string;
  call: CallState;
}

type CallState = Omit<NativeCall, "photo">;

// How long the ring's Accept or Decline waits for its call to reach the app (a cold start signs in and connects first).
const ANSWER_WAIT_MS = 60_000;
// The photo's size in the notification: Android shows a caller at 48 to 64 dp.
const PHOTO_PX = 192;
// Picture in picture's shape while the other person's picture hasn't said its size (a phone held upright), and for a
// group call, whose picture changes with whoever is talking.
const PIP_PORTRAIT = 9 / 16;
const PIP_GROUP = 3 / 4;

function cameraOpen(stream: MediaStream | null): boolean {
  return !!stream?.getVideoTracks().some((t) => t.readyState === "live");
}

function describe(one: CallView, group: GroupView, deps: NativeCallDeps): Live | null {
  const { text } = deps;
  const telecom = deps.telecom();
  const labels = { mute: text("calls.control.mute"), unmute: text("calls.control.unmute"), channel: text("calls.native.channel") };
  const other = one.other;
  if (other && (one.phase === "outgoing" || one.phase === "connecting" || one.phase === "active")) {
    const video = one.media === "video" || one.cameraOn;
    const ongoing = text(video ? "calls.native.ongoingVideo" : "calls.native.ongoingVoice");
    let status: string;
    if (one.phase === "outgoing") status = one.calleeBusy ? text("calls.status.inAnotherCall") : one.callId ? text("calls.status.ringing") : text("calls.status.placing");
    else if (one.phase === "connecting") status = text("calls.status.connecting");
    else if (one.reconnecting) status = text("calls.status.reconnecting");
    else status = one.held ? text("calls.status.onHold") : ongoing;
    // Picture in picture once a video call is up: the other person's picture in its own shape, or their photo while
    // their camera is off.
    const pictured = one.phase === "active" && one.remoteVideo && !!one.remoteStream;
    const pip = one.phase === "active" && (video || pictured) ? (pictured ? (aspectOf(one.remoteStream) ?? PIP_PORTRAIT) : PIP_PORTRAIT) : 0;
    return {
      key: `one:${other.id}`,
      kind: "one",
      path: `/call/${other.id}?media=${one.media}&dir=in`,
      name: other.name,
      hue: other.hue,
      photo: deps.photoOf("user", other.id) || other.photo,
      call: {
        name: other.name,
        video,
        camera: cameraOpen(one.localStream),
        muted: one.muted,
        held: one.held,
        startedAt: one.phase === "active" ? one.startedAt : null,
        status,
        labels: { ...labels, hangUp: text("calls.control.end") },
        tag: one.callId ? `call-${one.callId}` : "",
        phase: one.phase === "outgoing" ? "dialing" : "active",
        pip,
        telecom,
      },
    };
  }
  if (group.phase === "live" && group.chatId) {
    const video = group.media === "video" || group.cameraOn;
    const link = group.room === "link";
    // As the call's bar says it (call-mini.tsx): ringing until someone else is in, or waiting for others in a link's room.
    const going = group.peers.length > 0 || group.voiceChat;
    const pictures = video || group.peers.some((p) => p.video || p.screen);
    let status: string;
    if (group.reconnecting) status = text("calls.status.reconnecting");
    else if (group.held) status = text("calls.status.onHold");
    else if (going) status = text(video ? "calls.native.ongoingVideo" : "calls.native.ongoingVoice");
    else status = link ? text("calls.mini.waiting") : text("calls.status.ringing");
    // As the group call's screen names it: the chat's name as the app has it now.
    const name = (!link && deps.chatName(group.chatId)) || group.chatName;
    return {
      key: `group:${group.chatId}`,
      kind: "group",
      path: link ? `/call-room/${group.chatId}` : group.voiceChat ? `/chats/${group.chatId}` : `/group-call/${group.chatId}?media=${group.media}&dir=in`,
      name,
      hue: group.chatHue,
      photo: link ? "" : deps.photoOf("chat", group.chatId),
      call: {
        name,
        video,
        camera: cameraOpen(group.localStream),
        muted: group.muted,
        held: group.held,
        startedAt: going ? group.startedAt : null,
        status,
        labels: { ...labels, hangUp: text("calls.control.leave") },
        // A group's ring is tagged by its chat; a call link's room has no ring.
        tag: link ? "" : `group-call-${group.chatId}`,
        phase: going ? "active" : "dialing",
        pip: going && pictures ? PIP_GROUP : 0,
        telecom,
      },
    };
  }
  return null;
}

function same(a: CallState, b: CallState): boolean {
  return (
    a.name === b.name &&
    a.video === b.video &&
    a.camera === b.camera &&
    a.muted === b.muted &&
    a.held === b.held &&
    a.startedAt === b.startedAt &&
    a.status === b.status &&
    a.labels.mute === b.labels.mute &&
    a.labels.unmute === b.labels.unmute &&
    a.labels.channel === b.labels.channel &&
    a.labels.hangUp === b.labels.hangUp &&
    a.tag === b.tag &&
    a.phase === b.phase &&
    Math.abs(a.pip - b.pip) < 0.01 &&
    a.telecom === b.telecom
  );
}

// The picture the notification shows: the photo when there is one, otherwise the initials on the person's colour, as the
// app's Avatar draws them. A small JPEG, base64 without its data: prefix; "" when nothing can be drawn.
async function callPhoto(src: string, name: string, hue: number): Promise<string> {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = PHOTO_PX;
  canvas.height = PHOTO_PX;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const encode = () => {
    try {
      return canvas.toDataURL("image/jpeg", 0.86).split(",")[1] ?? "";
    } catch {
      // A picture from another site without permission to read it.
      return "";
    }
  };
  if (src) {
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.src = src;
      await img.decode();
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      if (side > 0) {
        ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, PHOTO_PX, PHOTO_PX);
        const photo = encode();
        if (photo) return photo;
      }
    } catch {
      // Not loaded: the initials instead.
    }
  }
  const fill = ctx.createLinearGradient(0, 0, PHOTO_PX, PHOTO_PX);
  fill.addColorStop(0, `hsl(${hue} 70% 62%)`);
  fill.addColorStop(1, `hsl(${(hue + 40) % 360} 65% 42%)`);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, PHOTO_PX, PHOTO_PX);
  ctx.fillStyle = "#fff";
  ctx.font = `600 ${Math.round(PHOTO_PX * 0.36)}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(initials(name), PHOTO_PX / 2, PHOTO_PX / 2 + PHOTO_PX * 0.02);
  return encode();
}

// Starts following the calls. `refresh` looks again after the app's state changed (a group's name opened, the language
// changed); `stop` stops following and takes down any notification.
export function bindNativeCalls(deps: NativeCallDeps): { refresh: () => void; stop: () => void } {
  const { one, group } = deps;
  // What the service was last told, and the photo of the call it shows (worked out once per call).
  let shown: { key: string; call: CallState; photoSent: boolean } | null = null;
  let photo: { key: string; data: string | null } = { key: "", data: null };
  let live: Live | null = null;
  // The full-screen ring's answer, waiting for its call to ring here.
  let ring: { tag: string; answer: boolean; until: number } | null = null;
  // The push tag of the call ringing in the web app now, so the phone's own ring can be let go if it isn't answered here.
  let ringingTag: string | null = null;

  const followRing = () => {
    const o = one.getView();
    const g = group.getView();
    const now = o.phase === "incoming" && o.callId ? `call-${o.callId}` : g.phase === "incoming" && g.chatId && g.room !== "link" ? `group-call-${g.chatId}` : null;
    if (now === ringingTag) return;
    const answered = (o.phase === "connecting" || o.phase === "active") || g.phase === "live";
    if (ringingTag && !answered) void dismissRing(ringingTag);
    ringingTag = now;
  };

  const answerRing = () => {
    if (!ring) return;
    if (Date.now() > ring.until || deps.covered?.()) {
      ring = null;
      return;
    }
    const o = one.getView();
    const g = group.getView();
    const { tag, answer } = ring;
    if (o.phase === "incoming" && o.callId && tag === `call-${o.callId}` && o.other) {
      ring = null;
      const path = `/call/${o.other.id}?media=${o.media}&dir=in`;
      // Answered (its phase moves on at once), and its screen opened now rather than once the answer is through: the phone's
      // own call screen is over it meanwhile, and the call is up on it when that goes.
      if (answer) {
        void one.accept();
        deps.open(path);
      }
      else void one.decline();
    } else if (g.phase === "incoming" && g.chatId && tag === `group-call-${g.chatId}`) {
      ring = null;
      // As the ring's Join does it (incoming-call.tsx): the call's screen joins once it's open.
      if (answer) deps.open(g.room === "link" ? `/call-room/${g.chatId}` : `/group-call/${g.chatId}?media=${g.media}&dir=in`);
      else void group.decline();
    }
  };

  // `confirm` sends the call's state even when it looks unchanged (after the notification's own button changed it).
  const push = (confirm = false) => {
    answerRing();
    followRing();
    live = describe(one.getView(), group.getView(), deps);
    if (!live) {
      if (shown) {
        shown = null;
        void stopCallService();
      }
      return;
    }
    const now = live;
    if (photo.key !== now.key) {
      photo = { key: now.key, data: null };
      void callPhoto(now.photo, now.name, now.hue).then((data) => {
        if (photo.key !== now.key) return;
        photo.data = data;
        push();
      });
    }
    // The photo goes once, with the first message after it's drawn; the service keeps it.
    const before = shown && shown.key === now.key ? shown : null;
    const sendPhoto = photo.data !== null && !before?.photoSent;
    if (before && same(before.call, now.call) && !sendPhoto && !confirm) return;
    const message: NativeCall = sendPhoto ? { ...now.call, photo: photo.data ?? "" } : { ...now.call };
    shown = { key: now.key, call: now.call, photoSent: !!before?.photoSent || sendPhoto };
    // A new call (or the next one, after call waiting) starts afresh: no photo yet means none, not the last call's.
    if (!before) void startCallService({ ...message, photo: message.photo ?? "" });
    else void updateCallService(message);
  };

  const act = (e: NativeCallEvent) => {
    const current = live;
    switch (e.kind) {
      case "mute": {
        // The notification shows the state asked for already (the service changed it as the button was tapped). The
        // call follows, and then its own state is sent, which puts the notification right if the two ever differ.
        if (shown) shown = { ...shown, call: { ...shown.call, muted: e.muted } };
        if (current?.kind === "one" && one.getView().muted !== e.muted) one.toggleMute();
        else if (current?.kind === "group" && group.getView().muted !== e.muted) group.toggleMute();
        push(true);
        return;
      }
      case "hangUp":
        // Hung up before the ring's Accept reached its call: that call isn't answered after all.
        ring = null;
        if (current?.kind === "one") void one.hangUp();
        else if (current?.kind === "group") void group.leave();
        else void stopCallService();
        return;
      case "open":
        if (current) deps.open(current.path);
        return;
      case "hold":
        if (current?.kind === "one") one.setHeld(e.held);
        else if (current?.kind === "group") group.setHeld(e.held);
        return;
      case "answer":
      case "decline":
        ring = { tag: e.tag, answer: e.kind === "answer", until: Date.now() + ANSWER_WAIT_MS };
        push();
        return;
      case "pip":
        deps.onPip(e.on);
        return;
    }
  };

  const follow = () => push();
  // The other person's picture said its size: picture in picture takes that shape.
  const unsubscribe = [one.subscribe(follow), group.subscribe(follow), onAspect(follow)];
  const stopEvents = onCallServiceEvent(act);
  push();
  return {
    refresh: follow,
    stop: () => {
      for (const off of unsubscribe) off();
      stopEvents();
      if (shown) void stopCallService();
      shown = null;
    },
  };
}
