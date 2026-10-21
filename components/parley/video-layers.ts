// The pictures a camera sends: three layers, smallest to largest, each a separate encoding of the same camera. Where the
// media server forwards them, each person gets the layer that fits how big their picture is shown. A mesh call sends its
// connections the one layer that fits the call. Either way, the bigger the call, the less each picture is sent.
export const VIDEO_LAYERS = [
  { scaleResolutionDownBy: 4, maxBitrate: 150_000 },
  { scaleResolutionDownBy: 2, maxBitrate: 500_000 },
  { scaleResolutionDownBy: 1, maxBitrate: 1_500_000 },
];

// "Use less data": the most each layer sends.
export const LESS_LAYER_BPS = [60_000, 150_000, 300_000];

// The layer for a picture, when `others` people besides this one are in the call. A small call shows each picture large, a
// crowded one shows them small. A shared screen is read as text, so it always gets the largest layer.
export function layerFor(others: number, screen: boolean): number {
  if (screen || others <= 2) return 2;
  if (others <= 5) return 1;
  return 0;
}
