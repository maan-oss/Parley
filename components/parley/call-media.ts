import type { CallMedia } from "@/lib/types";
import { ensureDevices } from "./permission-store";
import type { Key } from "@/lib/i18n";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";
import { frameCryptoSupported } from "@/lib/call-keys";
import { chosenCamera, deviceChoice, micAudio } from "./call-devices";
import { denoised, warmDenoise } from "./call-denoise";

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
function cameraSize(one = false): MediaTrackConstraints {
  if (!(one || frameCryptoSupported())) return {};
  const upright = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches && window.innerHeight > window.innerWidth;
  return upright ? { width: { ideal: 720 }, height: { ideal: 1280 }, frameRate: { ideal: 30 } } : { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } };
}

// A call's microphone: marked as speech, so the browser tunes its processing and encoding for a voice, and with noise
// cancellation on (Settings → the call's own devices; on unless turned off), put through RNNoise (call-denoise.ts).
function onPhone(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

async function speech(stream: MediaStream): Promise<MediaStream> {
  const mic = stream.getAudioTracks()[0];
  if (!mic) return stream;
  try {
    mic.contentHint = "speech";
  } catch {
    // Not every browser lets it be set; the call sounds as before.
  }
  // On a phone the browser's own echo cancellation and noise suppression do the work: putting the microphone through Web Audio
  // there (RNNoise) can take a phone's audio out of its call mode, which weakens its echo cancellation, and the other person
  // hears themselves.
  if (!deviceChoice().noise || onPhone()) return stream;
  const clean = await denoised(mic);
  if (clean === mic) return stream;
  return new MediaStream([clean, ...stream.getVideoTracks()]);
}

export async function captureForCall(media: CallMedia, one = false): Promise<{ stream: MediaStream | null; problem: Problem | null }> {
  const devices = typeof navigator === "undefined" ? undefined : navigator.mediaDevices;
  // Browsers only offer the microphone on a secure page (HTTPS, or localhost).
  if (!devices?.getUserMedia) return { stream: null, problem: failure("calls.micDenied") };
  // Noise cancellation's files load while the microphone is being opened.
  if (deviceChoice().noise) warmDenoise();
  // The first call: what the microphone (and camera) are for, before the browser asks (permission-store.ts).
  if (!(await ensureDevices(media === "video" ? ["mic", "camera"] : ["mic"]))) return { stream: null, problem: failure(media === "video" ? "calls.cameraDenied" : "calls.micDenied") };
  try {
    return { stream: await speech(await devices.getUserMedia({ audio: micAudio(), video: media === "video" ? cameraVideo(one) : false })), problem: null };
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
export function tuned(d: RTCSessionDescriptionInit): RTCSessionDescriptionInit {
  if (!d.sdp) return d;
  const opus = [...d.sdp.matchAll(/^a=rtpmap:(\d+) opus\/48000/gim)].map((m) => m[1]);
  if (!opus.length) return d;
  const want: Record<string, string> = { useinbandfec: "1", usedtx: "0", stereo: "0", "sprop-stereo": "0", maxaveragebitrate: "64000" };
  const sdp = d.sdp.replace(/^a=fmtp:(\d+) (.*)$/gim, (line, pt: string, params: string) => {
    if (!opus.includes(pt)) return line;
    const map = new Map(params.split(";").map((p) => p.trim()).filter(Boolean).map((p) => p.split("=") as [string, string]));
    for (const [k, v] of Object.entries(want)) map.set(k, v);
    return `a=fmtp:${pt} ${[...map].map(([k, v]) => (v === undefined ? k : `${k}=${v}`)).join(";")}`;
  });
  return { type: d.type, sdp };
}
