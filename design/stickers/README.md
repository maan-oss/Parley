# Parley's stickers

Parley's own characters, drawn for Parley: eight free packs (Mochi the kitten, Capy the capybara, Pip the songbird and
Chai the clay tea cup, nine stickers each; Biscuit the puppy, Boo the ghost, Waddle the penguin and Avo the avocado,
twelve each, drawn in Figma's image generator on 2 January 2027) and Parley Plus's three sets (Ziggy the baby dragon, Bao the red panda and Kiko
the koala, twelve each, the same twelve faces in every set).

Every sticker is sixteen frames drawn as one loop, played at twelve frames a second with nothing laid over them. The loop
starts and ends on the sticker's drawn pose, so it never jumps as it goes round, and the still (its first frame) is that
pose too.

## How they are made

1. **The drawing.** `sheets/` holds the drawn sheets, two per character (`<name>-a`, `<name>-b`). Each was drawn with
   ChatGPT's image model as a 1536 x 1024 picture on a transparent ground, a grid of 3 columns by 2 rows, one sticker a
   cell (a `-b` sheet of a free pack fills only its top row). They are drawn without any effects (no tears, hearts, Z's,
   lines or sparkles) and at one size and baseline, so every sticker of a character matches.
2. **The cut.** `rig/cut.py` cuts a sheet into its stickers, each on a 1024 px working canvas at the same scale and with
   its feet on the same line, so all of a character's stickers stand the same way (`base/<character>-<id>.png`).
3. **The motion.** `rig/specs.py` says, for each sticker, where its parts are on that canvas (eyes, mouth, neck, a
   waving arm, a held prop) and how it moves; `rig/moves.py` moves it, frame by frame: the whole body (a bounce with its
   squash, a sway, a breath, a jolt), parts of it by soft local warps (an arm that waves, a mouth that opens, eyes that
   swell, a prop that tips), and the effects drawn over and behind it in the stickers' own style, a white die-cut edge and
   a dark line round each (tears that stream and drop, hearts, Z's, confetti, steam, a sun, a moon, rings, notes).
   `rig/anim.py` holds the drawing: the canvas, the warps and the effects' shapes. Every motion is at rest at the start of
   the loop and comes back to it at the end.
4. **The files.** `rig/run.py` renders the frames; `rig/export.py` writes the app's files, in `public/stickers/`:
   - `<id>.webp`, the sixteen frames side by side, 320 px each, the sprite the app steps through
   - `still/<id>.webp`, the first frame, 256 px, for the panel, previews and reduced motion
   - `big/<id>.webp`, a Plus sticker's frames at 448 px, for its moment in the middle of the screen
     (`components/parley/plus-moment.ts`)

The app's ids are the free packs' `<character>-<name>` as here; Plus's are `plus-<name>` for Ziggy (the first set, whose
ids came first), `plus-bao-<name>` and `plus-kiko-<name>`. The emoji each stands for, and each Plus set's ground, are in
`lib/stickers.ts`.

## Doing it again

Python 3 with Pillow, NumPy, SciPy and pycairo. From a working folder with `base/`, `out/` and `preview/` in it:

    python3 rig/cut.py sheets/ziggy-a.webp ziggy hi laughing inLove hug crying sleeping
    python3 rig/run.py ziggy-hi ziggy-laughing ...           # out/, and preview/<id>.gif to look at
    python3 rig/review.py check.png ziggy-hi ziggy-laughing  # every other frame of each, side by side
    python3 rig/export.py <the repository>

`cut.py` takes the ids in the sheet's reading order. `zgrid.py` draws a grid with the canvas's coordinates over a few
stickers, for reading where a part is when a new sticker's spec is written.
