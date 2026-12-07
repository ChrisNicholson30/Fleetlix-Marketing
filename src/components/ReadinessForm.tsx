/** @jsxImportSource react */
import { useEffect, useId, useMemo, useRef, useState } from "react";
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
  type CallSlot,
  type ReadinessResult,
  type Tristate,
  type Weighbridge,
} from "../config/readiness";
import { CALL_WINDOW, CALL_WINDOW_CLOSED } from "../config/scotlandDwt";

// The "1 January Readiness Check" booking on /scotland-dwt.
//
// Posts to /api/scotland-dwt-readiness (same origin, so the strict CSP holds),
// which creates a Lead in the Fleetlix app and emails a confirmation. The score
// dial previews the score live from the same module the server scores with
// (src/config/readiness.ts); the server's answer is what the confirmation shows.
//
// Campaign attribution without analytics: UTM tags on the landing URL are kept
// in sessionStorage and sent with the booking, so the Lead records which email
// brought the visitor. Nothing is sent anywhere until they submit.

type State = {
  name: string;
  company: string;
  email: string;
  phone: string;
  postcode: string;
  permitted: Tristate | null;
  registered: Tristate | null;
  weighbridge: Weighbridge | null;
  call_day: string;
  call_slot: CallSlot | null;
  message: string;
  consent: boolean;
  website: string;
};
type Errors = Partial<Record<keyof State | "_", string>>;

const EMPTY: State = {
  name: "", company: "", email: "", phone: "", postcode: "",
  permitted: null, registered: null, weighbridge: null,
  call_day: "", call_slot: null, message: "", consent: false, website: "",
};

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
const UTM_STORE = "fleetlix:utm";

function readUtm(): Record<string, string> | undefined {
  try {
    const params = new URLSearchParams(window.location.search);
    const fresh: Record<string, string> = {};
    for (const k of UTM_KEYS) {
      const v = params.get(k);
      if (v) fresh[k] = v.slice(0, 100);
    }
    if (Object.keys(fresh).length) {
      sessionStorage.setItem(UTM_STORE, JSON.stringify(fresh));
      return fresh;
    }
    const kept = sessionStorage.getItem(UTM_STORE);
    return kept ? (JSON.parse(kept) as Record<string, string>) : undefined;
  } catch {
    return undefined;
  }
}

const field =
  "mt-1.5 w-full min-h-11 rounded-lg bg-white/[0.06] border border-white/20 px-3.5 py-2.5 text-white placeholder:text-white/60 focus:outline-none focus:border-[color:var(--color-amber)] focus:bg-white/[0.09] transition";
const label = "block text-xs font-semibold tracking-[0.14em] uppercase text-white/80";
const errorCls = "mt-1.5 text-sm text-red-300";
const chip =
  "inline-flex min-h-11 items-center justify-center rounded-lg border px-3.5 py-2 text-sm font-medium transition cursor-pointer select-none peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[color:var(--color-amber)]";
const chipOff = "border-white/20 bg-white/[0.04] text-white/85 hover:border-white/40";
const chipOn = "border-[color:var(--color-amber)] bg-[color:var(--color-amber)]/15 text-white";

function Choice<T extends string>(props: {
  name: string;
  legend: string;
  hint?: string;
  options: readonly T[];
  labels: Record<T, string>;
  value: T | null;
  onChange: (v: T) => void;
  error?: string;
}) {
  const id = useId();
  return (
    <fieldset aria-describedby={props.error ? `${id}-err` : undefined}>
      <legend className={label}>{props.legend}</legend>
      {props.hint && <p className="mt-1 text-sm text-white/70">{props.hint}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {props.options.map((o) => (
          <label key={o} className="relative">
            <input
              type="radio"
              name={props.name}
              value={o}
              checked={props.value === o}
              onChange={() => props.onChange(o)}
              className="peer sr-only"
            />
            <span className={`${chip} ${props.value === o ? chipOn : chipOff}`}>{props.labels[o]}</span>
          </label>
        ))}
      </div>
      {props.error && <p id={`${id}-err`} className={errorCls}>{props.error}</p>}
    </fieldset>
  );
}

function ScoreDial({ score, answered }: { score: number; answered: number }) {
  // Three arcs, one per point, filling amber → cyan as the answers come in.
  const segments = [0, 1, 2];
  return (
    <div className="flex items-center gap-5" aria-live="polite">
      <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0" aria-hidden="true">
        {segments.map((i) => {
          const start = -90 + i * 120 + 6;
          const end = start + 108;
          const r = 48;
          const toXY = (deg: number) => [60 + r * Math.cos((deg * Math.PI) / 180), 60 + r * Math.sin((deg * Math.PI) / 180)];
          const [x1, y1] = toXY(start);
          const [x2, y2] = toXY(end);
          const on = i < score;
          return (
            <path
              key={i}
              d={`M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              className={`readiness-arc ${on ? "is-on" : ""}`}
              style={{ stroke: on ? (score === 3 ? "var(--color-cyan)" : "var(--color-amber)") : "rgba(255,255,255,0.14)", transition: "stroke 0.4s ease" }}
            />
          );
        })}
        <text x="60" y="58" textAnchor="middle" className="fill-white font-[family-name:var(--font-display)]" fontSize="30" fontWeight="700">
          {score}
        </text>
        <text x="60" y="78" textAnchor="middle" className="fill-white/70" fontSize="11">
          out of 3
        </text>
      </svg>
      <div>
        <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[color:var(--color-amber)]">Your readiness score</p>
        <p className="mt-1 text-white/85 text-sm">
          {answered < 3 ? `Answer the three questions to see it. ${answered} of 3 answered.` : scoreLine(score)}
        </p>
      </div>
    </div>
  );
}

const scoreLine = (s: number) =>
  s === 3 ? "Ready to connect. The call confirms it." : s === 2 ? "Nearly there. One thing to sort." : "Plenty to do, and still time to do it.";

export default function ReadinessForm() {
  const formId = useId();
  const [state, setState] = useState<State>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ReadinessResult | null>(null);
  const startedAt = useRef<number>(0);
  const idem = useRef<string>("");
  const utm = useRef<Record<string, string> | undefined>(undefined);
  const doneRef = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState<string>(CALL_WINDOW.from);

  useEffect(() => {
    startedAt.current = Date.now();
    idem.current = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
    utm.current = readUtm();
    setToday(londonToday());
  }, []);

  const days = useMemo(() => callDays(CALL_WINDOW.from, CALL_WINDOW.to, CALL_WINDOW_CLOSED, today), [today]);
  const live = readinessScore(state);
  const answered = [state.permitted, state.registered, state.weighbridge].filter(Boolean).length;
  const set = <K extends keyof State>(k: K, v: State[K]) => setState((s) => ({ ...s, [k]: v }));

  function validate(): Errors {
    const e: Errors = {};
    if (state.name.trim().length < 2) e.name = "Enter your name";
    if (state.company.trim().length < 2) e.company = "Enter your company";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(state.email.trim())) e.email = "Enter a valid email";
    if (!state.permitted) e.permitted = "Choose an answer";
    if (!state.registered) e.registered = "Choose an answer";
    if (!state.weighbridge) e.weighbridge = "Choose an answer";
    if (!state.call_day) e.call_day = "Pick a day for the call";
    if (!state.call_slot) e.call_slot = "Pick a time";
    if (!state.consent) e.consent = "Please tick to agree";
    return e;
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = document.querySelector<HTMLElement>(`[data-form="${formId}"] [aria-invalid="true"], [data-form="${formId}"] fieldset[aria-describedby]`);
      first?.focus?.();
      first?.scrollIntoView({ block: "center" });
      return;
    }
    setStatus("submitting");
    setErrorMessage(null);
    try {
      const res = await fetch("/api/scotland-dwt-readiness", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...state,
          consent: true,
          started_at: startedAt.current,
          idempotency_key: idem.current,
          utm: utm.current,
          referrer: document.referrer ? document.referrer.slice(0, 500) : undefined,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as Partial<ReadinessResult> & { error?: string; fieldErrors?: Errors };
      if (!res.ok) {
        if (body.fieldErrors) setErrors(body.fieldErrors);
        setErrorMessage(body.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setResult({ score: (body.score ?? live.score) as ReadinessResult["score"], headline: body.headline ?? live.headline, advice: body.advice ?? live.advice });
      setStatus("done");
      requestAnimationFrame(() => doneRef.current?.focus());
    } catch {
      setErrorMessage("We couldn't reach the server. Check your connection and try again.");
      setStatus("error");
    }
  }

  if (status === "done" && result) {
    return (
      <div ref={doneRef} tabIndex={-1} className="outline-none" data-form={formId}>
        <ScoreDial score={result.score} answered={3} />
        <h3 className="mt-6 font-[family-name:var(--font-display)] font-extrabold text-2xl sm:text-3xl tracking-tight text-white">
          Booked. {result.headline}
        </h3>
        <p className="mt-3 text-white/85">
          We'll call you on <strong className="text-white">{shortDay(state.call_day)}</strong>,{" "}
          {CALL_SLOT_LABEL[state.call_slot!].toLowerCase()}. A confirmation is on its way to{" "}
          <strong className="text-white">{state.email}</strong>.
        </p>
        {result.advice.length > 0 && (
          <div className="mt-6 rounded-xl border border-white/15 bg-white/[0.04] p-5">
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-[color:var(--color-amber)]">Before the call</p>
            <ul className="mt-3 space-y-3 text-white/85 text-sm leading-relaxed">
              {result.advice.map((a) => (
                <li key={a} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--color-amber)]" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  const submitting = status === "submitting";
  const textInput = (k: "name" | "company" | "email" | "phone" | "postcode", lbl: string, opts: { type?: string; auto?: string; optional?: boolean; upper?: boolean } = {}) => (
    <div>
      <label htmlFor={`${formId}-${k}`} className={label}>
        {lbl}
        {opts.optional && <span className="font-normal normal-case tracking-normal text-white/65"> · optional</span>}
      </label>
      <input
        id={`${formId}-${k}`}
        name={k}
        type={opts.type ?? "text"}
        autoComplete={opts.auto}
        value={state[k]}
        onChange={(e) => set(k, opts.upper ? e.target.value.toUpperCase() : e.target.value)}
        className={field}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `${formId}-${k}-err` : undefined}
      />
      {errors[k] && <p id={`${formId}-${k}-err`} className={errorCls}>{errors[k]}</p>}
    </div>
  );

  return (
    <form method="post" action="/api/scotland-dwt-readiness" onSubmit={onSubmit} noValidate className="space-y-6" data-form={formId}>
      <ScoreDial score={live.score} answered={answered} />

      <div className="grid gap-4 sm:grid-cols-2">
        {textInput("name", "Name", { auto: "name" })}
        {textInput("company", "Company", { auto: "organization" })}
        {textInput("email", "Email", { type: "email", auto: "email" })}
        {textInput("phone", "Phone", { type: "tel", auto: "tel", optional: true })}
        {textInput("postcode", "Site postcode", { auto: "postal-code", optional: true, upper: true })}
      </div>

      <Choice name="permitted" legend="Is your site permitted to receive waste?" hint="A SEPA waste management licence or PPC permit." options={TRISTATE} labels={TRISTATE_LABEL} value={state.permitted} onChange={(v) => set("permitted", v)} error={errors.permitted} />
      <Choice name="registered" legend="Are you registered for digital waste tracking?" hint="Registered with Report receipt of waste on GOV.UK, with an API code." options={TRISTATE} labels={TRISTATE_LABEL} value={state.registered} onChange={(v) => set("registered", v)} error={errors.registered} />
      <Choice name="weighbridge" legend="Do you weigh loads on a weighbridge?" options={WEIGHBRIDGE} labels={WEIGHBRIDGE_LABEL} value={state.weighbridge} onChange={(v) => set("weighbridge", v)} error={errors.weighbridge} />

      <fieldset aria-describedby={errors.call_day ? `${formId}-day-err` : undefined}>
        <legend className={label}>When suits you for a 15-minute call?</legend>
        <p className="mt-1 text-sm text-white/70">Weekdays up to 31 December. We'll ring to confirm the exact time.</p>
        {days.length === 0 ? (
          <p className="mt-2 text-sm text-white/85">The pre-Christmas slots have gone. Leave your details and we'll call you this week.</p>
        ) : (
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {days.map((d) => (
              <label key={d} className="relative">
                <input type="radio" name="call_day" value={d} checked={state.call_day === d} onChange={() => set("call_day", d)} className="peer sr-only" />
                <span className={`${chip} w-full ${state.call_day === d ? chipOn : chipOff}`}>{shortDay(d)}</span>
              </label>
            ))}
          </div>
        )}
        {errors.call_day && <p id={`${formId}-day-err`} className={errorCls}>{errors.call_day}</p>}
      </fieldset>

      <Choice name="call_slot" legend="Morning or afternoon?" options={CALL_SLOTS} labels={CALL_SLOT_LABEL} value={state.call_slot} onChange={(v) => set("call_slot", v)} error={errors.call_slot} />

      <div>
        <label htmlFor={`${formId}-message`} className={label}>
          Anything we should know? <span className="font-normal normal-case tracking-normal text-white/65">· optional</span>
        </label>
        <textarea id={`${formId}-message`} name="message" rows={3} maxLength={1000} value={state.message} onChange={(e) => set("message", e.target.value)} className={`${field} resize-none`} placeholder="Number of sites, the software you use today…" />
      </div>

      {/* Honeypot: hidden from people and assistive tech, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${formId}-website`}>Website</label>
        <input id={`${formId}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" value={state.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      <div>
        <label className="flex min-h-11 gap-3 items-start text-sm text-white/85 cursor-pointer">
          <input
            type="checkbox"
            name="consent"
            value="true"
            checked={state.consent}
            onChange={(e) => set("consent", e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 rounded border-white/40 bg-white/10 accent-[color:var(--color-amber)]"
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${formId}-consent-err` : undefined}
          />
          <span>
            Fleetlix may contact me about this readiness check. No marketing lists, no third parties. See our{" "}
            <a href="/privacy" className="underline underline-offset-2 text-white">privacy notice</a>.
          </span>
        </label>
        {errors.consent && <p id={`${formId}-consent-err`} className={errorCls}>{errors.consent}</p>}
      </div>

      {status === "error" && errorMessage && (
        <div role="alert" className="rounded-lg border border-red-300/40 bg-red-500/10 p-3 text-sm text-red-100">{errorMessage}</div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-sheen w-full sm:w-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[color:var(--color-amber)] px-7 py-3 text-base font-semibold text-[color:var(--color-graphite)] shadow-lg shadow-black/20 hover:brightness-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color:var(--color-amber)] transition disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? "Booking…" : "Book my readiness check"}
        {!submitting && (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="m13 5 7 7-7 7" />
          </svg>
        )}
      </button>
    </form>
  );
}
