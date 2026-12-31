// A round video message recorded in pieces: the pieces joined into one by moving their packets (nothing encoded again), and one cut
// at either end, which does encode it again (a picture can only begin on a whole one), in browsers that can.
import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, EncodedAudioPacketSource, EncodedPacketSink, EncodedVideoPacketSource, Input, Mp4OutputFormat, Output, WebMOutputFormat } from "mediabunny";

export interface Clip {
  blob: Blob;
  seconds: number;
}

const typeOf = (b: Blob) => (b.type || "video/webm").split(";")[0];
const formatOf = (type: string) => (type.includes("mp4") ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat());

export const canCutClips = () => typeof VideoEncoder !== "undefined" && typeof VideoDecoder !== "undefined" && typeof AudioEncoder !== "undefined";

// One file out of several, with its length and where its pictures lie written in it: a browser's own recording says neither, so it
// can't be moved about in.
export async function joinClips(blobs: Blob[]): Promise<Clip | null> {
  const type = typeOf(blobs[0]);
  const target = new BufferTarget();
  const output = new Output({ format: formatOf(type), target });
  let video: EncodedVideoPacketSource | null = null;
  let audio: EncodedAudioPacketSource | null = null;
  let at = 0;
  for (const blob of blobs) {
    const input = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });
    try {
      const v = await input.getPrimaryVideoTrack();
      const a = await input.getPrimaryAudioTrack();
      const vc = await v?.getDecoderConfig();
      const ac = await a?.getDecoderConfig();
      if (!v?.codec || !vc) return null;
      if (!video) {
        video = new EncodedVideoPacketSource(v.codec);
        output.addVideoTrack(video);
        if (a?.codec && ac) {
          audio = new EncodedAudioPacketSource(a.codec);
          output.addAudioTrack(audio);
        }
        await output.start();
      }
      const pictures = new EncodedPacketSink(v).packets();
      const sounds = audio && a && ac ? new EncodedPacketSink(a).packets() : null;
      let p = await pictures.next();
      let s = await sounds?.next();
      let end = at;
      // In the order they are heard and seen, as a file's packets lie.
      while (!p.done || (s && !s.done)) {
        const sound = s && !s.done && (p.done || s.value.timestamp <= p.value.timestamp);
        const packet = sound ? s!.value! : p.value!;
        const timestamp = at + Math.max(0, packet.timestamp);
        end = Math.max(end, timestamp + packet.duration);
        if (sound) {
          await audio!.add(packet.clone({ timestamp }), { decoderConfig: ac! });
          s = await sounds!.next();
        } else {
          await video.add(packet.clone({ timestamp }), { decoderConfig: vc });
          p = await pictures.next();
        }
      }
      at = end;
    } finally {
      input.dispose();
    }
  }
  await output.finalize();
  return target.buffer ? { blob: new Blob([target.buffer], { type }), seconds: at } : null;
}

export async function cutClip(blob: Blob, from: number, to: number): Promise<Clip | null> {
  const type = typeOf(blob);
  const input = new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });
  try {
    const v = await input.getPrimaryVideoTrack();
    const a = await input.getPrimaryAudioTrack();
    const target = new BufferTarget();
    const output = new Output({ format: formatOf(type), target });
    const job = await Conversion.init({
      input,
      output,
      trim: { start: from, end: to },
      video: { codec: v?.codec ?? undefined, bitrate: 600_000, forceTranscode: true },
      audio: { codec: a?.codec ?? undefined, bitrate: 32_000, forceTranscode: true },
    });
    if (!job.isValid) return null;
    await job.execute();
    return target.buffer ? { blob: new Blob([target.buffer], { type }), seconds: to - from } : null;
  } finally {
    input.dispose();
  }
}
