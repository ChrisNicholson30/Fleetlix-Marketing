// The "1 January Readiness Check" questions and score.
//
// Imported by BOTH the form island (src/components/ReadinessForm.tsx, for the
// live preview) and the Pages Function (functions/api/scotland-dwt-readiness.ts,
// which is authoritative and stores the score on the Lead). One module so the
// two can never score the same answers differently.

export const TRISTATE = ["yes", "no", "not_sure"] as const;
export type Tristate = (typeof TRISTATE)[number];
export const TRISTATE_LABEL: Record<Tristate, string> = {
  yes: "Yes",
  no: "No",
  not_sure: "Not sure",
};

export const WEIGHBRIDGE = ["software", "standalone", "none"] as const;
export type Weighbridge = (typeof WEIGHBRIDGE)[number];
export const WEIGHBRIDGE_LABEL: Record<Weighbridge, string> = {
  software: "Yes, with weighbridge software",
  standalone: "Yes, paper or standalone tickets",
  none: "No weighbridge",
};

export const CALL_SLOTS = ["morning", "afternoon"] as const;
export type CallSlot = (typeof CALL_SLOTS)[number];
export const CALL_SLOT_LABEL: Record<CallSlot, string> = {
  morning: "Morning (9–12)",
  afternoon: "Afternoon (1–5)",
};

export interface ReadinessAnswers {
  permitted: Tristate | null;
  registered: Tristate | null;
  weighbridge: Weighbridge | null;
}

export interface ReadinessResult {
  score: 0 | 1 | 2 | 3;
  headline: string;
  advice: string[];
}

/** One point each: permitted = yes, registered = yes, any weighbridge. */
export function readinessScore(a: ReadinessAnswers): ReadinessResult {
  const points =
    (a.permitted === "yes" ? 1 : 0) +
    (a.registered === "yes" ? 1 : 0) +
    (a.weighbridge && a.weighbridge !== "none" ? 1 : 0);
  const score = points as ReadinessResult["score"];

  const advice: string[] = [];
  if (a.permitted === "no") {
    advice.push(
      "Phase 1 covers permitted sites that receive waste. If you only collect or carry waste, your date is Phase 2, expected October 2027, and we can plan for that on the call.",
    );
  } else if (a.permitted === "not_sure") {
    advice.push(
      "Have your SEPA permit or licence number to hand. On the call we'll check whether Phase 1 applies to your site.",
    );
  }
  if (a.registered === "no" || a.registered === "not_sure") {
    advice.push(
      "Register your organisation for Report receipt of waste on GOV.UK and get an API code for each permitted site. Only you can do this, and it is the step that takes longest, so start today.",
    );
  }
  if (a.weighbridge === "none") {
    advice.push(
      "No weighbridge is fine. A receipt can carry an estimated weight as long as it is marked as an estimate, and Fleetlix records which one it is.",
    );
  }

  const headline =
    score === 3
      ? "You're in good shape for 1 January."
      : score === 2
        ? "Nearly there. One thing to sort before 1 January."
        : "Let's get you ready. There's still time before 1 January.";

  return { score, headline, advice };
}

/** Weekdays in [from, to] (London calendar dates), minus `closed`, minus any
 *  day before `todayYmd`. String maths only, so no timezone drift. */
export function callDays(
  from: string,
  to: string,
  closed: readonly string[],
  todayYmd: string,
): string[] {
  const out: string[] = [];
  const [y, m, d] = from.split("-").map(Number);
  const day = new Date(Date.UTC(y!, m! - 1, d!));
  for (let i = 0; i < 400; i++) {
    const ymd = day.toISOString().slice(0, 10);
    if (ymd > to) break;
    const dow = day.getUTCDay();
    if (dow !== 0 && dow !== 6 && !closed.includes(ymd) && ymd >= todayYmd) out.push(ymd);
    day.setUTCDate(day.getUTCDate() + 1);
  }
  return out;
}

/** "Wed 9 Dec" for a YYYY-MM-DD. */
export function shortDay(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!)).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** Today's date in London as YYYY-MM-DD. */
export function londonToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
