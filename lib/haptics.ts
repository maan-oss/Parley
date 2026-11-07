// Taps you can feel. Parley has five, and every screen uses the same ones for the same things, so a feel always means one
// thing:
// - "selection": a choice moving on. A segmented control, a picker, a switch, a swipe crossing the point where it acts, a
//   finger sliding onto another reaction.
// - "light": something opening or going under the finger. Send, a long press opening its menu.
// - "success": a thing done that you were waiting for. A payment sent, a contact verified, a quiz answered right.
// - "warning": a thing that can't be taken back, or a wrong answer. Confirming a delete, a quiz answered wrong.
// - "rigid": the microphone or camera starting and stopping a recording.
//
// In the Android app they come from the phone's haptic engine (ParleyHapticsPlugin.java): the same crisp effects Android's
// own controls use, following the person's system setting for touch feedback. A shell with Capacitor's own Haptics plugin
// instead (the iPhone app, once it has it) uses that. In a browser the device vibrates where the browser lets it (Chrome on
// Android); a browser blocks a vibration that no tap has come before, and logs the block, so nothing is asked of it then.
//
// Settings → Appearance → Haptics turns them all off (the provider calls setHapticsOn). Reduce motion leaves them on: a tap
// you feel isn't motion on the screen, and for many people who turn motion down it is what tells them a tap landed.
//
// vibrate() is for longer patterns that are alerts rather than touch feedback (a call ringing, a chat's own vibration). Those
// follow their own settings, not this one.

export type HapticKind = "selection" | "light" | "success" | "warning" | "rigid";

// What a browser vibrates for each, in milliseconds (buzz, pause, buzz…). A vibration motor has one strength, so the kinds
// differ in length and rhythm: a tick, a tap, a firm knock, two quick rising taps, and two slower even ones.
export const HAPTIC_PATTERNS: Record<HapticKind, number | number[]> = {
  selection: 7,
  light: 12,
  rigid: 20,
  success: [10, 50, 16],
  warning: [18, 80, 18],
};

type HapticsCall = (o: Record<string, unknown>) => Promise<void>;
type CapacitorGlobal = {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  PluginHeaders?: { name: string }[];
  Plugins?: Record<string, Record<string, HapticsCall | undefined> | undefined>;
};

let on = true;

// The Haptics setting, kept here so a tap anywhere can ask it without reading the app's state.
export function setHapticsOn(value: boolean): void {
  on = value;
}

function capacitor(): CapacitorGlobal | null {
  if (typeof window === "undefined") return null;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  return cap?.isNativePlatform?.() ? cap : null;
}

function hasPlugin(cap: CapacitorGlobal, name: string): boolean {
  return !!cap.PluginHeaders?.some((h) => h.name === name);
}

// A native plugin's object: from the page's global when the shell hands it over, otherwise through Capacitor's registry
// (loaded once, the first time it is needed, so the browser's bundle doesn't change).
const registered = new Map<string, Promise<{ plugin: Record<string, HapticsCall> }>>();
function call(cap: CapacitorGlobal, name: string, method: string, options: Record<string, unknown> = {}): void {
  const direct = cap.Plugins?.[name]?.[method];
  if (typeof direct === "function") {
    void direct.call(cap.Plugins?.[name], options).catch(() => {});
    return;
  }
  let loading = registered.get(name);
  if (!loading) {
    loading = import("./native/plugin").then(({ nativePlugin }) => nativePlugin<Record<string, HapticsCall>>(name)());
    registered.set(name, loading);
  }
  void loading.then(({ plugin }) => plugin[method](options)).catch(() => {});
}

// Capacitor's own Haptics plugin, by kind. Its selection tick only sounds between a start and an end, so it gets both.
function capacitorHaptic(cap: CapacitorGlobal, kind: HapticKind): void {
  switch (kind) {
    case "selection":
      call(cap, "Haptics", "selectionStart");
      call(cap, "Haptics", "selectionChanged");
      call(cap, "Haptics", "selectionEnd");
      return;
    case "light":
      return call(cap, "Haptics", "impact", { style: "LIGHT" });
    case "rigid":
      return call(cap, "Haptics", "impact", { style: "HEAVY" });
    case "success":
      return call(cap, "Haptics", "notification", { type: "SUCCESS" });
    case "warning":
      return call(cap, "Haptics", "notification", { type: "WARNING" });
  }
}

// The sound a feel comes with, when the app has one: the provider sets it (components/parley/provider.tsx), so this module
// doesn't import the app. A feel and its sound are one moment, so the sound plays whether or not the Haptics setting is on.
// `sound` names one outright; otherwise the kind's own sound is used.
type FeelSound = (kind: HapticKind, sound?: string) => void;
let feelSound: FeelSound | null = null;
export function setFeelSound(fn: FeelSound | null): void {
  feelSound = fn;
}

// One tap you can feel, of the kind named. `force` plays it with the setting off: the Haptics switch itself, turned on,
// shows what it turns on.
export function haptic(kind: HapticKind, force = false, sound?: string): void {
  feelSound?.(kind, sound);
  if (!on && !force) return;
  const cap = capacitor();
  if (cap) {
    // Parley's own plugin first: it uses the haptic engine's own effects, which Android tunes for each phone.
    if (cap.getPlatform?.() === "android" && hasPlugin(cap, "ParleyHaptics")) return call(cap, "ParleyHaptics", "perform", { kind });
    if (hasPlugin(cap, "Haptics")) return capacitorHaptic(cap, kind);
  }
  vibrate(HAPTIC_PATTERNS[kind]);
}

// A vibration pattern, for alerts (a ringing call, a chat's own vibration). Not touch feedback, so not under the Haptics
// setting. Nothing happens before the page has been tapped, or where the browser can't vibrate.
export function vibrate(pattern: number | number[]): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Refused by the browser: nothing to feel.
  }
}

// The kinds a control can name for itself (data-haptic="…"), read by the listener below.
const KINDS = new Set<string>(["selection", "light", "success", "warning", "rigid"]);
const CHOICE = '[role="radio"],[role="tab"],[role="switch"],[role="checkbox"],[role="option"],[role="menuitemradio"],[role="menuitemcheckbox"],button[aria-pressed]';

// One listener for the whole app, so every control of a kind feels the same without each remembering to: a click on a
// radio, a tab, a switch, a checkbox, an option or a pressed-or-not button (a wallpaper, a colour, View once) moves a choice,
// and gets the selection tick (unless it was the choice already, for a radio or a tab); an element marked data-haptic gets
// its own kind ("off" for none). The nearest of them to the tap speaks for it. Installed once by the provider.
export function listenForTaps(): () => void {
  if (typeof document === "undefined") return () => {};
  const onClick = (e: MouseEvent) => {
    const target = e.target instanceof Element ? e.target : null;
    const el = target?.closest<HTMLElement>(`[data-haptic],${CHOICE}`);
    if (!el || el.getAttribute("aria-disabled") === "true" || (el as HTMLButtonElement).disabled) return;
    const named = el.dataset.haptic;
    if (named !== undefined) {
      if (KINDS.has(named)) haptic(named as HapticKind);
      return;
    }
    const role = el.getAttribute("role");
    const picked = role === "tab" || role === "option" ? el.getAttribute("aria-selected") === "true" : el.getAttribute("aria-checked") === "true";
    // A radio or a tab already chosen doesn't move anything; a switch, a checkbox or a pressed button always changes.
    if (picked && (role === "radio" || role === "tab" || role === "option" || role === "menuitemradio")) return;
    haptic("selection");
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}
