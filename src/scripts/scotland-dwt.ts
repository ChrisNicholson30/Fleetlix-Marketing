// Behaviour for /scotland-dwt. Everything here is an enhancement: with
// JavaScript off the page shows every scene in its finished state, a frozen
// countdown and a pre-computed filing-deadline example.
//
// Importing ./lib/motion and ./lib/env (shared chunks) keeps this an external
// /_astro/*.js file under `script-src 'self'`. See src/scripts/lib/env.ts.

import { initCountUp, initReveals, initScrollProgress, initSpotlight } from "./lib/motion";
import { prefersReducedMotion, qs, qsa } from "./lib/env";
import { SCOTTISH_BANK_HOLIDAYS_2027, filingDeadline } from "../config/scotlandDwt";

initReveals();
initCountUp();
initScrollProgress();
initSpotlight();

// ── Countdown to go-live ────────────────────────────────────────────────────
for (const root of qsa<HTMLElement>("[data-countdown]")) {
  const target = new Date(root.dataset.iso ?? "").getTime();
  if (Number.isNaN(target)) continue;
  const unit = (k: string) => qs<HTMLElement>(`[data-cd="${k}"]`, root);
  const live = qs<HTMLElement>("[data-cd-live]", root);
  const tiles = qs<HTMLElement>("[data-cd-tiles]", root);
  const pad = (n: number) => String(n).padStart(2, "0");
  const tick = () => {
    const ms = target - Date.now();
    if (ms <= 0) {
      tiles?.setAttribute("hidden", "");
      live?.removeAttribute("hidden");
      return false;
    }
    const s = Math.floor(ms / 1000);
    const set = (k: string, v: string) => {
      const el = unit(k);
      if (el && el.textContent !== v) el.textContent = v;
    };
    set("d", String(Math.floor(s / 86400)));
    set("h", pad(Math.floor((s % 86400) / 3600)));
    set("m", pad(Math.floor((s % 3600) / 60)));
    set("s", pad(s % 60));
    return true;
  };
  if (tick()) {
    const id = window.setInterval(() => {
      if (!tick()) window.clearInterval(id);
    }, 1000);
  }
}

// ── Filing-deadline calculator ──────────────────────────────────────────────
const fmtLong = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1, d!)).toLocaleDateString("en-GB", {
    timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric",
  });
};
const addDays = (ymd: string, n: number) => {
  const [y, m, d] = ymd.split("-").map(Number);
  const t = new Date(Date.UTC(y!, m! - 1, d! + n));
  return t.toISOString().slice(0, 10);
};
const dayBits = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number);
  const t = new Date(Date.UTC(y!, m! - 1, d!));
  return {
    dow: t.toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short" }),
    num: String(t.getUTCDate()),
    weekend: t.getUTCDay() === 0 || t.getUTCDay() === 6,
  };
};

for (const root of qsa<HTMLElement>("[data-deadline]")) {
  const input = qs<HTMLInputElement>("input[type=date]", root);
  const out = qs<HTMLElement>("[data-deadline-out]", root);
  const strip = qs<HTMLElement>("[data-deadline-strip]", root);
  if (!input || !out || !strip) continue;
  const holidays = SCOTTISH_BANK_HOLIDAYS_2027 as readonly string[];

  const render = () => {
    const received = input.value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(received)) return;
    const due = filingDeadline(received, holidays);
    out.textContent = fmtLong(due);

    strip.replaceChildren();
    let working = 0;
    for (let i = 0; ; i++) {
      const ymd = addDays(received, i);
      const b = dayBits(ymd);
      const holiday = holidays.includes(ymd);
      let kind = "off";
      let note = b.weekend ? "Weekend" : holiday ? "Bank holiday" : "";
      if (i === 0) { kind = "received"; note = "Received"; }
      else if (!b.weekend && !holiday) { working += 1; kind = ymd === due ? "due" : "work"; note = ymd === due ? "File by midnight" : `Working day ${working}`; }
      const cell = document.createElement("li");
      cell.className = `dl-day dl-${kind}`;
      cell.style.setProperty("--i", String(i));
      cell.innerHTML = `<span class="dl-dow"></span><span class="dl-num"></span><span class="dl-note"></span>`;
      (cell.children[0] as HTMLElement).textContent = b.dow;
      (cell.children[1] as HTMLElement).textContent = b.num;
      (cell.children[2] as HTMLElement).textContent = note;
      strip.appendChild(cell);
      if (ymd === due || i > 14) break;
    }
    strip.classList.remove("is-drawn");
    void strip.offsetWidth; // restart the CSS stagger
    strip.classList.add("is-drawn");
  };
  input.addEventListener("input", render);
  input.addEventListener("change", render);
  render();
}

// ── Sequence scenes ─────────────────────────────────────────────────────────
// A scene is `[data-scene]`; its steps are `[data-seq]` children in DOM order.
// Each step gets `.on` in turn (waiting `data-wait` ms first, default 650), the
// finished scene holds for `data-hold` ms, then it clears and plays again.
// `data-replaces` on a step switches its previous sibling off as it comes on,
// which is how a status badge changes from "Rejected" to "Filed".
// Scenes only play while on screen, and not at all under reduced motion.
if (!prefersReducedMotion()) {
  for (const scene of qsa<HTMLElement>("[data-scene]")) {
    const steps = qsa<HTMLElement>("[data-seq]", scene);
    if (!steps.length) continue;
    // Badges that start "on" (a row's opening status) must come back on reset.
    const initial = qsa<HTMLElement>(".on", scene);
    scene.classList.add("is-animated");
    let gen = 0;
    let visible = false;
    let timer = 0;

    const reset = () => {
      steps.forEach((s) => s.classList.remove("on"));
      initial.forEach((s) => s.classList.add("on"));
      scene.classList.remove("is-done");
    };
    const play = (i: number, g: number) => {
      if (g !== gen || !visible) return;
      if (i >= steps.length) {
        scene.classList.add("is-done");
        timer = window.setTimeout(() => {
          if (g !== gen) return;
          reset();
          timer = window.setTimeout(() => play(0, g), 500);
        }, Number(scene.dataset.hold ?? 2800));
        return;
      }
      const step = steps[i]!;
      timer = window.setTimeout(() => {
        if (g !== gen) return;
        if (step.hasAttribute("data-replaces")) step.previousElementSibling?.classList.remove("on");
        step.classList.add("on");
        play(i + 1, g);
      }, Number(step.dataset.wait ?? 650));
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        const now = !!entry?.isIntersecting;
        if (now === visible) return;
        visible = now;
        gen += 1;
        window.clearTimeout(timer);
        if (visible) {
          reset();
          play(0, gen);
        }
      },
      { threshold: 0.35 },
    );
    io.observe(scene);
  }
} else {
  // Reduced motion: no autoplaying recordings either.
  qsa<HTMLVideoElement>("video[autoplay]").forEach((v) => {
    v.removeAttribute("autoplay");
    v.pause();
    v.setAttribute("controls", "");
  });
}
