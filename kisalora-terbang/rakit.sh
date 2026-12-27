#!/usr/bin/env bash
# Rakit folder web Kisalora di runner GitHub untuk film terbang.
# Repo Kisalora di-clone DI RUNNER saja, tidak masuk repo Iyan, tidak lokal.
# Yang dibawa paket ini: proyek-terbang/ (story/world/cast/subs kita).
set -euo pipefail
T0=$(date +%s)

rm -rf kisalora web
git clone --depth 1 https://github.com/fxrnands/kisalora-animation kisalora
echo "== struktur repo (probe) =="
find kisalora -maxdepth 6 -type d -not -path '*/.git*' | head -n 60 || true

WEB_SRC=$(find kisalora -type d -path '*/assets/web' -not -path '*/.git/*' | head -n 1)
if [ -z "$WEB_SRC" ]; then
  echo "ERROR: folder assets/web tidak ditemukan di clone."
  exit 1
fi
SKILL_DIR=${WEB_SRC%/assets/web}
echo "WEB_SRC=$WEB_SRC"
echo "SKILL_DIR=$SKILL_DIR"
ls "$WEB_SRC"

mkdir -p web
cp -r "$WEB_SRC"/. web/
if [ -d "$SKILL_DIR/assets/library" ]; then
  mkdir -p web/library
  cp -r "$SKILL_DIR/assets/library"/. web/library/
fi
echo "== cari toon.js di clone =="
find kisalora -name 'toon.js' -not -path '*/.git/*' || true
TOON=$(find kisalora -name 'toon.js' -not -path '*/.git/*' | head -n 1)
if [ -n "$TOON" ]; then cp "$TOON" web/toon.js; echo "TOON_DARI=$TOON"; fi
ls "$SKILL_DIR/assets/template" 2>/dev/null || true
cp proyek-terbang/story.js proyek-terbang/world.js proyek-terbang/cast.js web/
cp proyek-terbang/board.json proyek-terbang/script.txt proyek-terbang/thumb.json web/ 2>/dev/null || true

# Subtitle karaoke SATU KATA ditulis langsung sebelum render, format array
# [start,end,"*KATA*"] yang terbukti jalan di Colab film terbang.
python3 subs-ke-json.py proyek-terbang/subs.txt web/subs.json
head -c 300 web/subs.json; echo

echo "== referensi toon di clone =="
grep -rn "toon" "$SKILL_DIR" --include='*.py' --include='*.html' --include='*.js' --include='*.md' -l | head -20 || true
grep -rn "toon\.js" "$SKILL_DIR/scripts" "$SKILL_DIR/assets/web/render.html" 2>/dev/null | head -20 || true
for sc in start setup storyboard; do echo "-- help $sc"; python3 "$SKILL_DIR/scripts/$sc.py" --help 2>&1 | head -30 || true; done
echo "== script python di skill (probe) ==" 
find "$SKILL_DIR" -name '*.py' -not -path '*/.git/*' | head -n 40 || true
BUILD=$(find "$SKILL_DIR" -name 'build*.py' -not -path '*/.git/*' | head -n 1)
cek_build() {
  grep -rl 'lorengMP' web --include='*.js' 2>/dev/null | grep -v '^web/cast.js$' | head -n 1 || true
}
if [ -n "$BUILD" ]; then
  echo "BUILD=$BUILD"
  python3 "$BUILD" --help 2>&1 | head -n 20 || true
  for args in "web" "." "proyek-terbang" "web proyek-terbang"; do
    echo "-- coba: python3 $BUILD $args"
    # shellcheck disable=SC2086
    if python3 "$BUILD" $args 2>&1 | tail -n 20; then
      if [ -n "$(cek_build)" ]; then echo "BUILD_OK args='$args' hasil=$(cek_build)"; break; fi
    fi
    echo "-- belum terverifikasi (args='$args')"
  done
  if [ -z "$(cek_build)" ]; then
    echo "PERINGATAN: build cast belum terverifikasi; probe harness yang menentukan."
  fi
else
  echo "PERINGATAN: script build*.py tidak ditemukan; probe harness yang menentukan."
fi

echo "== build toon.js =="
mkdir -p tools
cp "$SKILL_DIR/scripts/build.mjs" tools/build.mjs
rm -rf library && cp -r "$SKILL_DIR/assets/library" library
cp proyek-terbang/cast.js cast.js
cp proyek-terbang/story.js story.js
cp proyek-terbang/world.js world.js
head -n 12 tools/build.mjs
node tools/build.mjs 2>&1 | tail -n 30 || true
ls -la web/toon.js 2>/dev/null || echo "TOON_BELUM_ADA"
echo "== render.html probe ==" 
ls web/*.html web/*.js 2>/dev/null | head -n 40 || true
grep -oE '(renderFrame|TOTAL|__ready|ready|shot|check)[A-Za-z]*' web/render.html 2>/dev/null | sort | uniq -c | head -n 40 || true
echo "RAKIT_DETIK=$(( $(date +%s) - T0 ))"
ls web | head -n 40
