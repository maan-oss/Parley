// The built-in stickers: Parley's own characters, drawn for Parley, in eight free packs and Parley Plus's (lib/billing-rules
// gates sending those). Each is one drawing, moved live on every frame the screen shows (sticker-rig.ts, sticker-live.ts), served
// by Parley itself from public/stickers/:
//
//   /stickers/live/<id>.webp   the drawing, 1024 px
//   /stickers/live/rigs.json   how each of them moves
//   /stickers/still/<id>.webp  how it stands at rest, 384 px: the panel before a sticker plays, previews, reduced motion
//   /stickers/<id>.webp        sixteen frames side by side, 320 px each: only for Android apps from before 2.33
//   /stickers/big/<id>.webp    the same for a Plus sticker, larger: also only for those apps, so keep both on the server
//
// design/stickers/ has the drawn sheets and the rig.
//
// A sticker's id is "<character>-<name>" ("mochi-hi"; Plus's are "plus-<name>"). A message carries only that id
// (meta.sticker), never the picture, so it stays a few bytes. `glyph` is the emoji it means, as code points: the chat
// export writes it, and a message from before these packs (one of Google's emoji stickers, by its code points, or older, by
// its emoji) shows as the sticker that means the same, or as the emoji itself, large.
//
// `name` is the sticker's key in the media namespace (media.sticker.name.<name>); `tags` are more English words the
// sticker search matches, besides its name in the reader's language. `frames` is how many it has; `motion` is the motion an
// older two-frame drawing had laid over it (app/globals.css, .stk-m-*), kept for anything still drawn that way.

// A sticker of one's own is this many pixels square (components/parley/sticker-maker.tsx).
export const STICKER_SIDE = 512;

// A clip sticker (a looping clip, where the browser couldn't write an animated WebP) is a square picture whose sticker is
// the rounded square inside its edge; this is the part of it shown, as a CSS clip-path.
export const CLIP_STICKER_SHAPE = "inset(4.3% round 20%)";

// Whether a WebP moves: its VP8X header marks animation. `head` is the file's first 21 bytes or more.
export function isAnimatedWebpHead(head: Uint8Array): boolean {
  const tag = (at: number) => String.fromCharCode(head[at], head[at + 1], head[at + 2], head[at + 3]);
  return head.length >= 21 && tag(0) === "RIFF" && tag(8) === "WEBP" && tag(12) === "VP8X" && (head[20] & 0x02) !== 0;
}

export type StickerMotion = "sway" | "bounce" | "pulse" | "squeeze" | "float" | "shake" | "breathe" | "hop" | "nod" | "wiggle";

export interface PackSticker {
  id: string;
  name: string;
  tags: string;
  glyph: string;
  frames: number;
  motion: StickerMotion;
}

export type StickerPackId = "mochi" | "capy" | "pip" | "chai" | "biscuit" | "boo" | "waddle" | "avo";

interface StickerPack {
  id: StickerPackId;
  // The character's name: the pack's name everywhere, the same in every language.
  title: string;
  // The sticker that stands for the pack on the panel's bar.
  icon: string;
  stickers: PackSticker[];
}

// How many frames the flipbook of each has, for the apps that still play those.
export const STICKER_FRAMES = 16;
const s = (pack: string, name: string, glyph: string, motion: StickerMotion, tags = "", frames = STICKER_FRAMES): PackSticker => ({ id: `${pack}-${name}`, name, tags, glyph, frames, motion });

export const STICKER_PACKS: StickerPack[] = [
  {
    id: "mochi",
    title: "Mochi",
    icon: "mochi-hi",
    stickers: [
      s("mochi", "hi", "1f44b", "sway", "hello bye wave cat"),
      s("mochi", "laughing", "1f602", "bounce", "joy lol haha funny tears cat"),
      s("mochi", "heartEyes", "1f60d", "pulse", "love adore crush cat"),
      s("mochi", "thumbsUp", "1f44d", "nod", "like yes good agree ok cat"),
      s("mochi", "thankYou", "1f64f", "nod", "thanks please namaste pray cat"),
      s("mochi", "shocked", "1f631", "shake", "omg scared wow cat"),
      s("mochi", "clapping", "1f44f", "bounce", "clap applause bravo well done cat"),
      s("mochi", "thinking", "1f914", "breathe", "hmm wonder cat"),
      s("mochi", "angry", "1f621", "shake", "mad rage grumpy cat"),
    ],
  },
  {
    id: "capy",
    title: "Capy",
    icon: "capy-pleading",
    stickers: [
      s("capy", "pleading", "1f97a", "breathe", "please puppy eyes sorry capybara"),
      s("capy", "crying", "1f62d", "shake", "sob tears sad capybara"),
      s("capy", "blushing", "1f60a", "sway", "shy happy smile capybara"),
      s("capy", "sleeping", "1f634", "breathe", "zzz tired night capybara"),
      s("capy", "bigHug", "1fac2", "squeeze", "hug hugging love capybara"),
      s("capy", "sick", "1f912", "breathe", "ill fever unwell capybara"),
      s("capy", "eyeRoll", "1f644", "sway", "whatever annoyed capybara"),
      s("capy", "nervous", "1f630", "shake", "anxious sweat worried capybara"),
      s("capy", "peeking", "1fae3", "sway", "shy hiding peek capybara"),
    ],
  },
  {
    id: "pip",
    title: "Pip",
    icon: "pip-partyPopper",
    stickers: [
      s("pip", "partyPopper", "1f389", "hop", "tada congratulations party bird"),
      s("pip", "birthdayCake", "1f382", "bounce", "happy birthday cake bird"),
      s("pip", "cheers", "1f942", "sway", "toast glasses celebrate bird"),
      s("pip", "dancing", "1f483", "wiggle", "dance party bird"),
      s("pip", "gift", "1f381", "bounce", "present bird"),
      s("pip", "trophy", "1f3c6", "hop", "win champion winner bird"),
      s("pip", "hooray", "1f64c", "hop", "yay praise celebrate bird"),
      s("pip", "redHeart", "2764_fe0f", "pulse", "love heart bird"),
      s("pip", "blowingKiss", "1f618", "pulse", "kiss mwah love bird"),
    ],
  },
  {
    id: "chai",
    title: "Chai",
    icon: "chai-chai",
    stickers: [
      s("chai", "goodMorning", "1f31e", "sway", "sun morning tea"),
      s("chai", "chai", "1f375", "float", "tea break cup"),
      s("chai", "goodNight", "1f31b", "breathe", "moon sleep night tea"),
      s("chai", "onMyWay", "1f697", "bounce", "coming running late tea"),
      s("chai", "working", "1f4bb", "nod", "laptop work busy tea"),
      s("chai", "callMe", "1f919", "sway", "phone ring tea"),
      s("chai", "wait", "23f3", "breathe", "later hourglass tea"),
      s("chai", "foodTime", "1f37d_fe0f", "bounce", "lunch dinner hungry eat tea"),
      s("chai", "studying", "1f4da", "nod", "books exams tea"),
    ],
  },
  {
    id: "biscuit",
    title: "Biscuit",
    icon: "biscuit-hi",
    stickers: [
      s("biscuit", "hi", "1f44b", "sway", "hello wave puppy dog"),
      s("biscuit", "laughing", "1f602", "bounce", "lol haha funny puppy dog"),
      s("biscuit", "crying", "1f62d", "shake", "sob tears sad puppy dog"),
      s("biscuit", "sorry", "1f614", "breathe", "apologise please forgive pleading puppy dog"),
      s("biscuit", "angry", "1f620", "shake", "mad cross grumpy puppy dog"),
      s("biscuit", "bigHug", "1f917", "squeeze", "heart love hug puppy dog"),
      s("biscuit", "sleeping", "1f634", "breathe", "zzz tired night puppy dog"),
      s("biscuit", "thumbsUp", "1f44d", "nod", "yes ok good great puppy dog"),
      s("biscuit", "missYou", "1f48c", "sway", "letter love far away puppy dog"),
      s("biscuit", "foodTime", "1f963", "bounce", "hungry dinner lunch eat puppy dog"),
      s("biscuit", "selfie", "1f933", "sway", "photo phone camera puppy dog"),
      s("biscuit", "thankYou", "1f64f", "nod", "thanks please puppy dog"),
    ],
  },
  {
    id: "boo",
    title: "Boo",
    icon: "boo-peeking",
    stickers: [
      s("boo", "peeking", "1fae3", "sway", "shy scared hide ghost"),
      s("boo", "dead", "1f480", "breathe", "lol dying rip ghost"),
      s("boo", "shush", "1f92b", "sway", "quiet secret ghost"),
      s("boo", "sneaky", "1f60f", "wiggle", "plan evil smirk ghost"),
      s("boo", "mindBlown", "1f92f", "shake", "wow omg ghost"),
      s("boo", "facepalm", "1f926", "nod", "ugh seriously ghost"),
      s("boo", "shrug", "1f937", "sway", "dunno idk whatever ghost"),
      s("boo", "no", "1f645", "shake", "nope stop never ghost"),
      s("boo", "cool", "1f60e", "nod", "sunglasses ghost"),
      s("boo", "melting", "1fae0", "breathe", "hot tired ghost"),
      s("boo", "eyeRoll", "1f644", "sway", "whatever bored ghost"),
      s("boo", "laughing", "1f606", "bounce", "lol haha funny ghost"),
    ],
  },
  {
    id: "waddle",
    title: "Waddle",
    icon: "waddle-music",
    stickers: [
      s("waddle", "popcorn", "1f37f", "bounce", "movie drama watching penguin"),
      s("waddle", "coffee", "2615", "breathe", "morning break penguin"),
      s("waddle", "gaming", "1f3ae", "shake", "game play controller penguin"),
      s("waddle", "music", "1f3a7", "sway", "song headphones penguin"),
      s("waddle", "workout", "1f3cb_fe0f", "bounce", "gym exercise penguin"),
      s("waddle", "cold", "1f976", "shake", "winter snow brr penguin"),
      s("waddle", "rainy", "2614", "sway", "umbrella weather penguin"),
      s("waddle", "shopping", "1f6cd_fe0f", "bounce", "bags sale penguin"),
      s("waddle", "cooking", "1f373", "nod", "chef kitchen egg penguin"),
      s("waddle", "travelling", "1f9f3", "bounce", "holiday trip suitcase airport penguin"),
      s("waddle", "working", "1f4bb", "nod", "laptop busy office penguin"),
      s("waddle", "dancing", "1f57a", "wiggle", "dance party penguin"),
    ],
  },
  {
    id: "avo",
    title: "Avo",
    icon: "avo-heartEyes",
    stickers: [
      s("avo", "congrats", "1f389", "hop", "congratulations well done party avocado"),
      s("avo", "goodLuck", "1f340", "sway", "clover exam avocado"),
      s("avo", "birthdayCake", "1f382", "bounce", "happy birthday avocado"),
      s("avo", "cheers", "1f942", "sway", "toast celebrate avocado"),
      s("avo", "gift", "1f381", "bounce", "present avocado"),
      s("avo", "money", "1f911", "bounce", "rich pay cash salary avocado"),
      s("avo", "fire", "1f525", "shake", "lit hot amazing avocado"),
      s("avo", "blowingKiss", "1f618", "pulse", "kiss mwah love avocado"),
      s("avo", "goodMorning", "1f31e", "sway", "sun wake avocado"),
      s("avo", "goodNight", "1f31b", "breathe", "sleep moon bed avocado"),
      s("avo", "relaxing", "1f3d6_fe0f", "breathe", "beach holiday weekend chill avocado"),
      s("avo", "heartEyes", "1f60d", "pulse", "love adore crush avocado"),
    ],
  },
];

export const ALL_PACK_STICKERS: PackSticker[] = STICKER_PACKS.flatMap((p) => p.stickers);

const BY_ID = new Map(ALL_PACK_STICKERS.map((st) => [st.id, st]));

// An emoji from its code points ("1f602", "2764_fe0f").
function fromCodePoints(points: string): string {
  try {
    return points
      .split("_")
      .map((cp) => String.fromCodePoint(parseInt(cp, 16)))
      .join("");
  } catch {
    return "";
  }
}

// An id from before these packs: one of Google's emoji stickers, named by its emoji's code points.
const OLD_ID = /^[0-9a-f]{2,6}(?:_[0-9a-f]{2,6}){0,7}$/;

// The emoji a sticker means, from its id (an old one's id is its emoji).
export function stickerGlyph(id: string): string {
  const st = BY_ID.get(id) ?? PLUS_BY_ID.get(id);
  if (st) return fromCodePoints(st.glyph);
  return OLD_ID.test(id) ? fromCodePoints(id) : "";
}

// Variation selectors don't change which emoji it is: "❤" and "❤️" are the same sticker.
const bare = (glyph: string) => glyph.replace(/\uFE0F/g, "");
const BY_GLYPH = new Map<string, PackSticker>();
for (const st of ALL_PACK_STICKERS) if (!BY_GLYPH.has(bare(fromCodePoints(st.glyph)))) BY_GLYPH.set(bare(fromCodePoints(st.glyph)), st);

// A built-in sticker by id. An old one's id (still in a message, or in Recent or Favourites on this device) finds the
// sticker that means the same, when there is one.
export function packSticker(id: string | undefined): PackSticker | undefined {
  if (!id) return undefined;
  return BY_ID.get(id) ?? (OLD_ID.test(id) ? BY_GLYPH.get(bare(fromCodePoints(id))) : undefined);
}

// The built-in sticker drawn as this emoji, for a sticker message from before the packs (meta.glyph).
function packStickerForGlyph(glyph: string | undefined): PackSticker | undefined {
  return glyph ? BY_GLYPH.get(bare(glyph.trim())) : undefined;
}

// The drawings' round: the files keep their names when they are drawn again, so a copy kept by the browser or the service
// worker from an earlier round (two frames, not sixteen) is never shown with this round's frame count.
const STICKER_ROUND = 18;
// Drawn live (lib/sticker-live.ts): each one's single sharp picture, and how all of them move.
export const liveStickerSrc = (id: string) => `/stickers/live/${id}.webp?r=${STICKER_ROUND}`;
export const liveRigsSrc = () => `/stickers/live/rigs.json?r=${STICKER_ROUND}`;
export function stickerSrc(id: string, still = false): string {
  return `/stickers/${still ? "still/" : ""}${id}.webp?r=${STICKER_ROUND}`;
}

// The sticker a message shows: a built-in one by id (meta.sticker), one from before the packs by its emoji (meta.glyph),
// or a picture of the sender's own (meta.src, an encrypted upload; `anim` when it moves, `clip` when it is a looping clip).
// Null when it's none of those.
export type StickerLook = { kind: "pack"; sticker: PackSticker } | { kind: "plus"; sticker: PlusSticker } | { kind: "custom"; src: string; anim?: boolean; clip?: boolean } | { kind: "glyph"; glyph: string };

// Parley Plus's stickers (as WhatsApp Plus has premium packs): three sets of twelve, Ziggy the baby dragon, Bao the red panda and
// Kiko the koala, each a sixteen-frame loop like every built-in sticker, on a background of its own where a set is shown on
// its own (the Plus page, the panel's tab). A message carries only the id ("plus-hi", "plus-bao-hi"). Every one has a moment
// of its own (components/parley/plus-moment.ts), the same for the same face in each set: the sticker leaves its place, grows
// to fill the middle of the screen and plays over the whole chat (hearts, confetti, a night sky), then goes back. It plays
// the first time the sticker is seen, for the person who sends it and the people who get it alike, and again on a tap.
// Anyone can see them, only Plus can send them.
export type PlusSticker = PackSticker;
export const PLUS_STICKER_PREFIX = "plus-";
export type PlusSetId = "ziggy" | "bao" | "kiko";
export interface PlusSet {
  id: PlusSetId;
  // The character's name: the set's name everywhere, the same in every language.
  title: string;
  // Ids are `${prefix}${name}`; Ziggy's, the first set, kept the plain "plus-" its stickers always had.
  prefix: string;
  icon: string;
  // The set's own ground: a soft light in its character's colours, for the set shown on its own.
  bg: string;
  stickers: PlusSticker[];
}
const PLUS_FACES: [name: string, glyph: string, motion: StickerMotion, tags: string][] = [
  ["hi", "1f44b", "sway", "hello wave"],
  ["laughing", "1f602", "bounce", "lol haha"],
  ["inLove", "1f970", "pulse", "love hearts"],
  ["hug", "1f917", "squeeze", "love heart"],
  ["partyFace", "1f973", "hop", "party birthday celebrate"],
  ["balloon", "1f388", "float", "party birthday float"],
  ["crying", "1f62d", "shake", "sad tears"],
  ["sleeping", "1f634", "breathe", "night tired zzz"],
  ["thumbsUp", "1f44d", "nod", "yes ok good like"],
  ["starStruck", "1f929", "pulse", "wow amazing stars"],
  ["shocked", "1f631", "shake", "scared omg"],
  ["cool", "1f60e", "nod", "sunglasses chill"],
];
const plusSet = (id: PlusSetId, title: string, prefix: string, tags: string, bg: string): PlusSet => ({
  id,
  title,
  prefix,
  icon: `${prefix}hi`,
  bg,
  stickers: PLUS_FACES.map(([name, glyph, motion, more]) => ({ id: `${prefix}${name}`, name, tags: `${more} ${tags}`, glyph, frames: STICKER_FRAMES, motion })),
});
export const PLUS_SETS: PlusSet[] = [
  plusSet("ziggy", "Ziggy", "plus-", "dragon ziggy", "radial-gradient(120% 90% at 50% 100%, #f6d3ff 0%, transparent 60%), radial-gradient(90% 70% at 15% 10%, #ffe1f2 0%, transparent 65%), linear-gradient(160deg, #efe4ff, #d9c6ff 55%, #b9a2f5)"),
  plusSet("bao", "Bao", "plus-bao-", "red panda bao", "radial-gradient(120% 90% at 50% 100%, #ffe0b8 0%, transparent 60%), radial-gradient(90% 70% at 85% 10%, #fff1dc 0%, transparent 65%), linear-gradient(160deg, #ffe9d6, #ffc9a3 55%, #f3a273)"),
  plusSet("kiko", "Kiko", "plus-kiko-", "koala kiko", "radial-gradient(120% 90% at 50% 100%, #dff5e4 0%, transparent 60%), radial-gradient(90% 70% at 15% 10%, #eef6ff 0%, transparent 65%), linear-gradient(160deg, #e7f2ff, #c9e2f0 55%, #9fc6c8)"),
];
export const PLUS_STICKERS: PlusSticker[] = PLUS_SETS.flatMap((set) => set.stickers);
// The set a Plus sticker is from, by its id.
export function plusSetOf(id: string): PlusSet | undefined {
  return PLUS_SETS.slice().reverse().find((set) => id.startsWith(set.prefix));
}
const PLUS_BY_ID = new Map(PLUS_STICKERS.map((st) => [st.id, st]));
export function plusSticker(id: string | undefined): PlusSticker | undefined {
  return id ? PLUS_BY_ID.get(id) : undefined;
}

export function stickerLook(meta: { sticker?: string; glyph?: string; src?: string; anim?: boolean; clip?: boolean }): StickerLook | null {
  const plus = plusSticker(meta.sticker);
  if (plus) return { kind: "plus", sticker: plus };
  const pack = packSticker(meta.sticker) ?? packStickerForGlyph(meta.glyph);
  if (pack) return { kind: "pack", sticker: pack };
  if (meta.src) return { kind: "custom", src: meta.src, ...(meta.anim === true ? { anim: true } : {}), ...(meta.clip === true ? { clip: true } : {}) };
  // An old id with no sticker of its meaning still names its emoji.
  const glyph = meta.glyph || (meta.sticker && OLD_ID.test(meta.sticker) ? stickerGlyph(meta.sticker) : "");
  return glyph ? { kind: "glyph", glyph } : null;
}
