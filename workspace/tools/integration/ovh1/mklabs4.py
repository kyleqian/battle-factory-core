#!/usr/bin/env python3
"""ovh1 lead 4: T2U s2058 d9 shape: the faster foe Ponyta L50 Fire Spin (83) on a player L25 Rock Blast (350) user, NVE (Rhyhorn, rock) and neutral (Rattata control), both scenes (tools/battle-lab/ovh1-firespin-{nve,neu}-rockblast-{on,off}.json). usage: mklabs4.py"""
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
RHYHORN, RATTATA, PONYTA, FIRE_SPIN, ROCK_BLAST = 111, 19, 77, 83, 350
for k, sp in (("nve", RHYHORN), ("neu", RATTATA)):
    for scene in ("on", "off"):
        lab(f"ovh1-firespin-{k}-rockblast", scene, [(sp, 25, ROCK_BLAST)] * 3, [(PONYTA, 50, FIRE_SPIN)] * 3)
