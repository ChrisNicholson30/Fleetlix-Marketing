// Renders the film frame by frame with headless Chromium and encodes it with ffmpeg.
//   node render.mjs                  both cuts → out/
//   node render.mjs 9x16             one cut
//   node render.mjs still 9x16 12.5  one frame → out/still-9x16-12.50.png
//   node render.mjs post             the 4:5 feed image → out/fleetlix-ai-load-detection-post.png
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { createRequire } from 'node:module'

// Playwright is installed globally on the render machine, so resolve it the CommonJS way.
const { chromium } = createRequire(import.meta.url)('playwright')

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '../..')
const FPS = 30
const SIZES = { '9x16': [1080, 1920], '1x1': [1080, 1080] }
const TYPES = { '.html': 'text/html', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.wav': 'audio/wav' }

// The page asks for /public/fonts/… (the site's own fonts) and its own files by relative path.
const server = createServer(async (req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  const file = path.normalize(url.startsWith('/public/') ? path.join(repo, url) : path.join(here, url === '/' ? 'index.html' : url))
  if (!file.startsWith(repo) || !existsSync(file)) { res.writeHead(404).end(); return }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' }).end(await readFile(file))
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`
await mkdir(path.join(here, 'out'), { recursive: true })

async function open(browser, fmt) {
  const [width, height] = SIZES[fmt]
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => { console.error(`[${fmt}] page error:`, e.message); process.exitCode = 1 })
  await page.goto(`${base}/index.html?f=${fmt}`)
  await page.waitForFunction('window.READY === true', null, { timeout: 30000 })
  return page
}

async function film(browser, fmt) {
  const [width, height] = SIZES[fmt]
  const page = await open(browser, fmt)
  const duration = await page.evaluate('window.DURATION')
  const frames = Math.round(duration * FPS)
  const outFile = path.join(here, 'out', `fleetlix-ai-load-detection-${fmt}.mp4`)
  // A silent stereo track: some editors and upload flows reject video-only files.
  const args = ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', 'pipe:0',
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-r', String(FPS), '-movflags', '+faststart',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-c:a', 'aac', '-b:a', '96k', '-shortest', outFile]
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] })
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error(`ffmpeg exited ${c}`)))))
  for (let f = 0; f < frames; f++) {
    await page.evaluate((t) => window.seek(t), f / FPS)
    const shot = await page.screenshot({ type: 'jpeg', quality: 97, clip: { x: 0, y: 0, width, height } })
    if (!ff.stdin.write(shot)) await new Promise((r) => ff.stdin.once('drain', r))
    if (f % 150 === 0) console.log(`[${fmt}] ${f}/${frames}`)
  }
  ff.stdin.end()
  await done
  await page.close()
  console.log(`[${fmt}] wrote ${outFile}`)
}

const browser = await chromium.launch()
try {
  const [a, b, c] = process.argv.slice(2)
  if (a === 'still') {
    const page = await open(browser, b)
    for (const t of c.split(',').map(Number)) {
      await page.evaluate((x) => window.seek(x), t)
      const file = path.join(here, 'out', `still-${b}-${t.toFixed(2)}.png`)
      await page.screenshot({ path: file })
      console.log(file)
    }
  } else if (a === 'post') {
    // The feed image: 1080 × 1350 (4:5), rendered at 2x so it stays sharp when a platform rescales it.
    const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 2 })
    page.on('pageerror', (e) => { console.error('[post] page error:', e.message); process.exitCode = 1 })
    await page.goto(`${base}/post.html`)
    await page.waitForFunction('window.READY === true', null, { timeout: 30000 })
    const file = path.join(here, 'out', 'fleetlix-ai-load-detection-post.png')
    await page.screenshot({ path: file })
    console.log(file)
  } else {
    await Promise.all((a ? [a] : Object.keys(SIZES)).map((fmt) => film(browser, fmt)))
  }
} finally {
  await browser.close()
  server.close()
}
