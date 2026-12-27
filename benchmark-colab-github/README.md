# Benchmark render Kisalora: Colab + GitHub

Tujuan: ukur apakah membagi frame film Kisalora ke Colab T4 + GitHub
Actions 15 job paralel lebih cepat dari Colab saja.
Bukan render film baru — potongan film Antri yang sama, 30 detik pertama.

## Pembagian (split.py, deterministik)

Slice frame 0–899 (900 frame @30fps, 1080×1920):

- **Colab T4**: frame 0–449 (450 frame, satu sesi, harness sama)
- **GitHub Actions**: frame 450–899 (450 frame, 15 job × 30 frame)

Frame Kisalora deterministik per nomor frame, jadi potongan dua mesin
nyambung persis. Subtitle satu kata ditulis ke `web/subs.json` SEBELUM
render (perbaikan terkunci — penyebab render Antri dua kali).

Kode Kisalora di-clone di runner GitHub / sandbox Colab saja.
Tidak disalin ke lokal, tidak masuk repo Iyan. Yang masuk repo hanya
paket ini: harness kita + file proyek Antri kita.

## Yang diukur (tiga angka, jangan dicampur)

1. **Setup** per sisi: Colab (sesi + install lib grafis + clone + rakit)
   vs GitHub (checkout + clone + rakit + npm, per job).
2. **Render murni**: frame/menit tiap sisi (timing.json dari harness).
3. **Makespan total**: dari mulai sampai MP4 gabungan jadi, termasuk
   unduh artifact GitHub dan gabung/encode.

Pembanding Colab saja: render Antri penuh belasan menit render murni,
total 44 menit karena render dua kali. Benchmark ini juga menjawab
berapa totalnya tanpa render dua kali.

Sesudah angka keluar, rasio bagi digeser: sisi yang selesai duluan
dikasih frame lebih banyak sampai kedua sisi selesai bersamaan.
Rumusnya di split.py (COLAB_SHARE).

## Langkah Iyan (minimal, dua hal)

1. Setujui kartu izin push paket ini (file non-workflow) ke repo
   `Yayanmnh/papan-nama-render`, folder `benchmark-colab-github/`.
2. Paste isi `kisalora-bench.yml` ke file baru
   `.github/workflows/kisalora-bench.yml` di repo yang sama
   (Mat tidak punya izin workflows), lalu jalankan workflow
   **kisalora-bench** dari tab Actions (tombol Run workflow).

Sisanya Mat: sesi Colab render frame 0–449 bersamaan, unduh artifact
GitHub, gabung, encode, kirim tabel perbandingan. Sesi Colab di-stop
dan diverifikasi sesudahnya.

## Risiko yang sudah disiapkan

- Nama global mesin (`renderFrame`/`TOTAL`/ready) diprobe harness dan
  dicetak sebagai baris `PROBE` di log job pertama; kalau beda nama,
  harness berhenti dengan pesan jelas, bukan diam-diam salah.
- Struktur repo Kisalora dicetak rakit.sh sebagai probe sebelum render.
- Retry per frame 3x (terbukti perlu di Actions), resume aman.
- Artifact frame disimpan 3 hari saja.
