/* The office display. Every pixel on it is the real Fleetlix scheduler, captured
   from the app (dark theme) with made-up data; see capture/README.md. The film
   adds the build-in, the camera, the cursor, the dragged job and the DONE pop. */

// Rects in display-screen pixels (the captures are 1440×900 CSS px at 2x).
const TILE = {
  start: { x: 18, y: 395, w: 126, h: 81 },     // Calder Homes in Unallocated
  lane: { x: 1156, y: 555, w: 104, h: 81 },    // the same job in Sam Reid's lane
};
// The x8 tile captures include 6 px of board around the tile.
const TILE_CLIP = {
  start: { x: 12, y: 389, w: 138, h: 93 },
  lane: { x: 1150, y: 549, w: 116, h: 93 },
};
const centre = (r) => [r.x + r.w / 2, r.y + r.h / 2];
// The board builds itself on the way in: the header, then each column of the real
// scheduler rises into place. [x, y, w, h] in display px.
const BUILD = [[0, 0, 1440, 276], [12, 276, 138, 624], [154, 276, 137, 624],
  ...Array.from({ length: 9 }, (_, i) => [310 + i * 120, 276, 118, 624])];

function buildOffice() {
  const img = (id, src, extra = '') => `<img class="shot" id="${id}" src="screens/${src}.webp" alt="" decoding="sync"${extra}>`;
  $('officeCam').innerHTML = `
  <div id="displayWrap">
    <div id="displayShadow"></div>
    <div id="display">
      <div class="dsp-screen" id="dspScreen">
        <div id="build">${BUILD.map((b, i) => `<div class="strip" id="bs${i}" style="left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px"><img src="screens/office-scheduler-start.webp" alt="" decoding="sync" style="left:${-b[0]}px;top:${-b[1]}px"></div>`).join('')}</div>
        ${img('schStart', 'office-scheduler-start')}
        ${img('schPatch', 'office-scheduler-assigned')}
        ${img('schAssigned', 'office-scheduler-assigned')}
        ${img('schDone', 'office-scheduler-done')}
        <img id="tileLane" class="tile" src="screens/office-tile-assigned.webp" alt="" decoding="sync">
        <img id="tileDone" class="tile" src="screens/office-tile-done.webp" alt="" decoding="sync">
        <img id="tileDrag" class="tile" src="screens/office-tile-start.webp" alt="" decoding="sync">
        <div id="tilePopRing"></div>
        <img id="tilePop" class="tile" src="screens/office-tile-done.webp" alt="" decoding="sync">
        <div id="dTap"></div>
        <svg id="cursor" viewBox="0 0 28 28"><path d="M5 3.5v19.2l5.3-5.1 3.4 7.8 3.4-1.5-3.4-7.6h7.3z" fill="#fff" stroke="#0b0d10" stroke-width="1.4" stroke-linejoin="round"/></svg>
        <svg id="grab" viewBox="0 0 28 28"><path d="M9 13V6.5a1.6 1.6 0 0 1 3.2 0V12m0-6.8a1.6 1.6 0 0 1 3.2 0V12m0-5.2a1.6 1.6 0 0 1 3.2 0V13m0-3.6a1.6 1.6 0 0 1 3.2 0v7.4c0 4-2.8 7-6.6 7h-1.4c-2.4 0-3.8-1-5.2-2.8L5.4 16.4a1.7 1.7 0 0 1 2.6-2.2L9 15.4" fill="#fff" stroke="#0b0d10" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>
      </div>
      <div id="sheen"></div>
    </div>
  </div>`;
  const place = (el, r) => Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
  place($('tileLane'), TILE_CLIP.lane);
  place($('tileDone'), TILE_CLIP.lane);
  place($('tileDrag'), TILE_CLIP.start);
  place($('tilePop'), TILE_CLIP.lane);
  place($('tilePopRing'), { x: TILE.lane.x - 6, y: TILE.lane.y - 6, w: TILE.lane.w + 12, h: TILE.lane.h + 12 });
}

/* Before the logo: the real screens from the film gather around the board. */
const MONTAGE = FEED ? [
  // Feed cut: smaller cards, a row above the board and a row below it (the frame sees y −135–1215).
  ['office-live-status', 290, 610, 70, 12, 0.00, 14],
  ['yard-weighout-filled', 300, 960, 60, -3, 0.08, 14],
  ['driver-run-done', 150, 1300, 70, -14, 0.16, 22],
  ['driver-run-enroute', 175, 640, 1015, 14, 0.05, 24],
  ['yard-wtn', 400, 960, 1000, 3, 0.13, 10],
  ['driver-signoff-signed', 175, 1290, 1015, -14, 0.20, 24],
] : VERT ? [
  // Vertical cut: a row above the board and a row below it (stage px; the frame sees x 420–1500, y −420–1500).
  ['office-live-status', 300, 640, 30, 12, 0.00, 14],
  ['yard-weighout-filled', 320, 972, 20, -3, 0.08, 14],
  ['driver-run-done', 190, 1300, 40, -14, 0.16, 26],
  ['driver-run-enroute', 230, 610, 1085, 14, 0.05, 30],
  ['yard-wtn', 420, 968, 1050, 3, 0.13, 10],
  ['driver-signoff-signed', 190, 1305, 1075, -14, 0.20, 26],
] : [
  // src, width, final centre x, y, rotateY, delay, radius
  ['office-live-status', 290, 190, 330, 16, 0.00, 14],
  ['driver-run-enroute', 230, 455, 560, 12, 0.08, 30],
  ['driver-signoff-signed', 185, 215, 790, 14, 0.16, 26],
  ['yard-weighout-filled', 330, 1505, 300, -14, 0.05, 14],
  ['driver-run-done', 185, 1785, 560, -16, 0.13, 26],
  ['yard-wtn', 440, 1560, 800, -12, 0.20, 10],
];
function buildMontage() {
  $('montage').innerHTML = MONTAGE.map(([src, w, x, y, ry, , r], i) =>
    `<div class="mcard" id="mc${i}" style="width:${w}px;left:${x}px;top:${y}px;border-radius:${r}px"><img src="screens/${src}.webp" alt="" decoding="sync"></div>`).join('');
}

/* The office's live view of the job while the driver is on the road: the real
   scheduler hover card (Status · En route, Sam Reid · KX24 RTL). */
function buildLiveCard() {
  // Vertical cut: the status travels up from the phone's job card to the office card above it.
  const beam = VERT ? 'M882 724 C 1030 700, 1215 560, 1092 410' : 'M1212 449 C 1080 230, 820 300, 632 529';
  $('liveLayer').innerHTML = `<div id="liveWrap"><div id="liveCard">
      <div class="live-chrome"><i></i><i></i><i></i><span>Office · Scheduler</span><b><span class="livedot"></span>Live</b></div>
      <img src="screens/office-live-status.webp" alt="" decoding="sync">
      <div id="liveGlow"></div>
    </div></div>
    <svg id="beam" width="1920" height="1080" viewBox="0 0 1920 1080">
      <path id="beamPath" d="${beam}" fill="none" stroke="rgba(34,201,245,.28)" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/>
      ${[0, 1, 2].map((i) => `<g id="bp${i}"><circle r="16" fill="rgba(34,201,245,.18)"/><circle r="6" fill="#22c9f5"/></g>`).join('')}
    </svg>`;
}
