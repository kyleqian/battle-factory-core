#!/usr/bin/env python3
"""rlc1 lead 2 (T2P s7640 d15 shape): the foe's rampage (Petal Dance 80 / Thrash 37) ends in fatigue confusion and its held Persim Berry (140) cures it at once. Player Snorlax L100 only Hardens (106).
usage: mkpersim.py MOVE_NAME[:shuckle|snorlax] SEED [SEED ...]  ->  tools/battle-lab/rlc1-<move>-pe<foe2>-s<seed>-{on,off}.json (snorlax foe: bigger hits, longer hp-bar drain)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base = json.load(open(LAB / "lkc1-rollout-d-on.json"))
MOVES = {"petaldance": 80, "thrash": 37}
move = sys.argv[1]
foe = "shuckle"
if ":" in move:
    move, foe = move.split(":")
FOE = {"shuckle": 213, "snorlax": 143}
for seed in sys.argv[2:]:
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = int(seed)
        for m in lab["overrides"]["parties"]["player"]:
            m["species"], m["level"], m["moves"] = 143, 100, [106] * 4
        for m in lab["overrides"]["parties"]["opponent"]:
            m["species"], m["level"], m["moves"], m["item"] = FOE[foe], 100, [MOVES[move]] * 4, 140
        lab["trace"]["segments"] = [s for _ in range(60) for s in ({"frames": 2, "buttons": ["A"]}, {"frames": 28, "buttons": []})]
        json.dump(lab, open(LAB / f"rlc1-{move}-pe{foe[:2]}-s{seed}-{scene}.json", "w"))
    print(f"rlc1-{move}-pe{foe[:2]}-s{seed}")
