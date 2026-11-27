// A GIF made from a video on this device (Make a GIF, components/parley/gif-maker.tsx, and the video send screen's GIF
// switch): only the stretch picked, without its sound, at most GIF_SIDE on its longer side and GIF_FPS frames a
// second, as MP4 (H.264) where the browser can write it, else WebM (VP9 or VP8). That is a small fraction of a real GIF's
// size. It loops and stays silent on the other side because its sealed message says it is a GIF (lib/gifs.ts), as
// WhatsApp's GIFs are short MP4s. Made with WebCodecs through Mediabunny, as clips are made smaller (transcode.ts), and
// loaded only when a GIF is made.
import { BlobSource, BufferTarget, Conversion, Input, MATROSKA, MP4, Mp4OutputFormat, Output, QTFF, Quality, WEBM, WebMOutputFormat, getFirstEncodableVideoCodec } from "mediabunny";

const GIF_SIDE = 480;
const GIF_FPS = 24;
// About 0.9 Mbps at 480 by 270: a six-second GIF is well under a megabyte.
const BITS_PER_PIXEL_SECOND = 7;

export interface MadeGif {
  blob: Blob;
  width: number;
  height: number;
  duration: number;
}

// The part of the picture kept, as fractions of its width and height (Make a GIF's crop frame); all of it when not given.
export interface CropFraction {
  x: number;
  y: number;
  w: number;
  h: number;
}

type GifOptions = { signal?: AbortSignal; onProgress?: (fraction: number) => void; crop?: CropFraction };

// Made with the browser's video encoder where it can; where it can't (no WebCodecs, or it can't read this clip, as on
// many phones' browsers with their own cameras' videos), the stretch is played through once, silently, and recorded off
// a canvas instead (recordGifClip). That takes as long as the stretch lasts, at most six seconds, and always works where
// the browser can play the video at all.
export async function makeGifClip(file: Blob, stretch: { start: number; end: number }, opts: GifOptions = {}): Promise<MadeGif | null> {
  const made = await encodeGifClip(file, stretch, opts);
  if (made || opts.signal?.aborted) return made;
  return recordGifClip(file, stretch, opts);
}

async function encodeGifClip(file: Blob, stretch: { start: number; end: number }, opts: GifOptions): Promise<MadeGif | null> {
  if (typeof VideoEncoder === "undefined" || typeof VideoDecoder === "undefined") return null;
  const input = new Input({ source: new BlobSource(file), formats: [MP4, QTFF, WEBM, MATROSKA] });
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video || !(await video.canDecode())) return null;
    const fullW = await video.getDisplayWidth();
    const fullH = await video.getDisplayHeight();
    // The crop is in the picture as it is shown (after its rotation), in whole pixels, inside the picture.
    const c = opts.crop;
    const cut = c && (c.w < 0.999 || c.h < 0.999)
      ? (() => {
          const left = Math.max(0, Math.round(c.x * fullW));
          const top = Math.max(0, Math.round(c.y * fullH));
          return { left, top, width: Math.max(2, Math.min(fullW - left, Math.round(c.w * fullW))), height: Math.max(2, Math.min(fullH - top, Math.round(c.h * fullH))) };
        })()
      : null;
    const dw = cut?.width ?? fullW;
    const dh = cut?.height ?? fullH;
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
      video: { width, height, fit: "fill", ...(cut ? { crop: cut } : {}), codec, quality: new Quality({ bitrate }), frameRate: GIF_FPS, keyFrameInterval: 2, forceTranscode: true },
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

// The clip format this browser's recorder writes, MP4 first (it plays everywhere), else WebM.
function recorderType(): string | null {
  if (typeof MediaRecorder === "undefined") return null;
  for (const type of ["video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return null;
}

function once(target: EventTarget, type: string, ms: number): Promise<boolean> {
  return new Promise((done) => {
    const timer = window.setTimeout(() => finish(false), ms);
    const finish = (ok: boolean) => {
      window.clearTimeout(timer);
      target.removeEventListener(type, yes);
      target.removeEventListener("error", no);
      done(ok);
    };
    const yes = () => finish(true);
    const no = () => finish(false);
    target.addEventListener(type, yes);
    target.addEventListener("error", no);
  });
}

// The stretch played once in a hidden, muted video, each frame drawn (cropped and scaled) onto a canvas whose stream a
// MediaRecorder writes. Null where the browser can't record a canvas, or can't play the clip.
export async function recordGifClip(file: Blob, stretch: { start: number; end: number }, opts: GifOptions = {}): Promise<MadeGif | null> {
  const type = recorderType();
  if (!type || typeof document === "undefined") return null;
  const url = URL.createObjectURL(file);
  const v = document.createElement("video");
  v.muted = true;
  v.playsInline = true;
  v.preload = "auto";
  v.setAttribute("aria-hidden", "true");
  // In the page but out of sight: some browsers only decode frames for a video that is in the document.
  Object.assign(v.style, { position: "fixed", left: "0", top: "0", width: "2px", height: "2px", opacity: "0", pointerEvents: "none", zIndex: "-1" });
  document.body.appendChild(v);
  let stopDrawing = () => {};
  try {
    v.src = url;
    if (v.readyState < 1 && !(await once(v, "loadedmetadata", 15000))) return null;
    const fullW = v.videoWidth;
    const fullH = v.videoHeight;
    if (!fullW || !fullH) return null;
    const c = opts.crop;
    const sx = c ? Math.max(0, c.x * fullW) : 0;
    const sy = c ? Math.max(0, c.y * fullH) : 0;
    const sw = c ? Math.max(2, Math.min(fullW - sx, c.w * fullW)) : fullW;
    const sh = c ? Math.max(2, Math.min(fullH - sy, c.h * fullH)) : fullH;
    const scale = Math.min(1, GIF_SIDE / Math.max(sw, sh));
    const width = Math.max(2, Math.round((sw * scale) / 2) * 2);
    const height = Math.max(2, Math.round((sh * scale) / 2) * 2);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx || typeof canvas.captureStream !== "function") return null;
    ctx.imageSmoothingQuality = "high";
    const draw = () => ctx.drawImage(v, sx, sy, sw, sh, 0, 0, width, height);

    const start = Math.max(0, stretch.start);
    const end = Math.max(start + 0.1, Math.min(stretch.end, Number.isFinite(v.duration) ? v.duration : stretch.end));
    v.currentTime = start;
    if (!(await once(v, "seeked", 8000))) return null;
    draw();

    const stream = canvas.captureStream(GIF_FPS);
    const bitrate = Math.round(width * height * BITS_PER_PIXEL_SECOND * 1.4);
    const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: bitrate });
    const parts: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    const stopped = new Promise<void>((done) => (recorder.onstop = () => done()));
    let ended = false;
    const finish = () => {
      if (ended) return;
      ended = true;
      stopDrawing();
      v.pause();
      if (recorder.state !== "inactive") recorder.stop();
      stream.getTracks().forEach((t) => t.stop());
    };
    opts.signal?.addEventListener("abort", finish, { once: true });

    // Each frame the video shows is drawn once; the recorder keeps the canvas's pace.
    const step = () => {
      if (ended) return;
      if (v.currentTime >= end - 0.02 || v.ended) return finish();
      draw();
      opts.onProgress?.(Math.max(0, Math.min(1, (v.currentTime - start) / (end - start))));
    };
    if (typeof v.requestVideoFrameCallback === "function") {
      let id = 0;
      const onFrame = () => {
        step();
        if (!ended) id = v.requestVideoFrameCallback(onFrame);
      };
      id = v.requestVideoFrameCallback(onFrame);
      stopDrawing = () => v.cancelVideoFrameCallback(id);
    } else {
      let id = 0;
      const onFrame = () => {
        step();
        if (!ended) id = requestAnimationFrame(onFrame);
      };
      id = requestAnimationFrame(onFrame);
      stopDrawing = () => cancelAnimationFrame(id);
    }
    // Ends on time even if the video stalls: never longer than the stretch and a few seconds more.
    const giveUp = window.setTimeout(finish, (end - start) * 1000 + 8000);
    v.addEventListener("ended", finish, { once: true });
    recorder.start(250);
    try {
      await v.play();
    } catch {
      finish();
      window.clearTimeout(giveUp);
      return null;
    }
    await stopped;
    window.clearTimeout(giveUp);
    if (opts.signal?.aborted || !parts.length) return null;
    opts.onProgress?.(1);
    const blob = new Blob(parts, { type: type.split(";")[0] });
    return { blob, width, height, duration: end - start };
  } catch {
    return null;
  } finally {
    stopDrawing();
    v.removeAttribute("src");
    v.load();
    v.remove();
    URL.revokeObjectURL(url);
  }
}
