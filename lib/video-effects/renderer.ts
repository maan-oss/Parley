import type { FilterId, TouchUp } from "./catalogue";
import { FILTER_SHADERS } from "./filters";
import { createCoverTriangle, createImageTexture, createTarget, deleteTarget, Program, sizeTarget, uploadImage, type GL, type Target } from "./gl";
import { ADJUST, BLUR, COMPOSITE, COPY, EDGE_FIT, EDGE_SMOOTH, GUIDE, MASK_UPDATE, MEASURE, SHRINK, STUDIO, VERTEX } from "./shaders";

// Draws one camera frame with the chosen looks into a canvas, on the GPU. The order is fixed: low light and touch-up,
// then studio light, then the background, then the filter, and the framing (Center me) as the picture goes into the
// canvas. Passes that aren't needed are skipped, so with nothing on it is a single copy.
//
// The person segmenter (segmenter.ts) runs in this same WebGL context, so its mask never leaves the GPU. The two take
// turns: before handing over, releaseState() unbinds everything this renderer bound, and every pass sets all the
// state it relies on.

export type BackgroundMode = "none" | "blur" | "scene";

export interface RenderPlan {
  filter: FilterId;
  background: BackgroundMode;
  // How strong the background blur is (blur mode), as a share of the picture height (the Gaussian's spread).
  blur: number;
  touchUp: TouchUp;
  // How much the low-light lift brightens, 0 (off, or a bright room) to 1 (a very dark room).
  lift: number;
  // Studio light, or null for off. gain: how much to lift the person (0 to 1); level: the person's average brightness,
  // which their light is evened toward; dim: how much darker the room gets (0 to 1).
  studio: { gain: number; level: number; dim: number } | null;
  // Seconds since the effects started, for the grain and anything that moves.
  time: number;
  // Brightness factor for the background picture, to sit it in the room's light.
  sceneGain: number;
  // The part of the picture shown (Center me): left, top, width, height as shares of the picture; null for all of it.
  view: readonly [number, number, number, number] | null;
  // Whether the person mask is being kept up to date this frame (the segmenter is running). A mask left over from
  // earlier isn't used for touch-up or measuring.
  personMask: boolean;
}

// What the coarse measuring grid saw the last time it was read: the picture's brightness (overall, 0 to 1, and the
// share of cells with a light or a window in them), and once the person mask is there, how much of the picture is the
// person, their brightness and the room's, and the person's share of each cell (cols by rows, row by row from the top).
export interface Measurement {
  mean: number;
  brightShare: number;
  personShare: number;
  personMean: number;
  backgroundMean: number;
  person: Float32Array;
  cols: number;
  rows: number;
}

const MEASURE_COLS = 32;
const MEASURE_ROWS = 18;
// How wide the light on a person is taken (studio light's evening), as a share of the picture height.
const STUDIO_LIGHT_BLUR = 0.1;

// How strongly the edge filter leans on colour (its regularisation): smaller follows the picture's edges more closely
// but also carries more of the wall's texture into the edge.
const EDGE_EPS = 0.002;

// Touch-up levels: how wide the smoothing reaches (share of the picture height), how different a neighbour's colour may
// be and still count, how much of the smoothed skin is used, and how much fine texture is put back.
const TOUCH_UP: Record<Exclude<TouchUp, "off">, { radius: number; range: number; amount: number; keep: number }> = {
  subtle: { radius: 0.0075, range: 0.075, amount: 0.62, keep: 0.6 },
  smooth: { radius: 0.0125, range: 0.1, amount: 0.92, keep: 0.5 },
};

type BaseProgram = "copy" | "measure" | "adjust" | "studio" | "shrink" | "blur" | "maskUpdate" | "guide" | "edgeFit" | "edgeSmooth" | "composite";
const BASE_SOURCES: Record<BaseProgram, string> = {
  copy: COPY,
  measure: MEASURE,
  adjust: ADJUST,
  studio: STUDIO,
  shrink: SHRINK,
  blur: BLUR,
  maskUpdate: MASK_UPDATE,
  guide: GUIDE,
  edgeFit: EDGE_FIT,
  edgeSmooth: EDGE_SMOOTH,
  composite: COMPOSITE,
};

interface Resources {
  cover: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer };
  source: WebGLTexture;
  scene: WebGLTexture;
  adjusted: Target;
  lit: Target;
  composed: Target;
  half: Target;
  quarter: Target;
  quarterSpare: Target;
  masks: [Target, Target];
  guide: Target;
  // The edge filter's coefficients (half float): fitted, then smoothed. Null where half-float targets can't be drawn
  // into, and the composite then refines the edge with personAt instead.
  edges: [Target, Target] | null;
  measure: Target;
  measureBuffer: WebGLBuffer;
}

const FULL_VIEW = [0, 0, 1, 1] as const;

export class Renderer {
  readonly canvas: HTMLCanvasElement;
  readonly gl: GL;
  width = 0;
  height = 0;
  // Latest reading of the measuring grid (null until the first one comes back).
  measurement: Measurement | null = null;
  // Called when the GPU context is lost (the GPU reset, or the browser reclaimed it), and again once it has come back
  // and everything has been rebuilt.
  onLost: (() => void) | null = null;
  onRestored: (() => void) | null = null;

  private res: Resources;
  private programs = new Map<string, Program>();
  private maskIndex = 0;
  private maskReady = false;
  private sceneLoaded: ImageBitmap | null = null;
  private sceneAspect = 16 / 9;
  private measureFence: WebGLSync | null = null;
  private readonly measureData = new Uint8Array(MEASURE_COLS * MEASURE_ROWS * 4);
  private frame = 0;
  private lost = false;
  // The framing of the pass drawing into the canvas.
  private view: readonly [number, number, number, number] = FULL_VIEW;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: "default",
    });
    if (!gl) throw new Error("video effects: WebGL2 is not available");
    this.gl = gl;
    this.res = this.build();
    canvas.addEventListener("webglcontextlost", this.handleLost);
    canvas.addEventListener("webglcontextrestored", this.handleRestored);
  }

  get contextLost(): boolean {
    return this.lost || this.gl.isContextLost();
  }

  private handleLost = (event: Event): void => {
    // Asking for the context back: without preventDefault the browser never restores it.
    event.preventDefault();
    this.lost = true;
    this.measureFence = null;
    this.onLost?.();
  };

  private handleRestored = (): void => {
    this.programs.clear();
    this.res = this.build();
    const w = this.width;
    const h = this.height;
    this.width = 0;
    this.height = 0;
    if (w && h) this.resize(w, h);
    if (this.sceneLoaded) this.setScene(this.sceneLoaded);
    this.lost = false;
    this.onRestored?.();
  };

  private build(): Resources {
    const gl = this.gl;
    const masks: [Target, Target] = [createTarget(gl, 256, 144, true), createTarget(gl, 256, 144, true)];
    const measureBuffer = gl.createBuffer();
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, measureBuffer);
    gl.bufferData(gl.PIXEL_PACK_BUFFER, this.measureData.byteLength, gl.STREAM_READ);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    // A grey pixel stands in for the background picture until one loads, so the texture is never empty.
    const scene = createImageTexture(gl, false);
    gl.bindTexture(gl.TEXTURE_2D, scene);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([128, 128, 128, 255]));
    gl.bindTexture(gl.TEXTURE_2D, null);
    const res: Resources = {
      cover: createCoverTriangle(gl),
      source: createImageTexture(gl, false),
      scene,
      adjusted: createTarget(gl, 1, 1),
      lit: createTarget(gl, 1, 1),
      composed: createTarget(gl, 1, 1),
      half: createTarget(gl, 1, 1),
      quarter: createTarget(gl, 1, 1),
      quarterSpare: createTarget(gl, 1, 1),
      masks,
      guide: createTarget(gl, 256, 144),
      edges: this.createEdges(),
      measure: createTarget(gl, MEASURE_COLS, MEASURE_ROWS),
      measureBuffer,
    };
    this.res = res;
    this.resetMask();
    return res;
  }

  // The edge filter's targets, if this GPU can draw into half-float textures (nearly all can with WebGL2).
  private createEdges(): [Target, Target] | null {
    const gl = this.gl;
    if (!gl.getExtension("EXT_color_buffer_float")) return null;
    const edges: [Target, Target] = [createTarget(gl, 256, 144, false, true), createTarget(gl, 256, 144, false, true)];
    gl.bindFramebuffer(gl.FRAMEBUFFER, edges[0].framebuffer);
    const complete = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (complete) return edges;
    for (const t of edges) deleteTarget(gl, t);
    return null;
  }

  private program(name: string, source: string): Program {
    let p = this.programs.get(name);
    if (!p) {
      p = new Program(this.gl, VERTEX, source, name);
      this.programs.set(name, p);
    }
    return p;
  }

  private base(name: BaseProgram): Program {
    return this.program(name, BASE_SOURCES[name]);
  }

  // Sets the output size (the camera's). Intermediate pictures follow.
  resize(width: number, height: number): void {
    if (width === this.width && height === this.height) return;
    const gl = this.gl;
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
    const r = this.res;
    sizeTarget(gl, r.adjusted, width, height);
    sizeTarget(gl, r.lit, width, height);
    sizeTarget(gl, r.composed, width, height);
    sizeTarget(gl, r.half, width / 2, height / 2);
    sizeTarget(gl, r.quarter, width / 4, height / 4);
    sizeTarget(gl, r.quarterSpare, width / 4, height / 4);
  }

  // Copies the camera frame into the GPU.
  upload(frame: TexImageSource): void {
    uploadImage(this.gl, this.res.source, frame, false);
  }

  // The picture to put behind the person, or null to forget it.
  setScene(picture: ImageBitmap | null): void {
    const gl = this.gl;
    this.sceneLoaded = picture;
    if (!picture) return;
    gl.bindTexture(gl.TEXTURE_2D, this.res.scene);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    uploadImage(gl, this.res.scene, picture, true);
    this.sceneAspect = picture.width / picture.height;
  }

  // Starts the person mask over as "no person anywhere": until the segmenter finds them, a background effect blurs
  // the whole frame rather than showing the room the person asked to hide.
  resetMask(): void {
    const gl = this.gl;
    for (const t of this.res.masks) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.framebuffer);
      gl.viewport(0, 0, t.width, t.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, t.texture);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.maskReady = false;
  }

  // Folds a new mask from the segmenter into the running one. raw is the segmenter's texture (person = 1), alive only
  // during its callback, so this draws straight away.
  updateMask(raw: WebGLTexture, width: number, height: number, flipY: boolean): void {
    if (this.contextLost) return;
    const gl = this.gl;
    const r = this.res;
    if (r.masks[0].width !== width || r.masks[0].height !== height) {
      sizeTarget(gl, r.masks[0], width, height);
      sizeTarget(gl, r.masks[1], width, height);
      sizeTarget(gl, r.guide, width, height);
      for (const t of r.edges ?? []) sizeTarget(gl, t, width, height);
      this.resetMask();
    }
    const prev = r.masks[this.maskIndex];
    const next = r.masks[1 - this.maskIndex];
    this.claimState();
    const p = this.base("maskUpdate");
    // The segmenter's mask may be a float texture, which can't be read at all while set to linear filtering on GPUs
    // without float filtering. It is read texel by texel anyway, so it is switched to nearest for this one draw and
    // put back as the segmenter had it.
    gl.bindTexture(gl.TEXTURE_2D, raw);
    const minFilter = gl.getTexParameter(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER) as number;
    const magFilter = gl.getTexParameter(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER) as number;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    this.pass(p, next, () => {
      p.texture("u_raw", 0, raw);
      p.ivec2("u_rawSize", width, height);
      p.float("u_rawFlipY", flipY ? 1 : 0);
      p.texture("u_prev", 1, prev.texture);
      p.float("u_fresh", 0);
    });
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, raw);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, minFilter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, magFilter);
    gl.bindTexture(gl.TEXTURE_2D, next.texture);
    gl.generateMipmap(gl.TEXTURE_2D);
    this.maskIndex = 1 - this.maskIndex;
    this.maskReady = true;
    this.releaseState();
  }

  get hasMask(): boolean {
    return this.maskReady;
  }

  // Draws the uploaded frame with the plan's looks into the canvas. measure: also take a reading of the measuring grid
  // now and then (for low light, studio light, background pictures and framing).
  render(plan: RenderPlan, measure: boolean): void {
    if (this.contextLost || !this.width) return;
    const r = this.res;
    this.frame++;
    this.view = plan.view ?? FULL_VIEW;
    this.claimState();
    this.collectMeasure();

    let current: WebGLTexture = r.source;
    const live = plan.personMask && this.maskReady;
    if (measure && this.frame % 6 === 0) this.startMeasure(current, live);

    const lowLight = plan.lift > 0.01;
    const filter = plan.filter === "none" ? null : FILTER_SHADERS[plan.filter];
    const studio = plan.studio && live ? plan.studio : null;
    const lastIsBackground = plan.background !== "none" && !filter;
    const mask = r.masks[this.maskIndex];

    if (plan.touchUp !== "off" || lowLight) {
      const p = this.base("adjust");
      const t = plan.touchUp === "off" ? null : TOUCH_UP[plan.touchUp];
      this.pass(p, r.adjusted, () => {
        p.texture("u_src", 0, current);
        p.texture("u_mask", 1, mask.texture);
        p.float("u_useMask", live ? 1 : 0);
        p.vec2("u_texel", 1 / this.width, 1 / this.height);
        // Touch-up smooths over a wider area than the low-light grain needs.
        p.float("u_radius", this.height * (t ? t.radius : 0.0045));
        p.float("u_rangeSigma", t ? t.range : 0.06);
        p.float("u_denoise", lowLight ? 0.55 * plan.lift : 0);
        p.float("u_smooth", t ? t.amount : 0);
        p.float("u_keep", t ? t.keep : 0);
        p.float("u_lift", lowLight ? plan.lift : 0);
        p.float("u_blackPoint", lowLight ? 0.025 * plan.lift : 0);
      });
      current = r.adjusted.texture;
    }

    if (studio) {
      const light = this.blurChain(current, STUDIO_LIGHT_BLUR, mask.texture, -1);
      const p = this.base("studio");
      const out = plan.background === "none" && !filter ? null : r.lit;
      this.pass(p, out, () => {
        p.texture("u_src", 0, current);
        p.texture("u_mask", 1, mask.texture);
        p.texture("u_light", 2, light.texture);
        p.float("u_level", Math.max(0.05, studio.level));
        p.float("u_gain", studio.gain);
        // The room is dimmed here only when it stays; a blur or a picture behind is dimmed as it is drawn.
        p.float("u_dim", plan.background === "none" ? studio.dim : 0);
      });
      if (!out) return this.releaseState();
      current = r.lit.texture;
    }

    if (plan.background !== "none") {
      // The picture at the mask's size, then the edge filter fitted to it (both from the picture as it is now, after
      // touch-up and studio light, so the fit matches the colours it is applied to).
      const guide = this.base("guide");
      this.pass(guide, r.guide, () => {
        guide.texture("u_src", 0, current);
        guide.vec2("u_cell", 1 / r.guide.width, 1 / r.guide.height);
      });
      const edges = r.edges;
      if (edges) {
        const fit = this.base("edgeFit");
        this.pass(fit, edges[0], () => {
          fit.texture("u_guide", 0, r.guide.texture);
          fit.texture("u_mask", 1, mask.texture);
          fit.float("u_eps", EDGE_EPS);
        });
        const smooth = this.base("edgeSmooth");
        this.pass(smooth, edges[1], () => smooth.texture("u_src", 0, edges[0].texture));
      }
      const useScene = plan.background === "scene" && this.sceneLoaded !== null;
      // Until the picture has loaded, the background is blurred instead.
      const blurred = useScene ? r.quarter : this.blurChain(current, plan.blur, mask.texture, 1);
      const p = this.base("composite");
      this.pass(p, lastIsBackground ? null : r.composed, () => {
        p.texture("u_fg", 0, current);
        p.texture("u_mask", 1, mask.texture);
        p.texture("u_guide", 2, r.guide.texture);
        p.texture("u_blur", 3, blurred.texture);
        p.texture("u_scene", 4, r.scene);
        p.vec2("u_maskSize", mask.width, mask.height);
        p.vec2("u_size", this.width, this.height);
        p.float("u_mode", useScene ? 1 : 0);
        const outAspect = this.width / this.height;
        if (outAspect < this.sceneAspect) p.vec2("u_sceneScale", outAspect / this.sceneAspect, 1);
        else p.vec2("u_sceneScale", 1, this.sceneAspect / outAspect);
        p.float("u_sceneGain", plan.sceneGain);
        p.float("u_dim", studio ? studio.dim : 0);
        p.float("u_time", plan.time);
        p.texture("u_edges", 5, edges ? edges[1].texture : r.guide.texture);
        p.float("u_guided", edges ? 1 : 0);
      });
      if (lastIsBackground) return this.releaseState();
      current = r.composed.texture;
    }

    if (filter && plan.filter !== "none") {
      const blurred = filter.blur ? this.blurChain(current, filter.blur, null, 0) : r.quarter;
      const p = this.program(`filter:${plan.filter}`, filter.source);
      this.pass(p, null, () => {
        p.texture("u_src", 0, current);
        p.texture("u_blur", 1, blurred.texture);
        p.vec2("u_size", this.width, this.height);
        p.float("u_time", plan.time);
      });
      return this.releaseState();
    }

    const copy = this.base("copy");
    this.pass(copy, null, () => copy.texture("u_src", 0, current));
    this.releaseState();
  }

  // The frame as it came in, with nothing applied: what is sent if an effect fails to draw.
  renderPlain(): void {
    if (this.contextLost || !this.width) return;
    this.view = FULL_VIEW;
    this.claimState();
    const copy = this.base("copy");
    this.pass(copy, null, () => copy.texture("u_src", 0, this.res.source));
    this.releaseState();
  }

  // Shrinks a full-size picture to a quarter and blurs it. sigma is the blur's spread as a share of the picture
  // height. weigh 1 leaves the person out of the blur, -1 leaves everything but the person out (see SHRINK), 0 neither.
  private blurChain(src: WebGLTexture, sigma: number, mask: WebGLTexture | null, weigh: 1 | -1 | 0): Target {
    const r = this.res;
    const shrink = this.base("shrink");
    this.pass(shrink, r.half, () => {
      shrink.texture("u_src", 0, src);
      shrink.vec2("u_srcTexel", 1 / this.width, 1 / this.height);
      shrink.texture("u_mask", 1, mask ?? r.masks[this.maskIndex].texture);
      shrink.float("u_weigh", mask ? weigh : 0);
    });
    this.pass(shrink, r.quarter, () => {
      shrink.texture("u_src", 0, r.half.texture);
      shrink.vec2("u_srcTexel", 1 / r.half.width, 1 / r.half.height);
      shrink.texture("u_mask", 1, r.masks[this.maskIndex].texture);
      shrink.float("u_weigh", 0);
    });
    const blur = this.base("blur");
    const spread = Math.max(0.5, sigma * r.quarter.height);
    this.pass(blur, r.quarterSpare, () => {
      blur.texture("u_src", 0, r.quarter.texture);
      blur.vec2("u_step", 1 / r.quarter.width, 0);
      blur.float("u_sigma", spread);
    });
    this.pass(blur, r.quarter, () => {
      blur.texture("u_src", 0, r.quarterSpare.texture);
      blur.vec2("u_step", 0, 1 / r.quarter.height);
      blur.float("u_sigma", spread);
    });
    return r.quarter;
  }

  // Draws the cover triangle with a program into a target (null: the canvas, flipped right way up and framed).
  private pass(program: Program, target: Target | null, setup: () => void): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
    gl.viewport(0, 0, target ? target.width : this.width, target ? target.height : this.height);
    program.use();
    program.float("u_flipY", target ? 0 : 1);
    const v = target ? FULL_VIEW : this.view;
    program.vec4("u_view", v[0], v[1], v[2], v[3]);
    setup();
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Reads the measuring grid back without stalling: the copy into a GPU buffer is queued now and collected on a
  // later frame once the GPU says it's done.
  private startMeasure(src: WebGLTexture, withMask: boolean): void {
    if (this.measureFence) return;
    const gl = this.gl;
    const r = this.res;
    const p = this.base("measure");
    this.pass(p, r.measure, () => {
      p.texture("u_src", 0, src);
      p.texture("u_mask", 1, r.masks[this.maskIndex].texture);
      p.float("u_hasMask", withMask ? 1 : 0);
      p.vec2("u_cell", 1 / MEASURE_COLS, 1 / MEASURE_ROWS);
    });
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, r.measureBuffer);
    gl.readPixels(0, 0, MEASURE_COLS, MEASURE_ROWS, gl.RGBA, gl.UNSIGNED_BYTE, 0);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    this.measureFence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  }

  private collectMeasure(): void {
    const gl = this.gl;
    const fence = this.measureFence;
    if (!fence) return;
    const status = gl.clientWaitSync(fence, 0, 0);
    if (status === gl.TIMEOUT_EXPIRED) return;
    gl.deleteSync(fence);
    this.measureFence = null;
    if (status === gl.WAIT_FAILED) return;
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, this.res.measureBuffer);
    gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, this.measureData);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
    const d = this.measureData;
    const cells = MEASURE_COLS * MEASURE_ROWS;
    // Row 0 of the grid is the top of the picture: it was drawn into the target's row 0, which readPixels gives first.
    const person = new Float32Array(cells);
    let sum = 0;
    let bright = 0;
    let personSum = 0;
    let personLight = 0;
    for (let i = 0; i < cells; i++) {
      sum += d[i * 4];
      if (d[i * 4 + 1] > 235) bright++;
      person[i] = d[i * 4 + 2] / 255;
      personSum += d[i * 4 + 2];
      personLight += d[i * 4 + 3];
    }
    const total = sum / 255;
    const personShare = personSum / 255 / cells;
    const personMean = personSum > 0 ? personLight / personSum : 0;
    const rest = cells - personSum / 255;
    this.measurement = {
      mean: total / cells,
      brightShare: bright / cells,
      personShare,
      personMean,
      backgroundMean: rest > 0.5 ? (total - personLight / 255) / rest : total / cells,
      person,
      cols: MEASURE_COLS,
      rows: MEASURE_ROWS,
    };
  }

  // Puts the GL state this renderer depends on in place (the segmenter may have changed it).
  private claimState(): void {
    const gl = this.gl;
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.STENCIL_TEST);
    gl.disable(gl.SCISSOR_TEST);
    gl.disable(gl.CULL_FACE);
    gl.colorMask(true, true, true, true);
    gl.bindVertexArray(this.res.cover.vao);
  }

  // Unbinds everything this renderer bound, so the segmenter starts from a clean slate.
  releaseState(): void {
    const gl = this.gl;
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(null);
    for (let unit = 5; unit >= 0; unit--) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, null);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
  }

  dispose(): void {
    const gl = this.gl;
    this.canvas.removeEventListener("webglcontextlost", this.handleLost);
    this.canvas.removeEventListener("webglcontextrestored", this.handleRestored);
    this.onLost = null;
    this.onRestored = null;
    this.sceneLoaded = null;
    if (!gl.isContextLost()) {
      for (const p of this.programs.values()) p.dispose();
      const r = this.res;
      for (const t of [r.adjusted, r.lit, r.composed, r.half, r.quarter, r.quarterSpare, r.masks[0], r.masks[1], r.guide, r.measure, ...(r.edges ?? [])]) deleteTarget(gl, t);
      gl.deleteTexture(r.source);
      gl.deleteTexture(r.scene);
      gl.deleteBuffer(r.cover.buffer);
      gl.deleteBuffer(r.measureBuffer);
      gl.deleteVertexArray(r.cover.vao);
      if (this.measureFence) gl.deleteSync(this.measureFence);
    }
    this.programs.clear();
    // Gives the GPU context back now rather than whenever the canvas is garbage collected.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
