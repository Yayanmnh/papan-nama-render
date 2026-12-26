# Render Papan Nama — GitHub Actions

Paket render frame film **"Papan Nama Besok Jangan Dibuka — Part 1"**
(75 detik, 720×1280, 24 fps, 1800 frame) di GitHub Actions.

316 frame sudah jadi lokal (0–116, 600–703, 1200–1294). Workflow ini
merender **1484 frame sisanya** dalam **15 job paralel** (tiap job
95–101 frame, 2 worker headless Chrome SwiftShader per job), lalu tiap
job upload artifact `frames-<start>-<end>`. Scene deterministik dari
waktu (`setSceneTime`), jadi frame dari sini identik dengan render
lokal/Kaggle. Kualitas sama persis: 720×1280, JPEG q90, shadow dan
antialias sesuai scene.

## Isi repo

- `di-kota-ini/papan-nama-work/scene.html` — scene film
- `di-kota-ini/papan-nama-lines.json` — timing karaoke
- `character-studio/`, `world-studio/`, `vfx-studio/` — codebase karakter/dunia/VFX
- `three/` — Three.js (build + RoundedBoxGeometry)
- `render.mjs` — script render per rentang: `node render.mjs <start> <end> [outDir] [workers]`
- `.github/workflows/render.yml` — matrix 15 chunk, trigger manual

Tidak ada frame, audio, atau kredensial di repo ini.

## Cara jalan

1. Push isi folder ini sebagai root repo **publik** (runner gratis
   tanpa batas untuk repo publik), mis. nama repo `papan-nama-render`.
2. Tab **Actions** → workflow **Render Papan Nama** → **Run workflow**
   (atau `gh workflow run render.yml`).
3. Tunggu 15 job hijau, lalu unduh semua artifact:
   `gh run download <run-id> --dir artifacts` (atau tombol download
   per artifact di halaman run).
4. Gabung frame artifact ke folder frame lokal yang sudah ada
   (316 frame), verifikasi total 1800, lalu rakit + audio + QA lokal
   (audio premix dan loudnorm −14 LUFS tetap lokal, tidak di repo).

Kalau satu job gagal, jalankan ulang job itu saja dari halaman run
("Re-run failed jobs") — chunk lain tidak ikut ulang.
