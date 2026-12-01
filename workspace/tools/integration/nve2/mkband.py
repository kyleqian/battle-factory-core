#!/usr/bin/env python3
"""nve2 lead 4: Focus Band labs (tools/battle-lab/fbd1-*.json). usage: mkband.py SEED...   Player Rhydon L100 (Earthquake 89 hits all / Strength 70 single) hits a foe Magikarp L5 holding a Focus Band (196); the 10 % band roll needs a seed that survives, hence the seed argument (lab seed). fbd2: the holder is the player's."""
import json, os, sys
sys.argv, seeds = sys.argv[:1], sys.argv[1:]
sys.path.insert(0, os.path.dirname(__file__))
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "battle-lab")
def mon(species, level, move, item=0):
    z = {"hp": 0, "attack": 0, "defense": 0, "speed": 0, "spAttack": 0, "spDefense": 0}
    return {"species": species, "level": level, "nature": 0, "ivs": {k: 31 for k in z}, "evs": dict(z), "moves": [move] * 4, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": 0}
seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]
for s in seeds:
    for tag, mv in (("eq", 89), ("st", 70)):
        if os.environ.get("FBD3"):  # fbd3: Shedinja (1 hp, Wonder Guard) holds the band; Rock Slide 157 hits all, Rock Throw 88 single; the foe attacks the player's Shedinja
            tag, mv = {"eq": ("rs", 157), "st": ("rt", 88)}[tag]
            for scene in ("on", "off"):
                d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
                     "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": int(s),
                     "overrides": {"parties": {"player": [mon(292, 5, 150, 196)] * 3, "opponent": [mon(112, 100, mv)] * 3}}, "trace": {"segments": seg}}
                name = f"fbd3-{tag}-s{s}-{scene}"
                json.dump(d, open(os.path.join(OUT, name + ".json"), "w"), separators=(",", ":")); print(name)
            continue
        for scene in ("on", "off"):
            d = {"schemaVersion": 1, "mode": "mechanicLab", "profile": f"battle-scene-{scene}", "level": 50, "challengeNum": 2, "battleNum": 2, "trainerId": 110,
                 "playerSetIds": [274, 354, 338], "opponentSetIds": [349, 339, 327], "seed": int(s),
                 "overrides": {"parties": {"player": [mon(112, 100, mv)] * 3, "opponent": [mon(129, 5, 150, 196)] * 3}}, "trace": {"segments": seg}}
            name = f"fbd1-{tag}-s{s}-{scene}"
            json.dump(d, open(os.path.join(OUT, name + ".json"), "w"), separators=(",", ":")); print(name)
            # fbd2: the holder is the player's Magikarp, the foe Rhydon attacks it
            d["overrides"]["parties"] = {"player": [mon(129, 5, 150, 196)] * 3, "opponent": [mon(112, 100, mv)] * 3}
            name = f"fbd2-{tag}-s{s}-{scene}"
            json.dump(d, open(os.path.join(OUT, name + ".json"), "w"), separators=(",", ":")); print(name)
