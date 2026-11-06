// The SIMs and eSIMs in this phone, as the Android app's ParleySim plugin (android/.../ParleySimPlugin.java) reports them, for
// India's SIM-binding rule (lib/session-policy.ts, components/parley/sim-gate.tsx). A browser has no such list, an iPhone has
// no public way to read it, and an Android app too old to have the plugin has none either: each of those returns nothing
// here, and the caller treats that as "can't check". The Capacitor modules load only when they are needed.
import type { SimReport } from "@/lib/session-policy";
import { hasNativePlugin, nativePlugin } from "./plugin";

export type SimPermission = "granted" | "denied" | "prompt";

export interface SimStatus {
  permission: SimPermission;
  sims: SimReport[];
}

type SimPlugin = {
  status(): Promise<SimStatus>;
  request(): Promise<SimStatus>;
};

const plugin = nativePlugin<SimPlugin>("ParleySim");

// Whether this phone's app can list its SIMs (Android, with the plugin).
export function canListSims(): boolean {
  return hasNativePlugin("ParleySim", "android");
}

// The SIMs now, and whether the app may read them. Only call when canListSims() is true.
export async function simStatus(): Promise<SimStatus> {
  return (await plugin()).plugin.status();
}

// Asks for the phone-state permission the list needs (the system asks the person), then gives the list.
export async function requestSimAccess(): Promise<SimStatus> {
  return (await plugin()).plugin.request();
}
