import type { ArFrame } from "./ar";
import type { FilterId } from "./catalogue";
import { FILTER_SHADERS } from "./filters";
import { createCoverTriangle, createImageTexture, createTarget, deleteTarget, Program, sizeTarget, uploadImage, type GL, type Target } from "./gl";
import { ADJUST, BLUR, COMPOSITE, COPY, GUIDE, MASK_UPDATE, MEASURE, SHRINK, VERTEX } from "./shaders";
import { SpriteLayer } from "./sprites";

// Draws one camera frame with the chosen looks into a canvas, on the GPU. The order is fixed: low light, then
// touch-up, then the background, then the AR effect, then the filter. Passes that aren't needed are skipped, so with
// nothing on it is a single copy.
//
// The AR effect comes after the background, so a background blur never softens it, and before the filter: filters
// such as Fisheye and Vintage TV bend the picture, and the face points the effect is placed by only line up with the
// picture before that; colour filters then grade the effect along with everything else, so it looks part of the scene.
//
// The person segmenter (segmenter.ts) and the face tracker (faces.ts) run in this same WebGL context, so the camera
// frame and the mask never leave the GPU. They take turns: before handing over, releaseState() unbinds everything
// this renderer bound, and every pass sets all the state it relies on.

export type BackgroundMode = "none" | "blur" | "scene";

export interface RenderPlan {
  filter: FilterId;
  background: BackgroundMode;
  touchUp: boolean;
  // How much the low-light lift brightens, 0 (off, or a bright room) to 1 (a very dark room).
  lift: number;
  // Seconds since the effects started, for the filters that move.
  time: number;
  // Brightness factor for the background picture, to sit it in the room's light.
  sceneGain: number;
  // The AR effect's frame shader and sprites for this frame, or null.
  ar: ArFrame | null;
}

// The camera picture's brightness, averaged over a coarse grid: overall (0 to 1) and the share of cells with a
// light source or a window in them.
export interface Brightness {
  mean: number;
  brightShare: number;
}

const MEASURE_COLS = 32;
const MEASURE_ROWS = 18;
// How strong the background blur is, as a share of the picture height (the Gaussian's spread).
const BACKGROUND_BLUR = 0.036;

type BaseProgram = "copy" | "measure" | "adjust" | "shrink" | "blur" | "maskUpdate" | "guide" | "composite";
const BASE_SOURCES: Record<BaseProgram, string> = {
  copy: COPY,
  measure: MEASURE,
  adjust: ADJUST,
  shrink: SHRINK,
  blur: BLUR,
  maskUpdate: MASK_UPDATE,
  guide: GUIDE,
  composite: COMPOSITE,
};

interface Resources {
  cover: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer };
  source: WebGLTexture;
  scene: WebGLTexture;
  adjusted: Target;
  composed: Target;
  half: Target;
  quarter: Target;
  quarterSpare: Target;
  masks: [Target, Target];
  guide: Target;
  measure: Target;
  measureBuffer: WebGLBuffer;
  // The picture with the AR effect drawn on, when a filter still follows (sized only once that happens).
  ar: Target;
  sprites: SpriteLayer;
}

export class Renderer {
  readonly canvas: HTMLCanvasElement;
  readonly gl: GL;
  width = 0;
  height = 0;
  // Latest brightness reading of the camera picture (null until the first one comes back).
  brightness: Brightness | null = null;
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
      composed: createTarget(gl, 1, 1),
      half: createTarget(gl, 1, 1),
      quarter: createTarget(gl, 1, 1),
      quarterSpare: createTarget(gl, 1, 1),
      masks,
      guide: createTarget(gl, 256, 144),
      measure: createTarget(gl, MEASURE_COLS, MEASURE_ROWS),
      measureBuffer,
      ar: createTarget(gl, 1, 1),
      sprites: new SpriteLayer(gl),
    };
    this.res = res;
    this.resetMask();
    return res;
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

  // Draws the uploaded frame with the plan's looks into the canvas.
  render(plan: RenderPlan, measure: boolean): void {
    if (this.contextLost || !this.width) return;
    const r = this.res;
    this.frame++;
    this.claimState();
    this.collectMeasure();

    let current: WebGLTexture = r.source;
    if (measure && this.frame % 6 === 0) this.startMeasure(current);

    const lowLight = plan.lift > 0.01;
    const filter = plan.filter === "none" ? null : FILTER_SHADERS[plan.filter];
    const lastIsBackground = plan.background !== "none" && !filter && !plan.ar;

    if (plan.touchUp || lowLight) {
      const p = this.base("adjust");
      this.pass(p, r.adjusted, () => {
        p.texture("u_src", 0, current);
        p.vec2("u_texel", 1 / this.width, 1 / this.height);
        // Touch-up smooths over a wider area than the low-light grain needs.
        p.float("u_radius", this.height * (plan.touchUp ? 0.0085 : 0.0045));
        p.float("u_rangeSigma", plan.touchUp ? 0.085 : 0.06);
        p.float("u_denoise", lowLight ? 0.55 * plan.lift : 0);
        p.float("u_smooth", plan.touchUp ? 0.7 : 0);
        p.float("u_lift", lowLight ? plan.lift : 0);
        p.float("u_blackPoint", lowLight ? 0.025 * plan.lift : 0);
      });
      current = r.adjusted.texture;
    }

    if (plan.background !== "none") {
      const mask = r.masks[this.maskIndex];
      const guide = this.base("guide");
      this.pass(guide, r.guide, () => {
        guide.texture("u_src", 0, current);
        guide.vec2("u_cell", 1 / r.guide.width, 1 / r.guide.height);
      });
      const useScene = plan.background === "scene" && this.sceneLoaded !== null;
      // Until the picture has loaded, the background is blurred instead.
      const blurred = useScene ? r.quarter : this.blurChain(current, BACKGROUND_BLUR, mask.texture);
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
        p.float("u_time", plan.time);
      });
      if (lastIsBackground) return this.releaseState();
      current = r.composed.texture;
    }

    if (plan.ar) {
      // Straight into the canvas when nothing follows; otherwise into a picture of its own for the filter to read.
      const ar = plan.ar;
      const out = filter ? r.ar : null;
      if (out) sizeTarget(this.gl, out, this.width, this.height);
      // The light layer goes in the spare quarter-size picture: the background's blur is done with it by now, and
      // the filter's blur only starts after this.
      if (ar.layer) {
        const layer = this.program(`ar-layer:${ar.key}`, ar.layer);
        this.pass(layer, r.quarterSpare, () => {
          layer.vec2("u_size", this.width, this.height);
          layer.float("u_time", plan.time);
        });
      }
      const p = ar.frame ? this.program(`ar:${ar.key}`, ar.frame) : this.base("copy");
      this.pass(p, out, () => {
        p.texture("u_src", 0, current);
        if (!ar.frame) return;
        if (ar.layer) p.texture("u_layer", 1, r.quarterSpare.texture);
        p.vec2("u_size", this.width, this.height);
        p.float("u_time", plan.time);
        p.vec4("u_focus", ar.focus[0], ar.focus[1], ar.focus[2], ar.focus[3]);
      });
      r.sprites.draw(ar.batch, ar.sheet, out, this.width, this.height, ar.light);
      this.gl.bindVertexArray(r.cover.vao);
      if (!out) return this.releaseState();
      current = out.texture;
    }

    if (filter && plan.filter !== "none") {
      const blurred = filter.blur ? this.blurChain(current, filter.blur, null) : r.quarter;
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
    this.claimState();
    const copy = this.base("copy");
    this.pass(copy, null, () => copy.texture("u_src", 0, this.res.source));
    this.releaseState();
  }

  // Shrinks a full-size picture to a quarter and blurs it. sigma is the blur's spread as a share of the picture
  // height. With a mask, the person is left out of the blur (see SHRINK).
  private blurChain(src: WebGLTexture, sigma: number, mask: WebGLTexture | null): Target {
    const r = this.res;
    const shrink = this.base("shrink");
    this.pass(shrink, r.half, () => {
      shrink.texture("u_src", 0, src);
      shrink.vec2("u_srcTexel", 1 / this.width, 1 / this.height);
      shrink.texture("u_mask", 1, mask ?? r.masks[this.maskIndex].texture);
      shrink.float("u_weighByMask", mask ? 1 : 0);
    });
    this.pass(shrink, r.quarter, () => {
      shrink.texture("u_src", 0, r.half.texture);
      shrink.vec2("u_srcTexel", 1 / r.half.width, 1 / r.half.height);
      shrink.texture("u_mask", 1, r.masks[this.maskIndex].texture);
      shrink.float("u_weighByMask", 0);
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

  // Draws the cover triangle with a program into a target (null: the canvas, flipped right way up).
  private pass(program: Program, target: Target | null, setup: () => void): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.framebuffer : null);
    gl.viewport(0, 0, target ? target.width : this.width, target ? target.height : this.height);
    program.use();
    program.float("u_flipY", target ? 0 : 1);
    setup();
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Reads the brightness grid back without stalling: the copy into a GPU buffer is queued now and collected on a
  // later frame once the GPU says it's done.
  private startMeasure(src: WebGLTexture): void {
    if (this.measureFence) return;
    const gl = this.gl;
    const r = this.res;
    const p = this.base("measure");
    this.pass(p, r.measure, () => {
      p.texture("u_src", 0, src);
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
    let sum = 0;
    let bright = 0;
    const cells = MEASURE_COLS * MEASURE_ROWS;
    for (let i = 0; i < cells; i++) {
      sum += d[i * 4];
      if (d[i * 4 + 1] > 235) bright++;
    }
    this.brightness = { mean: sum / cells / 255, brightShare: bright / cells };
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
    for (let unit = 4; unit >= 0; unit--) {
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
      for (const t of [r.adjusted, r.composed, r.half, r.quarter, r.quarterSpare, r.masks[0], r.masks[1], r.guide, r.measure, r.ar]) deleteTarget(gl, t);
      r.sprites.dispose();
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
