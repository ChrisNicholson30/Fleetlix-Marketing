/* Fleetlix intro film: the timeline. render(t) draws one frame at film time t.

   Every app screen in the film is the real Fleetlix app, captured with made-up
   data (see capture/README.md). The film adds motion on top (camera, cursor,
   callouts, the beam, the phone turning, typing, scans); it never draws a
   feature the product doesn't have.

   0.0  Office: a website booking waits in Unallocated; it's dragged onto Sam Reid
   8.8  Dive into the job's tile (amber)
  10.0  Cab: the job is Next Up on Sam's phone; Start Trip
  16.6  The office sees it live: En route · Sam Reid · KX24 RTL; I'm On Site
  20.9  Site: Sign Off & Complete, driver and customer signatures
  26.9  Weighbridge: weigh out (tare and net), and the WTN Fleetlix generates
  31.0  The note flies back (cyan) and we pull out of the same tile, now DONE
  35.3  The real screens gather round the board in a 3D wall, then collapse
  38.3  The loop: office, driver, site, yard
  40.5  The loop folds into the two Ls of the wordmark; FLEETLIX */

const CAPTIONS = [
  [0.9, 4.4, 'Office', 'Every booking.|One live board.'],
  [4.6, 8.5, 'Office', 'Drag, drop,|dispatched.'],
  [11.0, 16.4, 'Driver', 'On the driver’s|phone in seconds.'],
  [17.3, 20.7, 'Office', 'Live status.|No phone calls.'],
  [21.6, 26.7, 'On site', 'Signed off|on site.'],
  [27.6, 30.8, 'Weighbridge', 'Weighed. The WTN|writes itself.'],
  [33.3, 35.3, 'Back at base', 'Done, and back|on the board.'],
];
if (VERT) CAPTIONS[6][0] = 33.8;   // the vertical pull-out clears the caption area a little later
// Finger taps on the driver app: [time, x, y] in phone-screen px (app y + PH_TOP).
const PHONE_TAPS = [[14.55, 261, 578], [20.62, 261, 548], [21.55, 261, 548], [22.05, 196, 441], [23.92, 36, 585], [24.4, 196, 681], [26.04, 36, 585], [26.55, 196, 812]];
// Which app screen is up, and from when (each fades in over SWAP s).
const PHONE_SEQ = [[0, 'runAssigned'], [14.66, 'runEnroute'], [20.72, 'runOnsite'], [21.65, 'signoff'], [22.15, 'padDrv'], [24.02, 'signoffDrv'], [24.5, 'padCus'], [26.14, 'signoffSigned'], [26.65, 'runDone']];
const SWAP = 0.14;
// When each signature is written, start to finish (the pen path's own rhythm, sped up to fit).
const SIGN = { padDrv: [22.55, 23.8], padCus: [24.9, 25.95] };
// The pad asks the driver to turn the phone: [turn, back] for each signature.
const LANDSCAPE = [[22.17, 24.0], [24.52, 26.12]];
// The montage of real screens before the logo, and how far it pushes the ending back.
const MONT_A = 35.3, MONT = 3.0;
const NEXT_UP = { x: 16, y: 270 + PH_TOP, w: 361, h: 162, r: 14 };  // the Next Up card on the driver's run
const LANE_C = centre(TILE.lane), START_C = centre(TILE.start);
// The dive and the return hold the board square-on (DIVE_POSE); the zoom then runs about the
// job's tile and draws it to the stage centre.
// Vertical cut: the office is seen 1:1 with the stage centre on the frame centre, so this is the
// display pose that puts display point F on frame point A at scale s.
const vpose = (F, A, s, ry, rx) => [A[0] - FW / 2 + 960 - (12 + F[0] - 732) * s, A[1] - FH / 2 + 540 - (12 + F[1] - 462) * s, s, ry, rx];
const DIVE_POSE = FEED ? vpose(LANE_C, [560, 900], 1.4, 0, 0) : VERT ? vpose(LANE_C, [560, 1200], 1.75, 0, 0) : [985, 410, 1.22, 0, 0];
const CHIP_STAGE = [DIVE_POSE[0] + (12 + LANE_C[0] - 732) * DIVE_POSE[2], DIVE_POSE[1] + (12 + LANE_C[1] - 462) * DIVE_POSE[2]];
const ZOOM = 30;
const DRAG = { grab: 3.58, go: 3.72, land: 4.72 };
const WEIGH_TAP = [336 * 1.25, 454 * 1.25];  // Complete weigh-out, in board px (the dialog is shown at 1.25x)

const R = {};          // element refs

/* ── Init ──────────────────────────────────────────────────────────────── */
// Vertical cut: the stage goes inside a 1080×1920 frame; the backdrop, captions, wipes and
// finishing layers move out to the frame so the camera on the stage doesn't move them.
function verticalFrame() {
  document.documentElement.classList.add('vertical');
  if (FEED) document.documentElement.classList.add('feed');
  const stage = $('stage'), frame = document.createElement('div');
  frame.id = 'frame';
  stage.parentNode.insertBefore(frame, stage);
  frame.append($('bg'), stage, ...['packetLayer', 'streaks', 'capScrim', 'captions', 'wipe', 'wipe2', 'flash', 'vignette', 'grain'].map($));
  R.stage = stage; R.frame = frame;
}
// The vertical camera: stage point (x, y) on the frame centre at zoom z.
function cam(t, tt) {
  if (t >= 9.97 && t < 31.75) return { z: WZ, x: 960, y: 540 };
  if (FEED) return { z: kf(tt, [[37.0, 1], [38.3, 0.8, Ease.io3]]), x: 960, y: 540 };          // cab, site, yard
  return { z: kf(tt, [[35.3, 1], [35.9, 1.12, Ease.out3], [37.0, 1.12], [38.3, 0.76, Ease.io3]]), x: 960, y: 540 };  // office 1:1; in on the loop, out for the wordmark's width
}

function init() {
  if (VERT) verticalFrame();
  $('defs').innerHTML = sharedDefs();
  buildOffice(); buildLiveCard(); buildMontage(); buildPhone(); buildCab(); buildSite(); buildYard(); buildWtn(); buildRingAndEnd(); buildStreaks(); buildCaptions(); buildGrain();
  [
    'bg', 'auroraA', 'auroraC', 'office', 'officeCam', 'displayWrap', 'sheen', 'cursor', 'grab', 'dTap', 'build', 'tilePop', 'tilePopRing', 'montage', 'beam', 'beamPath', 'liveGlow', 'callout', 'callA', 'callB', 'callLine', 'callPath', 'callDot', 'bCoverT', 'bCoverN', 'bNetGlow', 'wtnScan', 'wtnLoupe',
    'schStart', 'schPatch', 'schAssigned', 'schDone', 'tileLane', 'tileDone', 'tileDrag', 'liveLayer', 'liveCard',
    'cab', 'cabSvg', 'cabWorld', 'cabFront', 'site', 'siteCam', 'sTruck', 'sArmG', 'sRamC', 'sRamR', 'sSkip', 'sCh1', 'sCh2', 'sBeacon', 'craneLight', 'sW0', 'sW1', 'sW2',
    'yard', 'yTruckWrap', 'yTruck', 'yW0', 'yW1', 'yW2', 'yBeacon', 'board', 'bEmpty', 'bFilled', 'bTap',
    'phone', 'sbTime', 'pTap', 'pTapRing',
    'wtnLayer', 'wtn', 'packetLayer', 'packet', 'streaks', 'ring', 'ringText', 'endSvgWrap', 'bandA', 'bandC', 'bandGlowA', 'bandGlowC', 'comet', 'flA', 'flC', 'bloomE',
    'lt0', 'lt1', 'lt2', 'lt3', 'lt4', 'lt5', 'lt6', 'lt7', 'sweep', 'tagline', 'url', 'capScrim', 'wipe', 'wipe2', 'flash', 'grain', 'hb1s', 'hb2s', 'hb3s',
  ].forEach((id) => { R[id] = $(id); if (!R[id]) console.warn('missing #' + id); });
  PH_SCREENS.forEach((k) => { R[k] = $(k); });
  R.padDrvCover = $('padDrvCover'); R.padCusCover = $('padCusCover');
  initSignatures();
  R.strips = BUILD.map((_, i) => $('bs' + i));
  R.mcards = MONTAGE.map((_, i) => $('mc' + i));
  R.beamDots = [0, 1, 2].map((i) => $('bp' + i));
  R.beamLen = R.beamPath.getTotalLength();
  [R.callPath].forEach((p) => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1 1'; });
  for (let i = 0; i < 4; i++) { R['node' + i] = $('node' + i); R['nodeL' + i] = $('nodeL' + i); }
  for (let i = 0; i < 6; i++) R['tr' + i] = $('tr' + i);
  R.officeCam.style.perspective = '2600px';
  R.officeCam.style.perspectiveOrigin = '960px 500px';
  R.displayWrap.style.transformOrigin = '732px 462px';
  const c = TILE_CLIP.start;
  R.schPatch.style.clipPath = `inset(${c.y}px ${1440 - c.x - c.w}px ${900 - c.y - c.h}px ${c.x}px round 12px)`;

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
  if (FEED) {
    // As the vertical cut, with the display smaller and lower: its top edge stays under the caption (y 340).
    const grab = vpose(START_C, [300, 930], 1.3, -5, 2);
    if (t < 20) return kf(t, [[0, vpose([720, 450], [620, 840], 0.5, -28, 14)], [1.8, vpose([720, 450], [540, 760], 0.6, -14, 6), Ease.outExpo], [3.05, grab, Ease.io3], [DRAG.go, grab],
      [DRAG.land, vpose(LANE_C, [620, 1100], 1.25, -4, 1.5), Ease.io3], [7.9, vpose(LANE_C, [600, 1130], 1.3, -3, 1), Ease.sine], [8.75, DIVE_POSE, Ease.io3]]);
    return kf(t, [[33.35, DIVE_POSE], [34.35, vpose(LANE_C, [600, 1100], 1.1, -12, 4), Ease.io3], [35.3, vpose(LANE_C, [590, 1090], 1.05, -10, 3), Ease.sine],
      [36.05, [960, 540, 0.6, -6, 2], Ease.io3], [37.7, [960, 540, 0.64, 4, 1], Ease.sine], [38.25, [960, 540, 0.03, 0, 0], Ease.in3]]);
  }
  if (VERT) {
    // Wide on the whole board, in on the waiting job, then the camera follows the drag to Sam Reid's lane.
    const grab = vpose(START_C, [300, 1195], 1.6, -5, 2);   // the display's top edge sits just under the caption
    if (t < 20) return kf(t, [[0, vpose([720, 450], [620, 1200], 0.54, -28, 14)], [1.8, vpose([720, 450], [540, 1010], 0.66, -14, 6), Ease.outExpo], [3.05, grab, Ease.io3], [DRAG.go, grab],
      [DRAG.land, vpose(LANE_C, [620, 1400], 1.5, -4, 1.5), Ease.io3], [7.9, vpose(LANE_C, [600, 1400], 1.55, -3, 1), Ease.sine], [8.75, DIVE_POSE, Ease.io3]]);
    return kf(t, [[33.35, DIVE_POSE], [34.35, vpose(LANE_C, [600, 1260], 1.25, -12, 4), Ease.io3], [35.3, vpose(LANE_C, [590, 1250], 1.2, -10, 3), Ease.sine],
      [36.05, [960, 540, 0.6, -6, 2], Ease.io3], [37.7, [960, 540, 0.64, 4, 1], Ease.sine], [38.25, [960, 540, 0.03, 0, 0], Ease.in3]]);
  }
  if (t < 20) return kf(t, [[0, [1210, 650, 0.68, -28, 14]], [1.8, [1150, 532, 0.78, -18, 6], Ease.outExpo], [3.05, [1000, 400, 1.18, -6, 2], Ease.io3], [7.9, [985, 410, 1.22, -4, 1.5], Ease.sine], [8.75, DIVE_POSE, Ease.io3]]);
  return kf(t, [[33.35, DIVE_POSE], [34.35, [1130, 520, 0.84, -16, 5], Ease.io3], [35.3, [1110, 525, 0.8, -14, 4], Ease.sine], [36.05, [960, 540, 0.46, -6, 2], Ease.io3], [37.7, [960, 540, 0.5, 4, 1], Ease.sine], [38.25, [960, 540, 0.03, 0, 0], Ease.in3]]);
}
function officeZoom(t) {
  if (t < 20) return Math.pow(ZOOM, prog(t, 8.75, 9.98, Ease.in3));
  return Math.pow(ZOOM, 1 - prog(t, 32.1, 33.45, Ease.out4));
}
// Where the dragged tile's centre is, in display-screen px.
function dragCentre(t) {
  const p = prog(t, DRAG.go, DRAG.land, Ease.io3);
  const arc = -70 * Math.sin(Math.PI * p);
  return [lerp(START_C[0], LANE_C[0], p), lerp(START_C[1], LANE_C[1], p) + arc];
}

function renderOffice(t) {
  const vis = (t < 10.02) || (t >= 32.08 && t < 38.3);
  if (!vis) { show(R.office, 0); return; }
  const fadeIn = prog(t, 0, 1.0, Ease.out2), fadeOut = 1 - prog(t, 38.0, 38.25, Ease.in2);
  show(R.office, Math.min(fadeIn, fadeOut));

  const [cx, cy, s, ry, rx] = officePose(t);
  tf(R.displayWrap, `translate3d(${f2(cx - 732)}px,${f2(cy - 462)}px,0) rotateY(${f2(ry)}deg) rotateX(${f2(rx)}deg) scale(${s.toFixed(4)})`);
  const blur = t < 1.2 ? 4 * (1 - prog(t, 0, 1.2, Ease.out3)) : 0;
  // The board builds itself: header first, then each column rises into place.
  const building = t < 2.0;
  show(R.build, building ? 1 : 0);
  if (building) R.strips.forEach((el, i) => {
    const a = i === 0 ? 0.25 : 0.5 + 0.075 * i, q = prog(t, a, a + 0.6, Ease.outExpo);
    show(el, prog(t, a, a + 0.25));
    tf(el, i === 0 ? `translateY(${f2((1 - q) * -24)}px)` : `translateY(${f2((1 - q) * 90)}px) scale(${(0.94 + 0.06 * q).toFixed(4)})`);
    st(el, 'filter', q < 0.98 ? `brightness(${(1 + 0.6 * (1 - q)).toFixed(3)})` : 'none');
  });
  st(R.displayWrap, 'filter', blur > 0.05 ? `blur(${f2(blur)}px)` : 'none');
  const z = officeZoom(t), f = (z - 1) / (ZOOM - 1);
  st(R.officeCam, 'transformOrigin', `${CHIP_STAGE[0]}px ${CHIP_STAGE[1]}px`);
  tf(R.officeCam, `translate(${f2((960 - CHIP_STAGE[0]) * f)}px,${f2((540 - CHIP_STAGE[1]) * f)}px) scale(${z.toFixed(4)})`);

  // The board: before the drag, the gap the job leaves behind, then the job on Sam's lane; at the end, DONE.
  const back = t > 20;
  const landed = prog(t, DRAG.land - 0.02, DRAG.land + 0.2, Ease.io2);
  show(R.schStart, back || t < 2.0 ? 0 : 1);
  show(R.schPatch, !back && t >= DRAG.grab ? 1 : 0);
  show(R.schAssigned, back ? 0 : landed);
  show(R.schDone, back ? 1 : 0);
  show(R.tileLane, !back && t >= 8.3 ? 1 : 0);
  show(R.tileDone, back ? 1 : 0);

  // The dragged job
  const lift = prog(t, DRAG.grab, DRAG.grab + 0.16, Ease.out3) * (1 - prog(t, DRAG.land - 0.12, DRAG.land + 0.04, Ease.in2));
  const dragging = t >= DRAG.grab && t < DRAG.land + 0.2;
  show(R.tileDrag, dragging ? 1 - landed : 0);
  if (dragging) {
    const [x, y] = dragCentre(t), p = prog(t, DRAG.go, DRAG.land, Ease.io3);
    const sx = lerp(1, TILE_CLIP.lane.w / TILE_CLIP.start.w, prog(t, DRAG.land - 0.3, DRAG.land, Ease.io2));
    const rot = 3 * Math.sin(Math.PI * p);
    tf(R.tileDrag, `translate(${f2(x - START_C[0])}px,${f2(y - START_C[1])}px) rotate(${f2(rot)}deg) scale(${f2(sx * (1 + 0.07 * lift))},${f2(1 + 0.07 * lift)})`);
    st(R.tileDrag, 'boxShadow', `0 ${f2(4 + 26 * lift)}px ${f2(10 + 40 * lift)}px rgba(0,0,0,${f2(0.25 + 0.4 * lift)})`);
  }

  // Cursor: arrow to the job, grab it, carry it to Sam Reid, let go, drift off.
  const GRIP = [10, 6];
  let cp;
  if (t < DRAG.grab) cp = kf(t, [[2.2, [760, 860]], [3.45, [START_C[0] + GRIP[0], START_C[1] + GRIP[1]], Ease.io3]]);
  else if (t < DRAG.land) { const [x, y] = dragCentre(t); cp = [x + GRIP[0], y + GRIP[1]]; }
  else cp = kf(t, [[DRAG.land, [LANE_C[0] + GRIP[0], LANE_C[1] + GRIP[1]]], [5.6, [1330, 760], Ease.io3]]);
  const cvis = win(t, 2.2, 7.6, 0.3, 0.5);
  const holding = t >= DRAG.grab && t < DRAG.land;
  show(R.cursor, holding ? 0 : cvis); show(R.grab, holding ? cvis : 0);
  tf(R.cursor, `translate(${f2(cp[0] - 5)}px,${f2(cp[1] - 3.5)}px)`);
  tf(R.grab, `translate(${f2(cp[0] - 15)}px,${f2(cp[1] - 10)}px) scale(${(1 - 0.1 * lift).toFixed(4)})`);
  const at = t < 4 ? DRAG.grab : DRAG.land, rp = prog(t, at, at + 0.5, Ease.out3);
  const rippling = (t > DRAG.grab && t < DRAG.grab + 0.5) || (t > DRAG.land && t < DRAG.land + 0.5);
  show(R.dTap, rippling ? (1 - rp) * 0.85 : 0);
  st(R.dTap, 'left', `${f2(t < 4 ? START_C[0] : LANE_C[0])}px`); st(R.dTap, 'top', `${f2(t < 4 ? START_C[1] : LANE_C[1])}px`);
  tf(R.dTap, `scale(${f2(0.3 + 1.6 * rp)})`);

  // Back at base, the same tile lifts off the board: DONE.
  const pop = back ? prog(t, 33.7, 34.15, Ease.outBack) * (1 - prog(t, 35.2, 35.7, Ease.io3)) : 0;
  show(R.tilePop, pop > 0.001 ? 1 : 0);
  if (pop > 0.001) {
    tf(R.tilePop, `translateY(${f2(-52 * pop)}px) scale(${(1 + 1.25 * pop).toFixed(4)})`);
    st(R.tilePop, 'boxShadow', `0 ${f2(30 * pop)}px ${f2(60 * pop)}px rgba(0,0,0,${f2(0.55 * pop)}), 0 0 0 ${f2(2 * pop)}px rgba(255,255,255,.7)`);
  }
  const rr = prog(t, 34.0, 34.8, Ease.out3);
  show(R.tilePopRing, back && t > 34.0 && t < 34.8 ? (1 - rr) * 0.9 : 0);
  tf(R.tilePopRing, `translateY(${f2(-52)}px) scale(${(1.2 + 1.4 * rr).toFixed(4)})`);
  // The landing on Sam's lane gets the same ring.
  const lr = prog(t, DRAG.land, DRAG.land + 0.7, Ease.out3);
  if (!back) { show(R.tilePopRing, t > DRAG.land && t < DRAG.land + 0.7 ? (1 - lr) * 0.9 : 0); tf(R.tilePopRing, `scale(${(1 + 0.6 * lr).toFixed(4)})`); }

  const sh = Math.max(prog(t, 0.9, 2.8, Ease.io2), back ? prog(t, 33.6, 35.0, Ease.io2) : 0);
  st(R.sheen, 'backgroundPosition', `${f2(100 - 100 * (sh % 1 === 0 && sh > 0 ? 1 : sh))}% 0`);
}

/* ── The office, live, while the driver is on the road ─────────────────── */
function renderLive(t) {
  const vis = t > 16.8 && t < 20.85;
  show(R.liveLayer, vis ? 1 : 0);
  if (!vis) return;
  const a = prog(t, 16.9, 17.45, Ease.outExpo), b = prog(t, 20.35, 20.75, Ease.in3);
  show(R.liveCard, prog(t, 16.9, 17.1) * (1 - b));
  tf(R.liveCard, `translateX(${f2((1 - a) * -80 - b * 40)}px) perspective(1600px) rotateY(${f2(8 * (1 - a) + 6)}deg) scale(${(0.96 + 0.04 * a).toFixed(4)})`);
  // Status travels from the phone to the office: pulses along a beam, and the card's status row lights as each lands.
  const beamOn = prog(t, 17.2, 17.6) * (1 - prog(t, 20.1, 20.4));
  show(R.beam, beamOn);
  st(R.beamPath, 'strokeDashoffset', f2(-t * 40));
  let glow = 0;
  R.beamDots.forEach((dot, i) => {
    const ph = (t - 17.3 - i * 0.33) / 1.0;
    const u = ph - Math.floor(ph);
    const on = t > 17.3 + i * 0.33 && t < 20.1;
    const pt = R.beamPath.getPointAtLength(R.beamLen * Ease.io2(u));
    attr(dot, 'transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) scale(${(0.6 + 0.6 * Math.sin(Math.PI * u)).toFixed(3)})`);
    attr(dot, 'opacity', on ? (Math.sin(Math.PI * u)).toFixed(3) : '0');
    if (on) glow = Math.max(glow, Math.exp(-Math.pow((u - 1) / 0.08, 2)), Math.exp(-Math.pow(u / 0.06, 2)) * 0.6);
  });
  show(R.liveGlow, glow * beamOn);
}

/* ── Cab ───────────────────────────────────────────────────────────────── */
const CAB_DX = 100;   // vertical cut: cab x 860 on the frame centre
function cabCam(t) {
  const push = prog(t, 16.45, 17.35, Ease.io4);
  if (VERT) return { s: 1, dx: 0, dy: 0, push };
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
  if (VERT) {
    // The cab slides so the road sits either side of the phone; the cradle follows the phone.
    const P = phonePose(t);
    tf(R.cab, `translate(${f2(wx + CAB_DX)}px,0)`);
    st(R.cabFront, 'transformOrigin', '0 0');
    tf(R.cabFront, `translate(${f2(wx + P.cx)}px,${f2(P.cy)}px) scale(${(P.s / 0.9).toFixed(4)}) translate(-1430px,-470px)`);
  } else {
    st(R.cab, 'transformOrigin', '1430px 470px'); st(R.cabFront, 'transformOrigin', '1430px 470px');
    tf(R.cab, T); tf(R.cabFront, T);
  }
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
const SITE_K = 0.6, SITE_GY = 877.5;   // vertical cut: site scale, and the stage y of its ground line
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
  // Vertical cut: the site is drawn smaller so the whole lorry and skip fit under the phone.
  if (VERT) attr(R.siteCam, 'transform', `translate(${f2(960 - 765 * SITE_K * z)} ${f2(SITE_GY - GROUND * SITE_K * z)}) scale(${(SITE_K * z).toFixed(4)})`);
  else attr(R.siteCam, 'transform', `translate(${f2(700 * (1 - z))} ${f2(760 * (1 - z))}) scale(${z.toFixed(4)})`);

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

  // The real Weigh Out dialog: the tare goes in, net follows, Complete weigh-out.
  const bi = prog(t, 28.15, 28.55, Ease.outExpo), bo = prog(t, 29.66, 29.92, Ease.in3);
  show(R.board, prog(t, 28.15, 28.3) * (1 - bo));
  tf(R.board, `translateY(${f2((1 - bi) * 30 + bo * 16)}px) scale(${(0.94 + 0.06 * bi - 0.05 * bo).toFixed(4)})`);
  show(R.bFilled, prog(t, 28.62, 28.72));
  // The tare is typed a digit at a time; the net weight follows.
  const n = Math.floor(clamp((t - 28.72) / 0.42) * 5.999);
  const left = 37 + 18.6 * Math.min(5, n + (t > 29.14 ? 1 : 0));
  st(R.bCoverT, 'left', `${f2(left)}px`); st(R.bCoverT, 'width', `${f2(Math.max(0, 145 - left))}px`);
  show(R.bCoverN, t < 29.18 ? 1 : 0);
  const ng = prog(t, 29.18, 29.6, Ease.out3);
  show(R.bNetGlow, t > 29.18 ? (1 - ng) * 0.95 : 0);
  tf(R.bNetGlow, `scale(${(1 + 0.04 * ng).toFixed(4)})`);
  const tapAt = 29.48, rp = prog(t, tapAt, tapAt + 0.45, Ease.out3);
  st(R.bTap, 'left', `${WEIGH_TAP[0]}px`); st(R.bTap, 'top', `${WEIGH_TAP[1]}px`);
  show(R.bTap, t > tapAt && t < tapAt + 0.45 ? (1 - rp) * 0.9 : 0);
  tf(R.bTap, `scale(${f2(0.3 + 1.2 * rp)})`);
}

/* ── Transfer note and the packet that carries it home ─────────────────── */
// Vertical cut: the packet layer is on the frame; it loops up from the note and back to the frame centre.
const PKT = FEED ? { a: [540, 660], b: [1060, 270], c: [20, 230], d: [540, 675] } : VERT ? { a: [540, 940], b: [1060, 380], c: [20, 330], d: [540, 960] } : { a: [1450, 505], b: [1660, 60], c: [1080, 20], d: [960, 540] };
function bez(u) {
  const m = 1 - u;
  return [0, 1].map((k) => m * m * m * PKT.a[k] + 3 * m * m * u * PKT.b[k] + 3 * m * u * u * PKT.c[k] + u * u * u * PKT.d[k]);
}
const WTN_ROW = { y: 183, x0: 150, x1: 560 };  // the date · EWC · quantity · reg row, in note px
function renderWtn(t) {
  const vis = t >= 29.7 && t < 31.3;
  show(R.wtnLayer, vis ? 1 : 0);
  if (!vis) return;
  const p = prog(t, 29.75, 30.35, Ease.outExpo), c = prog(t, 30.98, 31.25, Ease.in3);
  show(R.wtn, prog(t, 29.75, 29.95) * (1 - prog(t, 31.1, 31.25)));
  tf(R.wtn, `perspective(1800px) translateY(${f2((1 - p) * 420)}px) rotateX(${f2((1 - p) * 38)}deg) rotate(${f2((1 - p) * -4)}deg) scale(${(1 - 0.86 * c).toFixed(4)})`);
  const sc = prog(t, 30.05, 30.6, Ease.io2);
  show(R.wtnScan, t > 30.05 && t < 30.65 ? Math.sin(Math.PI * sc) : 0);
  tf(R.wtnScan, `translateY(${f2(-120 + 811 * sc)}px)`);
  // A loupe reads across the note's key facts: date, EWC code, quantity, vehicle.
  const lo = win(t, 30.3, 31.0, 0.12, 0.1), lx = lerp(WTN_ROW.x0, WTN_ROW.x1, prog(t, 30.35, 30.95, Ease.io2));
  show(R.wtnLoupe, lo);
  st(R.wtnLoupe, 'left', `${f2(lx - 130)}px`); st(R.wtnLoupe, 'top', `${f2(WTN_ROW.y - 65 - 6 * lo)}px`);
  tf(R.wtnLoupe, `scale(${(0.8 + 0.2 * lo).toFixed(4)})`);
  const im = R.wtnLoupe.firstElementChild;
  st(im, 'left', `${f2(130 - lx * 2)}px`); st(im, 'top', `${f2(65 - WTN_ROW.y * 2)}px`);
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
  if (VERT) {
    // Large and centred in the cab; it drops and shrinks to make room for the office card;
    // on site it stands over the lorry, and turns up out of its way to sign.
    const push = cabCam(t).push;
    let cx = 960, cy = lerp(618.75, 778.2, push), s = lerp(0.7706, 0.647, push), r = 0;
    const w1 = prog(t, 20.85, 21.3, Ease.io3);
    cy = lerp(cy, 613 + Math.sin(t * 1.3) * 4, w1); s = lerp(s, 0.703, w1);
    r = lerp(0, -1.5 + Math.sin(t * 0.9) * 0.6, w1);
    const land = Math.max(...LANDSCAPE.map(([a, b]) => prog(t, a, a + 0.34, Ease.io3) * (1 - prog(t, b, b + 0.34, Ease.io3))));
    r += -90 * land; cy -= 163 * land; s *= 1 - 0.04 * land;
    const w2 = prog(t, 26.9, 27.35, Ease.in3);
    cx = lerp(cx, 1560, w2); r = lerp(r, 12, w2);
    return { cx, cy, s, r };
  }
  const c = cabCam(t);
  let cx = 1430 + c.dx, cy = 470 + c.dy, s = 0.9 * c.s, r = 0;
  const w1 = prog(t, 20.85, 21.3, Ease.io3);
  cx = lerp(cx, 1500, w1); cy = lerp(cy, 532 + Math.sin(t * 1.3) * 6, w1); s = lerp(s, 0.98, w1);
  r = lerp(0, -1.5 + Math.sin(t * 0.9) * 0.6, w1);
  const land = Math.max(...LANDSCAPE.map(([a, b]) => prog(t, a, a + 0.34, Ease.io3) * (1 - prog(t, b, b + 0.34, Ease.io3))));
  r += -90 * land; cx -= 170 * land; s *= 1 - 0.04 * land;
  const w2 = prog(t, 26.9, 27.35, Ease.in3);
  cx = lerp(cx, 2440, w2); r = lerp(r, 12, w2);
  return { cx, cy, s, r };
}
// The Next Up card on the phone, in stage px: where the amber wipe lands.
function cardRect(t) {
  const { cx, cy, s } = phonePose(t);
  return { x: cx + (12 + NEXT_UP.x - 208.5) * s, y: cy + (12 + NEXT_UP.y - 438) * s, w: NEXT_UP.w * s, h: NEXT_UP.h * s, r: NEXT_UP.r * s };
}

function renderPhone(t) {
  const vis = t >= 9.9 && t < 27.4;
  show(R.phone, vis ? 1 : 0);
  if (!vis) return;
  const P = phonePose(t);
  tf(R.phone, `translate(${f2(P.cx - 208.5)}px,${f2(P.cy - 438)}px) rotate(${f2(P.r)}deg) scale(${P.s.toFixed(4)})`);
  txt(R.sbTime, t < 16.5 ? '11:02' : t < 20.9 ? '11:21' : t < 26.6 ? '11:27' : '11:41');

  // The current app screen fades in over the one before; sheets rise a little.
  let cur = 0;
  PHONE_SEQ.forEach(([at], i) => { if (t >= at) cur = i; });
  let pen = null;
  PHONE_SEQ.forEach(([at, k], i) => {
    const o = i === cur ? (i === 0 ? 1 : prog(t, at, at + SWAP, Ease.out2)) : i === cur - 1 ? 1 : 0;
    show(R[k], o);
    st(R[k], 'zIndex', i === cur ? 2 : 1);
    const rise = k.startsWith('signoff') && PHONE_SEQ[i - 1] && !PHONE_SEQ[i - 1][1].startsWith('pad') ? 1 - prog(t, at, at + 0.3, Ease.outExpo) : 0;
    tf(R[k], `translateY(${f2(36 * (i === cur ? rise : 0))}px)`);
  });
  // Callout: the top of the Next Up card, magnified, DISPATCHED then EN ROUTE.
  const co = prog(t, 11.75, 12.2, Ease.outBack) * (1 - prog(t, 16.0, 16.3, Ease.in3));
  show(R.callout, t > 11.75 && t < 16.3 ? clamp(co * 2) : 0);
  tf(R.callout, `scale(${Math.max(0, co).toFixed(4)})`);
  show(R.callB, prog(t, 14.7, 14.9));
  st(R.callPath, 'strokeDashoffset', (1 - prog(t, 11.9, 12.35, Ease.io3) + prog(t, 15.95, 16.25, Ease.io3)).toFixed(4));
  show(R.callDot, prog(t, 12.25, 12.4) * (1 - prog(t, 15.95, 16.1)));
  show(R.callLine, t > 11.85 && t < 16.3 ? 1 : 0);

  // Each signature is written along its pen path, then the real capture of the signed pad takes over.
  Object.entries(SIGN).forEach(([k, [a, b]]) => {
    const done = t >= b + 0.06, sig = R.sigs[k];
    show(R[k + 'Cover'], done ? 0 : 1); show(sig.el, done ? 0 : 1);
    if (done) return;
    const p = clamp((t - a) / (b - a));
    sig.strokes.forEach((s) => {
      const L = penLength(s, p);
      st(s.el, 'strokeDashoffset', f2(s.total + 2 - L));
      if (L > 0 && L < s.total) pen = { at: penPoint(s, L), k };
    });
  });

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
  // While a signature is being written, the fingertip rides the pen.
  if (pen && !tap) {
    st(R.pTap, 'left', `${f2(pen.at[0])}px`); st(R.pTap, 'top', `${f2(pen.at[1] + PH_TOP)}px`);
    show(R.pTap, 0.85); tf(R.pTap, 'scale(.62)');
  }
}

/* Signature pen paths: per-stroke cumulative lengths, and the drawn length at signature progress p. */
function initSignatures() {
  R.sigs = {};
  Object.entries(PAD_SIG).forEach(([k, key]) => {
    const S = SIGNATURES[key];
    R.sigs[k] = {
      el: $(k + 'Sig'),
      strokes: S.strokes.map((pts, i) => {
        const cum = [0];
        for (let j = 1; j < pts.length; j++) cum.push(cum[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
        const el = $(`${k}S${i}`), total = cum[cum.length - 1];
        el.style.strokeDasharray = `${f2(total + 2)} ${f2(total + 4)}`;
        return { el, pts, cum, times: S.times[i], total };
      }),
    };
  });
}
function penLength(s, p) {
  const T = s.times;
  if (p <= T[0]) return 0;
  if (p >= T[T.length - 1]) return s.total;
  let j = 1;
  while (T[j] < p) j++;
  const u = (p - T[j - 1]) / Math.max(1e-6, T[j] - T[j - 1]);
  return lerp(s.cum[j - 1], s.cum[j], u);
}
function penPoint(s, L) {
  let j = 1;
  while (j < s.cum.length - 1 && s.cum[j] < L) j++;
  const u = (L - s.cum[j - 1]) / Math.max(1e-6, s.cum[j] - s.cum[j - 1]);
  return [lerp(s.pts[j - 1][0], s.pts[j][0], u), lerp(s.pts[j - 1][1], s.pts[j][1], u)];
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
  const z = 1 + 0.025 * prog(t, 38.4, DUR - MONT, Ease.out2);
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

function renderFx(t, tt) {
  // Amber wipe: the job's tile fills the frame, then collapses into the Next Up card on the phone.
  const wo = Math.min(prog(t, 9.6, 9.92, Ease.in2), 1 - prog(t, 10.6, 10.95, Ease.io2));
  show(R.wipe, t > 9.6 && t < 10.95 ? wo : 0);
  if (t > 9.6 && t < 10.95) {
    const p = prog(t, 9.97, 10.6, Ease.io4), c = cardRect(t);
    const n = VERT ? { x: FW / 2 + (c.x - 960) * WZ, y: FH / 2 + (c.y - 540) * WZ, w: c.w * WZ, h: c.h * WZ, r: c.r * WZ } : c;
    st(R.wipe, 'clipPath', `inset(${f2(n.y * p)}px ${f2((FW - n.x - n.w) * p)}px ${f2((FH - n.y - n.h) * p)}px ${f2(n.x * p)}px round ${f2(n.r * p)}px)`);
  }
  // Cyan return: the packet opens into the completed job card.
  const show2 = t > 31.84 && t < 32.4;
  show(R.wipe2, show2 ? 1 - prog(t, 32.12, 32.38, Ease.io2) : 0);
  if (show2) {
    const p = 1 - prog(t, 31.85, 32.12, Ease.in3);
    const x = FW / 2 - 60, y = FH / 2 - 28;
    st(R.wipe2, 'clipPath', `inset(${f2(y * p)}px ${f2((FW - x - 120) * p)}px ${f2((FH - y - 56) * p)}px ${f2(x * p)}px round ${f2(16 * p)}px)`);
  }
  const fl = Math.max(win(t, 9.88, 10.3, 0.05, 0.35) * 0.25, win(t, 32.1, 32.5, 0.04, 0.35) * 0.3, win(tt, 38.3, 38.75, 0.04, 0.4) * 0.18);
  show(R.flash, fl);
  const s1 = prog(t, 9.55, 10.0, Ease.lin), s2 = prog(t, 32.1, 32.85, Ease.out2);
  const so = Math.max(win(t, 9.55, 10.0, 0.15, 0.2) * 0.7, win(t, 32.1, 32.85, 0.05, 0.55) * 0.7);
  show(R.streaks, so);
  if (so > 0) tf(R.streaks, `scale(${f2(t < 20 ? 0.8 + 1.1 * s1 : 1.9 - 1.2 * s2)})`);
  const frame = Math.floor(t * FPS);
  st(R.grain, 'backgroundPosition', `${Math.floor(rnd(frame) * 256)}px ${Math.floor(rnd(frame + 0.5) * 256)}px`);
}

function renderBg(t, tt) {
  show(R.bg, prog(t, 0, 1.2, Ease.out2));
  const br = 0.75 + 0.25 * Math.sin(t * 0.7);
  const endBoost = prog(tt, 37.5, 39, Ease.io2);
  show(R.auroraA, clamp(br * 0.9 + 0.1 * endBoost));
  show(R.auroraC, clamp((1.75 - br) * 0.85 + 0.15 * endBoost));
  tf(R.auroraA, `translate(${f2(Math.sin(t * 0.31) * 60)}px,${f2(Math.cos(t * 0.27) * 40)}px)`);
  tf(R.auroraC, `translate(${f2(Math.cos(t * 0.23) * 70)}px,${f2(Math.sin(t * 0.29) * 40)}px)`);
}

/* ── Montage of real screens ───────────────────────────────────────────── */
function renderMontage(t) {
  const vis = t > MONT_A && t < MONT_A + MONT;
  show(R.montage, vis ? 1 : 0);
  if (!vis) return;
  const drift = prog(t, 36.1, 37.75, Ease.sine), col = prog(t, 37.72, 38.22, Ease.in3);
  MONTAGE.forEach(([, , x, y, ry, d], i) => {
    const el = R.mcards[i], a = MONT_A + 0.15 + d, q = prog(t, a, a + 0.75, Ease.outExpo);
    const out = 1 + 1.4 * (1 - q), fx = 960 + (x - 960) * out, fy = 540 + (y - 540) * out;
    const px = lerp(fx, 960, col), py = lerp(fy, 540, col);
    const dx = (x < 960 ? -1 : 1) * 14 * drift, dy = -10 * drift * (i % 2 ? 1 : -1);
    show(el, prog(t, a, a + 0.25) * (1 - prog(t, 38.05, 38.22)));
    tf(el, `translate(${f2(px - x + dx)}px,${f2(py - y + dy)}px) translate(-50%,-50%) rotateY(${f2(ry * (1 - 0.4 * drift) + (1 - q) * ry * 2)}deg) scale(${((0.6 + 0.4 * q) * (1 - 0.95 * col)).toFixed(4)})`);
    const bl = 10 * (1 - q) + 6 * col;
    st(el, 'filter', bl > 0.1 ? `blur(${f2(bl)}px)` : 'none');
  });
}

function render(t) {
  t = clamp(t, 0, DUR);
  // The ending (ring and wordmark) was timed before the montage; run it MONT seconds late.
  const tt = t < MONT_A ? t : t < MONT_A + MONT ? MONT_A - 0.0001 : t - MONT;
  if (VERT) { const c = cam(t, tt); tf(R.stage, `translate(${f2(FW / 2 - c.x * c.z)}px,${f2(FH / 2 - c.y * c.z)}px) scale(${c.z.toFixed(4)})`); }
  renderBg(t, tt); renderOffice(t); renderMontage(t); renderCab(t); renderSite(t); renderYard(t); renderPhone(t); renderLive(t);
  renderWtn(t); renderPacket(t); renderRing(tt); renderEnd(tt); renderCaptions(t); renderFx(t, tt);
}

/* ── Playback ──────────────────────────────────────────────────────────── */
const params = new URLSearchParams(location.search);
const RENDER = params.has('render');
let now = parseFloat(params.get('t') || '0'), playing = !RENDER && !params.has('paused'), last = 0;

function fit() {
  const stage = VERT ? $('frame') : $('stage');
  if (RENDER) { stage.style.transform = 'none'; return; }
  stage.style.transform = `scale(${Math.min(innerWidth / FW, innerHeight / FH)})`;
}

window.seek = (t) => { now = t; render(t); };
window.filmReady = (async () => {
  if (RENDER) document.body.classList.add('render');
  await Promise.all(['400 16px Inter', '500 16px Inter', '600 16px Inter', '700 16px Inter', '800 16px Inter', '500 16px "Space Grotesk"', '600 16px "Space Grotesk"', '700 16px "Space Grotesk"']
    .map((f) => document.fonts.load(f)));
  await document.fonts.ready;
  init();
  // Every app screen is an image: wait until they're all decoded, so no frame shows a gap.
  await Promise.all(Array.from(document.images).map((im) => im.decode().catch(() => console.warn('image failed: ' + im.src))));
  fit(); render(now);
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
