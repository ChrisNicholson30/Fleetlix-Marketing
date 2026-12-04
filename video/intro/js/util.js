/* Fleetlix intro film: shared helpers.
   Everything on screen is a pure function of the film time t (seconds), so the
   browser preview and the frame-by-frame MP4 render produce identical frames. */

const W = 1920, H = 1080, FPS = 60, DUR = 46;

/* The vertical cut (?vertical, 1080×1920 for Reels and TikTok) keeps the same 1920×1080
   stage and looks at it through a 1080×1920 frame: 1:1 on the office and the end card,
   and at VZ (stage height = frame height) on the cab, site and yard, whose layouts are
   then re-stacked inside the 608-px-wide slice of stage the frame can see. */
/* The 4:5 feed cut (?feed, 1080×1350 for LinkedIn and Instagram feeds) is the vertical cut in a
   shorter frame: the world scenes are seen at WZ (stage height = 1350) and the office poses,
   captions and montage are re-placed for the shorter frame. */
const QS = new URLSearchParams(location.search);
const FEED = QS.has('feed');
const VERT = FEED || QS.has('vertical');
const FW = VERT ? 1080 : 1920, FH = FEED ? 1350 : VERT ? 1920 : 1080;
const VZ = 1920 / 1080;
const WZ = FEED ? 1350 / 1080 : VZ;   // zoom on the cab, site and yard
/** Vertical cut: a frame point (px) as a stage point, for the world scenes. */
const V = (fx, fy) => [960 + (fx - 540) / VZ, 540 + (fy - 960) / VZ];

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, p) => a + (b - a) * p;

const Ease = {
  lin: (t) => t,
  in2: (t) => t * t,
  out2: (t) => 1 - (1 - t) * (1 - t),
  io2: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  in3: (t) => t * t * t,
  out3: (t) => 1 - Math.pow(1 - t, 3),
  io3: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out4: (t) => 1 - Math.pow(1 - t, 4),
  io4: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2),
  out5: (t) => 1 - Math.pow(1 - t, 5),
  inExpo: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  outExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  ioExpo: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2),
  outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  outBackSoft: (t) => { const c1 = 0.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  sine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};

/** Eased 0→1 progress of t across [a, b]. */
function prog(t, a, b, e = Ease.io3) {
  if (b <= a) return t >= a ? 1 : 0;
  return e(clamp((t - a) / (b - a)));
}

/** Keyframes: [[time, value, easeIntoThisFrame?], ...]. Values may be numbers or arrays. */
function kf(t, frames) {
  if (t <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    const [t1, v1, e] = frames[i];
    if (t <= t1) {
      const [t0, v0] = frames[i - 1];
      const p = (e || Ease.io3)(clamp((t - t0) / (t1 - t0)));
      return Array.isArray(v0) ? v0.map((x, j) => lerp(x, v1[j], p)) : lerp(v0, v1, p);
    }
  }
  return frames[frames.length - 1][1];
}

/** Visible window: fades in over fi after a, out over fo before b. */
function win(t, a, b, fi = 0.3, fo = 0.3, ei = Ease.out3, eo = Ease.in2) {
  if (t < a || t > b) return 0;
  return Math.min(prog(t, a, a + fi, ei), 1 - prog(t, b - fo, b, eo));
}

/** Deterministic pseudo-random in [0, 1). */
function rnd(seed) { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

/** Style setter that skips unchanged values (keeps style recalcs cheap). */
function st(el, prop, val) {
  if (!el) return;
  const c = el.__s || (el.__s = {});
  if (c[prop] === val) return;
  c[prop] = val;
  el.style[prop] = val;
}
function show(el, o) { st(el, 'opacity', o <= 0.001 ? '0' : o >= 0.999 ? '1' : o.toFixed(4)); st(el, 'visibility', o <= 0.001 ? 'hidden' : 'visible'); }
function tf(el, s) { st(el, 'transform', s); }
function txt(el, s) { if (el && el.__t !== s) { el.__t = s; el.textContent = s; } }
function attr(el, k, v) { const c = el.__a || (el.__a = {}); if (c[k] === v) return; c[k] = v; el.setAttribute(k, v); }

const $ = (id) => document.getElementById(id);
function el(html) { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; }
const fmt = (n) => Math.round(n).toLocaleString('en-GB');
const f2 = (n) => n.toFixed(2);

/* ── The Fleetlix wordmark, from fleetlix-wordmark-colour-on-dark.svg ──── */
const WORDMARK = {
  vbW: 3707.37, vbH: 400,
  // Each letter separately so the end card can animate them. Index 1 and 5 are the amber and cyan Ls.
  letters: [
    { d: 'M0 400V0H260.45V62.26H76.99V169.32H224.36V229.77H76.99V400Z', c: '#FFFFFF' },
    { d: 'M498.05 400V0H575.34V339.85H750.68V400Z', c: '#FF8A00' },
    { d: 'M997.29 400V0H1260.45V62.26H1074.59V166.92H1243.31V227.07H1074.59V337.74H1260.45V400Z', c: '#FFFFFF' },
    { d: 'M1510.98 400V0H1774.14V62.26H1588.27V166.92H1756.99V227.07H1588.27V337.74H1774.14V400Z', c: '#FFFFFF' },
    { d: 'M2117.59 400V62.26H2000.9V0H2311.28V62.26H2194.59V400Z', c: '#FFFFFF' },
    { d: 'M2546.17 400V0H2623.46V339.85H2798.8V400Z', c: '#0098C7' },
    { d: 'M3045.41 400V0H3122.71V400Z', c: '#FFFFFF' },
    { d: 'M3361.2 400 3487.22 197.29 3359.4 0H3448.72L3536.54 136.54L3616.84 0H3704.06L3578.65 200.6L3707.37 400H3618.35L3529.32 261.35L3448.72 400Z', c: '#FFFFFF' },
  ],
  // The two Ls as outlines: outer edge (left side then bottom) and inner edge, both from the top.
  L: (x0) => ({
    outer: [[x0, 0], [x0, 400], [x0 + 252.63, 400]],
    inner: [[x0 + 77.29, 0], [x0 + 77.29, 339.85], [x0 + 252.63, 339.85]],
  }),
  amberX: 498.05, cyanX: 2546.17,
};
/** Inline wordmark at a given pixel height. ink = colour of the non-L letters. */
function wordmarkSVG(height, ink = '#FFFFFF') {
  const w = (height * WORDMARK.vbW / WORDMARK.vbH).toFixed(1);
  return `<svg viewBox="0 0 ${WORDMARK.vbW} ${WORDMARK.vbH}" width="${w}" height="${height}" role="img" aria-label="Fleetlix">${WORDMARK.letters
    .map((l) => `<path d="${l.d}" fill="${l.c === '#FFFFFF' ? ink : l.c}"/>`).join('')}</svg>`;
}

/* ── Icons (24px grid, stroked) ─────────────────────────────────────────── */
const ICON = {
  home: '<path d="M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M4 10h16"/>',
  map: '<path d="m9 4-5 2v14l5-2 6 2 5-2V4l-5 2z"/><path d="M9 4v14M15 6v14"/>',
  truck: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  scale: '<path d="M12 4v16M6 20h12M5 8h14"/><path d="m5 8-3 6a3 3 0 0 0 6 0zM19 8l-3 6a3 3 0 0 0 6 0z"/>',
  doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  pound: '<path d="M16 6.5A3.5 3.5 0 0 0 9.5 8v4.5c0 2.5-1 4.5-3 5.5h11M7 12.5h7"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0M16 4.5a3.2 3.2 0 0 1 0 6.5M21 20a6 6 0 0 0-4-5.6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4-4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  chevDown: '<path d="m6 9 6 6 6-6"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  pen: '<path d="m4 20 1-4L16 5l3 3L8 19z"/><path d="m14 7 3 3"/>',
  recycle: '<path d="M7 19H4.5l3-5M17 19h2.5l-3-5M9.5 6.5 12 3l2.5 3.5"/><path d="M8 13 12 6l4 7M7 19h10"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2.5 2"/>',
  pin: '<path d="M12 21s-6.5-5.5-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.5 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
  turnL: '<path d="M16 21V12a3 3 0 0 0-3-3H6"/><path d="m10 5-4 4 4 4"/>',
  turnR: '<path d="M8 21V12a3 3 0 0 1 3-3h7"/><path d="m14 5 4 4-4 4"/>',
  bridge: '<path d="M2 9h20M5 9v10M19 9v10M5 15a7 7 0 0 1 14 0"/>',
  sparkle: '<path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2 2"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z"/>',
  bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  shield: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
  invoice: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  torch: '<path d="M9 3h6l-1 6v12h-4V9z"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  signal: '<path d="M4 18h2M9 15v3M14 11v7M19 7v11"/>',
  msg: '<path d="M4 5h16v11H9l-5 4z"/>',
  wifi: '<path d="M3 9a13 13 0 0 1 18 0M6 12.5a8.5 8.5 0 0 1 12 0M9.5 16a3.5 3.5 0 0 1 5 0"/><circle cx="12" cy="19" r=".6"/>',
};
function ic(name, size = 20, sw = 1.8, color = 'currentColor') {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name]}</svg>`;
}
