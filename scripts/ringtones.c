// Parley's call ringtones, rendered offline: one phrase each that loops without a seam (the phrase is played three times
// through the reverb and the middle one kept, so its tail wraps into its own start). Written as WAV (mono, 16-bit) for the
// app's res/raw and for the website to encode (public/ringtones: 48000, then ffmpeg -c:a aac -b:a 112k; raise the ?v= in ringtone-sounds.ts).
//
//   gcc -O2 -o /tmp/ringtones scripts/ringtones.c -lm && /tmp/ringtones <out-dir> [rate]
//
// Every instrument is made here from scratch (no samples). Each ringtone is a short tune with its own instrument, built the
// way phone ringtones are: a clear melody up top, harmony and a bass under it, a little percussion to keep it moving.

#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define SR 48000
#define PI 3.14159265358979323846

static float *mix;    // the dry bus
static float *wet;    // what goes to the reverb
static int len;       // samples in the render (three phrases and a tail)
static double period; // one phrase, in seconds

static uint32_t rng = 0x9E3779B9u;
static float noise(void) {
  rng ^= rng << 13; rng ^= rng >> 17; rng ^= rng << 5;
  return (rng / 4294967296.0f) * 2.f - 1.f;
}
static double hz(double midi) { return 440.0 * pow(2.0, (midi - 69) / 12.0); }

static void put(int i, float v, float send) {
  if (i < 0 || i >= len) return;
  mix[i] += v;
  wet[i] += v * send;
}

// ----- Instruments -----

// Partials, each with its own ratio, level and decay: marimba, kalimba, celesta, steel pan, glockenspiel are all this.
typedef struct { double ratio, amp, decay; } Partial;
static void modal(double at, double f, float vel, const Partial *p, int np, double hold, float send, double attack) {
  int s0 = (int)(at * SR);
  int n = (int)((hold + 0.05) * SR);
  for (int k = 0; k < np; k++) {
    double w = 2 * PI * f * p[k].ratio / SR;
    if (f * p[k].ratio > SR * 0.45) continue;
    double ph = 0, g = 1, dg = exp(-1.0 / (p[k].decay * SR));
    for (int i = 0; i < n; i++) {
      double a = attack > 0 ? fmin(1.0, i / (attack * SR)) : 1.0;
      put(s0 + i, (float)(sin(ph) * g * a * p[k].amp * vel), send);
      ph += w; g *= dg;
      if (g < 1e-4) break;
    }
  }
}

static void marimba(double at, double m, float v) {
  static const Partial p[] = {{1, 1, 0.42}, {3.93, 0.32, 0.09}, {9.24, 0.08, 0.03}, {2.0, 0.05, 0.2}};
  // The mallet's knock: a breath of noise at the start.
  int s0 = (int)(at * SR);
  for (int i = 0; i < SR * 0.012; i++) put(s0 + i, noise() * 0.06f * v * (1 - i / (SR * 0.012f)), 0.1f);
  modal(at, hz(m), v, p, 4, 1.6, 0.22f, 0.0015);
}
static void kalimba(double at, double m, float v) {
  static const Partial p[] = {{1, 1, 0.75}, {5.95, 0.22, 0.07}, {2.0, 0.08, 0.3}, {11.5, 0.04, 0.02}};
  modal(at, hz(m), v, p, 4, 2.4, 0.3f, 0.002);
}
static void celesta(double at, double m, float v) {
  static const Partial p[] = {{1, 1, 1.1}, {2.0, 0.3, 0.5}, {3.0, 0.12, 0.25}, {4.16, 0.06, 0.12}, {5.43, 0.03, 0.06}};
  modal(at, hz(m), v, p, 5, 3.0, 0.38f, 0.003);
}
static void glock(double at, double m, float v) {
  static const Partial p[] = {{1, 1, 1.3}, {2.76, 0.35, 0.35}, {5.4, 0.15, 0.12}, {8.93, 0.06, 0.05}};
  modal(at, hz(m), v, p, 4, 3.2, 0.32f, 0.001);
}
static void steelpan(double at, double m, float v) {
  static const Partial p[] = {{1, 1, 0.65}, {2.0, 0.55, 0.42}, {3.01, 0.22, 0.2}, {3.98, 0.12, 0.12}, {5.0, 0.05, 0.06}};
  modal(at, hz(m), v, p, 5, 2.0, 0.26f, 0.006);
}

// A struck bell: two-operator FM whose brightness falls away faster than its body.
static void bell(double at, double m, float v, double decay, double ratio, double index, float send) {
  int s0 = (int)(at * SR);
  double f = hz(m);
  int n = (int)((decay * 5) * SR);
  double pc = 0, pm = 0;
  for (int i = 0; i < n; i++) {
    double t = (double)i / SR;
    double env = exp(-t / decay) * fmin(1.0, t / 0.002);
    double idx = index * exp(-t / (decay * 0.35));
    double mod = sin(pm) * idx;
    put(s0 + i, (float)(sin(pc + mod) * env * v), send);
    pc += 2 * PI * f / SR; pm += 2 * PI * f * ratio / SR;
    if (env < 1e-4) break;
  }
}

// An electric piano (a tine and its bar): FM at 1:1 for the body, a quick bright tine at 14:1 on top.
static void epiano(double at, double m, float v, double hold) {
  int s0 = (int)(at * SR);
  double f = hz(m);
  int n = (int)((hold + 1.2) * SR);
  double pc = 0, pm = 0, pt = 0;
  for (int i = 0; i < n; i++) {
    double t = (double)i / SR;
    double rel = t > hold ? exp(-(t - hold) / 0.18) : 1.0;
    double env = exp(-t / 1.4) * fmin(1.0, t / 0.003) * rel;
    double idx = 1.4 * exp(-t / 0.35) + 0.25;
    double body = sin(pc + sin(pm) * idx);
    double tine = sin(pt) * exp(-t / 0.05) * 0.22;
    put(s0 + i, (float)((body + tine) * env * v), 0.25f);
    pc += 2 * PI * f / SR; pm += 2 * PI * f / SR; pt += 2 * PI * f * 14 / SR;
    if (env < 1e-4 && t > hold) break;
  }
}

// A plucked string (Karplus-Strong), softened at the pick so it starts round.
static void pluck(double at, double m, float v, double length, float bright, float send) {
  int s0 = (int)(at * SR);
  double f = hz(m);
  // In tune: the averaging filter delays half a sample and an all-pass makes up the rest of the fraction.
  int p = (int)floor(SR / f - 0.6);
  double d = SR / f - p - 0.5;
  double C = (1 - d) / (1 + d), ax = 0, ay = 0;
  float *buf = calloc(p + 2, sizeof(float));
  float prev = 0;
  for (int i = 0; i < p; i++) { float r = noise(); buf[i] = (r + prev) * 0.5f; prev = r; }
  // a second smoothing for a warmer string
  for (int i = 1; i < p; i++) buf[i] = buf[i] * bright + buf[i - 1] * (1 - bright);
  int n = (int)(length * SR);
  float last = 0;
  for (int i = 0; i < n; i++) {
    int j = i % p;
    float a = buf[j], b = buf[(j + 1) % p];
    float out = a;
    double avg = 0.4975 * (a + b);
    double ap = C * avg + ax - C * ay;
    ax = avg; ay = ap;
    buf[j] = (float)ap;
    float fade = i > n - SR * 0.08 ? (n - i) / (SR * 0.08f) : 1.f;
    // a one-pole on the output for body
    last = last + 0.6f * (out - last);
    put(s0 + i, last * v * fade, send);
  }
  free(buf);
}

// A flute: a sine with a touch of its second and third, a breath at its start, and a slow vibrato that comes in late.
static void flute(double at, double m, float v, double hold) {
  int s0 = (int)(at * SR);
  double f = hz(m);
  int n = (int)((hold + 0.25) * SR);
  double ph = 0;
  float lp = 0;
  for (int i = 0; i < n; i++) {
    double t = (double)i / SR;
    double env = fmin(1.0, t / 0.05) * (t > hold ? exp(-(t - hold) / 0.07) : 1.0);
    double vib = 1 + 0.006 * sin(2 * PI * 5.2 * t) * fmin(1.0, t / 0.35);
    double tone = sin(ph) + 0.22 * sin(2 * ph) + 0.08 * sin(3 * ph);
    float nz = noise();
    lp = lp + 0.15f * (nz - lp);
    double breath = lp * (0.25 * exp(-t / 0.06) + 0.04);
    put(s0 + i, (float)((tone * 0.8 + breath) * env * v), 0.35f);
    ph += 2 * PI * f * vib / SR;
  }
}

// A soft pad: detuned saws through a gentle low-pass, slow in and slow out.
static void pad(double at, const double *notes, int nn, double hold, float v, double cutoff) {
  int s0 = (int)(at * SR);
  int n = (int)((hold + 0.8) * SR);
  for (int k = 0; k < nn; k++) {
    double f = hz(notes[k]);
    double det[3] = {-0.07, 0.0, 0.08};
    for (int d = 0; d < 3; d++) {
      double ph = noise() * 0.5 + 0.5, w = f * pow(2, det[d] / 12) / SR;
      double l1 = 0, l2 = 0;
      double a = 1 - exp(-2 * PI * cutoff / SR);
      for (int i = 0; i < n; i++) {
        double t = (double)i / SR;
        double env = fmin(1.0, t / 0.35) * (t > hold ? exp(-(t - hold) / 0.3) : 1.0);
        double saw = 2 * ph - 1;
        l1 += a * (saw - l1); l2 += a * (l1 - l2);
        put(s0 + i, (float)(l2 * env * v / 3), 0.45f);
        ph += w; if (ph >= 1) ph -= 1;
      }
    }
  }
}

// A round bass: a sine with a little of its octave, gently driven.
static void bass(double at, double m, float v, double hold) {
  int s0 = (int)(at * SR);
  double f = hz(m);
  int n = (int)((hold + 0.12) * SR);
  double ph = 0;
  for (int i = 0; i < n; i++) {
    double t = (double)i / SR;
    double env = fmin(1.0, t / 0.006) * exp(-t / 0.9) * (t > hold ? exp(-(t - hold) / 0.04) : 1.0);
    double x = sin(ph) + 0.25 * sin(2 * ph) * exp(-t / 0.08);
    put(s0 + i, (float)(tanh(x * 1.3) * env * v), 0.03f);
    ph += 2 * PI * f / SR;
  }
}

// A plucked synth (orbit's arpeggio): a saw through a low-pass that closes fast.
static void synthpluck(double at, double m, float v, double hold) {
  int s0 = (int)(at * SR);
  double f = hz(m);
  int n = (int)((hold + 0.4) * SR);
  double ph = 0, ph2 = 0.3, l1 = 0, l2 = 0;
  for (int i = 0; i < n; i++) {
    double t = (double)i / SR;
    double cut = 400 + 5200 * exp(-t / 0.09);
    double a = 1 - exp(-2 * PI * cut / SR);
    double saw = (2 * ph - 1) * 0.5 + (2 * ph2 - 1) * 0.5;
    l1 += a * (saw - l1); l2 += a * (l1 - l2);
    double env = fmin(1.0, t / 0.002) * exp(-t / 0.35) * (t > hold ? exp(-(t - hold) / 0.06) : 1.0);
    put(s0 + i, (float)(l2 * env * v), 0.3f);
    ph += f / SR; if (ph >= 1) ph -= 1;
    ph2 += f * 1.006 / SR; if (ph2 >= 1) ph2 -= 1;
  }
}

// Brass-like stab (parade): saws opening then closing, a little swell.
static void brass(double at, const double *notes, int nn, float v, double hold) {
  for (int k = 0; k < nn; k++) {
    int s0 = (int)(at * SR);
    double f = hz(notes[k]);
    int n = (int)((hold + 0.2) * SR);
    double ph = noise() * 0.5 + 0.5, ph2 = 0, l1 = 0, l2 = 0;
    for (int i = 0; i < n; i++) {
      double t = (double)i / SR;
      double cut = 600 + 3000 * fmin(1.0, t / 0.04) * exp(-t / 0.25);
      double a = 1 - exp(-2 * PI * cut / SR);
      double saw = (2 * ph - 1) + (2 * ph2 - 1);
      l1 += a * (saw - l1); l2 += a * (l1 - l2);
      double env = fmin(1.0, t / 0.02) * (t > hold ? exp(-(t - hold) / 0.06) : 1.0);
      put(s0 + i, (float)(l2 * env * v * 0.5 / nn), 0.2f);
      ph += f / SR; if (ph >= 1) ph -= 1;
      ph2 += f * 1.004 / SR; if (ph2 >= 1) ph2 -= 1;
    }
  }
}

// ----- Drums -----

static void kick(double at, float v) {
  int s0 = (int)(at * SR);
  double ph = 0;
  for (int i = 0; i < SR * 0.4; i++) {
    double t = (double)i / SR;
    double f = 48 + 110 * exp(-t / 0.035);
    double env = exp(-t / 0.16);
    put(s0 + i, (float)(sin(ph) * env * v + (i < SR * 0.004 ? noise() * 0.2 * v : 0)), 0.0f);
    ph += 2 * PI * f / SR;
  }
}
static void snare(double at, float v) {
  int s0 = (int)(at * SR);
  double ph = 0;
  float hp = 0, last = 0;
  for (int i = 0; i < SR * 0.25; i++) {
    double t = (double)i / SR;
    float nz = noise();
    hp = 0.85f * (hp + nz - last); last = nz;
    double body = sin(ph) * exp(-t / 0.05) * 0.5;
    put(s0 + i, (float)((hp * exp(-t / 0.07) * 0.7 + body) * v), 0.18f);
    ph += 2 * PI * 185 / SR;
  }
}
static void clap(double at, float v) {
  int s0 = (int)(at * SR);
  float hp = 0, last = 0;
  for (int i = 0; i < SR * 0.22; i++) {
    double t = (double)i / SR;
    float nz = noise();
    hp = 0.7f * (hp + nz - last); last = nz;
    double e = 0;
    for (int b = 0; b < 3; b++) { double tb = t - b * 0.011; if (tb >= 0) e += exp(-tb / 0.008) * 0.6; }
    e += t > 0.022 ? exp(-(t - 0.022) / 0.06) : 0;
    put(s0 + i, (float)(hp * e * v), 0.25f);
  }
}
static void hat(double at, float v, double decay) {
  int s0 = (int)(at * SR);
  float hp = 0, last = 0;
  for (int i = 0; i < SR * decay * 6; i++) {
    double t = (double)i / SR;
    float nz = noise();
    hp = 0.5f * (hp + nz - last); last = nz;
    put(s0 + i, (float)(hp * exp(-t / decay) * v), 0.08f);
  }
}
static void shaker(double at, float v) {
  int s0 = (int)(at * SR);
  float hp = 0, last = 0;
  for (int i = 0; i < SR * 0.09; i++) {
    double t = (double)i / SR;
    float nz = noise();
    hp = 0.45f * (hp + nz - last); last = nz;
    double env = sin(PI * fmin(1.0, t / 0.08)) * (t < 0.08);
    put(s0 + i, (float)(hp * env * v), 0.1f);
  }
}
static void conga(double at, double f, float v) {
  int s0 = (int)(at * SR);
  double ph = 0;
  for (int i = 0; i < SR * 0.35; i++) {
    double t = (double)i / SR;
    double ff = f * (1 + 0.25 * exp(-t / 0.01));
    put(s0 + i, (float)(sin(ph) * exp(-t / 0.12) * v), 0.15f);
    ph += 2 * PI * ff / SR;
  }
}
static void tick(double at, double f, float v) {
  int s0 = (int)(at * SR);
  double ph = 0;
  for (int i = 0; i < SR * 0.08; i++) {
    double t = (double)i / SR;
    put(s0 + i, (float)((sin(ph) * 0.8 + noise() * 0.2 * exp(-t / 0.003)) * exp(-t / 0.018) * v), 0.2f);
    ph += 2 * PI * f / SR;
  }
}

// ----- Reverb (Freeverb, one channel) -----

static void reverb(float *in, float *out, int n, float room, float damp, float level) {
  static const int combs[8] = {1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116};
  static const int alls[4] = {225, 556, 441, 341};
  double scale = SR / 44100.0;
  float *cb[8], cf[8] = {0}; int ci[8] = {0}, cl[8];
  float *ab[4]; int ai[4] = {0}, al[4];
  for (int k = 0; k < 8; k++) { cl[k] = (int)(combs[k] * scale); cb[k] = calloc(cl[k], sizeof(float)); }
  for (int k = 0; k < 4; k++) { al[k] = (int)(alls[k] * scale); ab[k] = calloc(al[k], sizeof(float)); }
  for (int i = 0; i < n; i++) {
    float x = in[i] * 0.015f, y = 0;
    for (int k = 0; k < 8; k++) {
      float o = cb[k][ci[k]];
      cf[k] = o * (1 - damp) + cf[k] * damp;
      cb[k][ci[k]] = x + cf[k] * room;
      if (++ci[k] >= cl[k]) ci[k] = 0;
      y += o;
    }
    for (int k = 0; k < 4; k++) {
      float b = ab[k][ai[k]];
      float o = -y + b;
      ab[k][ai[k]] = y + b * 0.5f;
      if (++ai[k] >= al[k]) ai[k] = 0;
      y = o;
    }
    out[i] += y * level;
  }
  for (int k = 0; k < 8; k++) free(cb[k]);
  for (int k = 0; k < 4; k++) free(ab[k]);
}

// ----- The ringtones -----

typedef void (*Score)(double t0);
typedef struct { const char *name; double period; Score score; float room, damp, verb; } Ring;

#define B(bpm) (60.0 / (bpm))

// Classic: Parley's own. A bright electric-piano figure that climbs and answers itself, on warm chords and a soft bass.
static void classic(double t) {
  double b = B(112);
  // C  E  G  C' | B  G  A  G (answer down) — the second half lands on E so it turns round to the start.
  double mel[][3] = {{0, 76, 0.5}, {0.5, 79, 0.5}, {1, 84, 0.5}, {1.5, 83, 0.25}, {1.75, 79, 0.25}, {2, 81, 0.75}, {3, 79, 0.5}, {3.5, 76, 0.5},
                     {4, 77, 0.5}, {4.5, 81, 0.5}, {5, 84, 0.5}, {5.5, 83, 0.25}, {5.75, 79, 0.25}, {6, 79, 1.0}, {7, 74, 0.5}, {7.5, 76, 0.5}};
  for (int i = 0; i < 16; i++) epiano(t + mel[i][0] * b, mel[i][1], 0.22f, mel[i][2] * b * 0.95);
  for (int i = 0; i < 16; i++) bell(t + mel[i][0] * b, mel[i][1] + 12, 0.035f, 0.5, 3.5, 1.2, 0.4f);
  double c1[] = {60, 64, 67, 71}, c2[] = {57, 60, 64, 67}, c3[] = {53, 57, 60, 64}, c4[] = {55, 59, 62, 67};
  pad(t, c1, 4, 2 * b, 0.05f, 1600); pad(t + 2 * b, c2, 4, 2 * b, 0.05f, 1600);
  pad(t + 4 * b, c3, 4, 2 * b, 0.05f, 1600); pad(t + 6 * b, c4, 4, 2 * b, 0.05f, 1600);
  double bs[] = {36, 33, 29, 31};
  for (int i = 0; i < 4; i++) { bass(t + 2 * i * b, bs[i], 0.2f, 0.9 * b); bass(t + (2 * i + 1.5) * b, bs[i] + 12, 0.12f, 0.4 * b); }
  for (int i = 0; i < 16; i++) hat(t + i * 0.5 * b, i % 2 ? 0.025f : 0.04f, 0.02);
}

// Marimba: a quick, bouncing marimba riff in sixteenths, a shaker and a bass under it.
static void marimba_ring(double t) {
  double b = B(126) / 4; // a sixteenth
  int riff[32] = {72, 67, 76, 67, 74, 67, 77, 76, 72, 0, 67, 72, 79, 0, 76, 0,
                  69, 64, 72, 64, 71, 64, 74, 72, 71, 0, 67, 71, 74, 0, 79, 76};
  for (int i = 0; i < 32; i++) if (riff[i]) marimba(t + i * b, riff[i], (i % 4 == 0) ? 0.5f : 0.36f);
  int low[8] = {48, 0, 55, 0, 45, 0, 52, 0};
  for (int i = 0; i < 8; i++) if (low[i]) marimba(t + i * 4 * b, low[i], 0.42f);
  for (int i = 0; i < 16; i++) shaker(t + i * 2 * b + b, 0.06f);
  bass(t, 36, 0.16f, 6 * b); bass(t + 8 * b, 43, 0.14f, 6 * b); bass(t + 16 * b, 33, 0.16f, 6 * b); bass(t + 24 * b, 43, 0.14f, 6 * b);
}

// Harbour: a warm guitar picking up through Dmaj7, Bm7, Gmaj7 and A, a bell catching the top note of each.
static void harbour(double t) {
  double b = B(96) / 2; // an eighth
  int bars[4][4] = {{50, 57, 61, 66}, {47, 54, 57, 62}, {43, 50, 54, 59}, {45, 52, 57, 61}};
  for (int k = 0; k < 4; k++)
    for (int i = 0; i < 4; i++) pluck(t + (k * 4 + i) * b, bars[k][i], i == 0 ? 0.5f : 0.38f, 1.8, 0.55f, 0.32f);
  double top[][2] = {{0, 78}, {2, 76}, {4, 74}, {6, 73}, {8, 71}, {10, 74}, {12, 73}, {14, 76}};
  for (int i = 0; i < 8; i++) bell(t + top[i][0] * b, top[i][1], i % 2 ? 0.035f : 0.055f, 0.9, 2.0, 1.4, 0.5f);
  int bs[4] = {38, 35, 31, 33};
  for (int k = 0; k < 4; k++) bass(t + k * 4 * b, bs[k], 0.14f, 3.6 * b);
  for (int i = 0; i < 8; i++) shaker(t + (i * 2 + 1) * b, 0.03f);
}

// Orbit: a synth arpeggio turning on itself over a kick and clap, the pad breathing with it.
static void orbit(double t) {
  double s = B(124) / 4;
  int arp[16] = {69, 72, 76, 81, 76, 72, 69, 72, 65, 69, 72, 77, 72, 69, 65, 69};
  int arp2[16] = {67, 71, 74, 79, 74, 71, 67, 71, 64, 67, 72, 76, 79, 76, 72, 76};
  for (int i = 0; i < 16; i++) synthpluck(t + i * s, arp[i], 0.34f, s * 0.9);
  for (int i = 0; i < 16; i++) synthpluck(t + (16 + i) * s, arp2[i], 0.34f, s * 0.9);
  for (int i = 0; i < 8; i++) kick(t + i * 4 * s, 0.24f);
  for (int i = 0; i < 4; i++) clap(t + (i * 8 + 4) * s, 0.32f);
  for (int i = 0; i < 16; i++) hat(t + (i * 2 + 1) * s, 0.06f, 0.025);
  // An octave up, glassy, on the turn of the tune.
  for (int i = 0; i < 16; i += 4) { bell(t + i * s, arp[i] + 12, 0.07f, 0.5, 2.0, 1.0, 0.4f); bell(t + (16 + i) * s, arp2[i] + 12, 0.07f, 0.5, 2.0, 1.0, 0.4f); }
  double c1[] = {57, 60, 64}, c2[] = {53, 57, 60}, c3[] = {55, 59, 62}, c4[] = {52, 55, 60};
  pad(t, c1, 3, 8 * s, 0.05f, 1200); pad(t + 8 * s, c2, 3, 8 * s, 0.05f, 1200);
  pad(t + 16 * s, c3, 3, 8 * s, 0.05f, 1200); pad(t + 24 * s, c4, 3, 8 * s, 0.05f, 1200);
  int bs[4] = {33, 29, 31, 28};
  for (int k = 0; k < 4; k++) for (int j = 0; j < 4; j++) bass(t + (k * 8 + j * 2) * s, bs[k], j % 2 ? 0.05f : 0.08f, s * 1.5);
}

// Pebbles: a playful kalimba tune skipping up and down, with a soft clap on the off-beats.
static void pebbles(double t) {
  double e = B(108) / 2;
  double mel[][2] = {{0, 77}, {1, 81}, {2, 84}, {3, 81}, {4, 79}, {5, 77}, {6, 79}, {7, 72},
                     {8, 77}, {9, 81}, {10, 84}, {11, 86}, {12, 84}, {13, 81}, {14, 79}, {15, 77}};
  for (int i = 0; i < 16; i++) kalimba(t + mel[i][0] * e, mel[i][1], 0.32f);
  int low[8] = {53, 60, 58, 60, 53, 60, 55, 60};
  for (int i = 0; i < 8; i++) kalimba(t + i * 2 * e, low[i], 0.22f);
  for (int i = 0; i < 4; i++) clap(t + (i * 4 + 2) * e, 0.12f);
  for (int i = 0; i < 16; i++) shaker(t + i * e, 0.035f);
  bass(t, 41, 0.14f, 3.5 * e); bass(t + 4 * e, 46, 0.12f, 3.5 * e); bass(t + 8 * e, 41, 0.14f, 3.5 * e); bass(t + 12 * e, 48, 0.12f, 3.5 * e);
}

// Lantern: a music box waltz over soft strings.
static void lantern(double t) {
  double b = B(104);
  double mel[][2] = {{0, 79}, {1, 84}, {1.5, 83}, {2, 81}, {3, 79}, {4, 76}, {5, 77},
                     {6, 81}, {7, 79}, {7.5, 77}, {8, 76}, {9, 74}, {10, 72}, {11, 74}};
  for (int i = 0; i < 14; i++) celesta(t + mel[i][0] * b, mel[i][1], 0.24f);
  int oom[12] = {48, 64, 67, 45, 64, 69, 41, 65, 69, 43, 62, 67};
  for (int i = 0; i < 12; i++) celesta(t + i * b, oom[i], i % 3 == 0 ? 0.2f : 0.12f);
  double c1[] = {60, 64, 67}, c2[] = {57, 60, 64}, c3[] = {53, 57, 60}, c4[] = {55, 59, 62};
  pad(t, c1, 3, 3 * b, 0.04f, 1800); pad(t + 3 * b, c2, 3, 3 * b, 0.04f, 1800);
  pad(t + 6 * b, c3, 3, 3 * b, 0.04f, 1800); pad(t + 9 * b, c4, 3, 3 * b, 0.04f, 1800);
}

// Parade: a marching snare roll and kick under bright brass stabs and a glockenspiel line.
static void parade(double t) {
  double s = B(120) / 4;
  for (int i = 0; i < 8; i++) kick(t + i * 4 * s, 0.5f);
  for (int i = 0; i < 32; i++) if (i % 4 == 2 || i % 8 == 7 || i >= 28) snare(t + i * s, i % 4 == 2 ? 0.28f : 0.14f);
  double c1[] = {67, 71, 74}, c2[] = {69, 72, 76}, c3[] = {65, 69, 72}, c4[] = {67, 71, 74, 77};
  brass(t, c1, 3, 0.5f, 2 * s); brass(t + 3 * s, c1, 3, 0.4f, s); brass(t + 6 * s, c1, 3, 0.5f, 2 * s);
  brass(t + 8 * s, c2, 3, 0.5f, 2 * s); brass(t + 11 * s, c2, 3, 0.4f, s); brass(t + 14 * s, c2, 3, 0.5f, 2 * s);
  brass(t + 16 * s, c3, 3, 0.5f, 2 * s); brass(t + 19 * s, c3, 3, 0.4f, s); brass(t + 22 * s, c3, 3, 0.5f, 2 * s);
  brass(t + 24 * s, c4, 4, 0.55f, 6 * s);
  double gl[][2] = {{0, 79}, {2, 83}, {4, 86}, {6, 83}, {8, 81}, {10, 84}, {12, 88}, {14, 84}, {16, 77}, {18, 81}, {20, 84}, {22, 81}, {24, 83}, {26, 86}, {28, 91}};
  for (int i = 0; i < 15; i++) glock(t + gl[i][0] * s, gl[i][1], 0.12f);
  int bs[4] = {43, 45, 41, 43};
  for (int k = 0; k < 4; k++) { bass(t + k * 8 * s, bs[k], 0.18f, 3 * s); bass(t + (k * 8 + 4) * s, bs[k] + 7, 0.14f, 3 * s); }
}

// Kite: a flute tune rising and settling over a picked guitar.
static void kite(double t) {
  double b = B(96);
  double mel[][3] = {{0, 79, 0.75}, {0.75, 81, 0.25}, {1, 83, 1}, {2, 86, 0.5}, {2.5, 83, 0.5}, {3, 81, 1},
                     {4, 79, 0.5}, {4.5, 81, 0.5}, {5, 83, 0.5}, {5.5, 86, 0.5}, {6, 88, 1.25}, {7.25, 86, 0.25}, {7.5, 83, 0.5}};
  for (int i = 0; i < 13; i++) flute(t + mel[i][0] * b, mel[i][1], 0.17f, mel[i][2] * b * 0.95);
  int g1[8] = {55, 62, 67, 71, 67, 62, 67, 71}, g2[8] = {52, 59, 64, 67, 64, 59, 64, 67};
  int g3[8] = {48, 55, 60, 64, 60, 55, 60, 64}, g4[8] = {50, 57, 62, 66, 62, 57, 62, 66};
  int *gs[4] = {g1, g2, g3, g4};
  for (int k = 0; k < 4; k++) for (int i = 0; i < 8; i++) pluck(t + (k * 2 + i * 0.25) * b, gs[k][i], 0.28f, 1.4, 0.6f, 0.3f);
  double c1[] = {55, 59, 62}, c2[] = {52, 55, 59}, c3[] = {48, 52, 55}, c4[] = {50, 54, 57};
  pad(t, c1, 3, 2 * b, 0.03f, 1400); pad(t + 2 * b, c2, 3, 2 * b, 0.03f, 1400);
  pad(t + 4 * b, c3, 3, 2 * b, 0.03f, 1400); pad(t + 6 * b, c4, 3, 2 * b, 0.03f, 1400);
}

// Carnival: a steel pan calypso with congas and a shaker.
static void carnival(double t) {
  double s = B(116) / 4;
  int riff[32] = {72, 0, 72, 76, 0, 79, 0, 81, 0, 79, 76, 0, 77, 0, 76, 74,
                  72, 0, 72, 76, 0, 79, 0, 84, 0, 83, 79, 0, 81, 79, 76, 74};
  for (int i = 0; i < 32; i++) if (riff[i]) steelpan(t + i * s, riff[i], 0.3f);
  int low[8] = {48, 55, 53, 55, 48, 55, 50, 55};
  for (int i = 0; i < 8; i++) steelpan(t + (i * 4 + 2) * s, low[i] + 12, 0.14f);
  for (int i = 0; i < 32; i++) shaker(t + i * s, i % 2 ? 0.04f : 0.07f);
  for (int i = 0; i < 4; i++) { conga(t + (i * 8 + 3) * s, 220, 0.25f); conga(t + (i * 8 + 6) * s, 330, 0.2f); conga(t + (i * 8 + 7) * s, 330, 0.14f); }
  int bs[4] = {36, 41, 36, 43};
  for (int k = 0; k < 4; k++) { bass(t + k * 8 * s, bs[k], 0.18f, 2 * s); bass(t + (k * 8 + 3) * s, bs[k], 0.12f, s); bass(t + (k * 8 + 6) * s, bs[k] + 7, 0.14f, 2 * s); }
}

// Murmur: a calm one. Warm chords swell and settle while a soft bell sings a slow line.
static void murmur(double t) {
  double b = B(72);
  double c1[] = {50, 57, 62, 66}, c2[] = {47, 54, 59, 62}, c3[] = {43, 50, 55, 59}, c4[] = {45, 52, 57, 61};
  pad(t, c1, 4, 1.6 * b, 0.03f, 1400); pad(t + 1.5 * b, c2, 4, 1.6 * b, 0.03f, 1400);
  pad(t + 3 * b, c3, 4, 1.6 * b, 0.03f, 1400); pad(t + 4.5 * b, c4, 4, 1.4 * b, 0.03f, 1400);
  double mel[][2] = {{0, 78}, {0.75, 81}, {1.5, 79}, {2.25, 78}, {3, 74}, {3.75, 76}, {4.5, 73}, {5.25, 76}};
  for (int i = 0; i < 8; i++) bell(t + mel[i][0] * b, mel[i][1], 0.2f, 1.3, 2.0, 1.0, 0.55f);
  for (int i = 0; i < 8; i++) kalimba(t + mel[i][0] * b + 0.375 * b, mel[i][1] - 12, 0.12f);
  bass(t, 38, 0.06f, 1.4 * b); bass(t + 1.5 * b, 35, 0.055f, 1.4 * b); bass(t + 3 * b, 31, 0.06f, 1.4 * b); bass(t + 4.5 * b, 33, 0.055f, 1.4 * b);
}

// Clockwork: a tick and a tock keep time while a glockenspiel winds up a tune and a chime answers.
static void clockwork(double t) {
  double s = B(120) / 4;
  for (int i = 0; i < 32; i++) if (i % 2 == 0) tick(t + i * s, (i / 2) % 2 ? 1250 : 1750, 0.16f);
  double gl[][2] = {{0, 84}, {1, 86}, {2, 88}, {3, 91}, {4, 88}, {6, 86}, {8, 84}, {10, 79}, {12, 81}, {14, 83},
                    {16, 84}, {17, 86}, {18, 88}, {19, 91}, {20, 93}, {22, 91}, {24, 88}, {26, 86}, {28, 84}};
  for (int i = 0; i < 19; i++) glock(t + gl[i][0] * s, gl[i][1], 0.15f);
  bell(t + 24 * s, 72, 0.08f, 1.0, 3.5, 1.4, 0.4f);
  bell(t + 24 * s, 76, 0.06f, 1.0, 3.5, 1.4, 0.4f);
  bell(t + 24 * s, 79, 0.06f, 1.0, 3.5, 1.4, 0.4f);
  int bs[4] = {48, 43, 45, 41};
  for (int k = 0; k < 4; k++) marimba(t + k * 8 * s, bs[k], 0.3f);
  for (int i = 0; i < 4; i++) kick(t + i * 8 * s, 0.3f);
}

// ----- Everyone's six -----

// Glass: struck glass and wood together, a quick tune that skips over the beat, as phones have rung since they went to touch.
static void glass(double t) {
  double s = B(128) / 4;
  int mel[32] = {76, 0, 83, 0, 80, 0, 0, 83, 88, 0, 83, 0, 80, 83, 0, 0,
                 73, 0, 80, 0, 76, 0, 0, 80, 85, 0, 83, 0, 80, 78, 0, 0};
  for (int i = 0; i < 32; i++) if (mel[i]) {
    float v = i % 8 == 0 ? 1.f : 0.8f;
    marimba(t + i * s, mel[i], 0.34f * v);
    glock(t + i * s, mel[i] + 12, 0.055f * v);
    celesta(t + i * s, mel[i], 0.13f * v);
  }
  // The answer, softer and lower, in the gaps.
  int low[8] = {64, 68, 71, 68, 61, 64, 69, 66};
  for (int i = 0; i < 8; i++) marimba(t + (i * 4 + 2) * s, low[i], 0.2f);
  int bs[4] = {40, 40, 33, 35};
  for (int k = 0; k < 4; k++) bass(t + k * 8 * s, bs[k], 0.15f, 6 * s);
  double c1[] = {64, 68, 71}, c2[] = {61, 64, 69}, c3[] = {59, 63, 66};
  pad(t, c1, 3, 16 * s, 0.022f, 1900); pad(t + 16 * s, c2, 3, 8 * s, 0.022f, 1900); pad(t + 24 * s, c3, 3, 8 * s, 0.022f, 1900);
}

// Ripple: a run of notes let go upwards like rings on water, four times, each from a new place, and left to ring.
static void ripple(double t) {
  double bar = 1.2, d = 0.075;
  int run[4][7] = {{62, 69, 74, 78, 81, 85, 90}, {59, 66, 71, 74, 78, 81, 86}, {55, 62, 67, 71, 74, 78, 83}, {57, 64, 69, 73, 76, 81, 85}};
  for (int k = 0; k < 4; k++) {
    for (int i = 0; i < 7; i++) {
      double at = t + k * bar + i * d;
      celesta(at, run[k][i], 0.13f + 0.018f * i);
      kalimba(at, run[k][i], 0.13f);
    }
    // One drop falls back after the run.
    bell(t + k * bar + 9.5 * d, run[k][4] + 12, 0.05f, 0.7, 2.0, 0.9, 0.6f);
    bell(t + k * bar + 12 * d, run[k][3] + 12, 0.035f, 0.7, 2.0, 0.9, 0.6f);
    bass(t + k * bar, run[k][0] - 24 + (run[k][0] < 58 ? 12 : 0), 0.12f, bar * 0.8);
  }
}

// Pulse: soft synth plucks bouncing between two hands over a light kick, bright and even, as Android phones like it.
static void pulse(double t) {
  double s = B(120) / 4;
  int hi[32] = {81, 0, 0, 78, 0, 0, 81, 0, 83, 0, 0, 81, 0, 78, 0, 0,
                79, 0, 0, 74, 0, 0, 79, 0, 81, 0, 0, 79, 0, 76, 78, 0};
  int lo[8][3] = {{62, 66, 69}, {62, 66, 69}, {59, 62, 66}, {59, 62, 66}, {55, 59, 62}, {55, 59, 62}, {57, 61, 64}, {57, 61, 64}};
  for (int i = 0; i < 32; i++) if (hi[i]) {
    synthpluck(t + i * s, hi[i], 0.24f, s * 1.6);
    kalimba(t + i * s, hi[i], 0.16f);
  }
  for (int k = 0; k < 8; k++) for (int n = 0; n < 3; n++) synthpluck(t + (k * 4 + 2) * s, lo[k][n], 0.085f, s * 1.1);
  for (int i = 0; i < 8; i++) kick(t + i * 4 * s, 0.4f);
  for (int i = 0; i < 16; i++) hat(t + (i * 2 + 1) * s, 0.03f, 0.018);
  int bs[4] = {38, 35, 31, 33};
  for (int k = 0; k < 4; k++) { bass(t + k * 8 * s, bs[k], 0.16f, 3 * s); bass(t + (k * 8 + 5) * s, bs[k] + 12, 0.1f, 2 * s); }
}

// Horizon: an electric piano, unhurried, over open chords.
static void horizon(double t) {
  double b = B(88);
  double mel[][3] = {{0, 74, 0.75}, {0.75, 76, 0.25}, {1, 78, 1}, {2, 81, 0.75}, {2.75, 78, 0.25}, {3, 76, 1},
                     {4, 74, 0.75}, {4.75, 76, 0.25}, {5, 78, 0.5}, {5.5, 83, 0.5}, {6, 81, 1.5}, {7.5, 76, 0.5}};
  for (int i = 0; i < 12; i++) {
    epiano(t + mel[i][0] * b, mel[i][1], 0.26f, mel[i][2] * b);
    bell(t + mel[i][0] * b, mel[i][1] + 12, 0.02f, 0.7, 2.0, 0.8, 0.5f);
  }
  double ch[4][4] = {{50, 57, 61, 66}, {47, 54, 57, 62}, {43, 50, 54, 59}, {45, 52, 59, 61}};
  for (int k = 0; k < 4; k++) {
    for (int n = 0; n < 4; n++) epiano(t + (k * 2 + n * 0.03) * b, ch[k][n], 0.1f, 1.8 * b);
    pad(t + k * 2 * b, ch[k], 4, 2 * b, 0.03f, 1300);
    bass(t + k * 2 * b, ch[k][0] - 12, 0.12f, 1.7 * b);
  }
}

// Telephone: a real one. A clapper runs between two brass gongs, twenty-odd times a second, then the quiet before it rings again.
static void gong(double at, double f, float v) {
  static const Partial p[] = {{1, 1, 0.5}, {2.71, 0.6, 0.3}, {5.15, 0.32, 0.16}, {1.51, 0.18, 0.4}, {8.3, 0.1, 0.06}};
  modal(at, f, v, p, 5, 1.4, 0.2f, 0.0006);
}
static void telephone(double t) {
  for (int r = 0; r < 2; r++)
    for (int i = 0; i < 20; i++) {
      double at = t + r * 1.15 + i * 0.042;
      float v = 0.2f * (0.9f + 0.1f * (float)sin(i * 2.4));
      gong(at, i % 2 ? 1180 : 940, v);
      int s0 = (int)(at * SR);
      for (int k = 0; k < SR * 0.003; k++) put(s0 + k, noise() * 0.05f, 0.05f);
    }
}

// Digital: the trill of a desk phone, two tones chasing each other, rounded so it is clear and not harsh.
static void digital(double t) {
  for (int r = 0; r < 2; r++) {
    double at = t + r * 0.95;
    int n = (int)(0.64 * SR), s0 = (int)(at * SR);
    double ph = 0, f = 0;
    for (int i = 0; i < n; i++) {
      double x = (double)i / SR;
      double want = ((int)(x / 0.04)) % 2 ? 1318.5 : 1046.5;
      f += (want - f) * 0.02; // each tone runs into the next rather than clicking over
      ph += 2 * PI * f / SR;
      double env = fmin(1, x / 0.006) * fmin(1, (0.64 - x) / 0.05);
      double within = 0.72 + 0.28 * exp(-fmod(x, 0.04) / 0.018);
      put(s0 + i, (float)((sin(ph) + 0.22 * sin(3 * ph) + 0.07 * sin(5 * ph)) * env * within * 0.3), 0.16f);
    }
  }
}

static const Ring RINGS[] = {
  {"classic", 8 * 60.0 / 112, classic, 0.82f, 0.3f, 0.9f},
  {"marimba", 32 * 60.0 / 126 / 4, marimba_ring, 0.78f, 0.35f, 0.7f},
  {"harbour", 16 * 60.0 / 96 / 2, harbour, 0.84f, 0.3f, 0.9f},
  {"orbit", 32 * 60.0 / 124 / 4, orbit, 0.8f, 0.4f, 0.8f},
  {"pebbles", 16 * 60.0 / 108 / 2, pebbles, 0.78f, 0.35f, 0.8f},
  {"lantern", 12 * 60.0 / 104, lantern, 0.86f, 0.25f, 1.0f},
  {"parade", 32 * 60.0 / 120 / 4, parade, 0.74f, 0.4f, 0.6f},
  {"kite", 8 * 60.0 / 96, kite, 0.84f, 0.3f, 0.95f},
  {"carnival", 32 * 60.0 / 116 / 4, carnival, 0.76f, 0.35f, 0.65f},
  {"murmur", 6 * 60.0 / 72, murmur, 0.9f, 0.2f, 1.1f},
  {"clockwork", 32 * 60.0 / 120 / 4, clockwork, 0.8f, 0.3f, 0.8f},
  {"glass", 32 * 60.0 / 128 / 4, glass, 0.8f, 0.3f, 0.75f},
  {"ripple", 4.8, ripple, 0.86f, 0.25f, 1.0f},
  {"pulse", 32 * 60.0 / 120 / 4, pulse, 0.78f, 0.35f, 0.7f},
  {"horizon", 8 * 60.0 / 88, horizon, 0.85f, 0.3f, 0.9f},
  {"telephone", 4.0, telephone, 0.7f, 0.45f, 0.4f},
  {"digital", 3.6, digital, 0.7f, 0.45f, 0.4f},
};

static void write_wav(const char *path, const float *x, int n, int rate) {
  FILE *f = fopen(path, "wb");
  int bytes = n * 2;
  fwrite("RIFF", 1, 4, f); int v = 36 + bytes; fwrite(&v, 4, 1, f); fwrite("WAVEfmt ", 1, 8, f);
  v = 16; fwrite(&v, 4, 1, f); short s = 1; fwrite(&s, 2, 1, f); fwrite(&s, 2, 1, f);
  fwrite(&rate, 4, 1, f); v = rate * 2; fwrite(&v, 4, 1, f); s = 2; fwrite(&s, 2, 1, f); s = 16; fwrite(&s, 2, 1, f);
  fwrite("data", 1, 4, f); fwrite(&bytes, 4, 1, f);
  for (int i = 0; i < n; i++) { float y = x[i]; if (y > 1) y = 1; if (y < -1) y = -1; short q = (short)lrintf(y * 32767); fwrite(&q, 2, 1, f); }
  fclose(f);
}

int main(int argc, char **argv) {
  const char *dir = argc > 1 ? argv[1] : ".";
  int rate = argc > 2 ? atoi(argv[2]) : 24000;
  for (size_t r = 0; r < sizeof RINGS / sizeof RINGS[0]; r++) {
    const Ring *R = &RINGS[r];
    period = R->period;
    int P = (int)lround(period * SR);
    len = P * 3 + SR * 4;
    mix = calloc(len, sizeof(float));
    wet = calloc(len, sizeof(float));
    rng = 0x9E3779B9u + (uint32_t)r * 7919u;
    for (int k = 0; k < 3; k++) R->score(k * (double)P / SR);
    reverb(wet, mix, len, R->room, R->damp, R->verb);
    // The middle phrase: the one before has rung into it, as the one before always will while it loops.
    float *one = malloc(P * sizeof(float));
    // A gentle high-pass at 70 Hz (phone speakers can't, and it keeps the level for what they can).
    double hp = 0, lastx = 0, a = exp(-2 * PI * 70 / SR);
    for (int i = 0; i < P * 2; i++) {
      double x = mix[i];
      hp = a * (hp + x - lastx); lastx = x;
      if (i >= P) one[i - P] = (float)hp;
    }
    // Loudness as a phone's speaker gives it: what is under about 400 Hz hardly comes out of one, so it isn't counted (an even level
    // over everything left the two with the most bass far quieter than the rest). One that rings and rests is measured where it rings.
    double hx = 0, hy = 0, h2x = 0, h2y = 0, ha = exp(-2 * PI * 400 / SR);
    int w = SR / 20, m = P / w;
    double *e = calloc(m + 1, sizeof(double)), top = 0, sum = 0; int loud = 0;
    for (int i = -SR / 2; i < m * w; i++) {
      double x = one[((i % P) + P) % P];
      hy = ha * (hy + x - hx); hx = x;
      h2y = ha * (h2y + hy - h2x); h2x = hy;
      if (i >= 0) e[i / w] += h2y * h2y / w;
    }
    for (int k = 0; k < m; k++) if (e[k] > top) top = e[k];
    for (int k = 0; k < m; k++) if (e[k] > top * 0.05) { sum += e[k]; loud++; }
    double gain = 0.2 / (sqrt(sum / loud) + 1e-9);
    free(e);
    // A limiter that sees a peak coming (4 ms) and lets go slowly, round the loop, so nothing clips and nothing is squashed.
    int look = SR / 250; double g = 1, rel = 1 - exp(-1.0 / (0.09 * SR)), att = 1 - exp(-1.0 / (0.0012 * SR));
    float *lim = malloc(P * sizeof(float));
    double *need = malloc(P * sizeof(double));
    for (int i = 0; i < P; i++) { double y = fabs(one[i] * gain); need[i] = y > 0.9 ? 0.9 / y : 1; }
    for (int i = -P; i < P; i++) {
      double want = 1;
      for (int k = 0; k <= look; k += 4) { double q = need[((i + k) % P + P) % P]; if (q < want) want = q; }
      g += (want - g) * (want < g ? att : rel);
      if (i >= 0) { double y = one[i] * gain * g; lim[i] = (float)(fabs(y) > 0.95 ? copysign(0.95, y) : y); }
    }
    memcpy(one, lim, P * sizeof(float)); free(lim); free(need);
    // Down to the output rate: a windowed-sinc low-pass then pick (rates that divide 48k: 24000, 16000; else linear).
    int out_n = (int)((long long)P * rate / SR);
    float *out = malloc(out_n * sizeof(float));
    double ratio = (double)SR / rate, fc = 0.45 / ratio;
    int taps = 64;
    for (int i = 0; i < out_n; i++) {
      double c = i * ratio, acc = 0, wsum = 0;
      int ci = (int)c;
      for (int k = -taps; k <= taps; k++) {
        int j = ci + k; double d = c - j;
        double w = 0.5 + 0.5 * cos(PI * d / (taps + 1));
        double sinc = fabs(d) < 1e-9 ? 2 * fc : sin(2 * PI * fc * d) / (PI * d);
        int jj = ((j % P) + P) % P; // the phrase wraps round, as it does when it loops
        acc += one[jj] * sinc * w; wsum += sinc * w;
      }
      out[i] = (float)(acc / wsum);
    }
    char path[512];
    snprintf(path, sizeof path, "%s/ring_%s.wav", dir, R->name);
    write_wav(path, out, out_n, rate);
    printf("%s %.4f s %d samples\n", R->name, period, out_n);
    free(mix); free(wet); free(one); free(out);
  }
  return 0;
}
