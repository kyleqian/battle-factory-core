#!/usr/bin/env python3
"""syn1: write tools/battle-lab/syn1-<kind>-s<seed>-<scene>.json: a foe's status move / damaging move onto a Synchronize holder (player Alakazam, Recover x4), N turns.
  kind (syn2: toxicpsn = Muk Toxic, wispfire = Ninetales Will-O-Wisp, limber = Persian Thunder Wave, immunity = Zangoose Toxic: the reflected status is prevented by the type / ability): bodyslam (Snorlax Body Slam 30% paralysis), toxic (Snorlax Toxic), willowisp (Snorlax Will-O-Wisp), thunderbolt (Magneton Thunderbolt 10%)
  usage: mklab.py KIND SEED SCENE [TURNS=3] [WAIT=900]"""
import json, sys
kind, seed, scene = sys.argv[1], int(sys.argv[2]), sys.argv[3]
turns = int(sys.argv[4]) if len(sys.argv) > 4 else 3
wait = int(sys.argv[5]) if len(sys.argv) > 5 else 900
base = json.load(open("tools/battle-lab/mechanic-synchronize-thunder-wave-off.json"))
ivs = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
evs = {k: 0 for k in ivs}
def mon(species, moves, **kw):
    return dict({"species": species, "level": 50, "nature": 0, "ivs": ivs, "evs": evs, "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0, "friendship": 70, "gender": "male", "shiny": False}, **kw)
foe_species, foe_move = {"bodyslam": (143, 34), "toxic": (143, 92), "willowisp": (143, 261), "thunderbolt": (82, 85), "thunderwave": (82, 86), "toxicpsn": (89, 92), "wispfire": (38, 261), "limber": (53, 86), "immunity": (335, 92)}[kind]
player = [mon(65, [105] * 4), mon(1, [33] * 4), mon(4, [10] * 4)]
foe = [mon(foe_species, [foe_move] * 4, abilitySlot=1 if foe_species == 143 else 0) for _ in range(3)]
segs = []
for _ in range(turns):
    segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
lab = dict(base, profile="battle-scene-" + scene, seed=seed)
lab["overrides"] = {"parties": {"player": player, "opponent": foe}}
lab["trace"] = {"segments": segs}
name = f"{'syn2' if kind in ('toxicpsn', 'wispfire', 'limber', 'immunity') else 'syn1'}-{kind}-s{seed}-{scene}"
json.dump(lab, open(f"tools/battle-lab/{name}.json", "w"))
print(name)
