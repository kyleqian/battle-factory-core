#!/usr/bin/env python3
"""rcp1: Fly second-turn miss labs tools/battle-lab/rcp1-<name>-{on,off}.json (from ark1-eqleft-on.json). The opponent is a level-50 Xatu with Fly in all four slots (faster than the player), the player a level-50
Venusaur: turn 1 = the foe's Fly charge + the player's first move, turn 2 = the foe's Fly second turn (a miss needs a ROM seed: romSeek.py) + the player's second move.
usage: makeLabs.py [seeds.json]   (seeds.json: {"<lab name>": seed}; default seed 1)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "ark1-eqleft-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, item=0, level=50):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (player species, moves, item, foe species, foe moves, foe item, slot per turn)
S = {
    "flymiss": (3, [73, 113], 0, 178, [19], 0, [0, 1]),  # turn 1 Leech Seed, turn 2 Light Screen (T2Z s6395 d20 shape)
    "flymissp": (178, [19], 0, 3, [28], 0, [0, 0], 70),  # the PLAYER's Fly misses on turn 2: the (faster, level 70) foe's Sand-Attack lands twice first (accuracy -2, Fly 95 % -> 57 %)
    "flymissls": (3, [113, 73], 0, 178, [19], 0, [0, 1]),  # turn 1 Light Screen, turn 2 Leech Seed after the miss (T2Z s6395 d13 shape: the seed then drains)
}
seeds = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
for name, (ps, pm, pi, fs, fm, fi, slots, *flv) in S.items():
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(ps, pm, pi)] * 3, "opponent": [mon(fs, fm, fi, *flv)] * 3}
        seg = []
        for slot in slots:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        lab["trace"]["segments"] = seg
        lab["seed"] = seeds.get(f"rcp1-{name}-{scene}", 1)
        json.dump(lab, open(LAB / f"rcp1-{name}-{scene}.json", "w"))
    print("rcp1-" + name)
