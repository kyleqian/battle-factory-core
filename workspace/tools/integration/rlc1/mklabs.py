#!/usr/bin/env python3
"""rlc1: the foe's locked move (Rollout 205, Ice Ball 301, Thrash 37, Petal Dance 80, Outrage 200, Uproar 253) continues on the turn its confusion ends (T2P s7640 d27 shape).
the player (Rattata L100, fast) uses Confuse Ray (109) every turn, the foe (Shuckle L100 or Snorlax L100) is locked; the player's second Confuse Ray finds the foe already confused, the foe's confusion ends first in the foe's action.
usage: mklabs.py MOVE_NAME[:shuckle|snorlax|rattata] SEED [SEED ...]  ->  tools/battle-lab/rlc1-<move>-s<seed>-{on,off}.json"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base = json.load(open(LAB / "lkc1-rollout-d-on.json"))
MOVES = {"rollout": 205, "iceball": 301, "thrash": 37, "petaldance": 80, "outrage": 200, "uproar": 253}
FOE = {"shuckle": 213, "snorlax": 143, "rattata": 19}
PLAYER = {"shuckle": 19, "snorlax": 19, "rattata": 143}  # rattata foe = the fast locker, the slow player (Snorlax) confuses it: the foe's confusion end is the first action of the turn
move = sys.argv[1]
foe = "shuckle"
if ":" in move:
    move, foe = move.split(":")
for seed in sys.argv[2:]:
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = int(seed)
        for m in lab["overrides"]["parties"]["player"]:
            m["species"], m["level"], m["moves"] = PLAYER[foe], 100, [109] * 4
        for m in lab["overrides"]["parties"]["opponent"]:
            m["species"], m["level"], m["moves"] = FOE[foe], 100, [MOVES[move]] * 4
        lab["trace"]["segments"] = [s for _ in range(60) for s in ({"frames": 2, "buttons": ["A"]}, {"frames": 28, "buttons": []})]
        json.dump(lab, open(LAB / f"rlc1-{move}-{foe[:2]}-s{seed}-{scene}.json", "w"))
    print(f"rlc1-{move}-{foe[:2]}-s{seed}")
