# Photos of me: how it finds people, and how well

A guest takes one selfie and the album shows the photos they are in. It all runs on their device: this crate in the phone app and, as
WebAssembly, on the website (`scripts/face-build.sh`). The selfie is read into 128 numbers and let go; only one's own face is ever kept, on
that device, and Forget my face or signing out removes it. The server is asked for photos (sealed, as ever) and nothing else.

- **Finding faces:** YuNet (MIT). **Telling them apart:** SFace (Apache 2.0). Both from OpenCV's model zoo, made into
  `public/face/match-1/faces.bin` (9.8 MB, about 8 MB to fetch, once) by `scripts/face-model.py`. The engine is 88 KB on the website.
- **Sorting:** the photos most like the selfie are taken first; what they have in common then finds the harder ones; the unsure are asked
  about ("Is this you?").
- **Smaller copies:** each photo added also carries a sealed 1024-pixel copy, so looking through 400 photos fetches some 40 MB, not
  hundreds. Photos added by older versions have none and are fetched whole.

Measured with `examples/measure.rs` on public photo sets, 300 made-up albums each, one selfie, up to eight photos a guest:

| Photos | Guests | Finds by itself | With "Is this you?" | Of those shown, right |
|---|---|---|---|---|
| News photos (LFW) | 60 | 98.4% | 98.7% | 98.9% |
| News photos (LFW) | 200 | 98.6% | 98.8% | 96.7% |
| Indian film actors (tiny, old, heavily edited crops) | 60 | 86.7% | 92.5% | 97.7% |

It has not been measured on real wedding albums, on children, or for how it does by skin tone, age or gender. The same photos read on an
emulated phone chip (arm64) and on a computer give the same numbers.
