#!/usr/bin/env python3
"""atr1: held-item heal / stat-stage SE after a move body (sac2's heal layout: the player's Seismic Toss first, the foe's MOVE second, Leftovers on the foe, one turn).
usage: makeLabs.py  (run from workspace/; writes tools/battle-lab/atr1-heal-*-foe-on.json)"""
import copy
import json
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
MOVES = {"curse": 174, "spikecannon": 131, "ancientpower": 246, "dragondance": 349, "tackle": 33}


def heal_mon(level, move, item=0):
    m = json.loads(json.dumps(base["overrides"]["parties"]["player"][0]))
    m.update({"species": 19, "level": level, "moves": [move] * 4, "item": item, "gender": "male"})
    m.pop("friendship", None)
    return m


base = json.load(open(LAB / "sac2-heal-attract-foe-on.json"))
for name, mv in MOVES.items():
    d = copy.deepcopy(base)
    d["overrides"]["parties"] = {"player": [heal_mon(50, 69)] * 3, "opponent": [heal_mon(40, mv, 200)] * 3}
    (LAB / f"atr1-heal-{name}-foe-on.json").write_text(json.dumps(d) + "\n")
