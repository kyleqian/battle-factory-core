#!/usr/bin/env python3
"""wsh4: print the ROM script rows of a labCompare ROM capture (DIR/LAB.SCENE.rom.json) between two frames, one line per change of (label, exec flag): frame, exec flag, script label, hp b0 / b1. usage: romRows.py ROM.json FROM TO"""
import json, sys
d = json.load(open(sys.argv[1])); names = d["names"]; lo, hi = int(sys.argv[2]), int(sys.argv[3])
last = None
for f, ptr, ex, anim, _main, _c0, h0, h1, mv, *_ in d["rows"]:
    if lo <= f <= hi:
        n = names.get(hex(ptr), hex(ptr))
        if (n, ex) != last: print(f, f"ex{ex}", n, f"A{anim}", [h0, h1])
        last = (n, ex)
