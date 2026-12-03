# Fleetlix Intro Film

A 43-second, 1080p60 product film for the marketing site. One job travels the whole loop: an office books
and approves it, a driver gets it on their phone, does it on site and weighs it at the yard, and the
completed job lands back on the office board. The loop then folds into the FLEETLIX wordmark.

Everything on screen is drawn in code (HTML, CSS and SVG). There's no footage, no stock and no screenshots
of the real app. The company, people, vehicles and numbers are all made up (Riverside Waste Co., Sam Reid,
KX24 RTL, Calder Homes). The only real brand assets are the colours, the fonts and the wordmark from
`logo/`, copied from the app repo's `Resources/Branding/wordmark/`.

## Structure

```mermaid
mindmap
  root((Fleetlix Intro · 43 s))
    Act 1 · Office 0–10 s
      Floating display, 3D tilt
        Today board · KPIs · Live Map · Needs Attention
      Website booking lands in Unallocated
      Lix proposes Sam Reid
        Reasons: nearest free truck, free slot, empty skip on board
        "Nothing changes until you approve"
      Office approves · job slides onto Sam's lane
      Camera dives into the job chip ×30
    Act 2 · Driver 10–21 s
      Amber wipe collapses into a phone notification
      Lock screen · New job assigned
      My Run · job card · Start Route
      Cab POV · road, sunrise, dash-mounted phone
      Truck-aware nav
        Low bridge 4.1 m avoided
        Turn-by-turn · ETA
      Whip pan to site
    Act 3 · On site 21–27 s
      Skip loader reverses in
      Four proof steps on the phone
        Photo of the skip · camera + shutter
        Waste code suggested by Lix · EWC 17 09 04
        Skip swapped toggle · arm lifts the skip
        Customer signature
      Job Complete · transfer note ready to sign
    Act 4 · Yard 27–32 s
      Truck on Weighbridge 1
      Live gross · Motion → Stable 18,420 kg
      Stored tare 11,060 · net 7,360
      Waste Transfer Note fills and is stamped Signed & filed
      Cyan packet flies back to base
    Act 5 · Back at base 32–35 s
      Cyan wipe opens on the completed chip
      Camera pulls back out of the board
      Toasts: invoice £286.80 inc. VAT · WTN filed
    Act 6 · Loop and wordmark 35–43 s
      Ring: Office → Driver → Site → Yard
        Comet runs the loop · "Every job, one loop."
      Ring spins, contracts and splits
      Amber band folds into the first L
      Cyan band folds into the second L
      F · E · E · T · I · X rise in
      Light sweep · tagline · FLEETLIX.COM
```

## Storyboard

| Time (s) | Scene | What happens | Caption |
|---|---|---|---|
| 0.0–4.4 | Office | Display floats in. Board, KPIs and live map animate. A website booking toast arrives and the job drops into Unallocated. | Every booking. One live board. |
| 4.0–5.1 | Office | The Lix card proposes Sam Reid. The cursor presses **Approve** and the job slides onto Sam's lane. | |
| 4.6–8.5 | Office | "Assigned · approved by Maya R." toast. The board keeps moving: the now line, completed count, map dots. | Lix suggests. You approve. |
| 8.5–10.0 | Dive | The camera pushes into the Skip exchange chip, with light streaks. | |
| 9.6–11.0 | Transition | An amber wipe fills the frame and shrinks into the phone's notification. | |
| 11.0–16.4 | Driver | Lock screen notification → My Run with the NEW job → job sheet → Start Route. | On the driver's phone in seconds. |
| 16.4–20.9 | Route | Nav takes over the phone. The route avoids a 4.1 m low bridge; the puck drives Kelvin Road to Linden Park. | Routes that know the truck. |
| 20.9–21.3 | Whip | Horizontal blur pan from the cab to the site. | |
| 21.0–26.8 | On site | Truck reverses in. Photo, Lix-suggested EWC code, skip swap (the arm lifts the skip), customer signature, Job Complete. | Proof, captured as you go. |
| 27.1–31.2 | Yard | Truck on the weighbridge. Gross climbs live, reads Motion then Stable, then stored tare and net. The transfer note fills and is stamped. | Weighed, signed and filed. |
| 31.2–32.4 | Return | A cyan packet flies off the note, then a cyan wipe opens on the completed chip. | |
| 32.4–35.3 | Back at base | The camera pulls back out of the board. Invoice and WTN toasts appear. | Done. Invoiced. Closed. |
| 35.3–37.6 | Ring | Four nodes and two bands; a comet runs the loop. | Every job, one loop. |
| 37.6–38.4 | Morph | The bands contract, split and fold into the two coloured Ls. | |
| 38.4–43.0 | Wordmark | Letters rise, light sweeps, then the tagline and URL. Slow push to the end. | The yard, the office and every driver. One platform. |

## Preview and render

Open it through any local server, because fonts won't load from `file://`:

```bash
cd video/intro
python3 -m http.server 8080      # then open http://localhost:8080
```

Space plays and pauses, and the scrubber seeks. Every frame is a pure function of time (`window.seek(t)`),
so scrubbing, playback and the render all match.

Render with headless Chromium (Playwright) and ffmpeg:

```bash
node render.cjs                                        # full film → out/fleetlix-intro-1080p60.mp4
node render.cjs --stills 6,18.4,30.7,42 --dir out/stills
node render.cjs --from 35 --to 43 --fps 30 --out out/end.mp4
```

A full render takes a few minutes. `out/` is git-ignored: the MP4 is a build product, not source.

## Where things live

| File | Holds |
|---|---|
| `index.html` | Layer stack, from back to front: background → office → cab, site, yard → phone → note → packet → streaks → end card → ring → captions → wipes → grain |
| `film.css` | Brand and dark UI tokens, every component's look, captions, end card |
| `js/util.js` | Timing (`DUR`, `FPS`), easing, `prog`/`kf`/`win`, cached style setters, icons, the `WORDMARK` paths |
| `js/office.js` | Office board content: drivers, jobs, KPIs, Lix card, toasts, mini map |
| `js/phone.js` | Every phone screen, the nav map and route |
| `js/world.js` | Cab, road, site, truck and skip, yard, weighbridge board, transfer note, ring, end card |
| `js/timeline.js` | Captions and all choreography (`render(t)`) |
| `render.cjs` | Frame-by-frame renderer |

## Changing it

- **Copy:** captions are `CAPTIONS` at the top of `js/timeline.js` (`|` is a line break). Tagline, URL and ring
  text are in `buildRingAndEnd()` in `js/world.js`.
- **Made-up data:** drivers and jobs are `DRIVERS` in `js/office.js`. The note, weights and ticket are in
  `buildWtn()` and `buildYard()` in `js/world.js`. Keep the weights reconciling (gross − tare = net).
- **Colours:** brand tokens are at the top of `film.css`. SVG scenes use the same hex values.
- **Wordmark:** `WORDMARK` in `js/util.js` holds the letter outlines from `logo/`. If the wordmark changes,
  replace those paths and the `amberX`/`cyanX` offsets. The ring folds into whichever two letters those name.
- **Timing:** every beat is an absolute time in `js/timeline.js`. Lengthening a scene means shifting
  everything after it, including `CAPTIONS`, `DUR` in `js/util.js`, and the scrubber's `max` in `index.html`.

## Using it on the site

The film isn't wired into the site yet. Before embedding it, read the runbook's *Privacy* and *Walkthrough
video* sections. The CSP pins `media-src`, and video plays only after the visitor presses play, so a
self-hosted MP4 or a new origin needs that review first.
