import { isScene, needsPerson, NO_EFFECTS, type EffectsSettings, type SceneId } from "./catalogue";
import { Framer } from "./framing";
import { readFrames, type FrameReader } from "./frames";
import { createOutput, type FrameOutput } from "./output";
import { Renderer, type BackgroundMode, type Measurement, type RenderPlan } from "./renderer";
import { averageBrightness, loadScene } from "./scenes";
import { PersonSegmenter, shapeFor, type ModelShape } from "./segmenter";

// One camera track in, one processed track out. Each camera frame is drawn with the current settings and sent on
// straight away; the segmenter and background pictures load in the background the first time they're needed, and
// until they're ready the frame goes out without that part (a background blurs the whole frame meanwhile, so the room
// the person chose to hide is never shown).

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
interface PipelineStats {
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
  // The person's brightness (-1 before the person is found) and studio light's lift.
  personBrightness: number;
  studioGain: number;
  // Center me's view (left, top, width, height as shares of the frame); [0, 0, 1, 1] is the whole frame.
  view: [number, number, number, number];
}

export interface PipelineOptions {
  // Which way the output track is made; "auto" picks the best the browser has. For tests.
  output?: "auto" | "generator" | "capture";
}

// How strong each blur is, as a share of the picture height (the Gaussian's spread).
const BLUR = { slightBlur: 0.014, blur: 0.036 } as const;

class Pipeline implements EffectsPipeline {
  readonly track: MediaStreamTrack;
  onError?: (err: unknown) => void;

  private settings: EffectsSettings = NO_EFFECTS;
  private input: MediaStreamTrack;
  private reader: FrameReader | null = null;
  private stopped = false;
  private readonly started = performance.now();
  private lastTimestampMs = 0;
  private lastFrameAt = 0;
  private firstFrame: (() => void) | null = null;
  private reported = new Set<string>();

  private segmenter: PersonSegmenter | null = null;
  private segmenterState: PipelineStats["segmenter"] = "off";
  private segmenterBusy = false;
  private segmentEvery = 1;
  // Goes up when the GPU context is lost, so a segmenter still loading for the old context is dropped.
  private segmenterGeneration = 0;

  // The background picture wanted and the one in the renderer: a room's id, or the person's own photo.
  private sceneWanted: SceneId | ImageBitmap | null = null;
  private sceneShown: SceneId | ImageBitmap | null = null;
  private sceneMean = 0.5;

  private readonly framer = new Framer();

  // Smoothed brightness, and what low light, the background picture and studio light make of it.
  private mean = -1;
  private personMean = -1;
  private backgroundMean = -1;
  private lift = 0;
  private sceneGain = 1;
  private studioGain = 0;
  private studioDim = 0.06;
  private lastAdapt = 0;
  private lastReading: Measurement | null = null;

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
    personBrightness: -1,
    studioGain: 0,
    view: [0, 0, 1, 1],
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
    this.settings = { ...settings };
    if (!needsPerson(settings)) return;
    // The person mask from before (if any) no longer matches what the camera sees: start it over.
    if (!needsPerson(before)) this.renderer.resetMask();
    this.ensureSegmenter();
    const bg = settings.background;
    if (isScene(bg)) this.showScene(bg);
    else if (bg === "custom" && settings.picture) this.showPicture(settings.picture);
    else this.sceneWanted = null;
  }

  setInput(track: MediaStreamTrack): void {
    if (this.stopped || track === this.input) return;
    this.reader?.stop();
    this.input = track;
    this.track.contentHint = track.contentHint;
    this.framer.reset();
    this.listen(track);
  }

  stop(): void {
    if (this.stopped) return;
    this.stopped = true;
    this.reader?.stop();
    this.reader = null;
    this.segmenter?.close();
    this.segmenter = null;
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
    const dt = this.lastFrameAt ? Math.min(0.2, (t0 - this.lastFrameAt) / 1000) : 0;
    this.lastFrameAt = t0;
    this.stats.framesIn++;
    const renderer = this.renderer;
    const settings = this.settings;
    const person = needsPerson(settings);
    // A new frame size (the phone turned, or another camera): the old mask no longer lines up, so the frame stays
    // fully blurred until the segmenter has found the person in the new one, and the framing starts over.
    if ((width !== renderer.width || height !== renderer.height) && renderer.width) {
      if (person) renderer.resetMask();
      this.framer.reset();
    }
    renderer.resize(width, height);
    renderer.upload(frame);

    const background = this.backgroundMode();
    const segmenting = person && this.segmenterState === "ready";
    if (segmenting) this.segment(frame, width, height, timestampUs);
    this.adapt(settings, t0);
    const view = this.framer.step(renderer.measurement, settings.framing && segmenting, dt, width / height);
    this.stats.view = view ? [view[0], view[1], view[2], view[3]] : [0, 0, 1, 1];

    const plan: RenderPlan = {
      filter: settings.filter,
      background,
      blur: settings.background === "slightBlur" ? BLUR.slightBlur : BLUR.blur,
      touchUp: settings.touchUp,
      lift: settings.lowLight ? this.lift : 0,
      studio: settings.studioLight && this.personMean >= 0 ? { gain: this.studioGain, level: this.personMean, dim: this.studioDim } : null,
      time: (t0 - this.started) / 1000,
      sceneGain: this.sceneGain,
      view,
      personMask: segmenting,
    };
    const measure = settings.lowLight || background === "scene" || settings.studioLight || settings.framing;
    try {
      renderer.render(plan, measure);
    } catch (err) {
      this.report(`render:${settings.filter}:${background}`, err);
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
    if (bg === "slightBlur" || bg === "blur") return "blur";
    // A photo of the person's own that isn't there (yet): blurred meanwhile.
    if (bg === "custom" && !this.settings.picture) return "blur";
    return "scene";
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
    // Every frame while the device keeps up (a mask taken every other frame steps behind a moving head, which shows
    // as a choppy edge against a photo); every second or third only once a frame as a whole runs long.
    const whole = this.stats.frameMs;
    if (avg > 24 || whole > 30) this.segmentEvery = 3;
    else if (avg > 15 || whole > 23) this.segmentEvery = 2;
    else if (avg < 11 && whole < 18) this.segmentEvery = 1;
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

  private showScene(id: SceneId): void {
    this.sceneWanted = id;
    if (this.sceneShown === id) return;
    loadScene(id).then(
      (scene) => {
        // Only if it's still the one picked by the time it arrives.
        if (this.stopped || this.sceneWanted !== id || this.renderer.contextLost) return;
        this.renderer.setScene(scene.picture);
        this.sceneShown = id;
        this.sceneMean = scene.mean;
      },
      (err: unknown) => this.report(`scene:${id}`, err),
    );
  }

  // The person's own photo, already decoded by whoever passed it in.
  private showPicture(picture: ImageBitmap): void {
    this.sceneWanted = picture;
    if (this.sceneShown === picture || this.renderer.contextLost) return;
    try {
      this.renderer.setScene(picture);
      this.sceneShown = picture;
      this.sceneMean = averageBrightness(picture);
    } catch (err) {
      this.report("picture", err);
    }
  }

  // Follows the room's brightness: how much the low-light lift does, how bright the background picture should be and
  // how much studio light lifts the person. Changes ease in over about half a second whatever the frame rate, so a lamp
  // switched on doesn't make the picture jump.
  private adapt(settings: EffectsSettings, now: number): void {
    const dt = this.lastAdapt ? Math.min(0.5, (now - this.lastAdapt) / 1000) : 0;
    this.lastAdapt = now;
    const ease = 1 - Math.exp(-dt / 0.35);
    const reading = this.renderer.measurement;
    if (reading && reading !== this.lastReading) {
      this.lastReading = reading;
      const fold = (old: number, value: number) => (old < 0 ? value : old + (value - old) * 0.5);
      this.mean = fold(this.mean, reading.mean);
      // The person's own brightness, once there is enough of them in the picture to go by.
      if (reading.personShare > 0.02) {
        this.personMean = fold(this.personMean, reading.personMean);
        this.backgroundMean = fold(this.backgroundMean, reading.backgroundMean);
      }
    }
    if (this.mean < 0) return;
    // No lift in a well-lit room (average above 0.42), full lift in a very dark one (0.12 and below).
    const target = settings.lowLight ? Math.min(1, Math.max(0, (0.42 - this.mean) / 0.3)) : 0;
    this.lift += (target - this.lift) * ease;
    this.stats.brightness = this.mean;
    this.stats.lift = this.lift;
    // Studio light lifts a person darker than a well-exposed face (about 0.5) up toward it, and dims the room more when
    // it is much brighter than them (a window behind).
    if (this.personMean >= 0) {
      const gain = settings.studioLight ? Math.min(0.75, Math.max(0.15, (0.52 - this.personMean) / 0.3)) : 0;
      this.studioGain += (gain - this.studioGain) * ease;
      // Backlit: the room clearly brighter than the person and the person underexposed (a white wall behind someone
      // well lit is normal and is left nearly alone).
      const brighter = Math.min(1, Math.max(0, (this.backgroundMean - this.personMean - 0.1) / 0.25));
      const backlit = brighter * Math.min(1, Math.max(0, (0.55 - this.personMean) / 0.2));
      this.studioDim += (0.06 + 0.16 * backlit - this.studioDim) * ease;
      this.stats.personBrightness = this.personMean;
      this.stats.studioGain = this.studioGain;
    }
    // The person's brightness after the lifts, against the picture's: the picture is moved part of the way there.
    const own = this.personMean >= 0 ? this.personMean : this.mean;
    let personMean = settings.lowLight ? liftedMean(own, this.lift) : own;
    if (settings.studioLight) personMean = liftedMean(personMean, this.studioGain);
    const gain = Math.min(1.1, Math.max(0.72, (personMean + 0.2) / (this.sceneMean + 0.2)));
    this.sceneGain += (1 + (gain - 1) * 0.6 - this.sceneGain) * ease;
  }

  // The segmenter's GPU state goes with the lost context. It is let go now, while its GPU calls are still harmless
  // no-ops, and set up again once the context is back.
  private lost(): void {
    this.segmenterGeneration++;
    this.segmenter?.close();
    this.segmenter = null;
    this.segmenterState = this.stats.segmenter = "off";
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

// What the brightening curve does to an average brightness (the same curve as the shader, applied to one value).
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
