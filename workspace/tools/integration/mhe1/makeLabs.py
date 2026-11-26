#!/usr/bin/env python3
"""mhe1: fixed-hit-count multi-hit labs (tools/battle-lab/mhe1-<move>-<a|b|c|d>-{on,off}.json): the transition after a multi-hit end (ISSUES #219; lkc1 / etk1 NOSEED).
move: dk = Double Kick (24, 2 hits), tw = Twineedle (41, 2 hits), bm = Bonemerang (155, 2 hits).
a = player fast (Rattata L100) multi-hit, then the foe's (Shuckle L100) Water Gun; b = foe fast multi-hit, then the player's Water Gun;
c = player slow (Shuckle) multi-hit last: the end-turn Leftovers tick follows the multi-hit end directly; d = foe slow multi-hit last.
The non-multi-hit mon holds Leftovers (200). One turn: the player picks move 1 (A, A).
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


MH = {"dk": 24, "tw": 41, "bm": 155}
WG, LEFTOVERS = 55, 200
RAT, SHU = 19, 213
want = sys.argv[1:]
for k, mid in MH.items():
    for sc in "abcd":
        name = f"mhe1-{k}-{sc}"
        if want and name not in want:
            continue
        fast = sc in "ab"
        mh_species, o_species = (RAT, SHU) if fast else (SHU, RAT)
        mhm, om = mon(mh_species, 100, [mid]), mon(o_species, 100, [WG], LEFTOVERS)
        player_mh = sc in "ac"
        for scene in ("on", "off"):
            lab = json.loads(json.dumps(base_on))
            lab["profile"] = f"battle-scene-{scene}"
            lab["overrides"]["parties"] = {"player": [mhm if player_mh else om] * 3, "opponent": [om if player_mh else mhm] * 3}
            lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 2400, "buttons": []}]
            json.dump(lab, open(LAB / f"{name}-{scene}.json", "w"))
        print(name)
