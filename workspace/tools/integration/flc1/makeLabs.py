#!/usr/bin/env python3
"""flc1: ROM labs for the secondary-flinch print (BattleScript_MoveUsedFlinched after a Headbutt / Bite hit), tail of the preceding hit varied.
Names flc1-<shape>-s<seed>-{on,off}; the lab seed decides the ROM's 30% flinch roll.
usage: makeLabs.py shape seed [seed ...]   (shape: hb-pl hb-fo hb-nve-pl hb-bell-pl hb-rough-pl bite-pl)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
HARDEN, HEADBUTT, BITE = 106, 29, 44
RATTATA, GEODUDE, SHARPEDO = 19, 74, 331
SHELL_BELL = 219


def mon(species, level, moves, fast, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# shape: (player species, player moves, foe species, foe moves, player fast); one turn: the attacker hits, the other side Hardens
S = {
    "hb-pl": (RATTATA, [HEADBUTT], RATTATA, [HARDEN], True),
    "hb-fo": (RATTATA, [HARDEN], RATTATA, [HEADBUTT], False),
    "hb-nve-pl": (RATTATA, [HEADBUTT], GEODUDE, [HARDEN], True),
    "hb-bell-pl": (RATTATA, [HEADBUTT], RATTATA, [HARDEN], True),
    "hb-rough-pl": (RATTATA, [HEADBUTT], SHARPEDO, [HARDEN], True),
    "bite-pl": (RATTATA, [BITE], RATTATA, [HARDEN], True),
}
shape, seeds = sys.argv[1], [int(x) for x in sys.argv[2:]]
for seed in seeds:
    ps, pm, fs, fm, pfast = S[shape]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": [mon(ps, 50, pm, pfast)] * 3, "opponent": [mon(fs, 50, fm, not pfast)] * 3}
        if shape == "hb-bell-pl":
            lab["overrides"]["parties"]["player"] = [mon(ps, 50, pm, pfast, SHELL_BELL)] * 3
        seg = []
        for _ in range(1):
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1450, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"flc1-{shape}-s{seed}-{scene}.json", "w"))
    print(f"flc1-{shape}-s{seed}")
