// Which network the phone is on, as the Android app's ParleyNetworkPlugin.java says: mobile data or not, and whether it is
// roaming. No browser can tell roaming apart (navigator.connection says "cellular" at most), so this is what lets the
// "When roaming" list of media auto-download (lib/auto-download.ts) apply. In a browser, on an iPhone, and in an Android
// app too old to have the plugin, nothing is known here, and a phone on mobile data follows the mobile data list.
// The Capacitor modules load only in the Android app, so the browser's bundle doesn't change.
import type { PluginListenerHandle } from "@capacitor/core";
import { hasNativePlugin, nativePlugin } from "./plugin";

export interface NativeNetwork {
  cellular: boolean;
  roaming: boolean;
}

type NetworkPlugin = {
  status(): Promise<NativeNetwork>;
  addListener(event: "change", listener: (status: NativeNetwork) => void): Promise<PluginListenerHandle>;
};

const plugin = nativePlugin<NetworkPlugin>("ParleyNetwork");
let now: NativeNetwork | null = null;
let started = false;
const listeners = new Set<() => void>();

// Whether this device can tell when it is roaming.
export function canTellRoaming(): boolean {
  return hasNativePlugin("ParleyNetwork", "android");
}

// What the app last said, or null when nothing is known (yet, or here at all).
export function nativeNetwork(): NativeNetwork | null {
  return now;
}

export function subscribeNativeNetwork(listener: () => void): () => void {
  listeners.add(listener);
  start();
  return () => {
    listeners.delete(listener);
  };
}

function start() {
  if (started || !canTellRoaming()) return;
  started = true;
  const take = (s: Partial<NativeNetwork> | null | undefined) => {
    const next = { cellular: s?.cellular === true, roaming: s?.roaming === true };
    if (now && now.cellular === next.cellular && now.roaming === next.roaming) return;
    now = next;
    for (const l of listeners) l();
  };
  void plugin()
    .then(async ({ plugin: p }) => {
      await p.addListener("change", take);
      take(await p.status());
    })
    .catch(() => {
      // The plugin didn't answer: the device counts as the browser says, as it did before.
    });
}
