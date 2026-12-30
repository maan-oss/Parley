// "Photos of me", off the page's own thread: reads a photo's faces with native/face (faces.wasm) and its two networks (faces.bin).
// Nothing here talks to a server beyond fetching those two files; photos come in, numbers go back to the page (lib/face/match.ts).
let e = null;
const EDGE = 1280;
const put = (bytes) => {
  const p = e.room(bytes.byteLength);
  new Uint8Array(e.memory.buffer, p, bytes.byteLength).set(new Uint8Array(bytes.buffer ?? bytes, bytes.byteOffset ?? 0, bytes.byteLength));
  return p;
};
const opened = (async () => {
  const [wasm, file] = await Promise.all(["faces.wasm", "faces.bin"].map(async (f) => {
    const r = await fetch(new URL(f, self.location.href));
    if (!r.ok) throw new Error(`${f} ${r.status}`);
    return r.arrayBuffer();
  }));
  e = (await WebAssembly.instantiate(wasm, {})).instance.exports;
  const p = put(new Uint8Array(file));
  const ok = e.open(p, file.byteLength);
  e.free(p, file.byteLength);
  if (!ok) throw new Error("faces.bin");
})();

let canvas = null;
async function pixels(m) {
  if (m.pixels) return { data: new Uint8Array(m.pixels), w: m.w, h: m.h };
  const picture = await createImageBitmap(new Blob([m.photo], { type: "image/jpeg" }));
  const k = Math.min(1, EDGE / Math.max(picture.width, picture.height));
  const w = Math.max(1, Math.round(picture.width * k));
  const h = Math.max(1, Math.round(picture.height * k));
  canvas ??= new OffscreenCanvas(1, 1);
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.imageSmoothingQuality = "high";
  g.drawImage(picture, 0, 0, w, h);
  picture.close();
  return { data: g.getImageData(0, 0, w, h).data, w, h };
}

const jobs = {
  // Whether it can open a photo by itself: an older Safari can't, and is sent its pixels.
  open: () => ({ draws: typeof OffscreenCanvas !== "undefined" && !!new OffscreenCanvas(1, 1).getContext("2d") }),
  async read(m) {
    const { data, w, h } = await pixels(m);
    const p = put(data);
    const n = e.read(p, w, h);
    e.free(p, data.byteLength);
    if (n < 0) throw new Error("unread");
    return { faces: new Float32Array(e.memory.buffer, e.out(), n * 133).slice() };
  },
  sort(m) {
    const all = new Float32Array(m.numbers);
    const p = put(new Uint8Array(all.buffer));
    const sure = e.sort(p, m.faces, m.yes, m.no);
    e.free(p, all.byteLength);
    const from = e.out();
    const maybe = new Float32Array(e.memory.buffer, from + sure * 8, 1)[0];
    return { sure: Array.from(new Float32Array(e.memory.buffer, from, sure * 2)), maybe: Array.from(new Float32Array(e.memory.buffer, from + sure * 8 + 4, maybe * 2)) };
  },
};
self.onmessage = async ({ data: m }) => {
  try {
    await opened;
    self.postMessage({ id: m.id, ...(await jobs[m.kind](m)) });
  } catch (err) {
    self.postMessage({ id: m.id, error: String(err?.message ?? err) });
  }
};
