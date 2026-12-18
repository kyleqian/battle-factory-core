#!/usr/bin/env python3
"""dgh3: first frames of a move turn in a compare out dir, oracle and app: the menu clear (text-box region >= 5000 px of motion) and the first body motion in the attacker's sprite box after it.
usage: charge.py OUTDIR player|opponent"""
import sys, os
from PIL import Image, ImageChops
d = sys.argv[1]; side = sys.argv[2]
BOX = {"player": (16, 72, 104, 112), "opponent": (128, 20, 224, 76)}[side]
fs = sorted(int(f[7:12]) for f in os.listdir(d) if f.startswith("oracle-"))
def mv(pre, a, b, box):
    x = Image.open(f"{d}/{pre}-{a:05d}.png").convert("RGB").crop(box); y = Image.open(f"{d}/{pre}-{b:05d}.png").convert("RGB").crop(box)
    return sum(1 for p in ImageChops.difference(x, y).convert("L").getdata() if p)
for pre in ("oracle", "app"):
    clear = None; body = None
    for a, b in zip(fs, fs[1:]):
        if clear is None and mv(pre, a, b, (0, 112, 240, 160)) >= 5000: clear = b; continue
        if clear is not None and body is None and mv(pre, a, b, BOX) > 0: body = b
    print(pre, "clear", clear, "body", body, "gap", None if clear is None or body is None else body - clear)
