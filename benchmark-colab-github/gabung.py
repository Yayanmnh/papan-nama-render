#!/usr/bin/env python3
"""Gabung frame Colab + GitHub, verifikasi, encode, laporkan perbandingan.

Pakai: python3 gabung.py <dirFrameColab> <dirFrameGithub...>
Cek: frame 0..899 lengkap tanpa lubang/duplikat, sambungan 449->450 ada,
timing.json kedua sisi dibaca untuk tabel hasil.
"""
import glob, json, os, subprocess, sys

dirs = sys.argv[1:]
frame = {}
timing = []
for d in dirs:
    for p in glob.glob(os.path.join(d, "**", "frame-*.png"), recursive=True):
        n = int(os.path.basename(p)[6:11])
        assert n not in frame, f"duplikat frame {n}"
        frame[n] = p
    for p in glob.glob(os.path.join(d, "**", "timing.json"), recursive=True):
        timing.append(json.load(open(p)))

hilang = [n for n in range(900) if n not in frame]
print(f"frame terkumpul {len(frame)}/900, hilang {hilang[:10]}")
assert not hilang, "frame belum lengkap, jangan encode"

os.makedirs("gabungan", exist_ok=True)
for n in range(900):
    dst = f"gabungan/frame-{n:05d}.png"
    if not os.path.exists(dst):
        os.link(frame[n], dst)
subprocess.run(["ffmpeg", "-y", "-framerate", "30",
                "-i", "gabungan/frame-%05d.png",
                "-c:v", "libx264", "-crf", "18", "-preset", "veryfast",
                "-pix_fmt", "yuv420p", "benchmark-antri-30detik.mp4"],
               check=True, capture_output=True)

gh = [t for t in timing if t["mesin"] == "github-cpu"]
co = [t for t in timing if t["mesin"] != "github-cpu"]
print("== HASIL BENCHMARK ==")
for t in co:
    print(f"Colab T4 : {t['frame']} frame, {t['detik_render']} dtk render, "
          f"{t['frame_per_menit']} frame/menit")
if gh:
    print(f"GitHub   : {sum(t['frame'] for t in gh)} frame, "
          f"job terlambat {max(t['detik_render'] for t in gh)} dtk render, "
          f"per job {min(t['frame_per_menit'] for t in gh)}–"
          f"{max(t['frame_per_menit'] for t in gh)} frame/menit")
print("Makespan gabungan = setup terpanjang + render sisi terlambat + gabung.")
print("Bandingkan: Colab saja 900 frame = 2x waktu Colab di atas + setup Colab.")
