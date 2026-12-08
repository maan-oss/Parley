import type { CallMedia } from "@/lib/types";
import { ensureDevices } from "./permission-store";
import type { Key } from "@/lib/i18n";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";
import { frameCryptoSupported } from "@/lib/call-keys";
import { chosenCamera, deviceChoice, micAudio } from "./call-devices";
import { denoised, warmDenoise } from "./call-denoise";
import { ctime } from "@/lib/client-timing";

// The microphone and camera for a call, and what to say when one of them can't be used. Shared by the
// one-to-one and the group call controllers, and by the call screens that explain a problem.

type CallDevice = "mic" | "camera";
type Problem = Pick<Failure, "error" | "code" | "vars">;

// Which device went wrong and how: refused (the person or the browser said no), missing, or busy (another
// app has it). Kept as an error code, so it shows in the person's language.
export function deviceProblem(device: CallDevice, err: unknown): Problem {
  const name = (err as { name?: string } | null)?.name ?? "";
  const how = name === "NotFoundError" || name === "OverconstrainedError" ? "Missing" : name === "NotReadableError" || name === "AbortError" ? "Busy" : "Denied";
  return failure(`calls.${device}${how}` as ErrorCode);
}

// How to put each problem right, said after it on the call screen.
export const DEVICE_FIX: Partial<Record<string, Key>> = {
  "calls.micDenied": "calls.fix.micDenied",
  "calls.micMissing": "calls.fix.micMissing",
  "calls.micBusy": "calls.fix.micBusy",
  "calls.cameraDenied": "calls.fix.cameraDenied",
  "calls.cameraMissing": "calls.fix.cameraMissing",
  "calls.cameraBusy": "calls.fix.cameraBusy",
};

// The device a problem is about, for its icon. Null for anything that isn't about a device.
export function problemDevice(problem: Pick<Failure, "code"> | null | undefined): CallDevice | null {
  const code = problem?.code ?? "";
  if (code.startsWith("calls.mic")) return "mic";
  if (code.startsWith("calls.camera")) return "camera";
  return null;
}

// The microphone, and the camera too for a video call. A camera that can't be used doesn't stop the call: it
// goes on with voice, and the problem says why. Without a microphone there is no call.
// The camera a call asks for: the front one. In a browser whose group calls go through the media server (it can encrypt each
// frame, see frameCryptoSupported), at 1280 by 720 (or the nearest the camera has), 30 frames a second: it goes up in three
// sizes and each person gets the one their tile needs (video-layers.ts). Elsewhere a group call is mesh, which sends a copy
// to each person, so the camera stays at the browser's own size (640 by 480, usually).
// A camera picked on a computer (call-devices.ts) is asked for by name instead of by facing.
// A one-to-one call (`one`) always asks for 1280 by 720 at 30 frames a second: one picture goes to one person, and the
// browser sends less of it on a slow line by itself.
export function cameraVideo(one = false): MediaTrackConstraints {
  const picked = chosenCamera();
  return { ...(picked ? { deviceId: { ideal: picked } } : { facingMode: "user" }), ...cameraSize(one) };
}

// The size and rate a call's camera is asked for (see cameraVideo).
// A phone held upright asks for an upright picture: asked for a wide one, a phone's camera starts wide and turns upright a
// moment later, and the face in the picture jumps in size as it does.
// On a phone the browser is also told not to cut the camera's picture down to the asked shape (resizeMode "none"): Chrome
// otherwise crops a camera that only gives wide pictures to an upright band, which is the picture zoomed three times. The
// nearest size the camera really gives is taken whole, and a picture that comes the other way round is shown whole on
// the other phone (call-screen.tsx, turnedOtherWay).
function cameraSize(one = false): MediaTrackConstraints {
  const phone = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
  const whole = phone ? ({ resizeMode: "none" } as MediaTrackConstraints) : {};
  if (!(one || frameCryptoSupported())) return whole;
  const upright = phone && window.innerHeight > window.innerWidth;
  return { ...(upright ? { width: { ideal: 720 }, height: { ideal: 1280 } } : { width: { ideal: 1280 }, height: { ideal: 720 } }), frameRate: { ideal: 30 }, ...whole };
}

// A call's microphone: marked as speech, so the browser tunes its processing and encoding for a voice, and with noise
// cancellation on (Settings → the call's own devices; on unless turned off), put through RNNoise (call-denoise.ts).
function onPhone(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

// The microphone marked as carrying speech. Not every browser lets it be set; the call sounds as before.
function forSpeech(mic: MediaStreamTrack) {
  try {
    mic.contentHint = "speech";
  } catch {
    // As before.
  }
}

// On a phone the browser's own echo cancellation and noise suppression do the work: putting the microphone through Web Audio
// there (RNNoise) can take a phone's audio out of its call mode, which weakens its echo cancellation, and the other person
// hears themselves.
const wantsClean = () => deviceChoice().noise && !onPhone();

async function speech(stream: MediaStream): Promise<MediaStream> {
  const mic = stream.getAudioTracks()[0];
  if (!mic) return stream;
  forSpeech(mic);
  if (!wantsClean()) return stream;
  const clean = await denoised(mic);
  if (clean === mic) return stream;
  return new MediaStream([clean, ...stream.getVideoTracks()]);
}

// While a call rings: what opening the microphone will need is fetched now (noise cancellation's files, where it is used), so
// answering waits only on the microphone itself.
export function warmCapture(): void {
  if (wantsClean()) warmDenoise();
}

// `later`: noise cancellation (where it is used) is not waited for. The microphone comes back as it is, and `clean` resolves to
// its cleaned sound once that is running (a fifth of a second on), to be put in its place; or to the microphone itself, when it
// can't be cleaned. Whoever takes `clean` stops it when done with it (stopping it stops the microphone too).
export async function captureForCall(media: CallMedia, one = false, later = false): Promise<{ stream: MediaStream | null; problem: Problem | null; clean?: Promise<MediaStreamTrack> }> {
  const devices = typeof navigator === "undefined" ? undefined : navigator.mediaDevices;
  // Browsers only offer the microphone on a secure page (HTTPS, or localhost).
  if (!devices?.getUserMedia) return { stream: null, problem: failure("calls.micDenied") };
  // Noise cancellation's files load while the microphone is being opened.
  if (deviceChoice().noise) warmDenoise();
  // The first call: what the microphone (and camera) are for, before the browser asks (permission-store.ts).
  if (!(await ensureDevices(media === "video" ? ["mic", "camera"] : ["mic"]))) return { stream: null, problem: failure(media === "video" ? "calls.cameraDenied" : "calls.micDenied") };
  ctime("capture.allowed");
  try {
    const opened = await devices.getUserMedia({ audio: micAudio(), video: media === "video" ? cameraVideo(one) : false });
    ctime("capture.opened");
    const mic = opened.getAudioTracks()[0];
    if (later && mic) {
      forSpeech(mic);
      return { stream: opened, problem: null, ...(wantsClean() ? { clean: denoised(mic) } : {}) };
    }
    return { stream: await speech(opened), problem: null };
  } catch (err) {
    if (media !== "video") return { stream: null, problem: deviceProblem("mic", err) };
    // One of the two failed. Asking for the microphone alone tells which.
    try {
      return { stream: await speech(await devices.getUserMedia({ audio: micAudio() })), problem: deviceProblem("camera", err) };
    } catch (micErr) {
      return { stream: null, problem: deviceProblem("mic", micErr) };
    }
  }
}

// A camera on the other side of the device (the back camera on a phone), when there is one.
export async function cameraFacing(facing: "user" | "environment", one = false): Promise<MediaStreamTrack | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { ...cameraSize(one), facingMode: { exact: facing } } });
    return stream.getVideoTracks()[0] ?? null;
  } catch {
    return null;
  }
}

// Opens the microphone again with the person's current choices (a different microphone, or noise cancellation changed).
// Null when it can't be opened; the call keeps the one it has.
export async function reopenMic(): Promise<MediaStreamTrack | null> {
  try {
    const stream = await speech(await navigator.mediaDevices.getUserMedia({ audio: micAudio() }));
    return stream.getAudioTracks()[0] ?? null;
  } catch {
    return null;
  }
}

// Opens one particular microphone for this call only, not kept as the person's choice: in Chrome on an Android phone the
// microphone chosen also says where the call's sound plays ("Speakerphone" or "Headset earpiece"), so the speaker key opens
// the matching one. Null when it can't be opened.
export async function openMicOn(deviceId: string): Promise<MediaStreamTrack | null> {
  try {
    const stream = await speech(await navigator.mediaDevices.getUserMedia({ audio: { ...micAudio(), deviceId: { exact: deviceId } } }));
    return stream.getAudioTracks()[0] ?? null;
  } catch {
    return null;
  }
}

// Opens a camera by its id. Null when it can't be opened.
export async function openCamera(deviceId: string, one = false): Promise<MediaStreamTrack | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: deviceId }, ...cameraSize(one) } });
    return stream.getVideoTracks()[0] ?? null;
  } catch {
    return null;
  }
}

// Opus as a call wants it, set in the description this side sends: forward error correction on (a lost packet is rebuilt
// from the next, rather than heard as a click), no silence suppression (whose "comfort noise" hisses between words), one
// channel, and room for up to 64 kbps, so a voice sounds full rather than thin.
// A one-to-one call's sound and picture, set up to sound and look better than a phone app's call:
// - The voice: Opus at up to 48 kbps, full band (the whole range a voice has, not a phone line's narrow slice), each packet
//   carrying a little of the one before (forward error correction) and, where both browsers can, a second copy of the last
//   one alongside (RED, as Google Meet sends it), so a lost packet on a mobile network is not heard as a gap.
// - The picture: H.264 High first (every phone and computer encodes it in hardware, so it stays sharp and smooth without
//   heating the phone), then VP9; 720p at 30 frames a second, up to 2.5 Mbps, and starting at 1 Mbps rather than the browser's
//   usual 300 kbps, so it is sharp from the first second instead of after a blurry few.
const VOICE_KBPS = 48000;
const START_KBPS = 1000;
const MIN_KBPS = 150;
const MAX_KBPS = 2500;

export function tuned(d: RTCSessionDescriptionInit): RTCSessionDescriptionInit {
  if (!d.sdp) return d;
  const opus = new Set([...d.sdp.matchAll(/^a=rtpmap:(\d+) opus\/48000/gim)].map((m) => m[1]));
  const video = new Set([...d.sdp.matchAll(/^a=rtpmap:(\d+) (H264|VP9|VP8|AV1)\/90000/gim)].map((m) => m[1]));
  const set = (params: string, want: Record<string, string>) => {
    const map = new Map(params.split(";").map((p) => p.trim()).filter(Boolean).map((p) => p.split("=") as [string, string]));
    for (const [k, v] of Object.entries(want)) map.set(k, v);
    return [...map].map(([k, v]) => (v === undefined ? k : `${k}=${v}`)).join(";");
  };
  const voice = { useinbandfec: "1", usedtx: "0", stereo: "0", "sprop-stereo": "0", maxaveragebitrate: String(VOICE_KBPS), maxplaybackrate: "48000" };
  const picture = { "x-google-start-bitrate": String(START_KBPS), "x-google-min-bitrate": String(MIN_KBPS), "x-google-max-bitrate": String(MAX_KBPS) };
  const fmtp = new Set<string>();
  let sdp = d.sdp.replace(/^a=fmtp:(\d+) (.*)$/gim, (line, pt: string, params: string) => {
    fmtp.add(pt);
    if (opus.has(pt)) return `a=fmtp:${pt} ${set(params, voice)}`;
    if (video.has(pt)) return `a=fmtp:${pt} ${set(params, picture)}`;
    return line;
  });
  // A codec with no parameters of its own (VP8, often) gets a line for them, after its name.
  sdp = sdp.replace(/^a=rtpmap:(\d+) [^\r\n]*/gim, (line, pt: string) => {
    if (fmtp.has(pt)) return line;
    if (video.has(pt)) return `${line}\r\na=fmtp:${pt} ${set("", picture)}`;
    if (opus.has(pt)) return `${line}\r\na=fmtp:${pt} ${set("", voice)}`;
    return line;
  });
  return { type: d.type, sdp };
}

// The codecs a call's two directions use, in order: the voice with its redundant copy (RED) first where the browser has it,
// then Opus; the picture in H.264 High, then H.264's other profiles, then VP9, AV1 and VP8. Everything else the browser lists
// (retransmission, error correction) is kept after them, so a lost picture packet is still sent again.
function ordered(kind: "audio" | "video"): RTCRtpCodec[] | null {
  const caps = typeof RTCRtpReceiver !== "undefined" ? RTCRtpReceiver.getCapabilities?.(kind)?.codecs : undefined;
  if (!caps?.length) return null;
  const rank = (c: RTCRtpCodec): number => {
    const mime = c.mimeType.toLowerCase();
    if (kind === "audio") return mime === "audio/red" ? 0 : mime === "audio/opus" ? 1 : 9;
    if (mime === "video/h264") {
      const profile = /profile-level-id=([0-9a-f]{2})/i.exec(c.sdpFmtpLine ?? "")?.[1]?.toLowerCase();
      const packetized = /packetization-mode=1/.test(c.sdpFmtpLine ?? "");
      return (profile === "64" ? 0 : profile === "4d" ? 1 : 2) + (packetized ? 0 : 0.5);
    }
    return mime === "video/vp9" ? 3 : mime === "video/av1" ? 4 : mime === "video/vp8" ? 5 : 9;
  };
  return caps.map((c, i) => ({ c, i, r: rank(c) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.c);
}

// Puts that order on a connection's transceivers. Before an offer is made (the caller) or answered (the one called).
export function preferCodecs(pc: RTCPeerConnection) {
  for (const t of pc.getTransceivers()) {
    const kind = t.receiver.track?.kind as "audio" | "video" | undefined;
    if (!kind || typeof t.setCodecPreferences !== "function") continue;
    const list = ordered(kind);
    if (!list) continue;
    try {
      t.setCodecPreferences(list);
    } catch {
      // The browser refused the list: it keeps its own order.
    }
  }
}
