// Keeps the homepage's Scotland campaign honest after the build goes stale.
// The component renders the right phase at build time; this re-picks the phase
// and the day count against the reader's clock. Importing ./lib/env keeps it an
// external /_astro/*.js file under `script-src 'self'`.

import { qsa } from "./lib/env";
import { campaignPhase, daysToGoLive } from "../config/scotlandDwt";

function updateCampaign() {
  const now = Date.now();
  const phase = campaignPhase(now);
  const days = daysToGoLive(now);

  for (const root of qsa<HTMLElement>("[data-campaign]")) {
    if (phase === "off") {
      root.hidden = true;
      continue;
    }
    root.hidden = false;
    for (const el of qsa<HTMLElement>("[data-campaign-phase]", root)) {
      el.hidden = el.dataset.campaignPhase !== phase;
    }
    for (const el of qsa<HTMLElement>("[data-campaign-days]", root)) {
      el.textContent = `${days} ${days === 1 ? "day" : "days"}`;
    }
  }
  if (phase !== "off") {
    // Both campaign boundaries are at midnight UTC.
    setTimeout(updateCampaign, 86_400_000 - (now % 86_400_000));
  }
}
updateCampaign();
