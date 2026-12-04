# Capturing the Pay film's screens

Every product screen in the film is real Fleetlix Pay code, rendered with made-up data. Nothing here talks to
Blink or to a real Supabase project.

Fleetlix Pay's screens live on the app repo's `staging/tailscale` line (see
`Resources/blink/BLINK-GO-LIVE-READINESS-2026-11-28.md` there), so the captures use a scratch worktree of it.

## The customer's pages (`../pages/*.html`)

`customer-pages.ts` imports the app's own renderers and writes the pages with made-up data:
`renderPayLinkEmail` (the email), `renderPayPage` (the pay page), `renderCardForm` (the card page, also the
phone order), `renderCardResult` (Payment received) and `renderReceipt`.

- Blink's hosted card fields are iframes Blink serves. The film uses a stand-in with Blink's class names, so
  the page's own CSS lays them out; the film types a Blink test card into them.
- The film's copies pin the dark theme, drop every `<script>` (jQuery and Blink's field script never load) and
  resolve the page's system font stack to Inter, standing in for an iPhone's SF Pro.

```bash
git -C ../../../../Fleetlix-App worktree add --detach /tmp/pay-stg origin/staging/tailscale
ln -sfn /tmp/pay-stg ../../../../STG          # customer-pages.ts imports from ../../../../STG
esbuild customer-pages.ts --bundle --platform=node --format=esm --outfile=/tmp/cp.mjs && node /tmp/cp.mjs ../pages
```

## The office panel (`../screens/panel-*.webp`)

`JobPayPanel` is mounted on its own by `harness/` (copy both files into the worktree's `app/` and
`app/src/`), against `mock.mjs`, the intro film's fake Supabase, with `fixtures.mjs`: a live Pay account,
and the job's payment in three phases (none, an open pay link, paid by the link).

```bash
node mock.mjs &
(cd /tmp/pay-stg/app && pnpm install && VITE_SUPABASE_URL=http://localhost:54321 VITE_SUPABASE_ANON_KEY=film-anon-key \
  npx vite --port 5198 --strictPort --host 127.0.0.1 &)
LANG=en_GB.UTF-8 APP_BASE=http://127.0.0.1:5198 node flow.cjs shots/office-panel.json
python3 make-screens.py
```

`flow.cjs` aborts every request that isn't to 127.0.0.1 or localhost. The "Send pay link" button is never
pressed in the capture (it would call `/api/payments/paylinks`); the sent and paid states come from the
fixture phases.

## Made-up data

Riverside Waste, office user Maya Robertson, customer Priya Shah, job J-24817 at £225.00 + VAT = £270.00,
Blink's test card 4242 4242 4242 4242, transaction BL-K7Q2M9TX4R-118204, and a phone order for Calder Homes
Ltd at £186.00. None of it is a real company, person or payment.
