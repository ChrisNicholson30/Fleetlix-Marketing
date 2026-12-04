# Fleetlix Pay film

A 32-second launch film for **Fleetlix Pay, powered by Blink**: one payment from the job to the customer's
phone and back, then the three ways to be paid. The sister film to `../intro`, on the same engine, with its
own original music. Storyboard and mind-map: [STORYBOARD.md](STORYBOARD.md).

| File | What it is |
|---|---|
| `index.html`, `film.css`, `js/film.js` | The film. `render(t)` draws any moment; `?vertical` and `?feed` pick the frame |
| `js/util.js` | Helpers, wordmark and icons (from the intro) |
| `pages/` | The customer's pages, rendered by the app's own code (`capture/customer-pages.ts`) |
| `screens/` | The office's real job payment panel, captured (`capture/`) |
| `audio/soundtrack.py` | The music and sound design, synthesised (numpy, scipy) |
| `render.cjs` | Frame-by-frame render with headless Chromium, offline |

## Render

```bash
python3 audio/soundtrack.py                                   # out/fleetlix-pay-soundtrack.wav
node render.cjs --vertical --fps 30                           # 1080×1920: Reels, TikTok, Shorts
node render.cjs --feed --fps 30                               # 1080×1350: LinkedIn, Instagram feed
node render.cjs --fps 60                                      # 1920×1080
node render.cjs --vertical --stills 8,16.3,18.9 --dir out/stills
```

Then mux the soundtrack (see the intro's README for the social encodes). `out/` is not committed.

## Rules the film keeps

- Only what Fleetlix Pay really does: pay links by email (the SMS is a nudge with no link), card payments
  tokenised by Blink, Pay before delivery holding the job, Blink-confirmed payments only, receipts, phone
  orders. No Apple Pay, no Pay by bank, no add-on price, no settlement times.
- **Post it when Fleetlix Pay is live for customers.** On 28 November most of these screens were on the
  staging line, not production.
