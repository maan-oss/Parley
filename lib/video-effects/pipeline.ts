import { ArEffect, type ArFrame } from "./ar";
import { isScene, NO_EFFECTS, type EffectId, type EffectsSettings, type SceneId } from "./catalogue";
import { FaceTracks } from "./face-tracks";
import { FaceTracker } from "./faces";
import { readFrames, type FrameReader } from "./frames";
import { createOutput, type FrameOutput } from "./output";
import { Renderer, type BackgroundMode, type Brightness, type RenderPlan } from "./renderer";
import { loadScene } from "./scenes";
import { PersonSegmenter, shapeFor, type ModelShape } from "./segmenter";

// One camera track in, one processed track out. Each camera frame is drawn with the current settings and sent on
// straight away; the segmenter, the face tracker and background pictures load in the background the first time
// they're needed, and until they're ready the frame goes out without that part (an effect's face pictures simply
// don't show until there is a face to put them on).

export interface EffectsPipeline {
  // The processed track: the camera's size (following it when it changes, as when a phone turns) and frame rate.
  // Not mirrored. The same object for the pipeline's whole life.
  readonly track: MediaStreamTrack;
  // Takes effect from the next frame.
  update(settings: EffectsSettings): void;
  // Swaps the camera (e.g. front to back). The output track stays the same.
  setInput(track: MediaStreamTrack): void;
  // Ends the output track and frees the GPU, the segmenter and the timers. The camera track is left running.
  stop(): void;
  // Told about problems that don't stop the video (a background that failed to load, an effect that failed to draw);
  // the frame is sent without that effect.
  onError?: (err: unknown) => void;
}

// Debug and test counters (frames in and out, time spent per frame, how often the segmenter runs).
export interface PipelineStats {
  framesIn: number;
  framesOut: number;
  // Average time on the main thread per frame, in milliseconds.
  frameMs: number;
  segmentMs: number;
  segmentEvery: number;
  segmenter: "off" | "loading" | "ready" | "failed";
  input: "processor" | "video";
  // Measured average brightness of the camera (-1 before the first reading) and the low-light lift in use.
  brightness: number;
  lift: number;
  // The face tracker, as the segmenter above: its state, where it runs, time per run, how often it runs and the faces
  // followed now.
  faceTracker: "off" | "loading" | "ready" | "failed";
  faceDelegate: "GPU" | "CPU" | null;
  faceMs: number;
  faceEvery: number;
  faces: number;
}

// A face tracker on the GPU slower than this (milliseconds per run, averaged over its first runs) is on a GPU drawn in
// software or a very weak one; the CPU does better there.
const SLOW_GPU_FACE_MS = 30;
const FACE_RUNS_BEFORE_JUDGING = 5;

export interface PipelineOptions {
  // Which way the output track is made; "auto" picks the best the browser has. For tests.
  output?: "auto" | "generator" | "capture";
}

class Pipeline implements EffectsPipeline {
  readonly track: MediaStreamTrack;
  onError?: (err: unknown) => void;

  private settings: EffectsSettings = NO_EFFECTS;
  private input: MediaStreamTrack;
  private reader: FrameReader | null = null;
  private stopped = false;
  private readonly started = performance.now();
  private lastTimestampMs = 0;
  private firstFrame: (() => void) | null = null;
  private reported = new Set<string>();

  private segmenter: PersonSegmenter | null = null;
  private segmenterState: PipelineStats["segmenter"] = "off";
  private segmenterBusy = false;
  private segmentEvery = 1;
  // Goes up when the GPU context is lost, so a segmenter still loading for the old context is dropped.
  private segmenterGeneration = 0;

  private sceneId: SceneId | null = null;
  private sceneShown: SceneId | null = null;
  private sceneMean = 0.5;

  private effect: ArEffect | null = null;
  private tracker: FaceTracker | null = null;
  private trackerState: PipelineStats["faceTracker"] = "off";
  private trackEvery = 1;
  private trackerGeneration = 0;
  private faceRuns = 0;
  private triedCpu = false;
  private lastFaceTimestampMs = 0;
  private readonly tracks = new FaceTracks();
  private lastFrameAt = 0;

  // Smoothed brightness and the lift and background gain worked out from it.
  private mean = -1;
  private lift = 0;
  private sceneGain = 1;
  // How much to dim what an AR effect lays over the picture, to sit it in the room's light.
  private arLight = 1;
  private lastAdapt = 0;
  private lastReading: Brightness | null = null;

  readonly stats: PipelineStats = {
    framesIn: 0,
    framesOut: 0,
    frameMs: 0,
    segmentMs: 0,
    segmentEvery: 1,
    segmenter: "off",
    input: "video",
    brightness: -1,
    lift: 0,
    faceTracker: "off",
    faceDelegate: null,
    faceMs: 0,
    faceEvery: 1,
    faces: 0,
  };

  constructor(
    private readonly renderer: Renderer,
    private readonly output: FrameOutput,
    input: MediaStreamTrack,
  ) {
    this.track = output.track;
    this.input = input;
    this.track.contentHint = input.contentHint;
    renderer.onLost = () => this.lost();
    renderer.onRestored = () => this.restored();
  }

  start(settings: EffectsSettings): Promise<void> {
    this.update(settings);
    const first = new Promise<void>((resolve) => {
      this.firstFrame = resolve;
    });
    this.listen(this.input);
    return first;
  }

  update(settings: EffectsSettings): void {
    if (this.stopped) return;
    const before = this.settings;
    // Settings made before effects existed have no effect field: none.
    this.settings = { ...settings, effect: settings.effect ?? "none" };
    this.setEffect(this.settings.effect);
    if (settings.background === "none") return;
    if (before.background === "none") this.renderer.resetMask();
    this.ensureSegmenter();
    if (isScene(settings.background)) this.showScene(settings.background);
    else this.sceneId = null;
  }

  setInput(track: MediaStreamTrack): void {
    if (this.stopped || track === this.input) return;
    this.reader?.stop();
    this.input = track;
    this.track.contentHint = track.contentHint;
    this.listen(track);
  }

  stop(): void {
    if (this.stopped) return;
    this.stopped = true;
    this.reader?.stop();
    this.reader = null;
    this.segmenter?.close();
    this.segmenter = null;
    this.tracker?.close();
    this.tracker = null;
    this.effect = null;
    this.output.stop();
    this.renderer.dispose();
    this.firstFrame?.();
    this.firstFrame = null;
  }

  private listen(track: MediaStreamTrack): void {
    this.stats.input = "MediaStreamTrackProcessor" in globalThis ? "processor" : "video";
    this.reader = readFrames(
      track,
      (frame, width, height, timestampUs) => this.frame(frame, width, height, timestampUs),
      // The camera went away: the output stays open, showing the last frame, until setInput() or stop().
      () => undefined,
      (err) => this.report("frame", err),
    );
  }

  private frame(frame: TexImageSource, width: number, height: number, timestampUs: number): void {
    if (this.stopped) return;
    // Whoever has the output track stopped it: nothing will see more frames, so let everything go.
    if (this.track.readyState === "ended") return this.stop();
    if (this.renderer.contextLost || !width || !height) return;
    const t0 = performance.now();
    this.stats.framesIn++;
    const renderer = this.renderer;
    const settings = this.settings;
    // A new frame size (the phone turned, or another camera): the old mask no longer lines up, so the frame stays
    // fully blurred until the segmenter has found the person in the new one.
    if ((width !== renderer.width || height !== renderer.height) && renderer.width && settings.background !== "none") {
      renderer.resetMask();
    }
    renderer.resize(width, height);
    renderer.upload(frame);

    const background = this.backgroundMode();
    if (background !== "none") this.segment(frame, width, height, timestampUs);
    this.adapt(settings, t0);
    const time = (t0 - this.started) / 1000;
    const ar = this.prepareEffect(frame, width, height, timestampUs, t0, time);

    const plan: RenderPlan = {
      filter: settings.filter,
      background,
      touchUp: settings.touchUp,
      lift: settings.lowLight ? this.lift : 0,
      time,
      sceneGain: this.sceneGain,
      ar,
    };
    try {
      renderer.render(plan, settings.lowLight || background === "scene" || ar !== null);
    } catch (err) {
      this.report(`render:${settings.filter}:${background}:${settings.effect}`, err);
      try {
        renderer.renderPlain();
      } catch {
        return;
      }
    }
    this.output.push(renderer.canvas, timestampUs);
    this.stats.framesOut++;
    this.stats.frameMs += (performance.now() - t0 - this.stats.frameMs) * 0.05;
    this.firstFrame?.();
    this.firstFrame = null;
  }

  // The background as the renderer should draw it now. While the segmenter is still loading, the whole frame is
  // blurred (the mask starts as "no person"), so the room the person chose to hide is never shown. Only if the
  // segmenter can't run at all does the frame go out as it is.
  private backgroundMode(): BackgroundMode {
    const bg = this.settings.background;
    if (bg === "none" || this.segmenterState === "failed") return "none";
    if (this.segmenterState !== "ready") return "blur";
    return bg === "blur" ? "blur" : "scene";
  }

  private segment(frame: TexImageSource, width: number, height: number, timestampUs: number): void {
    const segmenter = this.segmenter;
    if (!segmenter || this.segmenterBusy) return;
    const shape = shapeFor(width, height);
    if (shape !== segmenter.shape) return this.reshape(segmenter, shape);
    // On a slow device the segmenter runs on every second or third frame; the mask carries over in between.
    if (this.stats.framesIn % this.segmentEvery !== 0 && this.renderer.hasMask) return;
    // The segmenter wants its times in milliseconds, always increasing.
    const ts = Math.max(timestampUs / 1000, this.lastTimestampMs + 1);
    this.lastTimestampMs = ts;
    const t0 = performance.now();
    try {
      this.renderer.releaseState();
      segmenter.segment(frame, ts, (mask, w, h) => this.renderer.updateMask(mask, w, h, false));
    } catch (err) {
      this.report("segment", err);
    }
    const spent = performance.now() - t0;
    const avg = (this.stats.segmentMs += (spent - this.stats.segmentMs) * 0.1);
    if (avg > 22) this.segmentEvery = 3;
    else if (avg > 11) this.segmentEvery = 2;
    else if (avg < 7) this.segmentEvery = 1;
    this.stats.segmentEvery = this.segmentEvery;
  }

  private reshape(segmenter: PersonSegmenter, shape: ModelShape): void {
    this.segmenterBusy = true;
    segmenter
      .setShape(shape)
      .catch((err: unknown) => this.report("segmenter-shape", err))
      .finally(() => {
        this.segmenterBusy = false;
      });
  }

  private ensureSegmenter(): void {
    if (this.segmenter || this.segmenterState === "loading" || this.segmenterState === "failed") return;
    // Without a GPU context there is nothing to set it up in; restored() comes back here.
    if (this.renderer.contextLost) return;
    this.segmenterState = this.stats.segmenter = "loading";
    const camera = this.input.getSettings();
    const shape = shapeFor(this.renderer.width || camera.width || 16, this.renderer.height || camera.height || 9);
    const generation = this.segmenterGeneration;
    PersonSegmenter.create(this.renderer.canvas, shape).then(
      (segmenter) => {
        // Stopped, or the GPU context was lost while it loaded (it belongs to the old one): drop it.
        if (this.stopped || generation !== this.segmenterGeneration) return segmenter.close();
        this.segmenter = segmenter;
        this.segmenterState = this.stats.segmenter = "ready";
      },
      (err: unknown) => {
        if (generation !== this.segmenterGeneration) return;
        this.segmenterState = this.stats.segmenter = "failed";
        this.report("segmenter", err);
      },
    );
  }

  // Switches the AR effect. Its pictures are drawn now (a few milliseconds, once per effect); the face tracker is
  // loaded in the background the first time an effect needs it.
  private setEffect(id: EffectId): void {
    if (id === "none") {
      this.effect = null;
      this.tracks.clear();
      return;
    }
    if (this.effect?.id !== id) {
      try {
        this.effect = new ArEffect(id);
      } catch (err) {
        this.effect = null;
        this.report(`effect:${id}`, err);
        return;
      }
    }
    // Faces aren't followed under an effect that doesn't use them; old ones would be stale by the next face effect.
    if (this.effect.needsFace) this.ensureFaceTracker();
    else this.tracks.clear();
  }

  // Finds the faces (when the effect needs them) and lets the effect lay out this frame.
  private prepareEffect(frame: TexImageSource, width: number, height: number, timestampUs: number, now: number, time: number): ArFrame | null {
    const effect = this.effect;
    const dt = this.lastFrameAt ? Math.min(0.1, Math.max(0, (now - this.lastFrameAt) / 1000)) : 0;
    this.lastFrameAt = now;
    if (!effect) return null;
    if (effect.needsFace) this.trackFaces(frame, width, height, timestampUs, now);
    const faces = effect.needsFace ? this.tracks.poses(now) : [];
    this.stats.faces = faces.length;
    try {
      return effect.prepare({ width, height, time, dt, faces }, this.arLight);
    } catch (err) {
      this.report(`effect:${effect.id}`, err);
      return null;
    }
  }

  private trackFaces(frame: TexImageSource, width: number, height: number, timestampUs: number, now: number): void {
    const tracker = this.tracker;
    if (!tracker) return;
    // On a slow device the tracker runs on every second or third frame (never the same frames as the segmenter, so
    // the two don't land on one frame together); in between, the faces are carried forward (face-tracks.ts).
    if ((this.stats.framesIn + 1) % this.trackEvery !== 0) return;
    const ts = Math.max(timestampUs / 1000, this.lastFaceTimestampMs + 1);
    this.lastFaceTimestampMs = ts;
    const t0 = performance.now();
    try {
      this.renderer.releaseState();
      this.tracks.update(tracker.detect(frame, ts), width, height, now);
    } catch (err) {
      this.report("faces", err);
    }
    const spent = performance.now() - t0;
    this.faceRuns++;
    // The first runs set the average outright (the very first is slow while the model warms up, so it's left out).
    const k = this.faceRuns <= 2 ? 1 : this.faceRuns <= 10 ? 1 / this.faceRuns : 0.1;
    const avg = (this.stats.faceMs += (spent - this.stats.faceMs) * k);
    if (avg > 24) this.trackEvery = 3;
    else if (avg > 12) this.trackEvery = 2;
    else if (avg < 8) this.trackEvery = 1;
    this.stats.faceEvery = this.trackEvery;
    if (tracker.delegate === "GPU" && !this.triedCpu && this.faceRuns >= FACE_RUNS_BEFORE_JUDGING && avg > SLOW_GPU_FACE_MS) {
      this.triedCpu = true;
      this.loadFaceTracker("CPU");
    }
  }

  private ensureFaceTracker(): void {
    if (this.tracker || this.trackerState === "loading" || this.trackerState === "failed") return;
    if (this.renderer.contextLost) return;
    this.trackerState = this.stats.faceTracker = "loading";
    this.loadFaceTracker(this.triedCpu ? "CPU" : "GPU");
  }

  // Sets up a face tracker. A second one (the switch to the CPU) takes over from the first once it's ready; the faces
  // keep being followed by the first meanwhile.
  private loadFaceTracker(prefer: "GPU" | "CPU"): void {
    const generation = this.trackerGeneration;
    FaceTracker.create(this.renderer.canvas, prefer).then(
      (tracker) => {
        if (this.stopped || generation !== this.trackerGeneration) return tracker.close();
        this.tracker?.close();
        this.tracker = tracker;
        this.trackerState = this.stats.faceTracker = "ready";
        this.stats.faceDelegate = tracker.delegate;
        this.faceRuns = 0;
        this.stats.faceMs = 0;
      },
      (err: unknown) => {
        if (generation !== this.trackerGeneration) return;
        // A failed switch leaves the tracker that is already running.
        if (this.tracker) return this.report("face-tracker-cpu", err);
        this.trackerState = this.stats.faceTracker = "failed";
        this.report("face-tracker", err);
      },
    );
  }

  private showScene(id: SceneId): void {
    this.sceneId = id;
    if (this.sceneShown === id) return;
    loadScene(id).then(
      (scene) => {
        // Only if it's still the one picked by the time it arrives.
        if (this.stopped || this.sceneId !== id || this.renderer.contextLost) return;
        this.renderer.setScene(scene.picture);
        this.sceneShown = id;
        this.sceneMean = scene.mean;
      },
      (err: unknown) => this.report(`scene:${id}`, err),
    );
  }

  // Follows the room's brightness: how much the low-light lift does and how bright the background picture should be.
  // Changes ease in over about half a second whatever the frame rate, so a lamp switched on doesn't make the picture jump.
  private adapt(settings: EffectsSettings, now: number): void {
    const dt = this.lastAdapt ? Math.min(0.5, (now - this.lastAdapt) / 1000) : 0;
    this.lastAdapt = now;
    const ease = 1 - Math.exp(-dt / 0.35);
    const reading = this.renderer.brightness;
    if (reading && reading !== this.lastReading) {
      this.lastReading = reading;
      this.mean = this.mean < 0 ? reading.mean : this.mean + (reading.mean - this.mean) * 0.5;
    }
    if (this.mean < 0) return;
    // No lift in a well-lit room (average above 0.42), full lift in a very dark one (0.12 and below).
    const target = settings.lowLight ? Math.min(1, Math.max(0, (0.42 - this.mean) / 0.3)) : 0;
    this.lift += (target - this.lift) * ease;
    this.stats.brightness = this.mean;
    this.stats.lift = this.lift;
    // The person's brightness after the lift, against the picture's: the picture is moved part of the way there.
    const personMean = settings.lowLight ? liftedMean(this.mean, this.lift) : this.mean;
    const gain = Math.min(1.1, Math.max(0.72, (personMean + 0.2) / (this.sceneMean + 0.2)));
    this.sceneGain += (1 + (gain - 1) * 0.6 - this.sceneGain) * ease;
    // Full brightness for effect pictures in an ordinary room (average 0.42 and up), down to 75% in a dim one.
    const light = Math.min(1, Math.max(0.75, 0.6 + personMean));
    this.arLight += (light - this.arLight) * ease;
  }

  // The segmenter's and face tracker's GPU state goes with the lost context. They are let go now, while their GPU
  // calls are still harmless no-ops, and set up again once the context is back.
  private lost(): void {
    this.segmenterGeneration++;
    this.segmenter?.close();
    this.segmenter = null;
    this.segmenterState = this.stats.segmenter = "off";
    this.trackerGeneration++;
    this.tracker?.close();
    this.tracker = null;
    this.trackerState = this.stats.faceTracker = "off";
    this.stats.faceDelegate = null;
  }

  private restored(): void {
    this.sceneShown = null;
    const settings = this.settings;
    this.settings = NO_EFFECTS;
    this.update(settings);
  }

  // Passes a problem on once per kind, so a failing effect doesn't flood the handler every frame.
  private report(kind: string, err: unknown): void {
    if (this.reported.has(kind)) return;
    this.reported.add(kind);
    if (this.onError) this.onError(err);
    else console.warn("video effects:", kind, err);
  }
}

// What the low-light curve does to an average brightness (the same curve as the shader, applied to one value).
function liftedMean(mean: number, lift: number): number {
  const g = Math.pow(Math.max(mean, 0), 1 + (0.62 - 1) * lift);
  const a = 1.15 * lift;
  return (g * (1 + a)) / (1 + a * g);
}

// Builds a pipeline and resolves once the first processed frame is out (or after a second at most, if the camera
// is slow to start), so the track can be sent straight away.
export async function startPipeline(input: MediaStreamTrack, settings: EffectsSettings, options: PipelineOptions = {}): Promise<Pipeline> {
  const canvas = document.createElement("canvas");
  const renderer = new Renderer(canvas);
  const output = createOutput(canvas, options.output);
  const pipeline = new Pipeline(renderer, output, input);
  const first = pipeline.start(settings);
  await Promise.race([first, new Promise((resolve) => setTimeout(resolve, 1000))]);
  return pipeline;
}

export type { Pipeline };
