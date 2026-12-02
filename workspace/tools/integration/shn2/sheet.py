#!/usr/bin/env python3
"""shn2 contact sheet: sheet.py <run-dir> <out.png> <frame>... ; rows = frames, columns = engine | oracle.  Run with /srv/pokebench/vendor/mgba-venv/bin/python (PIL)."""
import sys
from PIL import Image
d, out, *fr = sys.argv[1:]
W, H = 240, 160
sheet = Image.new('RGB', (W * 2, H * len(fr)))
for i, f in enumerate(fr):
    for j, p in enumerate(('app', 'oracle')):
        try: sheet.paste(Image.open(f'{d}/{p}-{int(f):05d}.png'), (j * W, i * H))
        except FileNotFoundError: pass
sheet.save(out)
