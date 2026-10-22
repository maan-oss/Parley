// Turns what the renderer draws into a video track the call can send. One frame goes out for each camera frame, so
// the output keeps the camera's frame rate.
// - With MediaStreamTrackGenerator (Chrome, Edge, Android WebView) each drawn canvas becomes a VideoFrame written to
//   the track; nothing in that depends on the page being visible.
// - Elsewhere the canvas is captured (captureStream) and asked for a frame after each draw.

export interface FrameOutput {
  readonly track: MediaStreamTrack;
  // Sends what is on the canvas now as the next frame.
  push(canvas: HTMLCanvasElement, timestampUs: number): void;
  stop(): void;
}

interface TrackGenerator extends MediaStreamTrack {
  readonly writable: WritableStream<VideoFrame>;
}
type TrackGeneratorConstructor = new (init: { kind: "video" }) => TrackGenerator;

function trackGenerator(): TrackGeneratorConstructor | undefined {
  return (globalThis as { MediaStreamTrackGenerator?: TrackGeneratorConstructor }).MediaStreamTrackGenerator;
}

export function canOutputFrames(): boolean {
  if (trackGenerator() && typeof VideoFrame !== "undefined") return true;
  return typeof HTMLCanvasElement !== "undefined" && typeof HTMLCanvasElement.prototype.captureStream === "function";
}

export function createOutput(canvas: HTMLCanvasElement, way: "auto" | "generator" | "capture" = "auto"): FrameOutput {
  const Generator = trackGenerator();
  if (way !== "capture" && Generator && typeof VideoFrame !== "undefined") {
    try {
      return generatorOutput(new Generator({ kind: "video" }));
    } catch {
      // Fall through to capturing the canvas.
    }
  }
  return captureOutput(canvas);
}

function generatorOutput(generator: TrackGenerator): FrameOutput {
  const writer = generator.writable.getWriter();
  let waiting = 0;
  let stopped = false;
  return {
    track: generator,
    push(canvas, timestampUs) {
      // If the track's consumer falls behind, frames are dropped here rather than queued up (that would only add delay).
      if (stopped || waiting > 1) return;
      let frame: VideoFrame;
      try {
        frame = new VideoFrame(canvas, { timestamp: timestampUs });
      } catch {
        return;
      }
      waiting++;
      // The track takes the frame and closes it once sent.
      writer.write(frame).then(
        () => waiting--,
        () => {
          waiting--;
          frame.close();
        },
      );
    },
    stop() {
      if (stopped) return;
      stopped = true;
      writer.close().catch(() => undefined);
      generator.stop();
    },
  };
}

function captureOutput(canvas: HTMLCanvasElement): FrameOutput {
  // 0: frames only when asked for. Where requestFrame is missing, the canvas is captured whenever it changes.
  const probe = canvas.captureStream(0).getVideoTracks()[0] as CanvasCaptureMediaStreamTrack;
  const manual = typeof probe.requestFrame === "function";
  let track: CanvasCaptureMediaStreamTrack = probe;
  if (!manual) {
    probe.stop();
    track = canvas.captureStream().getVideoTracks()[0] as CanvasCaptureMediaStreamTrack;
  }
  return {
    track,
    push() {
      if (manual && track.readyState === "live") track.requestFrame();
    },
    stop() {
      track.stop();
    },
  };
}
