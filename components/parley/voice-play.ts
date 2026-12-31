"use client";

// What is said in the chats, played one at a time for the whole app: a voice message goes on when its chat is left, with a small
// player over the page (voice-mini.tsx), and as one ends the next one said begins. Its speed, and whether the silences in it are
// passed over, hold for the next too.

import { useSyncExternalStore } from "react";
import type { Id, Message } from "@/lib/types";
import { voiceStarted } from "./voice-on";

export interface Now {
  id: Id;
  m: Message | null;
  playing: boolean;
  // 0 to 1, and seconds.
  progress: number;
  at: number;
  length: number;
}

let now: Now | null = null;
let audio: HTMLAudioElement | null = null;
let raf = 0;
let rate = 1;
let quiet: [number, number][] = [];
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};

const SKIP = "parley.skipSilence";
let skip: boolean | null = null;
const skips = () => {
  if (skip === null) {
    try {
      skip = globalThis.localStorage?.getItem(SKIP) === "1";
    } catch {
      skip = false;
    }
  }
  return skip;
};

// The next thing said after one, from whoever has the messages (voice-mini.tsx).
let after: ((m: Message) => Message | null) | null = null;
export const setNextVoice = (f: typeof after) => void (after = f);

function set(patch: Partial<Now>) {
  if (!now) return;
  now = { ...now, ...patch };
  tell();
}

const lengthOf = () => (audio && Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : (now?.length ?? 4));

function frame() {
  if (!audio || !now) return;
  const t = audio.currentTime;
  if (skips()) {
    const gap = quiet.find(([a, b]) => t >= a && t < b);
    if (gap) audio.currentTime = gap[1];
  }
  const length = lengthOf();
  set({ at: t, length, progress: Math.min(1, t / length) });
  if (now.playing) raf = requestAnimationFrame(frame);
}

// Where nothing is said for a while, less a breath at each side of it.
async function findQuiet(src: string, id: Id) {
  quiet = [];
  if (!skips()) return;
  try {
    const data = await (await fetch(src)).arrayBuffer();
    const ctx = new OfflineAudioContext(1, 1, 16_000);
    const sound = (await ctx.decodeAudioData(data)).getChannelData(0);
    const step = 16_000 / 50;
    const loud: number[] = [];
    for (let i = 0; i + step <= sound.length; i += step) {
      let sum = 0;
      for (let k = 0; k < step; k++) sum += sound[i + k] ** 2;
      loud.push(Math.sqrt(sum / step));
    }
    const top = [...loud].sort((a, b) => a - b)[Math.floor(loud.length * 0.9)] ?? 0;
    const floor = Math.max(0.003, top * 0.08);
    const found: [number, number][] = [];
    let from = -1;
    for (let i = 0; i <= loud.length; i++) {
      if (i < loud.length && loud[i] < floor) from = from < 0 ? i : from;
      else if (from >= 0) {
        if (i - from > 25) found.push([from / 50 + 0.12, i / 50 - 0.1]);
        from = -1;
      }
    }
    if (now?.id === id) quiet = found;
  } catch {
    // It can't be read ahead of time: it plays through its silences.
  }
}

export function playVoice(m: Message, from = 0) {
  if (!m.meta.src) return;
  if (now?.id === m.id && audio) {
    if (from) audio.currentTime = from;
  } else {
    stopVoice();
    voiceStarted();
    audio = new Audio(m.meta.src);
    audio.preload = "auto";
    now = { id: m.id, m, playing: true, progress: 0, at: from, length: m.meta.duration || 4 };
    const mine = audio;
    if (from) mine.currentTime = from;
    mine.onended = () => {
      if (audio !== mine) return;
      const was = now?.m;
      const next = was && after?.(was);
      stopVoice();
      if (next) playVoice(next);
    };
    // Paused by the browser or the phone (a call, another app's sound).
    mine.onpause = () => audio === mine && now?.playing && !mine.ended && set({ playing: false });
    void findQuiet(m.meta.src, m.id);
  }
  audio!.playbackRate = rate;
  set({ playing: true });
  const a = audio!;
  a.play().catch(() => audio === a && set({ playing: false }));
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
}

export function pauseVoice() {
  cancelAnimationFrame(raf);
  set({ playing: false });
  audio?.pause();
}

export const toggleVoice = (m: Message) => (now?.id === m.id && now.playing ? pauseVoice() : playVoice(m));

export function stopVoice() {
  cancelAnimationFrame(raf);
  const a = audio;
  audio = null;
  now = null;
  quiet = [];
  a?.pause();
  tell();
}

// To a moment along it; one not playing yet is made ready there, paused.
export function seekVoice(m: Message, f: number) {
  const p = Math.max(0, Math.min(1, f));
  if (now?.id !== m.id || !audio) {
    if (!m.meta.src) return;
    playVoice(m, p * (m.meta.duration || 4));
    pauseVoice();
    set({ progress: p });
    return;
  }
  const length = lengthOf();
  audio.currentTime = p * length;
  set({ progress: p, at: p * length });
}

export function setVoiceRate(v: number) {
  rate = v;
  if (audio) audio.playbackRate = v;
  tell();
}

export function setSkipSilence(on: boolean) {
  skip = on;
  try {
    globalThis.localStorage?.setItem(SKIP, on ? "1" : "0");
  } catch {
    // For this visit only.
  }
  if (now?.m?.meta.src) void findQuiet(now.m.meta.src, now.id);
  tell();
}

export const voiceNow = () => now;
// What plays, for one message (null for every other, so only the one playing draws again).
export const useVoice = (id: Id): Now | null => useSyncExternalStore(subscribe, () => (now?.id === id ? now : null), () => null);
export const useVoiceNow = (): Now | null => useSyncExternalStore(subscribe, () => now, () => null);
export const useVoiceRate = (): number => useSyncExternalStore(subscribe, () => rate, () => 1);
export const useSkipSilence = (): boolean => useSyncExternalStore(subscribe, skips, () => false);
