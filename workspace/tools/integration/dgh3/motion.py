#!/usr/bin/env python3
"""dgh3: per-frame self-motion (px changed vs the previous captured frame) of the oracle and app captures in a box; shows where each side's body starts. usage: motion.py OUTDIR X0 Y0 X1 Y1 [START END]"""
import sys, os
from PIL import Image, ImageChops
d = sys.argv[1]; box = tuple(int(v) for v in sys.argv[2:6])
s, e = (int(sys.argv[6]), int(sys.argv[7])) if len(sys.argv) > 7 else (0, 10**9)
fs = sorted(int(f[7:12]) for f in os.listdir(d) if f.startswith("oracle-") and s <= int(f[7:12]) <= e)
def mv(pre, a, b):
    x = Image.open(f"{d}/{pre}-{a:05d}.png").convert("RGB").crop(box); y = Image.open(f"{d}/{pre}-{b:05d}.png").convert("RGB").crop(box)
    return sum(1 for p in ImageChops.difference(x, y).convert("L").getdata() if p)
for pre in ("oracle", "app"):
    print(pre, [(b, mv(pre, a, b)) for a, b in zip(fs, fs[1:]) if mv(pre, a, b)])
