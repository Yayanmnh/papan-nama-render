#!/usr/bin/env node
// Render frame Papan Nama per rentang — deterministik dari waktu (setSceneTime),
// jadi chunk mana pun menghasilkan frame identik dengan render lokal/Kaggle.
// Pakai: node render.mjs <start> <end> [outDir] [workers]
//   start inklusif, end eksklusif, 24 fps, 720x1280, JPEG q90 (sama persis
//   dengan rute lokal/Colab — kualitas tidak diturunkan).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.dirname(fileURLToPath(import.meta.url));
const start = parseInt(process.argv[2] ?? '0', 10);
const end = parseInt(process.argv[3] ?? '1800', 10);
const outDir = path.resolve(process.argv[4] ?? path.join(root, 'out'));
const workers = Math.max(1, parseInt(process.argv[5] ?? process.env.WORKERS ?? '2', 10));
const FPS = 24, W = 720, H = 1280;
if (!(end > start)) { console.error('rentang kosong:', start, end); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });

// Chrome: env CHROME_PATH > Chrome bawaan runner GitHub > chromium sistem.
// Lokal: set CHROME_PATH ke chrome dari cache puppeteer.
const chromePath = [process.env.CHROME_PATH, '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser']
  .find(p => p && fs.existsSync(p));
if (!chromePath) { console.error('Chrome tidak ketemu, set CHROME_PATH'); process.exit(2); }
console.log('chrome:', chromePath, '| chunk', start, '-', end, '| workers', workers);

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = path.join(root, p);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await puppeteer.launch({
  executablePath: chromePath, headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'],
});
let failed = false;
try {
  const total = end - start;
  const per = Math.ceil(total / workers);
  const t0 = Date.now();
  let done = 0;
  async function worker(w) {
    const s = start + w * per, e = Math.min(end, s + per);
    if (s >= e) return;
    const page = await browser.newPage();
    page.on('pageerror', err => { console.log('PAGEERROR:', err.message); failed = true; });
    await page.setViewport({ width: W, height: H });
    await page.goto(`http://127.0.0.1:${port}/di-kota-ini/papan-nama-work/scene.html`,
      { waitUntil: 'networkidle0', timeout: 120000 });
    await page.waitForFunction(() => document.title === 'READY', { timeout: 120000 });
    if (w === 0) {
      const renderer = await page.evaluate(() => {
        const c = document.createElement('canvas');
        const gl = c.getContext('webgl2') || c.getContext('webgl');
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
      });
      console.log('WEBGL_RENDERER:', renderer);
    }
    for (let i = s; i < e; i++) {
      const f = path.join(outDir, `f${String(i).padStart(5, '0')}.jpg`);
      if (fs.existsSync(f) && fs.statSync(f).size > 5000) continue;
      await page.evaluate(t => window.setSceneTime(t), i / FPS);
      await page.screenshot({ path: f, type: 'jpeg', quality: 90 });
      done++;
      if (done % 24 === 0)
        console.log(`chunk ${start}-${end}: ${done}/${total} frame, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
    await page.close();
  }
  await Promise.all(Array.from({ length: workers }, (_, w) => worker(w)));
  const secs = (Date.now() - t0) / 1000;
  console.log(`SELESAI chunk ${start}-${end}: ${done} frame dalam ${secs.toFixed(1)}s` +
    (done ? ` => ${(done / (secs / 60)).toFixed(1)} frame/menit` : ''));
  // Verifikasi jumlah file chunk ini lengkap
  let missing = 0;
  for (let i = start; i < end; i++) {
    const f = path.join(outDir, `f${String(i).padStart(5, '0')}.jpg`);
    if (!fs.existsSync(f) || fs.statSync(f).size <= 5000) missing++;
  }
  if (missing || failed) { console.error('GAGAL: missing', missing, 'pageerror', failed); process.exitCode = 1; }
} finally {
  await browser.close();
  server.close();
}
