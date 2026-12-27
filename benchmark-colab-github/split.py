#!/usr/bin/env python3
"""Pembagi frame deterministik benchmark Colab + GitHub — film Antri.

Slice benchmark: frame 0..899 (30 detik pertama, 900 frame @30fps),
mewakili zona pagi/siang/sepi/sore + bayangan memanjang.
Pembagian awal 50/50; sesudah benchmark, rasio digeser ke sisi tercepat
sampai waktu selesai kedua sisi seimbang (makespan terkecil).

  Colab T4      : frame 0..449    (450 frame, 1 sesi)
  GitHub Actions: frame 450..899  (450 frame, 15 job x 30 frame)

Frame deterministik (fungsi nomor frame), jadi potongan dari dua mesin
nyambung persis. Keluaran: rencana.json + baris matrix GitHub.
"""
import json, sys

TOTAL_FILM = 1455
SLICE = (0, 900)          # [mulai, selesai) eksklusif
COLAB_SHARE = 0.5
GITHUB_JOBS = 15

def rencana(slice_=SLICE, colab_share=COLAB_SHARE, jobs=GITHUB_JOBS):
    a, b = slice_
    n = b - a
    n_colab = round(n * colab_share)
    colab = (a, a + n_colab)
    gh_a, gh_b = a + n_colab, b
    per = (gh_b - gh_a + jobs - 1) // jobs
    chunks = []
    s = gh_a
    while s < gh_b:
        chunks.append([s, min(s + per, gh_b)])
        s += per
    return {
        "total_film": TOTAL_FILM, "fps": 30, "slice": [a, b],
        "colab": {"mulai": colab[0], "selesai": colab[1],
                  "frame": colab[1] - colab[0]},
        "github": {"jobs": len(chunks), "chunks": chunks,
                   "frame": gh_b - gh_a},
    }

if __name__ == "__main__":
    r = rencana()
    assert r["colab"]["frame"] + r["github"]["frame"] == 900
    assert r["github"]["chunks"][0][0] == r["colab"]["selesai"]
    assert r["github"]["chunks"][-1][1] == 900
    json.dump(r, open("rencana.json", "w"), indent=1)
    print(json.dumps(r))
    print("matrix:", json.dumps(
        [{"mulai": c[0], "selesai": c[1]} for c in r["github"]["chunks"]]))
