// The looks a person can pick for their camera in a video call, named after WhatsApp's: ten filters, a blur and ten
// pictures to put behind them, ten AR effects (things drawn on the face, or over the whole picture), a skin touch-up
// and a low-light lift. Plain data, safe to import anywhere (also on the server).

export type FilterId =
  | "none"
  | "warm"
  | "cool"
  | "bw"
  | "lightLeak"
  | "dreamy"
  | "prism"
  | "fisheye"
  | "vintageTv"
  | "frostedGlass"
  | "duoTone";

export type BackgroundId =
  | "none"
  | "blur"
  | "livingRoom"
  | "office"
  | "cafe"
  | "pebbles"
  | "foodie"
  | "beach"
  | "sunset"
  | "celebration"
  | "forest"
  | "mountains";

// The AR effects (WhatsApp's "Effects" tab). The first five and Hearts, Tears and Karaoke follow the face; Underwater,
// Sunny day and Confetti fill the whole picture and need no face.
export type EffectId =
  | "none"
  | "puppy"
  | "cat"
  | "sunglasses"
  | "crown"
  | "hearts"
  | "tears"
  | "underwater"
  | "karaoke"
  | "sunnyDay"
  | "confetti";

// What the camera picture should look like. One filter, one background and one effect at a time; touch-up and low
// light are on or off.
export interface EffectsSettings {
  filter: FilterId;
  background: BackgroundId;
  touchUp: boolean;
  lowLight: boolean;
  effect: EffectId;
}

export const NO_EFFECTS: EffectsSettings = Object.freeze({ filter: "none", background: "none", touchUp: false, lowLight: false, effect: "none" });

// True when anything would change the picture. Without effects the call sends the camera as it is.
export function hasEffects(s: EffectsSettings): boolean {
  return s.filter !== "none" || s.background !== "none" || s.touchUp || s.lowLight || (s.effect ?? "none") !== "none";
}

// Where the effect files are served from (public/video-effects).
export const ASSET_BASE = "/video-effects";

const FILTER_IDS = ["warm", "cool", "bw", "lightLeak", "dreamy", "prism", "fisheye", "vintageTv", "frostedGlass", "duoTone"] as const;
const SCENE_IDS = ["livingRoom", "office", "cafe", "pebbles", "foodie", "beach", "sunset", "celebration", "forest", "mountains"] as const;
const EFFECT_IDS = ["puppy", "cat", "sunglasses", "crown", "hearts", "tears", "underwater", "karaoke", "sunnyDay", "confetti"] as const;
const FACE_FREE_EFFECTS: readonly EffectId[] = ["none", "underwater", "sunnyDay", "confetti"];

export type SceneId = (typeof SCENE_IDS)[number];

// Whether an effect needs the face tracker (a face model download and some work every frame).
export function effectNeedsFace(id: EffectId): boolean {
  return !FACE_FREE_EFFECTS.includes(id);
}

// File names are the ids in kebab case: "livingRoom" is living-room.jpg.
function fileName(id: string): string {
  return id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

// The pictures in the picker: each filter shown on the same still life, each background as a small crop of itself.
export const FILTERS: readonly { id: Exclude<FilterId, "none">; thumb: string }[] = Object.freeze(
  FILTER_IDS.map((id) => Object.freeze({ id, thumb: `${ASSET_BASE}/thumbs/filter-${fileName(id)}.jpg` })),
);

// Blur first, as in WhatsApp, then the pictures.
export const BACKGROUNDS: readonly { id: Exclude<BackgroundId, "none">; thumb: string }[] = Object.freeze([
  Object.freeze({ id: "blur" as const, thumb: `${ASSET_BASE}/thumbs/bg-blur.jpg` }),
  ...SCENE_IDS.map((id) => Object.freeze({ id, thumb: `${ASSET_BASE}/thumbs/bg-${fileName(id)}.jpg` })),
]);

// Each effect drawn by the engine on the same face (see public/video-effects/backgrounds/CREDITS.md).
export const EFFECTS: readonly { id: Exclude<EffectId, "none">; thumb: string }[] = Object.freeze(
  EFFECT_IDS.map((id) => Object.freeze({ id, thumb: `${ASSET_BASE}/thumbs/effect-${fileName(id)}.jpg` })),
);

export function isScene(id: BackgroundId): id is SceneId {
  return (SCENE_IDS as readonly string[]).includes(id);
}

// The full-size picture put behind the person (1280 by 720 JPEG).
export function sceneUrl(id: SceneId): string {
  return `${ASSET_BASE}/backgrounds/${fileName(id)}.jpg`;
}
