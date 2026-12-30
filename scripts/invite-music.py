#!/usr/bin/env python3
"""The music of Parley's animated invites (lib/invite-scenes.ts), made here from nothing: plucked strings, hand drums, bells and a
drone, played by a few lines of score. Ours to use, with no recording of anyone's in it. Every tune is written round a circle (notes
and echo that run past the end come in again at the start), so it goes round with no seam.
Run: python3 scripts/invite-music.py <folder>, then ffmpeg -c:a aac -b:a 96k into public/invites/<name>.m4a and the app's res/raw."""
import sys, wave
import numpy as np
from scipy.signal import lfilter, butter, sosfilt
SR = 44100
rng = np.random.default_rng(7)

def hz(m): return 440 * 2 ** ((m - 69) / 12)

class Loop:
    def __init__(s, seconds): s.n = int(round(seconds * SR)); s.dry = np.zeros((s.n, 2)); s.wet = np.zeros((s.n, 2))
    def add(s, at, x, gain=1.0, pan=0.0, send=0.3):
        i = int(round(at * SR)) % s.n
        idx = (i + np.arange(len(x))) % s.n
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.41, np.sin((pan + 1) * np.pi / 4) * 1.41
        st = np.stack([x * l, x * r], 1) * gain
        np.add.at(s.dry, idx, st); np.add.at(s.wet, idx, st * send)
    def done(s, room=1.6, bright=5000, level=0.13):
        m = int(room * 2.2 * SR); t = np.arange(m) / SR
        out = s.dry.copy()
        for c in (0, 1):
            ir = rng.standard_normal(m) * np.exp(-6.9 * t / (room * 1.4)); ir = sosfilt(butter(1, [180, bright], 'band', fs=SR, output='sos'), ir)
            ir[: int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
            w = np.zeros(s.n); np.add.at(w, np.arange(m) % s.n, ir)
            out[:, c] += np.fft.irfft(np.fft.rfft(s.wet[:, c]) * np.fft.rfft(w), s.n)
        F = np.fft.rfft(out, axis=0); f = np.fft.rfftfreq(s.n, 1 / SR); F *= (f / np.sqrt(f ** 2 + 45 ** 2))[:, None]; out = np.fft.irfft(F, s.n, axis=0)
        out *= level / np.sqrt((out ** 2).mean())
        return np.tanh(out * 1.05) * 0.95

def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)

def pluck(m, dur=2.2, bright=0.5, damp=0.996, pick=0.17, body=1.0):
    """A plucked string (Karplus and Strong): a burst of noise going round a loop as long as one wave, a little softer each time."""
    f = hz(m); P = SR / f - 0.5; N = int(P); frac = P - N; n = int(dur * SR)
    e = np.zeros(n); b = rng.uniform(-1, 1, N); b = lfilter([1 - (1 - bright) * 0.9], [1, -(1 - bright) * 0.9], b); b -= b.mean()
    k = max(1, int(N * pick)); b = b - 0.7 * np.roll(b, k); e[:N] = b / (np.abs(b).max() + 1e-9)
    a = np.zeros(N + 3); a[0] = 1; g = damp
    a[N] -= g * 0.5 * (1 - frac); a[N + 1] -= g * 0.5 * (1 - frac) + g * 0.5 * frac; a[N + 2] -= g * 0.5 * frac
    y = lfilter([1], a, e)
    fade = np.ones(n); q = int(0.08 * SR); fade[-q:] = np.linspace(1, 0, q)
    return y * fade * body * 0.55

def santoor(m, dur=2.4):
    return pluck(m, dur, 0.8, 0.9965, 0.11) * 0.6 + pluck(m + 0.06, dur, 0.75, 0.996, 0.13) * 0.5

def bell(m, dur=2.8, k=0.9):
    f = hz(m); n = int(dur * SR); t = np.arange(n) / SR; y = 0
    for r, a, d in ((1, 1, 1.0), (2.0, 0.45, 0.6), (3.01, 0.28, 0.34), (5.4, 0.12, 0.12), (8.9, 0.05, 0.05)): y = y + a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (d * k))
    return y * np.minimum(1, t / 0.002) * 0.4

def flute(m, dur, slide=0.0):
    n = int(dur * SR); t = np.arange(n) / SR
    v = 0.18 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.22) / 0.3, 0, 1)
    p = m + v - slide * np.exp(-t / 0.05); ph = 2 * np.pi * np.cumsum(hz(p)) / SR
    e = np.minimum(1, t / 0.06) * np.minimum(1, np.maximum(0, (dur - t)) / 0.1)
    air = sosfilt(butter(2, [1500, 5200], 'band', fs=SR, output='sos'), rng.standard_normal(n)) * 0.035
    return (np.sin(ph) + 0.24 * np.sin(2 * ph) + 0.09 * np.sin(3 * ph) + air) * e * 0.32

def tanpura(m, dur=4.6):
    f = hz(m); n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(1, 22):
        if f * k > 7000: break
        # Each partial blooms a moment after the one below it: the string's buzz.
        c = 0.12 + 0.045 * k; y += np.sin(2 * np.pi * f * k * t + k) / k ** 0.75 * np.exp(-((t - c) / 0.9) ** 2 * (t < c)) * np.exp(-np.maximum(0, t - c) / 1.5)
    return y * np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.4) * 0.12

def drum(f, dur, bend=0.0, noise=0.1, parts=((1, 1, 1), (2.0, 0.5, 0.7), (3.0, 0.3, 0.5))):
    n = int(dur * 5 * SR); t = np.arange(n) / SR; y = np.zeros(n); glide = 1 + bend * np.exp(-t / 0.045)
    for r, a, d in parts: y += a * np.sin(2 * np.pi * np.cumsum(f * r * glide) / SR) * np.exp(-t / (dur * d))
    hit = sosfilt(butter(2, [900, 6000], 'band', fs=SR, output='sos'), rng.standard_normal(n)) * np.exp(-t / 0.006)
    return (y + hit * noise * 3.6) * np.minimum(1, t / 0.0012) * 0.5
na = lambda: drum(330, 0.09, 0, 0.18, ((1, 1, 1), (2, 0.6, 0.6), (3, 0.5, 0.4)))
tin = lambda: drum(294, 0.2, 0, 0.05)
ge = lambda: drum(74, 0.26, 0.55, 0.06, ((1, 1, 1), (1.9, 0.22, 0.4)))
ke = lambda: drum(150, 0.03, 0.2, 0.3)
dhol = lambda: drum(66, 0.2, 0.9, 0.12, ((1, 1, 1), (1.6, 0.3, 0.5)))
tilli = lambda: drum(430, 0.045, 0.1, 0.35)
def noise(lo, hi, d, a=0.001):
    n = int(d * 7 * SR); t = np.arange(n) / SR
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), rng.standard_normal(n)) * np.minimum(1, t / a) * np.exp(-t / d)
def clap():
    y = np.zeros(int(0.35 * SR))
    for o in (0, 0.011, 0.023): x = noise(900, 3400, 0.03); i = int(o * SR); y[i:i + len(x)] += x[: len(y) - i]
    return y * 0.7
sticks = lambda: (drum(1250, 0.018, 0, 0.08, ((1, 1, 1), (2.7, 0.7, 0.6))) + drum(1720, 0.018, 0, 0.03, ((1, 1, 0.6),))) * 0.6
shaker = lambda: noise(5000, 11000, 0.022, 0.006) * 0.5
hat = lambda: noise(7000, 14000, 0.018) * 0.5
def kick():
    n = int(0.4 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(48 + 110 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.14) * np.minimum(1, t / 0.001) * 0.9
def pad(ms, dur):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m in ms:
        for dt in (-0.07, 0.07):
            for k in range(1, 7): y += np.sin(2 * np.pi * hz(m + dt) * k * t + k * m) / k ** 1.7
    return y * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7 * 0.07 / len(ms) * 2

def line(L, at, beat, notes, play, gain, pan=0.0, send=0.35, human=0.006):
    """notes: (length in beats, note or None or a chord)."""
    for d, m in notes:
        for x in (m if isinstance(m, tuple) else (m,)):
            if x is not None: L.add(at + rng.uniform(0, human), play(x, d * beat), gain * rng.uniform(0.86, 1.06), pan, send)
        at += d * beat

def palace():  # Evening: santoor over a drone, a slow keherwa under it. Yaman's notes (a raised fourth).
    b = 60 / 84; L = Loop(b * 32); D = 62
    for bar in range(8):
        for i, m in enumerate((D - 5, D, D, D - 12)): L.add((bar * 4 + i) * b, tanpura(m), 0.8, (-0.3, 0.3, 0.2, 0)[i], 0.25)
        for at, f, g in ((0, na, 0.5), (0, ge, 0.75), (1, tin, 0.3), (1.5, na, 0.34), (2, tin, 0.3), (2.5, na, 0.26), (3, ge, 0.5), (3, na, 0.42), (3.5, ke, 0.2)):
            if bar >= 2 or at == 0: L.add((bar * 4 + at) * b, f(), g, 0.12, 0.2)
    A = [(1.5, D + 12), (0.5, D + 11), (1, D + 9), (1, D + 7), (0.5, D + 6), (0.5, D + 7), (1, D + 9), (2, D + 4), (0.5, D + 4), (0.5, D + 6), (1, D + 7), (0.5, D + 9), (0.5, D + 11), (1, D + 9), (4, D + 7)]
    B = [(1, D + 14), (0.5, D + 12), (0.5, D + 11), (1, D + 12), (1, D + 9), (0.5, D + 11), (0.5, D + 9), (0.5, D + 7), (0.5, D + 6), (2, D + 4), (1, D + 2), (0.5, D + 4), (0.5, D + 6), (1, D + 7), (1, D + 4), (0.5, D + 2), (0.5, D - 1), (3, D)]
    line(L, 0, b, A + B, lambda m, d: santoor(m, max(1.6, d * 1.6)), 0.62, -0.1, 0.5)
    for i, m in enumerate((D + 24, D + 19, D + 21, D + 16)): L.add((i * 8 + 3) * b, bell(m, 2.4), 0.12, 0.45, 0.7)
    return L.done(2.2)

def haldi():  # Morning: dholak, claps, a bright flute.
    b = 60 / 104; L = Loop(b * 32); G = 67
    for bar in range(8):
        for at, f, g in ((0, dhol, 0.8), (0.75, tilli, 0.24), (1, tilli, 0.4), (1.5, dhol, 0.5), (2, dhol, 0.62), (2.5, tilli, 0.28), (2.75, tilli, 0.24), (3, tilli, 0.42), (3.5, dhol, 0.4)): L.add((bar * 4 + at) * b, f(), g, 0.08, 0.15)
        for at in (1, 3): L.add((bar * 4 + at) * b, clap(), 0.2, -0.2, 0.3)
        for k in range(8): L.add((bar * 4 + k / 2) * b, shaker(), 0.16 if k % 2 else 0.09, 0.4, 0.1)
        ch = ((G - 12, G - 5, G - 1 + 5), (G - 8, G - 5, G), (G - 7, G, G + 5 - 1), (G - 5, G - 1, G + 2))[(bar // 1) % 4]
        for k, m in enumerate((ch[0], ch[1], ch[2], ch[1], ch[0] + 12, ch[1], ch[2], ch[1])): L.add((bar * 4 + k / 2) * b, pluck(m, 0.9, 0.45, 0.988), 0.34, -0.35, 0.2)
    A = [(1, G + 7), (0.5, G + 9), (0.5, G + 7), (1, G + 4), (1, G + 2), (0.5, G + 4), (0.5, G + 7), (1, G + 9), (2, G + 7), (1, G + 12), (0.5, G + 9), (0.5, G + 7), (1, G + 4), (1, G + 7), (0.5, G + 4), (0.5, G + 2), (3, G)]
    B = [(1, G + 12), (0.5, G + 14), (0.5, G + 12), (1, G + 9), (1, G + 7), (0.5, G + 9), (0.5, G + 12), (1, G + 9), (2, G + 7), (0.5, G + 4), (0.5, G + 7), (0.5, G + 9), (0.5, G + 7), (1, G + 4), (1, G + 2), (3, G), (1, None)]
    line(L, 0, b, A + B, lambda m, d: flute(m, d * 0.96, 1.2), 0.62, 0.1, 0.45)
    return L.done(1.2, 6500)

def diwali():  # Night: bells and a drone, slow and wide.
    b = 60 / 66; L = Loop(b * 24); C = 60
    for bar in range(6):
        for i, m in enumerate((C - 5, C, C, C - 12)): L.add((bar * 4 + i) * b, tanpura(m, 5), 0.85, (-0.3, 0.3, 0.2, 0)[i], 0.3)
        L.add(bar * 4 * b, pad(((C, C + 4, C + 7), (C - 3, C + 4, C + 9), (C - 7 + 5, C + 5, C + 9), (C - 5, C + 2, C + 7), (C - 3, C, C + 4), (C - 5, C + 2, C + 7))[bar], 5.2), 0.9, 0, 0.5)
        L.add((bar * 4 + 2) * b, ge(), 0.22, 0, 0.4)
    N = [(1, C + 19), (1, C + 16), (2, C + 12), (0.5, C + 14), (0.5, C + 16), (1, C + 21), (2, C + 16), (1, C + 24), (1, C + 21), (2, C + 17), (1, C + 19), (1, C + 14), (2, C + 11), (0.5, C + 12), (0.5, C + 14), (1, C + 16), (2, C + 9), (1, C + 11), (1, C + 14), (2, C + 19)]
    line(L, 0, b, N, lambda m, d: bell(m, 3.2, 1.2), 0.42, 0.1, 0.7)
    line(L, b * 0.5, b, [(2, C + 7), (2, C + 4), (2, C + 9), (2, C + 4), (2, C + 9), (2, C + 5), (2, C + 7), (2, C + 2), (2, C + 4), (2, C), (2, C + 7), (2, C + 2)], lambda m, d: santoor(m, 2.6), 0.3, -0.35, 0.6)
    return L.done(3.0, 4200)

def garba():  # Navratri: a fast six, sticks on the turn, a tune to go round to.
    b = 60 / 132 ; L = Loop(b * 48); A = 57
    for bar in range(16):
        o = bar * 3 * b
        for at, f, g in ((0, dhol, 0.52), (0.5, tilli, 0.24), (1, tilli, 0.48), (1.5, dhol, 0.26), (2, dhol, 0.36), (2.5, tilli, 0.42)): L.add(o + at * b, f(), g, 0.05, 0.15)
        for at, g in ((0, 0.3), (1.5, 0.22), (2, 0.3)): L.add(o + at * b, sticks(), g, 0.45 if at else -0.45, 0.35)
        if bar % 2: L.add(o, clap(), 0.26, 0, 0.35)
        for k in range(6): L.add(o + k * b / 2, shaker(), 0.12 if k % 3 else 0.2, -0.4, 0.1)
        r = (A, A, A - 2, A, A + 3, A - 2, A - 4, A)[bar // 2 % 8]
        L.add(o, pluck(r - 12, 0.9, 0.3, 0.99), 0.55, 0, 0.1); L.add(o + 2 * b, pluck(r - 5, 0.5, 0.3, 0.985), 0.35, 0, 0.1)
    X = [(1, A + 12), (0.5, A + 12), (1, A + 15), (0.5, A + 12), (1, A + 10), (0.5, A + 12), (1.5, A + 7), (1, A + 8), (0.5, A + 10), (1, A + 12), (0.5, A + 10), (1, A + 8), (0.5, A + 7), (1.5, A + 7)]
    Y = [(1, A + 15), (0.5, A + 17), (1, A + 19), (0.5, A + 17), (1, A + 15), (0.5, A + 14), (1.5, A + 12), (1, A + 10), (0.5, A + 12), (1, A + 15), (0.5, A + 14), (1, A + 12), (0.5, A + 10), (1.5, A + 12)]
    line(L, 0, b, X + X + Y + X, lambda m, d: santoor(m, 1.0), 0.55, -0.12, 0.3)
    line(L, 24 * b, b, Y + X, lambda m, d: flute(m + 12, d * 0.94, 0.8), 0.24, 0.25, 0.4)
    return L.done(1.1, 6500, 0.14)

def eid():  # Evening: an oud and a frame drum, unhurried. Hijaz on D.
    b = 60 / 80; L = Loop(b * 32); D = 50
    for bar in range(8):
        for at, f, g in ((0, ge, 0.62), (1, tin, 0.2), (1.5, ke, 0.26), (2, ge, 0.36), (3, ke, 0.3), (3.5, ke, 0.16)): L.add((bar * 4 + at) * b, f(), g, 0.1, 0.35)
        L.add(bar * 4 * b, pad(((D, D + 7, D + 12), (D, D + 7, D + 16), (D + 5, D + 8 + 4, D + 17), (D, D + 7, D + 12), (D + 1, D + 5, D + 13), (D, D + 7, D + 16), (D - 2, D + 5, D + 10), (D, D + 7, D + 12))[bar], 5), 0.85, 0, 0.5)
    oud = lambda m, d: pluck(m, max(1.4, d * 1.3), 0.28, 0.993, 0.22) + pluck(m - 12, max(1.4, d * 1.3), 0.2, 0.99, 0.3) * 0.35
    N = [(1, D + 12), (0.5, D + 13), (0.5, D + 16), (1.5, D + 17), (0.5, D + 16), (0.5, D + 13), (0.5, D + 12), (3, D + 13), (0.5, D + 16), (0.5, D + 17), (1, D + 19), (1, D + 20), (0.5, D + 19), (0.5, D + 17), (1, D + 16), (3, D + 17),
         (1, D + 24), (0.5, D + 22), (0.5, D + 20), (1, D + 19), (1, D + 17), (0.5, D + 16), (0.5, D + 17), (1, D + 19), (2, D + 16), (0.5, D + 13), (0.5, D + 16), (0.5, D + 13), (0.5, D + 12), (1, D + 10), (1, D + 13), (4, D + 12)]
    line(L, 0, b, N, oud, 0.72, -0.05, 0.4)
    for i in range(4): L.add((i * 8 + 6) * b, bell(D + (36, 31, 32, 28)[i], 2.6), 0.1, 0.5, 0.8)
    return L.done(2.3, 4200)

def party():  # A rooftop at night: warm chords, a steady four, a plucked hook.
    b = 60 / 112; L = Loop(b * 32); ch = ((57, 60, 64, 67), (53, 57, 60, 64), (48, 55, 60, 64), (55, 59, 62, 69))
    for bar in range(8):
        c = ch[bar // 1 % 4]; o = bar * 4 * b
        for i in range(4):
            L.add(o + i * b, kick(), 0.62, 0, 0.04); L.add(o + (i + 0.5) * b, hat(), 0.26, 0.25, 0.12)
            if i % 2: L.add(o + i * b, clap(), 0.26, -0.1, 0.35)
        for k in range(8): L.add(o + k * b / 2, shaker(), 0.08, -0.4, 0.1)
        L.add(o, pad(c, 4.4 * b), 1.0, 0, 0.4)
        for at in (0.5, 1.5, 2.25, 3.5): L.add(o + at * b, pluck(c[0] - 24 + (12 if c[0] < 50 else 0), 0.45, 0.25, 0.985), 0.75, 0, 0.05)
        for at, i in ((0, 3), (0.75, 2), (1.5, 1), (2, 3), (2.75, 2), (3.5, 3)): L.add(o + at * b, pluck(c[i] + 12, 0.9, 0.55, 0.989), 0.42, 0.3 if i % 2 else -0.3, 0.45)
    line(L, 16 * b, b, [(1.5, 76), (0.5, 74), (1, 72), (1, 74), (1.5, 72), (0.5, 69), (2, 67), (1.5, 67), (0.5, 69), (1, 72), (1, 76), (3, 74), (1, None)], lambda m, d: bell(m, 1.6, 0.5), 0.34, 0, 0.5)
    return L.done(1.4, 6500, 0.14)

def birthday():  # A small bright band: strummed strings, claps, bells.
    b = 60 / 116; L = Loop(b * 32); ch = ((60, 64, 67, 72), (57, 64, 69, 72), (65, 69, 72, 77), (62, 67, 71, 74))
    for bar in range(8):
        c = ch[bar % 4]; o = bar * 4 * b
        for at, g, up in ((0, 0.4, 0), (1, 0.3, 0), (1.5, 0.26, 1), (2.5, 0.28, 1), (3, 0.32, 0), (3.5, 0.24, 1)):
            for i, m in enumerate(c[::-1] if up else c): L.add(o + at * b + i * 0.011, pluck(m, 0.8, 0.6, 0.985, 0.3), g, -0.25, 0.2)
        L.add(o, kick(), 0.5, 0, 0.05); L.add(o + 2 * b, kick(), 0.42, 0, 0.05)
        for i in (1, 3): L.add(o + i * b, clap(), 0.3, 0.12, 0.3)
        for k in range(8): L.add(o + k * b / 2, shaker(), 0.12 if k % 2 else 0.07, 0.4, 0.1)
        for at in (0, 2): L.add(o + at * b, pluck(c[0] - 24 + (0 if at == 0 else 7), 0.8, 0.25, 0.988), 0.6, 0, 0.05)
    N = [(1, 79), (0.5, 76), (0.5, 79), (1, 84), (1, 79), (1, 81), (0.5, 79), (0.5, 76), (2, 72), (1, 77), (0.5, 81), (0.5, 84), (1, 81), (1, 77), (1, 79), (0.5, 78), (0.5, 79), (2, 74),
         (1, 79), (0.5, 76), (0.5, 79), (1, 84), (1, 88), (1, 86), (0.5, 84), (0.5, 81), (2, 84), (0.5, 81), (0.5, 84), (0.5, 81), (0.5, 77), (1, 81), (1, 84), (1, 83), (1, 86), (2, 79)]
    line(L, 0, b, N, lambda m, d: bell(m, 1.5, 0.45), 0.4, 0.15, 0.4)
    return L.done(1.0, 7000, 0.135)

if __name__ == '__main__':
    out = sys.argv[1]
    for f in (palace, haldi, diwali, garba, eid, party, birthday):
        x = f(); w = wave.open(f'{out}/{f.__name__}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
        j = np.abs(x[0] - x[-1]).max(); print(f"{f.__name__:9} {len(x)/SR:6.2f}s peak {np.abs(x).max():.2f} rms {20*np.log10(np.sqrt((x**2).mean())):.1f} dB seam {j:.3f} biggest step {np.abs(np.diff(x,axis=0)).max():.3f}")
