import type { ImageSegmenter, ImageSegmenterOptions } from "@mediapipe/tasks-vision";
import { ASSET_BASE } from "./catalogue";
import { loadModel as fetchModel, loadVision, WASM, warmWasm } from "./mediapipe";

// Finds the person in each camera frame, for the background effects, with MediaPipe's selfie segmenter. Nothing of it
// loads until a background is first picked (or loadSegmenter() is called to get ready early). It runs on the shared
// MediaPipe runtime (mediapipe.ts) with these models, served by Parley itself:
//
//   public/video-effects/selfie_segmenter_landscape.tflite (256 by 144, for landscape frames)
//   public/video-effects/selfie_segmenter.tflite (256 by 256, for portrait or square frames, as phones send)
//     From storage.googleapis.com/mediapipe-models/image_segmenter/<name>/float16/latest/<name>.tflite.
//
// The segmenter runs on the GPU in the renderer's own WebGL context (the canvas is shared), so the mask it makes is
// a texture the renderer can use without copying it back and forth.

export type ModelShape = "landscape" | "square";

const MODEL_URL: Record<ModelShape, string> = {
  landscape: `${ASSET_BASE}/selfie_segmenter_landscape.tflite`,
  square: `${ASSET_BASE}/selfie_segmenter.tflite`,
};

function loadModel(shape: ModelShape): Promise<Uint8Array> {
  return fetchModel(MODEL_URL[shape], "segmentation model");
}

// The shape of model that suits a frame: the landscape one for wide frames, the square one otherwise.
export function shapeFor(width: number, height: number): ModelShape {
  return width >= height * 1.2 ? "landscape" : "square";
}

// Fetches everything the segmenter needs ahead of time (the code, both models, and the 13 MB runtime into the
// browser's cache), so picking a background later starts at once. Safe to call more than once.
export async function loadSegmenter(): Promise<void> {
  await Promise.all([loadVision(), loadModel("landscape"), loadModel("square"), warmWasm()]);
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
