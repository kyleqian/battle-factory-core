#!/usr/bin/env python3
"""sty1: re-time the A presses of tools/battle-lab/sty1-damp-{player,foe}-{on,off}.json so the 2-page Damp print (BattleScript_DampStopsExplosion, first glyph at lab frame ~370 in turn 1)
is button-aligned: per turn A (Fight), A (Explosion), then one A 678 frames later (page 2 of the print), then the rest of the turn. usage: retimeDamp.py"""
import json
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"


def press():
    return {"frames": 2, "buttons": ["A"]}


def wait(n):
    return {"frames": n, "buttons": []}


for side in ("player", "foe"):
    for scene in ("on", "off"):
        p = LAB / f"sty1-damp-{side}-{scene}.json"
        lab = json.load(open(p))
        turn = [press(), wait(18), press(), wait(678), press(), wait(300)]
        lab["trace"]["segments"] = turn + turn + [wait(800)]
        json.dump(lab, open(p, "w"))
