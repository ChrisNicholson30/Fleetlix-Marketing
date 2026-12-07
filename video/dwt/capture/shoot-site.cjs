// Films the readiness check on /scotland-dwt from a local `pnpm dev` of this repo, as an iPhone would see it.
// Every non-local request is aborted, and the booking POST is answered here with exactly what the
// page's own scorer (src/config/readiness.ts) gives for these answers, so no Lead is created and no
// email is sent.  node shoot-site.cjs http://127.0.0.1:4329 film/site
const { chromium, devices } = require('playwright')
const fs = require('fs')
const [BASE = 'http://127.0.0.1:4329', OUT = 'film/site'] = process.argv.slice(2)
const RESULT = {
  ok: true, score: 2, headline: 'Nearly there. One thing to sort before 1 January.',
  advice: ['Register your organisation for Report receipt of waste on GOV.UK and get an API code for each permitted site. Only you can do this, and it is the step that takes longest, so start today.'],
}
;(async () => {
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ ...devices['iPhone 14 Pro'], deviceScaleFactor: 3, colorScheme: 'dark', locale: 'en-GB', timezoneId: 'Europe/London' })
  const blocked = new Set(); let posted = null
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url())
    if (u.pathname === '/api/scotland-dwt-readiness') { posted = route.request().postDataJSON(); return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(RESULT) }) }
    if (u.hostname === '127.0.0.1' || u.hostname === 'localhost') return route.continue()
    blocked.add(u.hostname); return route.abort()
  })
  const page = await ctx.newPage()
  const errs = []; page.on('pageerror', (e) => errs.push(e.message))
  await page.goto(BASE + '/scotland-dwt/', { waitUntil: 'networkidle' })
  await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important} *{caret-color:transparent!important}' })
  await page.waitForTimeout(1500)
  let n = 0
  const shot = async (name, sel) => { const p = `${OUT}/${String(++n).padStart(2, '0')}-${name}.png`; if (sel) await page.locator(sel).first().screenshot({ path: p }); else await page.screenshot({ path: p }); console.log('shot', p) }
  const heroBtn = await page.getByRole('link', { name: /Book a readiness check/i }).nth(1).boundingBox()
  await shot('hero')
  await shot('hero-full', 'main section >> nth=0')
  await page.getByRole('link', { name: /Book a readiness check/i }).first().click()
  await page.waitForTimeout(1500)
  await shot('book-landing')
  // The page's sticky header would otherwise sit over every element shot below.
  await page.addStyleTag({ content: 'body header, [class*="progress"]{visibility:hidden!important}' })
  await shot('book-section', '#book')
  const form = '#book form'
  await page.locator(form).waitFor()
  await page.locator(form).scrollIntoViewIfNeeded()
  await page.mouse.wheel(0, 200)
  await page.waitForFunction(() => { const i = document.querySelector('#book form input[name=name]'); return !!i && Object.keys(i).some((k) => k.startsWith('__reactProps')) }, null, { timeout: 60000 }) // client:visible hydration
  await page.waitForTimeout(800)
  await shot('form-0', form)
  const fill = async (n, v) => { await page.locator(`${form} input[name=${n}]`).pressSequentially(v, { delay: 5 }) }
  await fill('name', 'Maya Robertson'); await fill('company', 'Riverside Waste'); await fill('email', 'maya@riverside-waste.example'); await fill('postcode', 'G51 4TD')
  console.log('typed', await page.locator(`${form} input[name=name]`).inputValue(), await page.locator(`${form} input[name=email]`).inputValue())
  await shot('form-1-details', form)
  const pick = async (name, value) => { await page.locator(`${form} input[name="${name}"][value="${value}"]`).check({ force: true }); await page.waitForTimeout(700) }
  await pick('permitted', 'yes'); await shot('form-2-q1', form)
  await pick('registered', 'not_sure'); await shot('form-3-q2', form)
  await pick('weighbridge', 'software'); await shot('form-4-q3', form)
  await pick('call_day', '2026-12-10'); await shot('form-5-day', form)
  await pick('call_slot', 'morning'); await shot('form-6-slot', form)
  await page.locator(`${form} input[name=consent]`).check({ force: true }); await page.waitForTimeout(400); await shot('form-7-consent', form)
  // Positions of each part, so the film can pan to them.
  const boxes = await page.evaluate((form) => {
    const f = document.querySelector(form); const r0 = f.getBoundingClientRect()
    const rel = (el) => { const r = el.getBoundingClientRect(); return { y: r.top - r0.top, h: r.height } }
    const fs = [...f.querySelectorAll('fieldset')].map((x) => ({ legend: x.querySelector('legend')?.textContent, ...rel(x) }))
    const b0 = document.querySelector('#book').getBoundingClientRect()
    const q = (s) => f.querySelector(s)
    const lab = (name, value) => rel(q(`input[name="${name}"][value="${value}"]`).closest('label'))
    return { inBook: { x: r0.left - b0.left, y: r0.top - b0.top, bookW: b0.width, bookH: b0.height }, w: r0.width, h: r0.height,
      picks: { permitted: lab('permitted', 'yes'), registered: lab('registered', 'not_sure'), weighbridge: lab('weighbridge', 'software'), day: lab('call_day', '2026-12-10'), slot: lab('call_slot', 'morning') },
      consent: rel(q('input[name=consent]').closest('label') || q('input[name=consent]')), name: rel(q('input[name=name]')), dial: rel(f.firstElementChild), fieldsets: fs, submit: rel(f.querySelector('button[type=submit]')) }
  }, form)
  fs.writeFileSync(`${OUT}/boxes.json`, JSON.stringify({ ...boxes, heroBtn }, null, 1))
  await page.locator(`${form} button[type=submit]`).click()
  await page.waitForTimeout(1500)
  await shot('done', '#book [data-form]')
  await shot('done-section', '#book')
  const done = await page.evaluate(() => { const b0 = document.querySelector('#book').getBoundingClientRect(); const r = document.querySelector('#book [data-form]').getBoundingClientRect(); return { x: r.left - b0.left, y: r.top - b0.top, w: r.width, h: r.height } })
  const bx = JSON.parse(fs.readFileSync(`${OUT}/boxes.json`, 'utf8')); fs.writeFileSync(`${OUT}/boxes.json`, JSON.stringify({ ...bx, done }, null, 1))
  console.log('posted', JSON.stringify(posted))
  if (blocked.size) console.log('blocked:', [...blocked].join(' '))
  if (errs.length) console.log(errs.join('\n'))
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
