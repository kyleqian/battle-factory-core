#!/usr/bin/env python3
"""dvd1: both battlers Dig in the same turn (tools/battle-lab/dvd1-*.json), both scenes. usage: mklabs.py
Player Rattata L100 (faster) and the L50 foe Wartortle both have Dig x4: turn 1 both charge, turn 2 (locked, one input) the player's strike misses the foe underground and the foe's strike hits.
dvd1-dig2: that pair. dvd1-dig2slow: the player is the slower Dig user (foe strikes first in turn 2).
dvd1-digplain: control, the foe uses Tackle x4 (a plain hit after the player's Dig strike)."""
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
RAT, WARTORTLE, SLOWPOKE = 19, 8, 79
DIG, TACKLE = 91, 33
for scene in ("on", "off"):
    lab("dvd1-dig2", scene, [(RAT, 100, DIG)] * 3, [(WARTORTLE, 50, DIG)] * 3)
    lab("dvd1-dig2slow", scene, [(SLOWPOKE, 100, DIG)] * 3, [(WARTORTLE, 50, DIG)] * 3)
    lab("dvd1-digplain", scene, [(RAT, 100, DIG)] * 3, [(WARTORTLE, 50, TACKLE)] * 3)
