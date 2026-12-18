#!/usr/bin/env python3
"""dgh2: per-frame differing pixels in a box between oracle and app captures, runs of consecutive differing frames collapsed. usage: framepx.py OUTDIR player|opponent|all [START END]"""
import sys, os
from PIL import Image
d = sys.argv[1]; BOX = {"player": (16, 72, 104, 112), "opponent": (128, 20, 224, 76), "all": (0, 0, 240, 160)}[sys.argv[2]]
s, e = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 10**9)
out = []
for f in sorted(int(x[7:12]) for x in os.listdir(d) if x.startswith("oracle-") and s <= int(x[7:12]) <= e):
    o = Image.open(f"{d}/oracle-{f:05d}.png").convert("RGB").crop(BOX); a = Image.open(f"{d}/app-{f:05d}.png").convert("RGB").crop(BOX)
    n = sum(1 for p, q in zip(o.getdata(), a.getdata()) if p != q)
    if n: out.append((f, n))
print(out)
