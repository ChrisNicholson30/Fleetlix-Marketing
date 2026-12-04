# Fleetlix Intro Film

A 46-second, 1080p60 product film for the marketing site. One job travels the whole loop: the office drags a
website booking onto a driver, the driver gets it on their phone, signs it off on site, it's weighed out at the
yard and Fleetlix writes the WTN, and the job lands back on the office board as DONE. The real screens gather into a 3D wall, and the loop
folds into the FLEETLIX wordmark.

**Every app screen is the real Fleetlix app**, dark theme, captured from the app repo with made-up data
(`screens/`, made by `capture/`). The film adds the motion: camera moves, the board building itself, the drag,
magnified callouts, the beam to the office, the phone turning for the signature pad, typed weights, a scan
across the WTN, transitions. It never draws a feature the product doesn't have. The world around the screens (cab, site, yard, ring, end card)
is drawn in code (HTML, CSS and SVG). The company, people, vehicles and numbers are all made up (Riverside
Waste Co., Sam Reid, KX24 RTL, Calder Homes). The wordmark in `logo/` is copied from the app repo's
`Resources/Branding/wordmark/`.

Left out on purpose, because they aren't live for every customer: in-app turn-by-turn navigation (a staging
pilot), Lix proposing drivers (Trade Waste only) and push notifications for new jobs.

## Structure

```mermaid
mindmap
  root((Fleetlix Intro · 46 s))
    Act 1 · Office 0–10 s
      Real Scheduler board, dark
        Builds itself: header, then each column rises
        Unallocated · Priority · nine driver lanes
      Calder Homes website booking waits in Unallocated
      Cursor drags it onto Sam Reid's lane
        The gap it leaves and the reflowed lane are real captures
      Camera dives into the tile ×30
    Act 2 · Driver 10–21 s
      Tile colour wipes into the Next Up card on the phone
      Today's Run · DISPATCHED · Start Trip
        Magnified callout: DISPATCHED → EN ROUTE
      Cab POV · road, sunrise, dash-mounted phone
      EN ROUTE on the phone
      Office live card: hover preview
        Status En route · Sam Reid · KX24 RTL
        Pulses travel phone → office along a beam
      I'm On Site
    Act 3 · On site 21–27 s
      Skip loader reverses in, swaps the skip
      Sign Off & Complete sheet
      Phone turns sideways, as the real pad asks
        Driver signs
        Customer signs · printed name
      Sign Off & Complete · Next Up moves on, 3 of 5 done
    Act 4 · Yard 27–32 s
      Truck on the weighbridge
      Weigh Out dialog · T-20418
        Loaded in 18,420 kg · tare typed digit by digit
        Net 7.36 t lights up · Complete weigh-out
      WTN-20418 from Fleetlix's own PDF
        Rises in 3D · scan line · loupe reads date, EWC, quantity
      Cyan packet flies back to base
    Act 5 · Back at base 32–35 s
      Cyan wipe opens on the same tile, now DONE
      Camera pulls back · the DONE tile lifts off the board
    Act 6 · One platform 35–38 s
      Board shrinks to centre
      Six real screens fly in around it as a 3D wall
      Wall drifts, then collapses to a point
    Act 7 · Loop and wordmark 38–46 s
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
| 0.0–3.1 | Office | The display floats in; the real scheduler builds itself, header first, then each column rising. The camera pushes in. | Every booking. One live board. |
| 3.1–4.9 | Office | The cursor grabs Calder Homes in Unallocated and drags it onto Sam Reid's lane; a ring pulses where it lands. | |
| 4.6–8.5 | Office | The board settles with the job on Sam's lane. | Drag, drop, dispatched. |
| 8.5–10.0 | Dive | The camera squares up and pushes into the tile, with light streaks. | |
| 9.6–11.0 | Transition | The tile's colour fills the frame and shrinks into the Next Up card on the phone. | |
| 11.0–16.4 | Driver | Today's Run, with a magnified callout of the card: DISPATCHED; Start Trip; EN ROUTE. | On the driver's phone in seconds. |
| 16.4–20.9 | Live | The office's live card slides in (En route, Sam Reid, KX24 RTL); pulses run along a beam from the phone. I'm On Site. | Live status. No phone calls. |
| 20.9–21.3 | Whip | Horizontal blur pan from the cab to the site. | |
| 21.0–26.8 | On site | Truck swaps the skip. Sign Off sheet; the phone turns sideways and each signature is written stroke by stroke, a fingertip on the pen; Sign Off & Complete; Next Up moves on. | Signed off on site. |
| 27.1–31.2 | Yard | Weigh Out: the tare is typed in, net 7.36 t lights, Complete weigh-out. WTN-20418 rises in 3D; a scan and a loupe read it. | Weighed. The WTN writes itself. |
| 31.2–32.4 | Return | A cyan packet flies off the note, then a cyan wipe opens on the tile. | |
| 32.4–35.3 | Back at base | The camera pulls back; the DONE tile lifts off the board. | Done, and back on the board. |
| 35.3–38.3 | One platform | The board shrinks to centre and six real screens fly in around it as a 3D wall, drift, then collapse to a point. | |
| 38.3–40.6 | Ring | Four nodes and two bands; a comet runs the loop. | Every job, one loop. |
| 40.6–41.4 | Morph | The bands contract, split and fold into the two coloured Ls. | |
| 41.4–46.0 | Wordmark | Letters rise, light sweeps, then the tagline and URL. Slow push to the end. | The yard, the office and every driver. One platform. |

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
node render.cjs --stills 6,18.4,30.7,45 --dir out/stills
node render.cjs --from 35 --to 46 --fps 30 --out out/end.mp4
node render.cjs --vertical --fps 30                    # vertical cut → out/fleetlix-intro-vertical-1080x1920.mp4
node render.cjs --feed --fps 30                        # 4:5 feed cut → out/fleetlix-intro-4x5-1080x1350.mp4
```

A full render takes about 20 minutes at 60 fps. `out/` is git-ignored: the MP4 is a build product, not source.

## Soundtrack

`audio/soundtrack.py` synthesises the film's audio: original music (130 BPM, D major) and sound effects on the
film's beats. Nothing is sampled or licensed, so the film can be posted anywhere. It needs numpy and scipy.

```bash
python3 audio/soundtrack.py                            # → out/fleetlix-intro-soundtrack.wav
ffmpeg -i out/fleetlix-intro-1080p60.mp4 -i out/fleetlix-intro-soundtrack.wav \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest out/with-sound.mp4
```

The tempo puts a bar line on the dive (9.95 s), the return (32.1 s) and the wordmark (41.35 s). The effect times
in the script mirror `js/timeline.js`: when a beat moves there, move it in the script too. `STATS=1` prints
each stem's level. The widescreen and vertical cuts share one timeline, so they share this soundtrack.

## Vertical cut (Reels and TikTok)

`?vertical` in the preview URL, or `--vertical` on the renderer, gives a 1080×1920 cut of the same film: same
timeline, same captions, same real screens. It is not a crop. A 1080×1920 frame looks at the 1920×1080 stage
through a camera (`cam()` in `js/timeline.js`), and each scene is re-stacked for the narrow frame.

```mermaid
mindmap
  root((Vertical cut 1080x1920))
    Frame
      Stage sits inside a frame
      Backdrop, captions, wipes and grain live on the frame
      Captions in the upper third, clear of the app interface
    Office and end card
      Camera 1 to 1
      Wide on the board, then in on the waiting job
      Camera follows the drag to the lane
      Montage in a row above and a row below the board
      Zooms out so the wordmark fits the width
    Cab, site and yard
      Camera at stage height equals frame height
      Phone large and centred
      Callout sits over the job card like a lens
      Office live card above the phone
      Phone turns sideways above the lorry to sign
      Weigh Out dialog and WTN stacked above the lorry
```

**4:5 feed cut** (`?feed`, `--feed`): the vertical cut in a 1080×1350 frame for LinkedIn and Instagram feeds.
It turns `VERT` on as well and adds `FEED` for what differs: the world scenes at `WZ` (stage height = 1350),
smaller office poses so the display stays under the caption, a smaller `MONTAGE`, and `html.feed` in `film.css`.

Everything vertical is behind `VERT` (`js/util.js`): poses in `officePose()` and `phonePose()`, `MONTAGE` in
`js/office.js`, `CALL` in `js/phone.js`, the site and yard scale (`SITE_K`, `YARD_K`), and the
`html.vertical` rules at the foot of `film.css`. The widescreen film takes none of those branches. Keep the
main action between about y 250 and y 1500: Reels and TikTok cover the top and bottom of the frame.

## Where things live

| File | Holds |
|---|---|
| `index.html` | Layer stack, from back to front: background → office → montage → cab, site, yard → phone → cab dash → live card → note → packet → streaks → end card → ring → captions → wipes → grain |
| `film.css` | Brand tokens, the display, phone and card frames, captions, end card |
| `screens/` | The real app screens (WebP), made by `capture/` |
| `capture/` | How the screens are captured: fake backend, fixtures, shot lists, crops. See its README |
| `js/util.js` | Timing (`DUR`, `FPS`), easing, `prog`/`kf`/`win`, cached style setters, icons, the `WORDMARK` paths |
| `js/office.js` | The display (scheduler captures, dragged tile, cursor) and the live card; the tile rects |
| `js/phone.js` | The phone frame and its app screens; the signature pad rect and ink |
| `js/signatures.js` | The signature pen paths, generated by `capture/signatures.py` |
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
  everything after it, including `CAPTIONS`, `DUR` in `js/util.js`, the scrubber's `max` in `index.html` and
  `render.cjs`'s default `--to`. The ring and wordmark run `MONT` seconds late (`render()` in `js/timeline.js`),
  so their own times still read as before the montage was added.

## Using it on the site

The film isn't wired into the site yet. Before embedding it, read the runbook's *Privacy* and *Walkthrough
video* sections. The CSP pins `media-src`, and video plays only after the visitor presses play, so a
self-hosted MP4 or a new origin needs that review first.
