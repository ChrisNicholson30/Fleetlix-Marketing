/* Fleetlix intro film: the timeline. render(t) draws one frame at film time t.

   0.0  Office: a booking lands, Lix suggests a driver, the office approves
   8.8  Dive into the screen through the job card (amber)
  10.0  Cab: the job arrives on the driver's phone, Start Route
  16.6  Route: turn-by-turn, a low bridge avoided, arrival
  20.9  Site: photo, waste code, swap, signature, the skip is lifted
  26.9  Weighbridge: gross, tare and net from the indicator; transfer note signed
  31.0  The note flies back (cyan) and we pull out of the same job card, now complete
  35.3  The loop: office, driver, site, yard
  37.5  The loop folds into the two Ls of the wordmark; FLEETLIX */

const CAPTIONS = [
  [0.9, 4.4, 'Office', 'Every booking.|One live board.'],
  [4.6, 8.5, 'Office', 'Lix suggests.|You approve.'],
  [11.0, 16.4, 'Driver', 'On the driver’s|phone in seconds.'],
  [17.3, 20.7, 'Route', 'Routes that|know the truck.'],
  [21.6, 26.7, 'On site', 'Proof, captured|as you go.'],
  [27.6, 30.8, 'Weighbridge', 'Weighed, signed|and filed.'],
  [33.3, 35.3, 'Back at base', 'Done. Invoiced.|Closed.'],
];
const PHONE_TAPS = [[11.45, 196, 348], [14.55, 196, 349], [16.3, 196, 788], [20.62, 196, 776], [21.68, 196, 218], [22.45, 196, 738], [23.9, 331, 410], [24.28, 196, 506], [25.65, 196, 770], [26.38, 196, 782]];
const STEP_OK = [22.95, 23.62, 24.05, 26.02];
const CHIP_STAGE = [960 - 732 + 12 + (SCHED.left + jobX(NEW_JOB.start) + NEW_JOB_W / 2), 540 - 462 + 12 + (SCHED.top + LANE_TOP(0) + 10 + 26)];
const ZOOM = 30;
const NAV_TEXT = ['Turn left onto Kelvin Road', 'Turn right onto Linden Park', 'Calder Homes site on the right'];
const NAV_ICON = ['turnL', 'turnR', 'pin'];

const R = {};          // element refs
let APPROVE = [0, 0];  // approve button centre, display-screen coords
let NAV_LEN = 1, NAV_AT = [];
const MINI = [];

/* ── Init ──────────────────────────────────────────────────────────────── */
function layoutPos(node, stop) {
  let x = 0, y = 0;
  while (node && node !== stop) { x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent; }
  return [x, y];
}

function init() {
  $('defs').innerHTML = sharedDefs();
  buildOffice(); buildPhone(); buildCab(); buildSite(); buildYard(); buildWtn(); buildRingAndEnd(); buildStreaks(); buildCaptions(); buildGrain();
  [
    'bg', 'auroraA', 'auroraC', 'office', 'officeCam', 'displayWrap', 'sheen', 'cursor', 'dTap', 'newJob', 'newJobDone', 'jobPulse', 'lixPop', 'approveBtn', 'laneSam', 'uaCount',
    'kJobs', 'kJobsSub', 'kDrv', 'kAttn', 'kDone', 'kDoneBar', 'nowLine', 'toastA', 'toastB', 'toastC', 'toastD',
    'cab', 'cabSvg', 'cabWorld', 'cabFront', 'site', 'siteCam', 'sTruck', 'sArmG', 'sRamC', 'sRamR', 'sSkip', 'sCh1', 'sCh2', 'sBeacon', 'craneLight', 'sW0', 'sW1', 'sW2',
    'yard', 'yTruckWrap', 'yTruck', 'yW0', 'yW1', 'yW2', 'yBeacon', 'bGross', 'bNet', 'bTareWrap', 'bNetWrap', 'stable', 'board',
    'phone', 'sbTime', 'scrLock', 'notif', 'notifGlow', 'scrRun', 'runNew', 'scrJob', 'jobSheet', 'jobRoute', 'startRoute',
    'scrNav', 'navMap', 'navPuck', 'navRoute', 'navRouteGlow', 'navDone', 'navInstr', 'navDist', 'navRoad', 'navTurnIc', 'navRestrict', 'navEta', 'navMeta', 'navArrive', 'startJob', 'navDestPulse',
    'scrSteps', 'onSite', 'stepCount', 'stThumb', 'stCode', 'stToggle', 'stSig', 'completeBtn', 'scrCam', 'shutter', 'camFlash', 'scrSign', 'signSheet', 'sigPath', 'confirmSig',
    'scrDone', 'doneRing', 'doneTick', 'pTap', 'pTapRing',
    'wtnLayer', 'wtn', 'stamp', 'packetLayer', 'packet', 'streaks', 'ring', 'ringText', 'endSvgWrap', 'bandA', 'bandC', 'bandGlowA', 'bandGlowC', 'comet', 'flA', 'flC', 'bloomE',
    'lt0', 'lt1', 'lt2', 'lt3', 'lt4', 'lt5', 'lt6', 'lt7', 'sweep', 'tagline', 'url', 'capScrim', 'wipe', 'wipe2', 'flash', 'grain', 'hb1s', 'hb2s', 'hb3s',
  ].forEach((id) => { R[id] = $(id); if (!R[id]) console.warn('missing #' + id); });
  for (let i = 0; i < 4; i++) { R['ok' + i] = $('ok' + i); R['node' + i] = $('node' + i); R['nodeL' + i] = $('nodeL' + i); }
  for (let i = 0; i < 6; i++) R['tr' + i] = $('tr' + i);
  R.wf = Array.from(document.querySelectorAll('#wtn .wf'));
  R.officeCam.style.perspective = '2600px';
  R.officeCam.style.perspectiveOrigin = '960px 500px';
  R.lixPop.style.left = '470px'; R.lixPop.style.top = '150px';
  R.newJob.style.left = jobX(NEW_JOB.start) + 'px';
  R.newJob.style.width = NEW_JOB_W + 'px';
  R.displayWrap.style.transformOrigin = '732px 462px';

  const a = layoutPos(R.approveBtn, $('dspScreen'));
  APPROVE = [a[0] + R.approveBtn.offsetWidth / 2, a[1] + R.approveBtn.offsetHeight / 2];

  NAV_LEN = R.navRoute.getTotalLength();
  NAV_AT = [367, 651, NAV_LEN];
  [R.navRoute, R.navRouteGlow].forEach((p) => { p.style.strokeDasharray = `${NAV_LEN} ${NAV_LEN}`; });
  [R.jobRoute, R.sigPath, R.doneRing, R.doneTick].forEach((p) => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1 1'; });
  for (let i = 0; i < 5; i++) { const p = $('mp' + i); MINI.push({ p, len: p.getTotalLength(), dot: $('md' + i) }); }

  // The yard truck arrives already loaded: arm stowed, skip on the bed.
  const yArm = $('yArmG'); yArm.setAttribute('transform', `translate(${PIVOT[0]} ${PIVOT[1]}) rotate(${PHI_STOW})`);
  const tip = armTip(PHI_STOW);
  $('ySkip').setAttribute('transform', `translate(${tip[0].toFixed(1)} ${(tip[1] + CHAIN).toFixed(1)})`);
  setRam('y', PHI_STOW);
}

function buildCaptions() {
  $('captions').innerHTML = CAPTIONS.map(([, , eb, h], i) => {
    const lines = h.split('|').map((line) => line.split(' ').map((w) => `<span class="w"><span>${w}</span></span>`).join(' '));
    return `<div class="cap" id="cap${i}"><div class="eb"><i></i><span>${eb}</span></div><h2>${lines.join('<br>')}</h2></div>`;
  }).join('');
  R.caps = CAPTIONS.map((_, i) => {
    const c = $('cap' + i);
    return { el: c, line: c.querySelector('.eb i'), ebText: c.querySelector('.eb span'), words: Array.from(c.querySelectorAll('.w > span')) };
  });
}

function buildGrain() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), img = g.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.floor(rnd(i * 0.37) * 255); img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  $('grain').style.backgroundImage = `url(${c.toDataURL()})`;
}

const armTip = (phi) => { const a = phi * Math.PI / 180; return [PIVOT[0] + ARM * Math.cos(a), PIVOT[1] + ARM * Math.sin(a)]; };
function setRam(p, phi) {
  const a = phi * Math.PI / 180, base = [470, -98], pt = [PIVOT[0] + 105 * Math.cos(a), PIVOT[1] + 105 * Math.sin(a)];
  const mid = [lerp(base[0], pt[0], 0.58), lerp(base[1], pt[1], 0.58)], mid2 = [lerp(base[0], pt[0], 0.45), lerp(base[1], pt[1], 0.45)];
  const c = $(p + 'RamC'), r = $(p + 'RamR');
  attr(c, 'x1', base[0]); attr(c, 'y1', base[1]); attr(c, 'x2', mid[0].toFixed(1)); attr(c, 'y2', mid[1].toFixed(1));
  attr(r, 'x1', mid2[0].toFixed(1)); attr(r, 'y1', mid2[1].toFixed(1)); attr(r, 'x2', pt[0].toFixed(1)); attr(r, 'y2', pt[1].toFixed(1));
}

/* ── Office ────────────────────────────────────────────────────────────── */
function officePose(t) {
  if (t < 20) return kf(t, [[0, [1210, 650, 0.68, -28, 14]], [1.8, [1150, 532, 0.78, -18, 6], Ease.outExpo], [7.9, [1132, 528, 0.81, -15, 5], Ease.sine], [8.85, [960, 540, 1, 0, 0], Ease.io3]]);
  return kf(t, [[33.35, [960, 540, 1, 0, 0]], [34.35, [1150, 532, 0.78, -18, 6], Ease.io3], [35.3, [1140, 530, 0.8, -16, 5], Ease.sine], [35.95, [960, 280, 0.07, 0, 0], Ease.in3]]);
}
function officeZoom(t) {
  if (t < 20) return Math.pow(ZOOM, prog(t, 8.75, 9.98, Ease.in3));
  return Math.pow(ZOOM, 1 - prog(t, 32.1, 33.45, Ease.out4));
}

function renderOffice(t) {
  const vis = (t < 10.02) || (t >= 32.08 && t < 35.97);
  if (!vis) { show(R.office, 0); return; }
  const fadeIn = prog(t, 0, 1.0, Ease.out2), fadeOut = 1 - prog(t, 35.7, 35.95, Ease.in2);
  show(R.office, Math.min(fadeIn, fadeOut));

  const [cx, cy, s, ry, rx] = officePose(t);
  tf(R.displayWrap, `translate3d(${f2(cx - 732)}px,${f2(cy - 462)}px,0) rotateY(${f2(ry)}deg) rotateX(${f2(rx)}deg) scale(${s.toFixed(4)})`);
  const blur = t < 1.2 ? 10 * (1 - prog(t, 0, 1.2, Ease.out3)) : 0;
  st(R.displayWrap, 'filter', blur > 0.05 ? `blur(${f2(blur)}px)` : 'none');

  const z = officeZoom(t), f = (z - 1) / (ZOOM - 1);
  st(R.officeCam, 'transformOrigin', `${CHIP_STAGE[0]}px ${CHIP_STAGE[1]}px`);
  tf(R.officeCam, `translate(${f2((960 - CHIP_STAGE[0]) * f)}px,${f2((540 - CHIP_STAGE[1]) * f)}px) scale(${z.toFixed(4)})`);

  // KPIs
  const k = prog(t, 0.4, 1.6, Ease.out3);
  txt(R.kJobs, String(t < 2.05 ? Math.round(46 * k) : 47));
  txt(R.kJobsSub, t < 2.05 ? '+6 on last Thursday' : '+7 on last Thursday');
  txt(R.kDrv, String(Math.round(12 * k)));
  txt(R.kAttn, String(Math.round(2 * k)));
  const back = prog(t, 33.55, 33.9, Ease.out3);
  txt(R.kDone, String(t < 33.55 ? Math.round(31 * k) : 32));
  st(R.kDoneBar, 'width', `${f2(67 * k + 3 * back)}%`);

  const nowH = t < 20 ? 10.9667 + t * 0.0006 : 11.733;
  st(R.nowLine, 'left', `${f2(jobX(nowH))}px`);
  attr(R.nowLine, 'data-t', t < 20 ? '10:58' : '11:44');

  // Toasts
  const toast = (el, a, b) => {
    const o = win(t, a, b, 0.25, 0.3);
    show(el, o);
    if (o > 0) tf(el, `translateX(${f2((1 - prog(t, a, a + 0.45, Ease.outExpo)) * 420)}px)`);
  };
  toast(R.toastA, 1.7, 3.95); toast(R.toastB, 5.15, 8.7); toast(R.toastC, 33.55, 35.95); toast(R.toastD, 33.95, 35.95);

  // The new booking
  const appear = prog(t, 2.0, 2.5, Ease.outBack), fly = prog(t, 4.4, 5.05, Ease.io3), bump = Math.sin(Math.PI * fly);
  show(R.newJob, prog(t, 2.0, 2.2, Ease.out2));
  st(R.newJob, 'top', `${f2(lerp(98, LANE_TOP(0) + 10, fly))}px`);
  st(R.newJob, 'height', `${f2(lerp(44, 52, fly))}px`);
  tf(R.newJob, `scale(${(lerp(0.6, 1, appear) + 0.1 * bump).toFixed(4)})`);
  st(R.newJob, 'boxShadow', bump > 0.01 ? `0 ${f2(24 * bump)}px ${f2(44 * bump)}px rgba(0,0,0,${f2(0.55 * bump)})` : 'none');
  show(R.newJob.querySelector('.badge'), 1 - prog(t, 4.9, 5.1));
  show(R.newJobDone, t >= 31 ? 1 : 0);
  if (t > 2.2 && t < 4.4) {
    const ph = ((t - 2.2) % 1.1) / 1.1;
    show(R.jobPulse, (1 - ph) * 0.8); tf(R.jobPulse, `scale(${f2(1 + 0.18 * ph)})`);
  } else show(R.jobPulse, 0);
  txt(R.uaCount, t >= 2.0 && t < 5.0 ? '1 job' : '0 jobs');
  const flash = win(t, 4.95, 6.2, 0.15, 0.9);
  st(R.laneSam, 'background', `rgba(255,176,46,${(0.018 + 0.1 * flash).toFixed(3)})`);

  // Lix suggestion
  const lp = prog(t, 2.7, 3.15, Ease.outExpo), lq = prog(t, 4.35, 4.6, Ease.in2);
  show(R.lixPop, lp * (1 - lq));
  tf(R.lixPop, `translateY(${f2((1 - lp) * 14 - lq * 8)}px) scale(${(0.97 + 0.03 * lp).toFixed(4)})`);
  const hover = t > 3.85 && t < 4.5, press = win(t, 4.18, 4.4, 0.06, 0.12);
  st(R.approveBtn, 'filter', hover ? 'brightness(1.12)' : 'none');
  tf(R.approveBtn, `scale(${(1 - 0.05 * press).toFixed(4)})`);

  // Cursor
  const A = [APPROVE[0] + 4, APPROVE[1] + 4];
  const cp = kf(t, [[2.3, [1480, 990]], [3.3, [880, 720], Ease.io3], [3.9, A, Ease.io3], [4.45, A], [5.5, [990, 770], Ease.io3]]);
  show(R.cursor, win(t, 2.3, 8.4, 0.3, 0.4));
  tf(R.cursor, `translate(${f2(cp[0] - 5)}px,${f2(cp[1] - 3.5)}px) scale(${(1 - 0.16 * press).toFixed(4)})`);
  const rp = prog(t, 4.26, 4.8, Ease.out3);
  show(R.dTap, t > 4.26 && t < 4.8 ? (1 - rp) * 0.85 : 0);
  st(R.dTap, 'left', `${APPROVE[0]}px`); st(R.dTap, 'top', `${APPROVE[1]}px`);
  tf(R.dTap, `scale(${f2(0.3 + 1.3 * rp)})`);

  // Live map
  MINI.forEach((m, i) => {
    const d = ((t * (14 + i * 3) + i * 97) % m.len);
    const pt = m.p.getPointAtLength(d);
    attr(m.dot, 'transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
  });

  const sh = Math.max(prog(t, 0.9, 2.8, Ease.io2), t > 20 ? prog(t, 33.6, 35.0, Ease.io2) : 0);
  st(R.sheen, 'backgroundPosition', `${f2(100 - 100 * (sh % 1 === 0 && sh > 0 ? 1 : sh))}% 0`);
}

/* ── Cab ───────────────────────────────────────────────────────────────── */
function cabCam(t) {
  const push = prog(t, 16.45, 17.35, Ease.io4);
  return { s: 1 + 0.16 * push, dx: -30 * push, dy: 70 * push, push };
}
function roadDist(t) {
  if (t < 19.9) return 24 * t;
  const tau = Math.min(t - 19.9, 0.5);
  return 24 * 19.9 + 24 * (tau - tau * tau);
}
function renderCab(t) {
  const vis = t >= 9.9 && t < 21.35;
  show(R.cab, vis ? 1 : 0); show(R.cabFront, vis ? 1 : 0);
  if (!vis) return;
  const turn = kf(t, [[17.85, 0], [18.25, -0.6, Ease.io2], [18.5, 0, Ease.io2], [18.72, 0.5, Ease.io2], [19.0, 0, Ease.io2], [19.25, 0.42, Ease.io2], [19.65, 0, Ease.io2]]);
  updateRoad(roadDist(t), turn);
  const bob = Math.sin(t * 8.3) * 1.6 + Math.sin(t * 21.7) * 0.6;
  attr(R.cabWorld, 'transform', `translate(0 ${bob.toFixed(2)})`);
  const c = cabCam(t), wp = prog(t, 20.85, 21.3, Ease.lin), wx = -1920 * Ease.io3(wp);
  const T = `translate(${f2(wx + c.dx)}px,${f2(c.dy)}px) scale(${c.s.toFixed(4)})`;
  st(R.cab, 'transformOrigin', '1430px 470px'); st(R.cabFront, 'transformOrigin', '1430px 470px');
  tf(R.cab, T); tf(R.cabFront, T);
  const sd = 90 * Math.sin(Math.PI * wp);
  attr(R.hb1s, 'stdDeviation', `${sd.toFixed(1)} 0`);
  const dim = c.push;
  const filters = [];
  if (sd > 0.5) filters.push('url(#hb1)');
  if (dim > 0.01) filters.push(`blur(${f2(2 * dim)}px)`, `brightness(${(1 - 0.28 * dim).toFixed(3)})`);
  st(R.cab, 'filter', filters.length ? filters.join(' ') : 'none');
  st(R.cabFront, 'filter', sd > 0.5 ? 'url(#hb1)' : 'none');
}

/* ── Site ──────────────────────────────────────────────────────────────── */
const SITE_TX = 300;
const sitePhi = (t) => kf(t, [[22.45, PHI_STOW], [23.35, PHI_REACH, Ease.io3], [23.8, PHI_REACH], [25.55, PHI_STOW, Ease.io3]]);
function renderSite(t) {
  const vis = t >= 20.8 && t < 27.4;
  show(R.site, vis ? 1 : 0);
  if (!vis) return;
  const pin = prog(t, 20.85, 21.3, Ease.lin), pout = prog(t, 26.9, 27.35, Ease.lin);
  tf(R.site, `translateX(${f2(1920 * (1 - Ease.io3(pin)) - 1920 * Ease.io3(pout))}px)`);
  const sd = 90 * (Math.sin(Math.PI * pin) + Math.sin(Math.PI * pout));
  attr(R.hb2s, 'stdDeviation', `${sd.toFixed(1)} 0`);
  st(R.site, 'filter', sd > 0.5 ? 'url(#hb2)' : 'none');
  const z = 1 + 0.035 * prog(t, 21, 27.3, Ease.lin);
  attr(R.siteCam, 'transform', `translate(${f2(700 * (1 - z))} ${f2(760 * (1 - z))}) scale(${z.toFixed(4)})`);

  const tx = kf(t, [[21.0, -780], [22.3, SITE_TX, Ease.out3]]);
  const since = t - 22.3, bob = since > 0 ? 3.2 * Math.exp(-since * 5) * Math.sin(since * 17) : 0;
  attr(R.sTruck, 'transform', `translate(${f2(tx)} ${f2(GROUND + bob)})`);
  const deg = ((tx + 780) / 40) * 57.2958;
  ['sW0', 'sW1', 'sW2'].forEach((w) => attr(R[w], 'transform', `rotate(${deg.toFixed(1)})`));

  const phi = sitePhi(t);
  attr(R.sArmG, 'transform', `translate(${PIVOT[0]} ${PIVOT[1]}) rotate(${phi.toFixed(2)})`);
  setRam('s', phi);
  const tip = armTip(phi);
  let sx, sy, rot = 0;
  if (t < 23.8) { const r = armTip(PHI_REACH); sx = SITE_TX + r[0]; sy = GROUND + r[1] + CHAIN; }
  else {
    sx = tx + tip[0]; sy = GROUND + bob + tip[1] + CHAIN;
    const vel = (sitePhi(t + 0.02) - sitePhi(t - 0.02)) / 0.04;
    rot = clamp(vel * 0.05, -8, 8);
  }
  attr(R.sSkip, 'transform', `translate(${f2(sx)} ${f2(sy)}) rotate(${rot.toFixed(2)})`);
  const co = prog(t, 23.35, 23.55);
  const tw = [tx + tip[0], GROUND + bob + tip[1]], ra = rot * Math.PI / 180;
  [[-112, 16, R.sCh1], [112, 16, R.sCh2]].forEach(([lx, ly, ch]) => {
    const wx = sx + lx * Math.cos(ra) - ly * Math.sin(ra), wy = sy + lx * Math.sin(ra) + ly * Math.cos(ra);
    attr(ch, 'x1', f2(tw[0])); attr(ch, 'y1', f2(tw[1])); attr(ch, 'x2', f2(wx)); attr(ch, 'y2', f2(wy));
    attr(ch, 'opacity', co.toFixed(3));
  });
  attr(R.sBeacon, 'opacity', (t > 21.2 ? 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * Math.PI * 3.2)), 2) : 0.2).toFixed(3));
  attr(R.craneLight, 'opacity', (Math.sin(t * 4) > 0.5 ? 1 : 0.25).toFixed(2));
}

/* ── Yard ──────────────────────────────────────────────────────────────── */
function renderYard(t) {
  const vis = t >= 26.85 && t < 31.75;
  show(R.yard, vis ? Math.min(1, 1 - prog(t, 31.1, 31.7, Ease.io2)) : 0);
  if (!vis) return;
  const pin = prog(t, 26.9, 27.35, Ease.lin);
  tf(R.yard, `translateX(${f2(1920 * (1 - Ease.io3(pin)))}px)`);
  const sd = 90 * Math.sin(Math.PI * pin);
  attr(R.hb3s, 'stdDeviation', `${sd.toFixed(1)} 0`);
  st(R.yard, 'filter', sd > 0.5 ? 'url(#hb3)' : 'none');

  const tx = kf(t, [[27.1, 1980], [28.3, 320, Ease.out3]]);
  const since = t - 28.3, bob = since > 0 ? 3.2 * Math.exp(-since * 5) * Math.sin(since * 17) : 0;
  attr(R.yTruck, 'transform', `translate(${f2(tx)} ${f2(GROUND + bob)})`);
  const deg = -((1980 - tx) / 40) * 57.2958;
  ['yW0', 'yW1', 'yW2'].forEach((w) => attr(R[w], 'transform', `rotate(${deg.toFixed(1)})`));
  attr(R.yBeacon, 'opacity', (0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * Math.PI * 3.2)), 2)).toFixed(3));

  const g = 18420 * prog(t, 28.35, 29.15, Ease.out3);
  txt(R.bGross, fmt(Math.round(g / 20) * 20));
  const stable = t >= 29.2;
  if (R.stable.__state !== stable) {
    R.stable.__state = stable;
    R.stable.innerHTML = stable ? '<span class="livedot" style="background:var(--ui-green)"></span>Stable' : '<span class="livedot" style="background:#6f7d8c;box-shadow:none"></span>Motion';
    R.stable.style.background = stable ? 'rgba(53,224,141,.14)' : '#151b22';
    R.stable.style.color = stable ? 'var(--ui-green)' : '#93a1b0';
  }
  const tp = prog(t, 29.3, 29.65, Ease.out3);
  show(R.bTareWrap, tp); tf(R.bTareWrap, `translateY(${f2((1 - tp) * 12)}px)`);
  const np = prog(t, 29.5, 29.85, Ease.out3);
  show(R.bNetWrap, np); tf(R.bNetWrap, `translateY(${f2((1 - np) * 12)}px)`);
  txt(R.bNet, fmt(Math.round(7360 * prog(t, 29.55, 30.05, Ease.out3) / 20) * 20));
}

/* ── Transfer note and the packet that carries it home ─────────────────── */
const PKT = { a: [1468, 510], b: [1660, 60], c: [1080, 20], d: [960, 540] };
function bez(u) {
  const m = 1 - u;
  return [0, 1].map((k) => m * m * m * PKT.a[k] + 3 * m * m * u * PKT.b[k] + 3 * m * u * u * PKT.c[k] + u * u * u * PKT.d[k]);
}
function renderWtn(t) {
  const vis = t >= 29.85 && t < 31.3;
  show(R.wtnLayer, vis ? 1 : 0);
  if (!vis) return;
  const p = prog(t, 29.85, 30.5, Ease.outExpo), c = prog(t, 30.95, 31.25, Ease.in3);
  show(R.wtn, prog(t, 29.85, 30.05) * (1 - prog(t, 31.1, 31.25)));
  tf(R.wtn, `translateY(${f2((1 - p) * 460)}px) rotate(${f2((1 - p) * -5)}deg) scale(${(1 - 0.86 * c).toFixed(4)})`);
  R.wf.forEach((el, i) => { const q = prog(t, 30.05 + i * 0.05, 30.4 + i * 0.05, Ease.out3); show(el, q); tf(el, `translateY(${f2((1 - q) * 10)}px)`); });
  const sp = prog(t, 30.55, 30.82, Ease.outBack);
  show(R.stamp, prog(t, 30.55, 30.62));
  tf(R.stamp, `rotate(-8deg) scale(${(1.8 - 0.8 * sp).toFixed(4)})`);
}
function renderPacket(t) {
  const vis = t >= 31.1 && t < 31.95;
  show(R.packetLayer, vis ? 1 : 0);
  if (!vis) return;
  const up = (tt) => prog(tt, 31.15, 31.87, Ease.io3);
  const pos = bez(up(t)), sc = lerp(0.4, 1, prog(t, 31.1, 31.3, Ease.out3));
  tf(R.packet, `translate(${f2(pos[0])}px,${f2(pos[1])}px) scale(${sc.toFixed(3)})`);
  for (let k = 0; k < 6; k++) {
    const q = bez(up(t - (k + 1) * 0.028));
    show(R['tr' + k], t > 31.18 ? 0.32 * (1 - k / 6) : 0);
    tf(R['tr' + k], `translate(${f2(q[0])}px,${f2(q[1])}px) scale(${(sc * (0.92 - k * 0.1)).toFixed(3)})`);
  }
}

/* ── Phone ─────────────────────────────────────────────────────────────── */
function phonePose(t) {
  const c = cabCam(t);
  let cx = 1430 + c.dx, cy = 470 + c.dy, s = 0.9 * c.s, r = 0;
  const w1 = prog(t, 20.85, 21.3, Ease.io3);
  cx = lerp(cx, 1560, w1); cy = lerp(cy, 528 + Math.sin(t * 1.3) * 6, w1); s = lerp(s, 0.88, w1);
  r = lerp(0, -1.5 + Math.sin(t * 0.9) * 0.6, w1);
  const w2 = prog(t, 26.9, 27.35, Ease.in3);
  cx = lerp(cx, 2440, w2); r = lerp(r, 12, w2);
  return { cx, cy, s, r };
}
function notifRect(t) {
  const { cx, cy, s } = phonePose(t);
  return { x: cx + (26 - 208.5) * s, y: cy + (312 - 438) * s, w: 365 * s, h: 96 * s, r: 24 * s };
}
const press = (t, at) => 1 - 0.035 * win(t, at - 0.08, at + 0.16, 0.06, 0.12);

function renderPhone(t) {
  const vis = t >= 9.9 && t < 27.4;
  show(R.phone, vis ? 1 : 0);
  if (!vis) return;
  const P = phonePose(t);
  tf(R.phone, `translate(${f2(P.cx - 208.5)}px,${f2(P.cy - 438)}px) rotate(${f2(P.r)}deg) scale(${P.s.toFixed(4)})`);
  txt(R.sbTime, t < 16.5 ? '11:02' : t < 20.9 ? '11:21' : t < 26.45 ? '11:27' : '11:41');

  // Lock screen → My Run
  const open = prog(t, 11.55, 11.92, Ease.io3);
  show(R.scrLock, 1 - open);
  tf(R.scrLock, `scale(${(1 + 0.06 * open).toFixed(4)})`);
  show(R.notifGlow, 1 - prog(t, 10.6, 11.3, Ease.io2));
  tf(R.notif, `scale(${press(t, 11.45).toFixed(4)})`);

  show(R.scrRun, t < 16.8 ? open : 0);
  st(R.scrRun, 'transformOrigin', '50% 40%');
  tf(R.scrRun, `scale(${(0.94 + 0.06 * open).toFixed(4)})`);
  const g = 0.5 + 0.5 * Math.sin(t * 5);
  st(R.runNew, 'boxShadow', `0 0 0 ${f2(3 + 5 * g)}px rgba(255,176,46,${(0.06 + 0.1 * g).toFixed(3)}), 0 18px 40px rgba(0,0,0,.35)`);
  tf(R.runNew, `scale(${press(t, 14.55).toFixed(4)})`);

  // Job sheet
  const js = prog(t, 14.62, 15.1, Ease.out4);
  show(R.scrJob, t < 16.8 ? prog(t, 14.62, 14.85) : 0);
  tf(R.jobSheet, `translateY(${f2((1 - js) * 760)}px)`);
  st(R.jobRoute, 'strokeDashoffset', (1 - prog(t, 15.0, 15.7, Ease.io3)).toFixed(4));
  tf(R.startRoute, `scale(${press(t, 16.3).toFixed(4)})`);

  renderNav(t);

  // Job steps
  show(R.scrSteps, prog(t, 20.95, 21.15));
  if (t > 20.9) {
    const el = clamp((t - 21.1) / 5.3) * 14 * 60;
    txt(R.onSite, `On site ${Math.floor(el / 60)}:${String(Math.floor(el % 60)).padStart(2, '0')}`);
    let n = 0;
    STEP_OK.forEach((at, i) => {
      const q = prog(t, at, at + 0.32, Ease.outBack);
      if (t >= at) n++;
      show(R['ok' + i], prog(t, at, at + 0.08));
      tf(R['ok' + i], `scale(${Math.max(0, q).toFixed(4)})`);
    });
    txt(R.stepCount, `${n} of 4 done`);
    const th = prog(t, 22.95, 23.3, Ease.outBack);
    show(R.stThumb, prog(t, 22.95, 23.05)); tf(R.stThumb, `scale(${Math.max(0, th).toFixed(4)})`);
    show(R.stCode, prog(t, 23.25, 23.45));
    tf(R.stCode, `translateX(${f2((1 - prog(t, 23.25, 23.55, Ease.outExpo)) * 16)}px)`);
    const tg = prog(t, 23.92, 24.1, Ease.io3);
    tf(R.stToggle.firstElementChild, `translateX(${f2(20 * tg)}px)`);
    st(R.stToggle, 'background', tg > 0.5 ? 'var(--cyan)' : 'var(--ui-line2)');
    show(R.stSig, prog(t, 25.98, 26.12));
    const en = t >= 26.05;
    st(R.completeBtn, 'background', en ? 'var(--amber)' : 'var(--ui-tile)');
    st(R.completeBtn, 'color', en ? '#1a1d21' : 'var(--ui-muted)');
    st(R.completeBtn, 'boxShadow', en ? '0 10px 30px rgba(255,138,0,.35)' : 'none');
    tf(R.completeBtn, `scale(${(press(t, 26.38) * (1 + 0.03 * win(t, 26.05, 26.3, 0.1, 0.15))).toFixed(4)})`);
  }

  // Camera
  const camIn = prog(t, 21.78, 22.05, Ease.out4), camOut = prog(t, 22.75, 22.98, Ease.in3);
  show(R.scrCam, t > 21.78 && t < 22.98 ? 1 : 0);
  tf(R.scrCam, `translateY(${f2((1 - camIn) * 852 + camOut * 852)}px)`);
  tf(R.shutter, `scale(${(1 - 0.12 * win(t, 22.38, 22.6, 0.05, 0.12)).toFixed(4)})`);
  show(R.camFlash, win(t, 22.47, 22.78, 0.03, 0.26) * 0.95);

  // Signature
  const sgIn = prog(t, 24.33, 24.7, Ease.out4), sgOut = prog(t, 25.72, 25.98, Ease.in3);
  show(R.scrSign, t > 24.3 && t < 26.0 ? Math.min(prog(t, 24.33, 24.5), 1 - sgOut) : 0);
  tf(R.signSheet, `translateY(${f2((1 - sgIn) * 520 + sgOut * 520)}px)`);
  st(R.sigPath, 'strokeDashoffset', (1 - prog(t, 24.75, 25.5, Ease.io2)).toFixed(4));
  tf(R.confirmSig, `scale(${press(t, 25.65).toFixed(4)})`);

  // Done
  const dn = prog(t, 26.45, 26.7, Ease.out3);
  show(R.scrDone, dn);
  tf(R.scrDone, `scale(${(0.96 + 0.04 * dn).toFixed(4)})`);
  st(R.doneRing, 'strokeDashoffset', (1 - prog(t, 26.5, 26.95, Ease.out3)).toFixed(4));
  st(R.doneTick, 'strokeDashoffset', (1 - prog(t, 26.75, 27.0, Ease.out3)).toFixed(4));

  // Finger taps
  let tap = null;
  for (const tp of PHONE_TAPS) if (t >= tp[0] - 0.16 && t <= tp[0] + 0.55) tap = tp;
  if (tap) {
    const [at, x, y] = tap;
    st(R.pTap, 'left', `${x}px`); st(R.pTap, 'top', `${y}px`);
    st(R.pTapRing, 'left', `${x}px`); st(R.pTapRing, 'top', `${y}px`);
    show(R.pTap, win(t, at - 0.16, at + 0.22, 0.1, 0.16));
    tf(R.pTap, `scale(${(1 - 0.12 * win(t, at - 0.05, at + 0.12, 0.05, 0.07)).toFixed(3)})`);
    const rp = prog(t, at, at + 0.5, Ease.out3);
    show(R.pTapRing, t >= at ? (1 - rp) * 0.8 : 0);
    tf(R.pTapRing, `scale(${f2(0.3 + 1.2 * rp)})`);
  } else { show(R.pTap, 0); show(R.pTapRing, 0); }
}

function renderNav(t) {
  const o = t < 20.95 ? prog(t, 16.45, 16.75) : 1 - prog(t, 20.95, 21.15);
  show(R.scrNav, t > 16.4 && t < 21.2 ? o : 0);
  if (t < 16.4 || t > 21.2) return;
  const draw = prog(t, 16.6, 17.15, Ease.out3);
  st(R.navRoute, 'strokeDashoffset', f2(NAV_LEN * (1 - draw)));
  st(R.navRouteGlow, 'strokeDashoffset', f2(NAV_LEN * (1 - draw)));
  const d = NAV_LEN * prog(t, 16.95, 20.25, Ease.io2);
  st(R.navDone, 'strokeDasharray', `${f2(d)} ${f2(NAV_LEN * 2)}`);
  const pt = R.navRoute.getPointAtLength(d);
  const a = R.navRoute.getPointAtLength(Math.max(0, d - 3)), b = R.navRoute.getPointAtLength(Math.min(NAV_LEN, d + 3));
  const ang = Math.atan2(b.y - a.y, b.x - a.x) * 57.2958 + 90;
  attr(R.navMap, 'transform', `translate(${f2(NAV_ANCHOR[0] - pt.x)} ${f2(NAV_ANCHOR[1] - pt.y)})`);
  attr(R.navPuck, 'transform', `translate(${NAV_ANCHOR[0]} ${NAV_ANCHOR[1]}) rotate(${ang.toFixed(1)})`);
  let i = NAV_AT.findIndex((at) => at > d + 1);
  if (i < 0) i = NAV_AT.length - 1;
  const metres = Math.max(0, Math.round(((NAV_AT[i] - d) * 2.24) / 10) * 10);
  txt(R.navDist, i === 2 && metres < 20 ? 'Arrived' : `${metres} m`);
  txt(R.navRoad, NAV_TEXT[i]);
  if (R.navTurnIc.__i !== i) { R.navTurnIc.__i = i; R.navTurnIc.innerHTML = ic(NAV_ICON[i], 36, 2.6); }
  const rs = prog(t, 17.5, 17.85, Ease.outExpo), rq = prog(t, 19.45, 19.75, Ease.in3);
  show(R.navRestrict, rs * (1 - rq));
  tf(R.navRestrict, `translateX(${f2((1 - rs) * -40 - rq * 20)}px)`);
  const rem = NAV_LEN - d;
  txt(R.navMeta, `${Math.max(1, Math.ceil((6 * rem) / NAV_LEN))} min · ${(1.8 * rem / NAV_LEN).toFixed(1)} mi`);
  const ar = prog(t, 20.25, 20.6, Ease.out4);
  tf(R.navArrive, `translateY(${f2((1 - ar) * 260)}px)`);
  show(R.navEta, 1 - ar);
  tf(R.startJob, `scale(${press(t, 20.62).toFixed(4)})`);
  attr(R.navDestPulse, 'r', (30 + 10 * Math.sin(t * 6)).toFixed(1));
}

/* ── Ring and end card ─────────────────────────────────────────────────── */
function renderRing(t) {
  const vis = t >= 35.3 && t < 37.6;
  show(R.ring, vis ? 1 : 0);
  if (!vis) return;
  const rs = kf(t, [[37.0, 1], [37.65, 0.6, Ease.io3]]);
  const comet = -90 + 360 * prog(t, 35.8, 37.2, Ease.io2);
  NODES.forEach((n, i) => {
    const ap = prog(t, 35.45 + i * 0.15, 35.85 + i * 0.15, Ease.outBack), fo = prog(t, 36.95, 37.35, Ease.in2);
    const a = n.a * Math.PI / 180, dx = (rs - 1) * RING.R * Math.cos(a), dy = (rs - 1) * RING.R * Math.sin(a);
    show(R['node' + i], prog(t, 35.45 + i * 0.15, 35.6 + i * 0.15) * (1 - fo));
    tf(R['node' + i], `translate(${f2(dx)}px,${f2(dy)}px) scale(${(Math.max(0, ap) * (1 - 0.4 * fo)).toFixed(4)})`);
    show(R['nodeL' + i], prog(t, 35.6 + i * 0.15, 35.9 + i * 0.15) * (1 - fo));
    tf(R['nodeL' + i], `translate(${f2(dx)}px,${f2(dy)}px)`);
    let diff = Math.abs(((comet - n.a) % 360 + 540) % 360 - 180);
    const hot = t > 35.8 && t < 37.25 ? Math.exp(-Math.pow(diff / 20, 2)) : 0;
    const col = i === 0 || i === 1 ? '0,152,199' : '255,138,0';
    st(R['node' + i], 'boxShadow', `0 20px 50px rgba(0,0,0,.5), 0 0 0 ${f2(1 + 2 * hot)}px rgba(${col},${(0.2 + 0.8 * hot).toFixed(3)}), 0 0 ${f2(40 * hot)}px rgba(${col},${(0.6 * hot).toFixed(3)})`);
  });
  show(R.ringText, win(t, 35.95, 37.15, 0.45, 0.35));
  tf(R.ringText, `translateY(${f2((1 - prog(t, 35.95, 36.5, Ease.outExpo)) * 18)}px)`);
}

function renderEnd(t) {
  const vis = t >= 35.4;
  show(R.endSvgWrap, vis ? 1 : 0);
  if (!vis) return;
  const rs = kf(t, [[37.0, 1], [37.65, 0.6, Ease.io3]]);
  const w = kf(t, [[37.0, 16], [37.65, 34, Ease.io3]]);
  const spin = 360 * prog(t, 36.3, 37.7, Ease.io3);
  const draw = prog(t, 35.45, 36.35, Ease.io3);
  const Rr = RING.R * rs;
  let A = band(HALF.amber[0], HALF.amber[1], Rr, w, spin, Math.max(0.001, draw));
  let C = band(HALF.cyan[0], HALF.cyan[1], Rr, w, spin, Math.max(0.001, draw));
  const p = prog(t, 37.55, 38.35, Ease.lin);
  if (p > 0) {
    const m = Ease.io3(p), s = Ease.io3(clamp((p - 0.25) / 0.75));
    const ratio = L_LEN / (Rr * 170 * Math.PI / 180);
    const scale = lerp(1, ratio, m);
    A = foldToL(A, L_TARGET.amber, m, s, 0, scale);
    C = foldToL(C, L_TARGET.cyan, m, s, Math.PI * Ease.io3(clamp(p / 0.85)), scale);
  }
  const landed = t >= 38.35;
  const bandOn = t >= 35.45 && !landed;
  if (bandOn) { const dA = shapeD(A), dC = shapeD(C); attr(R.bandA, 'd', dA); attr(R.bandC, 'd', dC); attr(R.bandGlowA, 'd', dA); attr(R.bandGlowC, 'd', dC); }
  show(R.bandA, bandOn ? 1 : 0); show(R.bandC, bandOn ? 1 : 0);
  const glow = bandOn ? 0.85 * (1 - prog(t, 37.9, 38.35)) : 0;
  show(R.bandGlowA, glow); show(R.bandGlowC, glow);
  show(R.lt1, landed ? 1 : 0); show(R.lt5, landed ? 1 : 0);

  const ca = (comet = -90 + 360 * prog(t, 35.8, 37.2, Ease.io2)) => comet * Math.PI / 180;
  const cr = ca();
  attr(R.comet, 'transform', `translate(${f2(RING.cx + Rr * Math.cos(cr))} ${f2(RING.cy + Rr * Math.sin(cr))})`);
  show(R.comet, win(t, 35.8, 37.25, 0.2, 0.25));

  const fl = win(t, 38.3, 39.0, 0.06, 0.6), flp = prog(t, 38.3, 39.0, Ease.out3);
  show(R.flA, fl); show(R.flC, fl);
  attr(R.flA, 'r', f2(120 + 200 * flp)); attr(R.flC, 'r', f2(120 + 200 * flp));
  show(R.bloomE, 0.9 * prog(t, 38.3, 39.2, Ease.io2));

  [0, 2, 3, 4, 6, 7].forEach((li, k) => {
    const st0 = 38.42 + k * 0.06, q = prog(t, st0, st0 + 0.75, Ease.outExpo);
    attr(R['lt' + li], 'transform', `translate(0 ${f2((1 - q) * 430)})`);
  });
  attr(R.sweep, 'x', f2(lerp(-900, 4300, prog(t, 39.4, 40.35, Ease.io2))));

  const tg = prog(t, 39.75, 40.4, Ease.out3);
  show(R.tagline, tg); tf(R.tagline, `translateY(${f2((1 - tg) * 16)}px)`);
  const ur = prog(t, 40.25, 40.8, Ease.out3);
  show(R.url, ur); tf(R.url, `translateY(${f2((1 - ur) * 10)}px)`);
  const z = 1 + 0.025 * prog(t, 38.4, DUR, Ease.out2);
  st(R.endSvgWrap, 'transformOrigin', '960px 540px');
  tf(R.endSvgWrap, `scale(${z.toFixed(4)})`);
}

/* ── Captions and finishing ────────────────────────────────────────────── */
function renderCaptions(t) {
  let scrim = 0;
  CAPTIONS.forEach(([a, b], i) => {
    const c = R.caps[i];
    if (t < a || t > b) { show(c.el, 0); return; }
    const out = prog(t, b - 0.4, b, Ease.in2);
    show(c.el, 1 - out);
    tf(c.el, `translateY(${f2(-14 * out)}px)`);
    tf(c.line, `scaleX(${prog(t, a, a + 0.55, Ease.outExpo).toFixed(4)})`);
    show(c.ebText, prog(t, a + 0.05, a + 0.4));
    c.words.forEach((wd, j) => { const q = prog(t, a + 0.12 + j * 0.07, a + 0.82 + j * 0.07, Ease.outExpo); tf(wd, `translateY(${f2((1 - q) * 105)}%)`); });
    scrim = Math.max(scrim, Math.min(prog(t, a - 0.1, a + 0.4), 1 - out));
  });
  show(R.capScrim, scrim * 0.95);
}

function renderFx(t) {
  // Amber wipe: the job card fills the frame, then collapses into the phone's notification.
  const wo = Math.min(prog(t, 9.6, 9.92, Ease.in2), 1 - prog(t, 10.6, 10.95, Ease.io2));
  show(R.wipe, t > 9.6 && t < 10.95 ? wo : 0);
  if (t > 9.6 && t < 10.95) {
    const p = prog(t, 9.97, 10.6, Ease.io4), n = notifRect(t);
    st(R.wipe, 'clipPath', `inset(${f2(n.y * p)}px ${f2((1920 - n.x - n.w) * p)}px ${f2((1080 - n.y - n.h) * p)}px ${f2(n.x * p)}px round ${f2(n.r * p)}px)`);
  }
  // Cyan return: the packet opens into the completed job card.
  const show2 = t > 31.84 && t < 32.4;
  show(R.wipe2, show2 ? 1 - prog(t, 32.12, 32.38, Ease.io2) : 0);
  if (show2) {
    const p = 1 - prog(t, 31.85, 32.12, Ease.in3);
    const x = 960 - 60, y = 540 - 28;
    st(R.wipe2, 'clipPath', `inset(${f2(y * p)}px ${f2((1920 - x - 120) * p)}px ${f2((1080 - y - 56) * p)}px ${f2(x * p)}px round ${f2(16 * p)}px)`);
  }
  const fl = Math.max(win(t, 9.88, 10.3, 0.05, 0.35) * 0.25, win(t, 32.1, 32.5, 0.04, 0.35) * 0.3, win(t, 38.3, 38.75, 0.04, 0.4) * 0.18);
  show(R.flash, fl);
  const s1 = prog(t, 9.55, 10.0, Ease.lin), s2 = prog(t, 32.1, 32.85, Ease.out2);
  const so = Math.max(win(t, 9.55, 10.0, 0.15, 0.2) * 0.7, win(t, 32.1, 32.85, 0.05, 0.55) * 0.7);
  show(R.streaks, so);
  if (so > 0) tf(R.streaks, `scale(${f2(t < 20 ? 0.8 + 1.1 * s1 : 1.9 - 1.2 * s2)})`);
  const frame = Math.floor(t * FPS);
  st(R.grain, 'backgroundPosition', `${Math.floor(rnd(frame) * 256)}px ${Math.floor(rnd(frame + 0.5) * 256)}px`);
}

function renderBg(t) {
  show(R.bg, prog(t, 0, 1.2, Ease.out2));
  const br = 0.75 + 0.25 * Math.sin(t * 0.7);
  const endBoost = prog(t, 37.5, 39, Ease.io2);
  show(R.auroraA, clamp(br * 0.9 + 0.1 * endBoost));
  show(R.auroraC, clamp((1.75 - br) * 0.85 + 0.15 * endBoost));
  tf(R.auroraA, `translate(${f2(Math.sin(t * 0.31) * 60)}px,${f2(Math.cos(t * 0.27) * 40)}px)`);
  tf(R.auroraC, `translate(${f2(Math.cos(t * 0.23) * 70)}px,${f2(Math.sin(t * 0.29) * 40)}px)`);
}

function render(t) {
  t = clamp(t, 0, DUR);
  renderBg(t); renderOffice(t); renderCab(t); renderSite(t); renderYard(t); renderPhone(t);
  renderWtn(t); renderPacket(t); renderRing(t); renderEnd(t); renderCaptions(t); renderFx(t);
}

/* ── Playback ──────────────────────────────────────────────────────────── */
const params = new URLSearchParams(location.search);
const RENDER = params.has('render');
let now = parseFloat(params.get('t') || '0'), playing = !RENDER && !params.has('paused'), last = 0;

function fit() {
  const stage = $('stage');
  if (RENDER) { stage.style.transform = 'none'; return; }
  stage.style.transform = `scale(${Math.min(innerWidth / W, innerHeight / H)})`;
}

window.seek = (t) => { now = t; render(t); };
window.filmReady = (async () => {
  if (RENDER) document.body.classList.add('render');
  await Promise.all(['400 16px Inter', '500 16px Inter', '600 16px Inter', '700 16px Inter', '800 16px Inter', '500 16px "Space Grotesk"', '600 16px "Space Grotesk"', '700 16px "Space Grotesk"']
    .map((f) => document.fonts.load(f)));
  await document.fonts.ready;
  init(); fit(); render(now);
  addEventListener('resize', fit);
  if (!RENDER) {
    const scrub = $('scrub'), clock = $('clock');
    scrub.max = DUR;
    const setIcon = () => $('playIc').setAttribute('d', playing ? 'M4 2.5h3v11H4zM9 2.5h3v11H9z' : 'M4 2.5v11l9-5.5z');
    const toggle = () => { playing = !playing; setIcon(); };
    $('playBtn').onclick = toggle;
    scrub.oninput = () => { playing = false; setIcon(); now = parseFloat(scrub.value); };
    addEventListener('keydown', (e) => {
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      if (e.code === 'ArrowRight') now = Math.min(DUR, now + (e.shiftKey ? 0.1 : 1));
      if (e.code === 'ArrowLeft') now = Math.max(0, now - (e.shiftKey ? 0.1 : 1));
    });
    let idle;
    addEventListener('mousemove', () => { document.body.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('idle'), 2200); });
    setIcon();
    const tick = (ts) => {
      const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
      if (playing) { now += dt; if (now > DUR + 1.5) now = 0; }
      render(now);
      scrub.value = String(Math.min(now, DUR));
      clock.textContent = `${Math.min(now, DUR).toFixed(2)} / ${DUR.toFixed(2)}`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  return true;
})();
