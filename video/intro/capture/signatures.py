"""Hand-drawn-looking signatures for the sign-off scene, as finger strokes.

    python3 signatures.py           # writes signatures.json and a preview PNG to film/

Each signature is hand-designed as a few pen strokes through control points (in cap-height units,
y down, baseline at 1), then smoothed, slanted and roughened the way a finger on glass would write
it. The output is in landscape pad coordinates (x right, y down, px), the way the driver sees the
turned phone, plus a time for every point (a pen slows into turns and speeds along straights), so
the film can draw each stroke at the speed it was written.

flow.cjs feeds the same points to the app's real signature pad (shots/driver-signoff.json), and the
film draws them over the empty pad (js/phone.js), so the two match.
"""
import json
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
rng = np.random.default_rng(11)

# The pad canvas on the portrait screen, in app px (see PAD in ../js/phone.js). Turned for signing,
# the screen's +x is up and +y is right, so landscape (u, v) maps to portrait (x, y) = (PX + PW - v, PY + u).
PX, PY, PW, PH = 78, 14, 232, 770

# Control points, cap-height units (x right, y down; 0 = cap line, 1 = baseline).
DESIGN = {
    # "S Reid": a big S, then Reid in one run, an i dot, and an underline swept back under the name.
    'drv': [
        [(0.62, 0.12), (0.4, 0.0), (0.16, 0.04), (0.1, 0.24), (0.3, 0.42), (0.52, 0.6), (0.54, 0.84), (0.34, 1.0), (0.08, 0.96), (0.0, 0.84)],
        [(0.86, 1.0), (0.92, 0.5), (1.0, 0.06), (1.2, 0.02), (1.3, 0.2), (1.18, 0.4), (1.0, 0.46), (1.16, 0.62), (1.3, 0.96),
         (1.4, 0.9), (1.52, 0.68), (1.46, 0.58), (1.38, 0.74), (1.44, 0.98), (1.58, 0.9), (1.66, 0.58), (1.68, 0.98),
         (1.78, 0.9), (1.9, 0.62), (1.8, 0.56), (1.72, 0.8), (1.82, 1.0), (1.94, 0.6), (2.04, 0.02), (2.0, 0.5), (2.02, 1.0), (2.14, 0.94), (2.42, 0.84)],
        [(1.66, 0.36), (1.68, 0.33)],
        [(2.36, 1.12), (1.6, 1.2), (0.7, 1.22), (0.02, 1.16)],
    ],
    # "Jo Calder": a looped J running into o, then Calder in one run with a tail.
    'cus': [
        [(0.08, 0.2), (0.2, 0.02), (0.36, 0.0), (0.34, 0.3), (0.28, 0.7), (0.24, 1.1), (0.16, 1.36), (0.04, 1.3), (0.08, 1.08), (0.3, 0.88),
         (0.48, 0.72), (0.42, 0.6), (0.36, 0.78), (0.44, 0.96), (0.54, 0.8), (0.5, 0.62), (0.64, 0.6)],
        [(1.1, 0.16), (0.96, 0.02), (0.78, 0.06), (0.68, 0.42), (0.72, 0.86), (0.9, 1.0), (1.02, 0.9), (1.18, 0.64), (1.08, 0.58), (1.02, 0.78),
         (1.1, 0.98), (1.2, 0.68), (1.22, 1.0), (1.3, 0.8), (1.42, 0.04), (1.36, 0.02), (1.32, 0.5), (1.34, 1.0),
         (1.46, 0.82), (1.58, 0.62), (1.48, 0.58), (1.42, 0.84), (1.52, 1.0), (1.64, 0.5), (1.68, 0.04), (1.64, 0.6), (1.66, 1.0),
         (1.76, 0.84), (1.86, 0.66), (1.78, 0.6), (1.72, 0.84), (1.84, 1.0), (1.94, 0.66), (2.0, 0.72), (2.06, 0.62), (2.1, 0.8), (2.14, 1.0), (2.5, 0.86)],
    ],
}


def catmull(pts, n=8):
    """Smooth a polyline through its points (Catmull-Rom)."""
    pts = np.asarray(pts, float)
    if len(pts) < 3:
        return np.vstack([pts[0] + t * (pts[-1] - pts[0]) for t in np.linspace(0, 1, 4)])
    P = np.vstack([pts[0], pts, pts[-1]])
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3))
    out.append(P[-2])
    return np.array(out)


def signature(key, *, height, slant, drift, stretch=1.0, wobble=0.012):
    out = []
    for k, stroke in enumerate(DESIGN[key]):
        p = np.array(stroke, float)
        p += rng.normal(0, wobble, p.shape)
        p[:, 1] -= drift * p[:, 0]                    # the baseline climbs a little to the right
        p[:, 0] += (1 - p[:, 1]) * slant              # forward slant
        p[:, 0] *= stretch
        out.append(catmull(p) * height)
    return out


def place(strokes, u0, v0):
    """Translate into the pad, origin (u0, v0) = top-left of the cap height."""
    return [s + [u0, v0] for s in strokes]


def timing(strokes, start=0.0, lift=0.05):
    """A time (s) for every point: slower into turns, faster on straights, a short lift between strokes."""
    out, t = [], start
    for s in strokes:
        seg = np.hypot(*np.diff(s, axis=0).T)
        d = np.diff(s, axis=0)
        ang = np.zeros(len(seg))
        if len(d) > 1:
            a = np.arctan2(d[:, 1], d[:, 0])
            turn = np.abs((np.diff(a) + np.pi) % (2 * np.pi) - np.pi)
            ang[1:] = turn
        speed = 900 / (1 + 2.2 * ang)            # px/s at the pad's landscape scale
        ts = [t]
        for L, v in zip(seg, speed):
            ts.append(ts[-1] + L / v)
        out.append(np.array(ts))
        t = ts[-1] + lift
    return out


def to_portrait(strokes):
    return [np.c_[PX + PW - s[:, 1], PY + s[:, 0]] for s in strokes]


SIGS = {
    'drv': place(signature('drv', height=118, slant=0.24, drift=0.05), 236, 52),
    'cus': place(signature('cus', height=108, slant=0.2, drift=0.04, stretch=1.2), 210, 46),
}

if __name__ == '__main__':
    data = {}
    for k, s in SIGS.items():
        ts = timing(s)
        dur = ts[-1][-1]
        data[k] = {
            'landscape': [np.round(x, 1).tolist() for x in s],
            'times': [np.round(t / dur, 4).tolist() for t in ts],          # 0 … 1 across the whole signature
            'seconds': round(float(dur), 3),
            'portrait': [np.round(x, 1).tolist() for x in to_portrait(s)],
        }
        allp = np.vstack(s)
        print(k, 'strokes', len(s), 'points', len(allp), 'u', allp[:, 0].min().round(), '–', allp[:, 0].max().round(),
              'v', allp[:, 1].min().round(), '–', allp[:, 1].max().round(), f'natural {dur:.2f}s')
    (HERE / 'signatures.json').write_text(json.dumps(data))
    # The film's copy: portrait app px (what the pad receives) and each point's time, 0 … 1.
    film = {k: {'strokes': v['portrait'], 'times': v['times']} for k, v in data.items()}
    (HERE.parent / 'js' / 'signatures.js').write_text(
        '/* Generated by capture/signatures.py: the pen paths fed to the app\'s signature pad, in app px,\n'
        '   with each point\'s time (0 … 1 across the signature). Do not edit by hand. */\n'
        f'const SIGNATURES = {json.dumps(film, separators=(",", ":"))};\n')
    print('wrote ../js/signatures.js')
    try:
        from PIL import Image, ImageDraw
        im = Image.new('RGB', (PH * 2, PW * 2 * 2 + 20), (11, 16, 25))
        d = ImageDraw.Draw(im)
        for row, k in enumerate(SIGS):
            for s in SIGS[k]:
                d.line([(x * 2, (y + row * (PW + 10)) * 2) for x, y in s], fill=(235, 238, 242), width=5, joint='curve')
            d.rectangle([0, row * (PW + 10) * 2, PH * 2 - 1, (row * (PW + 10) + PW) * 2 - 1], outline=(60, 70, 80))
        (HERE / 'film').mkdir(exist_ok=True)
        im.save(HERE / 'film' / 'signatures-preview.png')
        print('preview film/signatures-preview.png')
    except ImportError:
        pass
