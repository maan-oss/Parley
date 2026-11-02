// A call that keeps going in the Android app when Parley goes to the background or the phone is locked, as WhatsApp's does.
// While a call is on, the ParleyCall plugin (ParleyCallService.java) runs it as a foreground service of the phone-call,
// microphone and (with a camera on) camera types, so Android doesn't cut the microphone or the camera or close the app,
// and shows the ongoing-call notification: the name and photo, the call's clock, Mute and Hang up, and a tap returns to
// the call. The call is also put in the phone's own call system (ParleyTelecom.java), so headsets, cars and watches can
// answer, end and mute it and phone calls hold it; and a video call shrinks into picture in picture as Parley is left
// (MainActivity.java). Those buttons, a phone call on the mobile network taking over the microphone, the full-screen
// ring's Accept and Decline (IncomingCallActivity.java), and picture in picture coming and going come back as events.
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
  labels: { mute: string; unmute: string; channel: string; hangUp: string };
  // The call's push tag ("call-<id>", "group-call-<chat>"), which the full-screen ring and the phone's call system know
  // it by; "" while it has none.
  tag: string;
  // Ringing out until someone answers, then active (the phone's call system shows it so).
  phase: "dialing" | "active";
  // The shape (width over height) of the picture that picture in picture shows, or 0 while there's none to float.
  pip: number;
  // The server's switch for the phone's call system (PARLEY_ANDROID_TELECOM).
  telecom: boolean;
}

export type NativeCallEvent =
  // Mute or Unmute on the notification (or in picture in picture, or a headset's key): the state wanted.
  | { kind: "mute"; muted: boolean }
  // Hang up on the notification, in picture in picture, or from a headset, a car or a watch.
  | { kind: "hangUp" }
  // The notification was tapped: show the call screen.
  | { kind: "open" }
  // A phone call on the mobile network started (held) or ended.
  | { kind: "hold"; held: boolean }
  // Accept or Decline on the full-screen ring (or a headset's answer key), for the call whose push tag this is.
  | { kind: "answer" | "decline"; tag: string }
  // The app went into picture in picture, or came back out of it.
  | { kind: "pip"; on: boolean };

type CallPlugin = {
  start(call: NativeCall): Promise<{ started: boolean }>;
  update(call: NativeCall): Promise<void>;
  stop(): Promise<void>;
  dismiss(options: { tag: string }): Promise<void>;
  pip(): Promise<{ entered: boolean }>;
  addListener(event: "mute", listener: (e: { muted: boolean }) => void): Promise<PluginListenerHandle>;
  addListener(event: "hangUp" | "open", listener: () => void): Promise<PluginListenerHandle>;
  addListener(event: "hold", listener: (e: { held: boolean }) => void): Promise<PluginListenerHandle>;
  addListener(event: "answer" | "decline", listener: (e: { tag: string }) => void): Promise<PluginListenerHandle>;
  addListener(event: "pip", listener: (e: { on: boolean }) => void): Promise<PluginListenerHandle>;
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

// A call that rang on this phone stopped ringing without being answered here (turned down or missed in the web app, or
// answered on another device): the full-screen ring and the phone's call system let go of it, so a headset stops too.
export async function dismissRing(tag: string): Promise<void> {
  try {
    await (await plugin()).plugin.dismiss({ tag });
  } catch {
    // An older app: its ring runs out by itself.
  }
}

// Shrinks the app into picture in picture now (the call's ••• menu). False when the phone has it turned off for Parley,
// or there's no video call to show; an older app without the method says false too.
export async function enterNativePip(): Promise<boolean> {
  try {
    return (await (await plugin()).plugin.pip()).entered === true;
  } catch {
    return false;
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
    add(p.addListener("pip", (e) => listener({ kind: "pip", on: e?.on === true })));
    for (const kind of ["answer", "decline"] as const) {
      add(p.addListener(kind, (e) => (typeof e?.tag === "string" && e.tag ? listener({ kind, tag: e.tag }) : undefined)));
    }
  });
  return () => {
    stopped = true;
    for (const h of handles.splice(0)) void h.remove();
  };
}
