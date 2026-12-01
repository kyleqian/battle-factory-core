#!/usr/bin/env python3
"""pin1b: print hcr3mProbe rows (frame, script label+off, exec flags, anim) of a frame span, with the sound events of the ROM snd file merged. usage: romRows.py ROM.json LO HI [SND.json]"""
import json, sys, bisect
d = json.load(open(sys.argv[1])); lo, hi = int(sys.argv[2]), int(sys.argv[3])
names = d["names"]
def lab(p):
    return names.get(hex(p), hex(p))
ev = []
if len(sys.argv) > 4:
    for e in json.load(open(sys.argv[4]))["events"]:
        if lo <= e["frame"] <= hi and not (e["kind"] == "se" and e["id"] == 5): ev.append((e["frame"], f'SND {e["kind"]} {e["id"]} pan{e.get("pan")}'))
rows = [(r[0], f'{lab(r[1])} ex{r[2]} A{r[3]} main{r[4]:x} comm0={r[5]} tp{r[9]}') for r in d["rows"] if lo <= r[0] <= hi]
for f, t in sorted(rows + ev, key=lambda x: x[0]): print(f, t)
