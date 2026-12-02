#!/usr/bin/env python3
"""cab1: print the ROM's battle-script label per frame row from a labCompare KEY.rom.json (hcr3mProbe rows: [frame, scriptPtr, exFlag, ...]). usage: scriptrows.py KEY.rom.json [A:B] [regex]"""
import json, re, sys
d = json.load(open(sys.argv[1]))
names = {int(k, 16): v for k, v in d["names"].items()}
lo, hi = (int(x) for x in sys.argv[2].split(":")) if len(sys.argv) > 2 else (0, 1 << 30)
rx = re.compile(sys.argv[3]) if len(sys.argv) > 3 else None
for r in d["rows"]:
    f, ptr = r[0], r[1]
    if not lo <= f <= hi: continue
    n = names.get(ptr)
    if n and (rx is None or rx.search(n)): print(f, n, "ex" + str(r[2]))
