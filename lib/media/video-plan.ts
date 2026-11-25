import type { MediaQuality } from "@/lib/types";

// The sizes a video is sent at, as WhatsApp does: standard by default, about 720p at 1.2 Mbps (about 9 MB a minute,
// sound included), so a clip costs the sender and everyone in the chat a fraction of what the camera wrote; HD when asked
// for, 1080p at 4.5 Mbps. Sound goes at 96 kbps AAC (128 in HD), or Opus at 64 (96) where the browser can't make AAC.
// A clip already at or under the size it would be made is sent as it is.

export interface VideoTarget {
  // The longer side, in pixels. A clip smaller than this keeps its size.
  side: number;
  videoBps: number;
  aacBps: number;
  opusBps: number;
  // The most frames a second it keeps; a 60 fps clip goes at 30 in standard.
  maxFps: number;
}

export const VIDEO_TARGETS: Record<MediaQuality, VideoTarget> = {
  standard: { side: 1280, videoBps: 1_200_000, aacBps: 96_000, opusBps: 64_000, maxFps: 30 },
  hd: { side: 1920, videoBps: 4_500_000, aacBps: 128_000, opusBps: 96_000, maxFps: 60 },
};

// What a clip is sent as, judged from its size, length and picture: whether it is made smaller, and about how big it goes.
export interface VideoPlan {
  compress: boolean;
  bytes: number;
}

// A clip whose own rate is within a quarter of the target's isn't worth making again: it would come out about as big.
const WORTH = 1.25;
// The container and the encoder's swings around the rate it is asked for.
const OVERHEAD = 1.04;
// The smaller clip is made in memory (lib/media/transcode.ts keeps it until it is done), so a clip that would still be over
// this once made smaller goes as it is instead, read and sent a part at a time: no file of gigabytes is ever held whole.
const COMPRESS_MAX_BYTES = 256 * 1024 * 1024;

export function planVideo(src: { bytes: number; seconds: number; width: number; height: number }, quality: MediaQuality): VideoPlan {
  const t = VIDEO_TARGETS[quality];
  // Nothing known about the clip (the browser can't read it): it is tried, and goes as it is if that fails.
  if (!(src.seconds > 0) || !src.width || !src.height) return { compress: src.bytes <= COMPRESS_MAX_BYTES, bytes: src.bytes };
  const size = targetSize(src.width, src.height, quality);
  const bps = videoBitrate(size.width, size.height, quality) + t.opusBps;
  const own = (src.bytes * 8) / src.seconds;
  if (Math.max(src.width, src.height) <= t.side && own <= bps * WORTH) return { compress: false, bytes: src.bytes };
  const made = Math.round(((bps * src.seconds) / 8) * OVERHEAD);
  return made >= src.bytes * 0.9 || made > COMPRESS_MAX_BYTES ? { compress: false, bytes: src.bytes } : { compress: true, bytes: made };
}

// What the video editor asks for (components/parley/status-video-editor.tsx): the stretch to keep, a quarter turn clockwise,
// mirrored after the turn, the part of the turned picture to keep, and the sound left out. The crop is in the turned (and
// mirrored) picture's own pixels.
export interface VideoEdit {
  start?: number;
  end?: number;
  rotate?: 0 | 90 | 180 | 270;
  flip?: boolean;
  crop?: { left: number; top: number; width: number; height: number };
  mute?: boolean;
}

export function isEdited(edit: VideoEdit | undefined): boolean {
  return !!edit && (edit.start !== undefined || edit.end !== undefined || !!edit.rotate || !!edit.flip || !!edit.crop || !!edit.mute);
}

// About how big a clip made in the video editor goes (it is always made, at this size and length).
export function editedBytes(width: number, height: number, seconds: number, quality: MediaQuality): number {
  const size = targetSize(width, height, quality);
  return Math.round((((videoBitrate(size.width, size.height, quality) + VIDEO_TARGETS[quality].opusBps) * seconds) / 8) * OVERHEAD);
}

// The picture size a clip is made at: its own when it fits, otherwise its longer side brought down to the target's. Even
// numbers, as encoders need.
export function targetSize(width: number, height: number, quality: MediaQuality): { width: number; height: number } {
  const side = VIDEO_TARGETS[quality].side;
  const scale = Math.min(1, side / Math.max(width, height));
  const even = (n: number) => Math.max(2, Math.round((n * scale) / 2) * 2);
  return { width: even(width), height: even(height) };
}

// The video bitrate for a picture of this size: the target's, less for a picture well under the target's size.
export function videoBitrate(width: number, height: number, quality: MediaQuality): number {
  const t = VIDEO_TARGETS[quality];
  const full = t.side * Math.round((t.side * 9) / 16);
  return Math.round(t.videoBps * Math.max(0.35, Math.min(1, (width * height) / full)));
}
