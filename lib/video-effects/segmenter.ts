import type { ImageSegmenter, ImageSegmenterOptions } from "@mediapipe/tasks-vision";
import { ASSET_BASE } from "./catalogue";

// Finds the person in each camera frame, for the background effects, with MediaPipe's selfie segmenter
// (@mediapipe/tasks-vision, Apache-2.0). Nothing of it loads until a background is first picked (or loadSegmenter()
// is called to get ready early), and everything is served by Parley itself:
//
//   public/video-effects/wasm/vision_wasm_internal.js
//   public/video-effects/wasm/vision_wasm_internal.wasm
//     Copied unchanged from node_modules/@mediapipe/tasks-vision/wasm/ at version 1.1.0, the exact version pinned in
//     package.json. The JS side (this import) and these two files must come from the same version: after updating
//     the package, copy both files again. Only the SIMD build is shipped; every browser Parley supports has SIMD.
//   public/video-effects/selfie_segmenter_landscape.tflite (256 by 144, for landscape frames)
//   public/video-effects/selfie_segmenter.tflite (256 by 256, for portrait or square frames, as phones send)
//     From storage.googleapis.com/mediapipe-models/image_segmenter/<name>/float16/latest/<name>.tflite.
//
// The segmenter runs on the GPU in the renderer's own WebGL context (the canvas is shared), so the mask it makes is
// a texture the renderer can use without copying it back and forth.

export type ModelShape = "landscape" | "square";

const WASM = {
  wasmLoaderPath: `${ASSET_BASE}/wasm/vision_wasm_internal.js`,
  wasmBinaryPath: `${ASSET_BASE}/wasm/vision_wasm_internal.wasm`,
};

const MODEL_URL: Record<ModelShape, string> = {
  landscape: `${ASSET_BASE}/selfie_segmenter_landscape.tflite`,
  square: `${ASSET_BASE}/selfie_segmenter.tflite`,
};

type Vision = typeof import("@mediapipe/tasks-vision");

let vision: Promise<Vision> | null = null;
const models = new Map<ModelShape, Promise<Uint8Array>>();
let wasmWarm: Promise<void> | null = null;

function loadVision(): Promise<Vision> {
  vision ??= import("@mediapipe/tasks-vision").catch((err: unknown) => {
    vision = null;
    throw err;
  });
  return vision;
}

function loadModel(shape: ModelShape): Promise<Uint8Array> {
  let model = models.get(shape);
  if (!model) {
    model = fetch(MODEL_URL[shape])
      .then((res) => {
        if (!res.ok) throw new Error(`video effects: segmentation model ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => new Uint8Array(buf));
    void model.catch(() => models.delete(shape));
    models.set(shape, model);
  }
  return model;
}

// The shape of model that suits a frame: the landscape one for wide frames, the square one otherwise.
export function shapeFor(width: number, height: number): ModelShape {
  return width >= height * 1.2 ? "landscape" : "square";
}

// Fetches everything the segmenter needs ahead of time (the code, both models, and the 13 MB runtime into the
// browser's cache), so picking a background later starts at once. Safe to call more than once.
export async function loadSegmenter(): Promise<void> {
  wasmWarm ??= fetch(WASM.wasmBinaryPath)
    .then((res) => res.arrayBuffer())
    .then(() => undefined)
    .catch(() => {
      wasmWarm = null;
    });
  await Promise.all([loadVision(), loadModel("landscape"), loadModel("square"), wasmWarm]);
}

export class PersonSegmenter {
  private constructor(
    private task: ImageSegmenter,
    private current: ModelShape,
  ) {}

  // Sets up the segmenter on the renderer's canvas. Tries the GPU first and falls back to the CPU.
  static async create(canvas: HTMLCanvasElement, shape: ModelShape): Promise<PersonSegmenter> {
    const [lib, model] = await Promise.all([loadVision(), loadModel(shape)]);
    const options = (delegate: "GPU" | "CPU"): ImageSegmenterOptions => ({
      // A copy each time: the runtime may take over the buffer it is given.
      baseOptions: { modelAssetBuffer: model.slice(), delegate },
      runningMode: "VIDEO",
      outputConfidenceMasks: true,
      outputCategoryMask: false,
      canvas,
    });
    let task: ImageSegmenter;
    try {
      task = await lib.ImageSegmenter.createFromOptions(WASM, options("GPU"));
    } catch {
      task = await lib.ImageSegmenter.createFromOptions(WASM, options("CPU"));
    }
    return new PersonSegmenter(task, shape);
  }

  get shape(): ModelShape {
    return this.current;
  }

  // Switches to the other model shape (the frame turned between portrait and landscape).
  async setShape(shape: ModelShape): Promise<void> {
    if (shape === this.current) return;
    const model = await loadModel(shape);
    await this.task.setOptions({ baseOptions: { modelAssetBuffer: model.slice() } });
    this.current = shape;
  }

  // Finds the person in one frame. onMask gets the mask as a texture in the shared context (1 = person) and must use
  // it before returning: it belongs to the segmenter and is gone afterwards. timestampMs must keep increasing.
  segment(frame: TexImageSource, timestampMs: number, onMask: (mask: WebGLTexture, width: number, height: number) => void): void {
    this.task.segmentForVideo(frame, timestampMs, (result) => {
      const masks = result.confidenceMasks;
      if (!masks || masks.length === 0) return;
      // One mask per category; the person is the last (for the selfie models it is the only one).
      const mask = masks[masks.length - 1];
      onMask(mask.getAsWebGLTexture(), mask.width, mask.height);
    });
  }

  close(): void {
    try {
      this.task.close();
    } catch {
      // Already gone with its GPU context; nothing more to free.
    }
  }
}
