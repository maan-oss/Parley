// The stickers that are moving now, painted on every frame the screen shows (lib/sticker-rig.ts says where everything is). One WebGL
// canvas, never on the page, paints all their pictures at once, each on its mesh; each sticker's own canvas then takes its piece,
// with what flies behind and in front of it drawn round that. One clock for all of them, and nothing at all runs when none plays.
import { GRID, LOOP_MS, SIDE, StickerRig, type Rig } from "./sticker-rig";
import { liveStickerSrc, liveRigsSrc } from "./stickers";

const SHEET = 2048;

interface Piece {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  rig: StickerRig;
  id: string;
  began: number;
  /** Its side in the screen's own pixels. */
  px: number;
  shown: () => void;
}

let rigs: Promise<Record<string, Rig>> | null = null;
const loadRigs = () => (rigs ??= fetch(liveRigsSrc()).then((r) => (r.ok ? r.json() : Promise.reject(new Error("rigs")))).catch((e) => {
  rigs = null;
  throw e;
}));

// ----- the painter -----

interface Painter {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  at: WebGLUniformLocation | null;
  mesh: WebGLBuffer | null;
}
let painter: Painter | null | undefined;
const pictures = new Map<string, { tex: WebGLTexture; used: number; side: number }>();

function start(): Painter | null {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SHEET;
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, make(gl.VERTEX_SHADER, "#version 300 es\nin vec2 p;in vec2 u;out vec2 v;uniform vec3 at;void main(){v=u;vec2 q=(at.xy+p*at.z)/1024.0-1.0;gl_Position=vec4(q.x,-q.y,0,1);}"));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, "#version 300 es\nprecision mediump float;in vec2 v;out vec4 o;uniform sampler2D t;void main(){o=texture(t,v,-0.4);}"));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const n = GRID + 1;
  const uv = new Float32Array(n * n * 2);
  const idx = new Uint16Array(GRID * GRID * 6);
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++) {
      uv[k++] = i / GRID;
      uv[k++] = j / GRID;
    }
  for (let j = 0, k = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const a = j * n + i;
      idx.set([a, a + 1, a + n, a + 1, a + n + 1, a + n], k);
      k += 6;
    }
  const loc = (name: string) => gl.getAttribLocation(prog, name);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(loc("u"));
  gl.vertexAttribPointer(loc("u"), 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
  const mesh = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, mesh);
  gl.enableVertexAttribArray(loc("p"));
  gl.vertexAttribPointer(loc("p"), 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  // The browser may take the context back (too many pages open): the stickers stand still, and it is made again the next time.
  canvas.addEventListener("webglcontextlost", () => {
    painter = undefined;
    pictures.clear();
  });
  return { canvas, gl, at: gl.getUniformLocation(prog, "at"), mesh };
}
const paint = () => (painter === undefined ? (painter = start()) : painter);

async function picture(id: string, px: number): Promise<void> {
  // Kept no larger than it is shown: a panel's worth stays light.
  const side = px > 400 ? 1024 : 512;
  if ((pictures.get(id)?.side ?? 0) >= side) return;
  const res = await fetch(liveStickerSrc(id));
  if (!res.ok) throw new Error("sticker");
  const blob = await res.blob();
  const bmp = await createImageBitmap(blob, { resizeWidth: side, resizeHeight: side, resizeQuality: "high", premultiplyAlpha: "premultiply" });
  const gl = paint()?.gl;
  if (!gl || (pictures.get(id)?.side ?? 0) >= side) return bmp.close();
  const old = pictures.get(id);
  if (old) gl.deleteTexture(old.tex);
  const tex = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  bmp.close();
  pictures.set(id, { tex, used: performance.now(), side });
  // The ones not seen for longest go first.
  if (pictures.size > 64) {
    const playing = new Set([...pieces].map((q) => q.id));
    const last = [...pictures].filter(([k]) => !playing.has(k)).sort((a, b) => a[1].used - b[1].used)[0];
    if (last) {
      gl.deleteTexture(last[1].tex);
      pictures.delete(last[0]);
    }
  }
}

// ----- the clock -----

const pieces = new Set<Piece>();
let raf = 0;
let turn = 0;
let cost = 0;
let last = 0;
/** How long they have been held still, in all: taken off the clock, so they go on from where they were. */
let held = 0;

function frame(now: number): void {
  raf = pieces.size ? requestAnimationFrame(frame) : 0;
  // Held where they are while the keys or the emoji panel move (app/globals.css .stk): the chat only slides then.
  const page = document.documentElement.dataset;
  const gap = now - last;
  last = now;
  if (page.keyboardMove !== undefined || page.emojiMove !== undefined || page.emojiSwap !== undefined) {
    held += Math.min(gap, 100);
    return;
  }
  // A device that can't paint this many in time shows every other frame, evenly, rather than some of them late.
  if (cost > 7 && turn++ % 2) return;
  const began = performance.now();
  draw(now);
  cost += (performance.now() - began - cost) * 0.08;
}

function draw(now: number): void {
  const g = paint();
  if (!g) return;
  const { gl } = g;
  const room: { q: Piece; x: number; y: number }[] = [];
  let x = 0;
  let y = 0;
  let tall = 0;
  const flush = () => {
    for (const { q, x: sx, y: sy } of room) {
      const c = q.ctx;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, q.px, q.px);
      const k = q.px / SIDE;
      c.setTransform(k, 0, 0, k, 0, 0);
      q.rig.back(c);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(g.canvas, sx, sy, q.px, q.px, 0, 0, q.px, q.px);
      c.setTransform(k, 0, 0, k, 0, 0);
      q.rig.front(c);
      q.shown();
    }
    room.length = 0;
    x = y = tall = 0;
  };
  for (const q of pieces) {
    const tex = pictures.get(q.id);
    // A Plus set kept behind the one shown (plus.tsx) stays as it is until it is brought forward.
    if (!tex || q.canvas.closest("[data-set-hidden]")) continue;
    if (x + q.px > SHEET) {
      x = 0;
      y += tall;
      tall = 0;
    }
    if (y + q.px > SHEET) flush();
    if (!room.length) {
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
    }
    q.rig.at((((now - held - q.began) % LOOP_MS) + LOOP_MS) % LOOP_MS / LOOP_MS);
    tex.used = now;
    gl.viewport(0, 0, SHEET, SHEET);
    gl.scissor(x, SHEET - y - q.px, q.px, q.px);
    gl.bindTexture(gl.TEXTURE_2D, tex.tex);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.mesh);
    gl.bufferData(gl.ARRAY_BUFFER, q.rig.mesh, gl.DYNAMIC_DRAW);
    gl.uniform3f(g.at, x, y, q.px / SIDE);
    gl.drawElements(gl.TRIANGLES, GRID * GRID * 6, gl.UNSIGNED_SHORT, 0);
    room.push({ q, x, y });
    x += q.px;
    tall = Math.max(tall, q.px);
  }
  flush();
}

/** Plays a sticker on a canvas until the returned function is called. `shown` is called once its first frame is on it. */
export function playSticker(canvas: HTMLCanvasElement, id: string, shown: () => void): () => void {
  let gone = false;
  let piece: Piece | null = null;
  const size = () => Math.min(SHEET, Math.max(16, Math.ceil(canvas.clientWidth * Math.min(3, window.devicePixelRatio || 1))));
  void (async () => {
    const all = await loadRigs();
    const rig = all[id];
    if (gone || !rig || !paint()) return;
    await picture(id, size());
    const ctx = canvas.getContext("2d");
    if (gone || !ctx) return;
    let told = false;
    const px = size();
    canvas.width = canvas.height = px;
    piece = { canvas, ctx, rig: new StickerRig(rig), id, began: performance.now() - held, px, shown: () => (told ? undefined : ((told = true), shown())) };
    pieces.add(piece);
    raf ||= requestAnimationFrame(frame);
  })().catch(() => {});
  const grown = new ResizeObserver(() => {
    const px = size();
    if (!piece || Math.abs(px - piece.px) < 2) return;
    piece.px = px;
    canvas.width = canvas.height = px;
    void picture(id, px).catch(() => {});
  });
  grown.observe(canvas);
  return () => {
    gone = true;
    grown.disconnect();
    if (piece) pieces.delete(piece);
  };
}
/** For the tests: how long a frame of everything playing takes to draw, in milliseconds. */
export const stickerCost = () => cost;
