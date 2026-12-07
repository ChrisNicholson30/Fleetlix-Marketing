# Scotland digital waste tracking film: storyboard

A 47-second social film for Scotland's digital waste tracking go-live on **1 January 2027**. It files one waste
receipt in Fleetlix, step by step, on the real job card, then runs the free readiness check on
[fleetlix.com/scotland-dwt](https://fleetlix.com/scotland-dwt/), explains the outcome, and closes on the
wordmark.

It comes in two frames from one timeline: **9:16** (1080×1920, Reels, TikTok, Shorts and Stories) and **1:1**
(1080×1080, feeds). Every product screen is real: the app's own job drawer, filmed against a fake database
with made-up data, and this site's own `/scotland-dwt` page, run locally (see `capture/README.md`). It is a
sister film to `../intro` and `../pay`: the same engine, brand and type, with its own music.

```mermaid
mindmap
  root((Scotland DWT film · 47 s))
    Hook 0–3.4 s
      Scotland · Phase 1 · From 1 January 2027
      Every waste receipt
      Reported to Defra
      By the end of the second working day
    Reveal 3.4–6.6 s
      Amber and cyan double-bar wipe
      FLEETLIX is ready
      Listed on Defra's compatible software list
    Filing a receipt 6.6–28.6 s
      Real job card · RW-24851 · Calder Homes Ltd
      1 Confirm it's your site
        Tick received at our own permitted site
        Receiving site and permit fill in
      2 Capture the waste
        Search the EWC list · construction
        Pick 17 09 04
        Weight 7.36 t from the weighbridge ticket
      3 Checked before Defra sees it
        A waste description is required
        Type it · the issue clears
        Add item · Waste items valid
      4 Sign the WTN · it sends itself
        Sign off WTN carrier
        Carrier signed by Maya Robertson
        Packet flies · Sent to Defra automatically
      5 Defra sends back a tracking ID
        Status Submitted
        27GL4KXQM flips in, digit by digit
        Saved on job RW-24851
    Readiness check 28.6–41 s
      Phone · fleetlix.com/scotland-dwt
      Tap Book a readiness check
      1 Answer three questions
        Permit · Yes
        Registered · Not sure
        Weighbridge · Yes with software
        Live score lifts out of the page · 0 to 2
      2 Pick a 15-minute call
        Thu 10 Dec · Morning
        Consent · Book my readiness check
      3 Get a clear answer
        Booked · Nearly there
        Before the call · register on GOV.UK
    Logo 41.15–47 s
      Amber and cyan streaks cross · flash
      The two Ls draw themselves, then fill
      Letters rise and open out · sparks
      Sheen · signature bars
      Ready for 1 January
      fleetlix.com/scotland-dwt
```

## Beat by beat

| Time (s) | On screen | Caption |
|---|---|---|
| 0–3.4 | Kinetic type over the graphite backdrop | Every waste receipt. Reported to Defra. Digitally, by the end of the second working day. |
| 3.4–6.6 | Double-bar wipe; the wordmark rises letter by letter | FLEETLIX is ready. · Listed on Defra's compatible software list |
| 6.6–11 | Job card: the own-site tick, then the receiving site | **Step 1 of 5.** Confirm it's your site. |
| 11–15.9 | Add waste item; "construction" typed; 17 09 04 picked; the weight highlighted | **Step 2 of 5.** Capture the waste. |
| 15.9–20.2 | The red issue; the description typed; Add item; Waste items valid ✓ | **Step 3 of 5.** Checked before Defra sees it. |
| 20.2–24.4 | Sign off WTN (carrier); signed; the receipt flies off | **Step 4 of 5.** Sign the WTN. It sends itself. |
| 24.4–28.6 | DEFRA submission: Submitted; the Waste Tracking ID, big | **Step 5 of 5.** Defra sends back a tracking ID. |
| 28.6–31.8 | The phone rises on fleetlix.com/scotland-dwt; Book a readiness check | Is your site ready for 1 January? |
| 31.8–35 | Three answers; the score dial lifts out of the page | **1.** Answer three questions. |
| 35–37.6 | Thu 10 Dec, Morning, consent, Book | **2.** Pick a 15-minute call. |
| 37.6–41 | "Booked. Nearly there. One thing to sort before 1 January." and the advice | **3.** Get a clear answer. |
| 41.15–47 | The logo sequence | Ready for 1 January. · fleetlix.com/scotland-dwt |

## Music

`audio/soundtrack.py` synthesises an original track (nothing sampled or licensed): a low B pulse under the
hook, then a groove in D (Bm7 · Gmaj7 · D/F# · Asus4, about 102.5 BPM) that lands on the reveal at 3.7 s
and on the logo at 41.15 s. It thins to a breath as the readiness check starts, comes back with a bright
pentatonic bell line, and the logo rings out a D add9. Every tap, keystroke, highlight, tracking-ID digit
and score change has its own sound, placed on the film's beats.

## What is shown, and why it is true

| Beat | Screen | Source |
|---|---|---|
| Steps 1–5 | `JobConsoleDrawer`'s WTN and DEFRA card, with `WasteItemsEditor` | `app/src/features/jobs/JobConsoleDrawer.tsx`, `app/src/features/defra/WasteItemsEditor.tsx` (app `main`, live) |
| The checks | `validateWasteItem`'s own messages | `shared/defra/validate.ts` |
| It sends itself | The app's own explainer: the receipt sends automatically when the WTN is signed off | `app/src/features/defra/DefraHowItWorks.tsx` |
| The deadline | The end of the second working day after receipt | same |
| Readiness check | `ReadinessForm` on `/scotland-dwt`, scored by `readinessScore` | `src/components/ReadinessForm.tsx`, `src/config/readiness.ts` |
| Status line | "Listed on Defra's compatible software list", the only status claim the page makes | `src/config/scotlandDwt.ts` |

Deliberately **not** said: "Defra-approved", "SEPA-approved", "certified" or "partner"; any Phase 2 date; any
legal advice; the weighbridge-indicator bridge. The booking in the film was answered locally: no Lead was
created and no email was sent.

## Made-up data

Riverside Waste (Glasgow), office user Maya Robertson, Riverside Depot (permit PPC/A/0000001), job RW-24851
for Calder Homes Ltd, WTN-20512, 7.36 t of EWC 17 09 04, Waste Tracking ID 27GL4KXQM, and the booking for
maya@riverside-waste.example. None of it is a real company, person, permit or Defra record.
