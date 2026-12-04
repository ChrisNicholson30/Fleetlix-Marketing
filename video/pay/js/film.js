/* Fleetlix Pay film: the whole timeline.
   One payment, start to finish: the office sends a pay link from the job (the real JobPayPanel), the
   customer pays on their phone (the real pay link email, pay page and card page, live in iframes), and
   the money lands back on the job, which goes to Ready to go. Then the three ways to be paid, and the
   lockup. render(t) draws any moment; nothing depends on the previous frame. */

/* ── Layout per frame ──────────────────────────────────────────────────── */
const LAY = {
  v: { cap: { x: 90, y: 150, w: 900, h1: 80, sub: 32 }, c: [540, 1205], panelW: 900, phone: 1.46,
       hook: { x: 90, y: 520, size: 104, step: 128, big: 136, bigY: 960, days: 1290, daysSize: 36 }, lock: 118, tag: 56,
       paid: [540, 690], receipt: [540, 1330, 0.82], deck: { c: [540, 1230], dx: 300, w: 440, h: 600 }, endY: 830 },
  f: { cap: { x: 80, y: 62, w: 920, h1: 60, sub: 26 }, c: [540, 812], panelW: 700, phone: 1.04,
       hook: { x: 80, y: 250, size: 84, step: 104, big: 108, bigY: 620, days: 900, daysSize: 30 }, lock: 104, tag: 48,
       paid: [540, 450], receipt: [540, 930, 0.6], deck: { c: [540, 850], dx: 310, w: 380, h: 500 }, endY: 560 },
  w: { cap: { x: 140, y: null, w: 700, h1: 76, sub: 30 }, c: [1330, 540], panelW: 640, phone: 1.06,
       hook: { x: 170, y: 190, size: 96, step: 118, big: 124, bigY: 560, days: 860, daysSize: 32 }, lock: 132, tag: 58,
       paid: [1120, 540], receipt: [1640, 540, 0.82], deck: { c: [1340, 560], dx: 330, w: 400, h: 540 }, endY: 450 },
}[FMT];

const P = {                       // the panel captures: 552 css px wide, captured at 3x
  link: { src: 'screens/panel-link.webp', h: 645, btn: [0.5, 1625 / 1935] },
  sent: { src: 'screens/panel-sent.webp', h: 568 },
  paid: { src: 'screens/panel-paid.webp', h: 181 },
  card: { src: 'screens/panel-card.webp', h: 516 },
};
const K = LAY.panelW / 552;       // panel css px → frame px

/* ── Beats (seconds) ───────────────────────────────────────────────────── */
const B = {
  hook: [0.25, 0.75, 1.25, 1.85, 2.15], days: [2.2, 3.15],
  wipe1: [3.25, 4.05], lockIn: 3.7, lockOut: [6.1, 6.7],
  panelIn: [6.4, 7.4], tapSend: 8.7, sent: 8.95, held: 9.15, packet1: [9.95, 11.35], panelOut: [10.0, 10.9],
  phoneIn: [10.7, 11.6], notif: 11.3, tapNotif: 12.1, email: 12.25, tapPay: 13.55, payPage: 13.7, tapCard: 14.85, card: 15.0,
  tapCC: 15.45, cc: [15.55, 16.7], tapExp: 16.78, exp: [16.85, 17.2], tapCvv: 17.27, cvv: [17.33, 17.55], tapSubmit: 17.85, paid: 18.75,
  packet2: [19.4, 20.95], phoneOut: [19.35, 19.95], panelBack: [19.95, 20.8], paidPanel: 21.05, ready: 21.4, receipt: [22.0, 22.7], officeOut: [24.35, 24.95],
  deck: [24.85, 25.35, 25.85], deckOut: [27.55, 28.0], wipe2: [27.5, 28.3], end: 27.95,
};
// Exported for the soundtrack (audio/soundtrack.py keeps its own copy; keep them together).
window.CUES = B;

const CAPS = [
  [6.75, 10.55, 'Send a pay link <em class="c">from the job.</em>', 'Pay before delivery holds the job until it’s paid.'],
  [11.05, 14.8, 'Your customer gets it <em class="c">by email.</em>', 'In your name and colours, with one button to pay.'],
  [14.95, 18.6, 'They pay by card <em>in seconds.</em>', 'Card numbers are tokenised by Blink. Fleetlix never sees or stores them.'],
  [18.75, 20.5, '<em>Paid.</em> Confirmed by Blink.', 'Only a payment Blink confirms counts as paid.'],
  [20.65, 24.45, 'It lands on the job, <em class="c">live.</em>', 'Paid, the job moves to Ready to go for the driver.'],
  [24.85, 27.6, 'Card now. Pay link. <em>Phone order.</em>', 'Every way to get paid, right on the job.'],
];

/* ── Build ─────────────────────────────────────────────────────────────── */
const frame = $('frame');
frame.style.width = FW + 'px'; frame.style.height = FH + 'px';
if (QS.has('render')) document.body.classList.add('render');

const lockupHTML = (size) => `<div class="lockup" style="font-size:${size}px"><div class="tile"><span class="pound">£</span><div class="bars"><i class="amberBar"></i><i class="cyanBar"></i></div></div>
  <div class="words"><div class="nameClip" style="overflow:hidden"><div class="name">Fleetlix Pay</div></div><div class="by">Powered by Blink</div></div></div>`;
const wordsHTML = (html) => html.replace(/<em( class="c")?>(.*?)<\/em>/g, (_, c, inner) => inner.split(' ').map((w) => `<em${c ? '\u00a0class="c"' : ''}>${w}</em>`).join(' '))
  .split(' ').map((w) => `<span class="w"><span>${w.replace('\u00a0', ' ')}</span></span>`).join(' ');

// Hook
const HOOK = ['Job booked.', 'Skip delivered.', 'Invoice sent.'].map((s, i) => {
  const e = el(`<div class="hookLine dim" style="font-size:${LAY.hook.size}px"><span class="clip"><span class="in">${s}</span></span></div>`);
  $('hook').appendChild(e); return e;
});
const BIG = ['Still waiting', 'to be <em>paid.</em>'].map((s) => {
  const e = el(`<div class="hookLine big" style="font-size:${LAY.hook.big}px"><span class="clip"><span class="in">${s}</span></span></div>`);
  $('hook').appendChild(e); return e;
});
const days = el(`<div id="days" style="font-size:${LAY.hook.daysSize}px">Invoice unpaid · Day <b>1</b></div>`);
$('hook').appendChild(days);

// Lockup scene
const lock = el(lockupHTML(LAY.lock)); $('lockLayer').appendChild(lock);
const tag = el(`<div class="tagline" style="font-size:${LAY.tag}px">${wordsHTML('Get paid before the <em>wheels turn.</em>')}</div>`);
tag.classList.add('cap'); $('lockLayer').appendChild(tag);

// Office panel
const panelWrap = el(`<div id="panelWrap" style="width:${LAY.panelW}px"><div id="panelGlow"></div><div id="panel" style="width:${LAY.panelW}px"></div></div>`);
$('officeLayer').appendChild(panelWrap);
const panel = $('panel');
const IMG = {};
for (const k of ['link', 'sent', 'paid']) { IMG[k] = el(`<img src="${P[k].src}" alt="">`); panel.appendChild(IMG[k]); }
const panelTap = el('<div class="ripple"><i></i><b></b></div>'); panel.appendChild(panelTap);
const chipHeld = el(`<div class="chip held">${ic('clock', 26, 2.4)}Held until paid</div>`);
const chipReady = el(`<div class="chip ready">${ic('check', 26, 2.8)}Ready to go</div>`);
$('officeLayer').append(chipHeld, chipReady);
const receipt = el(`<div class="card" style="width:390px;height:866px"><iframe src="pages/receipt.html" style="width:390px;height:866px"></iframe></div>`);
$('officeLayer').appendChild(receipt);

// Phone
const phone = el(`<div id="phone"><div id="screen">
  <div id="status"><span>09:40</span><span style="display:flex;gap:6px;align-items:center">${ic('signal', 18, 2.4, '#fff')}${ic('wifi', 18, 2.2, '#fff')}<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="rgba(255,255,255,.5)"/><rect x="2" y="2" width="17" height="9" rx="2" fill="#fff"/><rect x="25" y="4.5" width="1.6" height="4" rx=".8" fill="rgba(255,255,255,.5)"/></svg></span></div>
  <div id="island"></div>
  <div class="scr" id="lock"><div class="date">Friday 4 December</div><div class="time">09:40</div>
    <div id="notif"><div class="app">R</div><div class="top">Riverside Waste<span>now</span></div><div class="subj">Pay £270.00 to Riverside Waste · job J-24817</div><div class="prev">Hi Priya, Riverside Waste has asked for payment for job J-24817…</div></div></div>
  <div class="scr" id="sEmail"><div id="mailHead"><div class="nav">${ic('back', 18, 2.4)}&nbsp;Inbox</div><div class="subj">Pay £270.00 to Riverside Waste · job J-24817</div>
    <div class="from"><div class="av">R</div><div><div class="who">Riverside Waste</div><div class="to">to me · 09:40</div></div></div></div><iframe src="pages/email.html"></iframe></div>
  <div class="scr" id="sPay"><iframe src="pages/pay-open.html"></iframe></div>
  <div class="scr" id="sCard"><iframe src="pages/card.html"></iframe></div>
  <div class="scr" id="sPaid"><iframe src="pages/card-paid.html"></iframe></div>
  <div class="ripple" id="phoneTap"><i></i><b></b></div>
  <div class="burst" id="burst"></div>
  <div id="homeBar"></div></div></div>`);
$('phoneLayer').appendChild(phone);
for (let i = 0; i < 18; i++) $('burst').appendChild(el(`<i class="${i % 2 ? 'cyanBar' : 'amberBar'}"></i>`));

// Montage: the three ways
const DECK = [
  { label: 'Take card now', n: '1', col: 'var(--amber)', img: P.card, y0: 0 },
  { label: 'Send pay link', n: '2', col: 'var(--ui-cyan)', img: P.link, y0: 18 },
  { label: 'Phone order', n: '3', col: '#fff', page: 'pages/card-office.html', y0: 84, s: 0.92 },
].map((d) => {
  const w = LAY.deck.w, h = LAY.deck.h, head = 76;
  const body = d.img
    ? `<img src="${d.img.src}" style="top:${head - d.y0 * (w / 552)}px">`
    : `<iframe src="${d.page}" style="width:390px;height:844px;left:${(w - 390 * d.s) / 2}px;top:${head - d.y0 * d.s}px;transform:scale(${d.s})"></iframe>`;
  const c = el(`<div class="card" style="width:${w}px;height:${h}px;background:#151b22">${body}
    <div style="position:absolute;left:0;right:0;top:0;height:${head}px;background:#0b1019;border-bottom:1px solid #222b34;display:flex;align-items:center;padding:0 22px;gap:14px;font:700 26px var(--display);color:#fff">
    <span style="display:grid;place-items:center;width:40px;height:40px;border-radius:12px;background:${d.col};color:#111;font:800 20px var(--sans)">${d.n}</span>${d.label}</div></div>`);
  $('montage').appendChild(c); return c;
});

// Captions
const CAP = CAPS.map(([a, b, h, s]) => {
  const c = el(`<div class="cap" style="width:${LAY.cap.w}px"><div class="sig"><i class="amberBar"></i><i class="cyanBar"></i></div>
    <h2 style="font-size:${LAY.cap.h1}px">${wordsHTML(h)}</h2><p style="font-size:${LAY.cap.sub}px">${s}</p></div>`);
  $('captions').appendChild(c); return { a, b, el: c, words: [...c.querySelectorAll('.w > span')], p: c.querySelector('p'), sig: [...c.querySelectorAll('.sig i')] };
});

// End card
const endLock = el(lockupHTML(LAY.lock)); $('endLayer').appendChild(endLock);
const endTag = el(`<div class="tagline cap" style="font-size:${LAY.tag}px">${wordsHTML('Get paid before the <em>wheels turn.</em>')}</div>`); $('endLayer').appendChild(endTag);
const endUrl = el(`<div class="url">fleetlix.com</div>`); $('endLayer').appendChild(endUrl);
const endMark = el(`<div class="abs">${wordmarkSVG(FMT === 'w' ? 34 : 30)}</div>`); $('endLayer').appendChild(endMark);
const endFine = el(`<div class="fine">Fleetlix Pay is powered by Blink Payment.</div>`); $('endLayer').appendChild(endFine);

// Wipe bars and packet
const WA = el('<i class="amberBar"></i>'), WC = el('<i class="cyanBar"></i>');
$('wipe').append(WA, WC);
const svg = $('packetSvg'); svg.setAttribute('viewBox', `0 0 ${FW} ${FH}`);
svg.innerHTML = `<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <g filter="url(#glow)"><polyline id="trA" fill="none" stroke="#FF8A00" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline id="trC" fill="none" stroke="#0098C7" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <circle id="head" r="15" fill="#fff"/></g>`;

/* ── Measurements (after fonts and iframes load) ───────────────────────── */
const M = {};
const doc = (id) => phone.querySelector(`#${id} iframe`).contentDocument;
function measure() {
  const box = (e) => ({ w: e.offsetWidth, h: e.offsetHeight });
  M.lock = box(lock); M.tag = box(tag); M.endLock = box(endLock); M.endTag = box(endTag); M.url = box(endUrl); M.fine = box(endFine); M.mark = box(endMark);
  M.caps = CAP.map((c) => box(c.el)); M.hook = HOOK.map(box); M.big = BIG.map(box); M.days = box(days);
  M.held = box(chipHeld); M.ready = box(chipReady);
  const mh = $('mailHead').offsetHeight;
  const ef = phone.querySelector('#sEmail iframe'); ef.style.top = 47 + mh + 'px'; ef.style.height = 844 - 47 - mh + 'px';
  const r = (d, sel, dy = 47) => { const b = d.querySelector(sel).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2 + dy]; };
  M.emailBtn = r(doc('sEmail'), 'a', 47 + mh);
  M.cardBtn = r(doc('sPay'), '.btn.choice');
  const cd = doc('sCard');
  M.cc = r(cd, '[data-f=cc]'); M.exp = r(cd, '[data-f=exp]'); M.cvv = r(cd, '[data-f=cvv]'); M.submit = r(cd, '#payment .btn');
  M.badge = r(doc('sPaid'), '.badge');
  M.hf = { cc: cd.querySelector('[data-f=cc]'), exp: cd.querySelector('[data-f=exp]'), cvv: cd.querySelector('[data-f=cvv]') };
  M.btn = cd.querySelector('#payment .btn'); M.btnHTML = M.btn.innerHTML;
  M.paidBadge = doc('sPaid').querySelector('.badge');
}

/* ── Helpers ──────────────────────────────────────────────────────────── */
const sp = (s) => `translate(${s[0].toFixed(2)}px,${s[1].toFixed(2)}px)`;
/** Put an element (natural size w×h, origin top-left) centred on (x, y). */
function centre(e, w, h, x, y, s = 1, more = '') { tf(e, `translate(${(x - w * s / 2).toFixed(2)}px,${(y - h * s / 2).toFixed(2)}px) scale(${s.toFixed(4)}) ${more}`); st(e, 'transformOrigin', '0 0'); }
function tap(e, t, at, x, y) {
  const o = win(t, at - 0.22, at + 0.5, 0.15, 0.3);
  show(e, o); if (o <= 0) return;
  tf(e, `translate(${x}px,${y}px)`);
  const ring = e.children[0], dot = e.children[1];
  const k = prog(t, at, at + 0.45, Ease.out3);
  tf(ring, `scale(${(0.4 + k * 1.6).toFixed(3)})`); show(ring, t < at ? 0 : 1 - k);
  tf(dot, `scale(${t < at ? 1 : t < at + 0.12 ? 0.8 : 0.9})`);
}
function typeInto(e, t, a, b, full, caretOn) {
  const n = t < a ? 0 : t >= b ? full.length : Math.floor(full.length * ((t - a) / (b - a)) ** 0.92) ;
  const typed = full.slice(0, n);
  const caret = caretOn && Math.floor(t * 2.4) % 2 === 0 ? '<span style="display:inline-block;width:2px;height:20px;background:#0098C7;vertical-align:-4px;margin-left:1px"></span>' : '';
  const html = (typed || (caretOn ? '' : e.dataset.ph)) + caret;
  if (e.__h !== html) { e.__h = html; e.innerHTML = html; e.classList.toggle('typed', !!typed); }
}
function focusBox(e, on) { const g = e.closest('.blink-form__group-child'); st(g, 'borderColor', on ? '#0098C7' : ''); st(g, 'boxShadow', on ? '0 0 0 3px rgba(0,152,199,.28)' : ''); }
function phonePt(pose, lx, ly) { return [pose.x + (14 + lx - 209) * pose.s, pose.y + (14 + ly - 436) * pose.s]; }

/* ── Poses ────────────────────────────────────────────────────────────── */
function panelPose(t) {
  const [cx, cy] = LAY.c;
  if (t < B.officeOut[0] - 4 && t < 14) {        // first visit
    const a = prog(t, B.panelIn[0], B.panelIn[1], Ease.out4), o = prog(t, B.panelOut[0], B.panelOut[1], Ease.in3);
    return { x: cx, y: cy + (1 - a) * 220 - o * (FMT === 'w' ? 0 : 120), s: lerp(0.72, 1, a) * lerp(1, 0.6, o), rx: lerp(22, 4, a) - (t - 7) * 0.4 + o * 18, ry: lerp(-30, -7, a) + clamp(t - 7.4, 0, 3) * 1.4 + o * 26, op: Math.min(a * 1.4, 1 - o) };
  }
  const a = prog(t, B.panelBack[0], B.panelBack[1], Ease.out4), m = prog(t, B.paidPanel + 0.2, B.paidPanel + 0.9, Ease.io3), o = prog(t, B.officeOut[0], B.officeOut[1], Ease.in3);
  return { x: lerp(cx, LAY.paid[0], m), y: lerp(cy, LAY.paid[1], m) + (1 - a) * 260, s: lerp(0.8, 1, a) * lerp(1, 0.9, o), rx: lerp(-16, 2, a), ry: lerp(20, -4, a) + (t - 21) * 0.6, op: Math.min(a * 1.4, 1 - o) };
}
function phonePose(t) {
  const [cx, cy] = LAY.c;
  const a = prog(t, B.phoneIn[0], B.phoneIn[1], Ease.out4), o = prog(t, B.phoneOut[0], B.phoneOut[1], Ease.in3);
  const float = Math.sin(t * 1.3) * 6;
  return { x: cx + o * (FMT === 'w' ? -60 : 0), y: cy + (1 - a) * FH * 0.75 + o * FH * 0.85 + float, s: LAY.phone, rx: lerp(28, 0, a), ry: Math.sin(t * 0.7) * 4 - 4, rz: lerp(-7, 0, a) + o * 8, op: 1 };
}
function panelHeight(t) {
  const toSent = prog(t, B.sent, B.sent + 0.3), toPaid = prog(t, B.paidPanel, B.paidPanel + 0.35);
  return lerp(lerp(P.link.h, P.sent.h, toSent), P.paid.h, toPaid) * K;
}

/* ── Render ───────────────────────────────────────────────────────────── */
function render(t) {
  // Backdrop drift
  tf($('auroraA'), `translate(${FW * 0.55 + Math.sin(t * 0.21) * 140}px,${-FH * 0.18 + Math.cos(t * 0.17) * 90}px)`);
  tf($('auroraC'), `translate(${-FW * 0.35 + Math.cos(t * 0.19) * 160}px,${FH * 0.55 + Math.sin(t * 0.23) * 100}px)`);
  const pulse = win(t, B.paid - 0.05, B.paid + 1.4, 0.1, 1.2);
  show($('auroraA'), 0.8 + pulse * 0.4);

  /* Hook */
  const hookOn = t < 3.8; show($('hook'), hookOn ? 1 : 0);
  if (hookOn) {
    const H = LAY.hook;
    HOOK.forEach((e, i) => {
      const a = prog(t, B.hook[i], B.hook[i] + 0.45, Ease.out4);
      const dim = prog(t, B.hook[3] - 0.15, B.hook[3] + 0.3);
      tf(e, sp([H.x, H.y + i * H.step])); tf(e.querySelector('.in'), `translateY(${(1 - a) * 110}%)`);
      show(e, Math.min(1, a * 3) * (1 - dim * 0.6));
    });
    BIG.forEach((e, i) => {
      const a = prog(t, B.hook[3 + i], B.hook[3 + i] + 0.5, Ease.out4);
      tf(e, sp([H.x, H.bigY + i * H.big * 1.05 - 40])); tf(e.querySelector('.in'), `translateY(${(1 - a) * 110}%) skewY(${(1 - a) * 6}deg)`);
      show(e, Math.min(1, a * 3));
    });
    const d = prog(t, B.days[0], B.days[1], Ease.in2);
    tf(days, sp([H.x + 4, H.days])); show(days, win(t, B.days[0] - 0.1, 9, 0.25));
    txt(days.querySelector('b'), String(1 + Math.round(d * 33)));
    tf($('hook'), `scale(${1 + t * 0.012})`); st($('hook'), 'transformOrigin', '50% 50%');
  }

  /* Lockup */
  const lockOn = t > 3.6 && t < 6.8; show($('lockLayer'), lockOn ? 1 : 0);
  if (lockOn) {
    const out = prog(t, B.lockOut[0], B.lockOut[1], Ease.in3);
    const ly = FH / 2 - (FMT === 'w' ? 60 : 90);
    centre(lock, M.lock.w, M.lock.h, FW / 2, ly - out * 120, lerp(1.08, 1, prog(t, B.lockIn, B.lockIn + 2.4, Ease.out2)) * (1 - out * 0.25));
    show(lock, 1 - out);
    const tileK = prog(t, B.lockIn, B.lockIn + 0.55, Ease.outBack);
    tf(lock.querySelector('.tile'), `scale(${tileK.toFixed(3)}) rotate(${((1 - tileK) * -14).toFixed(2)}deg)`);
    const bars = lock.querySelectorAll('.tile .bars i');
    tf(bars[0], `scaleX(${prog(t, B.lockIn + 0.3, B.lockIn + 0.6, Ease.out3)})`); tf(bars[1], `scaleX(${prog(t, B.lockIn + 0.38, B.lockIn + 0.68, Ease.out3)})`);
    const n = prog(t, B.lockIn + 0.42, B.lockIn + 0.95, Ease.out4);
    tf(lock.querySelector('.name'), `translateX(${((1 - n) * -105).toFixed(2)}%)`);
    const by = lock.querySelector('.by'); show(by, prog(t, B.lockIn + 0.75, B.lockIn + 1.3)); st(by, 'letterSpacing', `${lerp(0.7, 0.24, prog(t, B.lockIn + 0.75, B.lockIn + 1.5, Ease.out3)).toFixed(3)}em`);
    centre(tag, M.tag.w, M.tag.h, FW / 2, ly + M.lock.h / 2 + (FMT === 'w' ? 90 : 110), 1);
    tag.querySelectorAll('.w > span').forEach((w, i) => { const a = prog(t, B.lockIn + 1.2 + i * 0.07, B.lockIn + 1.7 + i * 0.07, Ease.out4); tf(w, `translateY(${(1 - a) * 105}%)`); });
    show(tag, 1 - out);
  }

  /* Office */
  const officeOn = (t > B.panelIn[0] && t < B.panelOut[1] + 0.05) || (t > B.panelBack[0] && t < B.officeOut[1]);
  show($('officeLayer'), officeOn ? 1 : 0);
  if (officeOn) {
    const p = panelPose(t);
    const h = panelHeight(t);
    const press = t > B.tapSend && t < B.tapSend + 0.18 ? 0.985 : 1;
    tf(panelWrap, `translate(${p.x - LAY.panelW / 2}px,${p.y - h / 2}px)`);
    st(panelWrap, 'height', h + 'px');
    tf(panel, `scale(${(p.s * press).toFixed(4)}) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg)`); st(panel, 'transformOrigin', `50% ${h / 2}px`);
    show(panelWrap, p.op);
    const toSent = prog(t, B.sent, B.sent + 0.3), toPaid = prog(t, B.paidPanel, B.paidPanel + 0.35);
    show(IMG.link, 1 - toSent); show(IMG.sent, toSent * (1 - toPaid)); show(IMG.paid, toPaid);
    show($('panelGlow'), win(t, B.paidPanel, B.paidPanel + 2.2, 0.2, 1.4));
    tap(panelTap, t, B.tapSend, P.link.btn[0] * LAY.panelW, P.link.btn[1] * P.link.h * K);
    // chips: above the panel's top-right corner
    const top = p.y - h * p.s / 2, right = p.x + LAY.panelW * p.s / 2;
    const held = prog(t, B.held, B.held + 0.45, Ease.outBack), morph = prog(t, B.ready, B.ready + 0.35, Ease.io3);
    const cy = top - 46;
    centre(chipHeld, M.held.w, M.held.h, right - M.held.w / 2 - 8, cy, held * (1 - morph * 0.3) * (FMT === 'v' ? 1.2 : 1));
    show(chipHeld, Math.min(held, 1) * (1 - morph) * p.op);
    const rk = prog(t, B.ready, B.ready + 0.5, Ease.outBack);
    centre(chipReady, M.ready.w, M.ready.h, right - M.ready.w / 2 - 8, cy, rk * (FMT === 'v' ? 1.2 : 1));
    show(chipReady, Math.min(rk, 1) * p.op);
    // receipt
    const [rx, ry, rs] = LAY.receipt;
    const ra = prog(t, B.receipt[0], B.receipt[1], Ease.out4), ro = prog(t, B.officeOut[0], B.officeOut[1], Ease.in3);
    centre(receipt, 390, 866, rx, ry + (1 - ra) * 200, rs * lerp(0.9, 1, ra), `rotate(${lerp(8, 2.5, ra) - ro * 4}deg)`);
    show(receipt, Math.min(1, ra * 1.5) * (1 - ro));
  }

  /* Phone */
  const phoneOn = t > B.phoneIn[0] && t < B.phoneOut[1];
  show($('phoneLayer'), phoneOn ? 1 : 0);
  let pp = null;
  if (phoneOn) {
    pp = phonePose(t);
    centre(phone, 418, 872, pp.x, pp.y, pp.s, `perspective(2000px) rotateX(${pp.rx.toFixed(2)}deg) rotateY(${pp.ry.toFixed(2)}deg) rotateZ(${pp.rz.toFixed(2)}deg)`);
    // screens: lock → email (zoom) → pay page (push) → card (push) → paid (fade)
    const toEmail = prog(t, B.email, B.email + 0.4, Ease.out3);
    show($('lock'), 1 - toEmail);
    const na = prog(t, B.notif, B.notif + 0.45, Ease.outBack);
    tf($('notif'), `translateY(${(1 - na) * -60}px) scale(${lerp(0.9, 1, Math.min(na, 1))})`); show($('notif'), Math.min(1, na * 2));
    const push1 = prog(t, B.payPage, B.payPage + 0.42, Ease.io3), push2 = prog(t, B.card, B.card + 0.42, Ease.io3);
    tf($('sEmail'), `translateX(${-push1 * 120}px) scale(${lerp(0.92, 1, toEmail)})`); show($('sEmail'), toEmail * (1 - push1 * 0.6) * (push2 > 0.99 ? 0 : 1));
    tf($('sPay'), `translateX(${(1 - push1) * 390 - push2 * 120}px)`); show($('sPay'), t > B.payPage ? 1 - push2 * 0.6 : 0);
    tf($('sCard'), `translateX(${(1 - push2) * 390}px)`); show($('sCard'), t > B.card ? 1 : 0);
    const toPaid = prog(t, B.paid, B.paid + 0.3);
    show($('sPaid'), toPaid);
    // typing
    typeInto(M.hf.cc, t, B.cc[0], B.cc[1], '4242 4242 4242 4242', t > B.tapCC && t < B.cc[1] + 0.05);
    typeInto(M.hf.exp, t, B.exp[0], B.exp[1], '12 / 28', t > B.tapExp && t < B.exp[1] + 0.05);
    typeInto(M.hf.cvv, t, B.cvv[0], B.cvv[1], '123', t > B.tapCvv && t < B.tapSubmit);
    focusBox(M.hf.cc, t > B.tapCC && t < B.tapExp); focusBox(M.hf.exp, t > B.tapExp && t < B.tapCvv); focusBox(M.hf.cvv, t > B.tapCvv && t < B.tapSubmit);
    const spin = t > B.tapSubmit + 0.1;
    const bh = spin ? `<span class="spin" style="animation:none;transform:rotate(${(t * 420) % 360}deg)"></span>` : M.btnHTML;
    if (M.btn.__h !== bh) { M.btn.__h = bh; M.btn.innerHTML = bh; }
    st(M.btn, 'transform', t > B.tapSubmit && t < B.tapSubmit + 0.15 ? 'scale(.985)' : '');
    const bk = prog(t, B.paid + 0.05, B.paid + 0.5, Ease.outBack);
    st(M.paidBadge, 'transform', `scale(${(0.3 + 0.7 * bk).toFixed(3)})`);
    // taps
    const taps = [[B.tapNotif, 195, 360], [B.tapPay, ...M.emailBtn], [B.tapCard, ...M.cardBtn], [B.tapCC, ...M.cc], [B.tapExp, ...M.exp], [B.tapCvv, ...M.cvv], [B.tapSubmit, ...M.submit]];
    const cur = taps.reduce((c, x) => (Math.abs(t - x[0]) < Math.abs(t - c[0]) ? x : c));
    tap($('phoneTap'), t, cur[0], cur[1], cur[2]);
    // burst from the paid badge
    const bu = prog(t, B.paid + 0.12, B.paid + 0.95, Ease.out3);
    show($('burst'), bu > 0 && bu < 1 ? 1 - bu ** 2 : 0);
    tf($('burst'), sp(M.badge));
    [...$('burst').children].forEach((b, i) => { const ang = i * 20 + rnd(i) * 8; tf(b, `rotate(${ang}deg) translateX(${(30 + bu * (90 + rnd(i + 9) * 60)).toFixed(1)}px) scaleX(${(1 - bu * 0.6).toFixed(3)})`); });
  }

  /* Packets */
  const pk = (a, b, from, to, bend) => {
    const k = prog(t, a, b, Ease.io3);
    if (k <= 0 || k >= 1) return false;
    const [x0, y0] = from, [x1, y1] = to;
    const mx = (x0 + x1) / 2 + (y1 - y0) * bend, my = (y0 + y1) / 2 - (x1 - x0) * bend;
    const at = (u) => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * mx + u * u * x1, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * my + u * u * y1];
    const pts = (off) => { const out = []; for (let i = 0; i <= 24; i++) { const u = Math.max(0, k - 0.32) + (k - Math.max(0, k - 0.32)) * i / 24; const p = at(u), q = at(Math.min(1, u + 0.01)); const nx = -(q[1] - p[1]), ny = q[0] - p[0], L = Math.hypot(nx, ny) || 1; out.push(`${(p[0] + nx / L * off).toFixed(1)},${(p[1] + ny / L * off).toFixed(1)}`); } return out.join(' '); };
    attr($('trA'), 'points', pts(-7)); attr($('trC'), 'points', pts(7));
    const h = at(k); attr($('head'), 'cx', h[0].toFixed(1)); attr($('head'), 'cy', h[1].toFixed(1));
    return true;
  };
  const p1 = panelPose(B.tapSend), h1 = panelHeight(B.tapSend);
  const btnF = [p1.x - LAY.panelW / 2 + P.link.btn[0] * LAY.panelW, p1.y - P.sent.h * K / 2 + P.link.btn[1] * P.link.h * K - 40];
  const ph = phonePose(B.packet1[1]);
  const on1 = pk(B.packet1[0], B.packet1[1], btnF, phonePt({ ...ph, y: LAY.c[1] }, 195, 360), 0.35);
  const pq = phonePose(B.packet2[0]);
  const on2 = pk(B.packet2[0], B.packet2[1], phonePt({ ...pq, y: LAY.c[1] }, M.badge[0], M.badge[1]), [LAY.paid[0], LAY.paid[1] - 20], -0.3);
  show(svg, on1 || on2 ? 1 : 0);

  /* Montage */
  const deckOn = t > B.deck[0] && t < B.deckOut[1];
  show($('montage'), deckOn ? 1 : 0);
  if (deckOn) {
    const D = LAY.deck, out = prog(t, B.deckOut[0], B.deckOut[1], Ease.in3);
    DECK.forEach((c, i) => {
      const a = prog(t, B.deck[i], B.deck[i] + 0.55, Ease.out4);
      const spread = prog(t, B.deck[2] + 0.1, B.deck[2] + 0.7, Ease.io3);
      const fx = [-1, 0, 1][i] * D.dx * spread, rot = [-8, 0, 8][i] * spread + (1 - a) * 14, dy = [26, -10, 26][i] * spread;
      centre(c, D.w, D.h, D.c[0] + fx, D.c[1] + dy + (1 - a) * FH * 0.6 - out * 80, (1 - out * 0.1), `rotate(${rot.toFixed(2)}deg)`);
      show(c, Math.min(1, a * 2) * (1 - out)); st(c, 'zIndex', String(i + 1));
    });
  }

  /* Captions */
  CAP.forEach((c, i) => {
    const on = t > c.a - 0.05 && t < c.b + 0.05; show(c.el, on ? 1 : 0);
    if (!on) return;
    const out = prog(t, c.b - 0.35, c.b, Ease.in2);
    const L = LAY.cap, y = L.y ?? (FH / 2 - M.caps[i].h / 2);
    tf(c.el, `translate(${L.x}px,${(y - out * 30).toFixed(1)}px)`);
    c.words.forEach((w, j) => { const a = prog(t, c.a + j * 0.055, c.a + 0.5 + j * 0.055, Ease.out4); tf(w, `translateY(${((1 - a) * 108).toFixed(1)}%)`); });
    show(c.p, prog(t, c.a + 0.35, c.a + 0.8) * (1 - out)); tf(c.p, `translateY(${(1 - prog(t, c.a + 0.35, c.a + 0.85, Ease.out3)) * 16}px)`);
    c.sig.forEach((b, j) => tf(b, `scaleX(${prog(t, c.a + j * 0.08, c.a + 0.45 + j * 0.08, Ease.out3) * (1 - out)})`));
    st(c.el, 'opacity', (1 - out).toFixed(3));
  });

  /* End */
  const endOn = t > B.end;
  show($('endLayer'), endOn ? 1 : 0);
  if (endOn) {
    const a = (d, l = 0.6, e = Ease.out4) => prog(t, B.end + d, B.end + d + l, e);
    const y = LAY.endY;
    centre(endLock, M.endLock.w, M.endLock.h, FW / 2, y, lerp(1.12, 1, a(0, 3.4, Ease.out2)));
    const tk = a(0.05, 0.55, Ease.outBack);
    tf(endLock.querySelector('.tile'), `scale(${tk.toFixed(3)}) rotate(${((1 - tk) * 12).toFixed(2)}deg)`);
    const bars = endLock.querySelectorAll('.tile .bars i'); tf(bars[0], `scaleX(${a(0.3, 0.3, Ease.out3)})`); tf(bars[1], `scaleX(${a(0.38, 0.3, Ease.out3)})`);
    tf(endLock.querySelector('.name'), `translateX(${((1 - a(0.3, 0.6)) * -105).toFixed(2)}%)`);
    const by = endLock.querySelector('.by'); show(by, a(0.6, 0.5, Ease.io3)); st(by, 'letterSpacing', `${lerp(0.7, 0.24, a(0.6, 0.8, Ease.out3)).toFixed(3)}em`);
    const ty = y + M.endLock.h / 2 + (FMT === 'w' ? 80 : 120);
    centre(endTag, M.endTag.w, M.endTag.h, FW / 2, ty, 1);
    endTag.querySelectorAll('.w > span').forEach((w, i) => tf(w, `translateY(${(1 - a(1.0 + i * 0.07, 0.5)) * 105}%)`));
    centre(endUrl, M.url.w, M.url.h, FW / 2, ty + (FMT === 'w' ? 90 : 120), 1); show(endUrl, a(1.6, 0.5, Ease.io3));
    centre(endMark, M.mark.w, M.mark.h, FW / 2, FH - (FMT === 'w' ? 150 : FMT === 'f' ? 170 : 260), 1); show(endMark, a(2.0, 0.6, Ease.io3));
    centre(endFine, M.fine.w, M.fine.h, FW / 2, FH - (FMT === 'w' ? 90 : FMT === 'f' ? 110 : 190), 1); show(endFine, a(2.2, 0.6, Ease.io3));
  }

  /* Wipes: the Pay signature's double bar */
  const wipe = (a, b) => {
    const k = prog(t, a, b, Ease.io3);
    if (k <= 0 || k >= 1) return false;
    const m = FH * 0.27 + 60, Wb = FW / 2 + m + 40, x = lerp(-Wb - m, FW + Wb + m, k);
    for (const [e, x0, w] of [[WA, x, Wb], [WC, x - Wb, Wb]]) { st(e, 'width', w + 'px'); st(e, 'height', FH + 'px'); tf(e, `translateX(${x0.toFixed(1)}px) skewX(-15deg)`); st(e, 'transformOrigin', '0 100%'); }
    return true;
  };
  show($('wipe'), wipe(B.wipe1[0], B.wipe1[1]) || wipe(B.wipe2[0], B.wipe2[1]) ? 1 : 0);

  st($('flash'), 'opacity', (win(t, B.paid, B.paid + 0.5, 0.04, 0.45) * 0.35 + win(t, B.paidPanel + 0.05, B.paidPanel + 0.5, 0.04, 0.4) * 0.25).toFixed(3));
  st($('frame'), 'filter', t > DUR - 0.5 ? `brightness(${(1 - prog(t, DUR - 0.5, DUR)).toFixed(3)})` : '');
}

/* ── Boot ─────────────────────────────────────────────────────────────── */
let T = 0, playing = false, last = 0;
window.seek = (t) => { T = t; render(t); };
function fit() {
  if (QS.has('render')) return;
  const s = Math.min(innerWidth / FW, (innerHeight - 40) / FH);
  tf(frame, `scale(${s})`); st(frame, 'width', FW + 'px'); st(frame, 'height', FH + 'px');
  st($('viewport'), 'width', '');
}
window.filmReady = (async () => {
  await document.fonts.ready;
  await Promise.all([...document.querySelectorAll('iframe')].map((f) => f.contentDocument?.readyState === 'complete' && f.contentDocument.body?.childElementCount ? null : new Promise((r) => f.addEventListener('load', r, { once: true }))));
  await Promise.all([...document.querySelectorAll('iframe')].map((f) => f.contentDocument.fonts.ready));
  await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
  measure(); fit(); render(0);
  return true;
})();
addEventListener('resize', fit);
const scrub = $('scrub');
scrub.addEventListener('input', () => { playing = false; window.seek(Number(scrub.value)); $('clock').textContent = T.toFixed(2); });
$('playBtn').addEventListener('click', () => { playing = !playing; last = performance.now(); requestAnimationFrame(loop); });
function loop(now) { if (!playing) return; T = (T + (now - last) / 1000) % DUR; last = now; render(T); scrub.value = T; $('clock').textContent = T.toFixed(2); requestAnimationFrame(loop); }
