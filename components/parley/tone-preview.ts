"use client";

// The sounds as the settings and pickers list and preview them, on the page's one audio context (tones.ts): the message
// tones, and a ringtone played once through with how loud it is from moment to moment, for the cover that draws it. Kept out
// of tones.ts so the chats screen doesn't carry them.

import type { Key } from "@/lib/i18n";
import type { RingtoneId } from "@/lib/ringtones";
import type { ToneName } from "@/lib/types";
import { previewKit } from "./tones";

// The message tones (tones.ts makes them), with their names and hints, keys in the settings namespace (Settings →
// Notifications shows them).
export const TONES: { id: ToneName; label: Key; hint: Key }[] = [
  { id: "glass", label: "settings.tone.glass", hint: "settings.tone.glassHint" },
  { id: "pop", label: "settings.tone.pop", hint: "settings.tone.popHint" },
  { id: "chime", label: "settings.tone.chime", hint: "settings.tone.chimeHint" },
  { id: "drop", label: "settings.tone.drop", hint: "settings.tone.dropHint" },
  { id: "silent", label: "settings.tone.silent", hint: "settings.tone.silentHint" },
];

// The preview button in Settings: a tap is allowed to wake the audio first.
export async function previewTone(name: ToneName): Promise<void> {
  const c = previewKit.context();
  if (!c) return;
  if (c.state !== "running") await c.resume().catch(() => {});
  if (c.state === "running") previewKit.schedule(c, name);
}

// A ringtone played once through, for the pickers (ringtone-picker.tsx, plus-perks.tsx). A new one stops the one before;
// the returned function stops it early. A tap is allowed to wake the audio first.
let previewing: { stop: () => void; id: number; meter: AnalyserNode } | null = null;
let previewSeq = 0;
export async function previewRingtone(name: RingtoneId, onEnd?: () => void): Promise<() => void> {
  previewing?.stop();
  const id = ++previewSeq;
  const c = previewKit.context();
  if (!c) return () => {};
  if (c.state !== "running") await c.resume().catch(() => {});
  await previewKit.ready(name);
  if (c.state !== "running" || id !== previewSeq) return () => {};
  const spec = previewKit.specOf(name);
  const out = c.createGain();
  out.gain.value = 0.9 * spec.level;
  out.connect(c.destination);
  // What the picker's cover draws while it plays (previewLevels).
  const meter = c.createAnalyser();
  meter.fftSize = 256;
  meter.smoothingTimeConstant = 0.72;
  out.connect(meter);
  spec.play(c, out, c.currentTime + 0.02);
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    window.clearTimeout(timer);
    try {
      out.gain.setTargetAtTime(0, c.currentTime, 0.04);
    } catch {
      // The context is gone.
    }
    window.setTimeout(() => out.disconnect(), 300);
    if (previewing?.id === id) previewing = null;
    onEnd?.();
  };
  const timer = window.setTimeout(finish, spec.period * 1000 + 600);
  previewing = { stop: finish, id, meter };
  return finish;
}

// How loud the ringtone playing in a picker is right now, in `into.length` bands (0 to 1); false when none plays.
export function previewLevels(into: Float32Array): boolean {
  const m = previewing?.meter;
  if (!m) return false;
  const bins = new Uint8Array(m.frequencyBinCount);
  m.getByteFrequencyData(bins);
  const per = Math.max(1, Math.floor(bins.length * 0.6 / into.length));
  for (let i = 0; i < into.length; i++) {
    let s = 0;
    for (let j = 0; j < per; j++) s += bins[i * per + j] ?? 0;
    into[i] = Math.min(1, s / per / 200);
  }
  return true;
}

// Stops a ringtone playing in a picker (the picker closing, say).
export function stopRingtonePreview(): void {
  previewing?.stop();
}
