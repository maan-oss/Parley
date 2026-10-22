// Video call effects like WhatsApp's: filters, background blur and pictures, AR effects (puppy ears, sunglasses,
// underwater...), touch-up and low light, applied to the camera on the GPU. Give createEffects() the camera track and
// send the track it returns instead (replaceTrack); the call encrypts frames after this point as it does any other
// video.
//
// For the browser only, but safe to import from code that is also rendered on the server: nothing here touches
// window or document until it is called.

import type { EffectsSettings } from "./catalogue";
import { canReadFrames } from "./frames";
import { canOutputFrames } from "./output";
import { startPipeline, type EffectsPipeline } from "./pipeline";

export { BACKGROUNDS, EFFECTS, effectNeedsFace, FILTERS, hasEffects, NO_EFFECTS } from "./catalogue";
export type { BackgroundId, EffectId, EffectsSettings, FilterId } from "./catalogue";
export type { EffectsPipeline } from "./pipeline";
// Optional: fetch the segmenter or the face tracker ahead of time (e.g. when the effects tray opens, or its Effects tab
// is shown), so the first background or face effect starts quickly.
export { loadSegmenter } from "./segmenter";
export { loadFaceTracker } from "./faces";

let supported: boolean | null = null;

// Whether this browser can run the effects: WebGL2, a way to read camera frames and a way to make a video track.
export function effectsSupported(): boolean {
  if (supported !== null) return supported;
  if (typeof document === "undefined") return false;
  let gl: WebGL2RenderingContext | null = null;
  try {
    gl = document.createElement("canvas").getContext("webgl2");
  } catch {
    gl = null;
  }
  // Hands the test context back at once (browsers allow only a few at a time).
  gl?.getExtension("WEBGL_lose_context")?.loseContext();
  supported = !!gl && canReadFrames() && canOutputFrames();
  return supported;
}

// Starts processing the camera track with the given settings. Resolves once the first processed frame is ready (or
// after a second, if the camera is slow), with the pipeline whose track is to be sent. Throws if WebGL2 isn't there.
export async function createEffects(input: MediaStreamTrack, settings: EffectsSettings): Promise<EffectsPipeline> {
  return startPipeline(input, settings);
}
