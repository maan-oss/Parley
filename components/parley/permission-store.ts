"use client";

import { useSyncExternalStore } from "react";

// Asking for the microphone or the camera as a phone's own apps do. The first time, before the browser's own question, a sheet
// says what it is for, so the answer is an informed yes (permission-sheet.tsx). When the browser has it blocked, the same
// sheet says how to allow it again, rather than a line of red. A browser that can't say whether it is allowed (Firefox
// doesn't) goes straight to its own question, and only a refusal shows the sheet.

export type Device = "mic" | "camera";
type Ask = { device: Device; mode: "ask" | "blocked"; answer: (yes: boolean) => void };

let ask: Ask | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function usePermissionAsk(): Ask | null {
  return useSyncExternalStore(subscribe, () => ask, () => null);
}

function show(next: Ask) {
  ask?.answer(false);
  ask = next;
  emit();
}

// The sheet answered (or closed): it goes, and the caller gets its answer.
export function settle(yes: boolean) {
  const was = ask;
  ask = null;
  emit();
  was?.answer(yes);
}

type State = "granted" | "prompt" | "denied" | "unknown";
export async function deviceState(device: Device): Promise<State> {
  try {
    const status = await navigator.permissions.query({ name: (device === "mic" ? "microphone" : "camera") as PermissionName });
    return status.state;
  } catch {
    return "unknown";
  }
}

// Whether to go on to the device now. Allowed already, or a browser that can't say: yes, straight away. Never asked: the
// sheet first, and its Continue asks the browser. Blocked: the sheet with how to allow it, and no.
// `again` is for a press that has to be made again once allowed (holding to record a voice message): the browser's question
// takes the hold away, so it answers no even when the answer was yes, and the next press records.
export async function ensureDevice(device: Device, opts: { again?: boolean } = {}): Promise<boolean> {
  const state = await deviceState(device);
  // A browser driven by a test (navigator.webdriver) answers its own questions: it goes straight on.
  if (state === "granted" || state === "unknown" || navigator.webdriver) return true;
  if (state === "denied") {
    showBlocked(device);
    return false;
  }
  const yes = await new Promise<boolean>((answer) => show({ device, mode: "ask", answer }));
  if (!yes) return false;
  // Continue: the browser's own question, then the stream it opened is closed again at once.
  try {
    const stream = await navigator.mediaDevices.getUserMedia(device === "mic" ? { audio: true } : { video: true });
    stream.getTracks().forEach((track) => track.stop());
  } catch (err) {
    const name = err instanceof DOMException || err instanceof Error ? err.name : "";
    if (name === "NotAllowedError" || name === "SecurityError") showBlocked(device);
    return false;
  }
  return !opts.again;
}

// The browser refused it: the sheet that says how to allow it again. Its Try again answers yes once it is allowed.
export function showBlocked(device: Device): Promise<boolean> {
  return new Promise<boolean>((answer) => show({ device, mode: "blocked", answer }));
}

// A refusal from getUserMedia, as the sheet: true when it was one (and the sheet is showing).
export function blockedBy(err: unknown, device: Device): boolean {
  const name = err instanceof DOMException || err instanceof Error ? err.name : "";
  if (name !== "NotAllowedError" && name !== "SecurityError") return false;
  void showBlocked(device);
  return true;
}
