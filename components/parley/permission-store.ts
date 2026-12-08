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
// A browser that is slow to say (or never says) counts as one that can't: the caller goes straight to the browser's own
// question rather than waiting on it.
export async function deviceState(device: Device): Promise<State> {
  try {
    const query = navigator.permissions.query({ name: (device === "mic" ? "microphone" : "camera") as PermissionName }).then((status) => status.state);
    return await Promise.race([query, new Promise<State>((done) => setTimeout(() => done("unknown"), 700))]);
  } catch {
    return "unknown";
  }
}

// The sheet that says what a device is for is shown once. A browser that remembers the answer says "granted" from then on;
// the phone app's web view never does (it reports "prompt" every time, though the phone itself has the permission), and a
// browser allowed "this time only" forgets. Either way the person has read it and said yes once: after that the device is
// asked for straight away, with the browser's own question if it still has one.
const SAID_YES = "parley.device-ok.";
function saidYes(device: Device): boolean {
  try {
    return localStorage.getItem(SAID_YES + device) === "1";
  } catch {
    return false;
  }
}
function noteYes(device: Device) {
  try {
    localStorage.setItem(SAID_YES + device, "1");
  } catch {
    // Storage blocked: the sheet shows again next time.
  }
}

// Whether these devices will open without asking anyone: the browser says they're allowed, or, in the phone app (whose web view
// always says "prompt"), the person has said yes to them before and the phone keeps that. A call is placed while they open
// only then (call-controller.ts start), so nobody's phone rings for a call held up behind a question.
export async function devicesReady(devices: Device[]): Promise<boolean> {
  const app = typeof window !== "undefined" && !!(window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.();
  const states = await Promise.all(devices.map((d) => deviceState(d)));
  return devices.every((d, i) => states[i] === "granted" || (app && saidYes(d)));
}

// The sheet has to be on screen to be answered. If nothing has shown it within a moment (the page that asked has no sheet,
// or its code couldn't load), the ask answers yes, and the browser's own question takes its place, so nothing waits on it.
let shownAt = 0;
export function sheetShown() {
  shownAt = performance.now();
}
function askWithSheet(device: Device): Promise<boolean> {
  return new Promise<boolean>((answer) => {
    const asked = performance.now();
    let done = false;
    const once = (yes: boolean) => {
      if (done) return;
      done = true;
      answer(yes);
    };
    show({ device, mode: "ask", answer: once });
    setTimeout(() => {
      if (done || shownAt >= asked) return;
      if (ask?.answer === once) {
        ask = null;
        emit();
      }
      once(true);
    }, 1500);
  });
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
    void showBlocked(device);
    return false;
  }
  // Said yes to the sheet before: straight on, and the caller's own request brings the browser's question if there is one.
  if (saidYes(device)) return true;
  const yes = await askWithSheet(device);
  if (!yes) return false;
  noteYes(device);
  // Continue: the browser's own question, then the stream it opened is closed again at once.
  try {
    const stream = await navigator.mediaDevices.getUserMedia(device === "mic" ? { audio: true } : { video: true });
    stream.getTracks().forEach((track) => track.stop());
  } catch (err) {
    const name = err instanceof DOMException || err instanceof Error ? err.name : "";
    if (name === "NotAllowedError" || name === "SecurityError") void showBlocked(device);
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

// The devices a call needs (the microphone, and the camera for a video call), checked together: one sheet for the first
// that has never been asked (the camera's, for a video call, which says it's for calls), and then no test stream of its
// own. The call's own request for both is the browser's one question, so there's one prompt, and the camera isn't opened,
// closed and opened again (which on some phones leaves it busy for the call).
export async function ensureDevices(devices: Device[]): Promise<boolean> {
  const states = await Promise.all(devices.map(deviceState));
  if (navigator.webdriver) return true;
  const blocked = devices.find((_, i) => states[i] === "denied");
  if (blocked) {
    void showBlocked(blocked);
    return false;
  }
  const unasked = devices.filter((d, i) => states[i] === "prompt" && !saidYes(d));
  if (!unasked.length) return true;
  const yes = await askWithSheet(unasked.includes("camera") ? "camera" : unasked[0]);
  if (yes) unasked.forEach(noteYes);
  return yes;
}
