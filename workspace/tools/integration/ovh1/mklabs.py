#!/usr/bin/env python3
"""ovh1: T2U s8788 d0 shape: Flareon L50 Overheat (315, stat drop) then the foe Machamp's Cross Chop (238), with a White Herb (180) and without (tools/battle-lab/ovh1-*.json), both scenes. usage: mklabs.py"""
import json, os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "battle-lab")
def mon(species, level, move, item=0):
    z = {"hp": 0, "attack": 0, "defense": 0, "speed": 0, "spAttack": 0, "spDefense": 0}
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in z}, "evs": dict(z), "moves": [move] * 4, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": 0}
def trace():
    return {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]}
def lab(name, scene, pl, op):
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": 1,
         "overrides": {"parties": {"player": [mon(*m) for m in pl], "opponent": [mon(*m) for m in op]}}, "trace": trace()}
    with open(os.path.join(OUT, f"{name}-{scene}.json"), "w") as f:
        json.dump(d, f, separators=(",", ":"))
    print(f"{name}-{scene}")
FLAREON, MACHAMP, OVERHEAT, CROSS_CHOP, WHITE_HERB = 136, 68, 315, 238, 180
for k, item in (("herb", WHITE_HERB), ("noherb", 0)):
    for scene in ("on", "off"):
        lab(f"ovh1-overheat-{k}-crosschop", scene, [(FLAREON, 50, OVERHEAT, item)] * 3, [(MACHAMP, 50, CROSS_CHOP)] * 3)
