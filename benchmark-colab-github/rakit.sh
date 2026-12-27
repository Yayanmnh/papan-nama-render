#!/usr/bin/env bash
# Rakit folder web Kisalora di mesin render (runner GitHub / Colab).
# Repo Kisalora di-clone DI SINI, tidak disalin ke lokal/repo Iyan.
# Yang masuk dari paket kita: proyek-antri/ (story/world/cast/subs kita).
#
# Perbaikan run #5 (28 Des 2026): struktur repo bersarang
# (plugins/.../skills/.../assets/web), BUKAN kisalora/assets/web di root.
# Versi lama cp dari path root -> exit 1 dalam ~6 detik, 15/15 job gagal
# sebelum render. Sekarang folder mesin DICARI di dalam clone, bukan ditebak.
set -euo pipefail
T0=$(date +%s)

rm -rf kisalora web
git clone --depth 1 https://github.com/fxrnands/kisalora-animation kisalora
echo "== struktur repo (probe) =="
find kisalora -maxdepth 6 -type d -not -path '*/.git*' | head -n 60

# Cari folder mesin web di mana pun ia bersarang.
WEB_SRC=$(find kisalora -type d -path '*/assets/web' -not -path '*/.git/*' | head -n 1)
if [ -z "$WEB_SRC" ]; then
  echo "ERROR: folder assets/web tidak ditemukan di clone. Struktur di atas."
  exit 1
fi
SKILL_DIR=${WEB_SRC%/assets/web}
echo "WEB_SRC=$WEB_SRC"
echo "SKILL_DIR=$SKILL_DIR"
ls "$WEB_SRC"

mkdir -p web
cp -r "$WEB_SRC"/. web/
# Pustaka tokoh ikut dibawa (main/cast mungkin mengimpornya relatif).
if [ -d "$SKILL_DIR/assets/library" ]; then
  mkdir -p web/library
  cp -r "$SKILL_DIR/assets/library"/. web/library/
fi
cp proyek-antri/story.js proyek-antri/world.js proyek-antri/cast.js web/
cp proyek-antri/board.json proyek-antri/script.txt proyek-antri/thumb.json web/ 2>/dev/null || true

# Subtitle karaoke SATU KATA ditulis langsung sebelum render.
# (Perbaikan terkunci: tools/subs.py mereka menolak tampil <0,45 dtk,
#  itu penyebab render Antri dua kali. Jangan lewat alat itu.)
python3 subs-ke-json.py proyek-antri/subs.txt web/subs.json

# Build cast: cari script build mereka di dalam skill, coba invokasi umum,
# verifikasi hasil build memuat hook cast kita (lorengMP) di file selain
# cast.js mentah. Semua percobaan dicetak supaya log job jelas.
echo "== script python di skill (probe) =="
find "$SKILL_DIR" -name '*.py' -not -path '*/.git/*' | head -n 40
BUILD=$(find "$SKILL_DIR" -name 'build*.py' -not -path '*/.git/*' | head -n 1)
cek_build() {
  grep -rl 'lorengMP' web --include='*.js' 2>/dev/null | grep -v '^web/cast.js$' | head -n 1
}
if [ -n "$BUILD" ]; then
  echo "BUILD=$BUILD"
  python3 "$BUILD" --help 2>&1 | head -n 20 || true
  for args in "web" "." "proyek-antri" "web proyek-antri"; do
    echo "-- coba: python3 $BUILD $args"
    # shellcheck disable=SC2086
    if python3 "$BUILD" $args 2>&1 | tail -n 20; then
      if [ -n "$(cek_build)" ]; then echo "BUILD_OK args='$args' hasil=$(cek_build)"; break; fi
    fi
    echo "-- belum terverifikasi (args='$args')"
  done
  if [ -z "$(cek_build)" ]; then
    echo "PERINGATAN: build cast belum terverifikasi; lanjut, probe harness yang menentukan."
  fi
else
  echo "PERINGATAN: script build*.py tidak ditemukan; lanjut, probe harness yang menentukan."
fi

echo "RAKIT_DETIK=$(( $(date +%s) - T0 ))"
ls web | head -n 40
