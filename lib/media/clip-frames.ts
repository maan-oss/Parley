// The frames of a short video or an animated GIF, for the things made from them on this device: an animated sticker
// (components/parley/sticker-maker.tsx) and the filmstrip of the trimmer (components/parley/clip-trimmer.tsx). A video
// is read by a <video> element seeking to each time, which every browser can do; an animated GIF by the browser's
// ImageDecoder, where it has one (a GIF without it is a still photo). Loaded only when one of those opens.

export interface ClipSource {
  kind: "video" | "frames";
  width: number;
  height: number;
  // Seconds.
  duration: number;
  // The picture at `t` seconds. One at a time: the next call waits for this one.
  frameAt(t: number): Promise<CanvasImageSource>;
  // The picture to show now while the stretch from `start` to `end` plays on a loop (the maker's preview). For a video
  // this plays it, muted; stop() stops it.
  live(start: number, end: number): { now: () => CanvasImageSource; time: () => number; stop: () => void };
  dispose(): void;
}

const SIDE = 720;

function once(el: EventTarget, name: string, ms: number): Promise<boolean> {
  return new Promise((resolve) => {
    const done = (ok: boolean) => {
      el.removeEventListener(name, on);
      el.removeEventListener("error", off);
      window.clearTimeout(timer);
      resolve(ok);
    };
    const on = () => done(true);
    const off = () => done(false);
    const timer = window.setTimeout(() => done(false), ms);
    el.addEventListener(name, on);
    el.addEventListener("error", off);
  });
}

async function openVideo(file: Blob): Promise<ClipSource | null> {
  const url = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;
  if (!(await once(video, "loadeddata", 15_000)) || !video.videoWidth) {
    URL.revokeObjectURL(url);
    return null;
  }
  const duration = Number.isFinite(video.duration) ? video.duration : 0;
  if (!(duration > 0)) {
    URL.revokeObjectURL(url);
    return null;
  }
  let queue: Promise<unknown> = Promise.resolve();
  const seek = async (t: number) => {
    video.pause();
    const to = Math.min(Math.max(0, t), Math.max(0, duration - 0.02));
    if (Math.abs(video.currentTime - to) > 0.001) {
      video.currentTime = to;
      await once(video, "seeked", 4_000);
    }
    return video;
  };
  return {
    kind: "video",
    width: video.videoWidth,
    height: video.videoHeight,
    duration,
    frameAt(t) {
      const job = queue.then(() => seek(t));
      queue = job.catch(() => {});
      return job;
    },
    live(start, end) {
      let stopped = false;
      video.currentTime = start;
      void video.play().catch(() => {});
      return {
        now: () => {
          if (!stopped && (video.currentTime >= end || video.currentTime < start - 0.05 || video.ended)) {
            video.currentTime = start;
            if (video.paused) void video.play().catch(() => {});
          }
          return video;
        },
        time: () => video.currentTime,
        stop: () => {
          stopped = true;
          video.pause();
        },
      };
    },
    dispose() {
      video.pause();
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
    },
  };
}

// The ImageDecoder types are not in every TypeScript DOM library yet; the little used here is written out.
interface DecodedFrame {
  image: VideoFrame;
}
interface FrameDecoder {
  completed: Promise<void>;
  tracks: { ready: Promise<void>; selectedTrack: { frameCount: number } | null };
  decode(options: { frameIndex: number }): Promise<DecodedFrame>;
  close(): void;
}
type FrameDecoderClass = new (init: { data: ReadableStream<Uint8Array> | ArrayBuffer; type: string }) => FrameDecoder;

async function openFrames(file: Blob): Promise<ClipSource | null> {
  const Decoder = (globalThis as { ImageDecoder?: FrameDecoderClass & { isTypeSupported?: (t: string) => Promise<boolean> } }).ImageDecoder;
  if (!Decoder || (Decoder.isTypeSupported && !(await Decoder.isTypeSupported(file.type).catch(() => false)))) return null;
  const decoder = new Decoder({ data: await file.arrayBuffer(), type: file.type });
  try {
    await decoder.tracks.ready;
    await decoder.completed.catch(() => {});
    const count = Math.min(240, decoder.tracks.selectedTrack?.frameCount ?? 0);
    if (count < 2) return null;
    const frames: { at: number; image: HTMLCanvasElement }[] = [];
    let at = 0;
    let width = 0;
    let height = 0;
    for (let i = 0; i < count; i++) {
      const { image } = await decoder.decode({ frameIndex: i });
      const scale = Math.min(1, SIDE / Math.max(image.displayWidth, image.displayHeight));
      const c = document.createElement("canvas");
      c.width = Math.max(1, Math.round(image.displayWidth * scale));
      c.height = Math.max(1, Math.round(image.displayHeight * scale));
      c.getContext("2d")?.drawImage(image, 0, 0, c.width, c.height);
      width = c.width;
      height = c.height;
      // A GIF frame's delay; browsers show a delay under 20 ms as 100 ms, and so does this.
      const ms = (image.duration ?? 0) / 1000;
      frames.push({ at, image: c });
      at += (ms >= 20 ? ms : 100) / 1000;
      image.close();
    }
    const duration = at;
    const pick = (t: number) => {
      const x = ((t % duration) + duration) % duration;
      let found = frames[0];
      for (const f of frames) {
        if (f.at <= x) found = f;
        else break;
      }
      return found.image;
    };
    return {
      kind: "frames",
      width,
      height,
      duration,
      frameAt: async (t) => pick(t),
      live(start, end) {
        const t0 = performance.now();
        const span = Math.max(0.05, end - start);
        const time = () => start + (((performance.now() - t0) / 1000) % span);
        return { now: () => pick(time()), time, stop: () => {} };
      },
      dispose() {
        frames.length = 0;
      },
    };
  } catch {
    return null;
  } finally {
    decoder.close();
  }
}

// A video, or a GIF or WebP that moves. Null when this browser can't read it as one (a still picture, or no decoder).
export async function openClip(file: Blob): Promise<ClipSource | null> {
  if (file.type.startsWith("video/")) return openVideo(file);
  if (file.type === "image/gif" || file.type === "image/webp") return openFrames(file);
  return null;
}

// Small pictures across the clip, for the trimmer's filmstrip: `count` of them, `height` pixels high, as data: URLs.
export async function filmstrip(source: ClipSource, count: number, height: number, onFrame: (i: number, url: string) => void): Promise<void> {
  const c = document.createElement("canvas");
  const ratio = source.width / Math.max(1, source.height);
  c.height = height;
  c.width = Math.max(1, Math.round(height * Math.min(2, Math.max(0.5, ratio))));
  const ctx = c.getContext("2d");
  if (!ctx) return;
  for (let i = 0; i < count; i++) {
    const t = ((i + 0.5) / count) * source.duration;
    const frame = await source.frameAt(t).catch(() => null);
    if (!frame) continue;
    // Cover the little frame, as the filmstrip's cells do.
    const sw = source.width;
    const sh = source.height;
    const s = Math.max(c.width / sw, c.height / sh);
    ctx.drawImage(frame, (c.width - sw * s) / 2, (c.height - sh * s) / 2, sw * s, sh * s);
    onFrame(i, c.toDataURL("image/jpeg", 0.6));
  }
}
