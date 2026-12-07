/* Scotland digital waste tracking film: the whole timeline.
   1 January 2027: Scotland's waste receipts go to Defra digitally. The film files one receipt in
   Fleetlix, step by step, on the real job card (captured from the app with made-up data), then runs
   the free readiness check on fleetlix.com/scotland-dwt (captured from this site), and closes on the
   wordmark. render(t) draws any moment; nothing depends on the previous frame. */

/* ── Layout per frame ──────────────────────────────────────────────────── */
const LAY = {
  v: { x: 90, w: 900, rail: 92, tag: 128, cap: 200, h1: 86, sub: 34,
       app: { x: 70, y: 566, w: 940, h: 1214, bar: 68, barFont: 24 },
       site: { x: 90, w: 900, tag: 128, cap: 200, h1: 86, sub: 34, phone: [540, 1296], ps: 1.4, dial: [800, 700], ds: 1.6 },
       hook: { x: 90, kick: 560, big: 156, bigY: 640, step: 166, note: 1180 }, mark: 860, markY: 820, tag2: 64 },
  s: { x: 64, w: 952, rail: 34, tag: 62, cap: 122, h1: 50, sub: 24,
       app: { x: 150, y: 344, w: 780, h: 706, bar: 50, barFont: 19 },
       site: { x: 64, w: 470, tag: 300, cap: 372, h1: 52, sub: 24, phone: [800, 560], ps: 0.92, dial: [292, 860], ds: 1.18 },
       hook: { x: 80, kick: 286, big: 124, bigY: 348, step: 132, note: 760 }, mark: 720, markY: 470, tag2: 54 },
}[FMT];
const APP_K = LAY.app.w / 528;                         // sheet css px → frame px
const VIS = (LAY.app.h - LAY.app.bar) / APP_K;         // visible sheet height, css px

/* Element boxes in the job card captures (css px, from capture/boxes.js). */
const BX = {
  own: [17, 252.2, 494, 86.9], ownBox: [17, 254.2, 13, 16], site: [17, 351.1, 494, 166.5], addBtn: [17, 570.9, 135, 32],
  search: [30, 612.2, 468, 39.5], pick: [31, 721.3, 466, 32.3], chip: [30, 608.2, 78.1, 24.3], weight: [30, 959.1, 150.7, 38],
  issues: [30, 1259.5, 468, 36.3], desc: [30, 712.3, 468, 62], addItem: [30, 1272.5, 81.5, 32], summary: [17, 570.9, 494, 58.6],
  sign: [17, 183.2, 196.5, 44], signed: [17, 183.2, 408.8, 32.3], sub: [17, 905, 494, 58], tid: [17, 940.6, 494, 21.3],
};
const SHEETS = { ask: -91, own: 0, form0: 0, form1: 0, form2: 0, form3: 0, ready: 0, filed: 0 };   // ask's content sits 91px lower
/* The readiness form (css px, from capture/film/site/boxes.json): the form sits at (45, 662.5) in #book. */
const FORM = { x: 45, y: 662.5, w: 303 };

/* ── Beats (seconds) ───────────────────────────────────────────────────── */
const B = {
  kick: 0.1, big: [0.32, 0.62, 0.95], note: 1.75, wipe1: [3.25, 4.05], markIn: 3.7, ready: 4.3, pill: 4.95, revealOut: [6.05, 6.55],
  appIn: [6.25, 7.05],
  tapOwn: 8.4, toOwn: 8.55,
  tapAdd: 11.45, toForm0: 11.6, type1: [12.05, 12.85], toForm1: 12.9, tapPick: 13.5, toForm2: 13.65,
  type2: [17.8, 18.6], toForm3: 18.65, tapAddItem: 19.25, toReady: 19.4,
  tapSign: 21.25, toFiled: 21.4, packet: [21.65, 22.85], sentPill: 22.45,
  tid: [24.95, 25.25], tidOut: 28.15, appOut: [28.2, 28.75], wipe2: [28.5, 29.3],
  phoneIn: [29.15, 29.95], tapHero: 30.9, toBook: 31.1,
  tapQ: [32.75, 33.45, 34.15], tapDay: 35.6, tapSlot: 36.2, tapConsent: 36.85, tapBook: 37.35, toDone: 37.6,
  phoneOut: [40.65, 41.15],
  logo: 41.15, end: 46.3,
};
window.CUES = B;     // audio/soundtrack.py keeps its own copy of these beats; keep them together.

// [from, to, frame, step tag number, step tag text, heading, subline]
const CAPS = [
  [6.7, 10.95, 'app', 1, 'Step 1 of 5', 'Confirm it’s <em>your site.</em>', 'One tick: received at your own permitted site. The site and its permit fill in.'],
  [11.1, 15.85, 'app', 2, 'Step 2 of 5', 'Capture <em class="c">the waste.</em>', 'Search the EWC list. The weight comes from the weighbridge.'],
  [16.0, 20.15, 'app', 3, 'Step 3 of 5', 'Checked before <em>Defra sees it.</em>', 'Anything missing is flagged in red. Fix it here, not after a rejection.'],
  [20.3, 24.3, 'app', 4, 'Step 4 of 5', 'Sign the WTN. <em>It sends itself.</em>', 'Sign off the transfer note and the receipt goes to Defra automatically.'],
  [24.45, 28.3, 'app', 5, 'Step 5 of 5', 'Defra sends back <em class="c">a tracking ID.</em>', 'Saved on the job, with its status, for the record.'],
  [29.4, 31.75, 'site', 0, 'Readiness check', 'Is your site <em>ready for 1 January?</em>', 'Run the free readiness check on <b>fleetlix.com/scotland-dwt</b>'],
  [31.9, 34.85, 'site', 1, 'Readiness check', 'Answer <em class="c">three questions.</em>', 'Permit, registration, weighbridge. Your score updates as you answer.'],
  [35.0, 37.55, 'site', 2, 'Readiness check', 'Pick a <em class="c">15-minute call.</em>', 'Any weekday before 1 January, morning or afternoon.'],
  [37.7, 40.75, 'site', 3, 'Readiness check', 'Get a <em>clear answer.</em>', 'Your score, the one thing to sort, and a call booked before 1 January.'],
];
// Which screen is showing, as [time it arrives, name]; each cross-fades in over XF seconds.
const XF = 0.22;
const APP_SEQ = [[0, 'ask'], [B.toOwn, 'own'], [B.toForm0, 'form0'], [B.toForm1, 'form1'], [B.toForm2, 'form2'], [B.toForm3, 'form3'], [B.toReady, 'ready'], [B.toFiled, 'filed']];
const FORM_SEQ = [[0, 'site-form0'], [B.tapQ[0] + 0.08, 'site-form1'], [B.tapQ[1] + 0.08, 'site-form2'], [B.tapQ[2] + 0.08, 'site-form3'],
  [B.tapDay + 0.08, 'site-form4'], [B.tapSlot + 0.08, 'site-form5'], [B.tapConsent + 0.08, 'site-form6']];
// The sheet's centre line over time (css px in the job card), and the page's scroll on the phone.
const SCROLL = [[0, 262], [7.0, 262], [9.3, 262], [10.3, 440, Ease.io3], [11.0, 568, Ease.io3], [11.9, 650, Ease.io3], [13.9, 690, Ease.io3],
  [14.5, 905, Ease.io3], [15.9, 905], [16.45, 1150, Ease.io3], [17.35, 1150], [17.7, 760, Ease.io3], [18.7, 760], [19.1, 1090, Ease.io3],
  [19.4, 1090], [19.75, 640, Ease.out3], [20.6, 640], [21.0, 360, Ease.io3], [23.0, 360], [23.75, 860, Ease.io3], [28.8, 900, Ease.lin]];
const WEB = [[0, 0], [31.15, 0], [31.25, 0], [32.25, 1110, Ease.io3], [34.6, 1150, Ease.lin], [35.3, 1660, Ease.io3], [36.4, 1680, Ease.lin], [36.65, 1923, Ease.io3]];

/* ── Build ─────────────────────────────────────────────────────────────── */
const frame = $('frame');
frame.style.width = FW + 'px'; frame.style.height = FH + 'px';
if (QS.has('render')) document.body.classList.add('render');
const wordsHTML = (html) => html.replace(/<em( class="c")?>(.*?)<\/em>/g, (_, c, inner) => inner.split(' ').map((w) => `<em${c ? ' class="c"' : ''}>${w}</em>`).join(' '))
  .split(' ').map((w) => `<span class="w"><span>${w.replace(' ', ' ')}</span></span>`).join(' ');
const add = (layer, html) => { const e = el(html); $(layer).appendChild(e); return e; };

// Hook
const H = LAY.hook;
const kick = add('hook', `<div class="kicker" style="font-size:${FMT === 'v' ? 26 : 22}px">Scotland · Phase 1 · From 1 January 2027</div>`);
const BIG = ['Every waste', 'receipt.', 'Reported to <em>Defra.</em>'].map((s, i) =>
  add('hook', `<div class="hookLine${i === 2 ? ' mid' : ''}" style="font-size:${i === 2 ? Math.round(H.big * 0.74) : H.big}px"><span class="clip"><span class="in">${s}</span></span></div>`));
const note = add('hook', `<div class="hookNote" style="font-size:${FMT === 'v' ? 31 : 25}px">Digitally, by the end of the <b>second working day.</b></div>`);

// Reveal
const revMark = add('revealLayer', `<div class="abs">${wordmarkSVG(Math.round(LAY.mark * 0.85 * WORDMARK.vbH / WORDMARK.vbW))}</div>`);
const revReady = add('revealLayer', `<div class="ready" style="font-size:${FMT === 'v' ? 118 : 96}px"><span class="clip"><span class="in">is ready.</span></span></div>`);
const revPill = add('revealLayer', `<div class="pill">${ic('check', 26, 3)}Listed on Defra’s compatible software list</div>`);

// The app window
const A = LAY.app;
const appWin = add('appLayer', `<div id="appWin" style="width:${A.w}px;height:${A.h}px">
  <div id="appBar" style="height:${A.bar}px;font-size:${A.barFont}px"><span class="dots"><i></i><i></i><i></i></span><span class="job">RW-24851<span>Calder Homes Ltd · Collection</span></span><span class="tag">Fleetlix</span></div>
  <div id="sheetClip" style="position:absolute;left:0;top:${A.bar}px;width:${A.w}px;height:${A.h - A.bar}px;overflow:hidden"><div id="sheet"></div></div></div>`);
const sheet = $('sheet');
const SH = {};
for (const k of Object.keys(SHEETS)) { SH[k] = el(`<img class="st" src="screens/card-${k}.webp" alt="" style="top:${SHEETS[k]}px">`); sheet.appendChild(SH[k]); }
const ring = (cls) => { const r = el(`<div class="ring ${cls}"></div>`); sheet.appendChild(r); return r; };
const RINGS = {
  own: ring(''), site: ring('cyan'), chip: ring(''), weight: ring(''), issues: ring('red'), summary: ring('green'), sign: ring(''), signed: ring('green'), sub: ring('cyan'),
};
const typed1 = el('<div class="typed"></div>'), typed2 = el('<div class="typed area"></div>');
sheet.append(typed1, typed2);
const weighNote = el(`<div class="note">${ic('scale', 16, 2.2)}From the weighbridge ticket</div>`); sheet.appendChild(weighNote);
const appTap = el('<div class="ripple"><i></i><b></b></div>'); sheet.appendChild(appTap);
const rail = add('appLayer', `<div id="rail">${'<i><u></u></i>'.repeat(5)}</div>`);
const sentPill = add('appLayer', `<div class="sentPill">${ic('bolt', 26, 2.4)}Sent to Defra automatically</div>`);

// Tracking ID
const TID = '27GL4KXQM';
const tid = add('tidLayer', `<div id="tid"><div class="lab">Waste Tracking ID</div><div class="code">${[...TID].map((c) => `<span><em>${c}</em></span>`).join('')}</div>
  <div class="saved">${ic('check', 24, 3, '#6be0a6').replace('<svg', '<svg style="display:inline;vertical-align:-4px;margin-right:8px"')}Saved on job RW-24851</div></div>`);
const tidScrim = add('tidLayer', '<div class="abs" style="background:rgba(5,7,10,.84);border-radius:26px"></div>');
tidScrim.remove(); $('tidLayer').prepend(tidScrim);

// Phone and the website
const S = LAY.site;
const phone = add('siteLayer', `<div id="phone"><div id="screen">
  <div id="status"><span>10:15</span><span style="display:flex;gap:6px;align-items:center">${ic('signal', 18, 2.4, '#fff')}${ic('wifi', 18, 2.2, '#fff')}<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="rgba(255,255,255,.5)"/><rect x="2" y="2" width="17" height="9" rx="2" fill="#fff"/><rect x="25" y="4.5" width="1.6" height="4" rx=".8" fill="rgba(255,255,255,.5)"/></svg></span></div>
  <div id="island"></div>
  <div id="web">
    <div class="pg" id="pgHero"><img src="screens/site-hero.webp" style="left:0;top:0;width:393px" alt=""></div>
    <div class="pg" id="pgBook"><img src="screens/site-book.webp" style="left:0;top:0;width:393px" alt="">${FORM_SEQ.map(([, k]) => `<img data-k="${k}" src="screens/${k}.webp" style="left:${FORM.x}px;top:${FORM.y}px;width:${FORM.w}px" alt="">`).join('')}</div>
    <div class="pg" id="pgDone"><img src="screens/site-done.webp" style="left:0;top:0;width:393px" alt=""></div>
    <div class="ripple" id="webTap"><i></i><b></b></div>
  </div>
  <div id="urlBar"><div>${ic('shield', 15, 2.2, '#c8d2dc')}fleetlix.com</div></div>
  <div id="homeBar"></div></div></div>`);
const FIMG = Object.fromEntries([...phone.querySelectorAll('#pgBook img[data-k]')].map((i) => [i.dataset.k, i]));
const DW = FORM.w * S.ds, DH = 112 * S.ds;
const dial = add('siteLayer', `<div id="dial" style="width:${DW}px;height:${DH}px">${FORM_SEQ.map(([, k]) => `<img data-k="${k}" src="screens/${k}.webp" style="width:${DW}px" alt="">`).join('')}
  <img data-k="done" src="screens/site-done.webp" style="width:${393 * S.ds}px;left:${-FORM.x * S.ds}px;top:${-FORM.y * S.ds}px" alt=""></div>`);
const DIMG = Object.fromEntries([...dial.querySelectorAll('img')].map((i) => [i.dataset.k, i]));

// Captions
const CAP = CAPS.map(([a, b, mode, n, tagText, h, s]) => {
  const L = mode === 'site' ? S : LAY;
  const c = add('captions', `<div class="cap" style="width:${L.w}px">
    <div class="stepTag" style="font-size:${FMT === 'v' ? 24 : 19}px">${n ? `<b style="${FMT === 's' ? 'width:38px;height:38px;font-size:20px;border-radius:11px' : ''}">${n}</b>` : ''}<span>${tagText}</span></div>
    <h2 style="font-size:${L.h1}px;margin-top:${FMT === 'v' ? 28 : 18}px">${wordsHTML(h)}</h2><p style="font-size:${L.sub}px">${s}</p></div>`);
  return { a, b, mode, el: c, words: [...c.querySelectorAll('.w > span')], p: c.querySelector('p'), tag: c.querySelector('.stepTag') };
});

// Logo sequence
const MW = LAY.mark, MH = MW * WORDMARK.vbH / WORDMARK.vbW;
const logo = $('logo');
const streaks = add('logo', '<div id="streaks" class="abs"><i class="amberBar"></i><i class="cyanBar"></i></div>');
const halo = add('logo', `<div class="abs" style="width:${MW * 1.5}px;height:${MW * 0.9}px;border-radius:50%;background:radial-gradient(closest-side, rgba(255,138,0,.28), rgba(0,152,199,.18) 55%, transparent);filter:blur(30px)"></div>`);
const mark = add('logo', `<div id="mark" style="width:${MW}px;height:${MH}px"></div>`);
const LET = WORDMARK.letters.map((l, i) => {
  const isL = i === 1 || i === 5;
  const box = el(`<div class="lt" style="left:0;width:${MW}px;height:${MH}px;${isL ? 'overflow:visible' : ''}"><svg viewBox="0 0 ${WORDMARK.vbW} ${WORDMARK.vbH}" width="${MW}" height="${MH}">
    ${isL ? `<path class="stroke" d="${l.d}" fill="none" stroke="${l.c}" stroke-width="14" stroke-linejoin="miter"/>` : ''}<path class="fill" d="${l.d}" fill="${l.c}"/></svg></div>`);
  mark.appendChild(box);
  return { box, isL, fill: box.querySelector('.fill'), stroke: box.querySelector('.stroke'), svg: box.querySelector('svg') };
});
const sheen = add('logo', `<svg id="sheen" viewBox="0 0 ${WORDMARK.vbW} ${WORDMARK.vbH}" width="${MW}" height="${MH}" style="mix-blend-mode:normal">
  <defs><linearGradient id="sg" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="600" y2="400"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  ${WORDMARK.letters.map((l) => `<path d="${l.d}" fill="url(#sg)"/>`).join('')}</svg>`);
const sparks = add('logo', `<div id="sparks" class="abs">${Array.from({ length: 46 }, (_, i) => `<i class="${i % 2 ? 'cyanBar' : 'amberBar'}"></i>`).join('')}</div>`);
const sig = add('logo', `<div id="sig" style="width:${MW * 0.42}px"><i class="amberBar"></i><i class="cyanBar"></i></div>`);
const tagline = add('logo', `<div class="tagline cap" style="font-size:${LAY.tag2}px">${wordsHTML('Ready for <em>1 January.</em>')}</div>`);
const url = add('logo', `<div class="url" style="font-size:${FMT === 'v' ? 36 : 30}px">fleetlix.com<b>/scotland-dwt</b></div>`);
const fine = add('logo', `<div class="fine" style="font-size:${FMT === 'v' ? 22 : 18}px">Listed on Defra’s compatible software list as Fleetlix Ltd.<br>Book your free readiness check before 1 January.</div>`);

// Wipe bars and the packet
const WA = el('<i class="amberBar"></i>'), WC = el('<i class="cyanBar"></i>');
$('wipe').append(WA, WC);
const svg = $('packetSvg'); svg.setAttribute('viewBox', `0 0 ${FW} ${FH}`);
svg.innerHTML = `<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <g filter="url(#glow)"><polyline id="trA" fill="none" stroke="#FF8A00" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline id="trC" fill="none" stroke="#0098C7" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle id="head" r="13" fill="#fff"/></g>`;

// Horizontal centre of each letter in the wordmark's own units, for the opening spread.
const LETTER_CX = [];

/* ── Measurements ──────────────────────────────────────────────────────── */
const M = {};
function measure() {
  const box = (e) => ({ w: e.offsetWidth, h: e.offsetHeight });
  M.kick = box(kick); M.big = BIG.map(box); M.note = box(note); M.revMark = box(revMark); M.ready = box(revReady); M.pill = box(revPill);
  LET.forEach((L, i) => { const b = L.fill.getBBox(); LETTER_CX[i] = b.x + b.width / 2; });
  M.caps = CAP.map((c) => box(c.el)); M.sent = box(sentPill); M.tid = box(tid); M.tag = box(tagline); M.url = box(url); M.fine = box(fine);
  // Fit the hook's big lines to the frame width.
  const maxW = FW - 2 * H.x;
  M.bigK = Math.min(1, ...M.big.map((b) => maxW / b.w));
}

/* ── Helpers ──────────────────────────────────────────────────────────── */
const sp = (s) => `translate(${s[0].toFixed(2)}px,${s[1].toFixed(2)}px)`;
function centre(e, w, h, x, y, s = 1, more = '') { tf(e, `translate(${(x - w * s / 2).toFixed(2)}px,${(y - h * s / 2).toFixed(2)}px) scale(${s.toFixed(4)}) ${more}`); st(e, 'transformOrigin', '0 0'); }
function tap(e, t, at, x, y) {
  const o = win(t, at - 0.22, at + 0.5, 0.15, 0.3);
  show(e, o); if (o <= 0) return;
  tf(e, `translate(${x}px,${y}px)`);
  const k = prog(t, at, at + 0.45, Ease.out3);
  tf(e.children[0], `scale(${(0.4 + k * 1.6).toFixed(3)})`); show(e.children[0], t < at ? 0 : 1 - k);
  tf(e.children[1], `scale(${t < at ? 1 : t < at + 0.12 ? 0.8 : 0.9})`);
}
/** Opacity of each screen in a sequence [[arrives, key], ...] at time t. */
function seqOpacity(seq, t) {
  const o = {};
  seq.forEach(([at, k], i) => {
    const next = seq[i + 1];
    const inK = i === 0 ? 1 : prog(t, at, at + XF, Ease.io2);
    const outK = next ? prog(t, next[0] + XF * 0.6, next[0] + XF * 1.2) : 0;
    o[k] = Math.max(o[k] ?? 0, inK * (1 - outK));
  });
  return o;
}
function placeRing(r, b, o, pad = 5) {
  show(r, o); if (o <= 0) return;
  st(r, 'width', b[2] + pad * 2 + 'px'); st(r, 'height', b[3] + pad * 2 + 'px');
  const k = 1 + (1 - Math.min(1, o * 1.4)) * 0.06;
  tf(r, `translate(${b[0] - pad}px,${b[1] - pad}px) scale(${k.toFixed(3)})`); st(r, 'transformOrigin', '50% 50%');
}
function typeText(e, t, a, b, full, box, area) {
  const on = t > a - 0.25 && t < b + 0.2;
  show(e, on ? 1 : 0); if (!on) return;
  st(e, 'width', box[2] + 'px'); st(e, 'height', box[3] + 'px'); tf(e, `translate(${box[0]}px,${box[1]}px)`);
  const n = t < a ? 0 : t >= b ? full.length : Math.floor(full.length * (t - a) / (b - a));
  const caret = Math.floor(t * 2.6) % 2 === 0 || t < b ? '<span class="caret"></span>' : '';
  const html = full.slice(0, n) + caret;
  if (e.__h !== html) { e.__h = html; e.innerHTML = html; }
  st(e, 'borderColor', 'rgba(34,201,245,.9)'); st(e, 'boxShadow', '0 0 0 3px rgba(34,201,245,.25)');
}
function capOn(t, i) { const c = CAPS[i]; return t > c[0] && t < c[1]; }

/* ── Render ───────────────────────────────────────────────────────────── */
function render(t) {
  tf($('auroraA'), `translate(${FW * 0.45 + Math.sin(t * 0.21) * 160}px,${-FH * 0.2 + Math.cos(t * 0.17) * 100}px)`);
  tf($('auroraC'), `translate(${-FW * 0.45 + Math.cos(t * 0.19) * 180}px,${FH * 0.55 + Math.sin(t * 0.23) * 120}px)`);
  show($('bg'), 1 - prog(t, B.logo - 0.2, B.logo + 0.3) * 0.75);

  /* Hook */
  const hookOn = t < 3.9; show($('hook'), hookOn ? 1 : 0);
  if (hookOn) {
    show(kick, prog(t, B.kick, B.kick + 0.4)); tf(kick, sp([H.x, H.kick])); st(kick, 'letterSpacing', `${lerp(0.5, 0.26, prog(t, B.kick, B.kick + 1.0, Ease.out3)).toFixed(3)}em`);
    let y = H.bigY;
    BIG.forEach((e, i) => {
      const a = prog(t, B.big[i], B.big[i] + 0.55, Ease.out4);
      const k = M.bigK * (i === 2 ? 1 : 1);
      tf(e, `translate(${H.x}px,${y}px) scale(${k.toFixed(4)})`); st(e, 'transformOrigin', '0 0');
      tf(e.querySelector('.in'), `translateY(${((1 - a) * 110).toFixed(2)}%) skewY(${((1 - a) * 5).toFixed(2)}deg)`);
      show(e, Math.min(1, a * 3));
      y += M.big[i].h * k * (i === 1 ? 1.12 : 0.98);
    });
    tf(note, sp([H.x + 2, Math.max(H.note, y + 30)])); show(note, prog(t, B.note, B.note + 0.5) );
    tf(note, `translate(${H.x + 2}px,${(Math.max(H.note, y + 30) + (1 - prog(t, B.note, B.note + 0.6, Ease.out3)) * 20).toFixed(1)}px)`);
    tf($('hook'), `scale(${1 + t * 0.012})`); st($('hook'), 'transformOrigin', '50% 50%');
  }

  /* Reveal: FLEETLIX is ready. */
  const revOn = t > 3.6 && t < B.revealOut[1]; show($('revealLayer'), revOn ? 1 : 0);
  if (revOn) {
    const out = prog(t, B.revealOut[0], B.revealOut[1], Ease.in3);
    const cy = FH / 2 - (FMT === 'v' ? 120 : 110);
    const s = lerp(1.1, 1, prog(t, B.markIn, B.markIn + 2.4, Ease.out2)) * (1 - out * 0.15);
    centre(revMark, M.revMark.w, M.revMark.h, FW / 2, cy - out * 80, s);
    show(revMark, prog(t, B.markIn, B.markIn + 0.3) * (1 - out));
    const paths = revMark.querySelectorAll('path');
    paths.forEach((p, i) => { const a = prog(t, B.markIn + i * 0.04, B.markIn + 0.45 + i * 0.04, Ease.out4); st(p, 'transform', `translateY(${((1 - a) * 60).toFixed(1)}px)`); st(p, 'opacity', a.toFixed(3)); });
    const ry = cy + M.revMark.h / 2 + (FMT === 'v' ? 100 : 80);
    centre(revReady, M.ready.w, M.ready.h, FW / 2, ry - out * 80, 1);
    tf(revReady.querySelector('.in'), `translateY(${((1 - prog(t, B.ready, B.ready + 0.5, Ease.out4)) * 110).toFixed(1)}%)`);
    show(revReady, 1 - out);
    const pk = prog(t, B.pill, B.pill + 0.5, Ease.outBack);
    centre(revPill, M.pill.w, M.pill.h, FW / 2, ry + (FMT === 'v' ? 170 : 130) - out * 80, (0.7 + 0.3 * pk) * (FMT === 'v' ? 1.08 : 0.9));
    show(revPill, Math.min(1, pk * 1.5) * (1 - out));
  }

  /* The app window */
  const appOn = t > B.appIn[0] && t < B.appOut[1]; show($('appLayer'), appOn ? 1 : 0);
  if (appOn) {
    const a = prog(t, B.appIn[0], B.appIn[1], Ease.out4), o = prog(t, B.appOut[0], B.appOut[1], Ease.in3);
    const rx = lerp(18, 0, a) + Math.sin(t * 0.6) * 0.6 + o * 10, ry = lerp(-14, 0, a) + Math.sin(t * 0.45) * 0.8;
    tf(appWin, `translate(${A.x}px,${(A.y + (1 - a) * 260 - o * 140).toFixed(1)}px) perspective(2400px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${(lerp(0.86, 1, a) * lerp(1, 0.9, o)).toFixed(4)})`);
    st(appWin, 'transformOrigin', '50% 50%'); show(appWin, Math.min(1, a * 1.6) * (1 - o));
    // scroll and screens
    const c = kf(t, SCROLL);
    const scroll = Math.max(0, c - VIS / 2);
    tf(sheet, `scale(${APP_K.toFixed(5)}) translateY(${(-scroll).toFixed(2)}px)`);
    const blurK = win(t, B.tid[0], B.appOut[1] + 1, 0.4, 0.1);
    st($('sheetClip'), 'filter', blurK > 0.001 ? `blur(${(blurK * 5).toFixed(2)}px)` : 'none');
    const op = seqOpacity(APP_SEQ, t);
    for (const k of Object.keys(SH)) show(SH[k], op[k] ?? 0);
    // highlights
    const R = RINGS;
    placeRing(R.own, BX.own, win(t, 7.35, 9.25, 0.3, 0.35));
    placeRing(R.site, BX.site, win(t, 9.6, 10.9, 0.3, 0.3));
    placeRing(R.chip, BX.chip, win(t, 13.75, 14.5, 0.25, 0.3), 4);
    placeRing(R.weight, BX.weight, win(t, 14.6, 15.85, 0.3, 0.3), 5);
    placeRing(R.issues, BX.issues, win(t, 16.45, 17.4, 0.25, 0.3), 6);
    placeRing(R.summary, BX.summary, win(t, 19.65, 20.6, 0.25, 0.35), 4);
    placeRing(R.sign, BX.sign, win(t, 20.8, B.tapSign + 0.15, 0.25, 0.15), 4);
    placeRing(R.signed, BX.signed, win(t, B.toFiled + 0.1, 22.7, 0.25, 0.35), 4);
    placeRing(R.sub, BX.sub, win(t, 23.9, 25.0, 0.3, 0.3), 6);
    const wn = win(t, 14.75, 15.85, 0.35, 0.3);
    show(weighNote, wn); tf(weighNote, `translate(${BX.weight[0]}px,${BX.weight[1] + BX.weight[3] + 9 + (1 - Math.min(1, wn * 1.3)) * 10}px)`);
    typeText(typed1, t, B.type1[0], B.type1[1], 'construction', BX.search, false);
    typeText(typed2, t, B.type2[0], B.type2[1], 'Mixed construction and demolition waste', BX.desc, true);
    const taps = [[B.tapOwn, BX.ownBox[0] + 6, BX.ownBox[1] + 8], [B.tapAdd, 72, 587], [B.tapPick, 120, BX.pick[1] + 16], [B.tapAddItem, BX.addItem[0] + 40, BX.addItem[1] + 16], [B.tapSign, BX.sign[0] + 98, BX.sign[1] + 22]];
    const cur = taps.reduce((p, x) => (Math.abs(t - x[0]) < Math.abs(t - p[0]) ? x : p));
    tap(appTap, t, cur[0], cur[1], cur[2]);
    // the five-step rail above the caption
    const railOn = win(t, 6.6, 28.35, 0.4, 0.35);
    show(rail, railOn);
    const segW = (LAY.w - 12 * 4) / 5;
    tf(rail, sp([LAY.x, LAY.rail]));
    [...rail.children].forEach((r, i) => {
      st(r, 'width', segW + 'px');
      const c0 = CAPS[i][0], c1 = (CAPS[i + 1] ?? [28.3])[0];
      tf(r.firstElementChild, `scaleX(${prog(t, c0, c1 - 0.1, Ease.lin).toFixed(4)})`);
    });
    // sent to Defra
    const sk = prog(t, B.sentPill, B.sentPill + 0.5, Ease.outBack), so = prog(t, 24.2, 24.6, Ease.in3);
    centre(sentPill, M.sent.w, M.sent.h, FW / 2, A.y - (FMT === 'v' ? 4 : 0), (0.7 + 0.3 * sk) * (FMT === 'v' ? 1.05 : 0.85));
    show(sentPill, Math.min(1, sk * 1.5) * (1 - so));
  }

  /* Packet: the receipt leaves the signed card for Defra */
  {
    const k = prog(t, B.packet[0], B.packet[1], Ease.io3);
    const on = k > 0 && k < 1;
    show(svg, on ? 1 : 0);
    if (on) {
      const sc = Math.max(0, kf(B.toFiled, SCROLL) - VIS / 2);
      const x0 = A.x + (BX.signed[0] + BX.signed[2] * 0.5) * APP_K, y0 = A.y + A.bar + (BX.signed[1] + 16 - sc) * APP_K;
      const x1 = FW / 2, y1 = A.y - 10;
      const mx = (x0 + x1) / 2 + 260, my = (y0 + y1) / 2;
      const at = (u) => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * my + u * u * y1];
      const pts = (off) => { const out = []; for (let i = 0; i <= 24; i++) { const u = Math.max(0, k - 0.35) + (k - Math.max(0, k - 0.35)) * i / 24; const p = at(u), q = at(Math.min(1, u + 0.01)); const nx = -(q[1] - p[1]), ny = q[0] - p[0], L = Math.hypot(nx, ny) || 1; out.push(`${(p[0] + nx / L * off).toFixed(1)},${(p[1] + ny / L * off).toFixed(1)}`); } return out.join(' '); };
      attr($('trA'), 'points', pts(-6)); attr($('trC'), 'points', pts(6));
      const h = at(k); attr($('head'), 'cx', h[0].toFixed(1)); attr($('head'), 'cy', h[1].toFixed(1));
    }
  }

  /* Tracking ID */
  const tidOn = t > B.tid[0] && t < B.appOut[1]; show($('tidLayer'), tidOn ? 1 : 0);
  if (tidOn) {
    const a = prog(t, B.tid[0], B.tid[1] + 0.2, Ease.out3), o = prog(t, B.tidOut, B.appOut[1], Ease.in3);
    st(tidScrim, 'width', A.w + 'px'); st(tidScrim, 'height', A.h + 'px'); tf(tidScrim, sp([A.x, A.y]));
    show(tidScrim, a * (1 - o));
    const ty = A.y + A.h * (FMT === 'v' ? 0.42 : 0.45);
    centre(tid, M.tid.w, M.tid.h, FW / 2, ty - o * 60, (FMT === 'v' ? 1.18 : 0.86) * lerp(1.06, 1, a));
    show(tid, Math.min(1, a * 1.5) * (1 - o));
    const spans = tid.querySelectorAll('.code span');
    spans.forEach((s, i) => {
      const k = prog(t, B.tid[1] + i * 0.085, B.tid[1] + 0.4 + i * 0.085, Ease.out4);
      tf(s.firstElementChild, `translateY(${((1 - k) * 100).toFixed(1)}%)`);
      const glow = win(t, B.tid[1] + i * 0.085 + 0.2, B.tid[1] + i * 0.085 + 0.8, 0.1, 0.5);
      st(s, 'boxShadow', `0 0 0 1.5px rgba(34,201,245,${(0.45 + glow * 0.5).toFixed(2)}) inset, 0 20px 50px rgba(0,0,0,.5), 0 0 ${(40 + glow * 40).toFixed(0)}px rgba(0,152,199,${(0.25 + glow * 0.4).toFixed(2)})`);
    });
    const sv = tid.querySelector('.saved'); show(sv, prog(t, B.tid[1] + 1.15, B.tid[1] + 1.6)); tf(sv, `translateY(${((1 - prog(t, B.tid[1] + 1.15, B.tid[1] + 1.7, Ease.out3)) * 14).toFixed(1)}px)`);
    tf(tid.querySelector('.lab'), `translateY(${((1 - a) * 14).toFixed(1)}px)`);
  }

  /* The readiness check on the phone */
  const siteOn = t > B.phoneIn[0] && t < B.phoneOut[1]; show($('siteLayer'), siteOn ? 1 : 0);
  if (siteOn) {
    const a = prog(t, B.phoneIn[0], B.phoneIn[1], Ease.out4), o = prog(t, B.phoneOut[0], B.phoneOut[1], Ease.in3);
    const fl = Math.sin(t * 1.2) * 5;
    centre(phone, 421, 880, S.phone[0], S.phone[1] + (1 - a) * FH * 0.7 - o * 120 + fl, S.ps * lerp(1, 0.94, o),
      `perspective(2200px) rotateX(${(lerp(24, 0, a) + o * 8).toFixed(2)}deg) rotateY(${(Math.sin(t * 0.7) * 3 - 3).toFixed(2)}deg) rotateZ(${lerp(-6, 0, a).toFixed(2)}deg)`);
    show(phone, 1 - o);
    const toBook = prog(t, B.toBook, B.toBook + 0.3), toDone = prog(t, B.toDone, B.toDone + 0.3);
    show($('pgHero'), 1 - toBook); show($('pgBook'), toBook * (1 - toDone)); show($('pgDone'), toDone);
    const ws = kf(t, WEB);
    tf($('pgBook'), `translateY(${(-ws).toFixed(1)}px)`);
    tf($('pgDone'), `translateY(${(-kf(t, [[B.toDone, 560], [B.toDone + 1.4, 600, Ease.out3], [41, 615, Ease.lin]])).toFixed(1)}px)`);
    const fo = seqOpacity(FORM_SEQ, t);
    for (const [k, i] of Object.entries(FIMG)) show(i, k === 'site-form0' ? 1 : fo[k] ?? 0);
    // taps, in the page's own coordinates (the web view starts 50px down the screen)
    const webTaps = [[B.tapHero, 196, 482], ...[[B.tapQ[0], 27, 648], [B.tapQ[1], 162, 800], [B.tapQ[2], 120, 908], [B.tapDay, 151, 1164 + 7], [B.tapSlot, 65, 1534], [B.tapConsent, 12, 1748 + 8], [B.tapBook, 151, 1832 + 2]]
      .map(([tt2, x, y]) => [tt2, FORM.x + x, FORM.y + y + 22 - kf(tt2, WEB)])];
    const cur = webTaps.reduce((p, x) => (Math.abs(t - x[0]) < Math.abs(t - p[0]) ? x : p));
    tap($('webTap'), t, cur[0], cur[1], cur[2]);
    // the live score, lifted out of the page
    const dIn = prog(t, 32.3, 32.9, Ease.outBack), dOut = prog(t, B.phoneOut[0] - 0.1, B.phoneOut[1] - 0.1, Ease.in3);
    const pop = win(t, B.toDone + 0.3, B.toDone + 1.3, 0.15, 0.6);
    centre(dial, DW, DH, S.dial[0], S.dial[1] + Math.sin(t * 1.4) * 4, (0.75 + 0.25 * Math.min(dIn, 1.1)) * (1 + pop * 0.06), `rotate(${(FMT === 'v' ? -2.5 : 0) + (1 - Math.min(1, dIn)) * -6}deg)`);
    show(dial, Math.min(1, dIn * 1.5) * (1 - dOut));
    const dop = seqOpacity([...FORM_SEQ, [B.toDone + 0.15, 'done']], t);
    for (const [k, i] of Object.entries(DIMG)) show(i, dop[k] ?? 0);
    st(dial, 'boxShadow', `0 30px 80px rgba(0,0,0,.6), 0 0 0 ${(1 + pop * 2).toFixed(1)}px rgba(255,138,0,${(0.15 + pop * 0.7).toFixed(2)}), 0 0 ${(pop * 50).toFixed(0)}px rgba(255,138,0,${(pop * 0.5).toFixed(2)})`);
  }

  /* Captions */
  CAP.forEach((c, i) => {
    const on = t > c.a - 0.05 && t < c.b + 0.05; show(c.el, on ? 1 : 0);
    if (!on) return;
    const L = c.mode === 'site' ? S : LAY;
    const out = prog(t, c.b - 0.35, c.b, Ease.in2);
    tf(c.el, `translate(${L.x}px,${(L.tag - out * 24).toFixed(1)}px)`);
    c.words.forEach((w, j) => { const a = prog(t, c.a + 0.1 + j * 0.055, c.a + 0.6 + j * 0.055, Ease.out4); tf(w, `translateY(${((1 - a) * 108).toFixed(1)}%)`); });
    const ta = prog(t, c.a, c.a + 0.4, Ease.out3);
    show(c.tag, ta * (1 - out)); tf(c.tag, `translateX(${((1 - ta) * -20).toFixed(1)}px)`);
    show(c.p, prog(t, c.a + 0.45, c.a + 0.9) * (1 - out)); tf(c.p, `translateY(${(1 - prog(t, c.a + 0.45, c.a + 0.95, Ease.out3)) * 16}px)`);
    st(c.el, 'opacity', (1 - out).toFixed(3));
  });

  /* Logo sequence */
  const logoOn = t > B.logo - 0.05; show(logo, logoOn ? 1 : 0);
  if (logoOn) {
    const t0 = B.logo, cy = LAY.markY, x0 = (FW - MW) / 2, y0 = cy - MH / 2;
    // two light streaks race in from opposite edges and cross on the centre line
    const [sa, sc] = streaks.children;
    const k = prog(t, t0, t0 + 0.55, Ease.io3);
    const fade = 1 - prog(t, t0 + 0.5, t0 + 0.8);
    const len = FW * 0.55;
    st(sa, 'width', len + 'px'); st(sc, 'width', len + 'px');
    tf(sa, `translate(${(-len + k * (FW / 2 + len * 0.6)).toFixed(1)}px,${cy - 6}px)`); tf(sc, `translate(${(FW - k * (FW / 2 + len * 0.6)).toFixed(1)}px,${cy + 6}px)`);
    st(sa, 'boxShadow', '0 0 24px 4px rgba(255,138,0,.7)'); st(sc, 'boxShadow', '0 0 24px 4px rgba(0,152,199,.75)');
    show(streaks, fade);
    // halo
    const hk = prog(t, t0 + 0.45, t0 + 1.6, Ease.out3);
    centre(halo, MW * 1.5, MW * 0.9, FW / 2, cy, 0.5 + hk * 0.6); show(halo, hk * (1 - prog(t, DUR - 1, DUR)) * 0.9);
    // letters rise out of a mask; the two Ls draw themselves first, then fill
    tf(mark, sp([x0, y0]));
    const push = lerp(1.06, 1, prog(t, t0 + 0.5, t0 + 4.5, Ease.out2));
    st(mark, 'transform', `translate(${x0}px,${y0}px) scale(${push.toFixed(4)})`); st(mark, 'transformOrigin', '50% 50%');
    // letters start gathered towards the centre and open out to the wordmark's own spacing
    const open = prog(t, t0 + 0.7, t0 + 2.2, Ease.out4);
    const spread = (i) => { const c = LETTER_CX[i] * MW / WORDMARK.vbW; return ((MW / 2 - c) * 0.22 * (1 - open)).toFixed(2); };
    // sparks rise through the frame once the mark lands
    [...sparks.children].forEach((p, i) => {
      const life = 2.6 + rnd(i + 3) * 1.6, born = t0 + 0.55 + rnd(i) * 1.2;
      const u = (t - born) / life;
      if (u <= 0 || u >= 1) { show(p, 0); return; }
      const x = FW / 2 + (rnd(i + 11) - 0.5) * MW * 1.25 + Math.sin(u * 6 + i) * 14;
      const y = cy + 40 + rnd(i + 21) * 90 - u * (180 + rnd(i + 5) * 260);
      tf(p, `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(0.5 + rnd(i + 7) * 0.9).toFixed(2)})`);
      show(p, Math.sin(Math.PI * u) * 0.85); st(p, 'boxShadow', `0 0 12px 2px ${i % 2 ? 'rgba(0,152,199,.8)' : 'rgba(255,138,0,.8)'}`);
    });
    LET.forEach((L, i) => {
      if (L.isL) {
        const len2 = L.__len ?? (L.__len = L.stroke.getTotalLength());
        const dk = prog(t, t0 + 0.42, t0 + 1.05, Ease.io3);
        attr(L.stroke, 'stroke-dasharray', `${len2}`); attr(L.stroke, 'stroke-dashoffset', ((1 - dk) * len2).toFixed(1));
        show(L.stroke, 1 - prog(t, t0 + 1.2, t0 + 1.5));
        show(L.fill, prog(t, t0 + 0.95, t0 + 1.25));
        st(L.svg, 'filter', `drop-shadow(0 0 ${(win(t, t0 + 0.9, t0 + 2.2, 0.2, 1.0) * 22).toFixed(1)}px ${i === 1 ? 'rgba(255,138,0,.85)' : 'rgba(0,152,199,.9)'})`);
        tf(L.box, `translateX(${spread(i)}px)`);
      } else {
        const order = [0, 0, 1, 2, 3, 0, 4, 5][i];
        const a2 = prog(t, t0 + 0.75 + order * 0.06, t0 + 1.3 + order * 0.06, Ease.out4);
        tf(L.svg, `translateY(${((1 - a2) * 100).toFixed(2)}%)`); tf(L.box, `translateX(${spread(i)}px)`);
        st(L.svg, 'filter', a2 < 0.999 ? `blur(${((1 - a2) * 6).toFixed(2)}px)` : 'none');
        show(L.box, Math.min(1, a2 * 2));
      }
    });
    // a sheen sweeps across the finished mark
    const sk = prog(t, t0 + 1.55, t0 + 2.35, Ease.io2);
    centre(sheen, MW, MH, FW / 2, cy, push);
    show(sheen, sk > 0 && sk < 1 ? 1 : 0);
    const gx = lerp(-900, WORDMARK.vbW + 300, sk); attr(sheen.querySelector('#sg'), 'x1', gx.toFixed(0)); attr(sheen.querySelector('#sg'), 'x2', (gx + 600).toFixed(0));
    // the signature bars, tagline, address
    const bars = sig.children, sw = MW * 0.42;
    centre(sig, sw, 20, FW / 2, cy + MH / 2 + (FMT === 'v' ? 64 : 52), 1);
    tf(bars[0], `scaleX(${prog(t, t0 + 1.35, t0 + 1.8, Ease.out4).toFixed(4)})`); tf(bars[1], `scaleX(${prog(t, t0 + 1.45, t0 + 1.9, Ease.out4).toFixed(4)})`);
    const tgY = cy + MH / 2 + (FMT === 'v' ? 160 : 128);
    centre(tagline, M.tag.w, M.tag.h, FW / 2, tgY, 1);
    tagline.querySelectorAll('.w > span').forEach((w, j) => tf(w, `translateY(${((1 - prog(t, t0 + 1.9 + j * 0.08, t0 + 2.45 + j * 0.08, Ease.out4)) * 108).toFixed(1)}%)`));
    centre(url, M.url.w, M.url.h, FW / 2, tgY + (FMT === 'v' ? 100 : 80), 1); show(url, prog(t, t0 + 2.6, t0 + 3.1));
    tf(url, `translate(${(FW - M.url.w) / 2}px,${(tgY + (FMT === 'v' ? 100 : 80) - M.url.h / 2 + (1 - prog(t, t0 + 2.6, t0 + 3.2, Ease.out3)) * 14).toFixed(1)}px)`);
    centre(fine, M.fine.w, M.fine.h, FW / 2, FH - (FMT === 'v' ? 230 : 110), 1); show(fine, prog(t, t0 + 3.1, t0 + 3.7));
  }

  /* Wipes: the double bar */
  const wipe = (a, b) => {
    const k = prog(t, a, b, Ease.io3);
    if (k <= 0 || k >= 1) return false;
    const m = FH * 0.27 + 60, Wb = FW / 2 + m + 40, x = lerp(-Wb - m, FW + Wb + m, k);
    for (const [e, x0, w] of [[WA, x, Wb], [WC, x - Wb, Wb]]) { st(e, 'width', w + 'px'); st(e, 'height', FH + 'px'); tf(e, `translateX(${x0.toFixed(1)}px) skewX(-15deg)`); st(e, 'transformOrigin', '0 100%'); }
    return true;
  };
  show($('wipe'), wipe(B.wipe1[0], B.wipe1[1]) || wipe(B.wipe2[0], B.wipe2[1]) ? 1 : 0);

  st($('flash'), 'opacity', (win(t, B.logo + 0.5, B.logo + 0.95, 0.04, 0.4) * 0.6 + win(t, B.toFiled, B.toFiled + 0.4, 0.04, 0.35) * 0.2 + win(t, B.tid[1], B.tid[1] + 0.5, 0.04, 0.45) * 0.2).toFixed(3));
  st($('frame'), 'filter', t > DUR - 0.6 ? `brightness(${(1 - prog(t, DUR - 0.6, DUR)).toFixed(3)})` : '');
}

/* ── Boot ─────────────────────────────────────────────────────────────── */
let T = 0, playing = false, last = 0;
window.seek = (t) => { T = t; render(t); };
function fit() {
  if (QS.has('render')) return;
  const s = Math.min(innerWidth / FW, (innerHeight - 40) / FH);
  tf(frame, `scale(${s})`);
}
window.filmReady = (async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  measure(); fit(); render(0);
  return true;
})();
addEventListener('resize', fit);
const scrub = $('scrub');
scrub.addEventListener('input', () => { playing = false; window.seek(Number(scrub.value)); $('clock').textContent = T.toFixed(2); });
$('playBtn').addEventListener('click', () => { playing = !playing; last = performance.now(); requestAnimationFrame(loop); });
function loop(now) { if (!playing) return; T = (T + (now - last) / 1000) % DUR; last = now; render(T); scrub.value = T; $('clock').textContent = T.toFixed(2); requestAnimationFrame(loop); }
