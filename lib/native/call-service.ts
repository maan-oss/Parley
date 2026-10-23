// A call that keeps going in the Android app when Parley goes to the background or the phone is locked, as WhatsApp's does.
// While a call is on, the ParleyCall plugin (ParleyCallService.java) runs it as a foreground service of the phone-call,
// microphone and (with a camera on) camera types, so Android doesn't cut the microphone or the camera or close the app,
// and shows the ongoing-call notification: the name and photo, the call's clock, Mute and Hang up, and a tap returns to
// the call. Those buttons, a phone call on the mobile network taking over the microphone, and the full-screen ring's
// Accept and Decline (IncomingCallActivity.java) come back as events.
// In a browser, and in the iPhone app (no such plugin there), every call does nothing. The Capacitor module is loaded
// only when it is needed, so the browser's bundle doesn't change.
import type { PluginListenerHandle } from "@capacitor/core";
import { nativePlugin } from "./plugin";

// What the notification shows. The words are in the person's language; the photo is a small JPEG, base64 without a
// data: prefix, "" for none, or left out to keep the one sent before.
export interface NativeCall {
  name: string;
  photo?: string;
  // A video call (the notification says so), and whether the camera is open, which the service must hold too.
  video: boolean;
  camera: boolean;
  muted: boolean;
  // A phone call on the mobile network has this call waiting.
  held: boolean;
  // When the call connected (ms since 1970) for the notification's clock, or null while it rings or connects.
  startedAt: number | null;
  // The line under the name: "Ringing…", "Ongoing voice call", "On hold"…
  status: string;
  labels: { mute: string; unmute: string; channel: string };
}

export type NativeCallEvent =
  // Mute or Unmute on the notification: the state wanted.
  | { kind: "mute"; muted: boolean }
  // Hang up on the notification.
  | { kind: "hangUp" }
  // The notification was tapped: show the call screen.
  | { kind: "open" }
  // A phone call on the mobile network started (held) or ended.
  | { kind: "hold"; held: boolean }
  // Accept or Decline on the full-screen ring, for the call whose push tag this is ("call-<id>", "group-call-<chat>").
  | { kind: "answer" | "decline"; tag: string };

type CallPlugin = {
  start(call: NativeCall): Promise<{ started: boolean }>;
  update(call: NativeCall): Promise<void>;
  stop(): Promise<void>;
  addListener(event: "mute", listener: (e: { muted: boolean }) => void): Promise<PluginListenerHandle>;
  addListener(event: "hangUp" | "open", listener: () => void): Promise<PluginListenerHandle>;
  addListener(event: "hold", listener: (e: { held: boolean }) => void): Promise<PluginListenerHandle>;
  addListener(event: "answer" | "decline", listener: (e: { tag: string }) => void): Promise<PluginListenerHandle>;
};

// The ParleyCall plugin: Android's ParleyCallPlugin.java. Whether the app has it is `hasNativePlugin("ParleyCall",
// "android")` (lib/native/plugin.ts), which the always-loaded part of the app asks before loading this module.
const plugin = nativePlugin<CallPlugin>("ParleyCall");

// Starts the service for a call, or changes what it shows when it's running already. Returns false when the phone
// refused (the app wasn't on screen): the plugin tries again when Parley is next opened.
export async function startCallService(call: NativeCall): Promise<boolean> {
  try {
    return (await (await plugin()).plugin.start(call)).started;
  } catch {
    return false;
  }
}

export async function updateCallService(call: NativeCall): Promise<void> {
  try {
    await (await plugin()).plugin.update(call);
  } catch {
    // The notification stays as it was.
  }
}

export async function stopCallService(): Promise<void> {
  try {
    await (await plugin()).plugin.stop();
  } catch {
    // Nothing running.
  }
}

// Listens to the notification's buttons and to phone calls. Returns the function that stops listening.
export function onCallServiceEvent(listener: (e: NativeCallEvent) => void): () => void {
  let stopped = false;
  const handles: PluginListenerHandle[] = [];
  const add = (p: Promise<PluginListenerHandle>) =>
    void p.then(
      (h) => (stopped ? void h.remove() : void handles.push(h)),
      () => {},
    );
  void plugin().then(({ plugin: p }) => {
    if (stopped) return;
    add(p.addListener("mute", (e) => listener({ kind: "mute", muted: e?.muted === true })));
    add(p.addListener("hangUp", () => listener({ kind: "hangUp" })));
    add(p.addListener("open", () => listener({ kind: "open" })));
    add(p.addListener("hold", (e) => listener({ kind: "hold", held: e?.held === true })));
    for (const kind of ["answer", "decline"] as const) {
      add(p.addListener(kind, (e) => (typeof e?.tag === "string" && e.tag ? listener({ kind, tag: e.tag }) : undefined)));
    }
  });
  return () => {
    stopped = true;
    for (const h of handles.splice(0)) void h.remove();
  };
}
