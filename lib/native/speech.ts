// Writing down a voice message that arrived, on the phone, in the Android app (ParleySpeechPlugin.java). Android's own
// on-device recognizer listens to the note's audio rather than the microphone, which it allows from Android 13. The note
// is decoded here into plain 16 kHz samples and handed over in pieces; the phone keeps them in its cache only while it
// listens. In a browser there is no such plugin and nothing here is loaded.
import { hasNativePlugin, nativePlugin } from "./plugin";

// "unsupported": the phone can't write anything down on the device (Android before 13, or no on-device recognizer).
// "unavailable": it can, but not this language.
export type SpeechStatus = "available" | "downloadable" | "unavailable" | "unsupported";

type SpeechPlugin = {
  // Whether the phone can write down `lang` on the device: now, or after it downloads the language. `lang` in the answer is
  // the phone's own tag for it (en-GB when en-US was asked for and only en-GB is there).
  availability(options: { lang: string }): Promise<{ status: SpeechStatus; lang?: string }>;
  // Asks the phone to download the language. "scheduled" means it will, later (on Wi-Fi, say), not now.
  install(options: { lang: string }): Promise<{ state: "installed" | "scheduled" | "failed" }>;
  open(options: { sampleRate: number }): Promise<{ id: string }>;
  append(options: { id: string; data: string }): Promise<void>;
  // Listens to everything appended, then forgets it.
  transcribe(options: { id: string; lang: string }): Promise<{ text: string }>;
  discard(options: { id: string }): Promise<void>;
};

const plugin = nativePlugin<SpeechPlugin>("ParleySpeech");

// The rate Android's recognizer is happiest with, and small enough that a minute is under 2 MB.
const RATE = 16_000;
// Each piece crosses the bridge as base64 text, so pieces stay well under a megabyte.
const PIECE = 384 * 1024;
// Longer notes would sit in the phone's memory whole while they are decoded.
const MAX_SECONDS = 15 * 60;

export function hasPhoneSpeech(): boolean {
  return hasNativePlugin("ParleySpeech", "android");
}

export async function phoneSpeechStatus(lang: string): Promise<{ status: SpeechStatus; lang: string }> {
  const r = await (await plugin()).plugin.availability({ lang });
  return { status: r.status, lang: r.lang || lang };
}

export async function installPhoneSpeech(lang: string): Promise<"installed" | "scheduled" | "failed"> {
  return (await (await plugin()).plugin.install({ lang })).state;
}

// The note as 16-bit samples, one channel, at RATE. decodeAudioData resamples to the context's own rate, so an offline
// context at RATE does both the decoding and the resampling.
async function samplesOf(bytes: ArrayBuffer): Promise<Uint8Array | null> {
  const ctx = new OfflineAudioContext(1, 1, RATE);
  const audio = await ctx.decodeAudioData(bytes);
  if (audio.duration > MAX_SECONDS) return null;
  const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
  const out = new Int16Array(audio.length);
  for (let i = 0; i < audio.length; i++) {
    let sum = 0;
    for (const c of channels) sum += c[i];
    const v = Math.max(-1, Math.min(1, sum / channels.length));
    out[i] = v < 0 ? v * 0x8000 : v * 0x7fff;
  }
  // Android reads the samples little-endian, which is how every phone it runs on lays out an Int16Array.
  return new Uint8Array(out.buffer);
}

function base64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// The words in a note, or null when the note is too long for the phone to take. Throws when the phone refuses.
export async function transcribeOnPhone(bytes: ArrayBuffer, lang: string): Promise<string | null> {
  const samples = await samplesOf(bytes);
  if (!samples) return null;
  const { plugin: p } = await plugin();
  const { id } = await p.open({ sampleRate: RATE });
  try {
    for (let at = 0; at < samples.length; at += PIECE) await p.append({ id, data: base64(samples.subarray(at, at + PIECE)) });
    return (await p.transcribe({ id, lang })).text;
  } catch (err) {
    await p.discard({ id }).catch(() => {});
    throw err;
  }
}
