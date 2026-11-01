// Motion photos: the short clip a phone camera keeps with a photo (Google's Motion Photos on Pixel and most Android phones,
// Samsung's Motion photos). Both store it in the same JPEG file, after the picture: Google names its length in the photo's
// XMP (Container:Directory with Item:Semantic="MotionPhoto", or the older GCamera:MicroVideoOffset), and Samsung puts it after
// a "MotionPhoto_Data" marker. Parley sends the clip beside the photo, sealed like it, so the other person can play it.

const LATIN1 = new TextDecoder("latin1");
const MAX_CLIP_BYTES = 40 * 1024 * 1024;

// The clip in a photo file, or null when it isn't a motion photo (or the clip doesn't look like an MP4).
export async function motionClipOf(file: Blob): Promise<Blob | null> {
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
  return start.slice(4, 8) === "ftyp" ? clip : null;
}
