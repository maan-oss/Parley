// Collages for status updates: two to six photos laid out on one picture, made in the browser and shared as one photo update
// (sealed like any other). A layout is a list of cells, each a rectangle in fractions of the picture, which is the shape of the
// status card (9:16). Each photo fills its cell as a cover crop that can be zoomed and moved (CellCrop). No runtime imports, so
// the unit checks (e2e/status-rules.mjs) can run it on its own. The counts it has layouts for are COLLAGE_MIN to COLLAGE_MAX
// (lib/status.ts).

export interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type CollageLayoutId = "2-cols" | "2-rows" | "3-top" | "3-rows" | "3-side" | "4-grid" | "4-top" | "4-rows" | "5-split" | "5-top" | "6-grid" | "6-tall";

export interface CollageLayout {
  id: CollageLayoutId;
  cells: Cell[];
}

// How a photo sits in its cell: zoom (1 fills the cell exactly, cropping what doesn't fit) and where the crop is, from -1 (the
// photo's start edge) to 1 (its far edge) on each side, 0 being the middle.
export interface CellCrop {
  zoom: number;
  ox: number;
  oy: number;
}

export const CROP_START: CellCrop = { zoom: 1, ox: 0, oy: 0 };
export const CROP_MAX_ZOOM = 4;

// The picture a collage is made at: the status card's shape, at the width a photo update goes up at.
export const COLLAGE_W = 1080;
export const COLLAGE_H = 1920;
// The space between photos and around them, and the rounding of each photo, in the picture's pixels.
export const COLLAGE_GAP = 12;
export const COLLAGE_RADIUS = 22;
export const COLLAGE_BACKGROUND = "#0d0d0c";

const third = 1 / 3;
const rows = (n: number): Cell[] => Array.from({ length: n }, (_, i) => ({ x: 0, y: i / n, w: 1, h: 1 / n }));
const grid = (cols: number, rowCount: number): Cell[] =>
  Array.from({ length: cols * rowCount }, (_, i) => ({ x: (i % cols) / cols, y: Math.floor(i / cols) / rowCount, w: 1 / cols, h: 1 / rowCount }));

// The layouts for each number of photos, the first being the one a collage starts with.
export const COLLAGE_LAYOUTS: Record<number, CollageLayout[]> = {
  2: [
    { id: "2-cols", cells: grid(2, 1) },
    { id: "2-rows", cells: rows(2) },
  ],
  3: [
    { id: "3-top", cells: [{ x: 0, y: 0, w: 1, h: 0.5 }, { x: 0, y: 0.5, w: 0.5, h: 0.5 }, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }] },
    { id: "3-rows", cells: rows(3) },
    { id: "3-side", cells: [{ x: 0, y: 0, w: 0.5, h: 1 }, { x: 0.5, y: 0, w: 0.5, h: 0.5 }, { x: 0.5, y: 0.5, w: 0.5, h: 0.5 }] },
  ],
  4: [
    { id: "4-grid", cells: grid(2, 2) },
    { id: "4-top", cells: [{ x: 0, y: 0, w: 1, h: 0.55 }, ...[0, 1, 2].map((i) => ({ x: i * third, y: 0.55, w: third, h: 0.45 }))] },
    { id: "4-rows", cells: rows(4) },
  ],
  5: [
    { id: "5-split", cells: [...grid(2, 1).map((c) => ({ ...c, h: 0.5 })), ...[0, 1, 2].map((i) => ({ x: i * third, y: 0.5, w: third, h: 0.5 }))] },
    { id: "5-top", cells: [{ x: 0, y: 0, w: 1, h: 0.4 }, ...grid(2, 2).map((c) => ({ ...c, y: 0.4 + c.y * 0.6, h: c.h * 0.6 }))] },
  ],
  6: [
    { id: "6-grid", cells: grid(2, 3) },
    { id: "6-tall", cells: grid(3, 2) },
  ],
};

// The layouts for n photos; none for fewer than two, and six's for more than six.
export function layoutsFor(n: number): CollageLayout[] {
  if (n < 2) return [];
  return COLLAGE_LAYOUTS[Math.min(6, n)] ?? [];
}

export function layoutById(n: number, id: string): CollageLayout | undefined {
  const list = layoutsFor(n);
  return list.find((l) => l.id === id) ?? list[0];
}

// A cell's rectangle in some box (the picture, or the card on screen), with the gap taken off: half a gap on each inner side,
// and a whole gap at the box's edges, so every space reads the same.
export function cellRect(cell: Cell, boxW: number, boxH: number, gap: number): { x: number; y: number; w: number; h: number } {
  const edge = (v: number) => v < 1e-6 || v > 1 - 1e-6;
  const x0 = cell.x * boxW + (edge(cell.x) ? gap : gap / 2);
  const y0 = cell.y * boxH + (edge(cell.y) ? gap : gap / 2);
  const x1 = (cell.x + cell.w) * boxW - (edge(cell.x + cell.w) ? gap : gap / 2);
  const y1 = (cell.y + cell.h) * boxH - (edge(cell.y + cell.h) ? gap : gap / 2);
  return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
}

// Where a photo of iw × ih is drawn to fill a cell of cw × ch with this crop: its size, and its top-left corner relative to the
// cell's (zero or negative: the photo always covers the cell).
export function placeInCell(iw: number, ih: number, cw: number, ch: number, crop: CellCrop): { x: number; y: number; w: number; h: number } {
  const scale = Math.max(cw / iw, ch / ih) * Math.max(1, crop.zoom);
  const w = iw * scale;
  const h = ih * scale;
  const slackX = w - cw;
  const slackY = h - ch;
  return { x: -slackX * ((clampUnit(crop.ox) + 1) / 2), y: -slackY * ((clampUnit(crop.oy) + 1) / 2), w, h };
}

const clampUnit = (v: number) => Math.max(-1, Math.min(1, Number.isFinite(v) ? v : 0));

// A crop moved by dx, dy pixels on screen (in a cell of cw × ch showing a photo of iw × ih): the photo follows the finger.
export function panCrop(crop: CellCrop, dx: number, dy: number, iw: number, ih: number, cw: number, ch: number): CellCrop {
  const p = placeInCell(iw, ih, cw, ch, crop);
  const slackX = p.w - cw;
  const slackY = p.h - ch;
  return {
    zoom: crop.zoom,
    ox: slackX > 0.5 ? clampUnit(crop.ox - (2 * dx) / slackX) : 0,
    oy: slackY > 0.5 ? clampUnit(crop.oy - (2 * dy) / slackY) : 0,
  };
}

export function zoomCrop(crop: CellCrop, zoom: number): CellCrop {
  return { ...crop, zoom: Math.max(1, Math.min(CROP_MAX_ZOOM, zoom)) };
}

// Draws the collage onto a canvas the picture's size. Each photo is clipped to its rounded cell.
export function drawCollage(
  ctx: CanvasRenderingContext2D,
  layout: CollageLayout,
  photos: { image: CanvasImageSource; w: number; h: number }[],
  crops: CellCrop[],
  size: { w: number; h: number } = { w: COLLAGE_W, h: COLLAGE_H },
) {
  const scale = size.w / COLLAGE_W;
  const gap = COLLAGE_GAP * scale;
  const radius = COLLAGE_RADIUS * scale;
  ctx.fillStyle = COLLAGE_BACKGROUND;
  ctx.fillRect(0, 0, size.w, size.h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  layout.cells.forEach((cell, i) => {
    const photo = photos[i];
    if (!photo) return;
    const r = cellRect(cell, size.w, size.h, gap);
    const at = placeInCell(photo.w, photo.h, r.w, r.h, crops[i] ?? CROP_START);
    ctx.save();
    ctx.beginPath();
    if (typeof ctx.roundRect === "function") ctx.roundRect(r.x, r.y, r.w, r.h, radius);
    else ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    ctx.drawImage(photo.image, r.x + at.x, r.y + at.y, at.w, at.h);
    ctx.restore();
  });
}
