#!/usr/bin/env python3
"""rsk1 part (b): second-mover Toxic into a Lum holder that is charging Solar Beam (T2V s5090 d9 shape), then Solar Beam fires on turn 2. Names tsb1-lpt-s<seed>-{on,off}. usage: makeToxSbLabs.py seed [seed ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
FOCUS_ENERGY, DOUBLE_EDGE, SOLAR_BEAM, TOXIC, LUM, RATTATA, SUBSTITUTE, LEFTOVERS = 116, 38, 76, 92, 141, 19, 164, 200


def mon(moves, item, fast):
    return {"species": RATTATA, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252, hp=252) if fast else EV, "moves": moves, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


FOE_MOVES = [DOUBLE_EDGE, TOXIC, TOXIC, TOXIC]
for seed in (int(x) for x in sys.argv[1:]):
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": [mon([FOCUS_ENERGY, SOLAR_BEAM, SOLAR_BEAM, SOLAR_BEAM], LUM, True)] * 3, "opponent": [mon(FOE_MOVES, LEFTOVERS, False)] * 3}
        press = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
        press_sb = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
        lab["trace"]["segments"] = press + [{"frames": 1400, "buttons": []}] + press_sb + [{"frames": 950, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 700, "buttons": []}]
        json.dump(lab, open(LAB / f"tsb1-lpt-s{seed}-{scene}.json", "w"))
    print(f"tsb1-lpt-s{seed}")
