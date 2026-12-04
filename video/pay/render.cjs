#!/usr/bin/env node
/* Render the Fleetlix Pay film to video, frame by frame, with headless Chromium.

   node render.cjs                                   # full film → out/fleetlix-pay-1080p60.mp4
   node render.cjs --stills 2,9.5,14 --dir out/stills   # PNG stills at those times
   node render.cjs --from 8 --to 12 --fps 30 --out out/clip.mp4
   node render.cjs --vertical --fps 30               # the 1080×1920 cut for Reels and TikTok
   node render.cjs --feed --fps 30                   # the 1080×1350 (4:5) cut for LinkedIn and feeds

   Every frame is a pure function of time (window.seek), so renders are repeatable. */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { chromium } = require('playwright');

const argv = process.argv.slice(2);
const opt = (name, dflt) => { const i = argv.indexOf('--' + name); return i >= 0 ? argv[i + 1] : dflt; };
const ROOT = __dirname;
const FPS = Number(opt('fps', 60));
const FROM = Number(opt('from', 0));
const TO = Number(opt('to', 32));
const FEED = argv.includes('--feed');
const VERTICAL = argv.includes('--vertical');
const OUT = path.resolve(ROOT, opt('out', FEED ? 'out/fleetlix-pay-4x5-1080x1350.mp4' : VERTICAL ? 'out/fleetlix-pay-vertical-1080x1920.mp4' : 'out/fleetlix-pay-1080p60.mp4'));
const CRF = opt('crf', '16');
const STILLS = opt('stills', null);
const DIR = path.resolve(ROOT, opt('dir', 'out/stills'));
const QUALITY = opt('format', 'png');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff': 'font/woff' };
function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  const server = await serve();
  const url = `http://127.0.0.1:${server.address().port}/index.html?render=1${FEED ? '&feed=1' : VERTICAL ? '&vertical=1' : ''}`;
  const browser = await chromium.launch({ args: ['--font-render-hinting=none', '--force-color-profile=srgb', '--hide-scrollbars'] });
  const page = await browser.newPage({ viewport: FEED ? { width: 1080, height: 1350 } : VERTICAL ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 }, deviceScaleFactor: 1, colorScheme: 'dark' });
  // Offline: only this local server is reachable.
  await page.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()));
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.goto(url);
  await page.evaluate(() => window.filmReady);
  if (errors.length) console.error('page messages:\n  ' + errors.join('\n  '));

  if (STILLS) {
    fs.mkdirSync(DIR, { recursive: true });
    for (const s of STILLS.split(',').map(Number)) {
      await page.evaluate((t) => window.seek(t), s);
      const file = path.join(DIR, `t${s.toFixed(2).padStart(5, '0')}.png`);
      await page.screenshot({ path: file });
      console.log(file);
    }
  } else {
    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', CRF, '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart', OUT], { stdio: ['pipe', 'inherit', 'inherit'] });
    const total = Math.round((TO - FROM) * FPS);
    const t0 = Date.now();
    for (let f = 0; f < total; f++) {
      await page.evaluate((t) => window.seek(t), FROM + f / FPS);
      const buf = await page.screenshot({ type: QUALITY === 'jpeg' ? 'jpeg' : 'png', quality: QUALITY === 'jpeg' ? 95 : undefined });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (f % FPS === 0) process.stdout.write(`frame ${f}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
    console.log('wrote', OUT);
  }
  if (errors.length) console.error(`${errors.length} page message(s)`);
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
