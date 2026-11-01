// A tap you can feel. In the Android app a short one comes from the phone's haptic engine (ParleyHapticsPlugin.java): the
// crisp tick of Android's own controls, as the person's touch-feedback setting allows. In a browser, and for longer
// patterns (a ringing call, a notification), the device vibrates when the browser allows it. A browser blocks a vibration
// that no tap has come before, and logs the block as an error, so a call that rings before the person has touched
// anything stays quiet rather than logging.

type CapacitorGlobal = {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  PluginHeaders?: { name: string }[];
  Plugins?: Record<string, { perform?: (o: { kind: string }) => Promise<void> } | undefined>;
};

// The kind of tick for a short buzz, by its length: the lightest for a drag crossing a line (swipe to reply, a switch),
// a click for a choice, a firmer press for a long press.
function kindOf(ms: number) {
  return ms <= 8 ? "tick" : ms <= 12 ? "click" : "press";
}

function nativeHaptics() {
  if (typeof window === "undefined") return null;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  if (!cap?.isNativePlatform?.() || cap.getPlatform?.() !== "android") return null;
  if (!cap.PluginHeaders?.some((h) => h.name === "ParleyHaptics")) return null;
  return cap.Plugins?.ParleyHaptics ?? {};
}

// The plugin through Capacitor's registry when the page's global doesn't hand it over directly (loaded once).
let registered: Promise<{ plugin: { perform(o: { kind: string }): Promise<void> } }> | null = null;

export function buzz(pattern: number | number[]) {
  if (typeof pattern === "number" && pattern <= 20 && nativeHaptics() !== null) {
    const direct = nativeHaptics();
    const kind = kindOf(pattern);
    if (direct?.perform) {
      void direct.perform({ kind }).catch(() => {});
    } else {
      registered ??= import("./native/plugin").then(({ nativePlugin }) => nativePlugin<{ perform(o: { kind: string }): Promise<void> }>("ParleyHaptics")());
      void registered.then(({ plugin }) => plugin.perform({ kind })).catch(() => {});
    }
    return;
  }
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  navigator.vibrate(pattern);
}
