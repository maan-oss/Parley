import type { CallMedia } from "@/lib/types";
import { ensureDevice } from "./permission-store";
import type { Key } from "@/lib/i18n";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";
import { frameCryptoSupported } from "@/lib/call-keys";
import { chosenCamera, micAudio } from "./call-devices";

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
export function cameraVideo(): MediaTrackConstraints {
  const picked = chosenCamera();
  return { ...(picked ? { deviceId: { ideal: picked } } : { facingMode: "user" }), ...cameraSize() };
}

// The size and rate a call's camera is asked for (see cameraVideo).
function cameraSize(): MediaTrackConstraints {
  return frameCryptoSupported() ? { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } } : {};
}

export async function captureForCall(media: CallMedia): Promise<{ stream: MediaStream | null; problem: Problem | null }> {
  const devices = typeof navigator === "undefined" ? undefined : navigator.mediaDevices;
  // Browsers only offer the microphone on a secure page (HTTPS, or localhost).
  if (!devices?.getUserMedia) return { stream: null, problem: failure("calls.micDenied") };
  // The first call: what the microphone (and camera) are for, before the browser asks (permission-store.ts).
  if (!(await ensureDevice(media === "video" ? "camera" : "mic"))) return { stream: null, problem: failure(media === "video" ? "calls.cameraDenied" : "calls.micDenied") };
  try {
    return { stream: await devices.getUserMedia({ audio: micAudio(), video: media === "video" ? cameraVideo() : false }), problem: null };
  } catch (err) {
    if (media !== "video") return { stream: null, problem: deviceProblem("mic", err) };
    // One of the two failed. Asking for the microphone alone tells which.
    try {
      return { stream: await devices.getUserMedia({ audio: micAudio() }), problem: deviceProblem("camera", err) };
    } catch (micErr) {
      return { stream: null, problem: deviceProblem("mic", micErr) };
    }
  }
}

// A camera on the other side of the device (the back camera on a phone), when there is one.
export async function cameraFacing(facing: "user" | "environment"): Promise<MediaStreamTrack | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { ...cameraSize(), facingMode: { exact: facing } } });
    return stream.getVideoTracks()[0] ?? null;
  } catch {
    return null;
  }
}

// Opens the microphone again with the person's current choices (a different microphone, or noise cancellation changed).
// Null when it can't be opened; the call keeps the one it has.
export async function reopenMic(): Promise<MediaStreamTrack | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: micAudio() });
    return stream.getAudioTracks()[0] ?? null;
  } catch {
    return null;
  }
}

// Opens a camera by its id. Null when it can't be opened.
export async function openCamera(deviceId: string): Promise<MediaStreamTrack | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: deviceId }, ...cameraSize() } });
    return stream.getVideoTracks()[0] ?? null;
  } catch {
    return null;
  }
}
