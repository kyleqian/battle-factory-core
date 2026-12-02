#!/usr/bin/env python3
"""shn2: differing pixels, engine vs oracle PNGs of a compare run, inside rectangles. maskdiff.py <run-dir> x0,y0,x1,y1 [...]  (mgba-venv python for PIL).
Prints, per frame with a nonzero count, the count; then a summary (frames compared, frames differing)."""
import glob, os, sys
from PIL import Image, ImageChops
d, *rects = sys.argv[1:]
boxes = [tuple(int(v) for v in r.split(',')) for r in rects]
frames = sorted(int(os.path.basename(f)[4:9]) for f in glob.glob(f'{d}/app-*.png'))
bad = []
for f in frames:
    o = f'{d}/oracle-{f:05d}.png'
    if not os.path.exists(o): continue
    a, b = Image.open(f'{d}/app-{f:05d}.png').convert('RGB'), Image.open(o).convert('RGB')
    n = 0
    for box in boxes:
        diff = ImageChops.difference(a.crop(box), b.crop(box)).convert('L').point(lambda v: 255 if v else 0)
        n += sum(1 for v in diff.getdata() if v)
    if n: bad.append((f, n))
print(f'{len(frames)} frames, {len(bad)} differ in {boxes}')
runs = []
for f, n in bad:
    if runs and f - runs[-1][1] <= 3: runs[-1][1] = f; runs[-1][2] = max(runs[-1][2], n)
    else: runs.append([f, f, n])
for a, b, n in runs: print(f'  {a}..{b} max {n}px')
