// Music on a status update: a song from the person's own files, cut in the browser to the stretch they picked, so only those
// seconds go up (sealed like the update's photo). Loaded only when music is added.
import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, Quality, WebMOutputFormat, canEncodeAudio } from "mediabunny";

// How long the music plays on an update, as WhatsApp's does.
export const MUSIC_SECONDS = 15;
// The largest song file that can be picked (a long, high-quality track), and the largest that may go up whole when it can't be cut.
export const MUSIC_PICK_MAX_BYTES = 60 * 1024 * 1024;
export const MUSIC_WHOLE_MAX_BYTES = 12 * 1024 * 1024;

// The loudness along a song as `bars` values from 0 to 1, to draw it and pick a stretch from; and its length in seconds.
export async function songShape(file: Blob, bars = 96): Promise<{ peaks: number[]; duration: number }> {
  const ctx = new OfflineAudioContext(1, 1, 22_050);
  const audio = await ctx.decodeAudioData(await file.arrayBuffer());
  const data = audio.getChannelData(0);
  const step = Math.max(1, Math.floor(data.length / bars));
  const peaks: number[] = [];
  let top = 0;
  for (let b = 0; b < bars; b++) {
    let sum = 0;
    const from = b * step;
    const to = Math.min(data.length, from + step);
    // A root mean square over the bar, sampled every few samples: close enough to draw, and quick for a whole song.
    let n = 0;
    for (let i = from; i < to; i += 16) {
      sum += data[i] * data[i];
      n++;
    }
    const v = Math.sqrt(sum / Math.max(1, n));
    peaks.push(v);
    top = Math.max(top, v);
  }
  return { peaks: peaks.map((v) => (top ? Math.max(0.06, v / top) : 0.06)), duration: audio.duration };
}

// The picked stretch of a song as its own small file: AAC in MP4 where the browser can make it, otherwise Opus in WebM.
// Null when the browser can't cut this file; the caller then sends it whole, starting at `start`.
export async function cutSong(file: Blob, start: number, seconds = MUSIC_SECONDS): Promise<{ blob: Blob; mime: string } | null> {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
  try {
    const track = await input.getPrimaryAudioTrack();
    if (!track || !(await track.canDecode())) return null;
    const channels = Math.min(2, (await track.getNumberOfChannels()) || 2);
    const sampleRate = 44_100;
    const aac = await canEncodeAudio("aac", { numberOfChannels: channels, sampleRate, bitrate: 128_000 });
    const opus = !aac && (await canEncodeAudio("opus", { numberOfChannels: channels, sampleRate: 48_000, bitrate: 96_000 }));
    if (!aac && !opus) return null;
    const output = new Output({ format: aac ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat(), target: new BufferTarget() });
    const conversion = await Conversion.init({
      input,
      output,
      tracks: "primary",
      video: { discard: true },
      audio: { codec: aac ? "aac" : "opus", quality: new Quality({ bitrate: aac ? 128_000 : 96_000 }), numberOfChannels: channels, sampleRate: aac ? sampleRate : 48_000, forceTranscode: true },
      trim: { start, end: start + seconds },
      showWarnings: false,
    });
    if (!conversion.isValid) return null;
    await conversion.execute();
    const data = output.target.buffer;
    if (!data) return null;
    const mime = aac ? "audio/mp4" : "audio/webm";
    return { blob: new Blob([data], { type: mime }), mime };
  } catch {
    return null;
  } finally {
    input.dispose();
  }
}
