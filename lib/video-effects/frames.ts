// Reads frames from the camera track, one at a time, and keeps reading while the page is in the background (a call
// goes on when the person switches tabs or apps).
// - Where the browser has MediaStreamTrackProcessor (Chrome, Edge, Android WebView), frames come straight off the
//   track as VideoFrames. That is a stream, so nothing about it slows down in a background tab.
// - Elsewhere (Safari, Firefox) the track plays in a hidden <video>, and a frame is drawn each time the video shows a
//   new one (requestVideoFrameCallback). Those callbacks stop in a background tab, so a timer in a worker (worker
//   timers aren't held back the way the page's own timers are) keeps drawing at the camera's rate whenever they do.

// Gets each frame with its size and time (microseconds). The frame is only valid during the call.
export type FrameHandler = (frame: TexImageSource, width: number, height: number, timestampUs: number) => void;

export interface FrameReader {
  stop(): void;
}

interface TrackProcessor {
  readonly readable: ReadableStream<VideoFrame>;
}
type TrackProcessorConstructor = new (init: { track: MediaStreamTrack; maxBufferSize?: number }) => TrackProcessor;

function trackProcessor(): TrackProcessorConstructor | undefined {
  return (globalThis as { MediaStreamTrackProcessor?: TrackProcessorConstructor }).MediaStreamTrackProcessor;
}

export function canReadFrames(): boolean {
  return !!trackProcessor() || typeof HTMLVideoElement !== "undefined";
}

// Starts reading. onEnded runs if the track ends (the camera was unplugged or taken away).
export function readFrames(track: MediaStreamTrack, onFrame: FrameHandler, onEnded: () => void, onError: (err: unknown) => void): FrameReader {
  const Processor = trackProcessor();
  if (Processor) {
    try {
      return readWithProcessor(new Processor({ track, maxBufferSize: 2 }), onFrame, onEnded, onError);
    } catch {
      // Some builds expose the constructor but refuse certain tracks; the video element path still works.
    }
  }
  return readWithVideo(track, onFrame, onEnded, onError);
}

function readWithProcessor(processor: TrackProcessor, onFrame: FrameHandler, onEnded: () => void, onError: (err: unknown) => void): FrameReader {
  const reader = processor.readable.getReader();
  let stopped = false;
  const loop = async () => {
    for (;;) {
      const { value: frame, done } = await reader.read();
      if (done || !frame) break;
      if (stopped) {
        frame.close();
        break;
      }
      try {
        onFrame(frame, frame.displayWidth, frame.displayHeight, frame.timestamp);
      } catch (err) {
        onError(err);
      } finally {
        // A frame held open keeps a camera buffer busy; the camera stalls once they run out.
        frame.close();
      }
    }
    if (!stopped) onEnded();
  };
  loop().catch((err: unknown) => {
    if (!stopped) onError(err);
  });
  return {
    stop() {
      if (stopped) return;
      stopped = true;
      reader.cancel().catch(() => undefined);
    },
  };
}

function readWithVideo(track: MediaStreamTrack, onFrame: FrameHandler, onEnded: () => void, onError: (err: unknown) => void): FrameReader {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  video.setAttribute("aria-hidden", "true");
  // In the page but out of sight: some browsers only hand out frames for a video that is in the document.
  Object.assign(video.style, { position: "fixed", left: "0", top: "0", width: "2px", height: "2px", opacity: "0", pointerEvents: "none", zIndex: "-1" });
  video.srcObject = new MediaStream([track]);
  document.body.appendChild(video);
  video.play().catch(() => undefined);

  const fps = track.getSettings().frameRate || 30;
  const interval = 1000 / fps;
  let lastFrameCallback = 0;
  let lastDrawEnd = 0;
  let stopped = false;
  let callbackId = 0;

  const draw = () => {
    if (stopped || video.readyState < video.HAVE_CURRENT_DATA || !video.videoWidth) return;
    try {
      onFrame(video, video.videoWidth, video.videoHeight, Math.round(performance.now() * 1000));
    } catch (err) {
      onError(err);
    }
    lastDrawEnd = performance.now();
  };

  const hasFrameCallback = typeof video.requestVideoFrameCallback === "function";
  const onVideoFrame = () => {
    lastFrameCallback = performance.now();
    draw();
    if (!stopped) callbackId = video.requestVideoFrameCallback(onVideoFrame);
  };
  if (hasFrameCallback) callbackId = video.requestVideoFrameCallback(onVideoFrame);

  // Stands in for the frame callbacks while they're paused (a background tab) or where there are none. Ticks that
  // pile up while a slow frame is drawing are dropped, so a slow device never draws faster than the camera.
  const stopTicker = startTicker(interval, () => {
    const now = performance.now();
    const callbacksPaused = !hasFrameCallback || now - lastFrameCallback > interval * 2.5;
    if (callbacksPaused && now - lastDrawEnd > interval * 0.75) draw();
  });

  const ended = () => {
    if (!stopped) onEnded();
  };
  track.addEventListener("ended", ended);

  return {
    stop() {
      if (stopped) return;
      stopped = true;
      track.removeEventListener("ended", ended);
      if (hasFrameCallback) video.cancelVideoFrameCallback(callbackId);
      stopTicker();
      video.pause();
      video.srcObject = null;
      video.remove();
    },
  };
}

// Calls onTick every intervalMs from a worker's timer, which background tabs don't slow down. Falls back to an
// ordinary interval if a worker can't be started.
export function startTicker(intervalMs: number, onTick: () => void): () => void {
  try {
    const code = "let id = 0; onmessage = (e) => { clearInterval(id); if (e.data > 0) id = setInterval(() => postMessage(0), e.data); };";
    const url = URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
    const worker = new Worker(url);
    URL.revokeObjectURL(url);
    worker.onmessage = () => onTick();
    worker.postMessage(intervalMs);
    return () => worker.terminate();
  } catch {
    const id = setInterval(onTick, intervalMs);
    return () => clearInterval(id);
  }
}
