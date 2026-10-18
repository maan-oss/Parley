import type { CallMedia } from "@/lib/types";
import type { Key } from "@/lib/i18n";
import { failure, type ErrorCode, type Failure } from "@/lib/i18n/errors";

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
export async function captureForCall(media: CallMedia): Promise<{ stream: MediaStream | null; problem: Problem | null }> {
  const devices = typeof navigator === "undefined" ? undefined : navigator.mediaDevices;
  // Browsers only offer the microphone on a secure page (HTTPS, or localhost).
  if (!devices?.getUserMedia) return { stream: null, problem: failure("calls.micDenied") };
  try {
    return { stream: await devices.getUserMedia({ audio: true, video: media === "video" ? { facingMode: "user" } : false }), problem: null };
  } catch (err) {
    if (media !== "video") return { stream: null, problem: deviceProblem("mic", err) };
    // One of the two failed. Asking for the microphone alone tells which.
    try {
      return { stream: await devices.getUserMedia({ audio: true }), problem: deviceProblem("camera", err) };
    } catch (micErr) {
      return { stream: null, problem: deviceProblem("mic", micErr) };
    }
  }
}

// A camera on the other side of the device (the back camera on a phone), when there is one.
export async function cameraFacing(facing: "user" | "environment"): Promise<MediaStreamTrack | null> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: facing } } });
    return stream.getVideoTracks()[0] ?? null;
  } catch {
    return null;
  }
}
