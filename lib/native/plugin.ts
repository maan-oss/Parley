// A native plugin of the phone apps, loaded the first time it is needed so the browser's bundle doesn't change.
// Capacitor's plugin objects answer every property, `then` included, so a promise must never resolve to one: it would be
// taken for a promise itself, wait forever on the plugin's "then" (which no plugin has), and every call through it would
// hang. So the plugin is handed over inside an object: `(await getter()).plugin.method()`.
export function nativePlugin<T>(name: string): () => Promise<{ plugin: T }> {
  let loaded: Promise<{ plugin: T }> | null = null;
  return () => {
    loaded ??= import("@capacitor/core").then(({ registerPlugin }) => ({ plugin: registerPlugin<T>(name) }));
    return loaded;
  };
}

type CapacitorGlobal = { isNativePlatform?: () => boolean; getPlatform?: () => string; PluginHeaders?: { name: string }[] };

// Whether this is one of the phone apps, read the same way as below, so words on screen can say "this phone" there.
export function inPhoneApp(): boolean {
  if (typeof window === "undefined") return false;
  return !!(window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor?.isNativePlatform?.();
}

// Whether this is the phone app on `platform` and its native side has the plugin (an older app may not). Read from the
// global the shell puts on the page before anything else runs (its list of native plugins), so a browser loads nothing to
// find out, and nothing more than this is in the first load.
export function hasNativePlugin(name: string, platform: "android" | "ios"): boolean {
  if (typeof window === "undefined") return false;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  if (!cap?.isNativePlatform?.() || cap.getPlatform?.() !== platform) return false;
  return !!cap.PluginHeaders?.some((h) => h.name === name);
}
