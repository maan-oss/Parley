// The document scanner's picture work, all in the browser: finding the page in a camera frame, straightening it out of its
// perspective, cleaning it up to look like a scan, and putting the pages in a PDF. Nothing leaves the device until the PDF is
// sent, sealed like any other file.

export type Point = { x: number; y: number };
// The page's corners, clockwise from the top left, in the frame's pixels.
export type Quad = [Point, Point, Point, Point];
export type ScanFilter = "document" | "color" | "gray";

// ----- Finding the page -----

// Small enough to look at every frame of the camera; big enough to place corners within a few pixels of the full picture.
const DETECT_WIDTH = 240;

function otsu(hist: Uint32Array, total: number): number {
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sumB = 0;
  let wB = 0;
  let best = 0;
  let threshold = 127;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > best) {
      best = between;
      threshold = t;
    }
  }
  return threshold;
}

// Where the page is in a picture, or null when no page-like shape stands out. A page is the largest bright region that isn't
// touching most of the picture's edge: the picture is shrunk, blurred, split into light and dark (Otsu), and the largest light
// region's extreme points are its corners. Works for paper on a darker table, which is how almost everyone scans.
export function findPage(source: CanvasImageSource, width: number, height: number, scratch?: HTMLCanvasElement): Quad | null {
  if (!width || !height) return null;
  const w = DETECT_WIDTH;
  const h = Math.max(1, Math.round((height / width) * w));
  const canvas = scratch ?? document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.filter = "blur(2px)";
  ctx.drawImage(source, 0, 0, w, h);
  ctx.filter = "none";
  const data = ctx.getImageData(0, 0, w, h).data;
  const gray = new Uint8Array(w * h);
  const hist = new Uint32Array(256);
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    const v = (data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) >> 8;
    gray[i] = v;
    hist[v]++;
  }
  const t = otsu(hist, gray.length);
  // The largest connected light region (4-neighbours), found with a stack.
  const label = new Int32Array(w * h).fill(-1);
  const stack = new Int32Array(w * h);
  let bestId = -1;
  let bestSize = 0;
  let id = 0;
  for (let start = 0; start < gray.length; start++) {
    if (gray[start] <= t || label[start] !== -1) continue;
    let top = 0;
    stack[top++] = start;
    label[start] = id;
    let size = 0;
    while (top) {
      const i = stack[--top];
      size++;
      const x = i % w;
      const y = (i - x) / w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
        if (j >= 0 && gray[j] > t && label[j] === -1) {
          label[j] = id;
          stack[top++] = j;
        }
      }
    }
    if (size > bestSize) {
      bestSize = size;
      bestId = id;
    }
    id++;
  }
  // Too small to be a page, or so big it is the whole picture (a white wall, say).
  if (bestId < 0 || bestSize < gray.length * 0.12 || bestSize > gray.length * 0.97) return null;
  let tl = { s: Infinity, x: 0, y: 0 };
  let br = { s: -Infinity, x: 0, y: 0 };
  let tr = { s: -Infinity, x: 0, y: 0 };
  let bl = { s: Infinity, x: 0, y: 0 };
  for (let i = 0; i < label.length; i++) {
    if (label[i] !== bestId) continue;
    const x = i % w;
    const y = (i - x) / w;
    if (x + y < tl.s) tl = { s: x + y, x, y };
    if (x + y > br.s) br = { s: x + y, x, y };
    if (x - y > tr.s) tr = { s: x - y, x, y };
    if (x - y < bl.s) bl = { s: x - y, x, y };
  }
  const k = width / w;
  const quad: Quad = [
    { x: tl.x * k, y: tl.y * k },
    { x: (tr.x + 1) * k, y: tr.y * k },
    { x: (br.x + 1) * k, y: (br.y + 1) * k },
    { x: bl.x * k, y: (bl.y + 1) * k },
  ];
  // A shape whose corners crowd together isn't a page.
  return areaOf(quad) > width * height * 0.1 ? quad : null;
}

export function areaOf(q: Quad): number {
  let a = 0;
  for (let i = 0; i < 4; i++) {
    const p = q[i];
    const n = q[(i + 1) % 4];
    a += p.x * n.y - n.x * p.y;
  }
  return Math.abs(a) / 2;
}

// The whole picture, a little inside its edge: where the corners start when no page was found.
export function insetQuad(width: number, height: number, inset = 0.08): Quad {
  const x = width * inset;
  const y = height * inset;
  return [
    { x, y },
    { x: width - x, y },
    { x: width - x, y: height - y },
    { x, y: height - y },
  ];
}

// ----- Straightening -----

// The 3x3 homography taking the unit square's corners to the quad's (Heckbert's square-to-quad).
function squareToQuad(q: Quad): number[] {
  const [p0, p1, p2, p3] = q;
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const sx = p0.x - p1.x + p2.x - p3.x;
  const sy = p0.y - p1.y + p2.y - p3.y;
  const den = dx1 * dy2 - dx2 * dy1 || 1e-9;
  const g = (sx * dy2 - dx2 * sy) / den;
  const h = (dx1 * sy - sx * dy1) / den;
  return [p1.x - p0.x + g * p1.x, p3.x - p0.x + h * p3.x, p0.x, p1.y - p0.y + g * p1.y, p3.y - p0.y + h * p3.y, p0.y, g, h, 1];
}

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

// The page cut out of the picture and made square-on, as a canvas, at most `max` pixels on its long side.
export function straighten(source: HTMLCanvasElement, q: Quad, max = 2000): HTMLCanvasElement {
  const outW0 = Math.max(dist(q[0], q[1]), dist(q[3], q[2]));
  const outH0 = Math.max(dist(q[0], q[3]), dist(q[1], q[2]));
  const scale = Math.min(1, max / Math.max(outW0, outH0));
  const W = Math.max(1, Math.round(outW0 * scale));
  const H = Math.max(1, Math.round(outH0 * scale));
  const sctx = source.getContext("2d", { willReadFrequently: true })!;
  const src = sctx.getImageData(0, 0, source.width, source.height);
  const sw = source.width;
  const sh = source.height;
  const sd = src.data;
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const octx = out.getContext("2d")!;
  const img = octx.createImageData(W, H);
  const od = img.data;
  const m = squareToQuad(q);
  for (let y = 0; y < H; y++) {
    const v = (y + 0.5) / H;
    for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W;
      const z = m[6] * u + m[7] * v + 1;
      let fx = (m[0] * u + m[1] * v + m[2]) / z - 0.5;
      let fy = (m[3] * u + m[4] * v + m[5]) / z - 0.5;
      fx = fx < 0 ? 0 : fx > sw - 1.001 ? sw - 1.001 : fx;
      fy = fy < 0 ? 0 : fy > sh - 1.001 ? sh - 1.001 : fy;
      const x0 = fx | 0;
      const y0 = fy | 0;
      const ax = fx - x0;
      const ay = fy - y0;
      const i00 = (y0 * sw + x0) * 4;
      const i10 = i00 + 4;
      const i01 = i00 + sw * 4;
      const i11 = i01 + 4;
      const o = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const top = sd[i00 + c] + (sd[i10 + c] - sd[i00 + c]) * ax;
        const bot = sd[i01 + c] + (sd[i11 + c] - sd[i01 + c]) * ax;
        od[o + c] = top + (bot - top) * ay;
      }
      od[o + 3] = 255;
    }
  }
  octx.putImageData(img, 0, 0);
  return out;
}

// ----- Cleaning up -----

// The paper's own brightness across the page (shadows, a warm lamp), so it can be divided out: the page shrunk a lot and
// blurred, then drawn back up to size.
function paperOf(page: HTMLCanvasElement): Uint8ClampedArray {
  const small = document.createElement("canvas");
  const k = 24;
  small.width = Math.max(1, Math.round(page.width / k));
  small.height = Math.max(1, Math.round(page.height / k));
  const s = small.getContext("2d")!;
  s.filter = "blur(3px)";
  s.drawImage(page, 0, 0, small.width, small.height);
  // Text is dark and thin; growing the light (a max over a small window) keeps it out of the paper's estimate.
  const big = document.createElement("canvas");
  big.width = page.width;
  big.height = page.height;
  const b = big.getContext("2d", { willReadFrequently: true })!;
  b.imageSmoothingQuality = "high";
  b.filter = "blur(12px) brightness(1.04)";
  b.drawImage(small, 0, 0, page.width, page.height);
  return b.getImageData(0, 0, page.width, page.height).data;
}

// The page as it should look in the scan: "document" (crisp black on white, the default), "color" (the page's colours with the
// paper made white) or "gray".
export function cleanUp(page: HTMLCanvasElement, filter: ScanFilter): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = page.width;
  out.height = page.height;
  const ctx = out.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(page, 0, 0);
  const img = ctx.getImageData(0, 0, out.width, out.height);
  const d = img.data;
  const paper = filter === "gray" ? null : paperOf(page);
  for (let i = 0; i < d.length; i += 4) {
    if (filter === "gray") {
      const v = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
      d[i] = d[i + 1] = d[i + 2] = v;
      continue;
    }
    const pr = Math.max(40, paper![i]);
    const pg = Math.max(40, paper![i + 1]);
    const pb = Math.max(40, paper![i + 2]);
    if (filter === "color") {
      d[i] = Math.min(255, (d[i] / pr) * 255);
      d[i + 1] = Math.min(255, (d[i + 1] / pg) * 255);
      d[i + 2] = Math.min(255, (d[i + 2] / pb) * 255);
      continue;
    }
    // Document: the ink's darkness against the paper, with a curve that keeps strokes solid and the paper clean white.
    const v = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8;
    const p = (pr * 77 + pg * 150 + pb * 29) >> 8;
    const r = Math.min(1, v / p);
    const ink = r > 0.9 ? 1 : r < 0.5 ? r * 0.35 : 0.175 + ((r - 0.5) / 0.4) * 0.825;
    const out8 = Math.round(ink * 255);
    d[i] = d[i + 1] = d[i + 2] = out8;
  }
  ctx.putImageData(img, 0, 0);
  return out;
}

// ----- PDF -----

// Pages as one PDF, each an A4-wide page shaped like its picture, the picture a JPEG inside it. Written by hand: a PDF of
// pictures is a short list of objects, and no library has to be loaded for it.
export async function pagesToPdf(pages: HTMLCanvasElement[], quality = 0.82): Promise<Blob> {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;
  const push = (chunk: Uint8Array | string) => {
    const bytes = typeof chunk === "string" ? enc.encode(chunk) : chunk;
    parts.push(bytes);
    length += bytes.length;
  };
  const object = (n: number, body: () => void) => {
    offsets[n] = length;
    push(`${n} 0 obj\n`);
    body();
    push("\nendobj\n");
  };
  push("%PDF-1.4\n%âãÏÓ\n");
  const jpegs: Uint8Array[] = [];
  for (const p of pages) {
    const blob = await new Promise<Blob>((resolve, reject) => p.toBlob((b) => (b ? resolve(b) : reject(new Error("jpeg"))), "image/jpeg", quality));
    jpegs.push(new Uint8Array(await blob.arrayBuffer()));
  }
  const n = pages.length;
  // 1 catalog, 2 pages, then for each page: page, content, image.
  const kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  object(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  object(2, () => push(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`));
  pages.forEach((p, i) => {
    const pageNo = 3 + i * 3;
    const W = 595.28;
    const H = Math.round((p.height / p.width) * W * 100) / 100;
    const draw = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
    object(pageNo, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${pageNo + 2} 0 R >> >> /Contents ${pageNo + 1} 0 R >>`));
    object(pageNo + 1, () => {
      push(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
    });
    object(pageNo + 2, () => {
      push(`<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegs[i].length} >>\nstream\n`);
      push(jpegs[i]);
      push("\nendstream");
    });
  });
  const xref = length;
  const count = 3 + n * 3;
  push(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let i = 1; i < count; i++) push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  push(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts as BlobPart[], { type: "application/pdf" });
}
