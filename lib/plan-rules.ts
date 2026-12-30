// The limits of a plan (lib/plans.ts), shared by the browser and the server (lib/server/plans.ts). Nothing here loads anything.

export const PLAN_ID_RE = /^[A-Za-z0-9_-]{22}$/;
// Sealed sizes the server takes: a whole plan (its updates in it), and one person's answer (what they paid, and paid back).
export const PLAN_BODY_MAX = 20_000;
export const PLAN_ANSWER_MAX = 6_000;
// A plan holds five hundred people at most: everyone going, with whoever they bring (PLAN_GOING_MAX; its maker can set fewer
// spots). The server can't read an answer, so it counts everyone who answered, going or not, and stops at twice that.
export const PLAN_GOING_MAX = 500;
export const PLAN_PEOPLE_MAX = 1000;
// A plan is kept until a month after its last time (a year, when it takes gifts: lib/plan-gifts.ts), and never more than about two years
// from now.
export const PLAN_KEEP_AFTER_MS = 30 * 86_400_000;
export const PLAN_KEEP_MAX_MS = 735 * 86_400_000;
// Times to choose between while finding one, and things people can bring.
export const PLAN_TIMES_MAX = 5;
export const PLAN_BRING_MAX = 10;
// Questions its maker asks everyone (a line each), how many others one person can bring along, and the most spots a plan
// can be limited to.
export const PLAN_ASKS_MAX = 3;
export const PLAN_PLUS_MAX = 9;
export const PLAN_SPOTS_MAX = PLAN_GOING_MAX;
// Costs: what one person paid (a line each), what they have paid others back, the most one amount can be (in a currency's
// smallest unit: a million dollars, ten lakh rupees), and how long a line and someone's payment details are.
export const PLAN_COSTS_MAX = 12;
export const PLAN_SETTLED_MAX = 40;
export const PLAN_CENTS_MAX = 100_000_000;
export const PLAN_COST_CHARS = 40;
export const PLAN_PAY_CHARS = 100;
// Updates its maker posts for everyone (the newest kept), and how long one is.
export const PLAN_NEWS_MAX = 10;
export const PLAN_NEWS_CHARS = 280;
// The note an update, a new time or calling it off sends to the browsers that asked to hear (sealed), and how many a day.
export const PLAN_NOTE_MAX = 1_500;
export const PLAN_NOTES_PER_DAY = 20;
// Browsers that can ask to hear about one plan.
export const PLAN_WATCHERS_MAX = 1500;
// Photos: how many one person can add, how many a plan holds, how many are picked at a time, and the sealed size of a
// photo and of its small copy. (A plan's own pictures, its background, host's face, map and links' cards, are photos too:
// PLAN_OWN_PHOTOS is the room the server leaves its maker for them on top of their thirty.)
export const PLAN_PHOTOS_EACH = 30;
export const PLAN_PHOTOS_MAX = 600;
export const PLAN_PHOTOS_PICK = 20;
export const PLAN_OWN_PHOTOS = 12;
// All the photos on all the plans one person has made, at any one time (sealed bytes): room for a few big parties' albums,
// and a ceiling on what one account, with guests' tokens made up at will, could have the server keep.
export const PLAN_BYTES_PER_MAKER = 2_000_000_000;
export const PLAN_PHOTO_BYTES = 4_000_000;
export const PLAN_THUMB_BYTES = 200_000;
// A middling copy, enough to find a face in ("Photos of me") at a tenth of the photo's size.
export const PLAN_MIDDLE_BYTES = 400_000;

// The backgrounds a plan can wear: colours (PLAN_ART and on; plan-parts.tsx COVER_COLOURS) and photographs after them. The
// first eight numbers were drawn scenes, since taken out: a plan that still names one shows a photograph or colour in its
// place (plan-parts.tsx coverShown), and PLAN_ART keeps its name as where the colours start.
export const PLAN_ART = 8;
// Photographs come after the colours (scripts/plan-photos.mjs puts them, and a small copy of each, into public/plan-covers).
export const PLAN_PHOTO_FIRST = 16;
export const PLAN_PHOTOS = 36;
// And after those the animated ones (lib/invite-scenes.ts): paintings kept as the photographs are, with something alive in front,
// opened with a tap. An app from before them shows a photograph in their place.
export const PLAN_SCENE_FIRST = PLAN_PHOTO_FIRST + PLAN_PHOTOS;
export const PLAN_SCENES = 7;
export const PLAN_COVERS = PLAN_SCENE_FIRST + PLAN_SCENES;
// The colour backgrounds (covers PLAN_ART and on), each three colours from its head to its foot.
export const PLAN_COVER_COLOURS: readonly (readonly [string, string, string])[] = [
  ["#f2385a", "#b12c9c", "#4338ca"],
  ["#4facf7", "#2f6fe4", "#1c2f8e"],
  ["#5cc97b", "#2a9d6a", "#11574a"],
  ["#ffb24a", "#f0742c", "#b5391b"],
  ["#ff86b8", "#e0477e", "#8c2a63"],
  ["#b796f7", "#7b4edc", "#3a2390"],
  ["#ff7163", "#d8352d", "#7c1721"],
  ["#ffd766", "#efa72c", "#b26713"],
];

export { PLAN_LINK_RE } from "./small";

// A picture of its maker's own for a plan's link in other apps (1200 by 630, a JPEG).
export const PLAN_CARD_BYTES = 700_000;
