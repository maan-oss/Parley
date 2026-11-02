// A GIF made from a video on this device (Make a GIF, components/parley/gif-maker.tsx, and the video send screen's GIF
// switch): only the stretch picked, without its sound, at most GIF_SIDE on its longer side and GIF_FPS frames a
// second, as MP4 (H.264) where the browser can write it, else WebM (VP9 or VP8). That is a small fraction of a real GIF's
// size. It loops and stays silent on the other side because its sealed message says it is a GIF (lib/gifs.ts), as
// WhatsApp's GIFs are short MP4s. Made with WebCodecs through Mediabunny, as clips are made smaller (transcode.ts), and
// loaded only when a GIF is made.
import { BlobSource, BufferTarget, Conversion, Input, MATROSKA, MP4, Mp4OutputFormat, Output, QTFF, Quality, WEBM, WebMOutputFormat, getFirstEncodableVideoCodec } from "mediabunny";

export const GIF_SIDE = 480;
const GIF_FPS = 24;
// About 0.9 Mbps at 480 by 270: a six-second GIF is well under a megabyte.
const BITS_PER_PIXEL_SECOND = 7;

export interface MadeGif {
  blob: Blob;
  width: number;
  height: number;
  duration: number;
}

export async function makeGifClip(file: Blob, stretch: { start: number; end: number }, opts: { signal?: AbortSignal; onProgress?: (fraction: number) => void } = {}): Promise<MadeGif | null> {
  if (typeof VideoEncoder === "undefined" || typeof VideoDecoder === "undefined") return null;
  const input = new Input({ source: new BlobSource(file), formats: [MP4, QTFF, WEBM, MATROSKA] });
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video || !(await video.canDecode())) return null;
    const dw = await video.getDisplayWidth();
    const dh = await video.getDisplayHeight();
    const scale = Math.min(1, GIF_SIDE / Math.max(dw, dh));
    const even = (n: number) => Math.max(2, Math.round((n * scale) / 2) * 2);
    const width = even(dw);
    const height = even(dh);
    const bitrate = Math.round(width * height * BITS_PER_PIXEL_SECOND * 1.4);
    const codec = await getFirstEncodableVideoCodec(["avc", "vp9", "vp8"], { width, height, bitrate });
    if (!codec) return null;
    const mp4 = codec === "avc";
    const output = new Output({ format: mp4 ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat(), target: new BufferTarget() });
    const conversion = await Conversion.init({
      input,
      output,
      tracks: "primary",
      trim: { start: Math.max(0, stretch.start), end: Math.max(stretch.start + 0.1, stretch.end) },
      video: { width, height, fit: "fill", codec, quality: new Quality({ bitrate }), frameRate: GIF_FPS, keyFrameInterval: 2, forceTranscode: true },
      // A GIF has no sound, and none of the clip's goes along.
      audio: { discard: true },
      // Nor the clip's details, such as where it was filmed.
      tags: {},
      showWarnings: false,
    });
    if (!conversion.isValid) return null;
    if (opts.signal?.aborted) return null;
    opts.signal?.addEventListener("abort", () => void conversion.cancel(), { once: true });
    conversion.onProgress = (p) => opts.onProgress?.(Math.max(0, Math.min(1, p)));
    await conversion.execute();
    const data = output.target.buffer;
    if (!data) return null;
    return { blob: new Blob([data], { type: mp4 ? "video/mp4" : "video/webm" }), width, height, duration: stretch.end - stretch.start };
  } catch {
    // Stopped (a ConversionCanceledError) or the browser couldn't make it: either way there's no GIF.
    return null;
  } finally {
    input.dispose();
  }
}
