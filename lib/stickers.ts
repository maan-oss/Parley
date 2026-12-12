// The built-in stickers: Google's Noto Animated Emoji (CC BY 4.0, see public/stickers/CREDITS.md), in six packs of the
// ones people send most. Each is served by Parley itself from public/stickers/:
//
//   /stickers/<id>.webp        the animation, 256 by 256, an animated WebP on a transparent ground
//   /stickers/still/<id>.webp  its first frame, for the panel before it plays and for reduced motion
//
// A sticker's id is its emoji's code points in lowercase hex joined with "_", as Noto names them ("1f602",
// "2764_fe0f"). A message carries only that id (meta.sticker), never the picture, so it stays a few bytes; a reader
// without the picture can still show the emoji itself. scripts/stickers.mjs makes the files from this list.
//
// `name` is the sticker's key in the media namespace (media.sticker.name.<name>); `tags` are more English words the
// sticker search matches, besides its name in the reader's language.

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

export interface PackSticker {
  id: string;
  name: string;
  tags: string;
}

export type StickerPackId = "reactions" | "love" | "celebrate" | "feelings" | "daily" | "animals";

interface StickerPack {
  id: StickerPackId;
  // The sticker that stands for the pack on the panel's bar.
  icon: string;
  stickers: PackSticker[];
}

const s = (id: string, name: string, tags = ""): PackSticker => ({ id, name, tags });

export const STICKER_PACKS: StickerPack[] = [
  {
    id: "reactions",
    icon: "1f602",
    stickers: [
      s("1f602", "laughing", "joy lol haha funny tears"),
      s("1f923", "rofl", "rolling lmao laughing dying"),
      s("1f60d", "heartEyes", "love adore crush"),
      s("1f44d", "thumbsUp", "like yes good agree"),
      s("1f44f", "clapping", "clap applause bravo well done"),
      s("1f64f", "thankYou", "pray please namaste thanks"),
      s("1f92f", "mindBlown", "wow omg exploding head"),
      s("1f631", "shocked", "scream omg scared"),
      s("1f644", "eyeRoll", "whatever annoyed rolling eyes"),
      s("1f62c", "awkward", "grimace oops yikes cringe"),
      s("1fae3", "peeking", "shy hiding peek"),
      s("1f60e", "cool", "sunglasses chill"),
      s("1f525", "fire", "lit hot flame"),
      s("1f4af", "hundred", "100 perfect"),
      s("1f440", "eyes", "look watching see"),
      s("1f64c", "hooray", "raising hands yay praise"),
      s("1f44c", "ok", "okay perfect fine"),
      s("1fae1", "salute", "respect yes sir"),
      s("1f91d", "deal", "handshake agreed done"),
      s("1f44e", "thumbsDown", "dislike no bad"),
    ],
  },
  {
    id: "love",
    icon: "2764_fe0f",
    stickers: [
      s("2764_fe0f", "redHeart", "love heart"),
      s("1f970", "inLove", "love hearts adore"),
      s("1f618", "blowingKiss", "kiss mwah"),
      s("1faf6", "heartHands", "love heart"),
      s("1f495", "twoHearts", "love hearts"),
      s("1f496", "sparklingHeart", "love heart"),
      s("1f493", "beatingHeart", "love heart"),
      s("1f49e", "revolvingHearts", "love hearts"),
      s("1f498", "cupid", "love arrow heart"),
      s("1f48c", "loveLetter", "love mail"),
      s("2764_fe0f_200d_1f525", "heartOnFire", "love passion"),
      s("1f917", "hug", "hugging"),
      s("1fac2", "bigHug", "hugging people"),
      s("1f63b", "heartEyesCat", "love cat"),
      s("1f339", "rose", "flower love"),
      s("1f490", "bouquet", "flowers"),
      s("1f48b", "kiss", "lips"),
      s("1f494", "brokenHeart", "sad heartbreak"),
    ],
  },
  {
    id: "celebrate",
    icon: "1f973",
    stickers: [
      s("1f389", "partyPopper", "tada congratulations party"),
      s("1f973", "partyFace", "birthday party celebrate"),
      s("1f382", "birthdayCake", "happy birthday cake"),
      s("1f451", "crown", "king queen winner"),
      s("1f388", "balloon", "party"),
      s("1f381", "gift", "present"),
      s("1f38a", "confetti", "party"),
      s("1fa85", "pinata", "party"),
      s("1faa9", "discoBall", "dance party"),
      s("1f37e", "champagne", "bottle cheers"),
      s("1f942", "cheers", "glasses toast"),
      s("1f3c6", "trophy", "win champion"),
      s("1f947", "goldMedal", "first winner"),
      s("2728", "sparkles", "magic"),
      s("1fa94", "diya", "diwali lamp festival"),
      s("1f483", "dancing", "dance party"),
      s("1f929", "starStruck", "wow amazing"),
      s("1f393", "graduation", "graduate exam"),
    ],
  },
  {
    id: "feelings",
    icon: "1f60a",
    stickers: [
      s("1f60a", "blushing", "happy smile"),
      s("1f609", "wink", "wink"),
      s("1f607", "innocent", "angel halo"),
      s("1f92a", "silly", "crazy zany goofy"),
      s("1f622", "sad", "tear"),
      s("1f62d", "crying", "sob tears"),
      s("1f97a", "pleading", "puppy eyes please"),
      s("1f979", "touched", "holding back tears"),
      s("1f614", "pensive", "down"),
      s("1f621", "angry", "mad rage"),
      s("1f92c", "cursing", "swearing"),
      s("1f624", "huffing", "frustrated"),
      s("1f634", "sleeping", "zzz tired"),
      s("1f971", "yawning", "tired bored"),
      s("1f914", "thinking", "hmm"),
      s("1f630", "nervous", "anxious sweat"),
      s("1f605", "phew", "relief sweat"),
      s("1f633", "embarrassed", "flushed"),
      s("1fae0", "melting", "hot"),
      s("1f912", "sick", "ill fever"),
    ],
  },
  {
    id: "daily",
    icon: "1f44b",
    stickers: [
      s("1f44b", "hi", "hello bye wave"),
      s("1f31e", "goodMorning", "sun"),
      s("1f31b", "goodNight", "moon sleep"),
      s("2615", "coffee", "cafe"),
      s("1f375", "chai", "tea"),
      s("1f919", "callMe", "phone"),
      s("270c_fe0f", "peace", "victory"),
      s("1f91e", "fingersCrossed", "luck hope"),
      s("23f0", "wakeUp", "alarm"),
      s("23f3", "wait", "hourglass later"),
      s("1f697", "onMyWay", "car drive"),
      s("2708_fe0f", "flying", "plane travel trip"),
      s("1f3e0", "home", "house"),
      s("1f4bb", "working", "laptop work"),
      s("1f4da", "studying", "books exams"),
      s("1f37d_fe0f", "foodTime", "lunch dinner"),
      s("1f4ac", "letsTalk", "chat message"),
      s("1f327_fe0f", "rainy", "rain"),
      s("1f308", "rainbow", ""),
      s("1f680", "onIt", "rocket"),
    ],
  },
  {
    id: "animals",
    icon: "1f43c",
    stickers: [
      s("1f648", "seeNoEvil", "monkey oops"),
      s("1f415", "dog", "puppy"),
      s("1f639", "laughingCat", "cat"),
      s("1f43c", "panda", ""),
      s("1f98a", "fox", ""),
      s("1f43b", "bear", "teddy"),
      s("1f981", "lion", ""),
      s("1f438", "frog", ""),
      s("1f427", "penguin", ""),
      s("1f984", "unicorn", ""),
      s("1f98b", "butterfly", ""),
      s("1f9a5", "sloth", "lazy"),
      s("1f355", "pizza", ""),
      s("1f354", "burger", ""),
      s("1f369", "doughnut", "donut"),
      s("1f366", "iceCream", ""),
      s("1f9cb", "bubbleTea", "boba"),
      s("1f96d", "mango", "aam"),
      s("1f349", "watermelon", ""),
      s("1f37f", "popcorn", "movie"),
    ],
  },
];

export const ALL_PACK_STICKERS: PackSticker[] = STICKER_PACKS.flatMap((p) => p.stickers);

const BY_ID = new Map(ALL_PACK_STICKERS.map((st) => [st.id, st]));

// A sticker's emoji, from its id.
export function stickerGlyph(id: string): string {
  try {
    return id
      .split("_")
      .map((cp) => String.fromCodePoint(parseInt(cp, 16)))
      .join("");
  } catch {
    return "";
  }
}

// Variation selectors don't change which emoji it is: "❤" and "❤️" are the same sticker.
const bare = (glyph: string) => glyph.replace(/️/g, "");
const BY_GLYPH = new Map(ALL_PACK_STICKERS.map((st) => [bare(stickerGlyph(st.id)), st]));

export function packSticker(id: string | undefined): PackSticker | undefined {
  return id ? BY_ID.get(id) : undefined;
}

// The built-in sticker drawn as this emoji, for a sticker message from before the animated packs (meta.glyph).
function packStickerForGlyph(glyph: string | undefined): PackSticker | undefined {
  return glyph ? BY_GLYPH.get(bare(glyph.trim())) : undefined;
}

export function stickerSrc(id: string, still = false): string {
  return still ? `/stickers/still/${id}.webp` : `/stickers/${id}.webp`;
}

// The sticker a message shows: a built-in one by id (meta.sticker), one from before the packs by its emoji (meta.glyph),
// or a picture of the sender's own (meta.src, an encrypted upload; `anim` when it moves, `clip` when it is a looping clip).
// Null when it's none of those.
export type StickerLook = { kind: "pack"; sticker: PackSticker } | { kind: "plus"; sticker: PlusSticker } | { kind: "custom"; src: string; anim?: boolean; clip?: boolean } | { kind: "glyph"; glyph: string };

// Parley Plus's stickers (as WhatsApp Plus has premium packs): Boo, Parley's ghost, drawn in the app
// (components/parley/plus-sticker-art.tsx), not a picture file. A message carries only the id ("plus-hi"). Some play an effect
// over the whole chat the first time they are seen, for the person who sends and the people who get them alike; anyone can
// see them, only Plus can send them. `name` is the sticker's name key (media.sticker.name.<name>), the same as the emoji
// sticker of that feeling.
export type PlusEffect = "hearts" | "confetti" | "balloons" | "rain" | "stars" | "boo";
export interface PlusSticker {
  id: string;
  name: string;
  tags: string;
  effect?: PlusEffect;
}
export const PLUS_STICKER_PREFIX = "plus-";
export const PLUS_STICKERS: PlusSticker[] = [
  { id: "plus-hi", name: "hi", tags: "hello wave ghost boo" },
  { id: "plus-laughing", name: "laughing", tags: "lol haha ghost boo" },
  { id: "plus-inLove", name: "inLove", tags: "love hearts ghost boo", effect: "hearts" },
  { id: "plus-hug", name: "hug", tags: "love heart ghost boo", effect: "hearts" },
  { id: "plus-partyFace", name: "partyFace", tags: "party birthday celebrate ghost boo", effect: "confetti" },
  { id: "plus-balloon", name: "balloon", tags: "party birthday float ghost boo", effect: "balloons" },
  { id: "plus-crying", name: "crying", tags: "sad tears ghost boo", effect: "rain" },
  { id: "plus-sleeping", name: "sleeping", tags: "night tired zzz ghost boo" },
  { id: "plus-thumbsUp", name: "thumbsUp", tags: "yes ok good like ghost boo" },
  { id: "plus-starStruck", name: "starStruck", tags: "wow amazing stars ghost boo", effect: "stars" },
  { id: "plus-shocked", name: "shocked", tags: "scared boo omg ghost", effect: "boo" },
  { id: "plus-cool", name: "cool", tags: "sunglasses chill ghost boo" },
];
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
  // A built-in id this version doesn't ship still names its emoji.
  const glyph = meta.glyph || (meta.sticker && /^[0-9a-f]{2,6}(?:_[0-9a-f]{2,6}){0,7}$/.test(meta.sticker) ? stickerGlyph(meta.sticker) : "");
  return glyph ? { kind: "glyph", glyph } : null;
}
