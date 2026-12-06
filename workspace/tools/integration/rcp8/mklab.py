#!/usr/bin/env python3
"""rcp8: write tools/battle-lab/rcp8-<kind>-<scene>-s<seed>.json (t2j1 lead 7 / crit -> secondary-effect print).
A level-50 Farfetch'd (Stick: crit stage +2, so a crit seed scan finds a ROM crit) uses a move with a 100 % secondary effect on a level-50 Azumarill (Water: no effectiveness print for Normal moves) that answers with Tackle;
Farfetch'd is faster, so the foe's Tackle head follows the crit hit's tail (T2L s1364 d16: crit Uproar -> MoveEffectUproar -> the foe's Magical Leaf, ENG -4 / -5).
  kind: uproar (253, MoveEffectUproar) | mudslap (189, Ground: Azumarill is neutral, accuracy -1 on the target) | overheat (315, Fire: not very effective on Water, kept as a control with a result print) | doubleedge (38, recoil on the user)
usage: mklab.py KIND SCENE SEED [WAIT=900]"""
import json, sys
kind, scene, seed = sys.argv[1], sys.argv[2], int(sys.argv[3])
wait = int(sys.argv[4]) if len(sys.argv) > 4 else 900
MOVE = {"uproar": 253, "mudslap": 189, "overheat": 315, "doubleedge": 38}[kind]
base = json.load(open("tools/battle-lab/fcl1-facade-plr-on.json"))
ivs = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
evs = {k: 0 for k in ivs}
def mon(species, moves, **kw):
    return dict({"species": species, "level": 50, "nature": 0, "ivs": ivs, "evs": evs, "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0, "friendship": 70, "gender": "male", "shiny": False}, **kw)
FILL = [(1, 33), (4, 10)]
lead = mon(83, [MOVE] * 4, item=225)
foe0 = mon(184, [33] * 4, abilitySlot=1)
player = [lead] + [mon(s, [m] * 4) for s, m in FILL]
foe = [foe0] + [mon(s, [m] * 4) for s, m in FILL]
segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
lab = dict(base, profile="battle-scene-" + scene, seed=seed)
lab["overrides"] = {"parties": {"player": player, "opponent": foe}}
lab["trace"] = {"segments": segs}
name = f"rcp8-{kind}-{scene}-s{seed}"
json.dump(lab, open(f"tools/battle-lab/{name}.json", "w"))
print(name)
