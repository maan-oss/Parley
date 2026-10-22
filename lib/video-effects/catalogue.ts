// The looks a person can pick for their camera in a video call, named after WhatsApp's: ten filters, a blur and eleven
// pictures to put behind them, a skin touch-up and a low-light lift. Plain data, safe to import anywhere (also on the server).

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

// What the camera picture should look like. One filter and one background at a time; touch-up and low light are on or off.
export interface EffectsSettings {
  filter: FilterId;
  background: BackgroundId;
  touchUp: boolean;
  lowLight: boolean;
}

export const NO_EFFECTS: EffectsSettings = Object.freeze({ filter: "none", background: "none", touchUp: false, lowLight: false });

// True when anything would change the picture. Without effects the call sends the camera as it is.
export function hasEffects(s: EffectsSettings): boolean {
  return s.filter !== "none" || s.background !== "none" || s.touchUp || s.lowLight;
}

// Where the effect files are served from (public/video-effects).
export const ASSET_BASE = "/video-effects";

const FILTER_IDS = ["warm", "cool", "bw", "lightLeak", "dreamy", "prism", "fisheye", "vintageTv", "frostedGlass", "duoTone"] as const;
const SCENE_IDS = ["livingRoom", "office", "cafe", "pebbles", "foodie", "beach", "sunset", "celebration", "forest", "mountains"] as const;

export type SceneId = (typeof SCENE_IDS)[number];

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

export function isScene(id: BackgroundId): id is SceneId {
  return (SCENE_IDS as readonly string[]).includes(id);
}

// The full-size picture put behind the person (1280 by 720 JPEG).
export function sceneUrl(id: SceneId): string {
  return `${ASSET_BASE}/backgrounds/${fileName(id)}.jpg`;
}
