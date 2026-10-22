// Video call effects of the kind people use in work and family calls (as Google Meet, FaceTime and Teams offer them):
// background blur, rooms and your own photo behind you, touch-up, studio light, low light, Center me framing and a few
// gentle filters, applied to the camera on the GPU. Give createEffects() the camera track and send the track it returns
// instead (replaceTrack); the call encrypts frames after this point as it does any other video.
//
// For the browser only, but safe to import from code that is also rendered on the server: nothing here touches
// window or document until it is called.

import type { EffectsSettings } from "./catalogue";
import { canReadFrames } from "./frames";
import { canOutputFrames } from "./output";
import { startPipeline, type EffectsPipeline } from "./pipeline";

export { BLURS, FILTERS, hasEffects, needsPerson, NO_EFFECTS, SCENES } from "./catalogue";
export type { BackgroundId, EffectsSettings, FilterId, SceneId, TouchUp } from "./catalogue";
export type { EffectsPipeline } from "./pipeline";
// Optional: fetches the segmenter ahead of time (e.g. when the effects tray opens), so the first background, studio
// light or framing starts quickly.
export { loadSegmenter } from "./segmenter";
// Turns an image file into a background of the person's own (at most 1280 by 720 JPEG) and a small square for the picker.
export { preparePicture } from "./scenes";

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
