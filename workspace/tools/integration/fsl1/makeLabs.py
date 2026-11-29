#!/usr/bin/env python3
"""fsl1: ROM labs for the end-turn Future Sight landing (BattleScript_MonTookFutureAttack hit / BattleScript_FutureAttackMiss) and the failing Fake Out (turn 2+).
Rattata Lv50 vs Rattata Lv50 (252 Speed EVs on the fast side). Names fsl1-<shape>-s<seed>-{on,off}; the lab seed decides the ROM's Future Sight accuracy roll.
usage: makeLabs.py shape seed [seed ...]   (shape: fs-nop-pl fs-nop-fo fs-psn-pl fs-psn-fo fo-pl fo-fo fo-sand)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
FUTURE_SIGHT, TOXIC, HARDEN, FAKE_OUT, SCRATCH, SANDSTORM = 248, 92, 106, 252, 10, 201


def mon(species, level, moves, fast, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# shape: (player moves, foe moves, player fast, turns [slot per turn])
S = {
    "fs-nop-pl": ([FUTURE_SIGHT, HARDEN], [HARDEN], True, [0, 1, 1, 1]),
    "fs-nop-fo": ([HARDEN, HARDEN], [FUTURE_SIGHT], True, [1, 1, 1, 1]),
    "fs-psn-pl": ([FUTURE_SIGHT, HARDEN], [TOXIC], True, [0, 1, 1, 1]),
    "fs-psn-fo": ([TOXIC, HARDEN], [FUTURE_SIGHT], True, [0, 1, 1, 1]),
    # Fake Out: turn 1 hits (the other side flinches), turns 2 - 4 it fails; the other side Hardens (a live-body move) after it
    "fo-pl": ([FAKE_OUT], [HARDEN], True, [0, 0, 0, 0]),
    "fo-fo": ([HARDEN], [FAKE_OUT], False, [0, 0, 0, 0]),
    "fo-sand": ([FAKE_OUT], [SANDSTORM], True, [0, 0, 0, 0]),
}
shape, seeds = sys.argv[1], [int(x) for x in sys.argv[2:]]
for seed in seeds:
    pm, fm, pfast, turns = S[shape]
    SPECIES = 143 if shape.startswith("fo-") else 19
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": [mon(SPECIES, 50, pm, pfast)] * 3, "opponent": [mon(SPECIES, 50, fm, not pfast)] * 3}
        seg = []
        for slot in turns:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1450, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"fsl1-{shape}-s{seed}-{scene}.json", "w"))
    print(f"fsl1-{shape}-s{seed}")
