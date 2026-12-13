// Parley Plus's pictures: each ringtone's cover and each benefit's, drawn in 2D (with ChatGPT's image model; the sheets
// are in design/plus-art/) in two frames each, and moved as a sticker is (sticker-sprite.tsx): the frames swap, and the
// picture sways, floats or bounces over them. Each one's still is its first frame, for reduced motion and while it loads.
//
//   public/ringtones/<id>.webp, still/<id>.webp   the covers, 320 px frames (the cover's colour is COVER_BG, ringtone-name.ts)
//   public/plus-art/<id>.webp, still/<id>.webp    the benefits, 448 px frames

import type { RingtoneName } from "@/lib/ringtones";
import type { StickerMotion } from "@/lib/stickers";
import type { SpriteArt } from "./sticker-sprite";

// Slower than a sticker: a picture to look at, not a reaction.
// Held on its first frame (sticker-sprite.tsx, `hold`): the two drawn frames swapping read as choppy, low-frame animation.
// The picture moves by its motion alone, slowly; a bounce is a float here (a bounce a beat looked busy on a still).
const art = (dir: string, id: string, motion: StickerMotion): SpriteArt => ({ key: `${dir}-${id}`, src: `/${dir}/${id}.webp`, still: `/${dir}/still/${id}.webp`, frames: 2, motion: motion === "bounce" ? "float" : motion, beat: 1500, hold: true });

// "yours" is the tile that makes a ringtone from a video or a song.
export const COVER_ART: Record<RingtoneName | "yours", SpriteArt> = {
  classic: art("ringtones", "classic", "sway"),
  marimba: art("ringtones", "marimba", "bounce"),
  harbour: art("ringtones", "harbour", "sway"),
  orbit: art("ringtones", "orbit", "float"),
  pebbles: art("ringtones", "pebbles", "breathe"),
  lantern: art("ringtones", "lantern", "sway"),
  parade: art("ringtones", "parade", "bounce"),
  kite: art("ringtones", "kite", "float"),
  carnival: art("ringtones", "carnival", "breathe"),
  murmur: art("ringtones", "murmur", "float"),
  clockwork: art("ringtones", "clockwork", "nod"),
  yours: art("ringtones", "yours", "pulse"),
};

export type PicturedPerk = "colours" | "lists" | "pins" | "looks" | "wallpapers" | "bubbles" | "portrait" | "moving" | "gift";
export const PERK_ART: Record<PicturedPerk, SpriteArt> = {
  colours: art("plus-art", "colours", "pulse"),
  lists: art("plus-art", "lists", "float"),
  pins: art("plus-art", "pins", "bounce"),
  looks: art("plus-art", "looks", "pulse"),
  wallpapers: art("plus-art", "wallpapers", "float"),
  bubbles: art("plus-art", "bubbles", "bounce"),
  portrait: art("plus-art", "portrait", "float"),
  moving: art("plus-art", "moving", "pulse"),
  gift: art("plus-art", "gift", "bounce"),
};
