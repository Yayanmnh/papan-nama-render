#!/bin/bash
# Render satu potongan film Bohong Mengecil (77.2/15 dtk) di runner GitHub Actions.
# Kit skill Roblox lava di-clone dan dijalankan hanya di runner ini.
set -euo pipefail
IDX="$1"; OUT="$2"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$OUT"
echo "== chunk $IDX, root $ROOT, out $OUT"
node --version; python3 --version
command -v ffmpeg >/dev/null || { sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg; }

rm -rf /tmp/anim
git clone --depth 1 https://github.com/artemnovitckii/claude-animation-skills.git /tmp/anim
cd /tmp/anim
bash kit/setup.sh
sed -i 's/^W, H, FPS = 1080, 1920, 30/W, H, FPS = 1080, 1920, 24/' kit/anim.py
grep -n '^W, H, FPS' kit/anim.py

IDX="$IDX" ROOT="$ROOT" python3 - <<'PY'
import json, os
from pathlib import Path
idx = int(os.environ['IDX']); root = Path(os.environ['ROOT']); work = Path('/tmp/anim')
scene = (root / 'model' / 'scene-film.js').read_text()
words = json.loads((root / 'model' / 'words.json').read_text())
tpl = (work / 'skills/roblox/template.html').read_text()
head = tpl.split('// #  SCENE')[0]
lines = head.rstrip().splitlines()
while lines and (lines[-1].startswith('// #') or set(lines[-1]) <= set('/# ')):
    lines.pop()
(work / 'scene-film.html').write_text('\n'.join(lines) + '\n' + scene + '\n</script>\n</div>\n</body></html>\n')
dur = 77.2 / 15
spec = {"lines": ["bohong", "mengecil"], "oof": "oof",
        "board": ["WARUNG", "BU RUM"], "hoodie": "#d92b2b", "beanie": "#141414",
        "template": "scene-film.html", "hold": dur - 4.4, "t0": idx * dur,
        "words": words, "out": "/tmp/chunk.mp4"}
(work / 'film.roblox.json').write_text(json.dumps(spec))
print('spec chunk', idx, 't0', idx * dur)
PY

python3 skills/roblox/build.py /tmp/anim/film.roblox.json
ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 /tmp/chunk.mp4
cp /tmp/chunk.mp4 "$OUT/chunk.mp4"
ffmpeg -y -v error -ss 2.5 -i /tmp/chunk.mp4 -frames:v 1 -q:v 3 "$OUT/poster.jpg"
ls -la "$OUT"
