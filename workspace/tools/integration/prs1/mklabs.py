#!/usr/bin/env python3
"""prs1: the player's Present (damage or heal branch, random) followed by the foe's Slash in the same turn (tools/battle-lab/prs1-*.json), both scenes. usage: mklabs.py
Player Rattata L50 (faster) uses Present, the L50 Snorlax foe answers with Slash (T2Y s4954 d0 shape: Present's hit -> the next action's used print). Lab seed picks Present's power branch (labCompare --match-damage matches damage, not the branch)."""
import json, os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "battle-lab")
def mon(species, level, move, item=0):
    z = {"hp": 0, "attack": 0, "defense": 0, "speed": 0, "spAttack": 0, "spDefense": 0}
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in z}, "evs": dict(z), "moves": [move] * 4, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": 0}
def trace():
    return {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 900, "buttons": []}]}
def lab(name, scene, seed, pl, op):
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": seed,
         "overrides": {"parties": {"player": [mon(*m) for m in pl], "opponent": [mon(*m) for m in op]}}, "trace": trace()}
    with open(os.path.join(OUT, f"{name}-{scene}.json"), "w") as f:
        json.dump(d, f, separators=(",", ":"))
    print(f"{name}-{scene}")
RAT, SNORLAX = 19, 143
PRESENT, SLASH = 217, 163
for seed in (1, 2, 3, 4):
    for scene in ("on", "off"):
        lab(f"prs1-presentslash-s{seed}", scene, seed, [(RAT, 50, PRESENT)] * 3, [(SNORLAX, 50, SLASH)] * 3)
# control: a plain hit (Slash) -> Slash, same species / levels / trace (the Present-specific part is the difference)
for scene in ("on", "off"):
    lab("prs1-slashslash", scene, 1, [(RAT, 50, SLASH)] * 3, [(SNORLAX, 50, SLASH)] * 3)
# Dig strike turn after a charge turn + the end-of-turn sandstorm tick: turn 2 presses the same first move again (Sandstorm fails, Harden raises), then the foe's locked Dig strike.
def trace2():
    return {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1150, "buttons": []},
                         {"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 900, "buttons": []}]}
def lab2(name, scene, pl, op):
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": 1,
         "overrides": {"parties": {"player": [mon(*m) for m in pl], "opponent": [mon(*m) for m in op]}}, "trace": trace2()}
    with open(os.path.join(OUT, f"{name}-{scene}.json"), "w") as f:
        json.dump(d, f, separators=(",", ":"))
    print(f"{name}-{scene}")
WARTORTLE, DIG = 8, 91
for scene in ("on", "off"):
    lab2("prs1-digstrike-sandstorm", scene, [(RAT, 100, 201)] * 3, [(WARTORTLE, 50, DIG)] * 3)
    lab2("prs1-digstrike-harden", scene, [(RAT, 100, 106)] * 3, [(WARTORTLE, 50, DIG)] * 3)
