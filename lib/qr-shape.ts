import QRCode from "qrcode";

// The shape of a QR code drawn soft: one path, in module units (the code is `size` modules across, from 0,0), for every
// dark part, so it can be filled with any colour or gradient, used as a mask, or drawn on a canvas (Path2D takes it).
//
// - A dark module is a square with its corners rounded, except a corner that a dark neighbour above, below or beside it
//   meets: that corner stays square, so a run of dark modules reads as one soft shape rather than a row of dots.
// - Where three dark modules wrap round a light one's corner (beside, above and the diagonal between), the light corner gets
//   a small inward curve, so the inside of an L is soft too.
// - The three finder marks are drawn whole: a rounded ring with a rounded dot inside it.
// - `hole`: an odd number of modules left clear in the middle (about a fifth of the code across) for a picture or a
//   mark; the code's error correction (level Q, a quarter of it) restores what it covers. With `disc`, a round disc filling
//   that space is part of the shape, to put a mark on.
// A long value (45 modules or more, version 7 and up) has an alignment mark in the middle, so it keeps the middle clear of
// nothing: no hole.
export type QrShape = { size: number; path: string; hole: number; h0: number; cells: [number, number][] };

const R = 1 / 2; // a dark module's round corner: a lone module is a dot, a run has round ends
const F = 0.32; // a light corner's inward curve
const n3 = (v: number) => +v.toFixed(3);

export function qrShape(value: string, { hole: wantHole = false, disc = false }: { hole?: boolean; disc?: boolean } = {}): QrShape | null {
  let m: { size: number; data: Uint8Array };
  try {
    m = QRCode.create(value, { errorCorrectionLevel: "Q" }).modules;
  } catch {
    return null;
  }
  const size = m.size;
  let hole = 0;
  if (wantHole && size < 45) {
    hole = Math.min(17, Math.round(size * 0.22));
    if (hole % 2 === 0) hole += 1;
  }
  const h0 = Math.floor((size - hole) / 2);
  const h1 = h0 + hole;
  const inFinder = (x: number, y: number) => (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
  const blocked = (x: number, y: number) => inFinder(x, y) || (hole > 0 && x >= h0 && x < h1 && y >= h0 && y < h1);
  const dark = (x: number, y: number) => x >= 0 && y >= 0 && x < size && y < size && !!m.data[y * size + x] && !blocked(x, y);

  const parts: string[] = [];
  // Every dark module (the finder marks' included), for an effect that breaks the code into its pieces.
  const cells: [number, number][] = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (m.data[y * size + x] && !(hole > 0 && x >= h0 && x < h1 && y >= h0 && y < h1)) cells.push([x, y]);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (blocked(x, y)) continue;
      if (dark(x, y)) {
        const up = dark(x, y - 1);
        const down = dark(x, y + 1);
        const left = dark(x - 1, y);
        const right = dark(x + 1, y);
        const tl = up || left ? 0 : R;
        const tr = up || right ? 0 : R;
        const br = down || right ? 0 : R;
        const bl = down || left ? 0 : R;
        if (!tl && !tr && !br && !bl) {
          parts.push(`M${x} ${y}h1v1h-1z`);
          continue;
        }
        // Clockwise from the top edge; each round corner an arc of its own radius.
        let d = `M${n3(x + tl)} ${y}H${n3(x + 1 - tr)}`;
        if (tr) d += `A${n3(tr)} ${n3(tr)} 0 0 1 ${x + 1} ${n3(y + tr)}`;
        d += `V${n3(y + 1 - br)}`;
        if (br) d += `A${n3(br)} ${n3(br)} 0 0 1 ${n3(x + 1 - br)} ${y + 1}`;
        d += `H${n3(x + bl)}`;
        if (bl) d += `A${n3(bl)} ${n3(bl)} 0 0 1 ${x} ${n3(y + 1 - bl)}`;
        d += `V${n3(y + tl)}`;
        if (tl) d += `A${n3(tl)} ${n3(tl)} 0 0 1 ${n3(x + tl)} ${y}`;
        parts.push(`${d}z`);
      } else {
        // A light module's corners held in by three dark ones: a small curved fill in that corner (each drawn the same way
        // round as the modules, so the path's parts add up rather than cut each other out).
        const f = n3(F);
        if (dark(x - 1, y) && dark(x, y - 1) && dark(x - 1, y - 1)) parts.push(`M${x} ${y}H${n3(x + F)}A${f} ${f} 0 0 0 ${x} ${n3(y + F)}z`);
        if (dark(x + 1, y) && dark(x, y - 1) && dark(x + 1, y - 1)) parts.push(`M${x + 1} ${y}V${n3(y + F)}A${f} ${f} 0 0 0 ${n3(x + 1 - F)} ${y}z`);
        if (dark(x + 1, y) && dark(x, y + 1) && dark(x + 1, y + 1)) parts.push(`M${x + 1} ${y + 1}H${n3(x + 1 - F)}A${f} ${f} 0 0 0 ${x + 1} ${n3(y + 1 - F)}z`);
        if (dark(x - 1, y) && dark(x, y + 1) && dark(x - 1, y + 1)) parts.push(`M${x} ${y + 1}V${n3(y + 1 - F)}A${f} ${f} 0 0 0 ${n3(x + F)} ${y + 1}z`);
      }
    }
  }
  // The finder marks: a ring (its outside clockwise, its inside the other way round, so the inside stays open) and a dot.
  for (const [ox, oy] of [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]) {
    parts.push(roundRect(ox, oy, 7, 2.6, true), roundRect(ox + 1, oy + 1, 5, 1.7, false), roundRect(ox + 2, oy + 2, 3, 1.15, true));
  }
  if (hole && disc) {
    const c = size / 2;
    const r = (hole - 1.4) / 2;
    parts.push(`M${n3(c - r)} ${n3(c)}A${n3(r)} ${n3(r)} 0 1 1 ${n3(c + r)} ${n3(c)}A${n3(r)} ${n3(r)} 0 1 1 ${n3(c - r)} ${n3(c)}z`);
  }
  return { size, path: parts.join(""), hole, h0, cells };
}

function roundRect(x: number, y: number, s: number, r: number, clockwise: boolean): string {
  if (clockwise) {
    return `M${x + r} ${y}H${x + s - r}A${r} ${r} 0 0 1 ${x + s} ${y + r}V${y + s - r}A${r} ${r} 0 0 1 ${x + s - r} ${y + s}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + s - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}z`;
  }
  return `M${x + r} ${y}A${r} ${r} 0 0 0 ${x} ${y + r}V${y + s - r}A${r} ${r} 0 0 0 ${x + r} ${y + s}H${x + s - r}A${r} ${r} 0 0 0 ${x + s} ${y + s - r}V${y + r}A${r} ${r} 0 0 0 ${x + s - r} ${y}z`;
}

// The shape as an SVG picture, `size` units across, filled black: for a CSS mask.
export function qrMaskUrl(shape: QrShape): string {
  // Only the characters a data address can't carry as they are are escaped (as lib/look.ts does), which keeps it half the size.
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${shape.size} ${shape.size}'><path d='${shape.path}'/></svg>`;
  return `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E")}")`;
}
