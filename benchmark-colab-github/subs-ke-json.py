#!/usr/bin/env python3
"""subs.txt (karaoke satu kata kita) -> web/subs.json sebelum render.

Format subs.txt:  "0.00-0.22 | MBUT" per baris, kata pemicu ditandai *.
Ditulis langsung, TIDAK lewat tools/subs.py mereka (menolak <0,45 dtk —
penyebab render Antri dua kali; perbaikan terkunci).
Bentuk JSON mengikuti yang terbukti jalan di render Antri final:
daftar entri mulai/selesai/teks per kata.
"""
import json, re, sys

masuk, keluar = sys.argv[1], sys.argv[2]
entri = []
for baris in open(masuk, encoding="utf-8"):
    baris = baris.strip()
    if not baris or baris.startswith("#"):
        continue
    m = re.match(r"([\d.]+)-([\d.]+)\s*\|\s*(.+)", baris)
    if not m:
        continue
    teks = m.group(3).strip()
    entri.append({
        "start": float(m.group(1)), "end": float(m.group(2)),
        "text": teks.replace("*", ""),
        "trigger": "*" in teks,
    })
assert entri, "subs kosong"
json.dump(entri, open(keluar, "w"), ensure_ascii=False)
print(f"subs.json: {len(entri)} kata, {entri[0]['start']}–{entri[-1]['end']} dtk")
