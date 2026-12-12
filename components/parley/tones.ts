"use client";

import type { Key } from "@/lib/i18n";
import type { ToneName } from "@/lib/types";
import { DEFAULT_RINGTONE, type RingtoneName } from "@/lib/ringtones";
import { RINGTONE_SPECS } from "./ringtone-sounds";
import { whenIdle } from "./lazy";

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

// The audio, kept awake for as long as something is meant to be sounding (a ring, a call's tones): asked for at every beat
// of a loop, not once at its start. A phone can put the page's audio to sleep under a call (the microphone opening changes
// how the phone plays sound; the app's own call handling takes the phone's attention for sound), and audio woken only once
// stayed asleep: the first call rang without a sound, and the next one, made with the audio by then awake, rang. So: asleep,
// it is woken again at each beat; still asleep after a moment on a page that has been tapped, or "awake" with its clock
// standing still, it is made afresh.
let asleepSince = 0;
let clock: { c: AudioContext | null; t: number; wall: number } = { c: null, t: 0, wall: 0 };
let remadeAt = -Infinity;
function remake(): AudioContext | null {
  const now = performance.now();
  if (now - remadeAt < 3000) return ctx;
  remadeAt = now;
  const old = ctx;
  ctx = null;
  asleepSince = 0;
  clock = { c: null, t: 0, wall: 0 };
  try {
    void old?.close().catch(() => {});
  } catch {
    // Already gone.
  }
  return context();
}
function awake(): AudioContext | null {
  const c = context();
  if (!c) return null;
  const now = performance.now();
  if (c.state === "closed") return remake();
  if (c.state !== "running") {
    void c.resume().catch(() => {});
    if (!asleepSince) asleepSince = now;
    else if (now - asleepSince > 1200 && (navigator.userActivation?.hasBeenActive ?? true) && freshCanSound()) return remake();
    return c;
  }
  asleepSince = 0;
  if (clock.c !== c || now - clock.wall > 1000) clock = { c, t: c.currentTime, wall: now };
  else if (now - clock.wall >= 300) {
    if (c.currentTime - clock.t < 0.02 && freshCanSound()) return remake();
    clock = { c, t: c.currentTime, wall: now };
  }
  return c;
}

// Browsers only start sound after someone has tapped or typed on the page. The first tap or key press
// wakes the audio, so a message arriving later can play its tone. Returns a cleanup function.
// Making the audio costs the page a moment (on some computers a long one: it opens the sound device), so where the browser
// remembers that the page was tapped (Chrome, Edge, Firefox), it is made once the first tap has been answered, at the next
// quiet moment (nothing moving, no finger down), rather than inside it. Safari, and every browser on an iPhone, wants it during the tap itself.
// In Parley's Android app. Its web view, before app 1.0.3, lets sound start only inside a tap itself (a page that has been
// tapped is not enough, as it is in Chrome), so there the audio is made during the tap, and never made afresh outside one: a
// new one would stay silent. From 1.0.3 the app lets sound start without a tap (MainActivity, ParleyAutoplay).
const IN_APP = typeof navigator !== "undefined" && navigator.userAgent.includes("ParleyApp");
const appPlaysFreely = () => typeof window !== "undefined" && typeof (window as Window & { ParleyAutoplay?: unknown }).ParleyAutoplay !== "undefined";
const LATER = typeof navigator !== "undefined" && !IN_APP && !(/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent));
// Whether audio made now could sound at once.
const freshCanSound = () => !IN_APP || appPlaysFreely() || navigator.userActivation?.isActive === true;

export function primeAudio(): () => void {
  let waiting = false;
  const wake = () => {
    if (!ctx && LATER) {
      if (waiting) return;
      waiting = true;
      // In the line of quiet-moment jobs, so it never lands while a tap is being answered or a screen is sliding in.
      whenIdle(async () => {
        waiting = false;
        context();
      }, 300);
      return;
    }
    const c = context();
    if (c && c.state === "suspended") void c.resume().catch(() => {});
  };
  // Back on the page (from another app, a permission prompt, the lock screen): audio the phone put to sleep is woken.
  const back = () => {
    if (document.visibilityState === "visible" && ctx && ctx.state !== "running" && ctx.state !== "closed") void ctx.resume().catch(() => {});
  };
  const opts = { capture: true } as const;
  window.addEventListener("pointerdown", wake, opts);
  window.addEventListener("keydown", wake, opts);
  document.addEventListener("visibilitychange", back);
  window.addEventListener("focus", back);
  return () => {
    window.removeEventListener("pointerdown", wake, opts);
    window.removeEventListener("keydown", wake, opts);
    document.removeEventListener("visibilitychange", back);
    window.removeEventListener("focus", back);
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

// ----- Calls: the ring of an incoming call, and the ringback a caller hears while the other phone rings -----

// The ring's beats, for the picture that moves with it (call-screen.tsx, CallHalo): each sound of the ring is announced a
// moment before it plays, with how many milliseconds from now it will be heard, so the picture can be set to move on the very
// same moment (the sound is timed on the audio clock, and the speaker's own delay is added). When the page can't make sound
// yet, the beats still come, on the page's clock, so the picture keeps the ring's time on its own.
export type RingKind = "incoming" | "outgoing";
type RingBeat = (kind: RingKind, inMs: number, strong: boolean) => void;
const ringBeats = new Set<RingBeat>();
export function onRingBeat(fn: RingBeat): () => void {
  ringBeats.add(fn);
  return () => void ringBeats.delete(fn);
}
// Incoming: the ringtone chosen (ringtone-sounds.ts; "classic", a soft three-note figure twice every 2.6 seconds, unless
// Plus's are chosen). Outgoing: the familiar double purr, every 3 seconds.
const OUTGOING = { period: 3, beats: [0, 0.6] } as const;

function playRing(c: AudioContext, out: AudioNode, kind: RingKind, t: number, ringtone: RingtoneName) {
  if (kind === "incoming") {
    (RINGTONE_SPECS[ringtone] ?? RINGTONE_SPECS.classic).play(c, out, t);
    return;
  }
  for (const start of OUTGOING.beats) {
    for (const f of [400, 450]) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, t + start);
      gain.gain.exponentialRampToValueAtTime(0.08, t + start + 0.03);
      gain.gain.setValueAtTime(0.08, t + start + 0.37);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + start + 0.42);
      osc.connect(gain).connect(out);
      osc.start(t + start);
      osc.stop(t + start + 0.45);
    }
  }
}

// The ring as the device's own alert (above), shown or taken away. Only where alerts are allowed; nothing otherwise.
const RING_TAG = "parley-ring";
async function ringAlert(notice: { title: string; body: string }, on: boolean) {
  try {
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker?.getRegistration();
    if (!reg) return;
    if (!on) {
      for (const n of await reg.getNotifications({ tag: RING_TAG })) n.close();
      return;
    }
    await reg.showNotification(notice.title, {
      body: notice.body,
      tag: RING_TAG,
      requireInteraction: true,
      silent: false,
      icon: "/icon-192.png",
      data: { ring: true },
      ...({ renotify: true, vibrate: [380, 180, 380, 180, 380] } as NotificationOptions),
    });
  } catch {
    // No alert: the call is on screen all the same.
  }
}

// Starts the ring and returns what stops it. It uses the page's one audio context (woken by the first tap, primeAudio), so
// it can sound without a tap of its own; a page never tapped yet stays quiet (the browser's rule), and the phone vibrates.
// Each ring is put on the audio clock a little ahead (never by a timer firing late), so the rhythm never drifts.
// `notice`: a ring that can't sound (a page not tapped since it loaded, after an update, say: the browser's rule) is told by
// the phone or computer itself, as an alert with its own sound, until it stops.
export function startRing(kind: RingKind, notice?: { title: string; body: string }, ringtone: RingtoneName = DEFAULT_RINGTONE): () => void {
  let c: AudioContext | null = null;
  let out: GainNode | null = null;
  const { period, beats } = kind === "incoming" ? (RINGTONE_SPECS[ringtone] ?? RINGTONE_SPECS.classic) : OUTGOING;
  const AHEAD = 0.35;
  // When the next ring starts: on the audio clock while there is sound, on the page's clock while there isn't.
  let next = -1;
  let wallNext = performance.now() + 30;
  // The audio as it is now (awake): woken if it sleeps, and the ring moved onto a new one if it had to be made afresh.
  const bind = () => {
    const live = awake();
    if (live === c) return;
    try {
      out?.disconnect();
    } catch {
      // Its audio is gone.
    }
    c = live;
    out = null;
    next = -1;
    if (!c) return;
    out = c.createGain();
    // (The ringing tone a caller hears was a good deal quieter than the ring: on a phone held away it was easy to miss.)
    out.gain.value = kind === "incoming" ? 0.9 * (RINGTONE_SPECS[ringtone] ?? RINGTONE_SPECS.classic).level : 1;
    out.connect(c.destination);
  };
  const announce = (inMs: number) => beats.forEach((b, i) => ringBeats.forEach((fn) => fn(kind, Math.max(0, inMs + b * 1000), i === 0)));
  const tick = () => {
    bind();
    if (c && out && c.state === "running") {
      // The sound has just woken (or the page was away): the ring carries on from where the page's clock had it.
      if (next < c.currentTime) next = c.currentTime + Math.max(0.03, (wallNext - performance.now()) / 1000);
      const lag = (c.outputLatency || 0) + (c.baseLatency || 0);
      while (next < c.currentTime + AHEAD) {
        playRing(c, out, kind, next, ringtone);
        announce((next - c.currentTime + lag) * 1000);
        next += period;
      }
      wallNext = performance.now() + (next - c.currentTime) * 1000;
      return;
    }
    const now = performance.now();
    while (wallNext < now + AHEAD * 1000) {
      announce(wallNext - now);
      wallNext += period * 1000;
    }
  };
  tick();
  const timer = window.setInterval(tick, 100);
  const quietCheck = notice
    ? window.setTimeout(() => {
        if (!c || c.state !== "running") void ringAlert(notice, true);
      }, 1200)
    : 0;
  return () => {
    window.clearInterval(timer);
    window.clearTimeout(quietCheck);
    if (notice) void ringAlert(notice, false);
    const gone = out;
    if (!c || !gone) return;
    // A short fade rather than a cut, so a ring answered mid-note doesn't click.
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

// A ringtone played once through, for its picker (Settings → Notifications, a chat's or a list's). A new one stops the one
// before; the returned function stops it early. A tap is allowed to wake the audio first.
let previewing: { stop: () => void; id: number } | null = null;
let previewSeq = 0;
export async function previewRingtone(name: RingtoneName, onEnd?: () => void): Promise<() => void> {
  previewing?.stop();
  const id = ++previewSeq;
  const c = context();
  if (!c) return () => {};
  if (c.state !== "running") await c.resume().catch(() => {});
  if (c.state !== "running" || id !== previewSeq) return () => {};
  const spec = RINGTONE_SPECS[name] ?? RINGTONE_SPECS.classic;
  const out = c.createGain();
  out.gain.value = 0.9 * spec.level;
  out.connect(c.destination);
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
  previewing = { stop: finish, id };
  return finish;
}

// Stops a ringtone playing in a picker (the picker closing, say).
export function stopRingtonePreview(): void {
  previewing?.stop();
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

// The sound each feel (lib/haptics.ts) comes with, unless the call names one. A selection (a switch, a segment) and a light
// tap (a long press, a menu opening) get none: they are touches, felt, not heard.
export const FEEL_SOUNDS: Record<"selection" | "light" | "success" | "warning" | "rigid", AppSound | null> = {
  selection: null,
  light: null,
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
