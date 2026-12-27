#!/bin/bash
# Render satu panel sheet model Presiden Terlambat Bangun di runner GitHub Actions.
# Kit skill Roblox lava di-clone dan dijalankan hanya di runner ini.
set -euo pipefail
IDX="$1"; OUT="$2"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$OUT"
echo "== panel $IDX, root $ROOT, out $OUT"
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
scene = (root / 'model' / 'scene-model.js').read_text()
tpl = (work / 'skills/roblox/template.html').read_text()
head = tpl.split('// #  SCENE')[0]
lines = head.rstrip().splitlines()
while lines and (lines[-1].startswith('// #') or set(lines[-1]) <= set('/# ')):
    lines.pop()
(work / 'scene-model.html').write_text('\n'.join(lines) + '\n' + scene + '\n</script>\n</div>\n</body></html>\n')
spec = {"lines": ["presiden", "kesiangan"], "oof": "oof",
        "board": ["ISTANA", "PRESIDEN"], "hoodie": "#d92b2b", "beanie": "#141414",
        "template": "scene-model.html", "hold": 2.0, "t0": idx,
        "words": [], "out": "/tmp/panel.mp4"}
(work / 'model.roblox.json').write_text(json.dumps(spec))
print('spec panel', idx)
PY

python3 skills/roblox/build.py /tmp/anim/model.roblox.json
ffprobe -v error -show_entries format=duration,size -of default=noprint_wrappers=1 /tmp/panel.mp4
cp /tmp/panel.mp4 "$OUT/panel.mp4"
for t in 1.0 2.5 4.0 5.5; do
  ffmpeg -y -v error -ss "$t" -i /tmp/panel.mp4 -frames:v 1 -q:v 3 "$OUT/panel-$t.jpg" || true
done
ls -la "$OUT"
