// Records a canvas as a short, silent video in real time: `draw(at)` paints one moment (seconds from the start) and the
// browser's own encoder keeps it. The clip is what a moving profile photo is kept as. Null where the browser can't record a
// canvas, so the caller can fall back to a still picture.

const TYPES = ["video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
// Enough for a 720 px square to stay sharp as it moves (a moving photo is shown up to that size when opened), and six seconds
// of it still well inside what a moving photo may weigh (lib/photo-path.ts, MOTION_MAX_BYTES).
const BITS_PER_SECOND = 2_600_000;

// The first format this browser can record, or null when it can't record at all.
export function recordableType(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  return TYPES.find((type) => MediaRecorder.isTypeSupported(type)) ?? null;
}

export interface Recorded {
  blob: Blob;
  // The base type the file is kept as (video/mp4 or video/webm), without the codec.
  mime: string;
}

export function recordCanvas(
  canvas: HTMLCanvasElement,
  seconds: number,
  draw: (at: number) => void,
  onProgress?: (share: number) => void,
): Promise<Recorded | null> {
  const type = recordableType();
  if (!type || typeof canvas.captureStream !== "function") return Promise.resolve(null);
  return new Promise((resolve) => {
    let stream: MediaStream;
    let recorder: MediaRecorder;
    try {
      stream = canvas.captureStream(30);
      recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: BITS_PER_SECOND });
    } catch {
      resolve(null);
      return;
    }
    const parts: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) parts.push(e.data);
    };
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      const mime = (recorder.mimeType || type).split(";")[0];
      resolve(parts.length ? { blob: new Blob(parts, { type: mime }), mime } : null);
    };
    recorder.onerror = () => {
      stream.getTracks().forEach((track) => track.stop());
      resolve(null);
    };
    draw(0);
    recorder.start(250);
    const began = performance.now();
    const frame = () => {
      const at = (performance.now() - began) / 1000;
      if (at >= seconds) {
        draw(seconds);
        onProgress?.(1);
        if (recorder.state !== "inactive") recorder.stop();
        return;
      }
      draw(at);
      onProgress?.(at / seconds);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}
