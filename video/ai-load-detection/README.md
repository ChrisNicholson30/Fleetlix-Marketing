# AI Load Detection video

A 36-second product film for Lix Tip Scan, rendered in two cuts: 9:16 (TikTok, Reels, Shorts) and 1:1 (feed posts).

The film is a scripted HTML timeline (`index.html`), not screen recordings. `window.seek(t)` lays out every
frame for second `t`; `render.mjs` steps through it with headless Chromium and encodes with ffmpeg.

```bash
node build-breakdown.mjs ../../../Fleetlix-App   # re-run the app's Tip Scan engine over scan.json
node render.mjs                                  # both cuts → out/
node render.mjs still 9x16 12.5,26               # single frames while editing
```

## What is real and what is staged

- **The photo** (`assets/photo.jpg`) is a real tipped load, supplied by Fleetlix.
- **The screens** are rebuilt from the app's own components and wording (`YardWorkBoard`, `TipReportDialog`,
  `shared/lixTipScan/words.ts`). Customer names, registrations, job numbers and weights are invented.
- **The breakdown** is computed by the app's real engine (`shared/lixTipScan`) from the answer in `scan.json`.
  That answer was written by reading the photo by eye in the same shape the model returns. It did not come from
  the production `/api/lix/tip-scan` endpoint. To show Lix's own answer, paste it into `scan.json` and rebuild.
- **The order is dramatised.** In the app Lix reads the photo only after Material Breakdown is pressed; the film
  shows the reading over the camera view first.

## Changing things

- `scan.json`: photo, crop focus per cut, the job's details, the materials seen, the boxes drawn on the photo
  (`[x, y, width, height]` as fractions of the photo) and the on-screen copy.
- `clean-lix.py`: rebuilds the Lix portrait with a true circular ring (`assets/lix-portrait-clean.png`).
- `out/` is not committed.
