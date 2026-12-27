#!/usr/bin/env bash
# Rakit folder web Kisalora di mesin render (runner GitHub / Colab).
# Repo Kisalora di-clone DI SINI, tidak disalin ke lokal/repo Iyan.
# Yang masuk dari paket kita: proyek-antri/ (story/world/cast/subs kita).
set -euo pipefail
T0=$(date +%s)

git clone --depth 1 https://github.com/fxrnands/kisalora-animation kisalora
echo "== struktur repo (probe) =="
find kisalora -maxdepth 3 -type d | head -n 40
ls kisalora/assets/web/ 2>/dev/null || ls kisalora

# Scaffold: folder web = mesin web mereka + file proyek kita di sebelahnya
# (story.js kita mengimpor ./director.js dan ./lighting.js).
mkdir -p web
cp -r kisalora/assets/web/. web/
cp proyek-antri/story.js proyek-antri/world.js proyek-antri/cast.js web/
cp proyek-antri/board.json proyek-antri/script.txt proyek-antri/thumb.json web/ 2>/dev/null || true

# Subtitle karaoke SATU KATA ditulis langsung sebelum render.
# (Perbaikan terkunci: tools/subs.py mereka menolak tampil <0,45 dtk,
#  itu penyebab render Antri dua kali. Jangan lewat alat itu.)
python3 subs-ke-json.py proyek-antri/subs.txt web/subs.json

# Pustaka tokoh: kalau scaffold mereka butuh build cast, jalankan script
# build mereka bila ada; kalau tidak, cast.js kita sudah di web/.
for s in kisalora/tools/build.py kisalora/scripts/build.py kisalora/build.py; do
  if [ -f "$s" ]; then echo "build cast: $s"; python3 "$s" web || true; break; fi
done

echo "RAKIT_DETIK=$(( $(date +%s) - T0 ))"
ls web | head -n 30
