"use client";

// The sounds of a call other than the ring (call-sounds.tsx plays them), on the page's one audio context with the notes of
// tones.ts. Kept out of tones.ts, which the chats screen loads, until a call needs them or the app is idle.

import { callSoundKit } from "./tones";

const { awake, note } = callSoundKit;

// The rest of a call's sounds, so every stage of one can be heard on both phones, not only the ring.
//
// Loops (each returns what stops it, with the ring's own short fade):
//   dialing       the call is being placed and the other phone isn't ringing yet: one soft low pulse, slowly
//   waiting       they are on another call and have been told: the call-waiting pair of pips, far apart
//   reconnecting  the line dropped and is being found again: three quick ticks, repeated
// Cues (one-shots):
//   connected     answered and through: two notes up
//   ended         hung up, by either side: two notes down
//   busy          they can't take it: the engaged tone, three times
//   declined      they turned it down: two low notes, falling
//   unanswered    nobody picked up: the pulse twice, then a low note
//   failed        it couldn't be made (no line, no microphone): three notes down
//   joined, left  someone came into or went out of a group call
export type CallLoop = "dialing" | "waiting" | "reconnecting";
export type CallCue = "connected" | "ended" | "busy" | "declined" | "unanswered" | "failed" | "joined" | "left";
const LOOPS: Record<CallLoop, { period: number; play: (c: AudioContext, out: AudioNode, t: number) => void }> = {
  dialing: {
    period: 1.5,
    play: (c, out, t) => {
      note(c, out, t, { type: "sine", from: 392, peak: 0.07, length: 0.34 });
      note(c, out, t, { type: "sine", from: 784, peak: 0.018, length: 0.2 });
    },
  },
  waiting: {
    period: 4,
    play: (c, out, t) => {
      for (const at of [0, 0.28]) note(c, out, t + at, { type: "sine", from: 440, peak: 0.07, length: 0.2 });
    },
  },
  reconnecting: {
    period: 1.8,
    play: (c, out, t) => {
      for (const at of [0, 0.14, 0.28]) note(c, out, t + at, { type: "triangle", from: 660, peak: 0.05, length: 0.09 });
    },
  },
};
export function startCallLoop(kind: CallLoop): () => void {
  let c: AudioContext | null = null;
  let out: GainNode | null = null;
  const { period, play } = LOOPS[kind];
  // On the audio clock, a little ahead, as the ring is: a timer firing late never bends the rhythm.
  let next = -1;
  const tick = () => {
    const live = awake();
    if (live !== c) {
      try {
        out?.disconnect();
      } catch {
        // Its audio is gone.
      }
      c = live;
      out = null;
      next = -1;
      if (c) {
        out = c.createGain();
        out.gain.value = 1.5;
        out.connect(c.destination);
      }
    }
    if (!c || !out || c.state !== "running") return;
    if (next < c.currentTime) next = c.currentTime + 0.05;
    while (next < c.currentTime + 0.35) {
      play(c, out, next);
      next += period;
    }
  };
  tick();
  const timer = window.setInterval(tick, 100);
  return () => {
    window.clearInterval(timer);
    const gone = out;
    if (!c || !gone) return;
    try {
      gone.gain.setTargetAtTime(0, c.currentTime, 0.03);
    } catch {
      // The context is gone.
    }
    window.setTimeout(() => {
      try {
        gone.disconnect();
      } catch {
        // Already let go.
      }
    }, 200);
  };
}
export function playCallCue(name: CallCue): void {
  const first = awake();
  if (!first) return;
  if (first.state === "running") return soundCue(first, name);
  // Asleep: it is woken, and the cue sounds as soon as it is (within a second and a half, or it would come too late to mean
  // anything). Set on a sleeping clock, it would sound whenever the audio next woke.
  const since = performance.now();
  const wait = () => {
    const live = awake();
    if (live && live.state === "running") return soundCue(live, name);
    if (performance.now() - since < 1500) window.setTimeout(wait, 80);
  };
  window.setTimeout(wait, 80);
}
function soundCue(c: AudioContext, name: CallCue): void {
  const out = c.createGain();
  out.gain.value = 1.6;
  out.connect(c.destination);
  const t = c.currentTime + 0.03;
  const tone = (at: number, from: number, length: number, peak = 0.11, type: OscillatorType = "sine") => note(c, out, t + at, { type, from, peak, length });
  // A held tone (the engaged signal isn't a struck note): two pitches together, level, with soft ends.
  const held = (at: number, pitches: number[], length: number, peak: number) => {
    for (const f of pitches) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, t + at);
      gain.gain.exponentialRampToValueAtTime(peak, t + at + 0.02);
      gain.gain.setValueAtTime(peak, t + at + length - 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + at + length);
      osc.connect(gain).connect(out);
      osc.start(t + at);
      osc.stop(t + at + length + 0.02);
    }
  };
  let lasts = 1;
  switch (name) {
    case "connected":
      tone(0, 523.25, 0.2);
      tone(0.11, 783.99, 0.34);
      tone(0.11, 1567.98, 0.2, 0.02);
      break;
    case "ended":
      tone(0, 587.33, 0.18);
      tone(0.13, 392, 0.36);
      break;
    case "busy":
      for (const at of [0, 0.5, 1]) held(at, [480, 620], 0.25, 0.05);
      lasts = 1.6;
      break;
    case "declined":
      tone(0, 440, 0.22);
      tone(0.22, 329.63, 0.4);
      break;
    case "unanswered":
      tone(0, 392, 0.26, 0.08);
      tone(0.3, 392, 0.26, 0.08);
      tone(0.62, 293.66, 0.5, 0.09);
      lasts = 1.4;
      break;
    case "failed":
      tone(0, 329.63, 0.2);
      tone(0.18, 261.63, 0.2);
      tone(0.36, 196, 0.42);
      lasts = 1.2;
      break;
    case "joined":
      tone(0, 659.25, 0.14, 0.07);
      tone(0.09, 880, 0.24, 0.07);
      break;
    case "left":
      tone(0, 659.25, 0.14, 0.07);
      tone(0.09, 493.88, 0.26, 0.07);
      break;
  }
  window.setTimeout(() => out.disconnect(), lasts * 1000 + 400);
}
