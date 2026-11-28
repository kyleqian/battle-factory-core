#!/usr/bin/env python3
"""rmp1: the PLAYER's rampage (Petal Dance 80 / Thrash 37 / Outrage 200) hit tail, and the Rollout / Ice Ball body constants, on both sides, both scenes.
Same staging as pdc1 (tools/integration/pdc1/makeLabs.py): three identical L100 Rattata (fast) / Snorlax (slow) per side, IVs 31, one move repeated, the A press every 30 frames.
rmp1-<move>p-dr: the player's rampage vs a Dragon Rage foe (player first = Rattata, `-slow` = Snorlax, the foe first); rmp1-pdp-ro: the player's Petal Dance vs the foe's locked Rollout.
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


RAT, SNO = (19, 100), (143, 100)
# name: (player mon, player move, foe mon, foe move)
LABS = {
    "rmp1-pdp-dr": (RAT, 80, SNO, 82),
    "rmp1-pdp-dr-slow": (SNO, 80, RAT, 82),
    "rmp1-thp-dr": (RAT, 37, SNO, 82),
    "rmp1-oup-dr": (RAT, 200, SNO, 82),
    "rmp1-pdp-ro": (SNO, 80, RAT, 205),
}
want = sys.argv[1:]
for name, (pm, pmv, fm, fmv) in LABS.items():
    if want and name not in want:
        continue
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        pmon, fmon = mon(pm[0], pm[1], [pmv]), mon(fm[0], fm[1], [fmv])
        lab["overrides"]["parties"] = {"player": [pmon] * 3, "opponent": [fmon] * 3}
        lab["trace"]["segments"] = [s for _ in range(60) for s in ({"frames": 2, "buttons": ["A"]}, {"frames": 28, "buttons": []})]
        json.dump(lab, open(LAB / f"{name}-{scene}.json", "w"))
    print(name)
