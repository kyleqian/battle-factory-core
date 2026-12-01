#!/usr/bin/env python3
"""nve2: write the NVE / neutral / super-effective hit labs (tools/battle-lab/nve2-*.json), both scenes. usage: mklabs.py
Player Rattata L100 (faster) hits once with Flame Wheel (172, Fire) or Double Kick (24, Fighting, 2 hits) at an L50 foe; the foe's next action is Dig (91, charge) or Water Gun (55).
Target by effectiveness: Fire: nve = Blastoise (9), neu = Rattata (19), se = Venusaur (3); Fighting: nve = Venusaur (3, Poison), neu = Blastoise (9), se = Rattata (19)."""
import json, os
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "battle-lab")
def mon(species, level, move, item=0):
    z = {"hp": 0, "attack": 0, "defense": 0, "speed": 0, "spAttack": 0, "spDefense": 0}
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in z}, "evs": dict(z), "moves": [move] * 4, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": 0}
def trace(turns):
    segs = []
    for i in range(turns):
        segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]
    return {"segments": segs}
def lab(name, scene, pl, op):
    pl = [m if len(m) == 4 else (*m, 0) for m in pl]
    d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
         "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": 1,
         "overrides": {"parties": {"player": [mon(*m) for m in pl], "opponent": [mon(*m) for m in op]}}, "trace": trace(1)}
    with open(os.path.join(OUT, f"{name}-{scene}.json"), "w") as f:
        json.dump(d, f, separators=(",", ":"))
    print(f"{name}-{scene}")
RAT, BLAST, VENU = 19, 9, 3
HIT = {"fw": (172, {"nve": BLAST, "neu": RAT, "se": VENU}), "dk": (24, {"nve": VENU, "neu": BLAST, "se": RAT})}
NEXT = {"dig": 91, "wg": 55}
for h, (mv, tg) in HIT.items():
    for eff, sp in tg.items():
        for nx, nmv in NEXT.items():
            for scene in ("on", "off"):
                lab(f"nve2-{h}-{eff}-{nx}", scene, [(RAT, 100, mv)] * 3, [(sp, 50, nmv)] * 3)
# end-turn tail after a hit: player Shuckle L100 (slower, holds Leftovers) Flame Wheel at a faster L50 foe whose Water Gun hurts it first, then the Leftovers tick follows the hit
SHU, LEFTOVERS = 213, 200
for eff, sp in HIT["fw"][1].items():
    for scene in ("on", "off"):
        lab(f"nve2-fwlo-{eff}", scene, [(SHU, 100, 172, LEFTOVERS)] * 3, [(sp, 50, 55)] * 3)
# nve3 (T2U s2058 d9): the foe's priority Quick Attack (98, Normal) hits the player first, then the player's Rock Blast (350, multi-hit) or Water Gun (55)
RHYHORN, PONYTA = 111, 77
for eff, sp in {"nve": RHYHORN, "neu": VENU}.items():
    for nx, nmv in {"rb": 350, "dk": 24, "wg": 55}.items():
        for scene in ("on", "off"):
            lab(f"nve3-qa-{eff}-{nx}", scene, [(sp, 50, nmv)] * 3, [(PONYTA, 100, 98)] * 3)
