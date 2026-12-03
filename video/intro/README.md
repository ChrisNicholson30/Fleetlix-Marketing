# Fleetlix Intro Film

A 43-second, 1080p60 product film for the marketing site. One job travels the whole loop: the office drags a
website booking onto a driver, the driver gets it on their phone, signs it off on site, it's weighed out at the
yard and Fleetlix writes the WTN, and the job lands back on the office board as DONE. The loop then folds into
the FLEETLIX wordmark.

**Every app screen is the real Fleetlix app**, dark theme, captured from the app repo with made-up data
(`screens/`, made by `capture/`). The film only adds the camera, the cursor, finger taps and transitions; it
never draws a feature the product doesn't have. The world around the screens (cab, site, yard, ring, end card)
is drawn in code (HTML, CSS and SVG). The company, people, vehicles and numbers are all made up (Riverside
Waste Co., Sam Reid, KX24 RTL, Calder Homes). The wordmark in `logo/` is copied from the app repo's
`Resources/Branding/wordmark/`.

Left out on purpose, because they aren't live for every customer: in-app turn-by-turn navigation (a staging
pilot), Lix proposing drivers (Trade Waste only) and push notifications for new jobs.

## Structure

```mermaid
mindmap
  root((Fleetlix Intro · 43 s))
    Act 1 · Office 0–10 s
      Real Scheduler board, dark
        Unallocated · Priority · nine driver lanes
      Calder Homes website booking waits in Unallocated
      Cursor drags it onto Sam Reid's lane
        The gap it leaves and the reflowed lane are real captures
      Camera dives into the tile ×30
    Act 2 · Driver 10–21 s
      Tile colour wipes into the Next Up card on the phone
      Today's Run · DISPATCHED · Start Trip
      Cab POV · road, sunrise, dash-mounted phone
      EN ROUTE on the phone
      Office live card: hover preview
        Status En route · Sam Reid · KX24 RTL
      I'm On Site
    Act 3 · On site 21–27 s
      Skip loader reverses in, swaps the skip
      Sign Off & Complete sheet
      Driver signs on the real pad
      Customer signs · printed name
      Sign Off & Complete · Next Up moves on, 3 of 5 done
    Act 4 · Yard 27–32 s
      Truck on the weighbridge
      Weigh Out dialog · T-20418
        Loaded in 18,420 kg · tare 11,060 · net 7.36 t
        Complete weigh-out
      WTN-20418 from Fleetlix's own PDF
      Cyan packet flies back to base
    Act 5 · Back at base 32–35 s
      Cyan wipe opens on the same tile, now DONE
      Camera pulls back out of the board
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
| 0.0–3.1 | Office | The display floats in on the real scheduler, then the camera pushes in on the board. | Every booking. One live board. |
| 3.1–4.9 | Office | The cursor grabs Calder Homes in Unallocated and drags it onto Sam Reid's lane. | |
| 4.6–8.5 | Office | The board settles with the job on Sam's lane. | Drag, drop, dispatched. |
| 8.5–10.0 | Dive | The camera squares up and pushes into the tile, with light streaks. | |
| 9.6–11.0 | Transition | The tile's colour fills the frame and shrinks into the Next Up card on the phone. | |
| 11.0–16.4 | Driver | Today's Run with the job DISPATCHED; Start Trip; EN ROUTE. | On the driver's phone in seconds. |
| 16.4–20.9 | Live | The office's live card slides in: the scheduler hover card reads En route, Sam Reid, KX24 RTL. I'm On Site. | Live status. No phone calls. |
| 20.9–21.3 | Whip | Horizontal blur pan from the cab to the site. | |
| 21.0–26.8 | On site | Truck reverses in and swaps the skip. Sign Off sheet, driver and customer sign, Sign Off & Complete, Next Up moves on. | Signed off on site. |
| 27.1–31.2 | Yard | Truck on the weighbridge. Weigh Out: tare 11,060, net 7.36 t, Complete weigh-out. WTN-20418 rises. | Weighed. The WTN writes itself. |
| 31.2–32.4 | Return | A cyan packet flies off the note, then a cyan wipe opens on the tile. | |
| 32.4–35.3 | Back at base | The camera pulls back out of the board; the job is DONE. | Done, and back on the board. |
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

A full render takes about 20 minutes. `out/` is git-ignored: the MP4 is a build product, not source.

## Where things live

| File | Holds |
|---|---|
| `index.html` | Layer stack, from back to front: background → office → cab, site, yard → phone → cab dash → live card → note → packet → streaks → end card → ring → captions → wipes → grain |
| `film.css` | Brand tokens, the display, phone and card frames, captions, end card |
| `screens/` | The real app screens (WebP), made by `capture/` |
| `capture/` | How the screens are captured: fake backend, fixtures, shot lists, crops. See its README |
| `js/util.js` | Timing (`DUR`, `FPS`), easing, `prog`/`kf`/`win`, cached style setters, icons, the `WORDMARK` paths |
| `js/office.js` | The display (scheduler captures, dragged tile, cursor) and the live card; the tile rects |
| `js/phone.js` | The phone frame and its app screens; the signature pad rect |
| `js/world.js` | Cab, road, site, truck and skip, yard, Weigh Out board, WTN, ring, end card |
| `js/timeline.js` | Captions, taps, the phone screen sequence and all choreography (`render(t)`) |
| `render.cjs` | Frame-by-frame renderer |

## Changing it

- **Copy:** captions are `CAPTIONS` at the top of `js/timeline.js` (`|` is a line break). Tagline, URL and ring
  text are in `buildRingAndEnd()` in `js/world.js`. Captions must stay true to what the product does.
- **App screens:** re-shoot them with `capture/` (its README has the steps) whenever the app's look changes. If a
  layout moves, re-measure the rects in `js/office.js` and `js/phone.js` and the taps in `js/timeline.js`.
- **Made-up data:** `capture/fixtures.mjs`. Keep the weights reconciling (gross − tare = net).
- **Colours:** brand tokens are at the top of `film.css`. The first wipe uses the app's exchange job colour so it
  matches the tile and the phone card.
- **Wordmark:** `WORDMARK` in `js/util.js` holds the letter outlines from `logo/`. If the wordmark changes,
  replace those paths and the `amberX`/`cyanX` offsets. The ring folds into whichever two letters those name.
- **Timing:** every beat is an absolute time in `js/timeline.js`. Lengthening a scene means shifting
  everything after it, including `CAPTIONS`, `DUR` in `js/util.js`, and the scrubber's `max` in `index.html`.

## Using it on the site

The film isn't wired into the site yet. Before embedding it, read the runbook's *Privacy* and *Walkthrough
video* sections. The CSP pins `media-src`, and video plays only after the visitor presses play, so a
self-hosted MP4 or a new origin needs that review first.
