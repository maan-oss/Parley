"use client";

import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";

// The microphone, camera and speaker a person picked for calls, and noise cancellation, kept in this browser. Both call
// controllers ask for the microphone and camera through micAudio() and the camera constraints in call-media.ts, so a choice
// made in one call holds for the next. A device that has gone (unplugged) is asked for as a preference only, so the browser
// falls back to another one rather than failing.

export interface DeviceChoice {
  mic?: string;
  camera?: string;
  speaker?: string;
  // Noise cancellation, on unless turned off: the browser's own noise suppression on the microphone.
  noise: boolean;
}

const KEY = "parley:call-devices";
const listeners = new Set<() => void>();
let choice: DeviceChoice = { noise: true };
let loaded = false;

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<DeviceChoice>;
    choice = {
      mic: typeof parsed.mic === "string" ? parsed.mic : undefined,
      camera: typeof parsed.camera === "string" ? parsed.camera : undefined,
      speaker: typeof parsed.speaker === "string" ? parsed.speaker : undefined,
      noise: parsed.noise !== false,
    };
  } catch {
    // Storage is blocked or holds something else: the defaults stand.
  }
}

export function deviceChoice(): DeviceChoice {
  load();
  return choice;
}

export function setDeviceChoice(patch: Partial<DeviceChoice>) {
  load();
  choice = { ...choice, ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(choice));
  } catch {
    // Not kept for next time; this call still uses it.
  }
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useDeviceChoice(): DeviceChoice {
  return useSyncExternalStore(subscribe, deviceChoice, () => ({ noise: true }));
}

// What to ask the browser for when opening the microphone: the chosen one (if any), with echo cancellation, gain control and
// the browser's own noise suppression always on. The person's noise setting is for RNNoise on top (call-denoise.ts).
export function micAudio(): MediaTrackConstraints {
  const { mic } = deviceChoice();
  return { ...(mic ? { deviceId: { ideal: mic } } : {}), echoCancellation: true, autoGainControl: true, noiseSuppression: true };
}

// The camera the person picked on a computer, when there is one. A phone's front and back cameras are chosen by facing instead.
export function chosenCamera(): string | undefined {
  return deviceChoice().camera;
}

interface MediaDeviceOption {
  deviceId: string;
  label: string;
}

export interface DeviceLists {
  mics: MediaDeviceOption[];
  cameras: MediaDeviceOption[];
  speakers: MediaDeviceOption[];
}

const NO_DEVICES: DeviceLists = { mics: [], cameras: [], speakers: [] };

// The microphones, cameras and speakers this device has, kept up to date as they come and go. Labels show once the page has
// been allowed to use a microphone or camera, which a call has. `fallback` names an unlabelled one ("Microphone 2").
export function useDeviceLists(active: boolean, fallback: (kind: "mic" | "camera" | "speaker", n: number) => string): DeviceLists {
  const [lists, setLists] = useState<DeviceLists>(NO_DEVICES);
  // The fallback names are only read when the lists change.
  const nameOf = useEffectEvent((kind: "mic" | "camera" | "speaker", n: number) => fallback(kind, n));
  useEffect(() => {
    if (!active || !navigator.mediaDevices?.enumerateDevices) return;
    let alive = true;
    const read = () =>
      void navigator.mediaDevices
        .enumerateDevices()
        .then((all) => {
          if (!alive) return;
          const pick = (kind: MediaDeviceKind, name: "mic" | "camera" | "speaker") =>
            all
              .filter((d) => d.kind === kind && d.deviceId && d.deviceId !== "communications")
              .map((d, i) => ({ deviceId: d.deviceId, label: d.label || nameOf(name, i + 1) }));
          setLists({ mics: pick("audioinput", "mic"), cameras: pick("videoinput", "camera"), speakers: pick("audiooutput", "speaker") });
        })
        .catch(() => {});
    read();
    navigator.mediaDevices.addEventListener?.("devicechange", read);
    return () => {
      alive = false;
      navigator.mediaDevices.removeEventListener?.("devicechange", read);
    };
  }, [active]);
  return lists;
}

// Whether this browser can send call sound to a chosen speaker (Chrome and Edge on a computer; not Safari or phones).
export function canPickSpeaker(): boolean {
  return typeof HTMLMediaElement !== "undefined" && "setSinkId" in HTMLMediaElement.prototype;
}

// Plays a call's sound through the speaker the person picked. Elements that can't (or a speaker that has gone) keep the default.
export function applySpeaker(el: HTMLMediaElement | null, speaker: string | undefined) {
  const sink = el as (HTMLMediaElement & { setSinkId?: (id: string) => Promise<void>; sinkId?: string }) | null;
  if (!sink?.setSinkId) return;
  const id = speaker ?? "";
  if (sink.sinkId === id) return;
  void sink.setSinkId(id).catch(() => {});
}

// ----- How good the connection is -----
// Read from the browser's own counters for a call's connections every few seconds: the round trip of the connection in
// use, and the share of incoming packets lost since the last reading. As WhatsApp shows it under its More sheet.

export type CallQuality = "good" | "fair" | "poor";

export interface QualitySample {
  rtt: number | null;
  lost: number;
  received: number;
}

// The round trip and packet counts across one or more connections' reports.
export function sampleStats(reports: RTCStatsReport[]): QualitySample {
  let rtt: number | null = null;
  let lost = 0;
  let received = 0;
  for (const report of reports) {
    report.forEach((s: Record<string, unknown>) => {
      if (s.type === "candidate-pair" && (s.nominated === true || s.selected === true) && s.state === "succeeded" && typeof s.currentRoundTripTime === "number") {
        rtt = Math.max(rtt ?? 0, s.currentRoundTripTime);
      }
      if (s.type === "remote-inbound-rtp" && typeof s.roundTripTime === "number" && rtt === null) rtt = s.roundTripTime;
      if (s.type === "inbound-rtp") {
        if (typeof s.packetsLost === "number") lost += Math.max(0, s.packetsLost);
        if (typeof s.packetsReceived === "number") received += s.packetsReceived;
      }
    });
  }
  return { rtt, lost, received };
}

// Good, fair or poor, from the latest sample and the one before it (the loss is counted between the two).
export function judgeQuality(now: QualitySample, before: QualitySample | null): CallQuality {
  const lost = before ? Math.max(0, now.lost - before.lost) : now.lost;
  const got = before ? Math.max(0, now.received - before.received) : now.received;
  const loss = lost + got > 0 ? lost / (lost + got) : 0;
  const rtt = now.rtt ?? 0;
  if (rtt > 0.6 || loss > 0.1) return "poor";
  if (rtt > 0.3 || loss > 0.03) return "fair";
  return "good";
}

// The speaker key of the phone apps, as WhatsApp's works: a video call starts on the loudspeaker and a voice call at the
// ear, a call that turns to video moves to the loudspeaker, and the key switches between the two. While a voice call plays
// at the ear, the screen goes dark against it. When the phone moves the sound itself (Android: a Bluetooth headset or a
// car taking the call), the key follows. In a browser the key isn't offered (available stays false), since the system
// decides where the sound goes there.
// The native audio routing (Android), loaded when a call first asks.
const loadAudio = () => import("@/lib/native/audio");

export function useCallSpeaker(active: boolean, video: boolean) {
  const [available, setAvailable] = useState(false);
  const [on, setOn] = useState(video);
  const [wasVideo, setWasVideo] = useState(video);
  if (wasVideo !== video) {
    setWasVideo(video);
    if (video) setOn(true);
  }
  useEffect(() => {
    let live = true;
    void loadAudio().then(({ canRouteAudio }) => canRouteAudio()).then((ok) => {
      if (live) setAvailable(ok);
    });
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!available || !active) return;
    void loadAudio().then(({ routeCallAudio }) => routeCallAudio(on, !video));
  }, [available, active, on, video]);
  useEffect(() => {
    if (!available || !active) return;
    return () => void loadAudio().then(({ resetCallAudio }) => resetCallAudio());
  }, [available, active]);
  useEffect(() => {
    if (!available || !active) return;
    let stop: (() => void) | null = null;
    let live = true;
    void loadAudio().then(({ onAudioRoute }) => {
      if (live) stop = onAudioRoute((route) => setOn(route.speaker));
    });
    return () => {
      live = false;
      stop?.();
    };
  }, [available, active]);
  return { available, on, toggle: () => setOn((x) => !x) };
}
