#!/bin/bash
# Render satu potongan sampel lava (10/15 dtk) gaya roblox-lava.
# Kode skill artemnovitckii di-clone dan dijalankan hanya di runner ini.
set -euo pipefail
IDX="$1"; OUT="$2"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$OUT"
echo "== chunk $IDX, root $ROOT, out $OUT"
node --version; python3 --version
command -v ffmpeg >/dev/null || { sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg; }
ffmpeg -version | head -1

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
scene = (root / 'lava' / 'scene-lava.js').read_text()
entries = json.loads((root / 'lava' / 'words.json').read_text())
words = [w for e in entries for w in e['words']]
tpl = (work / 'skills/roblox/template.html').read_text()
head = tpl.split('// #  SCENE')[0]
lines = head.rstrip().splitlines()
while lines and (lines[-1].startswith('// #') or set(lines[-1]) <= set('/# ')):
    lines.pop()
(work / 'scene-lava.html').write_text('\n'.join(lines) + '\n' + scene + '\n</script>\n</div>\n</body></html>\n')
dur = 10 / 15
spec = {"lines": ["lantainya", "adalah", "LAVA"], "oof": "oof",
        "board": ["WARUNG", "BU RUM"], "hoodie": "#d92b2b", "beanie": "#141414",
        "template": "scene-lava.html", "hold": dur - 4.4, "t0": idx * dur,
        "words": words, "out": "/tmp/chunk.mp4"}
(work / 'lava.roblox.json').write_text(json.dumps(spec))
print('spec', {k: spec[k] for k in ('t0', 'hold', 'out')})
PY

python3 skills/roblox/build.py /tmp/anim/lava.roblox.json
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames -of default=noprint_wrappers=1 /tmp/chunk.mp4
cp /tmp/chunk.mp4 "$OUT/chunk.mp4"
ffmpeg -y -v error -i /tmp/chunk.mp4 -frames:v 1 -q:v 3 "$OUT/poster.jpg"
ls -la "$OUT"
