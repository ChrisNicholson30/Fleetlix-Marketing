# Capturing the Scotland DWT film's screens

Every product screen in the film is real, rendered with made-up data. Nothing here talks to a real Supabase
project, to Defra, or to the live booking endpoint.

## The job card (`../screens/card-*.webp`)

The DEFRA receipt flow is on the app's `main` (live in production), so the captures use a scratch worktree of
it. `harness/` mounts the real office job drawer (`JobConsoleDrawer`) for one job; copy both files into the
worktree's `app/` and `app/src/`. It runs against `mock.mjs` (the intro film's fake Supabase) with
`fixtures.mjs`, whose phases step one job through the flow: `ask` (own site not ticked), `own`, `check`,
`ready` and `filed` (WTN signed, Submitted, tracking ID saved).

```bash
git -C ../../../../Fleetlix-App worktree add --detach /tmp/dwt-main origin/main
(cd /tmp/dwt-main/app && pnpm install --frozen-lockfile)
cp harness/film-dwt.html /tmp/dwt-main/app/ && cp harness/filmDwt.tsx /tmp/dwt-main/app/src/
FLEETLIX_TYPES=/tmp/dwt-main/app/src/types/supabase.ts node mock.mjs &
(cd /tmp/dwt-main/app && VITE_SUPABASE_URL=http://localhost:54321 VITE_SUPABASE_ANON_KEY=film-anon-key \
  npx vite --port 5197 --strictPort --host 127.0.0.1 &)
for f in shots/card-*.json; do LANG=en_GB.UTF-8 APP_BASE=http://127.0.0.1:5197 node flow.cjs $f; done
```

`card-form.json` drives the real waste item form: it types "construction" into the EWC search, picks 17 09 04
from the real reference list and types the description, so the validation messages are the app's own. Each
shot also records where its controls sit (`boxes.js`); the film's taps and highlights use those numbers (`BX`
in `../js/film.js`).

`flow.cjs` aborts every request that isn't to 127.0.0.1 or localhost. The fake database echoes writes but
keeps nothing, so later states come from the fixture phases, and the Defra submit endpoint is never called.

## The readiness check (`../screens/site-*.webp`)

`shoot-site.cjs` films `/scotland-dwt` from a local `pnpm dev` of this repository, as an iPhone 14 Pro sees it.
It answers the three questions (Yes, Not sure, Yes with software), picks Thu 10 Dec in the morning, ticks
consent and books. Every non-local request is aborted, and the booking POST is answered inside the script
with exactly what `readinessScore` (`src/config/readiness.ts`) returns for those answers, so no Lead is
created and no email is sent.

```bash
(cd ../../.. && pnpm dev --port 4329 --host 127.0.0.1 &)
node shoot-site.cjs http://127.0.0.1:4329 film/site
```

The page's island hydrates when it scrolls into view, so the script waits for React before typing, and it
uses the real clock (a fake one stalls the hydration). The sticky site header is hidden for the element shots.

## Made-up data

Riverside Waste, office user Maya Robertson, Riverside Depot (permit PPC/A/0000001), job RW-24851 for Calder
Homes Ltd, WTN-20512, 7.36 t of 17 09 04, Waste Tracking ID 27GL4KXQM, and the booking for
maya@riverside-waste.example. None of it is a real company, person, permit or Defra record.
