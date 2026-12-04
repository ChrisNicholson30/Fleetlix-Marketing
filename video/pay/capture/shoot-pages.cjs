// Screenshots the rendered customer pages as a phone in dark mode. Every request
// that is not the local file is aborted (the card page names jQuery and Blink's
// scripts; they never load here).
const { chromium } = require('playwright')
const fs = require('fs'), path = require('path')
const [SRC, OUT] = process.argv.slice(2)
fs.mkdirSync(OUT, { recursive: true })
;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, colorScheme: 'dark', locale: 'en-GB' })
  await ctx.route('**/*', (r) => r.request().url().startsWith('file://') ? r.continue() : r.abort())
  const p = await ctx.newPage()
  for (const f of fs.readdirSync(SRC).filter((f) => f.endsWith('.html'))) {
    await p.goto('file://' + path.join(SRC, f))
    await p.addStyleTag({ content: '.hf{color:var(--muted);font-size:16px}.hf.typed{color:var(--ink)}' })
    await p.screenshot({ path: path.join(OUT, f.replace('.html', '.png')), fullPage: f === 'email.html' || f === 'receipt.html' })
    const rects = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.hf, .btn, .blink-form__input--customer-name')].map((e, i) => {
      const r = e.getBoundingClientRect(); const cs = getComputedStyle(e)
      return [e.dataset.f || (e.className.split(' ').join('.') + i), { x: r.x, y: r.y, w: r.width, h: r.height, font: cs.font, color: cs.color }]
    })))
    fs.writeFileSync(path.join(OUT, f.replace('.html', '.json')), JSON.stringify(rects, null, 1))
    console.log(f, await p.evaluate(() => document.documentElement.scrollHeight))
  }
  await b.close()
})()
