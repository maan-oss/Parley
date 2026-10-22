// The looks a person can pick for their camera in a video call, chosen for calls people actually make (as Google Meet,
// FaceTime and Teams offer them): a background (a slight or full blur, a room, or a photo of their own), appearance
// (touch-up, studio light, low light and auto-framing) and a few gentle colour grades that flatter skin. Plain data,
// safe to import anywhere (also on the server).
//
// The rooms follow research on what a background says about the person in front of it (Cook et al., 2023): books,
// plants and a plain wall read as trustworthy and competent; novelty pictures don't. So they are real rooms seen at eye
// level from about a metre away, softly out of focus as a camera would see them, and nothing else.

export type FilterId = "none" | "warm" | "cool" | "bright" | "soft" | "vivid" | "matte" | "mono";

export type BackgroundId =
  | "none"
  | "slightBlur"
  | "blur"
  | "bookshelf"
  | "plants"
  | "plainWall"
  | "studio"
  | "homeOffice"
  | "office"
  | "library"
  | "cafe"
  | "garden"
  | "loft"
  // The person's own photo, given as EffectsSettings.picture.
  | "custom";

// Skin touch-up: off, a light evening of skin, or a stronger smoothing that still keeps skin texture.
export type TouchUp = "off" | "subtle" | "smooth";

// What the camera picture should look like.
export interface EffectsSettings {
  filter: FilterId;
  background: BackgroundId;
  // The photo to put behind the person when background is "custom" (at most 1280 by 720; see preparePicture()).
  picture: ImageBitmap | null;
  touchUp: TouchUp;
  // Brightens a dark picture.
  lowLight: boolean;
  // Lights the person evenly, as a soft key light would, and dims the room behind them a little.
  studioLight: boolean;
  // Keeps the person centred and well sized in the picture, moving slowly (as FaceTime's Center Stage).
  framing: boolean;
}

export const NO_EFFECTS: EffectsSettings = Object.freeze({
  filter: "none",
  background: "none",
  picture: null,
  touchUp: "off",
  lowLight: false,
  studioLight: false,
  framing: false,
});

// True when anything would change the picture. Without effects the call sends the camera as it is.
export function hasEffects(s: EffectsSettings): boolean {
  return s.filter !== "none" || s.background !== "none" || s.touchUp !== "off" || s.lowLight || s.studioLight || s.framing;
}

// Where the effect files are served from (public/video-effects).
export const ASSET_BASE = "/video-effects";

const FILTER_IDS = ["warm", "cool", "bright", "soft", "vivid", "matte", "mono"] as const;
const SCENE_IDS = ["bookshelf", "plants", "plainWall", "studio", "homeOffice", "office", "library", "cafe", "garden", "loft"] as const;

export type SceneId = (typeof SCENE_IDS)[number];

// File names are the ids in kebab case: "plainWall" is plain-wall.jpg.
function fileName(id: string): string {
  return id.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

// The pictures in the picker: each filter and blur shown on the same portrait, so the choice shows what it does to a
// face; each room as a small crop of itself.
export const FILTERS: readonly { id: Exclude<FilterId, "none">; thumb: string }[] = Object.freeze(
  FILTER_IDS.map((id) => Object.freeze({ id, thumb: `${ASSET_BASE}/thumbs/filter-${fileName(id)}.jpg` })),
);

// The blurs first, then the rooms (the person's own photos go between the two in the picker).
export const BLURS: readonly { id: "slightBlur" | "blur"; thumb: string }[] = Object.freeze([
  Object.freeze({ id: "slightBlur" as const, thumb: `${ASSET_BASE}/thumbs/bg-slight-blur.jpg` }),
  Object.freeze({ id: "blur" as const, thumb: `${ASSET_BASE}/thumbs/bg-blur.jpg` }),
]);

export const SCENES: readonly { id: SceneId; thumb: string }[] = Object.freeze(
  SCENE_IDS.map((id) => Object.freeze({ id, thumb: `${ASSET_BASE}/thumbs/bg-${fileName(id)}.jpg` })),
);

export function isScene(id: BackgroundId): id is SceneId {
  return (SCENE_IDS as readonly string[]).includes(id);
}

// The full-size picture put behind the person (1280 by 720 JPEG).
export function sceneUrl(id: SceneId): string {
  return `${ASSET_BASE}/backgrounds/${fileName(id)}.jpg`;
}

// Whether the settings need the person found in the picture (the segmenter): any background, Studio light and Center me.
export function needsPerson(s: EffectsSettings): boolean {
  return s.background !== "none" || s.studioLight || s.framing;
}
