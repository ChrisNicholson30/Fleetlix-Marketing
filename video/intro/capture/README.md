# Capturing the film's app screens

Every app screen in the film (`../screens/*.webp`) is the real Fleetlix app, rendered from the app repo's
source with made-up data. Nothing here talks to a real Supabase project:

- the app runs from the Vite dev server with `VITE_SUPABASE_URL` pointed at `mock.mjs`, a throwaway fake of
  just enough PostgREST and GoTrue for these screens;
- `flow.cjs` drives headless Chromium and **aborts every request that isn't to 127.0.0.1 or localhost**.

The data is in `fixtures.mjs`: Riverside Waste Co., office user Maya Robertson, drivers Sam Reid and eight
others, yard user Jamie Kerr, and the hero job (Calder Homes Ltd, an 8 yd skip exchange at Linden Park,
G51 2SE) with its weighbridge ticket T-20418 and WTN-20418. Every name, registration and number is made up.
Weights reconcile: 18,420 gross − 11,060 tare = 7,360 net.

## Steps

The app repo sits next to this one (`../../../../Fleetlix-App`). From this folder:

```bash
# 1. The fake backend (re-reads fixtures.mjs on every /__reload; restart it after editing mock.mjs)
node mock.mjs &

# 2. The real app, pointed at it. Never use a build that falls back to app/.env.production.
(cd ../../../../Fleetlix-App/app && VITE_SUPABASE_URL=http://localhost:54321 VITE_SUPABASE_ANON_KEY=film-anon-key \
  npx vite --port 5199 --strictPort --host 127.0.0.1 &)

# 3. Shoot. LANG keeps date inputs in DD/MM/YYYY. Each writes raw PNGs into film/.
for s in shots/*.json; do LANG=en_GB.UTF-8 NODE_PATH=$(npm root -g) node flow.cjs "$s"; done

# 4. Crop and compress into ../screens/
python3 make-screens.py
```

The first route load can take 20 s or more while Vite transforms the app, hence the long `firstWait`s.

## What each shot is

| Shot | Role · phase | Screens |
|---|---|---|
| `office-scheduler` | office · start → assigned → enroute → done | Scheduler board, 1440×900 at 2x, dark theme |
| `office-live-status` | office · enroute | The scheduler's hover card on Sam Reid's lane: *En route · Sam Reid · KX24 RTL* |
| `office-tiles` | office | The job's tile at 8x, for the camera dive |
| `driver-run` | driver · assigned → enroute → onsite → done | Today's Run, 393×798 at 3x |
| `driver-signoff` | driver · onsite | Sign Off sheet; the signatures from `signatures.py` drawn on the real pad |
| `yard-weighout` | office · atbridge | Weighbridge ticket and the Weigh Out dialog, tare 11,060 typed in |
| `yard-wtn` | office · weighed | The completed ticket and the WTN PDF that Fleetlix generates for it |

## Signatures

`signatures.py` holds the two signatures ("S Reid" for the driver, "Jo Calder" for the customer) as
hand-designed pen strokes, smoothed and slanted like a finger on glass. It writes:

- `signatures.json`, which `shots/driver-signoff.json` draws onto the app's real pad (paste the `portrait`
  strokes into its two `draw` steps) and which the soundtrack reads for the fingertip sound;
- `../js/signatures.js`, which the film uses to write each signature stroke by stroke before the real capture
  of the signed pad takes over.

Re-run it, the `driver-signoff` shot and the screen crops together, or the drawn and captured strokes won't match.
The app's location reminder appears on a timer during this long shot, so the shot dismisses it ("Remind me
later") before every screenshot. In `flow.cjs` a step with `wait` is treated as a plain wait, so an `eval` step
must not carry one.

## Rules for changing it

- Show only what the product does in production. In-app driver navigation (a staging pilot), Lix assigning
  drivers (Trade Waste only) and job push notifications are left out on purpose.
- If the app's layout changes, the rects at the top of `../js/office.js` and `../js/phone.js`, the taps in
  `../js/timeline.js` and the crops in `make-screens.py` need re-measuring. `flow.cjs`'s `eval` step prints
  bounding boxes.
- `film/` and `requests.log` are git-ignored: only the processed `../screens/` are committed.
