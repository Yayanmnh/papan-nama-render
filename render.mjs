#!/usr/bin/env node
// Render frame Papan Nama per rentang — deterministik dari waktu (setSceneTime).
// Pakai: node render.mjs <start> <end> [outDir] [workers]
// Versi tahan banting (run #3: 14/15 job exit 1 tanpa chunk ter-commit):
// 1 worker saja (2 halaman WebGL SwiftShader rawan crash/OOM di runner),
// retry per frame dengan reload halaman, pageerror hanya dicatat (bukan
// menggagalkan chunk), dan proses selalu exit 0 setelah berusaha penuh
// supaya langkah commit chunk di workflow tetap jalan — kelengkapan frame
// diverifikasi di sisi pengunduh, bukan dengan menggagalkan job.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.dirname(fileURLToPath(import.meta.url));
// Workflow lama 15 job dipakai ulang: matrix.start lama -> indeks chunk.
// Film Hujan Naik 88,62 dtk, 24 fps = 2127 frame, 142 frame/job.
const STARTS = [117,214,311,408,505,704,804,904,1004,1104,1295,1396,1497,1598,1699];
const TOTAL = 2127, CHUNK = Math.ceil(TOTAL / 15);
const idx = STARTS.indexOf(parseInt(process.argv[2] ?? '117', 10));
if (idx < 0) { console.error('start tidak dikenal:', process.argv[2]); process.exit(2); }
const start = idx * CHUNK;
const end = Math.min(TOTAL, start + CHUNK);
console.log('chunk', idx, '/15 frame', start, '-', end);
const outDir = path.resolve(process.argv[4] ?? path.join(root, 'out'));
const workers = 1; // sengaja 1, abaikan env WORKERS dari workflow
const FPS = 24, W = 720, H = 1280;
if (!(end > start)) { console.error('rentang kosong:', start, end); process.exit(2); }
fs.mkdirSync(outDir, { recursive: true });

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
const sceneUrl = `http://127.0.0.1:${port}/hujan/scene.html`;

let browser = null;
async function launch() {
  if (browser) { try { await browser.close(); } catch {} }
  browser = await puppeteer.launch({
    executablePath: chromePath, headless: 'new', protocolTimeout: 300000,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle',
      '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
      '--disable-extensions', '--mute-audio'],
  });
  return browser;
}
async function openPage() {
  const page = await browser.newPage();
  page.on('pageerror', err => console.log('PAGEERROR (dicatat saja):', err.message));
  page.on('console', m => { if (m.type() === 'error') console.log('PAGE console.error:', m.text()); });
  await page.setViewport({ width: W, height: H });
  await page.goto(sceneUrl, { waitUntil: 'networkidle0', timeout: 120000 });
  await page.waitForFunction(() => document.title === 'READY', { timeout: 120000 });
  return page;
}
const framePath = i => path.join(outDir, `f${String(i).padStart(5, '0')}.jpg`);
const frameOk = i => fs.existsSync(framePath(i)) && fs.statSync(framePath(i)).size > 5000;

try {
  await launch();
  let page = await openPage();
  const renderer = await page.evaluate(() => {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  }).catch(e => 'gagal baca renderer: ' + e.message);
  console.log('WEBGL_RENDERER:', renderer);

  const total = end - start, t0 = Date.now();
  let done = 0;
  for (let pass = 1; pass <= 3; pass++) {
    const todo = [];
    for (let i = start; i < end; i++) if (!frameOk(i)) todo.push(i);
    if (!todo.length) break;
    console.log(`pass ${pass}: ${todo.length} frame belum ada`);
    for (const i of todo) {
      let ok = false;
      for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
        try {
          await page.evaluate(t => window.setSceneTime(t), i / FPS);
          await page.screenshot({ path: framePath(i), type: 'jpeg', quality: 90, timeout: 120000 });
          ok = frameOk(i);
          if (!ok) console.log(`frame ${i}: file kecil/kosong, coba lagi`);
        } catch (e) {
          console.log(`frame ${i} attempt ${attempt} gagal: ${e.message}`);
          try { await page.close(); } catch {}
          try { page = await openPage(); }
          catch (e2) {
            console.log('buka halaman gagal, relaunch browser:', e2.message);
            await launch(); page = await openPage();
          }
        }
      }
      if (ok) {
        done++;
        if (done % 24 === 0)
          console.log(`chunk ${start}-${end}: ${done}/${total} frame, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      } else console.log(`frame ${i}: MENYERAH setelah 3 attempt (pass berikutnya coba lagi)`);
    }
  }
  const secs = (Date.now() - t0) / 1000;
  let missing = [];
  for (let i = start; i < end; i++) if (!frameOk(i)) missing.push(i);
  console.log(`SELESAI chunk ${start}-${end}: ${total - missing.length}/${total} frame dalam ${secs.toFixed(1)}s` +
    ` => ${((total - missing.length) / (secs / 60)).toFixed(1)} frame/menit`);
  if (missing.length) console.log('MASIH HILANG:', missing.join(','));
  // Sengaja exit 0: chunk (walau parsial) harus tetap ter-commit oleh workflow.
} catch (e) {
  console.error('ERROR FATAL (tetap exit 0 agar chunk ter-commit):', e);
} finally {
  if (browser) { try { await browser.close(); } catch {} }
  server.close();
}
