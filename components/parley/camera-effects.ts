"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { BackgroundId, EffectId, EffectsPipeline, EffectsSettings, FilterId } from "@/lib/video-effects";

// Video call effects, as WhatsApp has them: filters, backgrounds (blur or a picture), AR effects, touch-up and low light. The person's
// choice is kept in this browser, so it holds for the next call, and "Allow camera effects" (Settings → Privacy) turns the
// whole thing off. The work on the picture is lib/video-effects; the engine loads only once effects are first used. The
// tray that picks them is call-effects.tsx.

const KEY = "parley:call-effects";
export const NONE: EffectsSettings = { filter: "none", background: "none", touchUp: false, lowLight: false, effect: "none" };
export const FILTER_IDS: Exclude<FilterId, "none">[] = ["warm", "cool", "bw", "lightLeak", "dreamy", "prism", "fisheye", "vintageTv", "frostedGlass", "duoTone"];
export const BACKGROUND_IDS: Exclude<BackgroundId, "none">[] = ["blur", "livingRoom", "office", "cafe", "pebbles", "foodie", "beach", "sunset", "celebration", "forest", "mountains"];
export const EFFECT_IDS: Exclude<EffectId, "none">[] = ["puppy", "cat", "sunglasses", "crown", "hearts", "tears", "underwater", "karaoke", "sunnyDay", "confetti"];
const listeners = new Set<() => void>();
let choice: EffectsSettings = NONE;
let loaded = false;
let allowed = true;

const kebab = (id: string) => id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
export const filterThumb = (id: Exclude<FilterId, "none">) => `/video-effects/thumbs/filter-${kebab(id)}.jpg`;
export const backgroundThumb = (id: Exclude<BackgroundId, "none">) => `/video-effects/thumbs/bg-${kebab(id)}.jpg`;
export const effectThumb = (id: Exclude<EffectId, "none">) => `/video-effects/thumbs/effect-${kebab(id)}.jpg`;

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return;
    const p = JSON.parse(raw) as Partial<EffectsSettings>;
    choice = {
      filter: FILTER_IDS.includes(p.filter as never) ? (p.filter as FilterId) : "none",
      background: BACKGROUND_IDS.includes(p.background as never) ? (p.background as BackgroundId) : "none",
      touchUp: p.touchUp === true,
      lowLight: p.lowLight === true,
      effect: EFFECT_IDS.includes(p.effect as never) ? (p.effect as EffectId) : "none",
    };
  } catch {
    // Storage blocked, or something else in it: no effects.
  }
}

export function effectsChoice(): EffectsSettings {
  load();
  return choice;
}

export function setEffectsChoice(patch: Partial<EffectsSettings>) {
  load();
  choice = { ...choice, ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(choice));
  } catch {
    // Not kept for next time; this call still uses it.
  }
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useEffectsChoice(): EffectsSettings {
  return useSyncExternalStore(subscribe, effectsChoice, () => NONE);
}

// "Allow camera effects" (Settings → Privacy), set by the provider. Off, no effects are applied and the button is hidden.
export function setEffectsAllowed(on: boolean) {
  allowed = on;
  for (const fn of listeners) fn();
}

export function effectsAllowed(): boolean {
  return allowed;
}

export function hasAny(s: EffectsSettings): boolean {
  return s.filter !== "none" || s.background !== "none" || s.touchUp || s.lowLight || s.effect !== "none";
}

// The effects in force: the person's choice, or none while effects aren't allowed.
function active(): EffectsSettings {
  return allowed ? effectsChoice() : NONE;
}

let support: boolean | null = null;
// Whether this browser can run them (WebGL2 and a way to read and make video frames). Read once.
export function useEffectsSupported(): boolean {
  const [ok, setOk] = useState(support ?? false);
  useEffect(() => {
    if (support !== null) return;
    let live = true;
    void import("@/lib/video-effects").then(({ effectsSupported }) => {
      support = effectsSupported();
      if (live) setOk(support);
    });
    return () => {
      live = false;
    };
  }, []);
  return ok;
}

// A call's camera, as the call sends it: the camera's own track, or, with effects on, the track the effects make from it.
// The controllers give each camera they open to wrap() and send what it returns; turning the camera to the other side
// keeps the same outgoing track, fed by the new camera.
export class CallCamera {
  private raw: MediaStreamTrack | null = null;
  private pipe: EffectsPipeline | null = null;

  // A camera track the call just opened. Resolves to the track to show and send in its place.
  async wrap(raw: MediaStreamTrack): Promise<MediaStreamTrack> {
    this.raw = raw;
    const s = active();
    if (this.pipe) {
      this.pipe.setInput(raw);
      if (hasAny(s)) {
        this.pipe.update(s);
        return this.pipe.track;
      }
      this.pipe.stop();
      this.pipe = null;
      return raw;
    }
    if (!hasAny(s)) return raw;
    try {
      const { createEffects, effectsSupported } = await import("@/lib/video-effects");
      if (!effectsSupported() || this.raw !== raw) return raw;
      this.pipe = await createEffects(raw, s);
      return this.pipe.track;
    } catch {
      return raw;
    }
  }

  // Stops the camera behind this track. With effects on, the outgoing track stays, for the next camera to feed.
  stopCamera(track: MediaStreamTrack) {
    if (this.pipe && track === this.pipe.track) {
      this.raw?.stop();
      this.raw = null;
      return;
    }
    track.stop();
    if (track === this.raw) this.raw = null;
  }

  // The effects changed. Resolves to the track to send instead, when it changes (effects turned on, or all of them off),
  // with `done` to call once it has replaced the old one; or null when the same track carries on with the new look.
  async apply(current: MediaStreamTrack): Promise<{ track: MediaStreamTrack; done: () => void } | null> {
    const s = active();
    if (this.pipe) {
      if (hasAny(s)) {
        this.pipe.update(s);
        return null;
      }
      const pipe = this.pipe;
      const raw = this.raw;
      this.pipe = null;
      if (!raw) {
        pipe.stop();
        return null;
      }
      return { track: raw, done: () => pipe.stop() };
    }
    if (!hasAny(s)) return null;
    this.raw = current;
    try {
      const { createEffects, effectsSupported } = await import("@/lib/video-effects");
      if (!effectsSupported() || this.raw !== current || current.readyState === "ended") return null;
      this.pipe = await createEffects(current, s);
      return { track: this.pipe.track, done: () => {} };
    } catch {
      return null;
    }
  }

  // The call is over: the effects and the camera stop.
  stop() {
    this.pipe?.stop();
    this.pipe = null;
    this.raw?.stop();
    this.raw = null;
  }
}
