# Parley's stickers

Parley's own characters, drawn for Parley: four free packs (Mochi the kitten, Capy the capybara, Pip the songbird and
Chai the clay tea cup) and Parley Plus's (Ziggy the baby dragon). They replace Google's Noto emoji stickers.

`sheets/` holds the drawn sheets, one per line of `cuts.txt`. Each was drawn with ChatGPT's image model as a 1536 x 1024
picture on a transparent ground, a grid of 3 columns by 2 rows:

- the free packs: each column is one sticker, row 1 its first frame and row 2 its second
- Plus: the whole sheet is one sticker, its six cells six frames of one smooth loop in reading order (`grid`), played
  straight through at eight frames a second with no motion laid over them

`slice.py` cuts a sheet into the app's files, in `public/stickers/`:

- `<id>.webp`, the frames side by side, 384 px each, the sprite the app steps through
- `still/<id>.webp`, the first frame, 256 px, for the panel, previews and reduced motion

It lines a sticker's frames up on the character (the bottom of its body; `:fit` lines them up on its middle at one size,
for Ziggy's balloon, who floats), so nothing jumps as they swap. The motion each one plays over its frames, and the
emoji it stands for, are in `lib/stickers.ts`; the motions themselves are in `app/globals.css` (`.stk-m-*`).

Each Plus sticker also has its frames at 512 px in `public/stickers/big/`, for its moment in the middle of the screen
(`components/parley/plus-moment.ts`): the same cut with `SIDE=512`, the strips copied there.

To cut them again (Python 3 with Pillow, NumPy and SciPy), for each line of `cuts.txt`:

    python3 slice.py <the sheet as a PNG> <layout> public/stickers <ids...>
