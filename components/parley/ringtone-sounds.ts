// The call ringtones (lib/ringtones.ts): rendered files (below, RENDERED), with this Web Audio synthesis standing in until they load. Each is one phrase that repeats every
// `period` seconds while a call rings (tones.ts, startRing); `beats` are the moments in it the ring's picture pulses on
// (call-screen.tsx, CallHalo), the first the strong one. "classic" is the ring Parley always had; the rest are Plus's ten,
// each built from a different instrument so they are easy to tell apart, as WhatsApp's are.

import { isSoundRingtone, type RingtoneId, type RingtoneName } from "@/lib/ringtones";
import { soundBuffer } from "@/lib/sound-shelf";

// `level`: how loud it is played, so the eleven sound about as loud as each other (measured: each one rendered offline).
export type RingSpec = { period: number; beats: readonly number[]; level: number; play: (c: AudioContext, out: AudioNode, t: number) => void };

// ----- Instruments -----

function env(c: AudioContext, out: AudioNode, at: number, peak: number, attack: number, decay: number): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  g.connect(out);
  return g;
}

function osc(c: AudioContext, type: OscillatorType, f: number, at: number, length: number, to: AudioNode): OscillatorNode {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, at);
  o.connect(to);
  o.start(at);
  o.stop(at + length + 0.05);
  return o;
}

// A wooden bar: the fundamental and the bar's bright fourth partial, which dies first.
function mallet(c: AudioContext, out: AudioNode, at: number, f: number, peak = 0.2, decay = 0.55) {
  osc(c, "sine", f, at, decay, env(c, out, at, peak, 0.004, decay));
  osc(c, "sine", f * 3.93, at, decay * 0.25, env(c, out, at, peak * 0.22, 0.002, decay * 0.22));
  osc(c, "sine", f * 9.8, at, 0.05, env(c, out, at, peak * 0.06, 0.001, 0.04));
}

// A bell: a frequency-modulated tone whose brightness fades faster than its body.
function bell(c: AudioContext, out: AudioNode, at: number, f: number, peak = 0.14, decay = 1.6, ratio = 3.5) {
  const g = env(c, out, at, peak, 0.005, decay);
  const carrier = osc(c, "sine", f, at, decay, g);
  const mod = c.createOscillator();
  const depth = c.createGain();
  mod.frequency.setValueAtTime(f * ratio, at);
  depth.gain.setValueAtTime(f * 1.6, at);
  depth.gain.exponentialRampToValueAtTime(f * 0.02, at + decay * 0.55);
  mod.connect(depth).connect(carrier.frequency);
  mod.start(at);
  mod.stop(at + decay + 0.05);
}

// A plucked string (Karplus-Strong), made once per pitch and kept.
const strings = new Map<string, AudioBuffer>();
function pluck(c: AudioContext, out: AudioNode, at: number, f: number, peak = 0.32, length = 0.9) {
  const key = `${c.sampleRate}:${f.toFixed(2)}:${length}`;
  let buf = strings.get(key);
  if (!buf) {
    const rate = c.sampleRate;
    buf = c.createBuffer(1, Math.ceil(rate * length), rate);
    const d = buf.getChannelData(0);
    const n = Math.max(2, Math.round(rate / f));
    const ring = new Float32Array(n);
    // A soft pick: the noise is smoothed once, so the string starts round rather than scratchy.
    let prev = 0;
    for (let i = 0; i < n; i++) {
      const r = Math.random() * 2 - 1;
      ring[i] = (r + prev) / 2;
      prev = r;
    }
    for (let i = 0; i < d.length; i++) {
      const j = i % n;
      const next = ring[(i + 1) % n];
      d[i] = ring[j];
      ring[j] = 0.4985 * (ring[j] + next);
    }
    strings.set(key, buf);
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const g = c.createGain();
  g.gain.setValueAtTime(peak, at);
  g.gain.setTargetAtTime(0.0001, at + length * 0.6, length * 0.15);
  src.connect(g).connect(out);
  src.start(at);
  src.stop(at + length);
}

// A steel pan: the note, its octave and a slightly sharp twelfth, struck and ringing out.
function steel(c: AudioContext, out: AudioNode, at: number, f: number, peak = 0.13) {
  osc(c, "sine", f, at, 0.7, env(c, out, at, peak, 0.006, 0.7));
  osc(c, "sine", f * 2, at, 0.45, env(c, out, at, peak * 0.55, 0.004, 0.45));
  osc(c, "sine", f * 3.02, at, 0.25, env(c, out, at, peak * 0.28, 0.003, 0.25));
  osc(c, "triangle", f * 0.5, at, 0.2, env(c, out, at, peak * 0.2, 0.004, 0.18));
}

// A soft chord: two slightly detuned voices per note through a warm filter, swelling in and out.
function pad(c: AudioContext, out: AudioNode, at: number, notes: number[], length = 1.3, peak = 0.05) {
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(900, at);
  lp.frequency.linearRampToValueAtTime(1700, at + length * 0.4);
  lp.frequency.linearRampToValueAtTime(800, at + length);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(peak, at + length * 0.3);
  g.gain.setValueAtTime(peak, at + length * 0.55);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  lp.connect(g).connect(out);
  for (const f of notes) {
    for (const cents of [-7, 7]) {
      const o = osc(c, "sawtooth", f, at, length, lp);
      o.detune.setValueAtTime(cents, at);
    }
  }
}

// A flute: a sine with a breath of vibrato that grows as the note is held.
function flute(c: AudioContext, out: AudioNode, at: number, f: number, length: number, peak = 0.12) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.linearRampToValueAtTime(peak, at + 0.05);
  g.gain.setValueAtTime(peak * 0.92, at + Math.max(0.06, length - 0.08));
  g.gain.exponentialRampToValueAtTime(0.0001, at + length + 0.12);
  g.connect(out);
  const o = osc(c, "sine", f, at, length + 0.12, g);
  osc(c, "sine", f * 2, at, length + 0.12, env(c, out, at, peak * 0.08, 0.05, length));
  const lfo = c.createOscillator();
  const depth = c.createGain();
  lfo.frequency.setValueAtTime(5.2, at);
  depth.gain.setValueAtTime(0, at);
  depth.gain.linearRampToValueAtTime(f * 0.006, at + Math.min(0.35, length));
  lfo.connect(depth).connect(o.frequency);
  lfo.start(at);
  lfo.stop(at + length + 0.15);
}

// Noise, made once.
let noiseBuf: AudioBuffer | null = null;
function noise(c: AudioContext): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
  noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}
function hiss(c: AudioContext, out: AudioNode, at: number, filter: BiquadFilterType, f: number, q: number, peak: number, decay: number) {
  const src = c.createBufferSource();
  src.buffer = noise(c);
  const bp = c.createBiquadFilter();
  bp.type = filter;
  bp.frequency.setValueAtTime(f, at);
  bp.Q.setValueAtTime(q, at);
  src.connect(bp).connect(env(c, out, at, peak, 0.001, decay));
  src.start(at, Math.random() * 0.5);
  src.stop(at + decay + 0.05);
}

// Drums: a bass drum, a tom and a snare.
function kick(c: AudioContext, out: AudioNode, at: number, peak = 0.5) {
  const o = osc(c, "sine", 140, at, 0.35, env(c, out, at, peak, 0.002, 0.32));
  o.frequency.exponentialRampToValueAtTime(48, at + 0.14);
}
function tom(c: AudioContext, out: AudioNode, at: number, f: number, peak = 0.32) {
  const o = osc(c, "sine", f * 1.6, at, 0.36, env(c, out, at, peak, 0.002, 0.34));
  o.frequency.exponentialRampToValueAtTime(f, at + 0.09);
  hiss(c, out, at, "bandpass", f * 4, 1.2, peak * 0.18, 0.05);
}
function snare(c: AudioContext, out: AudioNode, at: number, peak = 0.22) {
  hiss(c, out, at, "highpass", 1800, 0.7, peak, 0.16);
  const o = osc(c, "triangle", 330, at, 0.1, env(c, out, at, peak * 0.5, 0.001, 0.08));
  o.frequency.exponentialRampToValueAtTime(180, at + 0.08);
}

// A woodblock, for the clock.
function block(c: AudioContext, out: AudioNode, at: number, f: number, peak = 0.16) {
  osc(c, "sine", f, at, 0.07, env(c, out, at, peak, 0.001, 0.06));
  hiss(c, out, at, "bandpass", f * 1.5, 6, peak * 0.5, 0.025);
}

// ----- The ringtones -----

// Notes, by name, in hertz.
const N = {
  F3: 174.61, G3: 196, A3: 220, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, B4: 493.88,
  C5: 523.25, Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880, B5: 987.77,
  C6: 1046.5, Cs6: 1108.73, D6: 1174.66, E6: 1318.51, G6: 1567.98,
} as const;

export const RINGTONE_SPECS: Partial<Record<RingtoneName, RingSpec>> & { classic: RingSpec } = {
  // The ring Parley always had: a soft three-note figure, twice.
  classic: {
    period: 2.6,
    beats: [0, 0.62],
    level: 1,
    play: (c, out, t) => {
      for (const start of [0, 0.62]) {
        [659.25, 830.61, 987.77].forEach((f, i) => {
          const at = t + start + i * 0.12;
          osc(c, "sine", f, at, 0.5, env(c, out, at, 0.16, 0.008, 0.5));
          osc(c, "triangle", f * 2, at, 0.28, env(c, out, at, 0.035, 0.008, 0.28));
        });
      }
    },
  },
  // A marimba running up and down a bright scale, the second time a step higher.
  marimba: {
    period: 2.4,
    beats: [0, 1.0],
    level: 0.7,
    play: (c, out, t) => {
      const a = [N.D5, N.Fs5, N.A5, N.B5, N.A5, N.Fs5];
      const b = [N.E5, N.A5, N.B5, N.D6, N.B5, N.A5];
      a.forEach((f, i) => mallet(c, out, t + i * 0.13, f, 0.2));
      b.forEach((f, i) => mallet(c, out, t + 1.0 + i * 0.13, f, 0.2));
      mallet(c, out, t, N.D4, 0.14, 0.9);
      mallet(c, out, t + 1.0, N.A3, 0.14, 0.9);
    },
  },
  // Harbour bells: a deep pair, then three answering from further off.
  harbour: {
    period: 3.2,
    beats: [0, 1.35],
    level: 1.1,
    play: (c, out, t) => {
      bell(c, out, t, N.D4, 0.12, 2.2, 1.4);
      bell(c, out, t, N.A4, 0.08, 1.8, 1.4);
      bell(c, out, t + 0.45, N.Fs5, 0.09, 1.4);
      bell(c, out, t + 0.9, N.E5, 0.08, 1.4);
      bell(c, out, t + 1.35, N.D5, 0.1, 1.8);
    },
  },
  // Orbit: a glassy arpeggio climbing, and its echo, quieter.
  orbit: {
    period: 2.2,
    beats: [0, 0.8],
    level: 1.7,
    play: (c, out, t) => {
      const up = [N.A4, N.Cs5, N.E5, N.A5, N.Cs6, N.E6];
      up.forEach((f, i) => bell(c, out, t + i * 0.07, f, 0.075, 0.6, 2));
      up.forEach((f, i) => bell(c, out, t + 0.8 + i * 0.07, f, 0.035, 0.5, 2));
    },
  },
  // Pebbles: a plucked note dropped and bouncing to rest.
  pebbles: {
    period: 2.6,
    beats: [0],
    level: 1.3,
    play: (c, out, t) => {
      const at = [0, 0.32, 0.56, 0.74, 0.87, 0.96, 1.02];
      const f = [N.G5, N.E5, N.G5, N.D5, N.E5, N.C5, N.D5];
      at.forEach((s, i) => pluck(c, out, t + s, f[i], 0.34 - i * 0.03, 0.7));
      pluck(c, out, t, N.C4, 0.22, 1.2);
    },
  },
  // Lantern: two warm chords swelling, with a soft bar note over each.
  lantern: {
    period: 3.0,
    beats: [0, 1.5],
    level: 0.9,
    play: (c, out, t) => {
      pad(c, out, t, [N.F3, N.A3, N.C4, N.E4], 1.4);
      mallet(c, out, t + 0.12, N.A5, 0.08, 0.9);
      pad(c, out, t + 1.5, [N.G3, N.B3, N.D4, N.E4], 1.4);
      mallet(c, out, t + 1.62, N.B5, 0.08, 0.9);
    },
  },
  // Parade: a marching drum line.
  parade: {
    period: 2.0,
    beats: [0, 0.5, 1.0, 1.5],
    level: 0.55,
    play: (c, out, t) => {
      kick(c, out, t);
      snare(c, out, t + 0.25);
      kick(c, out, t + 0.5);
      tom(c, out, t + 0.625, 196);
      tom(c, out, t + 0.75, 165);
      tom(c, out, t + 0.875, 131);
      kick(c, out, t + 1.0);
      snare(c, out, t + 1.25);
      snare(c, out, t + 1.375, 0.12);
      kick(c, out, t + 1.5);
      snare(c, out, t + 1.75);
    },
  },
  // Kite: a flute tune rising and settling.
  kite: {
    period: 3.0,
    beats: [0, 1.2],
    level: 0.75,
    play: (c, out, t) => {
      const tune: [number, number, number][] = [
        [0, N.G5, 0.26],
        [0.3, N.A5, 0.13],
        [0.45, N.B5, 0.26],
        [0.75, N.D6, 0.4],
        [1.2, N.B5, 0.26],
        [1.5, N.A5, 0.13],
        [1.65, N.G5, 0.55],
      ];
      for (const [s, f, l] of tune) flute(c, out, t + s, f, l);
      pad(c, out, t, [N.G3, N.D4, N.B4], 2.3, 0.025);
    },
  },
  // Carnival: a steel pan riff with a skip in it.
  carnival: {
    period: 2.4,
    beats: [0, 1.2],
    level: 0.8,
    play: (c, out, t) => {
      const riff: [number, number][] = [
        [0, N.C5], [0.15, N.C5], [0.3, N.E5], [0.45, N.G5], [0.75, N.A5], [0.9, N.G5],
        [1.2, N.E5], [1.35, N.G5], [1.5, N.C6], [1.8, N.G5], [1.95, N.E5],
      ];
      for (const [s, f] of riff) steel(c, out, t + s, f);
      steel(c, out, t, N.C4, 0.1);
      steel(c, out, t + 1.2, N.G3, 0.1);
    },
  },
  // Murmur: a low hum that swells twice, with a quiet shimmer over it.
  murmur: {
    period: 3.0,
    beats: [0, 1.5],
    level: 1.1,
    play: (c, out, t) => {
      for (const s of [0, 1.5]) {
        for (const [f, p] of [[N.G3, 0.11], [N.D4, 0.07], [N.G4, 0.035]] as const) {
          const g = c.createGain();
          g.gain.setValueAtTime(0.0001, t + s);
          g.gain.linearRampToValueAtTime(p, t + s + 0.35);
          g.gain.exponentialRampToValueAtTime(0.0001, t + s + 1.3);
          g.connect(out);
          osc(c, "sine", f, t + s, 1.3, g);
        }
        bell(c, out, t + s + 0.3, s ? N.B5 : N.D6, 0.03, 0.9, 2);
      }
    },
  },
  // Clockwork: tick, tock, four times, and a chime.
  clockwork: {
    period: 2.4,
    beats: [0, 1.0],
    level: 1.7,
    play: (c, out, t) => {
      for (let i = 0; i < 4; i++) block(c, out, t + i * 0.25, i % 2 ? 1250 : 1700);
      bell(c, out, t + 1.0, N.E5, 0.09, 1.0);
      bell(c, out, t + 1.0, N.G5, 0.06, 1.0);
      bell(c, out, t + 1.2, N.C6, 0.08, 1.1);
    },
  },
};

// ----- The rendered rings -----
// Each of the eleven as a phrase rendered offline (scripts/ringtones.c: real instruments, harmony, a bass and a room, so they
// sound like ringtones rather than test tones), exactly one `period` long so it loops without a seam. The synthesis above
// stays as the stand-in for the moment before a file has loaded, or where it can't.
const RENDERED: Record<RingtoneName, { period: number; beats: readonly number[] }> = {
  classic: { period: 4.285714, beats: [0, 2.142857] },
  marimba: { period: 3.809524, beats: [0, 1.904762] },
  harbour: { period: 5.0, beats: [0, 2.5] },
  orbit: { period: 3.870968, beats: [0, 1.935484] },
  pebbles: { period: 4.444444, beats: [0, 2.222222] },
  lantern: { period: 6.923077, beats: [0, 3.461538] },
  parade: { period: 4.0, beats: [0, 2.0] },
  kite: { period: 5.0, beats: [0, 2.5] },
  carnival: { period: 4.137931, beats: [0, 2.068966] },
  murmur: { period: 5.0, beats: [0, 2.5] },
  clockwork: { period: 4.0, beats: [0, 2.0] },
  glass: { period: 3.75, beats: [0, 1.875] },
  ripple: { period: 4.8, beats: [0, 1.2, 2.4, 3.6] },
  pulse: { period: 4.0, beats: [0, 2.0] },
  horizon: { period: 5.454545, beats: [0, 2.727273] },
  telephone: { period: 4.0, beats: [0, 1.15] },
  digital: { period: 3.6, beats: [0, 0.95] },
};
const rendered = new Map<RingtoneName, AudioBuffer>();
const loading = new Map<RingtoneName, Promise<void>>();

// Loads a ring's file once (a sound of one's own, or one that is loaded already, is ready at once). Never rejects.
export function warmRing(ringtone: RingtoneId): Promise<void> {
  if (isSoundRingtone(ringtone) || !(ringtone in RENDERED)) return Promise.resolve();
  const name = ringtone as RingtoneName;
  if (rendered.has(name)) return Promise.resolve();
  let p = loading.get(name);
  if (!p) {
    p = fetch(`/ringtones/${name}.m4a?v=2`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((bytes) => new OfflineAudioContext(1, 1, 48000).decodeAudioData(bytes))
      .then((buf) => void rendered.set(name, buf))
      .catch(() => void loading.delete(name));
    loading.set(name, p);
  }
  return p;
}
export const ringReady = (ringtone: RingtoneId) => isSoundRingtone(ringtone) || rendered.has(ringtone as RingtoneName) || !(ringtone in RENDERED);

// A ring's sound: one of the list, or a sound of the person's own (lib/custom-sounds.ts) once it is ready here, played whole
// with a short breath before it comes round again. One not ready rings with Parley's own.
export function ringSpec(ringtone: RingtoneId): RingSpec {
  const buf = isSoundRingtone(ringtone) ? soundBuffer(ringtone) : undefined;
  if (buf)
    return {
      period: buf.duration + 0.5,
      beats: [0],
      level: 1,
      play: (c, out, t) => {
        const src = c.createBufferSource();
        src.buffer = buf;
        src.connect(out);
        src.start(t);
      },
    };
  const name = (ringtone in RENDERED ? ringtone : "classic") as RingtoneName;
  const file = rendered.get(name);
  if (file) {
    const { period, beats } = RENDERED[name];
    return {
      period,
      beats,
      level: 0.78,
      play: (c, out, t) => {
        const src = c.createBufferSource();
        src.buffer = file;
        src.connect(out);
        // Exactly one phrase: what the encoder padded on at its end never overlaps the next.
        src.start(t, 0, period);
      },
    };
  }
  void warmRing(name);
  return RINGTONE_SPECS[name] ?? RINGTONE_SPECS.classic;
}
