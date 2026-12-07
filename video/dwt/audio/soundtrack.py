#!/usr/bin/env python3
"""The Scotland digital waste tracking film's soundtrack: original music and sound design, synthesised here.

    python3 audio/soundtrack.py            # → out/fleetlix-scotland-dwt-soundtrack.wav (48 kHz stereo, 47 s)

Its own track, not the intro's or the Pay film's. Nothing is sampled or licensed. The hook is a low
pulse that thumps under each big line; "Fleetlix is ready" lands the groove in D (Bm7 · Gmaj7 · D/F# ·
Asus4, about 102.5 BPM so a bar line falls on the reveal at 3.7 s and on the logo at 41.15 s). The
drums thin to a breath as the readiness check begins (bar 11), come back fuller with a bright
pentatonic bell line, and the logo rings out a D add9. The sound effects use the beat times in
js/film.js (B); if a beat moves there, move it here.

Needs numpy and scipy.
"""
import os
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
DUR = 47.0
N = int(SR * DUR)
TAIL = 4 * SR
T0, T_END = 3.7, 41.15
BAR = (T_END - T0) / 16          # 16 bars from the reveal to the logo
BEAT = BAR / 4
rng = np.random.default_rng(47)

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




# ── Beats from js/film.js ─────────────────────────────────────────────────────────────────
B = dict(kick=0.1, big=(0.32, 0.62, 0.95), note=1.75, wipe1=(3.25, 4.05), markIn=3.7, ready=4.3, pill=4.95, revealOut=6.05,
         appIn=6.25, tapOwn=8.4, toOwn=8.55, tapAdd=11.45, toForm0=11.6, type1=(12.05, 12.85), toForm1=12.9, tapPick=13.5, toForm2=13.65,
         type2=(17.8, 18.6), toForm3=18.65, tapAddItem=19.25, toReady=19.4, tapSign=21.25, toFiled=21.4, packet=(21.65, 22.85), sentPill=22.45,
         tid=(24.95, 25.25), appOut=28.2, wipe2=(28.5, 29.3), phoneIn=29.15, tapHero=30.9, toBook=31.1,
         tapQ=(32.75, 33.45, 34.15), tapDay=35.6, tapSlot=36.2, tapConsent=36.85, tapBook=37.35, toDone=37.6, phoneOut=40.65, logo=41.15)
RINGS = dict(own=7.35, site=9.6, chip=13.75, weight=14.75, issues=16.45, summary=19.65, signed=21.5, sub=23.9)
TID = '27GL4KXQM'

# ── Harmony: Bm7 · Gmaj7 · D/F# · Asus4 (D major) ─────────────────────────────────────────
CHORDS = [
    (35, [57, 62, 66, 69]),     # Bm7   (A D F# A over B)
    (31, [59, 62, 66, 69]),     # Gmaj7 (B D F# A over G)
    (30, [57, 62, 66, 69]),     # D/F#
    (33, [57, 62, 64, 69]),     # Asus4 (A D E A over A)
]
END_CHORD = (38, [50, 57, 62, 64, 66, 69, 74])      # D add9, rung out under the logo
chord = lambda b: CHORDS[b % 4]
pad_bus, stab_bus, bass_bus, drum_bus, lead_bus, fx_bus = bus(), bus(), bus(), bus(), bus(), bus()


def level(b):
    """How full the arrangement is in bar b. Bar 11 (29.4–31.8 s) is the readiness check's first breath."""
    return {0: 0.45, 1: 0.6, 11: 0.35}.get(b, 1.0 if b >= 12 else 0.8)


def voice(m, d, det=(-9, 0, 9), harmonics=12):
    out = np.zeros((2, int(d * SR)))
    for cents, pan in zip(det, (-0.8, 0.0, 0.8)):
        s = saw(hz(m) * 2 ** (cents / 1200), d, harmonics, phase=rng.uniform(0, 6.28))
        a = (pan + 1) * np.pi / 4
        out[0] += s * np.cos(a)
        out[1] += s * np.sin(a)
    return out


def slam(power=1.0):
    t = tt(0.5)
    f = 52 + 80 * np.exp(-t / 0.03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.13) + 0.35 * filt(noise(0.5), 'band', [300, 2400], 2) * np.exp(-t / 0.03)) * power


def blip(m, d=0.12):
    t = tt(d)
    return np.sin(2 * np.pi * hz(m) * t) * np.exp(-t / 0.03) * ad(d, 0.002, 0.02)


# ── Hook: a low B pulse under the three big lines, data blips, pressure into the reveal ────
d = T0 + 0.4
dr = np.zeros((2, int(d * SR)))
for m, g in ((35, 1.0), (47, 0.55), (54, 0.3), (57, 0.18)):      # B1 B2 F#3 A3
    dr += voice(m, d, (-6, 0, 6), 8) * g
t = tt(d)
dr = filt(dr, 'low', 420, 2) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * (102.5 / 60) / 2 * t))) * ad(d, 0.2, 0.45)
put(pad_bus, dr, 0.0, 0.1)
put(fx_bus, whoosh(3.0, 140, 3000, shape='rise'), 0.6, 0.09)
for i, tp in enumerate(B['big']):
    put(fx_bus, slam(1.0 + 0.15 * i), tp, 0.17 + 0.02 * i)
for k in range(12):                                                 # "digitally": a quiet data stream
    put(fx_bus, blip((86, 90, 93, 98)[k % 4], 0.08), B['note'] + k * 0.11, 0.03, pan=0.6 * np.sin(k * 1.7))
put(fx_bus, blip(74, 0.4), B['kick'], 0.05)


# ── Pad ───────────────────────────────────────────────────────────────────────────────────
for b in range(0, 16):
    root, notes = chord(b)
    dd = BAR + 0.5
    seg = sum(voice(m, dd) for m in notes) + 0.6 * voice(root + 12, dd)
    cutoff = 900 + 2600 * level(b) ** 1.6
    seg = filt(filt(seg, 'low', cutoff, 2), 'high', 200, 1) * ad(dd, 0.25, 0.5)
    put(pad_bus, seg, bar(b), 0.045 * (0.5 + 0.5 * level(b)))
dd = DUR - T_END + 1.0
seg = sum(voice(m, dd) for m in END_CHORD[1]) + 0.7 * voice(END_CHORD[0] + 12, dd)
put(pad_bus, filt(filt(seg, 'low', 3400, 2), 'high', 200, 1) * ad(dd, 0.6, 3.2), T_END + 0.4, 0.05)


# ── Plucks: a rolling eighth-note arpeggio, brighter as the film fills out ────────────────
def pluck(m, d=0.22, bright=1.0):
    seg = voice(m + 12, d, (-7, 0, 7), 14)
    t = tt(d)
    return filt(seg, 'low', 1800 + 3800 * bright, 2) * np.exp(-t / 0.07) * ad(d, 0.002, 0.03)


ARP = [0, 2, 1, 3, 2, 1, 3, 2]
for b in range(0, 16):
    _, notes = chord(b)
    for i, n in enumerate(ARP):
        if b < 2 and i % 2:
            continue
        if b == 11 and i not in (0, 4):
            continue
        put(stab_bus, pluck(notes[n], bright=level(b)), bar(b) + i * BEAT / 2, 0.21 * (1.0 if i % 2 == 0 else 0.8), pan=0.4 * (-1) ** i)


# ── Bass ──────────────────────────────────────────────────────────────────────────────────
def bass(m, d, prev=None):
    t = tt(d)
    f = hz(m) * np.ones(len(t))
    if prev is not None:
        f = hz(m) + (hz(prev) - hz(m)) * np.exp(-t / 0.04)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (0.9 * np.sin(ph) + 0.35 * filt(np.tanh(3 * np.sin(ph) + 1.2 * np.sin(2 * ph)), 'low', 360, 2)) * ad(d, 0.01, 0.06)


prev = None
for b in range(2, 16):
    if b == 11:
        prev = None
        continue
    root, _ = chord(b)
    for q in range(4):
        put(bass_bus, bass(root, BEAT * (0.9 if q < 3 else 0.45), prev), bar(b, q) + (0 if q < 3 else BEAT / 2), 0.2 if q in (0, 2) else 0.15)
        prev = root
t = tt(5.0)
put(bass_bus, np.sin(2 * np.pi * hz(END_CHORD[0] - 12) * t) * np.exp(-t / 1.8) * ad(5.0, 0.01, 0.6), B['logo'] + 0.5, 0.32)


# ── Drums ─────────────────────────────────────────────────────────────────────────────────
def kick(power=1.0):
    t = tt(0.34)
    f = 44 + 120 * np.exp(-t / 0.03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12) + filt(noise(0.34), 'high', 2500, 1) * np.exp(-t / 0.004) * 0.22) * power


def hat(open_=False):
    d = 0.28 if open_ else 0.05
    return filt(noise(d), 'high', 8000, 2) * np.exp(-tt(d) / (0.08 if open_ else 0.014))


def clap():
    t = tt(0.25)
    e = np.exp(-t / 0.08)
    for off in (0.0, 0.01, 0.021):
        e += np.exp(-np.maximum(t - off, 0) / 0.01) * (t >= off) * 0.6
    return filt(noise(0.25), 'band', [1000, 4200], 2) * e * 0.5


def snare():
    t = tt(0.18)
    return filt(noise(0.18), 'band', [1300, 6500], 2) * np.exp(-t / 0.05) + 0.4 * np.sin(2 * np.pi * 200 * t) * np.exp(-t / 0.03)


def tom(m):
    t = tt(0.4)
    f = hz(m) * (1 + 0.6 * np.exp(-t / 0.03))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)


kicks = []
for b in range(0, 16):
    for q in range(4):
        tq = bar(b, q)
        if b >= 2 and b != 11:
            put(drum_bus, kick(), tq, 0.5)
            kicks.append(tq)
            if q in (1, 3):
                put(drum_bus, clap(), tq, 0.19)
            put(drum_bus, hat(open_=b >= 12 and q == 3), tq + BEAT / 2, 0.12 if b >= 12 else 0.1, pan=0.3)
            for s in (1, 3):
                put(drum_bus, hat(), tq + s * BEAT / 4, 0.045, pan=-0.3)
        elif b in (1, 11):
            put(drum_bus, hat(), tq + BEAT / 2, 0.07, pan=0.3)
            if b == 11 and q == 0:
                put(drum_bus, kick(0.8), tq, 0.4)
                kicks.append(tq)
# Builds: into the groove (bar 1), out of the breath (bar 11), and into the logo (bar 15)
for b, steps in ((1, 8), (11, 8), (15, 16)):
    for i in range(steps):
        put(drum_bus, snare(), bar(b) + BAR / 2 + i * (BAR / 2) / steps if b == 11 else bar(b) + i * BAR / steps, 0.04 + 0.11 * (i / steps) ** 1.5)
for i, m in enumerate((50, 45, 40)):                                   # tom fill into the readiness check
    put(drum_bus, tom(m), bar(10, 3) + i * BEAT / 3, 0.22, pan=(-0.4, 0, 0.4)[i])
for tp in (bar(2), bar(12), B['logo'] + 0.5):
    put(drum_bus, kick(1.35), tp, 0.55)
    kicks.append(tp)


# ── Lead: a bright D pentatonic bell line through the readiness check ─────────────────────
def bell(m, d=1.4):
    t = tt(d)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.35) + 0.22 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.18) \
        + 0.1 * np.sin(2 * np.pi * 4.3 * f * t) * np.exp(-t / 0.07)
    return s * np.exp(-t / 0.45) * ad(d, 0.002, 0.2)


MOTIF = [[(0, 78), (0.5, 81), (1.0, 83), (2.0, 86), (3.0, 83)], [(0, 81), (0.75, 78), (1.5, 76), (2.5, 74)],
         [(0, 78), (0.5, 81), (1.0, 83), (2.0, 88), (3.0, 86)], [(0, 85), (1.0, 83), (1.5, 81), (2.5, 81)]]   # F# A B D B · A F# E D …
for b in range(12, 16):
    for beat, m in MOTIF[b - 12]:
        put(lead_bus, bell(m), bar(b, beat), 0.095, pan=0.25 * (-1) ** b)
for i, m in enumerate((62, 69, 74, 76, 78, 81, 86)):              # the logo: D add9 rung out
    put(lead_bus, bell(m, 4.5), B['logo'] + 0.5 + 0.016 * i, 0.07, pan=(i - 3) / 4)


# ── Sound design on the film's beats ──────────────────────────────────────────────────────
FX = fx_bus


def tap():
    t = tt(0.07)
    return (np.sin(2 * np.pi * 1500 * t) * np.exp(-t / 0.008) + 0.5 * filt(noise(0.07), 'high', 3000, 1) * np.exp(-t / 0.004)) * 0.8


def key():
    t = tt(0.04)
    return filt(noise(0.04), 'band', [2500, 7000], 2) * np.exp(-t / 0.005) + 0.3 * np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.004)


def ping(m, d=0.9):
    t = tt(d)
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.1)) * np.exp(-t / 0.22) * ad(d, 0.002, 0.1)


def boom(d=1.4):
    t = tt(d)
    f = 36 + 62 * np.exp(-t / 0.08)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.42) + 0.3 * filt(noise(d), 'low', 500, 2) * np.exp(-t / 0.15)


def crash(d=2.6):
    return filt(noise(d), 'high', 5000, 2) * np.exp(-tt(d) / 0.7)


def tick(f=2600, d=0.05):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) + 0.6 * filt(noise(d), 'high', 4000, 1) * np.exp(-t / 0.003))


def shimmer(d=0.9):
    t = tt(d)
    out = np.zeros(len(t))
    for k, m in enumerate((86, 90, 93, 98, 102)):
        out += np.sin(2 * np.pi * hz(m) * t) * np.exp(-np.maximum(t - k * 0.06, 0) / 0.18) * (t >= k * 0.06)
    return out * ad(d, 0.002, 0.2)


# Reveal: Fleetlix is ready
put(FX, whoosh(0.8, 300, 6000, shape='mid'), B['wipe1'][0], 0.28)
put(FX, boom(), B['markIn'], 0.45)
put(FX, crash(), B['markIn'], 0.07)
for i, m in enumerate((74, 78, 81)):
    put(FX, ping(m, 0.7), B['ready'] + 0.07 * i, 0.06, pan=-0.2 + 0.2 * i)
put(FX, ping(86, 0.8), B['pill'], 0.07, pan=0.3)
put(FX, ping(90, 0.8), B['pill'] + 0.1, 0.05, pan=0.3)
put(FX, whoosh(0.7, 4000, 600, shape='rise'), B['revealOut'], 0.1)
# The job card
put(FX, whoosh(0.9, 400, 2200, shape='mid'), B['appIn'], 0.14)
for tp in (B['tapOwn'], B['tapAdd'], B['tapPick'], B['tapAddItem'], B['tapSign']):
    put(FX, tap(), tp, 0.18)
for tp in (B['toOwn'], B['toForm0'], B['toForm1'], B['toForm2'], B['toForm3'], B['toReady'], B['toFiled']):
    put(FX, whoosh(0.35, 700, 2600, shape='mid'), tp, 0.05, pan=0.3)
for (a, b), text in ((B['type1'], 'construction'), (B['type2'], 'Mixed construction and demolition waste')):
    for k in range(1, len(text) + 1):
        if text[k - 1] != ' ':
            put(FX, key(), a + (b - a) * k / len(text), 0.05, pan=0.15 * np.sin(k))
for name, tp in RINGS.items():
    tone = {'issues': (69, 66), 'summary': (86, 90), 'signed': (86, 93)}.get(name, (83, 88))
    for i, m in enumerate(tone):
        put(FX, ping(m, 0.6), tp + 0.08 * i, 0.05 if name not in ('summary', 'signed') else 0.07, pan=0.3)
# Sent to Defra, and the tracking ID coming back
put(FX, whoosh(1.3, 350, 6500, shape='rise'), B['packet'][0], 0.2)
put(FX, boom(0.8), B['toFiled'], 0.18)
put(FX, shimmer(), B['sentPill'], 0.05)
put(FX, whoosh(0.7, 5000, 500, shape='mid'), B['tid'][0], 0.1)
for i, c in enumerate(TID):
    put(FX, tick(2400 + 140 * i, 0.04), B['tid'][1] + i * 0.085 + 0.05, 0.07, pan=-0.6 + 0.15 * i)
put(FX, boom(1.0), B['tid'][1] + 0.85, 0.2)
for i, m in enumerate((81, 86, 90)):
    put(FX, ping(m, 0.9), B['tid'][1] + 1.15 + 0.07 * i, 0.07, pan=0.2 * i)
# The readiness check
put(FX, whoosh(0.8, 300, 6000, shape='mid'), B['wipe2'][0], 0.26)
put(FX, whoosh(0.8, 300, 1800, shape='mid'), B['phoneIn'], 0.12)
for tp in (B['tapHero'], *B['tapQ'], B['tapDay'], B['tapSlot'], B['tapConsent'], B['tapBook']):
    put(FX, tap(), tp, 0.17)
put(FX, whoosh(0.5, 2000, 500, shape='mid'), B['toBook'], 0.07)
for i, tp in enumerate(B['tapQ']):                                   # the score dial answers each question
    if i != 1:
        put(FX, ping((81, 0, 86)[i], 0.6), tp + 0.12, 0.06, pan=0.5)
t = tt(0.5)
put(FX, np.sin(2 * np.pi * np.cumsum(300 * 2 ** (t / 0.5)) / SR) * (t / 0.5) ** 2 * 0.4, B['tapBook'], 0.08)
put(FX, boom(1.0), B['toDone'], 0.22)
for i, m in enumerate((78, 81, 86, 90)):
    put(FX, ping(m, 1.0), B['toDone'] + 0.06 + 0.06 * i, 0.07, pan=-0.3 + 0.2 * i)
put(FX, whoosh(0.5, 2000, 400, shape='mid'), B['phoneOut'], 0.08)
# The logo: two streaks race in from either side, cross, and the mark rings out
L0 = B['logo']
put(FX, whoosh(0.55, 500, 7000, shape='rise'), L0, 0.2, pan=-0.7)
put(FX, whoosh(0.55, 600, 7500, shape='rise'), L0, 0.2, pan=0.7)
put(FX, boom(2.6), L0 + 0.5, 0.55)
put(FX, crash(3.4), L0 + 0.5, 0.1)
put(FX, shimmer(1.2), L0 + 1.55, 0.06)
for i, m in enumerate((86, 90, 93)):
    put(FX, ping(m, 0.6), L0 + 1.9 + 0.08 * i, 0.035, pan=0.2 * i - 0.2)          # tagline
for i, m in enumerate((93, 98)):
    put(FX, ping(m, 0.6), L0 + 2.6 + 0.08 * i, 0.03, pan=0.3)                      # the address


# ── Side-chain, reverb, master ────────────────────────────────────────────────────────────
duck = np.ones(N + TAIL)
for k in kicks:
    i = int(k * SR)
    n = min(int(0.3 * SR), len(duck) - i)
    duck[i:i + n] = np.minimum(duck[i:i + n], 1 - 0.6 * np.exp(-tt(0.3)[:n] / 0.11))
for x in (pad_bus, bass_bus, stab_bus):
    x *= duck


def reverb(x, decay=1.2, length=2.8):
    t = tt(length)
    out = np.zeros_like(x)
    for ch in (0, 1):
        ir = filt(filt(noise(length), 'high', 350, 1), 'low', 6500, 1) * np.exp(-t / decay)
        ir[:int(0.014 * SR)] = 0
        out[ch] = signal.fftconvolve(x[ch], ir)[:x.shape[1]] * 0.03
    return out


if os.environ.get('STATS'):
    a, b = int(8 * SR), int(28 * SR)
    for name, x in (('pad', pad_bus), ('stab', stab_bus), ('bass', bass_bus), ('drums', drum_bus), ('lead', lead_bus), ('fx', fx_bus)):
        seg = x[:, a:b]
        print(f'{name:6s} rms {20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9):6.1f} dB   peak {20 * np.log10(np.max(np.abs(x)) + 1e-9):6.1f} dB')

send = 0.5 * pad_bus + 0.6 * stab_bus + 1.0 * lead_bus + 0.8 * fx_bus + 0.2 * drum_bus
mix = pad_bus + stab_bus + bass_bus + drum_bus + lead_bus + fx_bus + reverb(send)
mix = filt(mix, 'high', 28, 2)[:, :N]
mix += 0.4 * filt(mix, 'high', 3200, 1)

fade = np.ones(N)
fade[:int(0.05 * SR)] = np.linspace(0, 1, int(0.05 * SR))
n_out = int(1.6 * SR)
fade[-n_out:] = np.cos(np.linspace(0, np.pi / 2, n_out)) ** 2
mix *= fade
mix /= np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
mix *= 10 ** (-2.5 / 20) / np.max(np.abs(mix))

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'fleetlix-scotland-dwt-soundtrack.wav')
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
wavfile.write(out, SR, (mix.T * 32767).astype(np.int16))
print('wrote', os.path.normpath(out))
