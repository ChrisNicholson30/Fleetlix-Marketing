/* Office scene: a floating display running the (made-up) Today board. */

const SCHED = { left: 100, top: 282, w: 956, h: 590, tl: 194, pxh: 93, h0: 8 };
const LANE_TOP = (i) => 162 + i * 80; // driver lanes; unallocated row is at 88
const NEW_JOB = { start: 11.5, end: 12.85 };
const NEW_JOB_W = (NEW_JOB.end - NEW_JOB.start) * SCHED.pxh - 6;
const jobX = (h) => SCHED.tl + (h - SCHED.h0) * SCHED.pxh;

const DRIVERS = [
  { name: 'Sam Reid', reg: 'KX24 RTL', init: 'SR', col: '#ff8f66', jobs: [[8, 9, 'del', 'Delivery', 'Bell & Co'], [9.25, 10.5, 'col', 'Collection', 'Fernhill School'], [10.75, 11.25, 'tip', 'Tip run', 'Yard 2'], [13.25, 14.75, 'trd', 'Trade round 4', 'City Centre'], [15, 16, 'del', 'Delivery', 'Moss Lane']] },
  { name: 'Aisha Khan', reg: 'SN70 KRW', init: 'AK', col: '#ffb02e', jobs: [[8.25, 9.75, 'del', 'Skip delivery', 'Orchard Road'], [10, 11.5, 'exc', 'Skip exchange', 'Harbour Flats'], [12, 13, 'col', 'Collection', 'St Anne’s'], [13.5, 15.5, 'trd', 'Trade round 2', 'West End']] },
  { name: 'Tom Brodie', reg: 'SF19 WMX', init: 'TB', col: '#22c9f5', jobs: [[8, 10, 'col', 'RoRo collection', 'North Dock'], [10.5, 12, 'del', 'Delivery', 'Kelvin Works'], [12.5, 14, 'exc', 'Skip exchange', 'Bridge Street'], [14.25, 15.75, 'col', 'Collection', 'Park Lane']] },
  { name: 'Euan Grant', reg: 'SY22 LDN', init: 'EG', col: '#35e08d', jobs: [[8.5, 9.5, 'del', 'Delivery', 'Ashfield'], [9.75, 11.75, 'trd', 'Trade round 1', 'Merchant Row'], [12.25, 13.25, 'col', 'Collection', 'Eastgate'], [14, 16, 'exc', 'Skip exchange', 'Riverside']] },
  { name: 'Lena Novak', reg: 'SK23 PLT', init: 'LN', col: '#b9a3ff', jobs: [[8, 9.25, 'col', 'Collection', 'North Quay'], [9.5, 10.25, 'tip', 'Tip run', 'Yard 1'], [10.5, 12, 'del', 'Skip delivery', 'Linden Avenue'], [13, 14.5, 'exc', 'Skip exchange', 'Hope Street'], [15, 16, 'col', 'Collection', 'Mill Road']] },
];

function buildOffice() {
  const rail = ['home', 'cal', 'map', 'truck', 'scale', 'doc', 'invoice', 'chart']
    .map((n, i) => `<div class="ri${i === 1 ? ' on' : ''}">${ic(n, 21)}</div>`).join('');

  let sched = `
    <div class="sched-title"><b>Scheduler</b><span>Thursday · 5 drivers · 23 jobs</span></div>
    <div class="legend"><span><i style="background:var(--ui-cyan)"></i>Delivery</span><span><i style="background:var(--ui-green)"></i>Collection</span><span><i style="background:var(--ui-amber)"></i>Exchange</span><span><i style="background:var(--ui-violet)"></i>Trade round</span></div>`;
  for (let hh = 8; hh <= 16; hh++) {
    sched += `<div class="hour" style="left:${jobX(hh)}px">${String(hh).padStart(2, '0')}:00</div>`;
    sched += `<div class="vline" style="left:${jobX(hh)}px"></div>`;
  }
  sched += `<div class="lane unalloc" style="top:88px;height:64px"><div class="lane-name"><div><b class="ua">Unallocated</b><span id="uaCount">0 jobs</span></div></div></div>`;
  DRIVERS.forEach((d, i) => {
    sched += `<div class="lane drv" style="top:${LANE_TOP(i)}px;height:72px"${i === 0 ? ' id="laneSam"' : ''}>
      <div class="lane-name"><div class="avatar" style="background:${d.col}">${d.init}</div><div><b>${d.name}</b><span>${d.reg}</span></div></div></div>`;
    d.jobs.forEach(([a, b, type, title, sub]) => {
      const x = jobX(a), w = (b - a) * SCHED.pxh - 6;
      const narrow = w < 70;
      sched += `<div class="chip t-${type}${b <= 10.95 ? ' done' : ''}" style="left:${x}px;top:${LANE_TOP(i) + 10}px;width:${w}px;height:52px${narrow ? ';padding-top:16px' : ''}"><b>${title}</b>${narrow ? '' : `<span>${sub}</span>`}</div>`;
    });
  });
  sched += `<div id="nowLine" data-t="10:58"></div>`;
  sched += `<div id="newJob"><div id="jobPulse"></div><b>Skip exchange</b><span>Calder Homes</span><div class="badge">NEW</div>
      <div id="newJobDone"><b>Skip exchange</b><span>✓ Complete 11:41</span></div></div>`;
  sched += `
    <div id="lixPop">
      <div class="lix-head">${ic('sparkle', 16, 1.8, '#ffb02e')}<span class="g">Lix suggestion</span><time>just now</time></div>
      <div class="lix-who"><div class="avatar" style="background:#ff8f66">SR</div><div><b>Assign to Sam Reid</b><span>KX24 RTL · 8yd skip loader</span></div></div>
      <ul class="lix-why">
        <li>${ic('route', 16)}1.8 miles away, nearest free truck</li>
        <li>${ic('clock', 16)}Free from 11:15 to 13:15</li>
        <li>${ic('bin', 16)}Empty 8yd skip already on board</li>
      </ul>
      <div class="lix-act"><div class="btn btn-amber" id="approveBtn">${ic('check', 16, 2.4)}Approve</div><div class="btn btn-ghost">Choose another</div></div>
      <div class="lix-note">Nothing changes until you approve.</div>
    </div>`;

  const kpis = [
    ['Jobs Today', '<span id="kJobs">46</span>', '<div class="sub" id="kJobsSub">+6 on last Thursday</div>', ic('cal', 16)],
    ['Drivers Out', '<span id="kDrv">12</span><small>/ 14</small>', '<div class="sub">2 at the depot</div>', ic('truck', 16)],
    ['Needs Attention', '<span id="kAttn">2</span>', '<div class="sub" style="color:var(--ui-amber)">Oldest 2h 10m</div>', '<span class="livedot" style="background:var(--ui-amber);box-shadow:0 0 0 3px rgba(255,176,46,.18)"></span>'],
    ['Completed', '<span id="kDone">31</span>', '<div class="bar"><i id="kDoneBar" style="width:67%"></i></div>', ic('check', 16)],
  ].map(([l, v, s, i], k) => `<div class="card kpi" style="left:${100 + k * 332}px;top:170px;width:316px;height:92px"><div class="lbl">${i}${l}</div><div class="val">${v}</div>${s}</div>`).join('');

  const map = buildMiniMap();

  const html = `
  <div id="displayWrap">
    <div id="displayShadow"></div>
    <div id="display">
      <div class="dsp-screen" id="dspScreen">
        <aside class="rail"><div style="height:58px"></div>${rail}</aside>
        <header class="topbar">
          <div style="display:flex;align-items:center;padding-right:22px;margin-right:2px;border-right:1px solid var(--ui-line2);height:26px">${wordmarkSVG(14)}</div><div class="tenant"><div class="dot">RW</div>Riverside Waste Co.${ic('chevDown', 16)}</div>
          <div class="search">${ic('search', 17)}Search jobs, customers, vehicles…<kbd>⌘K</kbd></div>
          <div class="top-right"><div class="lix-btn">${ic('sparkle', 15, 1.8, '#ffb02e')}Ask Lix</div>${ic('bell', 21)}<div class="avatar" style="background:#22c9f5">MR</div></div>
        </header>
        <div class="abs" style="left:100px;top:92px"><div class="eyebrow-ui">Office · Thu 03/12/2026</div><div class="dsp-title">Today</div></div>
        <div class="abs" style="right:28px;top:104px;display:flex;gap:12px;align-items:center"><div class="seg"><span class="on">Day</span><span>Week</span></div><div class="btn btn-amber">+ New Job</div></div>
        ${kpis}
        <section class="card" id="schedCard" style="left:${SCHED.left}px;top:${SCHED.top}px;width:${SCHED.w}px;height:${SCHED.h}px">${sched}</section>
        <section class="card" style="left:1076px;top:282px;width:336px;height:300px;overflow:hidden">
          <div class="map-head">Live Map<span><i class="livedot"></i>12 on the road</span></div>${map}</section>
        <section class="card" style="left:1076px;top:598px;width:336px;height:274px">
          <div class="attn-head">Needs Attention <span class="count">2</span></div>
          <div class="attn-item" style="top:52px;--c:var(--ui-amber)"><b>Container overstay</b><span>40yd RoRo · North Dock · 9 days</span></div>
          <div class="attn-item" style="top:124px;--c:var(--ui-red)"><b>Ticket missing a tare</b><span>SF19 WMX · Yard 2 · 08:12</span></div>
          <div class="attn-item" style="top:196px;--c:var(--ui-cyan)"><b>Schedule change requested</b><span>Hope Street · move to Friday</span></div>
        </section>
        <div class="dsp-toast" id="toastA" style="top:80px"><div class="ic" style="background:rgba(255,176,46,.16);color:var(--ui-amber)">${ic('bolt', 18)}</div><div><b>New website booking</b><br>Calder Homes · 8yd skip exchange</div><div class="tline" style="background:var(--ui-amber)"></div></div>
        <div class="dsp-toast" id="toastB" style="top:80px"><div class="ic" style="background:rgba(34,201,245,.16);color:var(--ui-cyan)">${ic('check', 18, 2.4)}</div><div><b>Assigned to Sam Reid</b><br>Driver notified · approved by Maya R.</div><div class="tline" style="background:var(--ui-cyan)"></div></div>
        <div class="dsp-toast" id="toastC" style="top:80px"><div class="ic" style="background:rgba(34,201,245,.16);color:var(--ui-cyan)">${ic('invoice', 18)}</div><div><b>Invoice INV-10482 ready</b><br>Calder Homes · £286.80 inc. VAT</div><div class="tline" style="background:var(--ui-cyan)"></div></div>
        <div class="dsp-toast" id="toastD" style="top:148px"><div class="ic" style="background:rgba(53,224,141,.14);color:var(--ui-green)">${ic('doc', 18)}</div><div><b>Transfer note filed</b><br>WTN-26-04812 · signed by both parties</div><div class="tline" style="background:var(--ui-green)"></div></div>
        <div id="dTap"></div>
        <svg id="cursor" viewBox="0 0 28 28"><path d="M5 3.5v19.2l5.3-5.1 3.4 7.8 3.4-1.5-3.4-7.6h7.3z" fill="#fff" stroke="#0b0d10" stroke-width="1.4" stroke-linejoin="round"/></svg>
      </div>
      <div id="sheen"></div>
    </div>
  </div>`;
  $('officeCam').innerHTML = html;
}

/* Small live map with moving vehicles. */
const MINI_PATHS = [
  'M-10 70 C 60 60, 110 110, 170 100 S 280 60, 350 80',
  'M40 260 C 70 200, 60 150, 120 120 S 200 40, 230 -10',
  'M-10 190 C 80 200, 150 170, 220 190 S 300 230, 350 210',
  'M300 270 C 270 220, 280 160, 250 120 S 260 40, 300 -10',
  'M-10 130 C 50 140, 90 170, 140 220 S 230 260, 260 270',
];
function buildMiniMap() {
  let roads = '';
  MINI_PATHS.forEach((d, i) => { roads += `<path id="mp${i}" d="${d}" stroke="#263240" stroke-width="${i === 0 || i === 2 ? 7 : 5}" fill="none" stroke-linecap="round"/>`; });
  let minor = '';
  for (let i = 0; i < 9; i++) minor += `<path d="M${i * 42 - 10} -10 L ${i * 42 + 30} 270" stroke="#18202a" stroke-width="2"/>`;
  for (let i = 0; i < 7; i++) minor += `<path d="M-10 ${i * 44} L 350 ${i * 44 + 20}" stroke="#18202a" stroke-width="2"/>`;
  let dots = '';
  const cols = ['#ff8f66', '#ffb02e', '#22c9f5', '#35e08d', '#b9a3ff'];
  cols.forEach((c, i) => { dots += `<g id="md${i}"><circle r="11" fill="${c}" opacity=".18"/><circle r="5" fill="${c}" stroke="#0b1019" stroke-width="2"/></g>`; });
  return `<svg width="336" height="256" viewBox="0 0 336 256" style="position:absolute;left:0;top:44px">
    <rect width="336" height="256" fill="#0d131b"/>
    <path d="M-10 236 C 60 210, 120 236, 190 214 S 300 170, 350 186 L 350 270 L -10 270 Z" fill="#0b2433"/>
    <path d="M220 20 h70 v50 h-70z" fill="#0f2219" rx="8"/>
    ${minor}${roads}
    <circle cx="150" cy="148" r="5" fill="#fff"/><circle cx="150" cy="148" r="11" fill="none" stroke="#fff" stroke-opacity=".4"/>
    ${dots}</svg>`;
}
