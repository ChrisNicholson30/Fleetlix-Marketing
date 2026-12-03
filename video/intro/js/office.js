/* The office display. Every pixel on it is the real Fleetlix scheduler, captured
   from the app (dark theme) with made-up data; see capture/README.md. The film
   only moves the camera, the cursor and the one job being dragged. */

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

function buildOffice() {
  const img = (id, src, extra = '') => `<img class="shot" id="${id}" src="screens/${src}.webp" alt="" decoding="sync"${extra}>`;
  $('officeCam').innerHTML = `
  <div id="displayWrap">
    <div id="displayShadow"></div>
    <div id="display">
      <div class="dsp-screen" id="dspScreen">
        ${img('schStart', 'office-scheduler-start')}
        ${img('schPatch', 'office-scheduler-assigned')}
        ${img('schAssigned', 'office-scheduler-assigned')}
        ${img('schDone', 'office-scheduler-done')}
        <img id="tileLane" class="tile" src="screens/office-tile-assigned.webp" alt="" decoding="sync">
        <img id="tileDone" class="tile" src="screens/office-tile-done.webp" alt="" decoding="sync">
        <img id="tileDrag" class="tile" src="screens/office-tile-start.webp" alt="" decoding="sync">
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
}

/* The office's live view of the job while the driver is on the road: the real
   scheduler hover card (Status · En route, Sam Reid · KX24 RTL). */
function buildLiveCard() {
  $('liveLayer').innerHTML = `<div id="liveCard">
      <div class="live-chrome"><i></i><i></i><i></i><span>Office · Scheduler</span><b><span class="livedot"></span>Live</b></div>
      <img src="screens/office-live-status.webp" alt="" decoding="sync">
    </div>`;
}
