// Drive the real app through a sequence of steps and screenshot along the way.
// Only 127.0.0.1/localhost is reachable: every other request is aborted.
//   node flow.cjs shots/office-scheduler.json
// steps.json: { route, as, phase, mobile, w, h, scale, theme, now, ls, steps: [
//   { click: 'text' | { role, name } | { css }, nth?, wait? }, { shot: 'file.png', clip?: {x,y,width,height}, el?: 'css' },
//   { wait: 1000 }, { fill: 'css', value }, { hover: 'css' }, { eval: 'js' }, { reload: { phase } }, { html: 'file.html' } ] }
const { chromium, devices } = require('playwright')
const http = require('http')
const fs = require('fs')
const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const BASE = process.env.APP_BASE ?? 'http://127.0.0.1:5199'
const NOW = cfg.now ?? '2026-12-03T10:58:00Z'
const get = (p) => new Promise((r) => http.get('http://127.0.0.1:54321' + p, (res) => { let b = ''; res.on('data', (c) => (b += c)); res.on('end', () => r(b)) }))

;(async () => {
  await get(`/__reload?as=${cfg.as ?? 'office'}&phase=${cfg.phase ?? 'start'}`)
  const session = JSON.parse(await get('/auth/v1/token'))
  const browser = await chromium.launch({ args: ['--lang=en-GB'] })
  const theme = cfg.theme ?? 'dark'
  const base = cfg.mobile ? { ...devices['iPhone 14 Pro'] } : { viewport: { width: cfg.w ?? 1440, height: cfg.h ?? 900 }, deviceScaleFactor: cfg.scale ?? 2 }
  if (cfg.mobile && cfg.scale) base.deviceScaleFactor = cfg.scale
  if (cfg.mobile && cfg.h) base.viewport = { width: 393, height: cfg.h }
  const ctx = await browser.newContext({ ...base, colorScheme: theme, serviceWorkers: 'block', locale: 'en-GB', timezoneId: 'Europe/London', permissions: ['geolocation'], geolocation: cfg.geo ?? { latitude: 55.8597, longitude: -4.3120 } })
  await ctx.clock.install({ time: new Date(NOW) })
  const blocked = new Set()
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url())
    if (u.hostname === '127.0.0.1' || u.hostname === 'localhost') return route.continue()
    if (cfg.fulfil) for (const [pat, file] of Object.entries(cfg.fulfil)) if (u.href.includes(pat)) return route.fulfill({ path: file })
    blocked.add(u.hostname)
    return route.abort()
  })
  await ctx.addInitScript(([s, theme, extra]) => {
    localStorage.setItem('sb-localhost-auth-token', JSON.stringify(s))
    localStorage.setItem('fleetlix:theme', theme)
    localStorage.setItem('fleetlix.install-prompt.dismissed', '1')
    for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, v)
  }, [session, theme, cfg.ls ?? {}])
  const page = await ctx.newPage()
  const msgs = []
  page.on('pageerror', (e) => msgs.push('PAGEERROR ' + e.message))
  page.on('console', (m) => { if (m.type() === 'error' && !/WebSocket|404/.test(m.text())) msgs.push('console ' + m.text().slice(0, 300)) })
  await page.goto(BASE + cfg.route)
  await page.waitForTimeout(cfg.firstWait ?? 9000)
  const loc = (c) => typeof c === 'string' ? page.getByText(c, { exact: false }) : c.role ? page.getByRole(c.role, { name: c.name, exact: !!c.exact }) : page.locator(c.css)
  for (const s of cfg.steps ?? []) {
    try {
      if (s.click) { await loc(s.click).nth(s.nth ?? 0).click({ timeout: 5000, force: !!s.force }); await page.waitForTimeout(s.wait ?? 1200) }
      else if (s.hover) { await loc(s.hover).nth(s.nth ?? 0).hover({ timeout: 5000 }); await page.waitForTimeout(s.wait ?? 1200) }
      else if (s.fill) { await page.locator(s.fill).nth(s.nth ?? 0).fill(s.value); await page.waitForTimeout(s.wait ?? 500) }
      else if (s.draw) { for (const stroke of s.draw) { await page.mouse.move(stroke[0][0], stroke[0][1]); await page.mouse.down(); for (const [x, y] of stroke.slice(1)) await page.mouse.move(x, y, { steps: 2 }); await page.mouse.up() } await page.waitForTimeout(s.wait ?? 600) }
      else if (s.wait) await page.waitForTimeout(s.wait)
      else if (s.eval) { const r = await page.evaluate(s.eval); if (r !== undefined) console.log('eval:', JSON.stringify(r).slice(0, 2000)) }
      else if (s.reload) { await get(`/__reload?as=${cfg.as ?? 'office'}&phase=${s.reload.phase}`); if (s.reload.page !== false) { await page.reload(); await page.waitForTimeout(s.reload.wait ?? 6000) } }
      else if (s.goto) { await page.goto(BASE + s.goto); await page.waitForTimeout(s.waitAfter ?? 6000) }
      else if (s.html) fs.writeFileSync(s.html, await page.content())
      else if (s.shot) {
        fs.mkdirSync(require('path').dirname(s.shot), { recursive: true })
        if (s.el) await page.locator(s.el).nth(s.nth ?? 0).screenshot({ path: s.shot })
        else await page.screenshot({ path: s.shot, clip: s.clip, fullPage: !!s.full })
        console.log('shot', s.shot)
      }
    } catch (e) { msgs.push('STEP ' + JSON.stringify(s).slice(0, 80) + ' :: ' + e.message.split('\n')[0]) }
  }
  console.log('url', page.url())
  if (blocked.size) console.log('blocked:', [...blocked].join(' '))
  if (msgs.length) console.log(msgs.slice(0, 20).join('\n'))
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
