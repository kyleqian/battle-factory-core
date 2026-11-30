#!/usr/bin/env python3
"""ROM script entry order of a labCompare capture: first frame of each BattleScript_* (label without +offset) run. usage: romOrder.py LAB.SCENE.rom.json"""
import json
import sys

d = json.load(open(sys.argv[1]))
names = d["names"]
last = None
for r in d["rows"]:
    if r[1] < 0x08000000:
        continue
    lab = names.get(hex(r[1]), hex(r[1])).split("+")[0]
    if lab != last:
        print(r[0], lab, "hp", r[6], r[7])
        last = lab
