// Harness render satu rentang frame Kisalora — dipakai GitHub runner (CPU)
// dan bisa dipakai ulang di Colab (T4) agar cara ukurnya identik.
//
// Mesin Kisalora TIDAK ada di paket ini: di-clone di mesin render
// (runner GitHub / sandbox Colab), tidak pernah disalin ke lokal/repo Iyan.
// Yang dibawa paket ini hanya file proyek Antri kita sendiri.
//
// Pakai: node render-chunk.mjs <dirWeb> <mulai> <selesai> <dirKeluar>
//   dirWeb = folder hasil rakitan scaffold (render.html + story.js + subs.json)
// Chrome: dicari berurutan dari CHROME_BIN/CHROME_PATH, nama umum di PATH
// (google-chrome-stable, google-chrome, chromium, chromium-browser), lalu
// path absolut umum — runner GitHub tidak selalu punya 'google-chrome'.
// Subtitle satu kata: subs.json ditulis SEBELUM render (perbaikan terkunci
// dari film Antri — tools/subs.py mereka menolak karaoke <0,45 dtk).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { execFileSync } from 'node:child_process';

const [dirWeb, mulaiS, selesaiS, dirKeluar] = process.argv.slice(2);
const mulai = +mulaiS, selesai = +selesaiS;
fs.mkdirSync(dirKeluar, { recursive: true });

const MIME = { '.html': 'text/html', '.js': 'text/javascript',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg' };
const server = http.createServer((req, res) => {
  const p = path.join(dirWeb, decodeURIComponent(req.url.split('?')[0]));
  fs.readFile(p, (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' });
    res.end(d);
  });
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

function cariChrome() {
  const kandidat = [process.env.CHROME_BIN, process.env.CHROME_PATH,
    'google-chrome-stable', 'google-chrome', 'chromium', 'chromium-browser',
    '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome',
    '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/opt/google/chrome/chrome', '/snap/bin/chromium'].filter(Boolean);
  for (const k of kandidat) {
    if (k.includes('/') && fs.existsSync(k)) return k;
    if (!k.includes('/')) {
      try {
        const hasil = execFileSync('which', [k], { encoding: 'utf8' }).trim();
        if (hasil && fs.existsSync(hasil)) return hasil;
      } catch { /* lanjut kandidat berikutnya */ }
    }
  }
  return null;
}
const chromePath = cariChrome();
console.log('CHROME=' + (chromePath || 'TIDAK_DITEMUKAN'));
if (!chromePath) {
  console.error('Chrome/Chromium tidak ditemukan di runner (env, PATH, /usr/bin dicek semua).');
  server.close();
  process.exit(1);
}

const t0 = Date.now();
const browser = await puppeteer.launch({
  executablePath: chromePath,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--mute-audio',
    '--force-device-scale-factor=1', '--ignore-gpu-blocklist',
    '--enable-gpu-rasterization','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',
    // Di Colab T4 tambahkan: --use-angle=gl-egl (vendor EGL NVIDIA).
    ...(process.env.CHROME_GL ? [`--use-angle=${process.env.CHROME_GL}`] : []),
    '--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows'],
});
const page = await browser.newPage();
const galat = [];
page.on('console', m => { if (m.type() === 'error') galat.push(m.text()); });
page.on('pageerror', e => galat.push('PAGEERROR ' + e.message));
page.on('requestfailed', r => galat.push('REQFAIL ' + r.url()));
await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/render.html`, { waitUntil: 'load' });

// Tunggu mesin siap: flag ready / TOTAL terisi (nama global diprobe di
// langkah pertama workflow; harness menerima beberapa nama umum).
async function probeHalaman() {
  try {
    return await page.evaluate(() => ({
      total: window.TOTAL ?? null,
      punyaRenderFrame: typeof window.renderFrame === 'function',
      adaCanvas: !!document.querySelector('canvas'),
      kunci: Object.keys(window).filter(k => /render|total|ready|frame/i.test(k)),
    }));
  } catch (e) { return { probeGagal: e.message }; }
}
let siap = true;
try {
  await page.waitForFunction(() => typeof window.renderFrame === 'function', { timeout: 120000 });
  await new Promise(r => setTimeout(r, 2500)); // subs.json/font selesai dimuat
} catch { siap = false; }

// PROBE + GALAT_HALAMAN selalu dicetak, termasuk saat timeout —
// supaya log menunjukkan sebabnya, bukan exit bisu.
const info = await probeHalaman();
console.log('PROBE', JSON.stringify(info));
if (galat.length) console.error('GALAT_HALAMAN', galat.slice(0, 20).join('\n'));
if (!siap) {
  console.error('Timeout 120 detik menunggu mesin siap — cek PROBE + GALAT_HALAMAN di atas.');
  await browser.close(); server.close();
  process.exit(1);
}
if (!info.punyaRenderFrame) {
  console.error('renderFrame tidak ditemukan — cek PROBE + GALAT_HALAMAN di atas.');
  await browser.close(); server.close();
  process.exit(1);
}

const canvas = await page.$('canvas');
const tRender = Date.now();
let gagal = 0;
for (let f = mulai; f < selesai; f++) {
  const nama = path.join(dirKeluar, `frame-${String(f).padStart(5, '0')}.jpg`);
  if (fs.existsSync(nama)) continue;              // resume aman
  for (let coba = 0; coba < 3; coba++) {           // retry per frame (terbukti di Actions)
    try {
      await page.evaluate(async (fr) => { await window.renderFrame(fr); }, f);
      await canvas.screenshot({ path: nama, type: 'jpeg', quality: 92 });
      break;
    } catch (e) {
      if (coba === 2) { gagal++; console.error('frame', f, e.message); }
    }
  }
  if ((f - mulai + 1) % 10 === 0 || f === selesai - 1) {
    const el = (Date.now() - tRender) / 1000;
    console.log('PROGRES', f - mulai + 1, '/', selesai - mulai,
      'frame,', el.toFixed(0), 'detik,',
      ((f - mulai + 1) / el).toFixed(3), 'frame/detik');
  }
}
await browser.close();
server.close();

const detik = (Date.now() - t0) / 1000;
const hasil = { mulai, selesai, frame: selesai - mulai, gagal,
  detik_render: +detik.toFixed(2),
  frame_per_menit: +((selesai - mulai) / detik * 60).toFixed(1),
  mesin: process.env.MESIN || 'github-cpu' };
fs.writeFileSync(path.join(dirKeluar, 'timing.json'), JSON.stringify(hasil, null, 1));
console.log('TIMING', JSON.stringify(hasil));
process.exit(gagal ? 1 : 0);
