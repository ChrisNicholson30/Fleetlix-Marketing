# Fleetlix Pay film: storyboard

A 32-second social film that launches **Fleetlix Pay, powered by Blink**. It follows one payment
from start to finish: the office sends a pay link from the job, the customer pays on their phone, and the
money lands back on the job, which is then released to the driver.

Every product screen is real Fleetlix Pay, rendered from the app's own code with made-up data
(see `capture/README.md`). It is a sister film to `../intro`: same engine, brand and type, with its
own music.

```mermaid
mindmap
  root((Fleetlix Pay film · 32 s))
    Hook 0–3.4 s
      Job booked · Skip delivered · Invoice sent
      Still waiting to be paid
      Day counter ticks to 34
    Reveal 3.4–6.4 s
      Amber and cyan double-bar wipe
      £ tile and lockup
      Powered by Blink
      Get paid before the wheels turn
    Office 6.4–11 s
      Real job payment panel
      Pay before delivery
      Tap Send pay link · £270.00
      Panel flips to Pay link sent
      Chip: Held until paid
    Customer 11–19.6 s
      Email notification
      Real pay link email in the operator's name
      Real pay page · Pay by card
      Real card page · test card typed
      Payment received
    Back to the office 19.6–24.6 s
      Packet flies home
      Panel turns green · Paid £270.00
      Chip: Ready to go
      Real receipt
    Three ways 24.6–28 s
      Take card now
      Send pay link
      Phone order
    End card 28–32 s
      Fleetlix Pay lockup
      fleetlix.com
      Fleetlix Pay is powered by Blink Payment
```

## What is shown, and why it is true

| Beat | Screen | Source |
|---|---|---|
| Office sends a pay link | `JobPayPanel` (Send pay link tab, Pay before delivery) | `app/src/features/jobs/pay/JobPayPanel.tsx` |
| Link sent, waiting | Same panel, an open pay link row | same |
| Customer's email | `renderPayLinkEmail` | `shared/pay/email.ts` |
| Pay page | `renderPayPage` (open) | `functions/api/pay/_lib/payPage.ts` |
| Card page | `renderCardForm` with a stand-in for Blink's hosted fields | `functions/api/pay/_lib/cardPage.ts` |
| Paid | `renderCardResult` (paid) | same |
| Paid on the job | `JobPayPanel` paid summary | `JobPayPanel.tsx` |
| Receipt | `renderReceipt` | `functions/api/pay/_lib/receiptPage.ts` |
| Phone order | `renderCardForm` (MOTO) | `cardPage.ts` |

Deliberately **not** shown: Apple Pay and Pay by bank (not yet proven in Blink's sandbox; Blink has paused
Pay by bank), prices for the add-on, and any claim about settlement times.

## Before posting

As of the 28 November readiness audit (`Resources/blink/BLINK-GO-LIVE-READINESS-2026-11-28.md` in the app
repo), most of these screens are on the staging line, not yet on production. Post the film when
Fleetlix Pay is live for customers.

## Made-up data

Riverside Waste (operator), Priya Shah (customer), job J-24817, an 8 yd skip at £225.00 + VAT = £270.00,
Blink test card 4242 4242 4242 4242, transaction BL-K7Q2M9TX4R-118204. A phone order for Calder Homes Ltd,
£186.00. None of it is a real company, person or payment.
