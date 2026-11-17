"use client";

// What every signed-in screen keeps for calls, kept small: the call screens themselves (the ringing screen, the bar of a
// call going on elsewhere) load the first time they are needed, so opening Parley doesn't download the call UI. Their code
// is fetched once the app is idle, so a call that rings later shows at once.
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "./i18n";
import { useApp, useCallView, useGroupView } from "./provider";
import { useLatch, whenIdle } from "./lazy";
import { hasNativePlugin } from "@/lib/native/plugin";
import { haptic } from "@/lib/haptics";
import { simCovered, useSimCovered } from "./sim-gate";

const loadIncoming = () => import("./incoming-call");
const loadMini = () => import("./call-mini");
const loadPip = () => import("./call-pip");
const Ringing = dynamic(() => loadIncoming().then((m) => m.IncomingCall), { ssr: false });
const GroupRinging = dynamic(() => loadIncoming().then((m) => m.IncomingGroupCall), { ssr: false });
const Mini = dynamic(() => loadMini().then((m) => m.CallMini), { ssr: false });
const GroupMini = dynamic(() => loadMini().then((m) => m.GroupCallMini), { ssr: false });
const NativePip = dynamic(() => loadPip().then((m) => m.NativePipStage), { ssr: false });

export function IncomingCall() {
  const { controller, toast } = useApp();
  const call = useCallView();
  const { t } = useI18n();
  const router = useRouter();
  // Under the SIM cover (sim-gate.tsx) a call doesn't ring here: it couldn't be answered under it. It rings on the
  // person's other devices as usual.
  const covered = useSimCovered();
  const need = useLatch(call.phase === "incoming" || !!call.waiting);
  useEffect(() => whenIdle(loadIncoming), []);
  useCallBuzz(call.phase === "active", call.direction === "out");

  // People were added to the call: it moved to a room of its own, and the screen follows it there.
  const movedTo = call.movedTo;
  useEffect(() => {
    if (!movedTo) return;
    controller.clearMoved();
    router.push(`/call-room/${movedTo}`);
  }, [movedTo, controller, router]);

  // A call that stops ringing before it is answered (the caller gave up, or nobody picked up) leaves a note,
  // so it isn't missed without a trace.
  const rang = useRef<{ name: string; video: boolean } | null>(null);
  useEffect(() => {
    if (call.phase === "incoming" && call.other) {
      rang.current = { name: call.other.name.split(" ")[0], video: call.media === "video" };
      return;
    }
    const was = rang.current;
    rang.current = null;
    if (was && call.phase === "ended" && (call.endReason === "missed" || call.endReason === "timeout")) {
      toast(t(was.video ? "calls.toast.missedVideo" : "calls.toast.missedVoice", { name: was.name }));
    }
  }, [call.phase, call.other, call.media, call.endReason, toast, t]);

  return need && !covered ? <Ringing /> : null;
}

export function IncomingGroupCall() {
  const group = useGroupView();
  // A group call buzzes only as it ends for you: joining one is your own tap.
  useCallBuzz(group.phase === "live" && group.peers.length > 0, false);
  const covered = useSimCovered();
  return useLatch(group.phase === "incoming") && !covered ? <GroupRinging /> : null;
}

// The bar of a one-to-one call going on while the person is elsewhere in Parley. It also keeps the call's sound playing.
// It also offers Join here for a call the person is in on another tab or device (call transfer).
export function CallMini() {
  const call = useCallView();
  useEffect(() => whenIdle(loadMini), []);
  return useLatch(call.phase === "outgoing" || call.phase === "connecting" || call.phase === "active" || !!call.elsewhere) ? <Mini /> : null;
}

// A phone's call alerts, where the device can buzz: a short one when the person you called picks up, and two when a call
// that was on ends, so either is felt with the phone at the ear and its screen dark. The gates that use it stay mounted
// on every screen, so nothing buzzes for a call that was already on.
function useCallBuzz(connected: boolean, placed: boolean) {
  const was = useRef(connected);
  useEffect(() => {
    if (connected === was.current) return;
    was.current = connected;
    if (connected && placed) haptic("success");
    else if (!connected) haptic("warning");
  }, [connected, placed]);
}

export function GroupCallMini() {
  const group = useGroupView();
  return useLatch(group.phase === "live") ? <GroupMini /> : null;
}

// In the Android app, a call keeps going when Parley is left or the phone is locked, with its notification (call-native.ts),
// is in the phone's own call system, and shrinks into picture in picture during a video call: while it is small, the
// call's picture covers the app (NativePipStage). Anywhere else this loads nothing and does nothing.
export function NativeCalls() {
  const { controller, groupController, state } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const latest = useRef({ state, t, router });
  const bound = useRef<{ refresh: () => void; stop: () => void } | null>(null);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    latest.current = { state, t, router };
  });
  useEffect(() => {
    if (!hasNativePlugin("ParleyCall", "android")) return;
    let live = true;
    void import("./call-native").then(({ bindNativeCalls }) => {
      if (!live) return;
      bound.current = bindNativeCalls({
        one: controller,
        group: groupController,
        text: (key) => latest.current.t(key),
        photoOf: (kind, id) => {
          const now = latest.current.state;
          return (kind === "user" ? now.users[id]?.photo : now.chats.find((c) => c.id === id)?.photo) ?? "";
        },
        chatName: (id) => latest.current.state.chats.find((c) => c.id === id)?.name,
        open: (path) => latest.current.router.push(path),
        telecom: () => latest.current.state.androidTelecom !== false,
        covered: simCovered,
        onPip: setSmall,
      });
      // The picture in picture's cover is ready before the first video call needs it.
      whenIdle(loadPip);
    });
    return () => {
      live = false;
      bound.current?.stop();
      bound.current = null;
    };
  }, [controller, groupController]);
  // A group's name opened on this device, or the language changed: the notification says so. The server's switch for
  // the phone's call system arrives with the state too.
  const chats = state.chats;
  const telecom = state.androidTelecom;
  useEffect(() => {
    bound.current?.refresh();
  }, [chats, t, telecom]);
  return small ? <NativePip /> : null;
}
