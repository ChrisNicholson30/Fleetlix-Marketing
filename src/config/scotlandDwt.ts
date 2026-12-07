// Everything /scotland-dwt says that could go stale, in one place.
//
// Copy rules for this page (enforced in review — grep before merging):
//   - The ONLY status claim is "Listed on Defra's compatible software list".
//     Never "Defra-approved", "SEPA-approved", "certified by", "partner of" or
//     anything that implies an endorsement or partnership with SEPA or Defra.
//   - Phase 2 dates are always "expected". The Scottish Phase 2 regulations are
//     still being drafted.
//   - Dates come from src/config/dwts.ts where they exist there.
//   - No legal advice. Point at SEPA and NetRegs for the law itself.
//   - The weighbridge-indicator bridge is a private tool for one customer and is
//     NOT marketed here.

/** When the sources below were last checked against the live pages. Bump it
 *  every time you re-check them; it is printed in the page footer. */
export const SOURCES_CHECKED = "7 December 2026";

/** Phase 1 in Scotland. Mirrors the `phase-1-scot-ni` milestone in dwts.ts. */
export const SCOTLAND_GO_LIVE_ISO = "2027-01-01T00:00:00Z";

export const DEFRA_LIST_URL =
  "https://www.gov.uk/government/publications/report-receipt-of-waste-choose-a-software-provider/report-receipt-of-waste-choose-a-software-provider";

export const SOURCES = [
  { label: "The Digital Waste Tracking (Scotland) Regulations 2026 (SSI 2026/145)", href: "https://www.legislation.gov.uk/ssi/2026/145" },
  { label: "SEPA: Digital waste tracking", href: "https://beta.sepa.scot/topics/digital-waste-tracking/" },
  { label: "NetRegs: Digital waste tracking", href: "https://www.netregs.org.uk/environmental-topics/waste/duty-of-care-your-waste-responsibilities/digital-waste-tracking/" },
  { label: "GOV.UK: Report receipt of waste, choose a software provider", href: DEFRA_LIST_URL },
] as const;

/**
 * Production Approval Test exemptions Fleetlix must tell customers about.
 * TODO(PAT): Christopher to confirm. `null` = not yet confirmed, and the FAQ
 * entry is left out entirely rather than guessed. `[]` = confirmed none.
 */
export const PAT_EXEMPTIONS: readonly string[] | null = null;

/** The preferred-call window offered on the form, inclusive, London dates. */
export const CALL_WINDOW = { from: "2026-12-09", to: "2026-12-31" } as const;
/** Scottish bank holidays inside the call window: no calls those days. */
export const CALL_WINDOW_CLOSED = ["2026-12-25", "2026-12-28"] as const;

/**
 * Scottish bank holidays used by the filing-deadline calculator, 2027.
 * New Year falls on Fri 1 Jan and Sat 2 Jan, so 2 Jan moves to Mon 4 Jan.
 * Source: GOV.UK UK bank holidays (Scotland). The calculator labels itself as
 * illustrative and points at the regulations for the legal definition.
 */
export const SCOTTISH_BANK_HOLIDAYS_2027 = [
  "2027-01-01", "2027-01-04", "2027-03-26", "2027-05-03", "2027-05-31",
  "2027-08-02", "2027-11-30", "2027-12-27", "2027-12-28",
] as const;

/**
 * The end of the second working day after the day of receipt, as a London
 * calendar date (YYYY-MM-DD). Weekends and the holidays given are skipped.
 * Pure and string-based so it never meets a UTC/BST off-by-one.
 */
export function filingDeadline(receivedYmd: string, holidays: readonly string[]): string {
  const [y, m, d] = receivedYmd.split("-").map(Number);
  const day = new Date(Date.UTC(y!, m! - 1, d!));
  let remaining = 2;
  while (remaining > 0) {
    day.setUTCDate(day.getUTCDate() + 1);
    const dow = day.getUTCDay();
    const ymd = day.toISOString().slice(0, 10);
    if (dow !== 0 && dow !== 6 && !holidays.includes(ymd)) remaining -= 1;
  }
  return day.toISOString().slice(0, 10);
}

/** Rendered only when SHOW_TRS_REFERENCE is true. TODO(TRS): wording to be
 *  agreed with TRS before the flag is turned on. */
export const TRS_REFERENCE = {
  name: "TRS",
  place: "Bathgate, West Lothian",
  quote: "TODO(TRS): agreed quote goes here.",
  attribution: "TODO(TRS): name and role",
} as const;

/**
 * Screen recordings for the four "How Fleetlix does it" cards. Drop an MP4 in
 * public/media/scotland-dwt/ and set its path here; until then each card shows
 * its animated scene instead. Keep each clip short, silent and under ~1.5 MB.
 */
export const RECORDINGS: Record<"filing" | "commandCentre" | "ewc" | "groups", string | null> = {
  filing: null, // e.g. "/media/scotland-dwt/filing.mp4"
  commandCentre: null,
  ewc: null,
  groups: null,
};

/**
 * The homepage's Scotland campaign (ScotlandCampaign.astro). It changes by
 * date on its own, at build time AND in the browser, so a stale build never
 * shows "goes live" after go-live:
 *   before SCOTLAND_GO_LIVE_ISO           → "countdown": get ready, days left
 *   go-live up to SCOTLAND_LIVE_UNTIL_ISO → "live": it's in force, get filing
 *   after that                            → hidden
 * Move SCOTLAND_LIVE_UNTIL_ISO to keep the "live" message up for longer.
 */
export const SCOTLAND_LIVE_UNTIL_ISO = "2027-03-01T00:00:00Z";
export type CampaignPhase = "countdown" | "live" | "off";

export function campaignPhase(nowMs: number): CampaignPhase {
  if (nowMs < Date.parse(SCOTLAND_GO_LIVE_ISO)) return "countdown";
  if (nowMs < Date.parse(SCOTLAND_LIVE_UNTIL_ISO)) return "live";
  return "off";
}

/** Whole days until go-live, rounded up, so the last day reads "1 day". */
export function daysToGoLive(nowMs: number): number {
  return Math.max(0, Math.ceil((Date.parse(SCOTLAND_GO_LIVE_ISO) - nowMs) / 86_400_000));
}
