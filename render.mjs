#!/usr/bin/env node
// Render film "Kucing Bu Rum Cuma Bisa Satu Kata — Part 1" (64,5 dtk,
// 1080x1920, 24 fps, 1548 frame) di GitHub Actions, workflow lama
// 15 job dipakai ulang apa adanya: matrix start dipetakan ke indeks
// chunk 0..14, tiap job merender 104 frame global berikutnya.
// Scene deterministik dari waktu (setSceneTime), preset studio lokal
// di character-studio/, Three.js di three/. 1 worker, retry per frame,
// selalu exit 0 supaya chunk ter-commit; kelengkapan diverifikasi lokal.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.dirname(fileURLToPath(import.meta.url));
const starts = [117,214,311,408,505,704,804,904,1004,1104,1295,1396,1497,1598,1699];
const startArg = parseInt(process.argv[2] ?? '117', 10);
const idx = starts.indexOf(startArg);
if (idx < 0) { console.error('start tidak dikenal:', startArg); process.exit(2); }
const FPS = 24, W = 1080, H = 1920, TOTAL = 240, PER = 16;
const start = idx * PER, end = Math.min(TOTAL, start + PER);
const outDir = path.resolve(process.argv[4] ?? path.join(root, 'out'));
fs.mkdirSync(outDir, { recursive: true });

const chromePath = [process.env.CHROME_PATH, '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser']
  .find(p => p && fs.existsSync(p));
if (!chromePath) { console.error('Chrome tidak ketemu'); process.exit(2); }
console.log('chunk', idx, '/15 frame', start, '-', end, 'chrome', chromePath);

const mime = { '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript', '.json':'application/json' };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = p === '/scene.html' ? path.join(root, 'pipeline/pasar-film10.html') : path.join(root, p);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404); res.end(); return;
  }
  res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const sceneUrl = `http://127.0.0.1:${port}/pipeline/pasar-film10.html`;

let browser = null;
async function launch() {
  if (browser) { try { await browser.close(); } catch {} }
  browser = await puppeteer.launch({
    executablePath: chromePath, headless: 'new', protocolTimeout: 300000,
    args: ['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle',
      '--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars',
      '--disable-extensions','--mute-audio'],
  });
  return browser;
}
async function openPage() {
  const page = await browser.newPage();
  page.on('pageerror', e => console.log('PAGEERROR (dicatat saja):', e.message));
  await page.setViewport({ width: W, height: H });
  await page.goto(sceneUrl, { waitUntil: 'networkidle0', timeout: 120000 });
  await page.waitForFunction(() => document.title === 'READY', { timeout: 120000 });
  return page;
}
const framePath = i => path.join(outDir, `f${String(i).padStart(5,'0')}.jpg`);
const frameOk = i => fs.existsSync(framePath(i)) && fs.statSync(framePath(i)).size > 8000;
try {
  await launch();
  let page = await openPage();
  const t0 = Date.now(); let done = 0;
  for (let pass = 1; pass <= 3; pass++) {
    const todo = [];
    for (let i = start; i < end; i++) if (!frameOk(i)) todo.push(i);
    if (!todo.length) break;
    console.log(`pass ${pass}: ${todo.length} frame`);
    for (const i of todo) {
      let ok = false;
      for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
        try {
          await page.evaluate(t => window.__setTime(t), i / FPS);
          await page.screenshot({ path: framePath(i), type: 'jpeg', quality: 90, timeout: 120000 });
          ok = frameOk(i);
        } catch (e) {
          console.log(`frame ${i} attempt ${attempt} gagal: ${e.message}`);
          try { await page.close(); } catch {}
          try { page = await openPage(); }
          catch (e2) { await launch(); page = await openPage(); }
        }
      }
      if (ok && ++done % 24 === 0)
        console.log(`chunk ${idx}: ${done}/${end-start} frame, ${((Date.now()-t0)/1000).toFixed(0)}s`);
    }
  }
  let missing = [];
  for (let i = start; i < end; i++) if (!frameOk(i)) missing.push(i);
  console.log(`SELESAI chunk ${idx} frame ${start}-${end}: ${end-start-missing.length}/${end-start}` +
    ` dalam ${((Date.now()-t0)/1000).toFixed(0)}s`);
  if (missing.length) console.log('MASIH HILANG:', missing.join(','));
} catch (e) {
  console.error('ERROR FATAL (tetap exit 0 agar chunk ter-commit):', e);
} finally {
  try { if (browser) await browser.close(); } catch {}
  server.close();
}
