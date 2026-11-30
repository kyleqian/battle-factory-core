#!/usr/bin/env python3
"""lfo1 (b): end-turn Leftovers heal after a turn whose move has a MoveEnd recoil step (Double-Edge). Names lfo1-<shape>-s<seed>-{on,off}; shapes: fo (foe holds Leftovers + Double-Edge x4, player Focus Energy), pl (player holds Leftovers + Double-Edge, foe Focus Energy x4).
usage: makeLabs.py shape seed [seed ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
FOCUS_ENERGY, DOUBLE_EDGE, LEFTOVERS, SNORLAX = 116, 38, 200, 143


def mon(moves, item, fast):
    return {"species": SNORLAX, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": moves, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


shape = sys.argv[1]
for seed in (int(x) for x in sys.argv[2:]):
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        if shape == "fo":
            p, o = mon([FOCUS_ENERGY] * 4, 0, True), mon([DOUBLE_EDGE] * 4, LEFTOVERS, False)
        else:
            p, o = mon([DOUBLE_EDGE] * 4, LEFTOVERS, True), mon([FOCUS_ENERGY] * 4, 0, False)
        lab["overrides"]["parties"] = {"player": [p] * 3, "opponent": [o] * 3}
        press = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
        lab["trace"]["segments"] = press + [{"frames": 1400, "buttons": []}] + press + [{"frames": 1400, "buttons": []}] + press + [{"frames": 700, "buttons": []}]
        json.dump(lab, open(LAB / f"lfo1-{shape}-s{seed}-{scene}.json", "w"))
    print(f"lfo1-{shape}-s{seed}")
