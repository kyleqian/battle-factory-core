#!/usr/bin/env python3
"""dgh2: contact sheet of oracle (top row) / app (bottom row) crops. usage: sheet.py OUTDIR OUT.png X0 Y0 X1 Y1 SCALE F1 F2 ...  (vendor mgba venv, PIL)"""
import sys
from PIL import Image
d, out = sys.argv[1], sys.argv[2]; x0, y0, x1, y1, sc = (int(v) for v in sys.argv[3:8]); fs = [int(v) for v in sys.argv[8:]]
w, h = (x1 - x0) * sc, (y1 - y0) * sc
W = Image.new("RGB", (w * len(fs), h * 2), (255, 0, 255))
for i, f in enumerate(fs):
    for j, k in enumerate(("oracle", "app")):
        im = Image.open(f"{d}/{k}-{f:05d}.png").convert("RGB").crop((x0, y0, x1, y1)).resize((w, h), Image.NEAREST); W.paste(im, (i * w, j * h))
W.save(out)
