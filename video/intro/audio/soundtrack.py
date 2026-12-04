#!/usr/bin/env python3
"""The Fleetlix intro film's soundtrack: original music and sound design, synthesised here.

    python3 audio/soundtrack.py            # → out/fleetlix-intro-soundtrack.wav (48 kHz stereo, 46 s)

Nothing is sampled or licensed: every sound is generated below, so the film can be published
anywhere. The music runs at 130 BPM because that puts a bar line on the film's three big
moments (the dive at 9.95 s, the return at 32.1 s and the wordmark at 41.35 s). The sound
effects sit on the same beat times as js/timeline.js; if a beat moves there, move it here.

Needs numpy and scipy.
"""
import json
import os
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
DUR = 46.0
N = int(SR * DUR)
TAIL = 4 * SR
BPM = 130.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
T0 = 0.72                      # bar 0; bar 5 = 9.95 s, bar 11 = 21.03, bar 17 = 32.10, bar 22 = 41.33
rng = np.random.default_rng(7)

bar = lambda b, beat=0.0: T0 + b * BAR + beat * BEAT
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)


def bus():
    return np.zeros((2, N + TAIL))


def put(buf, sig, t, gain=1.0, pan=0.0):
    """Mix a mono or stereo signal into a bus at time t (pan −1 left … +1 right)."""
    i = int(round(t * SR))
    if i < 0:
        sig = sig[..., -i:]
        i = 0
    n = min(sig.shape[-1], buf.shape[1] - i)
    if n <= 0:
        return
    if sig.ndim == 1:
        a = (pan + 1) * np.pi / 4
        buf[0, i:i + n] += sig[:n] * gain * np.cos(a)
        buf[1, i:i + n] += sig[:n] * gain * np.sin(a)
    else:
        buf[:, i:i + n] += sig[:, :n] * gain


def filt(x, kind, fc, order=2):
    sos = signal.butter(order, np.asarray(fc) / (SR / 2), kind, output='sos')
    return signal.sosfilt(sos, x)


def tt(d):
    return np.arange(int(d * SR)) / SR


def ad(d, a=0.005, r=0.05):
    """Attack/release window of length d seconds."""
    n = int(d * SR)
    e = np.ones(n)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def saw(f, d, harmonics=14, phase=0.0):
    """Band-limited saw."""
    t = tt(d)
    out = np.zeros(len(t))
    for k in range(1, harmonics + 1):
        if f * k > SR / 2.2:
            break
        out += np.sin(2 * np.pi * f * k * t + phase * k) / k
    return out * 0.6


def noise(d):
    return rng.standard_normal(int(d * SR))


# ── Harmony: Bm7 · Gmaj7 · D/A · A, one bar each (D major) ────────────────────────────────
CHORDS = [
    (35, [59, 62, 66, 69]),    # Bm7
    (31, [55, 59, 62, 66]),    # Gmaj7
    (38, [57, 62, 66, 69]),    # D/A
    (33, [57, 61, 64, 69]),    # A
]
LAST_BAR = 22                  # the wordmark lands on D
chord = lambda b: CHORDS[b % 4]

pad_bus, arp_bus, bass_bus, drum_bus, bell_bus, fx_bus = bus(), bus(), bus(), bus(), bus(), bus()


def section(b):
    """How full the arrangement is in bar b (0 … 1)."""
    if b < 0:
        return 0.0
    if b < 5:
        return 0.35 + 0.08 * b       # office: building
    if b < 14:
        return 0.85                  # cab and site: the groove
    if b < 16:
        return 0.7                   # weighbridge
    if b < 17:
        return 0.3                   # the note flies home: breath before the return
    if b < 22:
        return 1.0                   # back at base, montage, loop
    return 0.6


# ── Pad ───────────────────────────────────────────────────────────────────────────────────
def pad_note(m, d):
    out = np.zeros((2, int(d * SR)))
    for cents, pan in ((-8, -0.7), (0, 0.0), (8, 0.7)):
        s = saw(hz(m) * 2 ** (cents / 1200), d, 12, phase=rng.uniform(0, 6.28))
        a = (pan + 1) * np.pi / 4
        out[0] += s * np.cos(a)
        out[1] += s * np.sin(a)
    return out


for b in range(-1, LAST_BAR + 1):
    root, notes = chord(max(b, 0))
    start = bar(b) if b >= 0 else 0.0
    d = (BAR if b >= 0 else T0) + 0.6
    if b == LAST_BAR:
        d = DUR - start + 1.5
    seg = np.zeros((2, int(d * SR)))
    for m in notes:
        seg += pad_note(m, d)
    seg += pad_note(root + 12, d) * 0.7
    level = 0.5 + 0.5 * section(b if b >= 0 else 0)
    cutoff = 700 + 2300 * section(b if b >= 0 else 0) ** 1.5
    seg = filt(filt(seg, 'low', cutoff, 2), 'high', 170, 1)     # leave the low mids to the bass
    seg *= ad(d, 0.35 if b >= 0 else 0.6, 0.6 if b < LAST_BAR else 3.5)
    put(pad_bus, seg, start, 0.055 * level)


# ── Arpeggio (plucks) ─────────────────────────────────────────────────────────────────────
def pluck(m, d=0.42, bright=1.0):
    t = tt(d)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.45 * bright * np.sin(2 * np.pi * 2 * f * t) + 0.2 * bright * np.sin(2 * np.pi * 3 * f * t) \
        + 0.08 * bright * np.sin(2 * np.pi * 4 * f * t)
    return s * np.exp(-t / (0.11 + 0.05 * bright)) * ad(d, 0.003, 0.05)


PATTERN = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 2, 3, 1, 2]
for b in range(0, LAST_BAR):
    lv = section(b)
    _, notes = chord(b)
    step = BEAT / 4
    for i, idx in enumerate(PATTERN):
        if b < 5 and i % 2:            # office: eighths only
            continue
        if b == 16 and i % 4:          # the breath: quarters
            continue
        vel = (1.0 if i % 4 == 0 else 0.62 if i % 2 == 0 else 0.42) * (0.55 + 0.45 * lv)
        m = notes[idx] + 12 + (12 if (i in (7, 13) and b >= 5) else 0)
        put(arp_bus, pluck(m, bright=0.6 + 0.5 * lv), bar(b) + i * step, 0.2 * vel, pan=0.55 * np.sin(i * 1.7 + b))

# Ping-pong delay on the arpeggio (dotted eighth)
dly = int(0.75 * BEAT * SR)
wet = np.zeros_like(arp_bus)
src = arp_bus.copy()
for k in range(1, 5):
    g = 0.42 ** k
    sh = np.roll(src, k * dly, axis=1)
    sh[:, :k * dly] = 0
    wet += (sh[::-1] if k % 2 else sh) * g
arp_bus += filt(wet, 'low', 4200, 1)


# ── Bass ──────────────────────────────────────────────────────────────────────────────────
def bass_note(m, d):
    t = tt(d)
    f = hz(m)
    sub = np.sin(2 * np.pi * f * t)
    grit = filt(saw(f, d, 10), 'low', 420, 2)
    return (0.9 * sub + 0.5 * grit) * np.exp(-t / 0.35) * ad(d, 0.006, 0.04)


for b in range(5, LAST_BAR):
    if b == 16:
        continue
    root, _ = chord(b)
    for i in range(8):                       # eighths, off-beats a touch louder (kick owns the beat)
        vel = 0.75 if i % 2 == 0 else 1.0
        m = root + (12 if i in (3, 7) else 0)
        put(bass_bus, bass_note(m, BEAT / 2 * 0.95), bar(b) + i * BEAT / 2, 0.21 * vel * section(b))
# The last chord's root, held under the wordmark
t = tt(4.4)
put(bass_bus, np.sin(2 * np.pi * hz(38) * t) * np.exp(-t / 1.6) * ad(4.4, 0.01, 0.5), bar(LAST_BAR), 0.3)


# ── Drums ─────────────────────────────────────────────────────────────────────────────────
def kick(power=1.0):
    t = tt(0.32)
    f = 46 + 110 * np.exp(-t / 0.035)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)
    click = filt(noise(0.32), 'high', 2500, 1) * np.exp(-t / 0.004) * 0.25
    return (body + click) * power


def hat(d=0.05, open_=False):
    n = noise(0.3 if open_ else d)
    t = tt(0.3 if open_ else d)
    return filt(n, 'high', 7500, 2) * np.exp(-t / (0.09 if open_ else 0.016))


def clap():
    t = tt(0.25)
    n = filt(noise(0.25), 'band', [900, 3600], 2)
    e = np.exp(-t / 0.07)
    for off in (0.0, 0.011, 0.023):
        e += np.exp(-np.maximum(t - off, 0) / 0.012) * (t >= off) * 0.6
    return n * e * 0.5


def snare():
    t = tt(0.18)
    return (filt(noise(0.18), 'band', [1200, 6000], 2) * np.exp(-t / 0.05) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.03))


kick_times = []
for b in range(0, LAST_BAR):
    lv = section(b)
    full = (5 <= b < 14) or (17 <= b < 22)
    half = 14 <= b < 16
    for q in range(4):
        tq = bar(b, q)
        if full or (half and q in (0, 2)):
            put(drum_bus, kick(), tq, 0.5)
            kick_times.append(tq)
        if full and q in (1, 3):
            put(drum_bus, clap(), tq, 0.2, pan=0.1)
        if b >= 2 and b != 16:
            put(drum_bus, hat(), tq + BEAT / 2, 0.14 * (0.5 + lv), pan=0.3)               # off-beat
            if full:
                put(drum_bus, hat(), tq + BEAT / 4, 0.06, pan=-0.3)
                put(drum_bus, hat(), tq + 3 * BEAT / 4, 0.06, pan=-0.3)
        if full and b >= 17 and q == 3:
            put(drum_bus, hat(open_=True), tq + BEAT / 2, 0.1, pan=0.3)
# Builds: into the dive (bar 4), and into the wordmark (bar 21)
for b, steps in ((4, 8), (21, 16)):
    for i in range(steps):
        put(drum_bus, snare(), bar(b) + i * BAR / steps, 0.05 + 0.11 * (i / steps) ** 1.5, pan=0.0)
# Downbeats that matter get a heavier kick
for b in (5, 17, LAST_BAR):
    put(drum_bus, kick(1.3), bar(b), 0.55)
    kick_times.append(bar(b))


# ── Bell motif (back at base → loop) and stabs ────────────────────────────────────────────
def bell(m, d=1.6):
    t = tt(d)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.0 * f * t) * np.exp(-t / 0.4) + 0.25 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.2) \
        + 0.12 * np.sin(2 * np.pi * 4.2 * f * t) * np.exp(-t / 0.08)
    return s * np.exp(-t / 0.5) * ad(d, 0.002, 0.2)


MOTIF = [[(0, 78), (1.5, 81), (2.5, 83)], [(0, 81), (1.5, 78), (2.5, 76)]]   # F#5 A5 B5 · A5 F#5 E5 (D pentatonic)
for b in range(17, LAST_BAR):
    for beat, m in MOTIF[b % 2]:
        put(bell_bus, bell(m), bar(b, beat), 0.12, pan=0.25 if b % 2 else -0.25)
# The office also gets two soft bells so the opening isn't only pad
for b, m in ((1, 78), (3, 81)):
    put(bell_bus, bell(m, 2.0), bar(b), 0.06, pan=-0.2)
# The wordmark: a full D chord rung out
for i, m in enumerate((50, 57, 62, 66, 69, 74, 78)):
    put(bell_bus, bell(m, 4.2), bar(LAST_BAR) + 0.012 * i, 0.085, pan=(i - 3) / 4)


# ── Sound design, on the film's beats (see js/timeline.js) ────────────────────────────────
def whoosh(d, f0, f1, q=0.9, shape='mid'):
    """Filtered noise swept from f0 to f1 Hz."""
    n = noise(d)
    t = tt(d)
    f = f0 * (f1 / f0) ** (t / d)
    out = np.zeros(len(t))
    blk = 512
    zi = None
    for i in range(0, len(t), blk):                       # sweep the band-pass block by block
        fc = f[min(i + blk // 2, len(t) - 1)]
        sos = signal.butter(2, [fc / (1 + q), min(fc * (1 + q), SR / 2.2)], 'band', fs=SR, output='sos')
        if zi is None:
            zi = signal.sosfilt_zi(sos) * 0
        out[i:i + blk], zi = signal.sosfilt(sos, n[i:i + blk], zi=zi)
    u = t / d
    env = {'mid': np.sin(np.pi * u) ** 1.5, 'rise': u ** 2.2 * (1 - u ** 24), 'fall': (1 - u) ** 2 * np.minimum(1, u * 30)}[shape]
    return out * env


def tap():
    t = tt(0.07)
    return (np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.008) + 0.5 * filt(noise(0.07), 'high', 3000, 1) * np.exp(-t / 0.004)) * 0.8


def ping(m, d=0.9):
    t = tt(d)
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.1)) * np.exp(-t / 0.22) * ad(d, 0.002, 0.1)


def boom(d=1.4):
    t = tt(d)
    f = 38 + 60 * np.exp(-t / 0.08)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.4) + 0.3 * filt(noise(d), 'low', 500, 2) * np.exp(-t / 0.15)


def scribble(d):
    t = tt(d)
    n = filt(noise(d), 'band', [1800, 6500], 2)
    wob = 0.55 + 0.45 * np.sin(2 * np.pi * (7 + 5 * np.sin(2 * np.pi * 1.3 * t)) * t)
    return n * wob * ad(d, 0.03, 0.08)


def shimmer(d, m0=86):
    out = np.zeros(int(d * SR))
    for k in range(10):
        put2 = ping(m0 + [0, 4, 7, 12, 16][k % 5] - 12 * (k % 2), 0.5) * (0.6 + 0.4 * rng.random())
        i = int(k * d / 11 * SR)
        n = min(len(put2), len(out) - i)
        out[i:i + n] += put2[:n]
    return out


FX = fx_bus
# Office: the board builds, the job is picked up, dragged and dropped
put(FX, whoosh(1.2, 300, 2400, shape='rise'), 0.15, 0.10)
for i in range(11):
    put(FX, ping(74 + [0, 2, 4, 7, 9][i % 5] + 12 * (i // 5), 0.35), (0.25 if i == 0 else 0.5 + 0.075 * i) + 0.3, 0.035, pan=-0.8 + 0.16 * i)
put(FX, tap(), 3.58, 0.16, pan=-0.6)
put(FX, whoosh(1.0, 500, 1700, shape='mid'), 3.72, 0.11)
put(FX, boom(0.5), 4.72, 0.12)
put(FX, ping(81), 4.74, 0.11, pan=0.4)
put(FX, ping(86, 0.7), 4.86, 0.07, pan=0.4)
# Dive into the tile
put(FX, whoosh(1.25, 180, 5200, shape='rise'), 8.72, 0.3)
t = tt(1.2)
put(FX, np.sin(2 * np.pi * np.cumsum(110 * 2 ** (t / 1.2 * 2)) / SR) * (t / 1.2) ** 2 * 0.5, 8.75, 0.10)
put(FX, boom(), 9.95, 0.42)
put(FX, whoosh(0.9, 6000, 500, shape='fall'), 9.95, 0.16)
# Cab: callout, Start Trip, status flips to En route
put(FX, whoosh(0.3, 900, 2600, shape='mid'), 11.72, 0.07)
put(FX, ping(83, 0.5), 11.95, 0.06, pan=-0.2)
put(FX, tap(), 14.55, 0.2)
put(FX, ping(78), 14.72, 0.10)
put(FX, ping(85, 0.8), 14.84, 0.09)
# Live status: the card arrives, pulses land
put(FX, whoosh(0.5, 700, 2600, shape='mid'), 16.85, 0.10, pan=-0.4)
for k in range(9):
    tp = 17.3 + (k % 3) * 0.33 + (k // 3 + 1) * 1.0
    if tp < 20.15:
        put(FX, ping(90, 0.3), tp, 0.035, pan=-0.5)
put(FX, tap(), 20.62, 0.2)
# Whip to site; sign-off taps; the phone turns; two signatures
put(FX, whoosh(0.55, 400, 5000, shape='mid'), 20.8, 0.3)
for tp in (21.55, 22.05, 23.92, 24.4, 26.04, 26.55):
    put(FX, tap(), tp, 0.18)
for tp in (22.17, 24.0, 24.52, 26.12):
    put(FX, whoosh(0.34, 800, 2200, shape='mid'), tp, 0.07)
# Fingertip on glass, following the pen: louder when it moves fast, silent between strokes (js/timeline.js SIGN).
SIG = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'capture', 'signatures.json')))
for key, (a, b), pan in (('drv', (22.55, 23.8), -0.2), ('cus', (24.9, 25.95), 0.2)):
    for pts, ts in zip(SIG[key]['landscape'], SIG[key]['times']):
        pts, ts = np.array(pts), a + (b - a) * np.array(ts)
        if ts[-1] - ts[0] < 0.02:
            put(FX, tap() * 0.4, ts[0], 0.06, pan=pan)     # a dot
            continue
        d = ts[-1] - ts[0]
        sp = np.hypot(*np.diff(pts, axis=0).T) / np.maximum(np.diff(ts), 1e-4)
        env = np.interp(tt(d) + ts[0], ts[1:], sp / sp.max())
        put(FX, scribble(d) * env ** 0.7, ts[0], 0.085, pan=pan)
for i, m in enumerate((74, 78, 81, 86)):                      # signed off
    put(FX, ping(m, 0.8), 26.65 + 0.07 * i, 0.07, pan=0.1 * i)
# Whip to the weighbridge; the tare is typed; net weight; the note
put(FX, whoosh(0.55, 400, 5000, shape='mid'), 26.85, 0.3)
put(FX, boom(0.6), 28.3, 0.10)                                   # the lorry settles on the bridge
put(FX, whoosh(0.3, 900, 2400, shape='mid'), 28.12, 0.07)
for k in range(5):
    put(FX, tap(), 28.72 + k * 0.084, 0.11, pan=-0.1 + 0.05 * k)
put(FX, ping(81), 29.18, 0.11)
put(FX, ping(88, 0.8), 29.28, 0.08)
put(FX, tap(), 29.48, 0.18)
put(FX, whoosh(0.6, 1500, 5000, shape='mid'), 29.72, 0.09)       # paper
put(FX, shimmer(0.6), 30.05, 0.04)
# The note flies home and opens into the finished job
put(FX, whoosh(0.9, 300, 5500, shape='rise'), 31.1, 0.24)
put(FX, boom(), 32.1, 0.36)
put(FX, whoosh(0.9, 6000, 500, shape='fall'), 32.1, 0.14)
for i, m in enumerate((78, 81, 86, 90)):                      # DONE
    put(FX, ping(m, 1.0), 33.72 + 0.06 * i, 0.08, pan=0.3)
# Montage: six screens fly in, then collapse
for i, d in enumerate((0.00, 0.05, 0.08, 0.13, 0.16, 0.20)):
    put(FX, whoosh(0.5, 500, 3000, shape='mid'), 35.4 + d * 2.2, 0.085, pan=(-1) ** i * 0.7)
put(FX, whoosh(0.55, 4500, 400, shape='rise'), 37.7, 0.2)
# The loop: four nodes, the comet, the fold into the Ls
for i, m in enumerate((74, 78, 81, 86)):
    put(FX, ping(m, 0.7), 38.45 + 0.15 * i, 0.085, pan=(-0.6, 0.6, 0.3, -0.3)[i])
put(FX, whoosh(1.4, 900, 2600, shape='mid'), 38.8, 0.05)
put(FX, whoosh(0.85, 250, 6000, shape='rise'), 40.5, 0.3)
put(FX, boom(2.2), 41.33, 0.5)
t = tt(3.0)
put(FX, filt(noise(3.0), 'high', 5000, 2) * np.exp(-t / 0.7), 41.33, 0.09)   # crash
put(FX, shimmer(0.95, 88), 42.4, 0.035)                         # the light sweep across the wordmark


# ── Side-chain, reverb, master ────────────────────────────────────────────────────────────
duck = np.ones(N + TAIL)
for k in kick_times:
    i = int(k * SR)
    n = int(0.3 * SR)
    duck[i:i + n] = np.minimum(duck[i:i + n], 1 - 0.55 * np.exp(-tt(0.3) / 0.11))
for b in (pad_bus, bass_bus, arp_bus):
    b *= duck


def reverb(x, decay=1.1, length=2.6):
    t = tt(length)
    out = np.zeros_like(x)
    for ch in (0, 1):
        ir = filt(filt(noise(length), 'high', 350, 1), 'low', 6500, 1) * np.exp(-t / decay)
        ir[:int(0.012 * SR)] = 0
        out[ch] = signal.fftconvolve(x[ch], ir)[:x.shape[1]] * 0.03
    return out


if os.environ.get('STATS'):                       # per-stem level over the groove, for balancing
    a, b = int(12 * SR), int(20 * SR)
    for name, x in (('pad', pad_bus), ('arp', arp_bus), ('bass', bass_bus), ('drums', drum_bus), ('bell', bell_bus), ('fx', fx_bus)):
        seg = x[:, a:b]
        print(f'{name:6s} rms {20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9):6.1f} dB   peak {20 * np.log10(np.max(np.abs(x)) + 1e-9):6.1f} dB')

send = 0.5 * pad_bus + 0.8 * arp_bus + 1.0 * bell_bus + 0.8 * fx_bus + 0.25 * drum_bus
mix = pad_bus + arp_bus + bass_bus + drum_bus + bell_bus + fx_bus + reverb(send)
mix = filt(mix, 'high', 28, 2)[:, :N]
mix += 0.45 * filt(mix, 'high', 3200, 1)            # a little air

fade = np.ones(N)
fade[:int(0.35 * SR)] = np.linspace(0, 1, int(0.35 * SR)) ** 2
n_out = int(1.9 * SR)
fade[-n_out:] = np.cos(np.linspace(0, np.pi / 2, n_out)) ** 2
mix *= fade

mix /= np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix * 1.3) / np.tanh(1.3)            # gentle saturation, then peak at −2.5 dBFS (about −14 LUFS)
mix *= 10 ** (-2.5 / 20) / np.max(np.abs(mix))

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'fleetlix-intro-soundtrack.wav')
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
wavfile.write(out, SR, (mix.T * 32767).astype(np.int16))
print('wrote', os.path.normpath(out))
