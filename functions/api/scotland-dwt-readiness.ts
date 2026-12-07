import { z } from "zod";
import {
  CALL_SLOTS,
  CALL_SLOT_LABEL,
  TRISTATE,
  TRISTATE_LABEL,
  WEIGHBRIDGE,
  WEIGHBRIDGE_LABEL,
  callDays,
  londonToday,
  readinessScore,
  shortDay,
} from "../../src/config/readiness";
import { CALL_WINDOW, CALL_WINDOW_CLOSED } from "../../src/config/scotlandDwt";

// Cloudflare Pages Function: POST /api/scotland-dwt-readiness
//
// The "1 January Readiness Check" booking on /scotland-dwt. It emails the
// booking (answers, score, campaign tags) to the office, then emails the
// visitor a confirmation.
//
// TWO MODES, chosen by whether FLEETLIX_ENQUIRY_KEY is set:
//   unset (today, decided 7 Dec 2026): email only. Fleetlix has no sales
//     company in the app, so the office email IS the booking record.
//   set: the booking also becomes a Lead in the app (source = "scotland-dwt")
//     through the same enquiry endpoint the app's lead capture uses. If the
//     app refuses it, the office email is marked NOT IN LEADS.
//
// WHY A PROXY, NOT A BROWSER POST. fleetlix.com's CSP is `connect-src 'self'`
// and `form-action 'self'`, and the site promises no third-party requests. The
// browser therefore only ever talks to this function; the function talks to
// fleetlix.app server-side with an embed key that lists https://fleetlix.com
// as its origin (minted in the app under Admin > Booking Widget, stored here as
// the FLEETLIX_ENQUIRY_KEY secret).
//
// PERSIST FIRST. The visitor only sees "booked" once the office email (or the
// Lead) has been accepted. If neither can be, they see an error instead.
//
// Spam: a honeypot field and a minimum fill time. The app's enquiry endpoint
// rate-limits by caller as well. No Turnstile: it would load a third-party
// script, which /cookies promises we don't do.
//
// Env (Pages secrets / variables):
//   FLEETLIX_ENQUIRY_KEY   optional. Publishable embed key for the tenant whose Leads should get the booking.
//   FLEETLIX_APP_ORIGIN    optional, default https://fleetlix.app
//   ENQUIRY_SITE_ORIGIN    optional, default https://fleetlix.com (the key's allowed origin)
//   RESEND_API_KEY, INTEREST_TO_EMAIL, INTEREST_FROM_EMAIL   as register-interest.

type Env = {
  FLEETLIX_ENQUIRY_KEY?: string;
  FLEETLIX_APP_ORIGIN?: string;
  ENQUIRY_SITE_ORIGIN?: string;
  RESEND_API_KEY?: string;
  INTEREST_TO_EMAIL?: string;
  INTEREST_FROM_EMAIL?: string;
};

type Ctx = { request: Request; env: Env };

const MIN_FILL_MS = 2500;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;

const Payload = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  company: z.string().trim().min(2, "Enter your company").max(200),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  postcode: z.string().trim().toUpperCase().max(10).optional().or(z.literal("")),
  permitted: z.enum(TRISTATE, { errorMap: () => ({ message: "Choose an answer" }) }),
  registered: z.enum(TRISTATE, { errorMap: () => ({ message: "Choose an answer" }) }),
  weighbridge: z.enum(WEIGHBRIDGE, { errorMap: () => ({ message: "Choose an answer" }) }),
  call_day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a day for the call"),
  call_slot: z.enum(CALL_SLOTS, { errorMap: () => ({ message: "Pick a time" }) }),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
  consent: z.literal(true, { errorMap: () => ({ message: "Please tick to agree" }) }),
  // Bot traps. `website` must stay empty; `started_at` is when the form rendered.
  website: z.string().max(200).optional(),
  started_at: z.number().int().optional(),
  idempotency_key: z.string().trim().max(200).optional(),
  utm: z.record(z.string().max(100)).optional(),
  referrer: z.string().max(500).optional(),
});
type Parsed = z.infer<typeof Payload>;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

function answersFor(p: Parsed, score: number) {
  return [
    { label: "Readiness score", value: `${score}/3` },
    { label: "Permitted site receiving waste?", value: TRISTATE_LABEL[p.permitted] },
    { label: "Registered for DWT?", value: TRISTATE_LABEL[p.registered] },
    { label: "Weighbridge", value: WEIGHBRIDGE_LABEL[p.weighbridge] },
    { label: "Preferred call", value: `${shortDay(p.call_day)}, ${CALL_SLOT_LABEL[p.call_slot]}` },
  ];
}

function cleanUtm(raw: Record<string, string> | undefined) {
  if (!raw) return undefined;
  const out: Record<string, string> = {};
  for (const k of UTM_KEYS) if (raw[k]?.trim()) out[k] = raw[k]!.trim().slice(0, 100);
  return Object.keys(out).length ? out : undefined;
}

async function createLead(env: Env, p: Parsed, score: number): Promise<{ ok: true; id: string } | { ok: false; why: string }> {
  const appOrigin = env.FLEETLIX_APP_ORIGIN || "https://fleetlix.app";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${appOrigin}/api/embed/v1/enquiry`, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "content-type": "application/json",
        "x-fleetlix-key": env.FLEETLIX_ENQUIRY_KEY!,
        // The key's allowlist authorises the origin, so send the one it lists.
        origin: env.ENQUIRY_SITE_ORIGIN || "https://fleetlix.com",
      },
      body: JSON.stringify({
        name: p.name,
        email: p.email,
        phone: p.phone || undefined,
        company: p.company,
        postcode: p.postcode || undefined,
        message: p.message || undefined,
        source: "scotland-dwt",
        service: "Scotland DWT readiness check",
        page: "/scotland-dwt",
        idempotency_key: p.idempotency_key,
        answers: answersFor(p, score),
        utm: cleanUtm(p.utm),
        referrer: p.referrer || undefined,
      }),
    });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string; code?: string };
    if (res.ok && body.ok && body.id) return { ok: true, id: body.id };
    return { ok: false, why: `app ${res.status}${body.code ? ` ${body.code}` : ""}` };
  } catch (e) {
    return { ok: false, why: e instanceof Error ? e.message : "network error" };
  } finally {
    clearTimeout(timer);
  }
}

async function resend(env: Env, payload: Record<string, unknown>) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${env.RESEND_API_KEY}` },
    body: JSON.stringify({ from: env.INTEREST_FROM_EMAIL, ...payload }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text().catch(() => "")}`);
}

function table(rows: Array<[string, string]>) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:18px;border-top:1px solid #EDEAE3;">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:12px 16px 12px 0;border-bottom:1px solid #EDEAE3;vertical-align:top;width:40%;font-family:Inter,Helvetica,Arial,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.14em;text-transform:uppercase;color:#8A8F96;">${esc(k)}</td><td style="padding:12px 0;border-bottom:1px solid #EDEAE3;vertical-align:top;font-family:Inter,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.45;color:#1A1D21;">${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

function shell(label: string, inner: string) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background-color:#F7F5F0;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#F7F5F0;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="600" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E5E2DB;border-radius:14px;overflow:hidden;">
<tr><td style="background-color:#1A1D21;padding:26px 32px;"><table role="presentation" width="100%"><tr><td style="font-family:'Space Grotesk',Helvetica,Arial,sans-serif;font-size:22px;font-weight:700;letter-spacing:0.14em;color:#FFFFFF;">FLEETLIX</td><td align="right" style="font-family:Inter,Helvetica,Arial,sans-serif;font-size:11px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#FF8A00;">${esc(label)}</td></tr></table></td></tr>
<tr><td style="height:3px;background-color:#FF8A00;line-height:3px;font-size:0;">&nbsp;</td></tr>
<tr><td style="padding:32px;">${inner}</td></tr>
<tr><td style="background-color:#F7F5F0;padding:18px 32px;border-top:1px solid #E5E2DB;font-family:Inter,Helvetica,Arial,sans-serif;font-size:11px;line-height:1.7;color:#8A8F96;">FLEETLIX LTD · Registered in England and Wales, company no. 17331348.<br>Sent because you booked a readiness check at <a href="https://fleetlix.com/scotland-dwt" style="color:#8A8F96;">fleetlix.com/scotland-dwt</a>.</td></tr>
</table></td></tr></table></body></html>`;
}

const p14 = "margin:0 0 14px 0;font-family:Inter,Helvetica,Arial,sans-serif;font-size:15px;line-height:1.55;color:#3D434A;";

function confirmationEmail(p: Parsed, result: ReturnType<typeof readinessScore>) {
  const first = p.name.split(/\s+/)[0] || p.name;
  const when = `${shortDay(p.call_day)}, ${CALL_SLOT_LABEL[p.call_slot].toLowerCase()}`;
  const adviceHtml = result.advice.length
    ? `<p style="${p14}margin-top:22px;font-weight:600;color:#1A1D21;">Before the call</p><ul style="margin:0;padding-left:20px;">${result.advice
        .map((a) => `<li style="${p14}margin-bottom:8px;">${esc(a)}</li>`)
        .join("")}</ul>`
    : "";
  const html = shell(
    "Readiness check",
    `<h1 style="margin:0 0 14px 0;font-family:'Space Grotesk',Helvetica,Arial,sans-serif;font-size:24px;line-height:1.2;color:#1A1D21;">Thanks, ${esc(first)}. Your readiness check is booked in.</h1>
<p style="${p14}">We'll call you on <strong>${esc(when)}</strong> to confirm a time. The call takes about 15 minutes and ends with a clear yes or no on whether ${esc(p.company)} is ready for 1 January.</p>
<p style="${p14}">Your readiness score today: <strong>${result.score} out of 3</strong>. ${esc(result.headline)}</p>
${adviceHtml}
${table(answersFor(p, result.score).slice(1).map((a) => [a.label, a.value]))}
<p style="${p14}margin-top:24px;">Need to change anything? Just reply to this email.</p>
<p style="margin:20px 0 0 0;font-family:Inter,Helvetica,Arial,sans-serif;font-size:14px;color:#1A1D21;">Chris<br><span style="color:#8A8F96;">Founder, Fleetlix · Glasgow</span></p>`,
  );
  const text = [
    `Thanks, ${first}. Your readiness check is booked in.`,
    "",
    `We'll call you on ${when} to confirm a time. About 15 minutes, ending with a clear yes or no on whether ${p.company} is ready for 1 January.`,
    "",
    `Your readiness score today: ${result.score} out of 3. ${result.headline}`,
    ...(result.advice.length ? ["", "Before the call:", ...result.advice.map((a) => `- ${a}`)] : []),
    "",
    "Need to change anything? Just reply to this email.",
    "",
    "Chris",
    "Founder, Fleetlix · Glasgow",
  ].join("\n");
  return { subject: "Your 1 January readiness check is booked", html, text };
}

/** The office copy of a booking. `why` is set only when a key IS configured
 *  and the app refused the Lead: then it is an alarm, not a routine email. */
function officeEmail(p: Parsed, score: number, why: string | null) {
  const rows: Array<[string, string]> = [
    ["Name", p.name],
    ["Company", p.company],
    ["Email", p.email],
    ["Phone", p.phone || "—"],
    ["Postcode", p.postcode || "—"],
    ...answersFor(p, score).map((a): [string, string] => [a.label, a.value]),
    ["Message", p.message || "—"],
    ["Campaign", Object.entries(cleanUtm(p.utm) ?? {}).map(([k, v]) => `${k}=${v}`).join(" · ") || "—"],
    ...(why ? [["Why not saved", why] as [string, string]] : []),
  ];
  if (!why) {
    return {
      subject: `Scotland DWT readiness check · ${p.name} · ${p.company} · ${shortDay(p.call_day)} ${p.call_slot}`,
      html: shell(
        "Scotland DWT",
        `<h1 style="margin:0 0 14px 0;font-family:'Space Grotesk',Helvetica,Arial,sans-serif;font-size:22px;color:#1F2328;">New readiness check booked</h1><p style="${p14}">Call them on ${esc(shortDay(p.call_day))}, ${esc(CALL_SLOT_LABEL[p.call_slot].toLowerCase())}. Reply to this email to reach them.</p>${table(rows)}`,
      ),
      text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
    };
  }
  return {
    subject: `NOT IN LEADS · Scotland DWT readiness · ${p.name} · ${p.company}`,
    html: shell(
      "Action needed",
      `<h1 style="margin:0 0 14px 0;font-family:'Space Grotesk',Helvetica,Arial,sans-serif;font-size:22px;color:#C8362D;">Readiness check NOT saved in Leads</h1><p style="${p14}">The app did not accept this booking, so it is only in this email. Add it to Leads by hand.</p>${table(rows)}`,
    ),
    text: rows.map(([k, v]) => `${k}: ${v}`).join("\n"),
  };
}

const FIELD_LABEL: Record<string, string> = {
  name: "Name", company: "Company", email: "Email", phone: "Phone", postcode: "Site postcode",
  permitted: "Permitted site", registered: "Registered for DWT", weighbridge: "Weighbridge",
  call_day: "Call day", call_slot: "Morning or afternoon", consent: "Consent", message: "Message",
};

// A plain HTML form post: JavaScript off, or a click that landed before the
// island hydrated. Same pipeline; the answer is a small page instead of JSON.
function page(status: number, heading: string, lines: string[]) {
  return new Response(
    `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(heading)} | Fleetlix</title></head>
<body style="margin:0;background:#1A1D21;color:#fff;font-family:Inter,system-ui,sans-serif;"><main style="max-width:36rem;margin:0 auto;padding:4rem 1.5rem;">
<p style="letter-spacing:.18em;text-transform:uppercase;font-size:12px;font-weight:600;color:#FF8A00;">1 January Readiness Check</p>
<h1 style="font-size:2rem;line-height:1.15;">${esc(heading)}</h1>${lines.map((l) => `<p style="line-height:1.6;color:rgba(255,255,255,.85);">${esc(l)}</p>`).join("")}
<p><a href="/scotland-dwt#book" style="display:inline-block;margin-top:1rem;padding:.8rem 1.4rem;border-radius:.75rem;background:#FF8A00;color:#1A1D21;font-weight:600;text-decoration:none;">Back to the page</a></p></main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

async function readBody(request: Request): Promise<{ body: unknown; html: boolean }> {
  const type = request.headers.get("content-type") ?? "";
  if (type.includes("application/x-www-form-urlencoded") || type.includes("multipart/form-data")) {
    const form = await request.formData();
    const get = (k: string) => {
      const v = form.get(k);
      return typeof v === "string" ? v : undefined;
    };
    return {
      html: true,
      body: {
        name: get("name") ?? "", company: get("company") ?? "", email: get("email") ?? "",
        phone: get("phone"), postcode: get("postcode"), message: get("message"),
        permitted: get("permitted"), registered: get("registered"), weighbridge: get("weighbridge"),
        call_day: get("call_day") ?? "", call_slot: get("call_slot"),
        consent: get("consent") === "true" || get("consent") === "on",
        website: get("website"),
      },
    };
  }
  return { html: false, body: await request.json() };
}

export const onRequestPost = async ({ request, env }: Ctx): Promise<Response> => {
  let body: unknown;
  let html = false;
  try {
    ({ body, html } = await readBody(request));
  } catch {
    return json(400, { error: "That form could not be read. Please try again." });
  }
  const fail = (status: number, payload: { error: string; fieldErrors?: Record<string, string> }) =>
    html
      ? page(status, "We couldn't book that yet", [
          payload.fieldErrors ? "Please go back and check these:" : payload.error,
          ...Object.entries(payload.fieldErrors ?? {}).map(([k, m]) => `• ${FIELD_LABEL[k] ?? k}: ${m}`),
        ])
      : json(status, payload);

  const parsed = Payload.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "_";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return fail(400, { error: "Please check the highlighted fields.", fieldErrors });
  }
  const p = parsed.data;
  const result = readinessScore(p);

  // Bot traps: answer as if it worked, store nothing, send nothing.
  const tooFast = typeof p.started_at === "number" && Date.now() - p.started_at < MIN_FILL_MS;
  const ok = () =>
    html
      ? page(200, "Booked. We'll be in touch.", [
          `We'll call you on ${shortDay(p.call_day)}, ${CALL_SLOT_LABEL[p.call_slot].toLowerCase()}, to confirm a time.`,
          `Your readiness score today: ${result.score} out of 3. ${result.headline}`,
          ...result.advice,
        ])
      : json(200, { ok: true, ...result });
  if ((p.website && p.website.trim()) || tooFast) return ok();

  // The call day must be one the form actually offers. Today is allowed so a
  // visitor on the morning of a listed day is not refused.
  if (!callDays(CALL_WINDOW.from, CALL_WINDOW.to, CALL_WINDOW_CLOSED, londonToday()).includes(p.call_day)) {
    return fail(400, { error: "Please check the highlighted fields.", fieldErrors: { call_day: "Pick one of the days shown" } });
  }

  const canEmail = !!(env.RESEND_API_KEY && env.INTEREST_TO_EMAIL && env.INTEREST_FROM_EMAIL);
  const unsaved = () => fail(502, { error: "We couldn't save your booking just now. Please try again in a minute." });

  // With a key: the Lead is the record and the office email is only needed
  // when the app refuses it. Without one: the office email is the record.
  let officeWhy: string | null = null;
  let needOfficeEmail = true;
  if (env.FLEETLIX_ENQUIRY_KEY) {
    const lead = await createLead(env, p, result.score);
    if (lead.ok) needOfficeEmail = false;
    else {
      console.error(`scotland-dwt-readiness: lead not saved (${lead.why})`);
      officeWhy = lead.why;
    }
  }

  if (needOfficeEmail) {
    if (!canEmail) {
      console.error("scotland-dwt-readiness: no way to record the booking (no key, no email settings)");
      return unsaved();
    }
    try {
      await resend(env, { to: [env.INTEREST_TO_EMAIL], reply_to: p.email, ...officeEmail(p, result.score, officeWhy) });
    } catch (err) {
      console.error("scotland-dwt-readiness: office email failed", err);
      return unsaved();
    }
  }

  // Best-effort: the booking is already safe, so a failed confirmation is
  // logged, never shown to the visitor as a failure.
  if (canEmail) {
    try {
      await resend(env, { to: [p.email], reply_to: env.INTEREST_TO_EMAIL, ...confirmationEmail(p, result) });
    } catch (err) {
      console.error("scotland-dwt-readiness: confirmation failed", err);
    }
  }

  return ok();
};
