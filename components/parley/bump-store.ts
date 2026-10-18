"use client";

// The bump's state, and the sound that drives it (bump-sound.ts). Kept apart from the sheet (bump.tsx), so the event
// stream can hand a match over without importing a screen.
//
// A listening phone starts from a tap, takes the microphone, asks the server for its channel, then plays its tone and
// hears the others. It reports the channels it hears, and the server pairs two phones that hear each other. A phone
// that hears nothing for a few seconds moves to another channel, since two phones on one channel can't hear each
// other. Every way out of listening (cancel, timeout, a match, the page going to the background) goes through halt(),
// which releases the tone, the microphone and the timers together.
import { useSyncExternalStore } from "react";
import type { ErrorCode } from "@/lib/i18n/errors";
import type { User } from "@/lib/types";
import { bumpAccept, bumpListen, bumpRechannel, bumpReport, bumpStop } from "@/app/actions";
import { closeMic, hearTones, openMic, playTone, soundSupported, unlockSound } from "./bump-sound";

// How long a phone listens, in milliseconds. The server stops listening at the same time.
const LISTEN_MS = 60_000;
// While the same tones keep being heard, they are reported again this often, so the server knows the phone is still here.
const HEARTBEAT_MS = 1000;
// A phone that has heard nothing this long moves to another channel, and does so at most this many times.
const MOVE_AFTER_MS = 3000;
const MAX_MOVES = 3;

export type Phase =
  | { kind: "off" }
  | { kind: "listening"; until: number }
  | { kind: "timeout" }
  | { kind: "error"; reason: "desktop" | "noSound" | "micOff" }
  | { kind: "error"; reason: "failed"; code: ErrorCode | undefined }
  | { kind: "matched"; id: string; person: User }
  | { kind: "saved"; person: User };

let phase: Phase = { kind: "off" };
const watchers = new Set<() => void>();
export function set(next: Phase) {
  phase = next;
  watchers.forEach((fn) => fn());
}
function subscribe(fn: () => void) {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
}

export function usePhase(): Phase {
  return useSyncExternalStore(subscribe, () => phase, () => phase);
}

// What a listening phone holds while it listens. halt() releases all of it.
interface Session {
  mic: MediaStream;
  channel: number;
  stopTone: () => void;
  stopHear: () => void;
  endTimer: number;
  moveTimer: number;
  latestKey: string;
  pending: number[] | null;
  heardAt: number;
  heardAny: boolean;
  moves: number;
  reporting: boolean;
}
let session: Session | null = null;
// Counts every start and stop, so a step still waiting on the microphone or the server knows it is out of date.
let run = 0;

function halt() {
  run++;
  document.removeEventListener("visibilitychange", onVisibility);
  const s = session;
  if (!s) return;
  session = null;
  s.stopHear();
  s.stopTone();
  closeMic(s.mic);
  window.clearTimeout(s.endTimer);
  window.clearTimeout(s.moveTimer);
}

// A phone that goes to the background stops listening: the sound and the microphone stop with the page.
function onVisibility() {
  if (document.visibilityState !== "hidden" || phase.kind !== "listening") return;
  halt();
  void bumpStop().catch(() => {});
  set({ kind: "off" });
}

// Plays this phone's tone on its channel, and hears the others.
function attach(s: Session) {
  s.stopTone = playTone(s.channel);
  s.stopHear = hearTones(s.mic, s.channel, (heard) => onHeard(s, heard));
}

// Sends what this phone hears when it changes, and again on a heartbeat while the same tones keep coming. A change that
// comes while an earlier report is still on its way is kept, and sent the moment that report comes back, so it never
// waits for the next sample.
function onHeard(s: Session, heard: number[]) {
  if (session !== s || phase.kind !== "listening") return;
  if (heard.length > 0) s.heardAny = true;
  const key = heard.join(",");
  const now = Date.now();
  if (key === s.latestKey && (key === "" || now - s.heardAt < HEARTBEAT_MS)) return;
  s.latestKey = key;
  s.pending = heard;
  if (!s.reporting) flush(s);
}

function flush(s: Session) {
  const heard = s.pending;
  if (!heard) return;
  s.pending = null;
  s.heardAt = Date.now();
  s.reporting = true;
  void bumpReport(heard)
    .catch(() => {})
    .finally(() => {
      s.reporting = false;
      if (session === s) flush(s);
    });
}

// Two phones on one channel hear nothing from each other. A phone that has heard nothing for a while takes another
// channel. Hearing anything keeps it where it is, since a phone it can hear may be the one it wants.
function checkChannel(s: Session) {
  if (session !== s || phase.kind !== "listening" || s.heardAny || s.moves >= MAX_MOVES) return;
  void bumpRechannel()
    .then((res) => {
      if (session !== s || phase.kind !== "listening" || !res.ok) return;
      s.stopHear();
      s.stopTone();
      s.channel = res.channel;
      s.moves += 1;
      s.heardAny = false;
      s.latestKey = "";
      s.pending = null;
      s.heardAt = 0;
      attach(s);
      s.moveTimer = window.setTimeout(() => checkChannel(s), MOVE_AFTER_MS);
    })
    .catch(() => {});
}

// Starts listening. Called straight from a tap: browsers only let a page make sound, and iOS only lets it use the
// microphone, after one.
export async function startBump(desktop: boolean): Promise<void> {
  if (phase.kind === "listening" || phase.kind === "matched") return;
  if (desktop) return set({ kind: "error", reason: "desktop" });
  if (!soundSupported()) return set({ kind: "error", reason: "noSound" });
  unlockSound();
  const mine = ++run;
  set({ kind: "listening", until: Date.now() + LISTEN_MS });
  document.addEventListener("visibilitychange", onVisibility);

  let mic: MediaStream;
  try {
    mic = await openMic();
  } catch {
    if (mine === run) {
      halt();
      set({ kind: "error", reason: "micOff" });
    }
    return;
  }
  if (mine !== run) return closeMic(mic);

  const listening = await bumpListen().catch(() => null);
  if (mine !== run) return closeMic(mic);
  if (!listening || !listening.ok) {
    closeMic(mic);
    halt();
    return set({ kind: "error", reason: "failed", code: listening && !listening.ok ? listening.code : undefined });
  }

  const s: Session = {
    mic,
    channel: listening.channel,
    stopTone: () => {},
    stopHear: () => {},
    endTimer: 0,
    moveTimer: 0,
    latestKey: "",
    pending: null,
    heardAt: 0,
    heardAny: false,
    moves: 0,
    reporting: false,
  };
  session = s;
  attach(s);
  s.endTimer = window.setTimeout(() => {
    halt();
    void bumpStop().catch(() => {});
    set({ kind: "timeout" });
  }, LISTEN_MS);
  s.moveTimer = window.setTimeout(() => checkChannel(s), MOVE_AFTER_MS);
}

export function cancelBump() {
  halt();
  void bumpStop().catch(() => {});
  set({ kind: "off" });
}

// The server paired this phone with another one. Its card is the other person's.
export function bumpMatched(id: string, person: User) {
  if (phase.kind !== "listening") return;
  halt();
  if (typeof navigator !== "undefined") navigator.vibrate?.([30, 40, 90]);
  set({ kind: "matched", id, person });
}

export async function saveMatch(): Promise<void> {
  const cur = phase;
  if (cur.kind !== "matched") return;
  const res = await bumpAccept(cur.id);
  if (!res.ok) return set({ kind: "error", reason: "failed", code: res.code });
  set({ kind: "saved", person: cur.person });
}

export function notNow() {
  if (phase.kind === "matched") set({ kind: "off" });
}
