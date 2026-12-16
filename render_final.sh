#!/usr/bin/env bash
set -euo pipefail
cd /home/hvnxdr/.t3/scratch/2026-12-15-can-we-use-baku-to-6d0502f8/lentera-hamzah
PY="$PWD/audio/free/.venv/bin/python"

rm -rf frames_final
mkdir -p frames_final

echo "[$(date +%H:%M:%S)] Opening film.blend..."
ba --session lentera-final session.open --path "$PWD/film.blend"

echo "[$(date +%H:%M:%S)] Rendering 672 frames (960x540, 12 fps)..."
ba --session lentera-final render.sequence \
  --out_dir "$PWD/frames_final" \
  --frame_start 1 --frame_end 1344 --frame_step 2 --percentage 50 \
  > render_final.json

echo "[$(date +%H:%M:%S)] Scanning rendered frames for green-speck artifacts..."
$PY - <<'PYEOF'
import glob, os, re, subprocess, numpy as np

files = sorted(glob.glob("frames_final/*.png"))
print(f"Total PNGs: {len(files)}")
bad = []
for p in files:
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", p, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    )
    a = np.frombuffer(raw, np.uint8).reshape(540, 960, 3).astype(np.int16)
    m = (a[..., 1] > a[..., 0] + 50) & (a[..., 1] > a[..., 2] + 60)
    cnt = int(m.sum())
    if cnt >= 4:
        bad.append((p, cnt))

print(f"Frames with >=4 green-speck pixels: {len(bad)}")
for p, cnt in bad:
    m_num = re.search(r"(\d+)\.png$", p)
    if not m_num:
        continue
    fnum = int(m_num.group(1))
    abs_p = os.path.abspath(p)
    for attempt in range(1, 3):
        js = (
            f"C.scene.frame_set({fnum}); C.view_layer.update(); "
            f"C.scene.render.resolution_percentage=50; "
            f"await ba.render.frame({{path:'{abs_p}',attach:'none'}}); return 1;"
        )
        subprocess.run(
            ["ba", "--session", "lentera-final", "script", "-", "--root", os.getcwd(), "--timeout_ms", "120000"],
            input=js.encode(), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False
        )
        raw = subprocess.check_output(
            ["ffmpeg", "-v", "error", "-i", p, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
        )
        a = np.frombuffer(raw, np.uint8).reshape(540, 960, 3).astype(np.int16)
        new_cnt = int(((a[..., 1] > a[..., 0] + 50) & (a[..., 1] > a[..., 2] + 60)).sum())
        print(f"  Re-rendered frame {fnum} (try {attempt}): {cnt} -> {new_cnt}")
        if new_cnt < 4:
            break
PYEOF

echo "[$(date +%H:%M:%S)] Shutting down Baku session..."
ba session.shutdown --session lentera-final >/dev/null 2>&1 || true

echo "[$(date +%H:%M:%S)] Encoding lentera-hamzah_final.mp4 with ElevenLabs audio & subtitles..."
ffmpeg -y -v error \
  -framerate 12 -pattern_type glob -i 'frames_final/*.png' \
  -i audio/mix_el.wav \
  -vf "ass=subs.ass" \
  -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -shortest -movflags +faststart \
  lentera-hamzah_final.mp4

echo "[$(date +%H:%M:%S)] Building verification contact sheet..."
ffmpeg -y -v error -i lentera-hamzah_final.mp4 \
  -vf "select='eq(n,30)+eq(n,90)+eq(n,180)+eq(n,260)+eq(n,320)+eq(n,420)+eq(n,555)+eq(n,640)',scale=480:270,tile=4x2" \
  -frames:v 1 final_check.png

ls -lh lentera-hamzah_final.mp4 final_check.png
echo "[$(date +%H:%M:%S)] DONE"
