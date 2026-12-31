// Pieces of a recording joined into one, and a recording cut at either end, by moving its packets from one file to another:
// nothing is encoded again, so it loses nothing, takes a moment, and works in browsers with no codecs of their own to lend.
import { ALL_FORMATS, BlobSource, BufferTarget, EncodedAudioPacketSource, EncodedPacketSink, Input, Mp4OutputFormat, OggOutputFormat, Output, WebMOutputFormat } from "mediabunny";

export interface SoundPart {
  blob: Blob;
  // Seconds into it. Missing: from its start, or to its end.
  from?: number;
  to?: number;
}

export async function joinSound(parts: SoundPart[]): Promise<{ blob: Blob; seconds: number } | null> {
  const type = (parts[0]?.blob.type || "audio/webm").split(";")[0];
  const format = type.includes("ogg") ? new OggOutputFormat() : type.includes("mp4") ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat();
  const target = new BufferTarget();
  const output = new Output({ format, target });
  let source: EncodedAudioPacketSource | null = null;
  let at = 0;
  for (const part of parts) {
    const input = new Input({ source: new BlobSource(part.blob), formats: ALL_FORMATS });
    try {
      const track = await input.getPrimaryAudioTrack();
      const config = await track?.getDecoderConfig();
      if (!track?.codec || !config) return null;
      if (!source) {
        source = new EncodedAudioPacketSource(track.codec);
        output.addAudioTrack(source);
        await output.start();
      }
      const from = part.from ?? 0;
      const to = part.to ?? Infinity;
      let base: number | null = null;
      let end = at;
      for await (const packet of new EncodedPacketSink(track).packets()) {
        const middle = packet.timestamp + packet.duration / 2;
        if (middle < from) continue;
        if (middle > to) break;
        base ??= packet.timestamp;
        const timestamp = at + packet.timestamp - base;
        await source.add(packet.clone({ timestamp }), { decoderConfig: config });
        end = timestamp + packet.duration;
      }
      at = end;
    } finally {
      input.dispose();
    }
  }
  if (!source || at === 0) return null;
  await output.finalize();
  return target.buffer ? { blob: new Blob([target.buffer], { type }), seconds: at } : null;
}
