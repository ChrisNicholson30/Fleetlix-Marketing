/* World scenes: cab windscreen, site, weighbridge yard, the loop ring and the end card.
   Everything is code-drawn SVG so it stays crisp at any render size. */

const GROUND = 822;   // ground line for site and yard
const HZ = 622;       // cab horizon
const PIVOT = [586, -112], ARM = 250, CHAIN = 100;
const PHI_STOW = -127.6, PHI_REACH = -21.6;

function wheelSVG(id, x) {
  let lugs = '';
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; lugs += `<circle cx="${(14 * Math.cos(a)).toFixed(2)}" cy="${(14 * Math.sin(a)).toFixed(2)}" r="3" fill="#20262d"/>`; }
  return `<g transform="translate(${x} -40)"><circle r="40" fill="#08090b"/><circle r="35.5" fill="none" stroke="#1b1f25" stroke-width="3"/>
    <g id="${id}"><circle r="23.5" fill="url(#rimG)"/><circle r="23.5" fill="none" stroke="#8a939d" stroke-width="1.5"/>${lugs}<circle r="7.5" fill="#2a3038"/><rect x="-2.2" y="-22" width="4.4" height="9" rx="1" fill="#c3cad1"/></g></g>`;
}

function truckSVG(p) {
  return `<g id="${p}Truck">
    <ellipse cx="330" cy="3" rx="370" ry="13" fill="rgba(0,0,0,.6)"/>
    <rect x="104" y="-92" width="528" height="22" rx="4" fill="#1b2027"/>
    <rect x="226" y="-106" width="398" height="16" rx="3" fill="#2b333d"/>
    <rect x="226" y="-106" width="398" height="3" fill="#4a5561"/>
    <rect x="612" y="-104" width="20" height="38" rx="3" fill="url(#hazard)"/>
    <rect x="178" y="-72" width="74" height="32" rx="9" fill="#20262e"/><rect x="184" y="-68" width="62" height="3" rx="1.5" fill="#3d4651"/>
    <rect x="268" y="-66" width="112" height="10" rx="3" fill="#2b333d"/>
    <path d="M378 -70 Q 380 -104 430 -104 L 512 -104 Q 562 -104 566 -70" fill="#151a20"/>
    ${wheelSVG(p + 'W0', 96)}${wheelSVG(p + 'W1', 430)}${wheelSVG(p + 'W2', 512)}
    <g id="${p}Ram"><line id="${p}RamC" stroke="#3a434e" stroke-width="13" stroke-linecap="round"/><line id="${p}RamR" stroke="#c7ced6" stroke-width="6" stroke-linecap="round"/></g>
    <g id="${p}ArmG" transform="translate(${PIVOT[0]} ${PIVOT[1]}) rotate(${PHI_STOW})">
      <path d="M-18 -15 L 238 -9 Q 252 0 238 9 L -18 15 Q -30 0 -18 -15 Z" fill="url(#armG)"/>
      <path d="M-10 -11 L 236 -6" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
      <circle r="11" fill="#1b2027"/><circle r="4" fill="#59626d"/><circle cx="244" r="7" fill="#1b2027"/></g>
    <path d="M16 -82 L 16 -206 C 16 -238 36 -254 64 -256 L 178 -260 C 194 -260 202 -252 202 -236 L 202 -82 Z" fill="url(#cabG)"/>
    <path d="M16 -82 L 16 -206 C 16 -238 36 -254 64 -256 L 178 -260" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/>
    <rect x="16" y="-104" width="186" height="9" fill="#FF8A00"/><rect x="16" y="-95" width="186" height="7" fill="#0098C7"/>
    <path d="M30 -198 L 40 -236 C 44 -244 50 -247 62 -247 L 138 -250 L 138 -178 L 30 -176 Z" fill="url(#glassG)"/>
    <path d="M52 -244 L 74 -180" stroke="rgba(255,255,255,.18)" stroke-width="10"/>
    <path d="M144 -250 L 196 -251 L 196 -178 L 144 -178 Z" fill="url(#glassG)" opacity=".85"/>
    <path d="M140 -255 L 140 -112" stroke="#b9b5ad" stroke-width="2"/><rect x="152" y="-160" width="22" height="5" rx="2.5" fill="#8e8a83"/>
    <rect x="8" y="-150" width="16" height="58" rx="3" fill="#20262e"/><path d="M10 -140 H22 M10 -128 H22 M10 -116 H22 M10 -104 H22" stroke="#3a434e" stroke-width="3"/>
    <rect x="4" y="-86" width="58" height="22" rx="5" fill="#1b2027"/>
    <rect x="6" y="-122" width="12" height="14" rx="3" fill="#fff7dc"/><ellipse id="${p}Head" cx="0" cy="-115" rx="60" ry="22" fill="url(#headG)"/>
    <path d="M32 -214 L 6 -222" stroke="#1b2027" stroke-width="4"/><rect x="-6" y="-246" width="12" height="44" rx="4" fill="#1b2027"/>
    <path d="M46 -82 Q 50 -132 96 -132 Q 142 -132 146 -82" fill="#151a20"/>
    <rect x="150" y="-272" width="28" height="12" rx="4" fill="#FF8A00"/><circle id="${p}Beacon" cx="164" cy="-268" r="34" fill="url(#beaconG)"/>
  </g>`;
}

function skipSVG(id) {
  return `<g id="${id}">
    <path d="M-104 -6 L -82 -30 L -54 -16 L -30 -36 L 4 -14 L 30 -32 L 62 -12 L 90 -26 L 112 -4 Z" fill="#5f5a57"/>
    <path d="M-40 -28 l52 -8 l3 12 l-52 8z" fill="#9b6439"/><path d="M40 -30 l34 12 l-6 9 l-34 -12z" fill="#8b8e93"/><path d="M-90 -12 l26 -16 l8 10 l-26 16z" fill="#73787f"/>
    <path d="M-125 0 L 125 0 L 92 104 L -92 104 Z" fill="url(#skipG)"/>
    <rect x="-130" y="-6" width="260" height="12" rx="3" fill="#00739a"/>
    <path d="M-70 14 L -58 100 M -24 14 L -20 100 M 24 14 L 20 100 M 70 14 L 58 100" stroke="rgba(0,0,0,.2)" stroke-width="6"/>
    <text x="0" y="62" text-anchor="middle" font-family="Space Grotesk" font-weight="700" font-size="17" letter-spacing="4" fill="rgba(255,255,255,.78)">RIVERSIDE</text>
    <circle cx="-112" cy="16" r="7" fill="#08303d"/><circle cx="112" cy="16" r="7" fill="#08303d"/></g>`;
}

function sharedDefs() {
  return `<svg width="0" height="0" style="position:absolute">
    <defs>
      <linearGradient id="rimG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9d0d7"/><stop offset=".5" stop-color="#6c757f"/><stop offset="1" stop-color="#3a414a"/></linearGradient>
      <linearGradient id="armG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa333"/><stop offset=".55" stop-color="#FF8A00"/><stop offset="1" stop-color="#c46400"/></linearGradient>
      <linearGradient id="cabG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfaf7"/><stop offset=".6" stop-color="#e6e2da"/><stop offset="1" stop-color="#bdb8ae"/></linearGradient>
      <linearGradient id="glassG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b4a63"/><stop offset=".5" stop-color="#11222f"/><stop offset="1" stop-color="#0a141c"/></linearGradient>
      <linearGradient id="skipG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14a9d8"/><stop offset="1" stop-color="#006a8c"/></linearGradient>
      <radialGradient id="headG"><stop offset="0" stop-color="rgba(255,246,220,.75)"/><stop offset="1" stop-color="rgba(255,246,220,0)"/></radialGradient>
      <radialGradient id="beaconG"><stop offset="0" stop-color="rgba(255,170,60,.95)"/><stop offset=".35" stop-color="rgba(255,138,0,.45)"/><stop offset="1" stop-color="rgba(255,138,0,0)"/></radialGradient>
      <pattern id="hazard" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#1A1D21"/><rect width="7" height="14" fill="#FF8A00"/></pattern>
      <pattern id="tread" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#2a323b"/><path d="M3 3l5 5M12 10l4 4" stroke="#3b4550" stroke-width="2"/></pattern>
      <filter id="hb1" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur id="hb1s" stdDeviation="0 0"/></filter>
      <filter id="hb2" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur id="hb2s" stdDeviation="0 0"/></filter>
      <filter id="hb3" x="-20%" y="0" width="140%" height="100%"><feGaussianBlur id="hb3s" stdDeviation="0 0"/></filter>
      <filter id="glow8"><feGaussianBlur stdDeviation="8"/></filter>
    </defs></svg>`;
}

/* ── Cab: windscreen POV at sunrise, phone in a dash mount ─────────────── */
function buildCab() {
  $('cab').innerHTML = `
  <svg id="cabSvg" width="1920" height="1080" viewBox="0 0 1920 1080">
    <defs>
      <linearGradient id="skyG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#071022"/><stop offset=".3" stop-color="#0f1d36"/><stop offset=".45" stop-color="#1f2e4c"/>
        <stop offset=".52" stop-color="#4a3a48"/><stop offset=".562" stop-color="#c0601e"/><stop offset=".576" stop-color="#ff9d2a"/><stop offset="1" stop-color="#ff9d2a"/></linearGradient>
      <radialGradient id="sunG"><stop offset="0" stop-color="rgba(255,226,170,1)"/><stop offset=".08" stop-color="rgba(255,190,90,.95)"/><stop offset=".3" stop-color="rgba(255,138,0,.4)"/><stop offset="1" stop-color="rgba(255,138,0,0)"/></radialGradient>
      <linearGradient id="groundG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1715"/><stop offset=".25" stop-color="#0d0f12"/><stop offset="1" stop-color="#050607"/></linearGradient>
      <linearGradient id="roadG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a2e"/><stop offset=".12" stop-color="#22201f"/><stop offset=".4" stop-color="#14161a"/><stop offset="1" stop-color="#0b0c0e"/></linearGradient>
      <linearGradient id="dashG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1f25"/><stop offset=".12" stop-color="#0d1014"/><stop offset="1" stop-color="#030405"/></linearGradient>
      <linearGradient id="frameG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#06080b"/><stop offset=".5" stop-color="#0a0c10"/><stop offset="1" stop-color="#06080b"/></linearGradient>
      <linearGradient id="glareG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="rgba(255,255,255,0)"/><stop offset=".48" stop-color="rgba(255,255,255,0)"/><stop offset=".5" stop-color="rgba(255,220,180,.06)"/><stop offset=".56" stop-color="rgba(255,255,255,0)"/></linearGradient>
    </defs>
    <g id="cabWorld">
      <rect x="-200" y="-100" width="2320" height="1300" fill="url(#skyG)"/>
      <circle cx="1250" cy="618" r="460" fill="url(#sunG)"/>
      <g id="hillFar"><path d="M-300 604 C -100 586, 100 560, 300 574 C 500 588, 640 552, 840 566 C 1040 580, 1140 598, 1340 584 C 1540 570, 1700 548, 1900 570 C 2050 586, 2150 580, 2300 590 L 2300 700 L -300 700 Z" fill="#1d1d28"/>
        <path d="M-300 604 C -100 586, 100 560, 300 574 C 500 588, 640 552, 840 566 C 1040 580, 1140 598, 1340 584 C 1540 570, 1700 548, 1900 570 C 2050 586, 2150 580, 2300 590" fill="none" stroke="rgba(255,150,60,.35)" stroke-width="2"/></g>
      <g id="hillNear"><path d="M-300 628 C -150 612, 0 618, 160 606 C 260 598, 330 612, 420 604 L 440 590 L 452 604 C 560 612, 700 624, 860 618 L 1100 624 C 1300 616, 1420 630, 1600 612 L 1620 596 L 1636 612 C 1800 618, 2000 624, 2300 614 L 2300 720 L -300 720 Z" fill="#0f1117"/></g>
      <rect x="-200" y="${HZ}" width="2320" height="600" fill="url(#groundG)"/>
      <path id="roadSurf" fill="url(#roadG)"/>
      <path id="sunStreak" fill="rgba(255,150,40,.10)"/>
      <path id="edgeL" stroke="rgba(240,236,228,.75)" stroke-width="5" fill="none"/>
      <path id="edgeL2" stroke="rgba(240,236,228,.18)" stroke-width="2" fill="none"/>
      <g id="dashes" fill="rgba(255,244,228,.9)"></g>
      <g id="posts"></g>
    </g>
    <path fill-rule="evenodd" fill="url(#frameG)" d="M-40 -40 H1960 V1120 H-40 Z M 232 66 Q 960 30 1688 66 Q 1738 68 1746 112 L 1828 866 L 92 866 L 174 112 Q 182 68 232 66 Z"/>
    <path d="M 174 112 L 92 866 M 1746 112 L 1828 866" stroke="rgba(255,160,80,.16)" stroke-width="3"/>
    <path d="M 232 66 Q 960 30 1688 66" stroke="rgba(255,255,255,.06)" stroke-width="2" fill="none"/>
    <path d="M 186 112 L 1734 112 L 1800 866 L 120 866 Z" fill="url(#glareG)"/>
    <path d="M 210 74 Q 420 60 640 58 L 660 150 Q 420 156 200 170 Z" fill="#07090c" opacity=".92"/>
    <rect x="950" y="0" width="20" height="58" fill="#090b0e"/><rect x="852" y="52" width="216" height="62" rx="18" fill="#0a0c10" stroke="rgba(255,255,255,.08)"/>
    <rect x="864" y="62" width="192" height="42" rx="12" fill="#1c2233"/><rect x="864" y="86" width="192" height="18" rx="6" fill="#4b2f22" opacity=".8"/>
    <path d="M -40 884 C 420 836, 1500 836, 1960 884 L 1960 1120 L -40 1120 Z" fill="url(#dashG)"/>
    <path d="M -40 884 C 420 836, 1500 836, 1960 884" stroke="rgba(255,160,80,.28)" stroke-width="2.5" fill="none"/>
    <rect x="760" y="910" width="400" height="16" rx="8" fill="#090b0e"/><rect x="250" y="905" width="120" height="12" rx="6" fill="#0b0d10"/>
    <g opacity=".98"><circle cx="520" cy="1270" r="440" fill="none" stroke="#08090c" stroke-width="58"/>
      <circle cx="520" cy="1270" r="469" fill="none" stroke="rgba(255,190,120,.12)" stroke-width="2.5"/>
      <path d="M 520 1270 L 141 1050 M 520 1270 L 899 1050" stroke="#08090c" stroke-width="70"/></g>
  </svg>`;
  $('cabFront').innerHTML = `<svg width="1920" height="1080" viewBox="0 0 1920 1080">
    <path d="M1404 1000 L 1416 876 L 1444 876 L 1456 1000 Z" fill="#0b0d10"/>
    <rect x="1330" y="858" width="200" height="30" rx="12" fill="#101317" stroke="rgba(255,255,255,.08)"/>
    <rect x="1229" y="560" width="16" height="96" rx="6" fill="#101317" stroke="rgba(255,255,255,.08)"/>
    <rect x="1615" y="560" width="16" height="96" rx="6" fill="#101317" stroke="rgba(255,255,255,.08)"/></svg>`;
}

/* Perspective road for the cab. Lines converge on (vpx, HZ); bottom at y=1120. */
function roadPoint(b, vpx, bend, u) {
  const cx = (960 + b + vpx) / 2 + bend;
  const x = (1 - u) * (1 - u) * (960 + b) + 2 * u * (1 - u) * cx + u * u * vpx;
  return [x, 1120 - 498 * u];
}
function roadCurve(b, vpx, bend) {
  const cx = (960 + b + vpx) / 2 + bend;
  return `M ${960 + b} 1120 Q ${cx.toFixed(1)} 871 ${vpx.toFixed(1)} ${HZ}`;
}
function updateRoad(dist, turn) {
  const vpx = 960 + turn * 300, bend = turn * 160;
  const L = -720, R = 2300, C = 560;
  const left = roadCurve(L, vpx - 2, bend), right = roadCurve(R, vpx + 2, bend);
  attr($('roadSurf'), 'd', `${left} L ${(vpx + 2).toFixed(1)} ${HZ} Q ${((960 + R + vpx) / 2 + bend).toFixed(1)} 871 ${960 + R} 1120 Z`);
  attr($('edgeL'), 'd', roadCurve(-650, vpx - 1, bend));
  attr($('edgeL2'), 'd', roadCurve(-600, vpx - 1, bend));
  attr($('sunStreak'), 'd', `M ${vpx + 250} ${HZ} L ${vpx + 330} ${HZ} L ${vpx + 800} 1120 L ${vpx + 250} 1120 Z`);
  const period = 12, off = dist % period;
  let d = '';
  for (let k = 0; k < 40; k++) {
    const z1 = 3 + k * period - off, z2 = z1 + 3.2;
    if (z2 < 3) continue;
    const zz1 = Math.max(3, z1);
    const u1 = 1 - 3 / zz1, u2 = 1 - 3 / z2;
    if (u1 > 0.995) break;
    const p1 = roadPoint(C, vpx, bend, u1), p2 = roadPoint(C, vpx, bend, u2);
    const w1 = 13 * 3 / zz1, w2 = 13 * 3 / z2;
    d += `M${(p1[0] - w1).toFixed(1)} ${p1[1].toFixed(1)}L${(p1[0] + w1).toFixed(1)} ${p1[1].toFixed(1)}L${(p2[0] + w2).toFixed(1)} ${p2[1].toFixed(1)}L${(p2[0] - w2).toFixed(1)} ${p2[1].toFixed(1)}Z`;
  }
  $('dashes').innerHTML = `<path d="${d}"/>`;
  let posts = '';
  const poff = dist % 40;
  for (let k = 0; k < 14; k++) {
    const z = 4 + k * 40 - poff;
    if (z < 2.2) continue;
    const u = 1 - 3 / z;
    const [x, y] = roadPoint(-1150, vpx, bend, u);
    const s = 3 / z, hgt = 230 * s, wd = Math.max(1.2, 18 * s);
    posts += `<rect x="${(x - wd / 2).toFixed(1)}" y="${(y - hgt).toFixed(1)}" width="${wd.toFixed(1)}" height="${hgt.toFixed(1)}" fill="#cfd2d6" opacity="${clamp(0.2 + s * 2).toFixed(2)}"/>`;
    posts += `<rect x="${(x - wd / 2).toFixed(1)}" y="${(y - hgt).toFixed(1)}" width="${wd.toFixed(1)}" height="${(hgt * 0.18).toFixed(1)}" fill="#FF8A00"/>`;
  }
  $('posts').innerHTML = posts;
  tf($('hillFar'), `translate(${(-turn * 140).toFixed(1)}px,0)`);
  tf($('hillNear'), `translate(${(-turn * 240).toFixed(1)}px,0)`);
}

/* ── Site: construction site at sunrise ────────────────────────────────── */
function buildSite() {
  let skyline = '';
  const bx = [[-20, 160, 560], [150, 110, 610], [270, 170, 520], [450, 120, 640], [1460, 140, 560], [1610, 120, 600], [1740, 200, 520]];
  bx.forEach(([x, w, y], i) => {
    skyline += `<rect x="${x}" y="${y}" width="${w}" height="${GROUND - y}" fill="${i % 2 ? '#121a27' : '#0f1622'}"/>`;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) {
      if (rnd(i * 50 + r * 7 + c) > 0.82) skyline += `<rect x="${x + 14 + c * (w - 28) / 4}" y="${y + 18 + r * 28}" width="12" height="9" fill="${rnd(r + c + i) > 0.5 ? '#ffb02e' : '#22c9f5'}" opacity=".45"/>`;
    }
  });
  let crane = '';
  for (let y = 180; y < GROUND; y += 30) crane += `<path d="M1170 ${y} L1200 ${y + 30} M1200 ${y} L1170 ${y + 30}" stroke="#1e2a3a" stroke-width="2"/>`;
  for (let x = 860; x < 1730; x += 30) crane += `<path d="M${x} 170 L${x + 30} 194 M${x + 30} 170 L${x} 194" stroke="#1e2a3a" stroke-width="2"/>`;
  let building = '';
  for (let f = 0; f < 9; f++) building += `<rect x="700" y="${380 + f * 48}" width="420" height="8" fill="#1a2433"/>`;
  for (let c = 0; c < 7; c++) building += `<rect x="${704 + c * 68}" y="380" width="10" height="${GROUND - 380}" fill="#151e2b"/>`;
  for (let f = 0; f < 8; f++) for (let c = 0; c < 6; c++) if (rnd(f * 9 + c) > 0.7) building += `<rect x="${716 + c * 68}" y="${392 + f * 48}" width="54" height="34" fill="#ffb02e" opacity="${(0.08 + rnd(c + f) * 0.18).toFixed(2)}"/>`;
  let gravel = '';
  for (let i = 0; i < 260; i++) gravel += `<circle cx="${(rnd(i + 3) * 1920).toFixed(0)}" cy="${(GROUND + 8 + rnd(i + 11) ** 1.6 * 250).toFixed(0)}" r="${(0.8 + rnd(i) * 2).toFixed(1)}" fill="#1b2027" opacity=".8"/>`;
  $('site').innerHTML = `
  <svg width="1920" height="1080" viewBox="0 0 1920 1080" id="siteSvg">
    <defs>
      <linearGradient id="siteSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081120"/><stop offset=".5" stop-color="#16263f"/><stop offset=".72" stop-color="#2f3e58"/><stop offset=".78" stop-color="#5a4a52"/></linearGradient>
      <radialGradient id="siteSun"><stop offset="0" stop-color="rgba(255,190,110,.75)"/><stop offset=".35" stop-color="rgba(255,138,0,.25)"/><stop offset="1" stop-color="rgba(255,138,0,0)"/></radialGradient>
      <linearGradient id="siteGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14171c"/><stop offset=".3" stop-color="#0b0d11"/><stop offset="1" stop-color="#050607"/></linearGradient>
    </defs>
    <g id="siteCam">
      <rect width="1920" height="1080" fill="url(#siteSky)"/>
      <circle cx="240" cy="760" r="720" fill="url(#siteSun)"/>
      ${skyline}
      <g>${crane}<path d="M1170 180 V${GROUND} M1200 180 V${GROUND}" stroke="#223044" stroke-width="5"/>
        <path d="M860 170 H1730 M860 194 H1730" stroke="#223044" stroke-width="5"/><path d="M1185 110 L 860 182 M1185 110 L 1730 182" stroke="#223044" stroke-width="3"/>
        <rect x="1160" y="196" width="50" height="40" rx="4" fill="#223044"/><rect x="900" y="196" width="80" height="70" fill="#1a2535"/>
        <path d="M1560 194 V420" stroke="#2c3a50" stroke-width="2"/><rect x="1546" y="420" width="28" height="22" rx="3" fill="#2c3a50"/>
        <circle id="craneLight" cx="1185" cy="106" r="7" fill="#FF8A00"/></g>
      ${building}
      <rect x="-20" y="702" width="1960" height="${GROUND - 702}" fill="#0d131b"/><rect x="-20" y="702" width="1960" height="3" fill="#273242"/>
      ${Array.from({ length: 13 }, (_, i) => `<rect x="${i * 160 - 20}" y="702" width="3" height="${GROUND - 702}" fill="#1d2633"/>`).join('')}
      <rect x="-20" y="782" width="1960" height="8" fill="#0098C7" opacity=".7"/><rect x="-20" y="792" width="1960" height="4" fill="#FF8A00" opacity=".6"/>
      <g transform="translate(1340 718)"><rect width="420" height="54" rx="6" fill="#121a24" stroke="#273242"/>
        <text x="20" y="35" font-family="Space Grotesk" font-weight="700" font-size="24" letter-spacing="3" fill="#e8ecf0">LINDEN PARK</text>
        <text x="236" y="34" font-family="Inter" font-weight="500" font-size="15" fill="#93a1b0">Calder Homes · 2027</text></g>
      <rect y="${GROUND}" width="1920" height="${1080 - GROUND}" fill="url(#siteGround)"/>${gravel}
      <path d="M0 ${GROUND + 70} C 500 ${GROUND + 50}, 1100 ${GROUND + 76}, 1920 ${GROUND + 60}" stroke="#14181e" stroke-width="16" fill="none"/>
      ${skipSVG('sSkip')}
      <g id="sChains"><line id="sCh1" stroke="#c8d2dc" stroke-width="3" stroke-dasharray="5 3"/><line id="sCh2" stroke="#c8d2dc" stroke-width="3" stroke-dasharray="5 3"/></g>
      ${truckSVG('s')}
      <g id="sDust"></g>
    </g>
  </svg>`;
  // Draw order skip → chains → truck: the near arm passes in front of the skip.
}

/* ── Yard: weighbridge with a live indicator board ─────────────────────── */
function buildYard() {
  let stacks = '';
  [[1220, '#0098C7'], [1420, '#FF8A00'], [1620, '#3d434a']].forEach(([x, c], i) => {
    stacks += `<path d="M${x} ${GROUND} L ${x - 20} ${GROUND - 96} L ${x + 200} ${GROUND - 96} L ${x + 180} ${GROUND} Z" fill="${c}" opacity="${i === 2 ? 0.9 : 0.55}"/>`;
  });
  $('yard').innerHTML = `
  <svg width="1920" height="1080" viewBox="0 0 1920 1080">
    <defs>
      <linearGradient id="yardSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07101c"/><stop offset=".55" stop-color="#132238"/><stop offset=".76" stop-color="#26344c"/></linearGradient>
      <radialGradient id="yardGlow"><stop offset="0" stop-color="rgba(0,152,199,.35)"/><stop offset="1" stop-color="rgba(0,152,199,0)"/></radialGradient>
      <radialGradient id="doorGlow" cx=".5" cy="1" r="1"><stop offset="0" stop-color="rgba(255,176,46,.55)"/><stop offset="1" stop-color="rgba(255,176,46,0)"/></radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#yardSky)"/><circle cx="1600" cy="200" r="700" fill="url(#yardGlow)"/>
    <path d="M1060 ${GROUND} V470 L 1490 400 L 1920 470 V${GROUND} Z" fill="#0f1621"/><path d="M1060 470 L 1490 400 L 1920 470" stroke="#26344a" stroke-width="3" fill="none"/>
    <rect x="1140" y="560" width="240" height="${GROUND - 560}" fill="#0a1018"/><rect x="1140" y="560" width="240" height="${GROUND - 560}" fill="url(#doorGlow)"/>
    <rect x="1600" y="560" width="240" height="${GROUND - 560}" fill="#0b111a"/>${Array.from({ length: 9 }, (_, i) => `<rect x="1600" y="${566 + i * 28}" width="240" height="2" fill="#16202c"/>`).join('')}
    ${stacks}
    <rect x="0" y="${GROUND}" width="1920" height="${1080 - GROUND}" fill="#08090c"/>
    <rect x="200" y="${GROUND - 14}" width="880" height="16" fill="url(#tread)"/><rect x="200" y="${GROUND - 14}" width="880" height="2" fill="#56616d"/>
    <rect x="182" y="${GROUND - 10}" width="22" height="14" fill="url(#hazard)"/><rect x="1076" y="${GROUND - 10}" width="22" height="14" fill="url(#hazard)"/>
    <rect x="250" y="482" width="18" height="${GROUND - 496}" fill="#1a2028"/><rect x="836" y="482" width="18" height="${GROUND - 496}" fill="#1a2028"/>
    <g id="yTruckWrap">${skipSVG('ySkip')}${truckSVG('y')}</g>
  </svg>
  <div id="board">
    <div class="b-head">${ic('scale', 18)}Weighbridge 1<span class="live"><span class="livedot" style="background:var(--ui-cyan);box-shadow:0 0 0 3px rgba(34,201,245,.2)"></span>Live from indicator</span></div>
    <div style="display:flex;align-items:center;gap:12px;margin-top:18px"><span class="b-lbl">Gross</span><span id="stable"></span></div>
    <div class="b-gross"><span id="bGross">0</span><small>KG</small></div>
    <div style="display:flex;gap:34px;margin-top:22px;padding-top:18px;border-top:1px solid #1e252e">
      <div id="bTareWrap"><div class="b-lbl">Tare · stored</div><div class="b-small" style="margin-top:8px"><span id="bTare">11,060</span><small>KG</small></div></div>
      <div id="bNetWrap"><div class="b-lbl" style="color:var(--ui-cyan)">Net</div><div class="b-small" style="margin-top:8px;color:var(--ui-cyan)"><span id="bNet">0</span><small style="color:rgba(34,201,245,.75)">KG</small></div></div>
    </div>
  </div>`;
  // The yard skip rides on the bed: inside the truck group, in front of the bed and behind the arm.
  const skip = $('ySkip'), ram = $('yRam');
  ram.parentNode.insertBefore(skip, ram);
}

/* ── Transfer note ─────────────────────────────────────────────────────── */
function buildWtn() {
  $('wtnLayer').innerHTML = `<div id="wtn">
    <div class="wtn-head"><div><h3>Waste Transfer Note</h3><p>WTN-26-04812 · 03/12/2026 11:52</p></div><div style="margin-left:auto;align-self:flex-start;padding-top:6px">${wordmarkSVG(15, '#1A1D21')}</div></div>
    <div class="wtn-grid">
      <div class="wtn-f wf"><div class="k">Producer</div><div class="v">Calder Homes Ltd</div></div>
      <div class="wtn-f wf"><div class="k">Collected from</div><div class="v">Linden Park, G51</div></div>
      <div class="wtn-f wf"><div class="k">Carrier</div><div class="v">Riverside Waste Co.</div></div>
      <div class="wtn-f wf"><div class="k">Vehicle · driver</div><div class="v">KX24 RTL · S. Reid</div></div>
      <div class="wtn-f wide wf"><div class="k">Waste · EWC code</div><div class="v">17 09 04 · Mixed construction and demolition waste</div></div>
      <div class="wtn-f wide wf"><div class="k">Weighbridge ticket T-20418</div>
        <div class="wtn-w"><div><span>GROSS</span><b>18,420 kg</b></div><div><span>TARE</span><b>11,060 kg</b></div><div class="net"><span>NET</span><b style="color:#0077a0">7,360 kg</b></div></div></div>
    </div>
    <div class="wtn-sig wf">
      <div><b>Producer</b> · J. Calder<svg width="150" height="50" viewBox="0 0 340 140" style="position:absolute;left:0;top:26px"><path d="${SIGNATURE}" stroke="#1A1D21" stroke-width="7" fill="none" stroke-linecap="round"/></svg></div>
      <div><b>Carrier</b> · S. Reid<svg width="140" height="46" viewBox="0 0 340 140" style="position:absolute;left:0;top:28px"><path d="M20 110 C 50 40, 80 40, 70 90 C 64 120, 110 60, 130 70 C 150 80, 140 110, 170 100 C 200 90, 230 60, 320 70" stroke="#1A1D21" stroke-width="7" fill="none" stroke-linecap="round"/></svg></div>
    </div>
    <div id="stamp">Signed &amp; filed</div>
  </div>`;
}

/* ── Ring and end card ─────────────────────────────────────────────────── */
/* The loop is two bands, amber and cyan. They contract, split and fold into the
   two Ls of the wordmark; the other letters then rise around them. */
const RING = { cx: 960, cy: 540, R: 260 };
const WM = { w: 1240 };
WM.s = WM.w / WORDMARK.vbW; WM.x = 960 - WM.w / 2; WM.y = 500 - 200 * WM.s;
const NODES = [
  { a: -90, label: 'Office', icon: 'cal', ly: -112 },
  { a: 0, label: 'Driver', icon: 'route', ly: -10, side: 'r' },
  { a: 90, label: 'Site', icon: 'bin', ly: 84 },
  { a: 180, label: 'Yard', icon: 'scale', ly: -10, side: 'l' },
];
const N_PTS = 64;
const HALF = { amber: [245, 75], cyan: [65, -105] };   // degrees, screen coords (y down)

/** Resample a polyline to N points, keeping its vertices exact. */
function resample(pts, n = N_PTS) {
  const lens = []; let total = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(l); total += l; }
  const counts = lens.map((l) => Math.max(1, Math.round((n - 1) * l / total)));
  counts[counts.length - 1] += (n - 1) - counts.reduce((a, b) => a + b, 0);
  const out = [pts[0]];
  counts.forEach((c, k) => { for (let j = 1; j <= c; j++) out.push([lerp(pts[k][0], pts[k + 1][0], j / c), lerp(pts[k][1], pts[k + 1][1], j / c)]); });
  return out;
}
const toStage = ([x, y]) => [WM.x + x * WM.s, WM.y + y * WM.s];
const L_TARGET = {
  amber: (() => { const g = WORDMARK.L(WORDMARK.amberX); return { outer: resample(g.outer).map(toStage), inner: resample(g.inner).map(toStage) }; })(),
  cyan: (() => { const g = WORDMARK.L(WORDMARK.cyanX); return { outer: resample(g.outer).map(toStage), inner: resample(g.inner).map(toStage) }; })(),
};
const centroid = (sh) => { let x = 0, y = 0; const all = sh.outer.concat(sh.inner); all.forEach((q) => { x += q[0]; y += q[1]; }); return [x / all.length, y / all.length]; };
L_TARGET.amber.c = centroid(L_TARGET.amber); L_TARGET.cyan.c = centroid(L_TARGET.cyan);
const L_LEN = (400 + 252.63) * WM.s;

/** A band of the ring as outer/inner point lists. draw ∈ [0,1] grows it from its start. */
function band(a0, a1, R, w, spin, draw = 1) {
  const outer = [], inner = [];
  for (let i = 0; i < N_PTS; i++) {
    const a = (a0 + (a1 - a0) * draw * i / (N_PTS - 1) + spin) * Math.PI / 180;
    outer.push([RING.cx + (R + w / 2) * Math.cos(a), RING.cy + (R + w / 2) * Math.sin(a)]);
    inner.push([RING.cx + (R - w / 2) * Math.cos(a), RING.cy + (R - w / 2) * Math.sin(a)]);
  }
  return { outer, inner };
}
/** Rigid move (rotate θ about own centroid, scale, translate) then blend to the L. */
function foldToL(sh, target, m, s, theta, scale) {
  const c = centroid(sh), ct = target.c, cos = Math.cos(theta), sin = Math.sin(theta);
  const cx = lerp(c[0], ct[0], m), cy = lerp(c[1], ct[1], m);
  const mv = (q) => { const dx = (q[0] - c[0]) * scale, dy = (q[1] - c[1]) * scale; return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos]; };
  const blend = (arr, tarr) => arr.map((q, i) => { const a = mv(q); return [lerp(a[0], tarr[i][0], s), lerp(a[1], tarr[i][1], s)]; });
  return { outer: blend(sh.outer, target.outer), inner: blend(sh.inner, target.inner) };
}
const shapeD = (sh) => 'M' + sh.outer.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join('L') + 'L' + sh.inner.slice().reverse().map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join('L') + 'Z';

function buildRingAndEnd() {
  $('ring').innerHTML = NODES.map((n, i) => {
    const x = RING.cx + RING.R * Math.cos(n.a * Math.PI / 180), y = RING.cy + RING.R * Math.sin(n.a * Math.PI / 180);
    return `<div class="node" id="node${i}" style="left:${x}px;top:${y}px">${ic(n.icon, 40, 1.8)}</div><div class="node-lbl${n.side ? ' side-' + n.side : ''}" id="nodeL${i}" style="left:${x}px;top:${y + n.ly}px">${n.label}</div>`;
  }).join('') + `<div id="ringText">Every job,<br>one loop.</div>`;

  const letters = WORDMARK.letters;
  const others = [0, 2, 3, 4, 6, 7];
  $('endSvgWrap').innerHTML = `<svg width="1920" height="1080" viewBox="0 0 1920 1080">
    <defs>
      <clipPath id="wmClip">${letters.map((l) => `<path d="${l.d}"/>`).join('')}</clipPath>
      <clipPath id="riseClip"><rect x="-50" y="-30" width="${WORDMARK.vbW + 100}" height="432"/></clipPath>
      <linearGradient id="sweepG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgba(255,255,255,0)"/><stop offset=".5" stop-color="rgba(255,255,255,.7)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></linearGradient>
      <radialGradient id="flashA"><stop offset="0" stop-color="rgba(255,190,110,.9)"/><stop offset=".3" stop-color="rgba(255,138,0,.35)"/><stop offset="1" stop-color="rgba(255,138,0,0)"/></radialGradient>
      <radialGradient id="flashC"><stop offset="0" stop-color="rgba(140,225,255,.9)"/><stop offset=".3" stop-color="rgba(0,152,199,.35)"/><stop offset="1" stop-color="rgba(0,152,199,0)"/></radialGradient>
      <radialGradient id="bloom"><stop offset="0" stop-color="rgba(255,255,255,.10)"/><stop offset="1" stop-color="rgba(255,255,255,0)"/></radialGradient>
    </defs>
    <ellipse id="bloomE" cx="960" cy="500" rx="820" ry="260" fill="url(#bloom)"/>
    <circle id="flA" cx="${L_TARGET.amber.c[0]}" cy="${L_TARGET.amber.c[1]}" r="240" fill="url(#flashA)"/>
    <circle id="flC" cx="${L_TARGET.cyan.c[0]}" cy="${L_TARGET.cyan.c[1]}" r="240" fill="url(#flashC)"/>
    <path id="bandGlowA" fill="#FF8A00" filter="url(#glow8)" opacity=".8"/><path id="bandGlowC" fill="#0098C7" filter="url(#glow8)" opacity=".8"/>
    <path id="bandA" fill="#FF8A00"/><path id="bandC" fill="#0098C7"/>
    <g id="comet"><circle r="22" fill="rgba(255,255,255,.18)"/><circle r="7" fill="#fff"/></g>
    <g transform="translate(${WM.x.toFixed(2)} ${WM.y.toFixed(2)}) scale(${WM.s.toFixed(6)})">
      <path id="lt1" d="${letters[1].d}" fill="${letters[1].c}"/><path id="lt5" d="${letters[5].d}" fill="${letters[5].c}"/>
      <g clip-path="url(#riseClip)">${others.map((i) => `<path id="lt${i}" d="${letters[i].d}" fill="${letters[i].c}"/>`).join('')}</g>
      <g clip-path="url(#wmClip)"><rect id="sweep" x="-900" y="-40" width="620" height="480" fill="url(#sweepG)" transform="skewX(-18)"/></g>
    </g>
  </svg>
  <div id="tagline">The yard, the office and every driver. One platform.</div>
  <div id="url">FLEETLIX.COM</div>`;
}

/* Streaks used for the dive into the screen and the return. */
function buildStreaks() {
  let s = '';
  for (let i = 0; i < 90; i++) {
    const a = rnd(i * 3.3) * Math.PI * 2, r0 = 430 + rnd(i * 1.7) * 320, r1 = r0 + 110 + rnd(i * 5.1) * 240;
    const c = i % 3 === 0 ? '#FF8A00' : i % 3 === 1 ? '#ffffff' : '#0098C7';
    s += `<line x1="${(960 + r0 * Math.cos(a)).toFixed(1)}" y1="${(540 + r0 * Math.sin(a)).toFixed(1)}" x2="${(960 + r1 * Math.cos(a)).toFixed(1)}" y2="${(540 + r1 * Math.sin(a)).toFixed(1)}" stroke="${c}" stroke-width="${(1 + rnd(i) * 2.5).toFixed(1)}" stroke-linecap="round" opacity="${(0.3 + rnd(i + 2) * 0.6).toFixed(2)}"/>`;
  }
  $('streaks').innerHTML = `<svg width="1920" height="1080" viewBox="0 0 1920 1080">${s}</svg>`;
}
