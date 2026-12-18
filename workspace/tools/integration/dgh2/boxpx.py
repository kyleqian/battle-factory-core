#!/usr/bin/env python3
"""dgh2: per-frame differing pixels inside a box of a compare out dir. usage: boxpx.py OUTDIR X0 Y0 X1 Y1 [START END]  -> frames with diffs, sum, max (vendor mgba venv for PIL)"""
import sys, os
from PIL import Image
d = sys.argv[1]; box = tuple(int(v) for v in sys.argv[2:6])
s, e = (int(sys.argv[6]), int(sys.argv[7])) if len(sys.argv) > 7 else (0, 10**9)
fs = sorted(int(f[7:12]) for f in os.listdir(d) if f.startswith("oracle-") and s <= int(f[7:12]) <= e)
out = []; tot = 0
for f in fs:
    o = Image.open(f"{d}/oracle-{f:05d}.png").convert("RGB").crop(box); a = Image.open(f"{d}/app-{f:05d}.png").convert("RGB").crop(box)
    n = sum(1 for p, q in zip(o.getdata(), a.getdata()) if p != q)
    if n: out.append((f, n)); tot += n
print(len(fs), "frames; differing", len(out), "sum", tot, "max", max((n for _, n in out), default=0)); print(out[:80])
