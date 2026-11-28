#!/usr/bin/env python3
"""swr1: tools/battle-lab/swr1-rs{2,3}-*-{on,off}.json from ais5-ai-only-{on,off}.json: the player's voluntary recall (STRINGID_RETURNMON) at each hpScale.
Player Altaria Perish Song x4 vs foe Golem [rs2: Belly Drum x4 (foe at 50% -> "OK! Come back!"), rs3: Belly Drum / Substitute (foe loses 75% -> "good! Come back!", if the AI picks both)] + two Jolteon; the lab's trace has the player switch at Perish count 1.
usage: python3 tools/integration/swr1/makeLabs.py   (run from workspace/)"""
import copy
import json
import sys

MOVES = {"rs2": [187] * 4, "rs3": [187, 164, 187, 164]}
STATS = ("hp", "attack", "defense", "speed", "spAttack", "spDefense")


def mon(species, moves):
    return {"species": species, "level": 50, "nature": 15, "ivs": {k: 31 for k in STATS}, "evs": {k: 0 for k in STATS}, "moves": moves, "ppUps": [0] * 4, "item": 0,
            "abilitySlot": 0, "friendship": 70, "gender": "male", "shiny": False}


for scene in ("on", "off"):
    base = json.load(open(f"tools/battle-lab/ais5-ai-only-{scene}.json"))
    for tag, mv in MOVES.items():
        d = copy.deepcopy(base)
        d["seed"] = 1
        d["overrides"]["parties"]["player"][0] = mon(334, [195] * 4)
        d["overrides"]["parties"]["opponent"] = [mon(76, mv), mon(135, [85] * 4), mon(135, [85] * 4)]
        path = f"tools/battle-lab/swr1-{tag}-switch-{scene}.json"
        json.dump(d, open(path, "w"))
        print("wrote", path)
