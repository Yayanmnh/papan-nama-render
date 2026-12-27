#!/usr/bin/env node
// Sheet model Presiden Terlambat Bangun: workflow lama 15 job dipakai ulang apa adanya.
// Tiap job merender satu panel model (kit Roblox lava persis) lewat
// model/run-panel.sh di runner ini. Matrix start -> indeks panel 0..14.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const starts = [117, 214, 311, 408, 505, 704, 804, 904, 1004, 1104, 1295, 1396, 1497, 1598, 1699];
const start = parseInt(process.argv[2] ?? '117', 10);
const idx = starts.indexOf(start);
if (idx < 0) { console.error('start tidak dikenal:', start); process.exit(2); }
const outDir = path.resolve(process.argv[4] ?? path.join(root, 'out'));
fs.mkdirSync(outDir, { recursive: true });
console.log(`panel chunk ${idx}/15 (matrix start ${start}) -> ${outDir}`);
execFileSync('bash', [path.join(root, 'model', 'run-panel.sh'), String(idx), outDir],
  { stdio: 'inherit', cwd: root });
console.log('panel selesai:', fs.readdirSync(outDir));
