"use client";

// The sound a bump uses. The server (lib/server/bump.ts) pairs the phones; this module plays and hears the tones.
// A listening phone plays one tone, quietly, on its own channel, and listens for the tones of the phones near it.
// The tones sit near the top of what most adults can hear, so they are barely noticeable, and each phone plays a
// different one, so a phone can tell the others apart.
//
// Echo cancellation and noise suppression are switched off on the microphone: they would take this phone's own tone
// out of what the microphone hears, along with the other phone's.
//
// What this measures is loudness at the microphone, so it works when two phones are close. It is not radio: it does
// not see Bluetooth, and its range depends on the speakers and microphones. None of the levels below have been
// measured on real phones. They are a starting point to tune, not a result.

// Same order as CHANNELS in lib/server/bump.ts. Spaced 150 Hz apart, so each tone's measuring band stays clear of its
// neighbours.
const CHANNEL_HZ = [17000, 17150, 17300, 17450, 17600, 17750, 17900, 18050, 18200, 18350, 18500, 18650];

const SAMPLE_MS = 150;
// A peak this close to a tone's frequency counts as that tone.
const TONE_HALF_WIDTH_HZ = 60;
// The band the room's background level is measured in, around the tones.
const FLOOR_FROM_HZ = 15000;
const FLOOR_TO_HZ = 20000;
// A tone counts as heard when it stands this far above the background, and is louder than HEAR_LOUDER_THAN_DB. In the
// browser's analyser scale, a pure tone at amplitude 0.001 is still heard at -80 and one at 0.0003 is not; loud white
// noise never registers at either setting, so the absolute level only sets how weak a tone can be and still count.
const HEAR_ABOVE_FLOOR_DB = 16;
const HEAR_LOUDER_THAN_DB = -80;
// How loud this phone plays its own tone, from 0 to 1.
const PLAY_LEVEL = 0.22;

let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (context) return context;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  context = new Ctor();
  return context;
}

// A test can stand in for the sound. A headless browser has no speaker to play into another page's microphone, so the
// end-to-end test sets window.__parleyBump to a relay (e2e/bump.mjs). Nothing in the app sets it.
interface SoundSeam {
  play(channel: number): () => void;
  hear(own: number, onHeard: (channels: number[]) => void): () => void;
}
function seam(): SoundSeam | undefined {
  return typeof window === "undefined" ? undefined : (window as unknown as { __parleyBump?: SoundSeam }).__parleyBump;
}

// Whether a test has put its relay in place of the sound (the bump then goes by sound, as the test expects).
export function soundRelayed(): boolean {
  return !!seam();
}

// Whether this browser can share by sound: it needs an audio context and a microphone.
export function soundSupported(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  if (seam()) return true;
  return !!audio() && !!navigator.mediaDevices?.getUserMedia;
}

// Call this from the tap that starts a bump. Browsers only let a page make sound after a tap, so it is unlocked there.
export function unlockSound(): void {
  void audio()?.resume();
}

// The microphone, asked for from a tap. Rejects when it is refused.
export function openMic(): Promise<MediaStream> {
  if (seam()) return Promise.resolve(new MediaStream());
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
}

export function closeMic(stream: MediaStream): void {
  stream.getTracks().forEach((track) => track.stop());
}

// Plays this phone's tone until the returned function is called.
export function playTone(channel: number): () => void {
  const s = seam();
  if (s) return s.play(channel);
  const c = audio();
  if (!c) return () => {};
  void c.resume();
  const osc = c.createOscillator();
  osc.type = "sine";
  osc.frequency.value = CHANNEL_HZ[channel] ?? CHANNEL_HZ[0];
  const gain = c.createGain();
  gain.gain.setValueAtTime(0, c.currentTime);
  gain.gain.linearRampToValueAtTime(PLAY_LEVEL, c.currentTime + 0.25);
  osc.connect(gain).connect(c.destination);
  osc.start();
  return () => {
    const t = c.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + 0.12);
    osc.stop(t + 0.15);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  };
}

// Hears the other phones' tones through an open microphone. Every SAMPLE_MS, onHeard gets the channels that stand out
// from the background. The returned function stops hearing; the microphone is closed separately.
export function hearTones(stream: MediaStream, own: number, onHeard: (channels: number[]) => void): () => void {
  const s = seam();
  if (s) return s.hear(own, onHeard);
  const c = audio();
  if (!c) return () => {};
  void c.resume();
  const source = c.createMediaStreamSource(stream);
  const analyser = c.createAnalyser();
  analyser.fftSize = 8192;
  analyser.smoothingTimeConstant = 0;
  source.connect(analyser);
  const bins = new Float32Array(analyser.frequencyBinCount);
  const hz = c.sampleRate / analyser.fftSize;
  const timer = window.setInterval(() => {
    // A phone call or a route change can suspend the context; resume it so the measurements keep coming.
    if (c.state !== "running") void c.resume();
    analyser.getFloatFrequencyData(bins);
    onHeard(channelsHeard(bins, hz, own));
  }, SAMPLE_MS);
  return () => {
    window.clearInterval(timer);
    source.disconnect();
    analyser.disconnect();
  };
}

// The channels whose tone stands above the background and is loud enough, leaving out `own`.
function channelsHeard(bins: Float32Array, hz: number, own: number): number[] {
  const floorLo = Math.max(0, Math.floor(FLOOR_FROM_HZ / hz));
  const floorHi = Math.min(bins.length, Math.ceil(FLOOR_TO_HZ / hz));
  const floor = Array.from(bins.subarray(floorLo, floorHi))
    .filter(Number.isFinite)
    .sort((a, b) => a - b);
  if (floor.length === 0) return [];
  const floorDb = floor[Math.floor(floor.length / 2)];
  const heard: number[] = [];
  CHANNEL_HZ.forEach((f, channel) => {
    if (channel === own) return;
    const from = Math.max(0, Math.floor((f - TONE_HALF_WIDTH_HZ) / hz));
    const to = Math.min(bins.length - 1, Math.ceil((f + TONE_HALF_WIDTH_HZ) / hz));
    let peak = -Infinity;
    for (let i = from; i <= to; i++) if (bins[i] > peak) peak = bins[i];
    if (peak > HEAR_LOUDER_THAN_DB && peak - floorDb > HEAR_ABOVE_FLOOR_DB) heard.push(channel);
  });
  return heard;
}
