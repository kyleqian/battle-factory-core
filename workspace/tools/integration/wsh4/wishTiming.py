#!/usr/bin/env python3
"""wsh4: per ROM capture (labCompare DIR/LAB.SCENE.rom.json + .table.txt) print the Wish heal chain timing: last hp change (the hit's hp bar end) before BattleScript_WishComesTrue, the +0xd frame, the frame gAnimScriptActive rises, the SE 140 frame. usage: wishTiming.py DIR LAB.SCENE..."""
import json, re, sys
for lab in sys.argv[2:]:
    d = json.load(open(f"{sys.argv[1]}/{lab}.rom.json")); n = d["names"]; rows = d["rows"]
    nm = lambda r: n.get(hex(r[1]), hex(r[1]))
    w = next((i for i, r in enumerate(rows) if nm(r).startswith("BattleScript_WishComesTrue+0xd") and r[2] == 1), None)
    if w is None: print(lab, "no WishComesTrue+0xd"); continue
    i = w
    while i > 0 and rows[i][6:8] == rows[i - 1][6:8]: i -= 1
    end = rows[i][0]  # the hp-bar end: the last frame the battlers' hp pair changes before the chain (ROM applies the new hp when the bar ends)
    start = end
    a = next(r[0] for r in rows[w:] if r[3] == 1)
    se = [int(m.group(1)) for m in re.finditer(r"se +140 ROM +(\d+)", open(f"{sys.argv[1]}/{lab}.table.txt").read())]
    print(f"{lab:16s} hp end {end}  +0xd {rows[w][0]} (end+{rows[w][0]-end})  A {a} (+{a-rows[w][0]})  SE140 {se} (+0xd+{[s-rows[w][0] for s in se]}, A+{[s-a for s in se]})")
