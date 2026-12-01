#!/usr/bin/env python3
"""msx1: write the Moonlight / Synthesis labs (tools/battle-lab/msx1-*.json), Scene ON. usage: mklabs.py"""
import json, os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "battle-lab")
def mon(species, level, move):
    z = {"hp": 0, "attack": 0, "defense": 0, "speed": 0, "spAttack": 0, "spDefense": 0}
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in z}, "evs": dict(z), "moves": [move] * 4, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}
def trace(turns):
    segs = []
    for i in range(turns):
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1000, "buttons": []}]
    return {"segments": segs}
def lab(name, pl, op, turns=2):
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": "battle-scene-on", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": 1,
         "overrides": {"parties": {"player": [mon(*m) for m in pl], "opponent": [mon(*m) for m in op]}}, "trace": trace(turns)}
    with open(os.path.join(OUT, name + ".json"), "w") as f:
        json.dump(d, f, separators=(",", ":"))
SEIS, LEECH, MOON, SYN, MSUN = 69, 73, 236, 235, 234
GLOOM, SKIP, RAT = 44, 188, 19
for tag, mv, sp in (("moon", MOON, GLOOM), ("syn", SYN, SKIP)):
    # player user, faster: full-HP fail turn 1 (print only), Seismic Toss damages, turn 2 heal
    lab(f"msx1-{tag}-pl-fast-on", [(sp, 50, mv), (RAT, 50, SEIS), (RAT, 50, SEIS)], [(RAT, 12, SEIS)] * 3)
    # player user, slower: the foe's Seismic Toss lands first, the heal runs on turn 1
    lab(f"msx1-{tag}-pl-slow-on", [(sp, 12, mv), (RAT, 50, SEIS), (RAT, 50, SEIS)], [(RAT, 12, SEIS)] * 3)
    # foe user, faster (all four foe slots the same move): fail turn 1, player's Seismic Toss, heal turn 2
    lab(f"msx1-{tag}-foe-fast-on", [(RAT, 12, SEIS)] * 3, [(sp, 50, mv), (RAT, 50, mv), (RAT, 50, mv)])
    # foe user, slower: the player's Seismic Toss lands first, the heal runs on turn 1
    lab(f"msx1-{tag}-foe-slow-on", [(RAT, 12, SEIS)] * 3, [(sp, 12, mv), (RAT, 12, mv), (RAT, 12, mv)])
# weather: Drought (Groudon 383, sun: heals 2/3) and Drizzle (Kyogre 382, rain: heals 1/4) set the weather at send-in, so the heal amount (hp bar length) changes, not the animation
GROUDON, KYOGRE = 383, 382
for tag, mv in (("moon", MOON), ("syn", SYN)):
    lab(f"msx1-{tag}-pl-sun-on", [(GROUDON, 50, mv), (RAT, 50, SEIS), (RAT, 50, SEIS)], [(RAT, 12, SEIS)] * 3)
    lab(f"msx1-{tag}-foe-sun-on", [(RAT, 12, SEIS)] * 3, [(GROUDON, 50, mv), (RAT, 50, mv), (RAT, 50, mv)])
    lab(f"msx1-{tag}-foe-rain-on", [(RAT, 12, SEIS)] * 3, [(KYOGRE, 50, mv), (RAT, 50, mv), (RAT, 50, mv)])
