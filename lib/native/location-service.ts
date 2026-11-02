// Live location that keeps going in the Android app while Parley is in the background or the screen is off, as WhatsApp's
// does. The ParleyLocation plugin (ParleyLocationService.java) runs a foreground service of the location type for as long
// as this device shares, with the ongoing notification "Sharing live location in {chat}" and its Stop. The service only
// finds the positions: each one is handed to the page, which seals it with the share's key (lib/e2e/secret.ts) and sends
// it, exactly as in a browser. While the service holds the process the web view keeps running the page (its timers slowed,
// so positions come as events rather than on a timer). If Android stops the page anyway, the service keeps the newest
// position, and any arrival it saw, until the page runs again and asks for them (pending).
// In a browser, in the iPhone app, and in an Android app too old to have the plugin, nothing here is used. The Capacitor
// module is loaded only in the Android app, so the browser's bundle doesn't change.
import type { PluginListenerHandle } from "@capacitor/core";
import { hasNativePlugin, nativePlugin } from "./plugin";

export interface NativeShare {
  id: string;
  chatId: string;
  until: number;
  // "Until I arrive": the service stops this share once it is within `radius` metres of here, if the page doesn't first.
  dest?: { lat: number; lng: number };
}

// What the notification says, in the person's language, and the shares it is for.
export interface NativeShareInfo {
  shares: NativeShare[];
  title: string;
  text: string;
  // On a locked phone, which hides what notifications say: no chat name.
  hidden: string;
  stop: string;
  channel: string;
  // When the page isn't running (Android closed it): the notification asks to open Parley.
  paused: string;
  radius: number;
  // A position rougher than this (in metres) never counts as arriving.
  accuracy: number;
}

export interface NativePosition {
  lat: number;
  lng: number;
  accuracy: number;
  at: number;
}

export interface NativeArrival extends NativePosition {
  id: string;
}

export type NativeLocationEvent =
  | { kind: "position"; position: NativePosition }
  // Stop on the notification.
  | { kind: "stop" }
  // The service saw a share arrive.
  | { kind: "arrived"; arrival: NativeArrival }
  // The notification was tapped: the chat it is for.
  | { kind: "open"; chatId: string };

export type NativePermission = "granted" | "denied" | "prompt" | "prompt-with-rationale";

type LocationPlugin = {
  permissions(): Promise<{ location: NativePermission; background: NativePermission }>;
  requestBackground(): Promise<{ background: NativePermission }>;
  start(info: NativeShareInfo): Promise<{ started: boolean }>;
  update(info: NativeShareInfo): Promise<void>;
  stop(): Promise<void>;
  pending(): Promise<{ position?: NativePosition | null; stopped?: boolean; arrived?: NativeArrival[] }>;
  addListener(event: "position", listener: (e: NativePosition) => void): Promise<PluginListenerHandle>;
  addListener(event: "stop", listener: () => void): Promise<PluginListenerHandle>;
  addListener(event: "arrived", listener: (e: NativeArrival) => void): Promise<PluginListenerHandle>;
  addListener(event: "open", listener: (e: { chatId?: string }) => void): Promise<PluginListenerHandle>;
};

const plugin = nativePlugin<LocationPlugin>("ParleyLocation");

// Whether this device shares through the service.
export function sharesInBackground(): boolean {
  return hasNativePlugin("ParleyLocation", "android");
}

export async function locationPermissions(): Promise<{ location: NativePermission; background: NativePermission } | null> {
  try {
    return await (await plugin()).plugin.permissions();
  } catch {
    return null;
  }
}

// Asks for location "All the time". From Android 11 the phone shows its own settings page for it rather than a prompt.
export async function askBackgroundLocation(): Promise<NativePermission> {
  try {
    return (await (await plugin()).plugin.requestBackground()).background;
  } catch {
    return "denied";
  }
}

// Starts the service, or changes what it shares and says. False when the phone refused (Parley wasn't on screen).
export async function startLocationService(info: NativeShareInfo): Promise<boolean> {
  try {
    return (await (await plugin()).plugin.start(info)).started;
  } catch {
    return false;
  }
}

export async function updateLocationService(info: NativeShareInfo): Promise<void> {
  try {
    await (await plugin()).plugin.update(info);
  } catch {
    // The notification stays as it was.
  }
}

export async function stopLocationService(): Promise<void> {
  try {
    await (await plugin()).plugin.stop();
  } catch {
    // Nothing running.
  }
}

const isPosition = (p: Partial<NativePosition> | null | undefined): p is NativePosition =>
  !!p && Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat!) <= 90 && Math.abs(p.lng!) <= 180 && Number.isFinite(p.at);

// What happened while the page wasn't running: the newest position, a Stop on the notification, and arrivals. Each is
// handed over once.
export async function takePending(): Promise<{ position: NativePosition | null; stopped: boolean; arrived: NativeArrival[] }> {
  try {
    const p = await (await plugin()).plugin.pending();
    return {
      position: isPosition(p.position) ? p.position : null,
      stopped: p.stopped === true,
      arrived: (p.arrived ?? []).filter((a): a is NativeArrival => isPosition(a) && typeof a.id === "string"),
    };
  } catch {
    return { position: null, stopped: false, arrived: [] };
  }
}

// Listens to the service. Returns the function that stops listening.
export function onLocationServiceEvent(listener: (e: NativeLocationEvent) => void): () => void {
  let stopped = false;
  const handles: PluginListenerHandle[] = [];
  const add = (p: Promise<PluginListenerHandle>) =>
    void p.then(
      (h) => (stopped ? void h.remove() : void handles.push(h)),
      () => {},
    );
  void plugin().then(({ plugin: p }) => {
    if (stopped) return;
    add(p.addListener("position", (e) => (isPosition(e) ? listener({ kind: "position", position: { lat: e.lat, lng: e.lng, accuracy: Number(e.accuracy) || 0, at: e.at } }) : undefined)));
    add(p.addListener("stop", () => listener({ kind: "stop" })));
    add(p.addListener("arrived", (e) => (isPosition(e) && typeof e.id === "string" ? listener({ kind: "arrived", arrival: e }) : undefined)));
    add(p.addListener("open", (e) => (typeof e?.chatId === "string" && e.chatId ? listener({ kind: "open", chatId: e.chatId }) : undefined)));
  });
  return () => {
    stopped = true;
    for (const h of handles.splice(0)) void h.remove();
  };
}
