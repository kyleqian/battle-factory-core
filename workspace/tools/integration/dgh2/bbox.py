#!/usr/bin/env python3
"""dgh2: diff bounding boxes of a compare out dir. usage: bbox.py OUTDIR F1 [F2 ...]   (vendor mgba venv for PIL)"""
import sys
from PIL import Image
d = sys.argv[1]
for f in sys.argv[2:]:
    o = Image.open(f"{d}/oracle-{int(f):05d}.png").convert("RGB"); a = Image.open(f"{d}/app-{int(f):05d}.png").convert("RGB")
    po, pa = o.load(), a.load(); xs = []; ys = []; n = 0
    for y in range(o.height):
        for x in range(o.width):
            if po[x, y] != pa[x, y]: n += 1; xs.append(x); ys.append(y)
    print(f, n, (min(xs), min(ys), max(xs), max(ys)) if n else None)
