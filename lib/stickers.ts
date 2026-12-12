// The built-in stickers: Parley's own characters, drawn for Parley, in four free packs and Parley Plus's (lib/billing-rules
// gates sending those). Each is a few frames drawn by hand and a motion the app plays over them (StickerArt in
// components/parley/sticker-art.tsx), served by Parley itself from public/stickers/:
//
//   /stickers/<id>.webp        the frames side by side, 384 px each: the sprite the app steps through
//   /stickers/still/<id>.webp  the first frame, 256 px: the panel before a sticker plays, previews, reduced motion
//
// design/stickers/ has the drawn sheets and slice.py, which cuts them into those files.
//
// A sticker's id is "<character>-<name>" ("mochi-hi"; Plus's are "plus-<name>"). A message carries only that id
// (meta.sticker), never the picture, so it stays a few bytes. `glyph` is the emoji it means, as code points: the chat
// export writes it, and a message from before these packs (one of Google's emoji stickers, by its code points, or older, by
// its emoji) shows as the sticker that means the same, or as the emoji itself, large.
//
// `name` is the sticker's key in the media namespace (media.sticker.name.<name>); `tags` are more English words the
// sticker search matches, besides its name in the reader's language. `frames` is how many it has; `motion` how it moves
// (app/globals.css, .stk-m-*).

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

export type StickerPackId = "mochi" | "capy" | "pip" | "chai";

interface StickerPack {
  id: StickerPackId;
  // The character's name: the pack's name everywhere, the same in every language.
  title: string;
  // The sticker that stands for the pack on the panel's bar.
  icon: string;
  stickers: PackSticker[];
}

const s = (pack: string, name: string, glyph: string, motion: StickerMotion, tags = "", frames = 2): PackSticker => ({ id: `${pack}-${name}`, name, tags, glyph, frames, motion });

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

export function stickerSrc(id: string, still = false): string {
  return still ? `/stickers/still/${id}.webp` : `/stickers/${id}.webp`;
}

// The sticker a message shows: a built-in one by id (meta.sticker), one from before the packs by its emoji (meta.glyph),
// or a picture of the sender's own (meta.src, an encrypted upload; `anim` when it moves, `clip` when it is a looping clip).
// Null when it's none of those.
export type StickerLook = { kind: "pack"; sticker: PackSticker } | { kind: "plus"; sticker: PlusSticker } | { kind: "custom"; src: string; anim?: boolean; clip?: boolean } | { kind: "glyph"; glyph: string };

// Parley Plus's stickers (as WhatsApp Plus has premium packs): Ziggy, a baby dragon, each drawn as a six-frame loop where the
// free packs have two frames and a motion laid over them. A message carries only the id ("plus-hi"). Every one has a moment of its own (components/parley/plus-moment.ts):
// the sticker leaves its place, grows to fill the middle of the screen and plays over the whole chat (hearts, confetti, a
// night sky), then goes back. It plays the first time the sticker is seen, for the person who sends it and the people who
// get it alike, and again on a tap. Anyone can see them, only Plus can send them.
export type PlusSticker = PackSticker;
export const PLUS_STICKER_PREFIX = "plus-";
const p = (name: string, glyph: string, motion: StickerMotion, tags: string): PlusSticker => s("plus", name, glyph, motion, `${tags} dragon ziggy`, 6);
export const PLUS_STICKERS: PlusSticker[] = [
  p("hi", "1f44b", "sway", "hello wave"),
  p("laughing", "1f602", "bounce", "lol haha"),
  p("inLove", "1f970", "pulse", "love hearts"),
  p("hug", "1f917", "squeeze", "love heart"),
  p("partyFace", "1f973", "hop", "party birthday celebrate"),
  p("balloon", "1f388", "float", "party birthday float"),
  p("crying", "1f62d", "shake", "sad tears"),
  p("sleeping", "1f634", "breathe", "night tired zzz"),
  p("thumbsUp", "1f44d", "nod", "yes ok good like"),
  p("starStruck", "1f929", "pulse", "wow amazing stars"),
  p("shocked", "1f631", "shake", "scared omg"),
  p("cool", "1f60e", "nod", "sunglasses chill"),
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
  // An old id with no sticker of its meaning still names its emoji.
  const glyph = meta.glyph || (meta.sticker && OLD_ID.test(meta.sticker) ? stickerGlyph(meta.sticker) : "");
  return glyph ? { kind: "glyph", glyph } : null;
}
