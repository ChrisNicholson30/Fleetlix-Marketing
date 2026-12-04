/* Driver phone: one device carried through the cab and site scenes. The screen
   shows the real Fleetlix driver app (Today's Run and Sign Off), captured with
   made-up data at 393×798 CSS px (3x). The film adds the status bar, the finger
   taps, a magnified callout, and each signature written stroke by stroke along the
   same pen path the app's pad was given (js/signatures.js), in the app's own ink. */

const PH_TOP = 54;  // app screens start under the status bar
// Signature pad canvas, in app-screen px (the pad is rotated for a landscape signature).
const PAD = { x: 78, y: 14, w: 232, h: 770 };
// The magnified callout beside the phone: the top of the Next Up card, 1.5x.
// Vertical cut: there is no room beside the phone, so it sits over the card like a lens.
const CALL = VERT ? { crop: { x: 16, y: 271, w: 361, h: 96 }, z: 1.42, left: (417 - 361 * 1.42) / 2, top: 317 }
  : { crop: { x: 16, y: 271, w: 361, h: 96 }, z: 1.5, left: -610, top: 236 };
const CALL_TO = [12 + 16, 12 + PH_TOP + 271 + 48];  // where its connector meets the card, phone px
const PH_SCREENS = ['runAssigned', 'runEnroute', 'runOnsite', 'signoff', 'padDrv', 'signoffDrv', 'padCus', 'signoffSigned', 'runDone'];
const PAD_SIG = { padDrv: 'drv', padCus: 'cus' };
const INK = { color: 'rgb(229,226,222)', width: 2.4 };   // the app's signature pad line, measured from the capture
const PH_SRC = {
  runAssigned: 'driver-run-assigned', runEnroute: 'driver-run-enroute', runOnsite: 'driver-run-onsite', signoff: 'driver-signoff',
  padDrv: 'driver-sigpad-drv-signed', signoffDrv: 'driver-signoff-drv', padCus: 'driver-sigpad-cus-signed', signoffSigned: 'driver-signoff-signed', runDone: 'driver-run-done',
};

function buildPhone() {
  const status = `<div class="statusbar"><span id="sbTime" class="tnum">11:02</span><span class="icons">${ic('signal', 18, 2.4, '#fff')}${ic('wifi', 18, 2.2, '#fff')}<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="#fff" stroke-opacity=".5" fill="none"/><rect x="2" y="2" width="17" height="9" rx="2" fill="#fff"/><rect x="24.5" y="4.5" width="2" height="4" rx="1" fill="#fff" fill-opacity=".5"/></svg></span></div>`;
  const screens = PH_SCREENS.map((k) => {
    const sig = PAD_SIG[k] && SIGNATURES[PAD_SIG[k]];
    const cover = sig ? `<div class="pad-cover" id="${k}Cover" style="left:${PAD.x + 2}px;top:${PAD.y + 2}px;width:${PAD.w - 4}px;height:${PAD.h - 4}px"></div>
      <svg class="sig" id="${k}Sig" width="393" height="798" viewBox="0 0 393 798">${sig.strokes.map((s, i) =>
        `<path id="${k}S${i}" d="M${s.map((p) => p.join(' ')).join('L')}" fill="none" stroke="${INK.color}" stroke-width="${INK.width}" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>` : '';
    return `<div class="app-scr" id="${k}" style="top:${PH_TOP}px"><img src="screens/${PH_SRC[k]}.webp" alt="" decoding="sync">${cover}</div>`;
  }).join('');
  $('phone').innerHTML = `
    <div class="ph-btn" style="left:-3px;top:180px;height:34px"></div><div class="ph-btn" style="left:-3px;top:240px;height:64px"></div><div class="ph-btn" style="left:-3px;top:316px;height:64px"></div><div class="ph-btn" style="right:-3px;top:262px;height:100px"></div>
    <div class="ph-body"></div>
    <div class="ph-screen" id="phScreen">${screens}
      ${status}<div class="ph-island"></div><div class="homebar"></div><div id="pTap"></div><div id="pTapRing"></div><div class="ph-glare"></div></div>
    ${callout()}`;
}

function callout() {
  const { crop, z, left, top } = CALL, w = crop.w * z, h = crop.h * z;
  const img = (id, src) => `<img id="${id}" src="screens/${src}.webp" alt="" decoding="sync" style="width:${393 * z}px;left:${-crop.x * z}px;top:${-crop.y * z}px">`;
  const x1 = left + w, y1 = top + h / 2;
  return `<svg id="callLine" class="abs" style="left:0;top:0;overflow:visible" width="1" height="1">
      <path id="callPath" d="M${x1} ${y1} C ${x1 + 40} ${y1}, ${CALL_TO[0] - 50} ${CALL_TO[1]}, ${CALL_TO[0]} ${CALL_TO[1]}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"/>
      <circle id="callDot" cx="${CALL_TO[0]}" cy="${CALL_TO[1]}" r="7" fill="#fff"/></svg>
    <div id="callout" style="left:${left}px;top:${top}px;width:${w}px;height:${h}px">${img('callA', 'driver-run-assigned')}${img('callB', 'driver-run-enroute')}</div>`;
}
