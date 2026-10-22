# Stickers

The built-in sticker packs are Google's **Noto Animated Emoji**, from the Noto Emoji project
(https://googlefonts.github.io/noto-emoji-animation/), used under the **Creative Commons Attribution 4.0 International
licence** (CC BY 4.0, https://creativecommons.org/licenses/by/4.0/). Copyright Google LLC.

Changes made for Parley: each animation was downloaded once as the 512 px animated WebP Google publishes, scaled to
256 by 256, reduced to every second frame of the original (every third for the longer animations), re-encoded as an
animated WebP, and its first frame saved as a still. The pictures themselves are not otherwise altered.
`scripts/stickers.mjs` makes them from the list in `lib/stickers.ts`; the app serves them itself and never fetches
anything from Google.

| Files | What |
| --- | --- |
| `<id>.webp` | The animation, 256 by 256, looping, on a transparent ground |
| `still/<id>.webp` | Its first frame |

`<id>` is the emoji's Unicode code points in lowercase hexadecimal, joined with `_` (`1f602`, `2764_fe0f`), as Noto
names them.

The app credits the stickers at the foot of the Stickers tab as well.
