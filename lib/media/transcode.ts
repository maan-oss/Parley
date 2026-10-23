// Makes a clip smaller before it is sent, in the browser, with WebCodecs (the phone's own video encoder where it has one)
// through Mediabunny (MPL-2.0, https://mediabunny.dev), which reads MP4, MOV, WebM and MKV and writes MP4 or WebM. H.264
// with AAC (or Opus) in MP4 plays everywhere, so it is tried first; a browser that can't make H.264 makes VP8 or VP9 in
// WebM. The picture keeps its shape and the way up it was filmed, and the clip keeps its length. Runs in a worker
// (video-worker.ts) where the browser allows, otherwise on the page (video-compress.ts). Loaded only when a clip is sent.
import {
  BlobSource,
  BufferTarget,
  Conversion,
  ConversionCanceledError,
  Input,
  MATROSKA,
  MP4,
  Mp4OutputFormat,
  Output,
  QTFF,
  Quality,
  WEBM,
  WebMOutputFormat,
  canEncodeAudio,
  getFirstEncodableVideoCodec,
  type ConversionAudioOptions,
} from "mediabunny";
import type { MediaQuality } from "@/lib/types";
import { VIDEO_TARGETS, targetSize, videoBitrate } from "./video-plan";

export type TranscodeResult =
  | { ok: true; data: ArrayBuffer; mime: string; width: number; height: number; duration: number }
  | { ok: false; reason: string };

export interface TranscodeControl {
  onProgress: (fraction: number) => void;
  // Called once the work can be stopped; the function it is given stops it.
  onCancellable: (cancel: () => void) => void;
}

export async function transcode(file: Blob, quality: MediaQuality, control: TranscodeControl): Promise<TranscodeResult> {
  const target = VIDEO_TARGETS[quality];
  const input = new Input({ source: new BlobSource(file), formats: [MP4, QTFF, WEBM, MATROSKA] });
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video) return { ok: false, reason: "no video" };
    if (!(await video.canDecode())) return { ok: false, reason: "can't decode" };
    const dw = await video.getDisplayWidth();
    const dh = await video.getDisplayHeight();
    const size = targetSize(dw, dh, quality);
    const bitrate = videoBitrate(size.width, size.height, quality);
    const codec = await getFirstEncodableVideoCodec(["avc", "vp8", "vp9"], { width: size.width, height: size.height, bitrate });
    if (!codec) return { ok: false, reason: "no encoder" };
    const mp4 = codec === "avc";
    let fps: number | undefined;
    try {
      const stats = await video.computePacketStats(120);
      if (stats.averagePacketRate > target.maxFps + 1) fps = target.maxFps;
    } catch {
      fps = undefined;
    }

    const sound = await input.getPrimaryAudioTrack();
    let audio: ConversionAudioOptions | undefined;
    if (sound) {
      const channels = Math.min(2, (await sound.getNumberOfChannels()) || 2);
      const sampleRate = 48_000;
      const aac = mp4 && (await canEncodeAudio("aac", { numberOfChannels: channels, sampleRate, bitrate: target.aacBps }));
      const opus = !aac && (await canEncodeAudio("opus", { numberOfChannels: channels, sampleRate, bitrate: target.opusBps }));
      // With no encoder for either, the sound is copied as it is when the container takes it.
      audio = aac || opus
        ? { codec: aac ? "aac" : "opus", quality: new Quality({ bitrate: aac ? target.aacBps : target.opusBps }), numberOfChannels: channels, sampleRate, forceTranscode: true }
        : {};
    }

    const output = new Output({ format: mp4 ? new Mp4OutputFormat({ fastStart: "in-memory" }) : new WebMOutputFormat(), target: new BufferTarget() });
    const conversion = await Conversion.init({
      input,
      output,
      tracks: "primary",
      video: { width: size.width, height: size.height, fit: "fill", codec, quality: new Quality({ bitrate, bitrateMode: "variable" }), forceTranscode: true, ...(fps ? { frameRate: fps } : {}) },
      ...(audio ? { audio } : {}),
      showWarnings: false,
    });
    // A clip that would lose its picture or its sound goes as it is instead.
    if (!conversion.isValid || conversion.discardedTracks.some((d) => d.reason !== "discarded_by_user" && (d.track.type === "video" || d.track.type === "audio"))) {
      return { ok: false, reason: conversion.discardedTracks.map((d) => d.reason).join(",") || "invalid" };
    }
    conversion.onProgress = (p) => control.onProgress(Math.max(0, Math.min(1, p)));
    control.onCancellable(() => void conversion.cancel());
    await conversion.execute();
    const data = output.target.buffer;
    if (!data) return { ok: false, reason: "empty" };
    const duration = await input.computeDuration().catch(() => 0);
    return { ok: true, data, mime: mp4 ? "video/mp4" : "video/webm", width: size.width, height: size.height, duration };
  } catch (err) {
    return { ok: false, reason: err instanceof ConversionCanceledError ? "cancelled" : String(err).slice(0, 200) };
  } finally {
    input.dispose();
  }
}
