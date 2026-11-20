"use client";

import type { Key } from "@/lib/i18n";
import type { ToneName } from "@/lib/types";

// Message tones, made with the Web Audio API: no sound files. Each is under half a second.
// The names and hints are keys in the settings namespace (Settings → Notifications shows them).
export const TONES: { id: ToneName; label: Key; hint: Key }[] = [
  { id: "glass", label: "settings.tone.glass", hint: "settings.tone.glassHint" },
  { id: "pop", label: "settings.tone.pop", hint: "settings.tone.popHint" },
  { id: "chime", label: "settings.tone.chime", hint: "settings.tone.chimeHint" },
  { id: "drop", label: "settings.tone.drop", hint: "settings.tone.dropHint" },
  { id: "silent", label: "settings.tone.silent", hint: "settings.tone.silentHint" },
];

let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === "undefined" || typeof window.AudioContext !== "function") return null;
  ctx ??= new AudioContext();
  return ctx;
}

// Browsers only start sound after someone has tapped or typed on the page. The first tap or key press
// wakes the audio, so a message arriving later can play its tone. Returns a cleanup function.
// Making the audio costs the page a moment (on some computers a long one: it opens the sound device), so where the browser
// remembers that the page was tapped (Chrome, Edge, Firefox), it is made once the first tap has been answered, at the next
// quiet moment, rather than inside it. Safari, and every browser on an iPhone, wants it during the tap itself.
const LATER = typeof navigator !== "undefined" && !(/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent));

export function primeAudio(): () => void {
  let waiting = false;
  const wake = () => {
    if (!ctx && LATER) {
      if (waiting) return;
      waiting = true;
      const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
      const make = () => {
        waiting = false;
        context();
      };
      if (w.requestIdleCallback) w.requestIdleCallback(make, { timeout: 3000 });
      else window.setTimeout(make, 800);
      return;
    }
    const c = context();
    if (c && c.state === "suspended") void c.resume().catch(() => {});
  };
  const opts = { capture: true } as const;
  window.addEventListener("pointerdown", wake, opts);
  window.addEventListener("keydown", wake, opts);
  return () => {
    window.removeEventListener("pointerdown", wake, opts);
    window.removeEventListener("keydown", wake, opts);
  };
}

// One note: an oscillator through its own gain, with a fast attack and an exponential fade.
function note(c: AudioContext, out: AudioNode, at: number, opts: { type: OscillatorType; from: number; to?: number; glide?: number; peak: number; length: number }) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = opts.type;
  osc.frequency.setValueAtTime(opts.from, at);
  if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, at + (opts.glide ?? opts.length));
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(opts.peak, at + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + opts.length);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + opts.length + 0.02);
}

function schedule(c: AudioContext, name: ToneName) {
  const out = c.createGain();
  out.gain.value = 0.9;
  out.connect(c.destination);
  const t = c.currentTime + 0.01;
  switch (name) {
    case "glass":
      note(c, out, t, { type: "sine", from: 1568, peak: 0.22, length: 0.32 });
      note(c, out, t + 0.075, { type: "sine", from: 2093, peak: 0.18, length: 0.42 });
      break;
    case "pop":
      note(c, out, t, { type: "triangle", from: 420, to: 880, glide: 0.06, peak: 0.32, length: 0.13 });
      break;
    case "chime":
      [1047, 1319, 1568].forEach((f, i) => note(c, out, t + i * 0.09, { type: "sine", from: f, peak: 0.14, length: 0.45 }));
      break;
    case "drop":
      note(c, out, t, { type: "sine", from: 1250, to: 380, glide: 0.16, peak: 0.3, length: 0.24 });
      break;
    case "silent":
      // No sound: the message still arrives and is shown.
      break;
  }
}

// Plays a tone if the page is allowed to make sound now. Returns whether it played.
export function playTone(name: ToneName): boolean {
  const c = context();
  if (!c) return false;
  if (c.state !== "running") {
    void c.resume().catch(() => {});
    return false;
  }
  schedule(c, name);
  return true;
}

// The preview button in Settings: a tap is allowed to wake the audio first.
export async function previewTone(name: ToneName): Promise<void> {
  const c = context();
  if (!c) return;
  if (c.state !== "running") await c.resume().catch(() => {});
  if (c.state === "running") schedule(c, name);
}

// ----- Interface sounds: the app's own moments (a sheet opening, a send, a recording, a delete, an error) -----

export type AppSound = "tap" | "open" | "close" | "send" | "success" | "error" | "record" | "delete";

// The sound each feel (lib/haptics.ts) comes with, unless the call names one. A selection (a switch, a segment) gets none:
// the tap on its control is its sound.
export const FEEL_SOUNDS: Record<"selection" | "light" | "success" | "warning" | "rigid", AppSound | null> = {
  selection: null,
  light: "open",
  success: "success",
  warning: "delete",
  rigid: "record",
};

// Whether interface sounds may play: the Sounds setting and Sounds in the app (Settings → Notifications). The provider sets it.
let appSoundsOn = false;
export function setAppSounds(on: boolean): void {
  appSoundsOn = on;
}

// The moment of the last sound of each kind, so one moment that two things announce (a tap and the sheet it opens, a
// haptic and its button) plays once.
const lastPlayed = new Map<AppSound, number>();
const DUPLICATE_MS = 250;
let lastAnySound = 0;

// Whether an interface sound played within the last `ms`: a plain tap waits for a sound a control already made.
export function appSoundWithin(ms: number): boolean {
  return Date.now() - lastAnySound < ms;
}

// Each is made of the same few notes as the message tones: under half a second, no sound files.
function scheduleApp(c: AudioContext, name: AppSound) {
  const out = c.createGain();
  out.gain.value = 0.7;
  out.connect(c.destination);
  const t = c.currentTime + 0.01;
  switch (name) {
    case "tap":
      note(c, out, t, { type: "sine", from: 1900, peak: 0.1, length: 0.035 });
      break;
    case "open":
      note(c, out, t, { type: "sine", from: 740, to: 980, glide: 0.09, peak: 0.12, length: 0.12 });
      break;
    case "close":
      note(c, out, t, { type: "sine", from: 980, to: 660, glide: 0.09, peak: 0.1, length: 0.11 });
      break;
    case "send":
      note(c, out, t, { type: "triangle", from: 560, to: 1120, glide: 0.07, peak: 0.16, length: 0.12 });
      break;
    case "success":
      note(c, out, t, { type: "sine", from: 1319, peak: 0.13, length: 0.16 });
      note(c, out, t + 0.09, { type: "sine", from: 1760, peak: 0.12, length: 0.22 });
      break;
    case "error":
      note(c, out, t, { type: "triangle", from: 230, to: 190, glide: 0.2, peak: 0.16, length: 0.22 });
      note(c, out, t + 0.14, { type: "triangle", from: 230, to: 190, glide: 0.2, peak: 0.12, length: 0.2 });
      break;
    case "record":
      note(c, out, t, { type: "sine", from: 880, peak: 0.12, length: 0.08 });
      note(c, out, t + 0.09, { type: "sine", from: 1320, peak: 0.13, length: 0.12 });
      break;
    case "delete":
      note(c, out, t, { type: "sine", from: 520, to: 300, glide: 0.12, peak: 0.13, length: 0.16 });
      break;
  }
}

// Plays an interface sound if it is allowed now. Returns whether it played. Before the page has been tapped it can't
// play, and the first tap wakes the audio (primeAudio), as for the message tones.
export function playAppSound(name: AppSound): boolean {
  if (!appSoundsOn) return false;
  const now = Date.now();
  if (now - (lastPlayed.get(name) ?? 0) < DUPLICATE_MS) return false;
  const c = context();
  if (!c) return false;
  if (c.state !== "running") {
    void c.resume().catch(() => {});
    return false;
  }
  lastPlayed.set(name, now);
  lastAnySound = now;
  scheduleApp(c, name);
  return true;
}
