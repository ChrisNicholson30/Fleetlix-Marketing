# Trade Waste, run by Lix

A 52.5-second animated film of the Trade Waste flow from start to finish, ending on the Fleetlix wordmark.
One scripted page (`index.html`) renders three cuts: 16:9, 9:16 and 1:1.

## The four steps

1. **Tell Lix**: a new customer typed as a sentence; Lix fills in the card (site, map pin, collections, EWC code).
2. **Plan the Day**: every lift routed at once; nothing reaches a driver until the plan is approved.
3. **Drivers Collect**: one lift at a time on the phone; a problem with a note and photo goes straight to the office.
4. **You Decide**: Today shows only what needs a person; every change is logged with who approved it.

## What is real and what is staged

- Screen wording (buttons, statuses, briefing, photo-check advice, action log) follows the app.
- The typed sentence is the app's own example. Every other customer, person, registration, count and time is invented.
- The route map in step 2 is an illustration of the planner. The app shows totals and a route list, not a map.
- The day is condensed: the film runs set-up, planning, collection and review back to back.
- The film has no sound (the track is silent).

## Render

Needs Node, Playwright with Chromium, and ffmpeg.

```bash
node render.mjs
```

```bash
node render.mjs 9x16
```

```bash
node render.mjs still 16x9 12.5,30
```

Videos and stills are written to `out/` (not committed). To preview a moment in a browser, open
`index.html?f=16x9&t=20`.
