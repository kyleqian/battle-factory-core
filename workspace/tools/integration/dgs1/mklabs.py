#!/usr/bin/env python3
"""dgs1: the foe's first Dig (charge) turn after each kind of previous action (tools/battle-lab/dgs1-*.json), both scenes. usage: mklabs.py
Player Rattata L100 (faster) acts first with one move, then the L50 foe Wartortle digs (charge turn), turn 2 is the locked Dig strike. Previous action: harden (106, status control), wish (273), sandstorm (201), leer (43), sing-free."""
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
RAT, WARTORTLE, GOLEM = 19, 8, 76
PREV = {"harden": 106, "wish": 273, "sandstorm": 201, "leer": 43, "doubleteam": 104}
for k, mv in PREV.items():
    for scene in ("on", "off"):
        lab(f"dgs1-{k}-dig", scene, [(RAT, 100, mv)] * 3, [(WARTORTLE, 50, 91)] * 3)
