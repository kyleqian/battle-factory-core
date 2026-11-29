#!/usr/bin/env python3
"""rsk1: ROM labs for the Rough Skin recoil print (BattleScript_RoughSkinActivates+0x10) after a non-KO contact hit, with / without an effectiveness print, both sides.
Names rsk1-<shape>-s<seed>-{on,off}; usage: makeLabs.py shape seed [seed ...]   (shape: hb-pl hb-fo bite-pl bite-fo kc-pl kc-fo; hb neutral, bite Bite vs Dark/Water = not very effective, kc Karate Chop vs Dark = super effective)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
HARDEN, HEADBUTT, BITE, KARATE_CHOP = 106, 29, 44, 2
RATTATA, SHARPEDO = 19, 331


def mon(species, level, moves, fast):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


MOVE = {"hb": HEADBUTT, "bite": BITE, "kc": KARATE_CHOP}
shape, seeds = sys.argv[1], [int(x) for x in sys.argv[2:]]
kind, side = shape.split("-")
for seed in seeds:
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        rattata = mon(RATTATA, 50, [MOVE[kind]], True)
        sharpedo = mon(SHARPEDO, 50, [HARDEN], False)
        player, foe = (rattata, sharpedo) if side == "pl" else (sharpedo, rattata)
        if side == "fo":
            player = mon(SHARPEDO, 50, [HARDEN], False)
            foe = mon(RATTATA, 50, [MOVE[kind]], True)
        lab["overrides"]["parties"] = {"player": [player] * 3, "opponent": [foe] * 3}
        lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1450, "buttons": []}]
        json.dump(lab, open(LAB / f"rsk1-{shape}-s{seed}-{scene}.json", "w"))
    print(f"rsk1-{shape}-s{seed}")
