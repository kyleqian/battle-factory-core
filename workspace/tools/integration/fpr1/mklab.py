#!/usr/bin/env python3
"""fpr1: A-mash variants of a hit-on-Substitute lab (hpf4m-subhit) to read the ROM's `\\p` accept row at 1-row resolution.
usage: mklab.py SRC_LAB OUT_NAME START PERIOD [COUNT [FOE_MOVE]]   (A held 1 frame, then PERIOD-1 up, from frame START, COUNT times; both scenes written if SRC is a -on lab)"""
import json, sys
from pathlib import Path
LAB = Path(__file__).parent.parent.parent / "battle-lab"
src, name, start, period = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
count = int(sys.argv[5]) if len(sys.argv) > 5 else 30
foe_move = int(sys.argv[6]) if len(sys.argv) > 6 else None
for scene in ("on", "off"):
    lab = json.load(open(LAB / f"{src}-{scene}.json"))
    if foe_move is not None:
        lab["overrides"]["parties"]["opponent"][0]["moves"] = [foe_move] * 4
    seg = lab["trace"]["segments"]
    assert seg[3]["frames"] == 1100, seg[3]
    head = seg[:3]  # A, W18, A = 22 frames
    mash = []
    for _ in range(count):
        mash += [{"frames": 1, "buttons": ["A"]}] + ([{"frames": period - 1, "buttons": []}] if period > 1 else [])
    used = start - 22 + count * period
    lab["trace"]["segments"] = head + [{"frames": start - 22, "buttons": []}] + mash + [{"frames": 1100 - used, "buttons": []}] + seg[4:]
    json.dump(lab, open(LAB / f"{name}-{scene}.json", "w"))
    print(f"{name}-{scene}.json")
