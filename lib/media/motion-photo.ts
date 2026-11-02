// Motion photos: the short clip a phone camera keeps with a photo (Google's Motion Photos on Pixel and most Android phones,
// Samsung's Motion photos). Both store it in the same JPEG file, after the picture: Google names its length in the photo's
// XMP (Container:Directory with Item:Semantic="MotionPhoto", or the older GCamera:MicroVideoOffset), and Samsung puts it after
// a "MotionPhoto_Data" marker. Parley sends the clip beside the photo, sealed like it, so the other person can play it.
//
// Before it goes, the send preview (photo-editor.tsx, motion-strip.tsx) shows the clip as a strip of frames to pick the
// photo from: the camera's own moment (Google says where in the clip it is, MotionPhotoPresentationTimestampUs) or any
// other. The frames are read here, in the browser, from the clip itself.

const LATIN1 = new TextDecoder("latin1");
const MAX_CLIP_BYTES = 40 * 1024 * 1024;

export interface MotionPhoto {
  clip: Blob;
  // Where in the clip the photo itself was taken, in seconds, when the camera says (Google does; Samsung doesn't).
  stillAt: number | null;
}

// The clip in a photo file, or null when it isn't a motion photo (or the clip doesn't look like an MP4).
export async function motionClipOf(file: Blob): Promise<Blob | null> {
  return (await motionPhotoOf(file))?.clip ?? null;
}

export async function motionPhotoOf(file: Blob): Promise<MotionPhoto | null> {
  if (file.type && file.type !== "image/jpeg") return null;
  if (file.size < 64 * 1024) return null;
  const head = LATIN1.decode(new Uint8Array(await file.slice(0, Math.min(file.size, 256 * 1024)).arrayBuffer()));
  let length = 0;
  // Google, current: the directory lists the clip (Semantic MotionPhoto) with its length.
  const item = /Item:Semantic="MotionPhoto"[^>]*?Item:Length="(\d+)"|Item:Length="(\d+)"[^>]*?Item:Semantic="MotionPhoto"/.exec(head);
  if (item) length = Number(item[1] ?? item[2]);
  // Google, earlier: the clip's offset from the end of the file.
  if (!length) {
    const micro = /MicroVideoOffset="(\d+)"|<GCamera:MicroVideoOffset>(\d+)</.exec(head);
    if (micro) length = Number(micro[1] ?? micro[2]);
  }
  let clip: Blob | null = null;
  if (length > 0 && length < file.size) {
    clip = file.slice(file.size - length, file.size, "video/mp4");
  } else {
    // Samsung: the clip follows its marker near the end of the file.
    const tailStart = Math.max(0, file.size - MAX_CLIP_BYTES - 1024);
    const tail = LATIN1.decode(new Uint8Array(await file.slice(tailStart).arrayBuffer()));
    const at = tail.indexOf("MotionPhoto_Data");
    if (at >= 0) clip = file.slice(tailStart + at + "MotionPhoto_Data".length, file.size, "video/mp4");
    else if (/MotionPhoto="1"|<GCamera:MotionPhoto>1</.test(head)) {
      // Marked as a motion photo without a length: the clip is the MP4 that starts after the picture.
      const box = tail.lastIndexOf("ftyp");
      if (box >= 4) clip = file.slice(tailStart + box - 4, file.size, "video/mp4");
    }
  }
  if (!clip || clip.size < 8 * 1024 || clip.size > MAX_CLIP_BYTES) return null;
  // An MP4 starts with a box whose type is "ftyp" (bytes 4 to 8).
  const start = LATIN1.decode(new Uint8Array(await clip.slice(0, 12).arrayBuffer()));
  if (start.slice(4, 8) !== "ftyp") return null;
  // Microseconds into the clip; -1 means the camera didn't say.
  const shown = /MotionPhotoPresentationTimestampUs="(-?\d+)"|MotionPhotoPresentationTimestampUs>(-?\d+)</.exec(head);
  const us = shown ? Number(shown[1] ?? shown[2]) : -1;
  return { clip, stillAt: us >= 0 ? us / 1_000_000 : null };
}

// ----- Frames -----

// A clip opened for reading frames: a video element of its own, never shown, without sound.
export interface ClipReader {
  duration: number;
  width: number;
  height: number;
  // The picture at `t` seconds, at the clip's own size, or at most `side` pixels on its longer side.
  frame(t: number, side?: number): Promise<HTMLCanvasElement>;
  close(): void;
}

function once(el: HTMLMediaElement, ok: string, timeout = 8000): Promise<void> {
  return new Promise((resolve, reject) => {
    const done = () => {
      clearTimeout(timer);
      el.removeEventListener(ok, done);
      el.removeEventListener("error", fail);
      resolve();
    };
    const fail = () => {
      clearTimeout(timer);
      el.removeEventListener(ok, done);
      el.removeEventListener("error", fail);
      reject(new Error("clip"));
    };
    const timer = setTimeout(fail, timeout);
    el.addEventListener(ok, done);
    el.addEventListener("error", fail);
  });
}

export async function openClip(url: string): Promise<ClipReader> {
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = url;
  await once(video, "loadeddata");
  const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
  if (!duration || !video.videoWidth) throw new Error("clip");
  // One seek at a time: each frame waits for the one before it.
  let chain: Promise<unknown> = Promise.resolve();
  const frame = (t: number, side?: number) => {
    const run = chain.then(async () => {
      const at = Math.max(0, Math.min(duration - 0.01, t));
      if (Math.abs(video.currentTime - at) > 0.001) {
        const seeked = once(video, "seeked");
        video.currentTime = at;
        await seeked;
      }
      const k = side ? Math.min(1, side / Math.max(video.videoWidth, video.videoHeight)) : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(video.videoWidth * k));
      canvas.height = Math.max(1, Math.round(video.videoHeight * k));
      canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
      return canvas;
    });
    chain = run.catch(() => undefined);
    return run;
  };
  return {
    duration,
    width: video.videoWidth,
    height: video.videoHeight,
    frame,
    close: () => {
      video.removeAttribute("src");
      video.load();
    },
  };
}
