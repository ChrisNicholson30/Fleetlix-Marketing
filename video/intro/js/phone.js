/* Driver phone: one device carried through cab, route and site scenes. */

/* Navigation map, in map units. The puck stays at NAV_ANCHOR on screen. */
const NAV_ANCHOR = [196, 540];
const NAV_ROUTE = 'M 540 1330 L 540 1010 Q 540 950 480 950 L 290 950 Q 230 950 230 890 L 230 640 Q 230 580 290 580 L 400 580';
const NAV_TURNS = [ // map-unit distance along route at each manoeuvre, label
  { at: 350, road: 'Kelvin Road', icon: 'turnL' },
  { at: 640, road: 'Linden Park', icon: 'turnR' },
  { at: 1010, road: 'Destination on the right', icon: 'pin' },
];

function buildNavMap() {
  let g = '';
  // Blocks with building footprints.
  const xs = [-200, 120, 230, 400, 540, 720, 900, 1100];
  const ys = [-100, 300, 580, 760, 950, 1150, 1400];
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      const x0 = xs[i] + 18, y0 = ys[j] + 18, x1 = xs[i + 1] - 18, y1 = ys[j + 1] - 18;
      if (x1 - x0 < 30 || y1 - y0 < 30) continue;
      const park = (i === 3 && j === 1) || (i === 5 && j === 4);
      g += `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="10" fill="${park ? '#0f2a1f' : '#121a24'}"/>`;
      if (!park) {
        for (let k = 0; k < 4; k++) {
          const r = rnd(i * 31 + j * 7 + k);
          const bw = 30 + r * 50, bh = 26 + rnd(r * 9) * 40;
          const bx = x0 + 10 + rnd(i + k * 3.1 + j) * Math.max(0, x1 - x0 - bw - 20);
          const by = y0 + 10 + rnd(j + k * 5.7 + i) * Math.max(0, y1 - y0 - bh - 20);
          g += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="#18222e"/>`;
        }
      }
    }
  }
  // River with a rail bridge crossing Main Road (the low bridge the route avoids).
  g += `<path d="M -300 720 C 0 680, 200 760, 420 700 S 800 640, 1200 700 L 1200 800 C 800 740, 600 800, 420 800 S 0 780, -300 820 Z" fill="#0b2433"/>`;
  // Roads.
  const road = (d, w, c = '#2a3542') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  [120, 230, 400, 720, 900].forEach((x) => { g += road(`M ${x} -200 L ${x} 1500`, 16); });
  [300, 580, 1150].forEach((y) => { g += road(`M -300 ${y} L 1300 ${y}`, 16); });
  g += road('M -300 950 L 1300 950', 26, '#33414f');
  g += road('M 540 -200 L 540 1500', 30, '#33414f');
  g += `<path d="M 470 742 L 610 742" stroke="#6b5a3d" stroke-width="10" stroke-dasharray="6 6"/>`;
  g += `<text x="560" y="1240" fill="#7d8a97" font-size="22" font-weight="600" font-family="Inter" transform="rotate(-90 560 1240)">Main Road</text>`;
  g += `<text x="300" y="935" fill="#7d8a97" font-size="22" font-weight="600" font-family="Inter">Kelvin Road</text>`;
  g += `<text x="250" y="820" fill="#7d8a97" font-size="20" font-weight="600" font-family="Inter" transform="rotate(-90 250 820)">Linden Park</text>`;
  // Avoided restriction: blocked stretch and a marker.
  g += `<path d="M 540 930 L 540 760" stroke="#ff7a70" stroke-width="8" stroke-dasharray="2 12" stroke-linecap="round" opacity=".75"/>`;
  g += `<g transform="translate(540 742)"><circle r="26" fill="#ffb02e"/><g transform="translate(-13 -13) scale(1.08)" stroke="#1a1d21" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round">${ICON.bridge}</g></g>`;
  // Route.
  g += `<path id="navRouteGlow" d="${NAV_ROUTE}" stroke="rgba(34,201,245,.35)" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path id="navRoute" d="${NAV_ROUTE}" stroke="#22c9f5" stroke-width="14" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  g += `<path id="navDone" d="${NAV_ROUTE}" stroke="#3a4655" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Destination.
  g += `<g transform="translate(400 580)"><circle r="34" fill="rgba(255,138,0,.2)" id="navDestPulse"/><circle r="17" fill="#FF8A00" stroke="#fff" stroke-width="4"/></g>`;
  return `<svg width="393" height="852" viewBox="0 0 393 852" style="position:absolute;inset:0"><rect width="393" height="852" fill="#0c121a"/>
    <g id="navMap">${g}</g>
    <g id="navPuck"><circle r="34" fill="rgba(34,201,245,.18)"/><circle r="21" fill="#fff"/><path d="M0 -13 L10 10 L0 5 L-10 10 Z" fill="#0098C7"/></g></svg>`;
}

/* A small vector skip for the camera and thumbnail. */
function skipArt(w, h) {
  return `<svg width="${w}" height="${h}" viewBox="0 0 360 300" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="camSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3e5c"/><stop offset="1" stop-color="#55607a"/></linearGradient>
    <linearGradient id="camSkip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14a9d8"/><stop offset="1" stop-color="#006d90"/></linearGradient></defs>
    <rect width="360" height="300" fill="url(#camSky)"/><rect y="200" width="360" height="100" fill="#20252c"/>
    <rect x="0" y="150" width="360" height="52" fill="#18202a"/>
    <path d="M90 120 L270 120 L245 232 L115 232 Z" fill="url(#camSkip)"/>
    <path d="M105 112 L140 92 L170 110 L205 88 L240 104 L262 120 L98 120Z" fill="#6b6460"/>
    <path d="M150 98 l40 -6 l3 10 l-40 6z" fill="#a0673a"/><path d="M210 92 l26 10 l-6 8 l-26 -10z" fill="#8d8f93"/>
    <path d="M125 140 L235 140 M128 165 L232 165 M131 190 L229 190" stroke="rgba(0,0,0,.22)" stroke-width="5"/>
    <circle cx="98" cy="128" r="7" fill="#0d2a36"/><circle cx="262" cy="128" r="7" fill="#0d2a36"/></svg>`;
}

const SIGNATURE = 'M18 118 C 30 70, 52 40, 58 62 C 64 88, 40 128, 54 130 C 70 132, 82 84, 96 86 C 108 88, 92 124, 106 126 C 122 128, 128 96, 140 98 C 150 100, 140 122, 152 122 C 170 122, 176 70, 190 72 C 204 74, 186 132, 204 128 C 222 124, 236 96, 260 100 C 280 104, 300 112, 330 96';

function buildPhone() {
  const status = `<div class="statusbar"><span id="sbTime" class="tnum">11:02</span><span class="icons">${ic('signal', 18, 2.4, '#fff')}${ic('wifi', 18, 2.2, '#fff')}<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="#fff" stroke-opacity=".5" fill="none"/><rect x="2" y="2" width="17" height="9" rx="2" fill="#fff"/><rect x="24.5" y="4.5" width="2" height="4" rx="1" fill="#fff" fill-opacity=".5"/></svg></span></div>`;

  const lock = `<div class="scr" id="scrLock">
      <div class="lock-date">Thursday 3 December</div>
      <div class="lock-time tnum">11:02</div>
      <div id="notif"><div id="notifGlow"></div>
        <div class="row1">${wordmarkSVG(11)}<time>now</time></div>
        <h4>New job assigned</h4>
        <p>Skip exchange · Calder Homes, G51 · 11:30</p></div>
      <div class="lock-bottom"><i>${ic('torch', 22)}</i><i>${ic('camera', 22)}</i></div>
    </div>`;

  const run = `<div class="scr" id="scrRun" style="background:var(--ui-canvas)">
      <div class="pad" style="top:66px"><div class="p-eyebrow">Driver · KX24 RTL</div><div class="p-h1">My Run</div></div>
      <div class="avatar abs" style="right:20px;top:74px;width:44px;height:44px;background:#ff8f66;font-size:14px">SR</div>
      <div class="p-card pad" style="top:152px;height:72px;display:flex;align-items:center;gap:12px;padding:0 16px">
        <div style="width:36px;height:36px;border-radius:11px;background:rgba(53,224,141,.14);display:grid;place-items:center;color:var(--ui-green)">${ic('shield', 20)}</div>
        <div><b style="font-size:14px;color:var(--ui-ink)">Checks done</b><div style="font-size:12.5px;color:var(--ui-muted);margin-top:2px">06:52 · no defects</div></div>
        <div style="margin-left:auto;text-align:right"><b style="font-size:14px;color:var(--ui-ink)" class="tnum">4 of 7</b><div style="width:86px;height:6px;border-radius:6px;background:var(--ui-sunken);margin-top:7px;overflow:hidden"><i style="display:block;width:57%;height:100%;background:var(--ui-amber);border-radius:6px"></i></div></div>
      </div>
      <div class="pad p-label" style="top:248px">Next Up</div>
      <div id="runNew" style="top:274px"><div class="time tnum">11:30</div><div class="badge">NEW</div><h3>Skip exchange</h3><p>Calder Homes · Linden Park, G51</p>
        <div class="pills"><span class="pill">8yd skip</span><span class="pill">${ic('route', 14)}1.8 mi</span><span class="pill">EWC 17 09 04</span></div></div>
      <div class="pad p-label" style="top:450px">Later Today</div>
      <div class="run-row" style="top:476px;--c:var(--ui-violet)"><div class="bar"></div><div class="tm">13:15</div><div><b>Trade round 4</b><span>City Centre · 38 stops</span></div></div>
      <div class="run-row" style="top:550px;--c:var(--ui-cyan)"><div class="bar"></div><div class="tm">15:00</div><div><b>Delivery</b><span>Moss Lane Garage · 8yd skip</span></div></div>
      <div class="pad p-label" style="top:638px">Done</div>
      <div class="run-row" style="top:664px;--c:var(--ui-green);opacity:.7"><div class="bar"></div><div><b>4 jobs complete</b><span>Bell & Co · Fernhill School · Yard 2 · +1</span></div><div style="margin-left:auto;color:var(--ui-green)">${ic('check', 20, 2.4)}</div></div>
      <div class="tabbar"><div class="on">${ic('route', 22)}Run</div><div>${ic('map', 22)}Map</div><div>${ic('shield', 22)}Checks</div><div>${ic('msg', 22)}Messages</div></div>
    </div>`;

  const job = `<div class="scr" id="scrJob"><div id="jobSheet"><div class="grab"></div>
      <div class="abs" style="left:20px;right:20px;top:28px;height:150px;border-radius:18px;overflow:hidden;background:#0c121a">
        <svg width="353" height="150" viewBox="0 0 353 150"><rect width="353" height="150" fill="#0d141c"/>
          <path d="M0 40 H353 M0 110 H353 M70 0 V150 M200 0 V150 M300 0 V150" stroke="#1e2833" stroke-width="10"/>
          <path d="M0 78 C 80 70, 140 96, 353 80" stroke="#0b2433" stroke-width="26" fill="none"/>
          <path id="jobRoute" d="M40 140 L 70 110 L 200 110 L 200 40 L 262 40" stroke="#22c9f5" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="40" cy="140" r="7" fill="#fff"/><circle cx="262" cy="40" r="9" fill="#FF8A00" stroke="#fff" stroke-width="3"/></svg>
        <div class="pill abs" style="left:12px;top:12px;background:rgba(11,16,25,.85)">${ic('clock', 14)}<span class="tnum">6 min · 1.8 mi</span></div>
      </div>
      <div class="abs" style="left:20px;right:20px;top:196px">
        <div style="display:flex;align-items:center;gap:10px"><div class="p-h1" style="font-size:26px;margin:0">Skip exchange</div><span class="pill" style="background:rgba(255,176,46,.16);color:var(--ui-amber)">11:30</span></div>
        <div style="font-size:14.5px;color:var(--ui-ink2);margin-top:5px">Calder Homes · Linden Park, Ibrox G51</div>
      </div>
      <div class="abs" style="left:20px;right:20px;top:266px">
        <div class="detail-row"><div class="ic">${ic('recycle', 19)}</div><div><b>Swap</b><span>8yd full out · 8yd empty in</span></div></div>
        <div class="detail-row"><div class="ic">${ic('bin', 19)}</div><div><b>Waste</b><span>17 09 04 · Mixed construction</span></div></div>
        <div class="detail-row"><div class="ic">${ic('key', 19)}</div><div><b>Access</b><span>Gate code at the site cabin</span></div></div>
        <div class="detail-row"><div class="ic">${ic('phone', 19)}</div><div><b>On site</b><span>J. Calder · site manager</span></div></div>
      </div>
      <div class="bigbtn cyan" id="startRoute" style="bottom:34px">${ic('route', 22, 2.2)}Start Route</div>
    </div></div>`;

  const nav = `<div class="scr" id="scrNav">${buildNavMap()}
      <div id="navInstr"><div class="turn" id="navTurnIc">${ic('turnL', 36, 2.6)}</div><div><div class="dist" id="navDist">350 m</div><div class="road" id="navRoad">Turn left onto Kelvin Road</div></div></div>
      <div id="navRestrict">${ic('bridge', 18, 2.2)}Low bridge 4.1 m avoided</div>
      <div id="navEta"><div class="arr tnum" id="navArr">11:27</div><div class="meta" id="navMeta">6 min · 1.8 mi</div><div class="end">End</div></div>
      <div id="navArrive"><div style="display:flex;align-items:center;gap:12px"><div style="width:44px;height:44px;border-radius:14px;background:rgba(255,138,0,.16);display:grid;place-items:center;color:var(--amber)">${ic('pin', 24)}</div>
        <div><div style="font-family:var(--display);font-size:24px;font-weight:700">You’ve arrived</div><div style="font-size:14px;color:var(--ui-ink2);margin-top:2px">Linden Park · Calder Homes · 11:27</div></div></div>
        <div class="bigbtn amber" id="startJob" style="bottom:46px">Start Job</div></div>
    </div>`;

  const steps = [
    ['camera', 'Photo of the skip', 'Before it’s lifted', `<div class="thumb" id="stThumb">${skipArt(52, 52)}</div>`],
    ['recycle', 'Waste code', 'Suggested by Lix', `<span class="pill" id="stCode" style="background:rgba(34,201,245,.14);color:var(--ui-cyan)">17 09 04</span>`],
    ['bin', 'Skip swapped', '8yd full out · empty in', `<div class="toggle" id="stToggle"><i></i></div>`],
    ['pen', 'Customer signature', 'J. Calder · site manager', `<svg id="stSig" width="70" height="34" viewBox="0 0 340 140"><path d="${SIGNATURE}" stroke="#c8d2dc" stroke-width="9" fill="none" stroke-linecap="round"/></svg>`],
  ].map(([i, b, s, right], k) => `<div class="step" style="top:${176 + k * 96}px"><div class="num">${k + 1}<div class="ok" id="ok${k}">${ic('check', 18, 3)}</div></div>
      <div><b>${b}</b><span>${s}</span></div><div class="right" id="stR${k}">${right}</div></div>`).join('');

  const stepScr = `<div class="scr" id="scrSteps">
      <div class="pad" style="top:64px;display:flex;align-items:center;gap:12px">
        <div style="width:40px;height:40px;border-radius:12px;background:var(--ui-tile);display:grid;place-items:center">${ic('back', 20)}</div>
        <div><div style="font-family:var(--display);font-size:22px;font-weight:700">Skip exchange</div><div style="font-size:13px;color:var(--ui-muted);margin-top:1px">Calder Homes · Linden Park</div></div>
      </div>
      <div class="pad" style="top:124px;display:flex;gap:8px"><span class="pill" style="background:rgba(53,224,141,.14);color:var(--ui-green)">${ic('clock', 14)}<span class="tnum" id="onSite">On site 0:00</span></span><span class="pill tnum" id="stepCount">0 of 4 done</span></div>
      ${steps}
      <div class="bigbtn" id="completeBtn" style="background:var(--ui-tile);color:var(--ui-muted)">${ic('check', 22, 2.6)}Complete Job</div>
    </div>`;

  const cam = `<div class="scr" id="scrCam">
      <div class="abs" style="left:0;right:0;top:110px;height:560px;overflow:hidden">${skipArt(393, 560)}
        <svg class="abs" style="inset:0" width="393" height="560"><path d="M131 0V560M262 0V560M0 187H393M0 373H393" stroke="rgba(255,255,255,.18)"/>
        <path d="M70 150h-30v-30M323 150h30v-30M70 420h-30v30M323 420h30v30" stroke="#FF8A00" stroke-width="4" fill="none" transform="translate(0 -10)"/></svg></div>
      <div class="abs" style="top:66px;width:100%;text-align:center;font-size:13px;font-weight:700;letter-spacing:.16em;color:#ffb02e">PHOTO OF THE SKIP</div>
      <div class="abs" style="left:50%;bottom:72px;width:84px;height:84px;margin-left:-42px;border-radius:50%;border:5px solid #fff;display:grid;place-items:center"><i id="shutter" style="display:block;width:64px;height:64px;border-radius:50%;background:#fff"></i></div>
      <div id="camFlash"></div>
    </div>`;

  const sign = `<div class="scr" id="scrSign"><div id="signSheet"><div class="grab"></div>
      <div class="abs" style="left:24px;top:30px"><div style="font-family:var(--display);font-size:24px;font-weight:700">Customer Signature</div><div style="font-size:14px;color:var(--ui-muted);margin-top:3px">Calder Homes · J. Calder, site manager</div></div>
      <div class="abs" style="left:20px;right:20px;top:108px;height:240px;border-radius:20px;background:#f2f0ea">
        <svg width="353" height="240" viewBox="0 0 353 240"><path d="M24 190 H329" stroke="#c9c4ba" stroke-width="2"/><text x="26" y="182" font-family="Inter" font-size="22" fill="#9aa1a8">×</text>
        <path id="sigPath" d="${SIGNATURE}" transform="translate(4 40) scale(.98)" stroke="#1A1D21" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      <div class="bigbtn amber" id="confirmSig" style="bottom:52px">Confirm</div>
    </div></div>`;

  const done = `<div class="scr" id="scrDone">
      <svg class="abs" style="left:96px;top:190px" width="200" height="200" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="86" fill="rgba(0,152,199,.16)"/>
        <circle id="doneRing" cx="100" cy="100" r="86" fill="none" stroke="#0098C7" stroke-width="8" stroke-linecap="round" transform="rotate(-90 100 100)"/>
        <path id="doneTick" d="M62 102 L88 128 L140 74" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div class="abs" style="top:420px;width:100%;text-align:center"><div style="font-family:var(--display);font-size:34px;font-weight:700">Job Complete</div>
        <div style="font-size:15px;color:var(--ui-ink2);margin-top:6px" class="tnum">11:41 · 14 min on site</div></div>
      <div class="p-card pad" style="top:520px;padding:6px 16px">
        <div class="detail-row" style="border:0"><div class="ic" style="color:var(--ui-cyan)">${ic('doc', 19)}</div><div><b>Transfer note</b><span>Ready to sign at the weighbridge</span></div></div>
        <div class="detail-row"><div class="ic" style="color:var(--ui-green)">${ic('camera', 19)}</div><div><b>Evidence</b><span>1 photo · signature · EWC</span></div></div>
      </div>
      <div class="bigbtn" style="bottom:40px;background:var(--ui-tile);color:var(--ui-ink)">Next: Weighbridge ${ic('chev', 20)}</div>
    </div>`;

  $('phone').innerHTML = `
    <div class="ph-btn" style="left:-3px;top:180px;height:34px"></div><div class="ph-btn" style="left:-3px;top:240px;height:64px"></div><div class="ph-btn" style="left:-3px;top:316px;height:64px"></div><div class="ph-btn" style="right:-3px;top:262px;height:100px"></div>
    <div class="ph-body"></div>
    <div class="ph-screen" id="phScreen">${lock}${run}${job}${nav}${stepScr}${cam}${sign}${done}
      ${status}<div class="ph-island"></div><div class="homebar"></div><div id="pTap"></div><div id="pTapRing"></div><div class="ph-glare"></div></div>`;
}
