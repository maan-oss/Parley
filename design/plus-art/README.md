# Parley Plus's pictures

Everything Parley Plus shows as a picture, drawn in 2D with ChatGPT's image model. Nothing here is 3D.

- `sheets/covers-*` and `sheets/perks-*`: the ringtone covers and the benefit pictures, each sheet 3 pictures by 2 frames
  (each column one picture, row 1 its first frame, row 2 its second), on a transparent ground. `cuts.txt` says which is
  which. They are cut with `design/stickers/slice.py`, as the stickers are:

      SIDE=320 STILL=200 python3 design/stickers/slice.py <sheet as PNG> cols public/ringtones <ids...>
      SIDE=448 STILL=280 python3 design/stickers/slice.py <sheet as PNG> cols public/plus-art <ids...>

  The app moves them as it moves a sticker: the frames swap and the picture sways, floats or bounces over them
  (`components/parley/plus-art.ts`). A cover sits on its own colour (`COVER_BG`, `components/parley/ringtone-name.ts`).
- `sheets/icons-*` and `icons/<id>.webp`: the painted backgrounds of the app icons, cut from the sheets (each a 512 px
  square). `node scripts/plus-icons.mjs` puts the vector Parley mark on each and writes `public/plus-icons/`.
