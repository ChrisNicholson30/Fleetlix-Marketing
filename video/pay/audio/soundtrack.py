#!/usr/bin/env python3
"""The Fleetlix Pay film's soundtrack: original music and sound design, synthesised here.

    python3 audio/soundtrack.py            # → out/fleetlix-pay-soundtrack.wav (48 kHz stereo, 32 s)

A different track from the intro film's. Nothing is sampled or licensed. The hook is a held,
uneasy drone with a clock that ticks the unpaid days; the lockup lands the groove in A flat
(Dbmaj7 · Ab/C · Fm7 · Ebsus, about 119 BPM so a bar line falls on the lockup at 3.7 s and the end
card at 27.95 s). The drums drop out while the card is taken, and "Payment received" at 18.75 s is
the drop. The sound effects use the beat times in js/film.js (B); if a beat moves there, move it here.

Needs numpy and scipy.
"""
import os
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
DUR = 32.0
N = int(SR * DUR)
TAIL = 4 * SR
T0, T_END = 3.7, 27.95
BAR = (T_END - T0) / 12          # 12 bars from the lockup to the end card
BEAT = BAR / 4
rng = np.random.default_rng(23)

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
B = dict(hook=[0.25, 0.75, 1.25, 1.85, 2.15], days=(2.2, 3.15), wipe1=(3.25, 4.05), lockIn=3.7, lockOut=6.1,
         panelIn=6.4, tapSend=8.7, held=9.15, packet1=(9.95, 11.35), phoneIn=10.7, notif=11.3, tapNotif=12.1, email=12.25,
         tapPay=13.55, payPage=13.7, tapCard=14.85, card=15.0, tapCC=15.45, cc=(15.55, 16.7), tapExp=16.78, exp=(16.85, 17.2),
         tapCvv=17.27, cvv=(17.33, 17.55), tapSubmit=17.85, paid=18.75, packet2=(19.4, 20.95), phoneOut=19.35, panelBack=19.95,
         paidPanel=21.05, ready=21.4, receipt=22.0, officeOut=24.35, deck=(24.85, 25.35, 25.85), deckOut=27.55, wipe2=(27.5, 28.3), end=27.95)

# ── Harmony: Dbmaj7 · Ab/C · Fm7 · Ebsus4 (A flat major) ──────────────────────────────────
CHORDS = [
    (37, [60, 65, 68, 72]),     # Dbmaj7 (C F Ab C over Db)
    (36, [60, 63, 68, 72]),     # Ab/C
    (41, [60, 63, 65, 68]),     # Fm7
    (39, [58, 63, 68, 70]),     # Ebsus4
]
END_CHORD = (44, [56, 60, 63, 68, 70, 75])      # Ab add9, rung out under the end card
chord = lambda b: CHORDS[b % 4]

pad_bus, stab_bus, bass_bus, drum_bus, lead_bus, fx_bus = bus(), bus(), bus(), bus(), bus(), bus()


def level(b):
    """How full the arrangement is in bar b. Bar 7 (17.7–19.7 s) is the card being taken: a breath."""
    return {0: 0.45, 1: 0.6}.get(b, 0.35 if b == 7 else 1.0 if b >= 8 else 0.85)


def voice(m, d, det=(-9, 0, 9), harmonics=12):
    out = np.zeros((2, int(d * SR)))
    for cents, pan in zip(det, (-0.8, 0.0, 0.8)):
        s = saw(hz(m) * 2 ** (cents / 1200), d, harmonics, phase=rng.uniform(0, 6.28))
        a = (pan + 1) * np.pi / 4
        out[0] += s * np.cos(a)
        out[1] += s * np.sin(a)
    return out


# ── Hook: a low, uneasy drone (F minor, b6 rubbing) and a clock ───────────────────────────
d = T0 + 0.4
dr = np.zeros((2, int(d * SR)))
for m, g in ((29, 1.0), (41, 0.6), (48, 0.35), (49, 0.22)):     # F1 F2 C3 Db3
    dr += voice(m, d, (-6, 0, 6), 8) * g
t = tt(d)
dr = filt(dr, 'low', 380, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t) ** 2) * ad(d, 0.25, 0.45)
put(pad_bus, dr, 0.0, 0.11)
put(fx_bus, whoosh(3.2, 120, 2600, shape='rise'), 0.4, 0.09)      # pressure building into the lockup


def tick(f=2600, d=0.05):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) + 0.6 * filt(noise(d), 'high', 4000, 1) * np.exp(-t / 0.003))


for k in range(6):                                                 # the clock, every half second
    put(fx_bus, tick(2200 if k % 2 else 2600), 0.25 + k * 0.5, 0.08, pan=0.35)
# Each unpaid day ticks (js/film.js: day = 1 + round(33 · p²) across B.days)
a, b = B['days']
prev = 1
for i in range(1, 400):
    tp = a + (b - a) * i / 400
    day = 1 + round(33 * (i / 400) ** 2)
    if day != prev:
        put(fx_bus, tick(3200 + 20 * day, 0.03), tp, 0.035 + 0.0015 * day, pan=-0.3)
        prev = day


def slam(power=1.0):
    t = tt(0.5)
    f = 52 + 80 * np.exp(-t / 0.03)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.13) + 0.35 * filt(noise(0.5), 'band', [300, 2400], 2) * np.exp(-t / 0.03)) * power


for i, tp in enumerate(B['hook']):
    put(fx_bus, slam(1.0 if i < 3 else 1.35), tp, 0.16 if i < 3 else 0.22)


# ── Pad ───────────────────────────────────────────────────────────────────────────────────
for b in range(0, 12):
    root, notes = chord(b)
    dd = BAR + 0.5
    seg = sum(voice(m, dd) for m in notes) + 0.6 * voice(root + 12, dd)
    cutoff = 900 + 2600 * level(b) ** 1.6
    seg = filt(filt(seg, 'low', cutoff, 2), 'high', 200, 1) * ad(dd, 0.25, 0.5)
    put(pad_bus, seg, bar(b), 0.045 * (0.5 + 0.5 * level(b)))
dd = DUR - T_END + 1.0
seg = sum(voice(m, dd) for m in END_CHORD[1]) + 0.7 * voice(END_CHORD[0] + 12, dd)
put(pad_bus, filt(filt(seg, 'low', 3200, 2), 'high', 200, 1) * ad(dd, 0.05, 3.0), T_END, 0.05)


# ── Stabs: short, bright chords on a syncopated sixteenth pattern ─────────────────────────
def stab(notes, d=0.16, bright=1.0):
    seg = sum(voice(m + 12, d, (-14, 0, 14), 16) for m in notes)
    t = tt(d)
    return filt(seg, 'low', 2600 + 3400 * bright, 2) * np.exp(-t / 0.06) * ad(d, 0.002, 0.03)


STABS = [0, 3, 6, 10, 12, 14]                     # sixteenths in the bar
for b in range(0, 12):
    if b == 7:
        continue
    _, notes = chord(b)
    for i, s in enumerate(STABS):
        if b < 2 and s not in (0, 6, 12):
            continue
        put(stab_bus, stab(notes, bright=level(b)), bar(b) + s * BEAT / 4, 0.15 * (1.0 if i % 2 == 0 else 0.75), pan=0.35 * (-1) ** i)


# ── Bass: long sub notes with a little growl, sliding into each bar ───────────────────────
def bass(m, d, prev=None):
    t = tt(d)
    f = hz(m) * np.ones(len(t))
    if prev is not None:
        f = hz(m) + (hz(prev) - hz(m)) * np.exp(-t / 0.04)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph)
    grit = filt(np.tanh(3 * np.sin(ph) + 1.2 * np.sin(2 * ph)), 'low', 360, 2)
    return (0.9 * sub + 0.35 * grit) * ad(d, 0.01, 0.06)


prev = None
for b in range(2, 12):
    if b == 7:
        prev = None
        continue
    root, _ = chord(b)
    for half in range(2):
        put(bass_bus, bass(root, BAR / 2 * 0.96, prev), bar(b) + half * BAR / 2, 0.2)
        prev = root
t = tt(4.0)
put(bass_bus, np.sin(2 * np.pi * hz(END_CHORD[0] - 12) * t) * np.exp(-t / 1.5) * ad(4.0, 0.01, 0.5), T_END, 0.32)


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


kicks = []
for b in range(0, 12):
    for q in range(4):
        tq = bar(b, q)
        if b >= 2 and b != 7:
            put(drum_bus, kick(), tq, 0.5)
            kicks.append(tq)
            if q in (1, 3):
                put(drum_bus, clap(), tq, 0.2)
            put(drum_bus, hat(open_=b >= 8 and q == 3), tq + BEAT / 2, 0.12 if b >= 8 else 0.1, pan=0.3)
            for s in (1, 3):
                put(drum_bus, hat(), tq + s * BEAT / 4, 0.045, pan=-0.3)
        elif b == 1:
            put(drum_bus, hat(), tq + BEAT / 2, 0.08, pan=0.3)
# Builds: into the groove (bar 1) and into the end card (bar 11)
for b, steps in ((1, 8), (11, 16)):
    for i in range(steps):
        put(drum_bus, snare(), bar(b) + i * BAR / steps, 0.04 + 0.11 * (i / steps) ** 1.5)
for tp in (bar(2), B['paid'], bar(8), T_END):
    put(drum_bus, kick(1.35), tp, 0.55)
    kicks.append(tp)


# ── Lead: a bell motif once it's paid (A flat pentatonic) ─────────────────────────────────
def bell(m, d=1.4):
    t = tt(d)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.35) + 0.22 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.18) \
        + 0.1 * np.sin(2 * np.pi * 4.3 * f * t) * np.exp(-t / 0.07)
    return s * np.exp(-t / 0.45) * ad(d, 0.002, 0.2)


MOTIF = [[(0, 80), (0.75, 84), (1.5, 87), (2.5, 84)], [(0, 82), (0.75, 80), (1.5, 77), (3.0, 75)]]   # Ab C Eb C · Bb Ab F Eb
for b in range(8, 12):
    for beat, m in MOTIF[b % 2]:
        put(lead_bus, bell(m), bar(b, beat), 0.1, pan=0.25 * (-1) ** b)
for i, m in enumerate((56, 63, 68, 72, 75, 80, 84)):           # the end card: Ab add9 rung out
    put(lead_bus, bell(m, 4.0), T_END + 0.014 * i, 0.075, pan=(i - 3) / 4)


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


# Wipe and lockup
put(FX, whoosh(0.8, 300, 6000, shape='mid'), B['wipe1'][0], 0.28)
put(FX, boom(), B['lockIn'], 0.45)
put(FX, crash(), B['lockIn'], 0.07)
put(FX, ping(80, 0.8), B['lockIn'] + 0.25, 0.09, pan=-0.2)
put(FX, whoosh(0.25, 1500, 5000, shape='mid'), B['lockIn'] + 0.3, 0.07, pan=-0.4)       # the two bars zip in
put(FX, whoosh(0.25, 1800, 6000, shape='mid'), B['lockIn'] + 0.38, 0.06, pan=0.4)
for i, m in enumerate((84, 87, 92)):
    put(FX, ping(m, 0.5), B['lockIn'] + 1.2 + 0.1 * i, 0.035, pan=0.2 * i)               # tagline
put(FX, whoosh(0.7, 4000, 600, shape='rise'), B['lockOut'], 0.12)
# Office: the panel arrives, Send pay link, held
put(FX, whoosh(0.9, 400, 2200, shape='mid'), B['panelIn'], 0.14)
put(FX, tap(), B['tapSend'], 0.2)
put(FX, whoosh(0.4, 900, 3500, shape='mid'), B['tapSend'] + 0.05, 0.08)
put(FX, ping(75, 0.6), B['held'], 0.07, pan=0.4)
put(FX, ping(72, 0.6), B['held'] + 0.09, 0.06, pan=0.4)
# The link flies to the phone; the phone rises; the email lands
put(FX, whoosh(1.4, 350, 5500, shape='rise'), B['packet1'][0], 0.2)
put(FX, whoosh(0.8, 300, 1800, shape='mid'), B['phoneIn'], 0.12)
for i, m in enumerate((84, 91)):
    put(FX, ping(m, 0.6), B['notif'] + 0.12 * i, 0.09)
# The customer: taps, screens pushing, the card typed
for tp in (B['tapNotif'], B['tapPay'], B['tapCard'], B['tapCC'], B['tapExp'], B['tapCvv'], B['tapSubmit']):
    put(FX, tap(), tp, 0.17)
for tp in (B['email'], B['payPage'], B['card']):
    put(FX, whoosh(0.4, 700, 2600, shape='mid'), tp, 0.07, pan=0.3)
for (a, b), text in ((B['cc'], '4242 4242 4242 4242'), (B['exp'], '12 / 28'), (B['cvv'], '123')):
    for k in range(1, len(text) + 1):
        if text[k - 1] != ' ':
            put(FX, key(), a + (b - a) * (k / len(text)) ** (1 / 0.92), 0.06, pan=0.15 * np.sin(k))
# Confirming: a rising tension, then the drop on "Payment received"
t = tt(0.9)
put(FX, np.sin(2 * np.pi * np.cumsum(220 * 2 ** (t / 0.9 * 1.5)) / SR) * (t / 0.9) ** 2 * 0.4, B['tapSubmit'], 0.1)
put(FX, whoosh(0.9, 250, 6500, shape='rise'), B['tapSubmit'], 0.22)
put(FX, boom(1.8), B['paid'], 0.5)
put(FX, crash(3.0), B['paid'], 0.1)
for i, m in enumerate((80, 84, 87, 92, 96)):
    put(FX, ping(m, 1.1), B['paid'] + 0.05 + 0.055 * i, 0.08, pan=-0.5 + 0.25 * i)
# Back to the office: it lands, Ready to go, the receipt
put(FX, whoosh(1.5, 400, 5000, shape='rise'), B['packet2'][0], 0.16)
put(FX, whoosh(0.6, 2000, 300, shape='mid'), B['phoneOut'], 0.1)
put(FX, whoosh(0.8, 400, 2200, shape='mid'), B['panelBack'], 0.1)
put(FX, boom(0.8), B['paidPanel'], 0.22)
for i, m in enumerate((84, 87, 91)):
    put(FX, ping(m, 0.8), B['paidPanel'] + 0.06 * i, 0.07, pan=0.3)
for i, m in enumerate((87, 92)):
    put(FX, ping(m, 0.7), B['ready'] + 0.1 * i, 0.08, pan=0.5)
put(FX, whoosh(0.6, 1500, 5000, shape='mid'), B['receipt'], 0.08, pan=-0.3)                  # paper
# Three ways
put(FX, whoosh(0.5, 2000, 400, shape='mid'), B['officeOut'], 0.08)
for i, tp in enumerate(B['deck']):
    put(FX, whoosh(0.5, 500, 3200, shape='mid'), tp, 0.11, pan=(-0.6, 0.0, 0.6)[i])
    put(FX, ping((80, 84, 87)[i], 0.5), tp + 0.25, 0.05, pan=(-0.6, 0.0, 0.6)[i])
# End card
put(FX, whoosh(0.8, 300, 6000, shape='mid'), B['wipe2'][0], 0.28)
put(FX, boom(2.4), T_END, 0.5)
put(FX, crash(3.2), T_END, 0.09)
for i, m in enumerate((87, 91, 94, 99)):
    put(FX, ping(m, 0.6), T_END + 1.6 + 0.08 * i, 0.03, pan=0.2 * i - 0.3)                 # fleetlix.com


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
    a, b = int(8 * SR), int(17 * SR)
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

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'fleetlix-pay-soundtrack.wav')
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
wavfile.write(out, SR, (mix.T * 32767).astype(np.int16))
print('wrote', os.path.normpath(out))
