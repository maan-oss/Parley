import type { FaceLandmarker, FaceLandmarkerOptions, NormalizedLandmark } from "@mediapipe/tasks-vision";
import { ASSET_BASE } from "./catalogue";
import { loadModel, loadVision, WASM, warmWasm } from "./mediapipe";

// Finds faces in each camera frame, for the AR effects, with MediaPipe's face landmarker: 478 points on each face
// (the face mesh plus the irises). Nothing of it loads until an effect that follows the face is first picked (or
// loadFaceTracker() is called to get ready early). It runs on the shared MediaPipe runtime (mediapipe.ts) with this
// model, served by Parley itself:
//
//   public/video-effects/face_landmarker.task
//     From storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/latest/face_landmarker.task,
//     unchanged (Apache-2.0). It holds the face detector, the face mesh model and a blendshapes model this engine
//     doesn't ask for.
//
// Like the segmenter it is set up in the renderer's WebGL context (the canvas is shared), so the frame isn't copied
// into a context of its own. Its answer is a list of points, read back on the CPU.

// More faces cost more time per frame; three covers a few people squeezed into one camera.
export const MAX_FACES = 3;

const MODEL_URL = `${ASSET_BASE}/face_landmarker.task`;

export type FaceLandmarks = NormalizedLandmark[];

// Fetches everything the face tracker needs ahead of time (the code, the model and the runtime into the browser's
// cache), so picking a face effect later starts at once. Safe to call more than once.
export async function loadFaceTracker(): Promise<void> {
  await Promise.all([loadVision(), loadModel(MODEL_URL, "face model"), warmWasm()]);
}

export class FaceTracker {
  private constructor(
    private task: FaceLandmarker,
    // Where the face model runs: on the GPU, or on the CPU when the GPU one couldn't be set up.
    readonly delegate: "GPU" | "CPU",
  ) {}

  // Sets up the tracker on the renderer's canvas: on the GPU unless asked for the CPU, and on the CPU if the GPU one
  // can't be set up. (Where WebGL is drawn in software, the GPU model is many times slower than the CPU one; the
  // pipeline notices and asks for the CPU.)
  static async create(canvas: HTMLCanvasElement, prefer: "GPU" | "CPU" = "GPU"): Promise<FaceTracker> {
    const [lib, model] = await Promise.all([loadVision(), loadModel(MODEL_URL, "face model")]);
    const options = (delegate: "GPU" | "CPU"): FaceLandmarkerOptions => ({
      // A copy each time: the runtime may take over the buffer it is given.
      baseOptions: { modelAssetBuffer: model.slice(), delegate },
      runningMode: "VIDEO",
      numFaces: MAX_FACES,
      // A face is taken only when the detector is fairly sure, and let go a little more readily than the default, so
      // a stray pattern on a wall doesn't grow ears.
      minFaceDetectionConfidence: 0.6,
      minFacePresenceConfidence: 0.6,
      minTrackingConfidence: 0.5,
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: false,
      canvas,
    });
    if (prefer === "GPU") {
      try {
        return new FaceTracker(await lib.FaceLandmarker.createFromOptions(WASM, options("GPU")), "GPU");
      } catch {
        // Falls through to the CPU.
      }
    }
    return new FaceTracker(await lib.FaceLandmarker.createFromOptions(WASM, options("CPU")), "CPU");
  }

  // The faces in one frame, each as 478 points with x and y from 0 to 1 across the frame and z (depth, smaller is
  // nearer) on about the same scale as x. timestampMs must keep increasing.
  detect(frame: TexImageSource, timestampMs: number): FaceLandmarks[] {
    return this.task.detectForVideo(frame, timestampMs).faceLandmarks;
  }

  close(): void {
    try {
      this.task.close();
    } catch {
      // Already gone with its GPU context; nothing more to free.
    }
  }
}
