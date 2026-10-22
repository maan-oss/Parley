import { Program, type GL, type Target } from "./gl";

// The pictures the AR effects put on the face and around the frame (ears, noses, hearts, bubbles, confetti...), drawn
// on the GPU as textured four-cornered shapes over the camera picture.
//
// - Art: every picture is drawn by code (canvas 2D) when its effect is first picked, so nothing is downloaded and
//   every piece is Parley's own. One effect's pictures are packed into one sheet, which becomes one texture.
// - SpriteBatch: each frame the effect lists where its pictures go (any four corners in output pixels, so a picture
//   can lie on a turned face), how opaque and what colour. All of them go to the GPU in one buffer and one draw.
// - Each sprite can be laid over the picture normally or added to it as light (glows and sparkles), or anything in
//   between, in the same draw: the sheet holds colours premultiplied by alpha, and a sprite's alpha decides how much
//   of the picture underneath it hides.

// How a picture is drawn: into a w by h canvas context whose origin is the picture's top-left corner.
export interface Art {
  name: string;
  width: number;
  height: number;
  draw(ctx: CanvasRenderingContext2D, width: number, height: number): void;
}

// Where a picture sits in its sheet, as texture coordinates, and its width over its height.
export interface SpriteRect {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
  aspect: number;
}

// Room left around each picture so that, at the small sizes the GPU's mipmaps shrink the sheet to, one picture never
// bleeds into its neighbour.
const PADDING = 12;
const SHEET_WIDTH = 1024;

// One effect's pictures, packed into a canvas (shelf by shelf, tallest first).
export class Sheet {
  private constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly rects: Map<string, SpriteRect>,
  ) {}

  static build(arts: readonly Art[]): Sheet {
    const sorted = [...arts].sort((a, b) => b.height - a.height);
    const width = Math.max(SHEET_WIDTH, ...sorted.map((a) => a.width + PADDING * 2));
    const slots: { art: Art; x: number; y: number }[] = [];
    let x = PADDING;
    let y = PADDING;
    let shelf = 0;
    for (const art of sorted) {
      if (x + art.width + PADDING > width) {
        x = PADDING;
        y += shelf + PADDING * 2;
        shelf = 0;
      }
      slots.push({ art, x, y });
      x += art.width + PADDING * 2;
      shelf = Math.max(shelf, art.height);
    }
    const height = Math.ceil((y + shelf + PADDING) / 4) * 4;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("video effects: no 2D canvas for the effect pictures");
    const rects = new Map<string, SpriteRect>();
    for (const { art, x: sx, y: sy } of slots) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.beginPath();
      ctx.rect(0, 0, art.width, art.height);
      ctx.clip();
      art.draw(ctx, art.width, art.height);
      ctx.restore();
      rects.set(art.name, { u0: sx / width, v0: sy / height, u1: (sx + art.width) / width, v1: (sy + art.height) / height, aspect: art.width / art.height });
    }
    return new Sheet(canvas, rects);
  }

  rect(name: string): SpriteRect {
    const r = this.rects.get(name);
    if (!r) throw new Error(`video effects: no picture "${name}" in the sheet`);
    return r;
  }
}

export type Rgb = readonly [number, number, number];
export const WHITE: Rgb = [1, 1, 1];

// Most sprites any effect draws in one frame (confetti is the busiest at about 230).
const MAX_SPRITES = 1024;
// Per corner: x, y (output pixels), u, v (sheet), and the tint (red, green, blue, alpha; see quad()).
const FLOATS_PER_VERTEX = 8;

export class SpriteBatch {
  readonly data = new Float32Array(MAX_SPRITES * 4 * FLOATS_PER_VERTEX);
  count = 0;

  clear(): void {
    this.count = 0;
  }

  // A picture with its four corners at the given output pixels: its top-left, top-right, bottom-right and bottom-left.
  // opacity 0 to 1; additive 0 lays it over the picture, 1 adds it as light; tint multiplies its colours.
  quad(
    r: SpriteRect,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    x3: number,
    y3: number,
    opacity: number,
    additive = 0,
    tint: Rgb = WHITE,
  ): void {
    if (this.count >= MAX_SPRITES || opacity <= 0.002) return;
    const o = Math.min(1, opacity);
    const tr = tint[0] * o;
    const tg = tint[1] * o;
    const tb = tint[2] * o;
    // The alpha written is how much of the picture underneath is hidden: none for pure light.
    const ta = o * (1 - Math.min(1, Math.max(0, additive)));
    let i = this.count * 4 * FLOATS_PER_VERTEX;
    const d = this.data;
    const corner = (x: number, y: number, u: number, v: number) => {
      d[i++] = x;
      d[i++] = y;
      d[i++] = u;
      d[i++] = v;
      d[i++] = tr;
      d[i++] = tg;
      d[i++] = tb;
      d[i++] = ta;
    };
    corner(x0, y0, r.u0, r.v0);
    corner(x1, y1, r.u1, r.v0);
    corner(x2, y2, r.u1, r.v1);
    corner(x3, y3, r.u0, r.v1);
    this.count++;
  }

  // A picture standing upright on the screen: centred at (x, y), w by h pixels, turned clockwise by angle radians,
  // mirrored left to right if flip.
  upright(r: SpriteRect, x: number, y: number, w: number, h: number, angle: number, opacity: number, additive = 0, tint: Rgb = WHITE, flip = false): void {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const ax = (c * w) / 2;
    const ay = (s * w) / 2;
    const bx = (-s * h) / 2;
    const by = (c * h) / 2;
    const f = flip ? -1 : 1;
    this.quad(r, x - f * ax - bx, y - f * ay - by, x + f * ax - bx, y + f * ay - by, x + f * ax + bx, y + f * ay + by, x - f * ax + bx, y - f * ay + by, opacity, additive, tint);
  }
}

const SPRITE_VERTEX = `#version 300 es
layout(location = 0) in vec2 a_pos;
layout(location = 1) in vec2 a_uv;
layout(location = 2) in vec4 a_tint;
uniform vec2 u_size;
uniform float u_flipY;
out vec2 v_uv;
out vec4 v_tint;
void main() {
  // Pixels (top-left origin) to clip space. A texture target keeps the picture's top at row 0; the canvas is flipped.
  vec2 c = a_pos / u_size * 2.0 - 1.0;
  c.y = mix(c.y, -c.y, u_flipY);
  v_uv = a_uv;
  v_tint = a_tint;
  gl_Position = vec4(c, 0.0, 1.0);
}`;

// u_light dims what is laid over the picture to the room's light (glows, which are light themselves, are left alone),
// so white ears don't glow in a dim room.
const SPRITE_FRAGMENT = `#version 300 es
precision mediump float;
uniform sampler2D u_sheet;
uniform float u_light;
in vec2 v_uv;
in vec4 v_tint;
out vec4 outColor;
void main() {
  vec4 t = texture(u_sheet, v_uv);
  float lit = v_tint.a > 0.0 ? u_light : 1.0;
  outColor = vec4(t.rgb * v_tint.rgb * lit, t.a * v_tint.a);
}`;

// Draws sprite batches into a target or the canvas. Owns its program, buffers and the current sheet's texture.
export class SpriteLayer {
  private readonly program: Program;
  private readonly vao: WebGLVertexArrayObject;
  private readonly vertices: WebGLBuffer;
  private readonly indices: WebGLBuffer;
  private readonly texture: WebGLTexture;
  private uploaded: Sheet | null = null;

  constructor(private readonly gl: GL) {
    this.program = new Program(gl, SPRITE_VERTEX, SPRITE_FRAGMENT, "sprites");
    this.vao = gl.createVertexArray();
    this.vertices = gl.createBuffer();
    this.indices = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertices);
    gl.bufferData(gl.ARRAY_BUFFER, MAX_SPRITES * 4 * FLOATS_PER_VERTEX * 4, gl.DYNAMIC_DRAW);
    const stride = FLOATS_PER_VERTEX * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 8);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 16);
    // Two triangles per sprite, the same for every frame.
    const index = new Uint16Array(MAX_SPRITES * 6);
    for (let s = 0; s < MAX_SPRITES; s++) {
      const v = s * 4;
      index.set([v, v + 1, v + 2, v, v + 2, v + 3], s * 6);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    this.texture = gl.createTexture();
  }

  // Draws the batch over what is already in the target (null: the canvas), width by height pixels.
  draw(batch: SpriteBatch, sheet: Sheet, target: Target | null, width: number, height: number, light: number): void {
    if (batch.count === 0) return;
    const gl = this.gl;
    if (this.uploaded !== sheet) this.upload(sheet);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
    gl.viewport(0, 0, width, height);
    const p = this.program;
    p.use();
    p.vec2("u_size", width, height);
    p.float("u_flipY", target ? 0 : 1);
    p.float("u_light", light);
    p.texture("u_sheet", 0, this.texture);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertices);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, batch.data, 0, batch.count * 4 * FLOATS_PER_VERTEX);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawElements(gl.TRIANGLES, batch.count * 6, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  private upload(sheet: Sheet): void {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet.canvas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindTexture(gl.TEXTURE_2D, null);
    this.uploaded = sheet;
  }

  dispose(): void {
    const gl = this.gl;
    this.program.dispose();
    gl.deleteVertexArray(this.vao);
    gl.deleteBuffer(this.vertices);
    gl.deleteBuffer(this.indices);
    gl.deleteTexture(this.texture);
    this.uploaded = null;
  }
}
