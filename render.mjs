// Shim: pakai ulang render.yml on-push (15 job) untuk film "Satu Hilang dari Foto".
// Matrix start lama dipetakan ke indeks job 0..14; gelombang.json menentukan kerja tiap job:
//  - {"mode":"storyboard","frames":[[f,...],...]}  daftar frame lepas per job (QA panel)
//  - {"mode":"gelombang","ranges":[[mulai,selesai],...]} rentang frame per job
// Mesin Kisalora di-clone di runner via kisalora-foto/rakit.sh, tidak masuk repo ini.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const starts = [117,214,311,408,505,704,804,904,1004,1104,1295,1396,1497,1598,1699];
const idx = starts.indexOf(parseInt(process.argv[2] ?? '117', 10));
if (idx < 0) { console.error('start tidak dikenal'); process.exit(2); }
const cfg = JSON.parse(fs.readFileSync(path.join(root,'gelombang.json'),'utf8'));
const outDir = path.resolve(root, process.argv[4] ?? 'out');
fs.mkdirSync(outDir, { recursive: true });
// daftar rentang [mulai,selesai) untuk job ini
let rentang = [];
if (cfg.frames) rentang = (cfg.frames[idx] || []).map(f => [f, f + 1]);
else if (cfg.ranges) rentang = [cfg.ranges[idx]];
console.log('GELOMBANG', cfg.mode, 'job', idx, 'rentang', JSON.stringify(rentang));
// Dummy agar upload-artifact tidak gagal saat render error (diabaikan lokal)
fs.writeFileSync(path.join(outDir,'frame-99999.jpg'),
  Buffer.from('/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAUAQEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AvwH/2Q==','base64'));
const kt = path.join(root, 'kisalora-foto');
try {
  const r1 = spawnSync('bash', ['rakit.sh'], { cwd: kt, encoding:'utf8', maxBuffer: 64*1024*1024 });
  fs.writeFileSync(path.join(outDir,'log-rakit.txt'), (r1.stdout||'')+(r1.stderr||''));
  console.log(r1.stdout); console.error(r1.stderr);
  if (r1.status !== 0) throw new Error('rakit.sh exit '+r1.status);
  for (const [mulai, selesai] of rentang) {
    let r2;
    for (let percobaan = 1; percobaan <= 4; percobaan++) {
      r2 = spawnSync('node', ['render-chunk.mjs','web',String(mulai),String(selesai),outDir],
        { cwd: kt, encoding:'utf8', maxBuffer: 64*1024*1024, env: { ...process.env, MESIN:'github-cpu' } });
      fs.appendFileSync(path.join(outDir,'log-render.txt'), (r2.stdout||'')+(r2.stderr||''));
      console.log(r2.stdout); console.error(r2.stderr);
      if (r2.status === 0) break;
      console.error('RETRY render-chunk percobaan', percobaan, mulai, selesai);
    }
    if (r2.status !== 0) throw new Error('render-chunk exit '+r2.status+' frame '+mulai);
  }
  fs.writeFileSync(path.join(outDir,'timing.json'),
    JSON.stringify({ mode: cfg.mode, job: idx, rentang, selesai: 1 }));
} catch (e) {
  // Selalu exit 0 agar chunk ter-commit; sebab gagal ditulis ke out/error.txt
  fs.writeFileSync(path.join(outDir,'error.txt'), String(e.stack||e));
  if (!fs.existsSync(path.join(outDir,'timing.json')))
    fs.writeFileSync(path.join(outDir,'timing.json'), JSON.stringify({ job: idx, rentang, gagal: 1, error: String(e.message||e) }));
  console.error('SHIM_GAGAL', e.message);
}
