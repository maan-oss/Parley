// Dyes the photographed paper and wax (public/letters, scripts/letter-art.py). Each part is a map of light round mid grey, so a colour laid
// through it keeps every fibre, dark or pale. Done once for each part, colour and size and kept: an envelope that moves is only pictures.
import { lightOf } from "@/lib/letter-art";

const VERSION = "2";
export const letterSrc = (name: string) => `/letters/${name}.webp?v=${VERSION}`;

const pictures = new Map<string, Promise<HTMLImageElement>>();
export function picture(name: string): Promise<HTMLImageElement> {
  let hit = pictures.get(name);
  if (!hit) {
    hit = new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.decoding = "async"; i.onload = () => ok(i); i.onerror = () => { pictures.delete(name); no(new Error(name)); }; i.src = letterSrc(name); });
    pictures.set(name, hit);
  }
  return hit;
}

const sheet = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
// Darker than mid grey takes the colour down, lighter lifts it towards white. On pale paper the same shade shows more, so it is let in less.
const through = (c: number, pale: boolean) => Uint8ClampedArray.from({ length: 256 }, (_, at) => { const k = pale ? 133 + (at - 128) * 0.62 : at; return k < 128 ? (c * k) / 128 : 255 - ((255 - c) * (255 - k)) / 127; });
function dye(part: PaperPart, img: HTMLImageElement, hex: string, w: number, h: number): HTMLCanvasElement {
  const c = sheet(w, h);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.imageSmoothingQuality = "high";
  g.drawImage(img, 0, 0, w, h);
  const all = g.getImageData(0, 0, w, h);
  const d = all.data;
  const n = parseInt(hex.slice(1), 16);
  const pale = part !== "wax" && lightOf(hex) > 0.6;
  const [r, gr, b] = [through(n >> 16, pale), through((n >> 8) & 255, pale), through(n & 255, pale)];
  for (let i = 0; i < d.length; i += 4) { const k = d[i]; d[i] = r[k]; d[i + 1] = gr[k]; d[i + 2] = b[k]; }
  g.putImageData(all, 0, 0);
  return c;
}

// The flap's outline, as parts of its envelope's width and height, point down; and its liner's, a margin of paper left round it.
const FLAP: [number, number][] = [[0, 0], [1, 0], [0.979, 0.104], [0.972, 0.117], [0.531, 0.74], [0.519, 0.757], [0.508, 0.763], [0.4995, 0.765], [0.49, 0.763], [0.48, 0.757], [0.468, 0.74], [0.027, 0.117], [0.02, 0.104]];
const inset = (x: number, y: number): [number, number] => [0.4995 + (x - 0.4995) * 0.956, y < 0.001 ? 0 : y - 0.027];

export type PaperPart = "front" | "pocket" | "flap" | "back" | "inside" | "wax";
const kept = new Map<string, Promise<HTMLCanvasElement>>();
// A part ready to show, `w` pixels wide. "back" is the flap's inside, point up, with its liner; "inside", what is seen down in the envelope.
export function paint(part: PaperPart, hex: string, w: number, liner = ""): Promise<HTMLCanvasElement> {
  const key = `${part}|${hex}|${w}|${liner}`;
  let hit = kept.get(key);
  if (hit) return kept.delete(key), kept.set(key, hit), hit;
  const h = Math.round(part === "wax" ? w : w * 0.69);
  hit = (async () => {
    if (part === "inside") {
      const c = sheet(w, h);
      const g = c.getContext("2d")!;
      g.drawImage(await picture(`in-${liner}`), 0, h - w, w, w);
      const down = g.createLinearGradient(0, 0, 0, h);
      down.addColorStop(0, "rgb(24 14 6 / 0.62)");
      down.addColorStop(0.7, "rgb(24 14 6 / 0.26)");
      g.fillStyle = down;
      g.fillRect(0, 0, w, h);
      return c;
    }
    const c = dye(part, await picture(part), hex, w, h);
    if (part !== "back") return c;
    const g = c.getContext("2d")!;
    g.beginPath();
    FLAP.forEach(([x, y], i) => { const [a, b] = inset(x, y); g[i ? "lineTo" : "moveTo"](a * w, h - b * h); });
    g.closePath();
    g.clip();
    g.drawImage(await picture(`in-${liner}`), 0, h - w, w, w);
    return c;
  })();
  kept.set(key, hit);
  hit.catch(() => kept.delete(key));
  // The oldest go: about three envelopes at full size, and a book of small ones.
  while (kept.size > 90) kept.delete(kept.keys().next().value!);
  return hit;
}
