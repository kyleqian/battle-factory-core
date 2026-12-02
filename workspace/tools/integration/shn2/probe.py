#!/usr/bin/env python3
"""shn2: print a pixel of engine / oracle PNGs for frames: probe.py <run-dir> x,y first last"""
import sys
from PIL import Image
d, xy, a, b = sys.argv[1:]
x, y = map(int, xy.split(','))
for f in range(int(a), int(b) + 1):
    row = []
    for p in ('app', 'oracle'):
        try: row.append(Image.open(f'{d}/{p}-{f:05d}.png').convert('RGB').getpixel((x, y)))
        except FileNotFoundError: row.append(None)
    print(f, 'ENG', row[0], 'ROM', row[1], '' if row[0] == row[1] else '<<')
