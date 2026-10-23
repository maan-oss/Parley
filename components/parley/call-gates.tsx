"use client";

// What every signed-in screen keeps for calls, kept small: the call screens themselves (the ringing screen, the bar of a
// call going on elsewhere) load the first time they are needed, so opening Parley doesn't download the call UI. Their code
// is fetched once the app is idle, so a call that rings later shows at once.
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { useI18n } from "./i18n";
import { useApp, useCallView, useGroupView } from "./provider";
import { useLatch, whenIdle } from "./lazy";
import { hasNativePlugin } from "@/lib/native/plugin";

const loadIncoming = () => import("./incoming-call");
const loadMini = () => import("./call-mini");
const Ringing = dynamic(() => loadIncoming().then((m) => m.IncomingCall), { ssr: false });
const GroupRinging = dynamic(() => loadIncoming().then((m) => m.IncomingGroupCall), { ssr: false });
const Mini = dynamic(() => loadMini().then((m) => m.CallMini), { ssr: false });
const GroupMini = dynamic(() => loadMini().then((m) => m.GroupCallMini), { ssr: false });

export function IncomingCall() {
  const { controller, toast } = useApp();
  const call = useCallView();
  const { t } = useI18n();
  const router = useRouter();
  const need = useLatch(call.phase === "incoming" || !!call.waiting);
  useEffect(() => whenIdle(loadIncoming), []);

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

  return need ? <Ringing /> : null;
}

export function IncomingGroupCall() {
  const group = useGroupView();
  return useLatch(group.phase === "incoming") ? <GroupRinging /> : null;
}

// The bar of a one-to-one call going on while the person is elsewhere in Parley. It also keeps the call's sound playing.
export function CallMini() {
  const call = useCallView();
  useEffect(() => whenIdle(loadMini), []);
  return useLatch(call.phase === "outgoing" || call.phase === "connecting" || call.phase === "active") ? <Mini /> : null;
}

export function GroupCallMini() {
  const group = useGroupView();
  return useLatch(group.phase === "live") ? <GroupMini /> : null;
}

// In the Android app, a call keeps going when Parley is left or the phone is locked, with its notification (call-native.ts).
// Anywhere else this loads nothing and does nothing.
export function NativeCalls() {
  const { controller, groupController, state } = useApp();
  const { t } = useI18n();
  const router = useRouter();
  const latest = useRef({ state, t, router });
  const bound = useRef<{ refresh: () => void; stop: () => void } | null>(null);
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
      });
    });
    return () => {
      live = false;
      bound.current?.stop();
      bound.current = null;
    };
  }, [controller, groupController]);
  // A group's name opened on this device, or the language changed: the notification says so.
  const chats = state.chats;
  useEffect(() => {
    bound.current?.refresh();
  }, [chats, t]);
  return null;
}
