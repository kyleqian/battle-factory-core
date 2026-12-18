#!/usr/bin/env python3
"""dgh1: per-window pixel count between the oracle and app captures of a compare run (run it with tools/compare's out dir, under the vendor mgba venv for PIL).
usage: winpx.py OUTDIR START END [side]   side: player (back sprite box) | opponent (front sprite box) | all"""
import sys
from PIL import Image
d, s, e = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
side = sys.argv[4] if len(sys.argv) > 4 else "all"
BOX = {"player": (16, 72, 104, 112), "opponent": (128, 20, 224, 76), "all": (0, 0, 240, 112)}[side]
import json, os
frames = sorted(int(f[7:12]) for f in os.listdir(d) if f.startswith("oracle-") and s <= int(f[7:12]) <= e)
tot = mx = nd = 0; rows = set(); first = None
for f in frames:
    o = Image.open(f"{d}/oracle-{f:05d}.png").convert("RGB").crop(BOX); a = Image.open(f"{d}/app-{f:05d}.png").convert("RGB").crop(BOX)
    po, pa = o.load(), a.load(); n = 0
    for y in range(o.height):
        for x in range(o.width):
            if po[x, y] != pa[x, y]:
                n += 1; rows.add(y + BOX[1])
    if n:
        nd += 1; first = first if first is not None else f
    tot += n; mx = max(mx, n)
print(json.dumps({"frames": len(frames), "differing": nd, "firstDiff": first, "maxPx": mx, "sumPx": tot, "rows": len(rows), "box": side}))
