// The pictures a camera sends: three layers, smallest to largest, each a separate encoding of the same camera (a quarter, a
// half and the full size of the 1280 by 720 picture these calls ask for, see cameraVideo in call-media.ts). Through the media
// server, each person gets the layer that fills their tile for that person, and the sender only encodes the layers someone
// receives. A mesh call sends its connections the one layer that fits the call.
export const VIDEO_LAYERS = [
  { scaleResolutionDownBy: 4, maxBitrate: 150_000 },
  { scaleResolutionDownBy: 2, maxBitrate: 500_000 },
  { scaleResolutionDownBy: 1, maxBitrate: 1_500_000 },
];

// "Use less data": the most each layer sends.
export const LESS_LAYER_BPS = [60_000, 150_000, 300_000];

// The long edge of each layer's picture, in pixels, for a 1280 by 720 camera.
const LAYER_EDGES = [320, 640, 1280];

// A layer this much smaller than the tile still looks sharp enough (the browser scales it up the rest of the way).
const UPSCALE = 0.75;

// The layer for a picture before its tile is measured (or with no tile, the call minimised), when `others` people besides
// this one are in the call: a small call shows each picture large, a crowded one shows them small. A shared screen is read
// as text, so it always gets the largest layer.
export function layerFor(others: number, screen: boolean): number {
  if (screen || others <= 2) return 2;
  if (others <= 5) return 1;
  return 0;
}

// How a tile shows a picture: its size in CSS pixels, the picture's width over its height, and whether it fills the tile
// (cropping the edges) or fits inside it. `visible` is whether any of it is on screen.
export interface TileSize {
  width: number;
  height: number;
  aspect: number;
  fit: "cover" | "contain";
  visible: boolean;
}

// The smallest layer that fills a tile, at `density` device pixels per CSS pixel: how many pixels of the picture's long edge
// the tile shows, against each layer's long edge.
export function layerForTile(tile: TileSize, density: number): number {
  const aspect = tile.aspect > 0 ? tile.aspect : 16 / 9;
  // The picture's scale in the tile, taking its height as 1: filling the tile, or fitting inside it.
  const scale = tile.fit === "cover" ? Math.max(tile.width / aspect, tile.height) : Math.min(tile.width / aspect, tile.height);
  const edge = Math.max(aspect, 1) * scale * density;
  const layer = LAYER_EDGES.findIndex((e) => e >= edge * UPSCALE);
  return layer === -1 ? LAYER_EDGES.length - 1 : layer;
}
