"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { EffectsPipeline, EffectsSettings } from "@/lib/video-effects";
import { BLURS, FILTERS, SCENES, type BackgroundId, type FilterId, type TouchUp } from "@/lib/video-effects/catalogue";
import { getOwnPhoto } from "@/lib/video-effects/own-photos";

// Video call effects of the kind people use in work and family calls: background blur, a room or their own photo behind
// them, touch-up, studio light, low light, Center me and a few gentle filters. The person's choice is kept in this
// browser, so it holds for the next call, and "Allow camera effects" (Settings → Privacy) turns the whole thing off. The
// work on the picture is lib/video-effects; the engine loads only once effects are first used. The tray that picks them
// is call-effects.tsx; their own photos are kept on this device by lib/video-effects/own-photos.ts.

const KEY = "parley:call-effects";

// The choice as kept: the engine's settings, with the person's own photo named by its id on this device (customId)
// rather than the picture itself, which is read from the device when the camera needs it.
export interface EffectsChoice {
  filter: FilterId;
  background: BackgroundId;
  customId: string | null;
  touchUp: TouchUp;
  lowLight: boolean;
  studioLight: boolean;
  framing: boolean;
}

export const NONE: EffectsChoice = Object.freeze({
  filter: "none",
  background: "none",
  customId: null,
  touchUp: "off",
  lowLight: false,
  studioLight: false,
  framing: false,
});

export const FILTER_IDS = FILTERS.map((f) => f.id);
export const BLUR_IDS = BLURS.map((b) => b.id);
export const SCENE_IDS = SCENES.map((s) => s.id);
const BACKGROUND_IDS: readonly BackgroundId[] = [...BLUR_IDS, ...SCENE_IDS, "custom"];
const TOUCH_UPS: readonly TouchUp[] = ["off", "subtle", "smooth"];

const listeners = new Set<() => void>();
let choice: EffectsChoice = NONE;
let loaded = false;
let allowed = true;

export const filterThumb = (id: Exclude<FilterId, "none">) => FILTERS.find((f) => f.id === id)?.thumb ?? "";
export const backgroundThumb = (id: string) => [...BLURS, ...SCENES].find((b) => b.id === id)?.thumb ?? "";

// What was kept, made into a choice of today's effects. Choices kept before the effects were reworked carry over where
// they still mean something: touch-up on becomes Subtle, the Office and Cafe rooms and the blur stay, and anything gone
// (an AR effect, a beach or a sunset) is dropped, which leaves that part off.
export function readChoice(raw: unknown): EffectsChoice {
  if (!raw || typeof raw !== "object") return NONE;
  const p = raw as Record<string, unknown>;
  const background = BACKGROUND_IDS.includes(p.background as BackgroundId) ? (p.background as BackgroundId) : "none";
  const customId = background === "custom" && typeof p.customId === "string" ? p.customId : null;
  return {
    filter: FILTER_IDS.includes(p.filter as Exclude<FilterId, "none">) ? (p.filter as FilterId) : "none",
    background: background === "custom" && !customId ? "none" : background,
    customId,
    touchUp: p.touchUp === true ? "subtle" : TOUCH_UPS.includes(p.touchUp as TouchUp) ? (p.touchUp as TouchUp) : "off",
    lowLight: p.lowLight === true,
    studioLight: p.studioLight === true,
    framing: p.framing === true,
  };
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) choice = readChoice(JSON.parse(raw));
  } catch {
    // Storage blocked, or something else in it: no effects.
  }
}

export function effectsChoice(): EffectsChoice {
  load();
  return choice;
}

export function setEffectsChoice(patch: Partial<EffectsChoice>) {
  load();
  choice = { ...choice, ...patch };
  // A photo of their own is named only while it is the background.
  if (choice.background !== "custom") choice.customId = null;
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

export function useEffectsChoice(): EffectsChoice {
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

export function hasAny(s: EffectsChoice): boolean {
  return s.filter !== "none" || s.background !== "none" || s.touchUp !== "off" || s.lowLight || s.studioLight || s.framing;
}

// Whether anything on the Appearance tab is on.
export function appearanceOn(s: EffectsChoice): boolean {
  return s.touchUp !== "off" || s.lowLight || s.studioLight || s.framing;
}

// The effects in force: the person's choice, or none while effects aren't allowed.
function active(): EffectsChoice {
  return allowed ? effectsChoice() : NONE;
}

// The person's own photo, decoded, for the engine. The last one is kept, so changing a filter doesn't decode it again.
let decoded: { id: string; picture: ImageBitmap } | null = null;

async function ownPicture(id: string): Promise<ImageBitmap | null> {
  if (decoded?.id === id) return decoded.picture;
  try {
    const photo = await getOwnPhoto(id);
    if (!photo) return null;
    const picture = await createImageBitmap(photo.picture);
    decoded = { id, picture };
    return picture;
  } catch {
    return null;
  }
}

// The engine's settings for a choice. If their own photo can't be had (removed, or this browser forgot it), the room
// behind them is blurred instead: still hidden, as they asked.
async function settingsFor(c: EffectsChoice): Promise<EffectsSettings> {
  const { customId, ...rest } = c;
  if (c.background !== "custom") return { ...rest, picture: null };
  const picture = customId ? await ownPicture(customId) : null;
  return { ...rest, background: picture ? "custom" : "blur", picture };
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
  // Counts changes, so settings read (from the device, for a photo) for an older change never overwrite a newer one.
  private changes = 0;

  // A camera track the call just opened. Resolves to the track to show and send in its place.
  async wrap(raw: MediaStreamTrack): Promise<MediaStreamTrack> {
    this.raw = raw;
    const c = active();
    const turn = ++this.changes;
    if (this.pipe) {
      this.pipe.setInput(raw);
      if (hasAny(c)) {
        const s = await settingsFor(c);
        if (turn === this.changes) this.pipe?.update(s);
        return this.pipe?.track ?? raw;
      }
      this.pipe.stop();
      this.pipe = null;
      return raw;
    }
    if (!hasAny(c)) return raw;
    try {
      const [{ createEffects, effectsSupported }, s] = await Promise.all([import("@/lib/video-effects"), settingsFor(c)]);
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
    const c = active();
    const turn = ++this.changes;
    if (this.pipe) {
      if (hasAny(c)) {
        const s = await settingsFor(c);
        if (turn === this.changes) this.pipe?.update(s);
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
    if (!hasAny(c)) return null;
    this.raw = current;
    try {
      const [{ createEffects, effectsSupported }, s] = await Promise.all([import("@/lib/video-effects"), settingsFor(c)]);
      if (!effectsSupported() || this.raw !== current || current.readyState === "ended" || turn !== this.changes) return null;
      const pipe = await createEffects(current, s);
      // Changed again while starting (all off, or a newer start under way): this one isn't wanted.
      if (turn !== this.changes || this.pipe) {
        pipe.stop();
        return null;
      }
      this.pipe = pipe;
      return { track: pipe.track, done: () => {} };
    } catch {
      return null;
    }
  }

  // The call is over: the effects and the camera stop.
  stop() {
    this.changes++;
    this.pipe?.stop();
    this.pipe = null;
    this.raw?.stop();
    this.raw = null;
  }
}
