#!/usr/bin/env python3
"""romrows.py X.rom.json A B: ROM script rows (frame, label, exec flag, anim, hp0/hp1, tp) in [A, B]."""
import json, sys
d = json.load(open(sys.argv[1])); a, b = int(sys.argv[2]), int(sys.argv[3])
for r in d["rows"]:
    if a <= r[0] <= b:
        print(r[0], d["names"].get(hex(r[1]), hex(r[1])), "ex%d" % r[2], "anim%d" % r[3], "hp%d/%d" % (r[6], r[7]), "mv%d" % r[8], "tp%d" % r[9])
