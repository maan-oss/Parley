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
export function primeAudio(): () => void {
  const wake = () => {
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
