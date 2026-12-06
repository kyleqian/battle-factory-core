#!/usr/bin/env python3
"""rfo1: lst1-rain-roar-pl-<scene> with the turn-1 move swapped (weather or none), to isolate what lengthens the Roar animation by one row.
usage: weatherLabs.py MOVE_ID NAME [WHIRLWIND]  -> tools/battle-lab/NAME-{on,off}.json (turn 1 = MOVE_ID, turn 2 = Roar (or Whirlwind))"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
move, name = int(sys.argv[1]), sys.argv[2]
drag = 18 if len(sys.argv) > 3 else 46
for scene in ("on", "off"):
    lab = json.load(open(ROOT / f"tools/battle-lab/lst1-rain-roar-pl-{scene}.json"))
    for p in lab["overrides"]["parties"]["player"]:
        p["moves"] = [move, drag, drag, drag]
    json.dump(lab, open(ROOT / f"tools/battle-lab/{name}-{scene}.json", "w"))
    print(f"{name}-{scene}")
