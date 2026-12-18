#!/usr/bin/env python3
"""dgh2: per frame, the foe ground-shadow pixel count (dark ellipse box x160-191 y65-72) in oracle vs app of a compare out dir. usage: shadowrow.py OUTDIR [START END]"""
import sys, os
from PIL import Image
d = sys.argv[1]; s, e = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (0, 10**9)
BOX = (160, 65, 192, 73)
def dark(img): return sum(1 for p in img.crop(BOX).getdata() if p[0] < 130 and p[1] < 130)
prev = None; run = []
for f in sorted(int(x[7:12]) for x in os.listdir(d) if x.startswith("oracle-") and s <= int(x[7:12]) <= e):
    o = dark(Image.open(f"{d}/oracle-{f:05d}.png").convert("RGB")); a = dark(Image.open(f"{d}/app-{f:05d}.png").convert("RGB"))
    if (o, a) != prev: run.append((f, o, a)); prev = (o, a)
print("changes (frame, oracle dark px, app dark px):", run)
