// Shim: pakai ulang render.yml on-push (15 job) untuk film terbang Kisalora.
// Matrix start lama dipetakan ke indeks job 0..14; gelombang.json menentukan
// offset + frame per job. Mesin Kisalora di-clone di runner via rakit.sh.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url));
const starts = [117,214,311,408,505,704,804,904,1004,1104,1295,1396,1497,1598,1699];
const idx = starts.indexOf(parseInt(process.argv[2] ?? '117', 10));
if (idx < 0) { console.error('start tidak dikenal'); process.exit(2); }
const cfg = JSON.parse(fs.readFileSync(path.join(root,'gelombang.json'),'utf8'));
const TOTAL = 3664;
const mulai = cfg.offset + idx * cfg.perJob;
const selesai = Math.min(TOTAL, mulai + cfg.perJob);
const outDir = path.resolve(root, process.argv[4] ?? 'out');
fs.mkdirSync(outDir, { recursive: true });
console.log('GELOMBANG', JSON.stringify(cfg), 'job', idx, 'frame', mulai, '-', selesai);
if (mulai >= TOTAL) { fs.writeFileSync(path.join(outDir,'timing.json'), JSON.stringify({mulai,selesai,frame:0})); process.exit(0); }
const kt = path.join(root, 'kisalora-terbang');
execFileSync('bash', ['rakit.sh'], { cwd: kt, stdio: 'inherit' });
execFileSync('node', ['render-chunk.mjs','web',String(mulai),String(selesai),outDir],
  { cwd: kt, stdio: 'inherit', env: { ...process.env, MESIN:'github-cpu' } });
