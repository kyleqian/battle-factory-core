#!/usr/bin/env python3
"""rsk1 part (b): second-mover Toxic into a Lum holder that is charging Solar Beam (T2V s5090 d9 shape), then Solar Beam fires on turn 2. Names rsk1-toxsb-s<seed>-{on,off}. usage: makeToxSbLabs.py seed [seed ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
SOLAR_BEAM, TOXIC, LUM, RATTATA = 76, 92, 141, 19


def mon(move, item, fast):
    return {"species": RATTATA, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


for seed in (int(x) for x in sys.argv[1:]):
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": [mon(SOLAR_BEAM, LUM, True)] * 3, "opponent": [mon(TOXIC, 0, False)] * 3}
        press = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
        lab["trace"]["segments"] = press + [{"frames": 950, "buttons": []}] + press + [{"frames": 700, "buttons": []}]
        json.dump(lab, open(LAB / f"rsk1-toxsb-s{seed}-{scene}.json", "w"))
    print(f"rsk1-toxsb-s{seed}")
