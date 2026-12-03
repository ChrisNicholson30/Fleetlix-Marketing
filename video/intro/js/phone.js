/* Driver phone: one device carried through the cab and site scenes. The screen
   shows the real Fleetlix driver app (Today's Run and Sign Off), captured with
   made-up data at 393×798 CSS px (3x). The film adds only the status bar, the
   finger taps and the reveal of each signature as it is drawn. */

const PH_TOP = 54;  // app screens start under the status bar
// Signature pad canvas, in app-screen px (the pad is rotated for a landscape signature).
const PAD = { x: 78, y: 14, w: 232, h: 770 };
const PH_SCREENS = ['runAssigned', 'runEnroute', 'runOnsite', 'signoff', 'padDrv', 'signoffDrv', 'padCus', 'signoffSigned', 'runDone'];
const PH_SRC = {
  runAssigned: 'driver-run-assigned', runEnroute: 'driver-run-enroute', runOnsite: 'driver-run-onsite', signoff: 'driver-signoff',
  padDrv: 'driver-sigpad-drv-signed', signoffDrv: 'driver-signoff-drv', padCus: 'driver-sigpad-cus-signed', signoffSigned: 'driver-signoff-signed', runDone: 'driver-run-done',
};

function buildPhone() {
  const status = `<div class="statusbar"><span id="sbTime" class="tnum">11:02</span><span class="icons">${ic('signal', 18, 2.4, '#fff')}${ic('wifi', 18, 2.2, '#fff')}<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="#fff" stroke-opacity=".5" fill="none"/><rect x="2" y="2" width="17" height="9" rx="2" fill="#fff"/><rect x="24.5" y="4.5" width="2" height="4" rx="1" fill="#fff" fill-opacity=".5"/></svg></span></div>`;
  const screens = PH_SCREENS.map((k) => {
    const cover = k.startsWith('pad') ? `<div class="pad-cover" id="${k}Cover" style="left:${PAD.x}px;top:${PAD.y}px;width:${PAD.w}px;height:${PAD.h}px"></div>` : '';
    return `<div class="app-scr" id="${k}" style="top:${PH_TOP}px"><img src="screens/${PH_SRC[k]}.webp" alt="" decoding="sync">${cover}</div>`;
  }).join('');
  $('phone').innerHTML = `
    <div class="ph-btn" style="left:-3px;top:180px;height:34px"></div><div class="ph-btn" style="left:-3px;top:240px;height:64px"></div><div class="ph-btn" style="left:-3px;top:316px;height:64px"></div><div class="ph-btn" style="right:-3px;top:262px;height:100px"></div>
    <div class="ph-body"></div>
    <div class="ph-screen" id="phScreen">${screens}
      ${status}<div class="ph-island"></div><div class="homebar"></div><div id="pTap"></div><div id="pTapRing"></div><div class="ph-glare"></div></div>`;
}
