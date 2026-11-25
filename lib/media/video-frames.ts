// Pictures from a clip for the video editor (components/parley/status-video-editor.tsx): its filmstrip, and the frame the
// update's still is made from. Read with Mediabunny's decoder, which goes from the nearest key frame and keeps decoding
// along, so ten frames across a minute come in a moment; a <video> seeking to each (clip-frames.ts) can take a second a frame
// on a phone's clip. A clip the decoder can't read is read by the <video> instead. Loaded only when the editor opens.
import { openClip } from "./clip-frames";

export interface VideoFrames {
  // The picture at `t` seconds, as the clip shows (any turn in its file applied), at most 720 pixels on its longer side.
  at(t: number): Promise<CanvasImageSource | null>;
  // Small pictures at these times, `height` pixels high, one by one as each is ready. `each` must draw it before it returns:
  // the canvas is used again for the next.
  strip(times: number[], height: number, each: (i: number, picture: CanvasImageSource, w: number, h: number) => void, stop: () => boolean): Promise<void>;
  dispose(): void;
}

export async function openFrames(file: Blob): Promise<VideoFrames | null> {
  try {
    const mb = await import("mediabunny");
    const input = new mb.Input({ source: new mb.BlobSource(file), formats: mb.ALL_FORMATS });
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) {
      input.dispose();
      return fromVideo(file);
    }
    const dw = await track.getDisplayWidth();
    const dh = await track.getDisplayHeight();
    const s = Math.min(1, 720 / Math.max(dw, dh));
    const big = new mb.CanvasSink(track, { width: Math.max(2, Math.round(dw * s)), height: Math.max(2, Math.round(dh * s)), fit: "fill", poolSize: 1 });
    return {
      async at(t) {
        const got = await big.getCanvas(t).catch(() => null);
        return got?.canvas ?? null;
      },
      async strip(times, height, each, stop) {
        const small = new mb.CanvasSink(track, { width: Math.max(2, Math.round((height * dw) / dh)), height, fit: "fill", poolSize: 1 });
        let i = 0;
        // Closed while it reads (the input let go of under it): it stops there.
        try {
          for await (const got of small.canvasesAtTimestamps(times)) {
            if (stop()) break;
            if (got) each(i, got.canvas, got.canvas.width, got.canvas.height);
            i += 1;
          }
        } catch {
          // Stopped.
        }
      },
      dispose() {
        input.dispose();
      },
    };
  } catch {
    return fromVideo(file);
  }
}

async function fromVideo(file: Blob): Promise<VideoFrames | null> {
  const clip = await openClip(file);
  if (!clip) return null;
  return {
    async at(t) {
      return clip.frameAt(t).catch(() => null);
    },
    async strip(times, _height, each, stop) {
      for (let i = 0; i < times.length && !stop(); i++) {
        const picture = await clip.frameAt(times[i]).catch(() => null);
        if (picture && !stop()) each(i, picture, clip.width, clip.height);
      }
    },
    dispose() {
      clip.dispose();
    },
  };
}
