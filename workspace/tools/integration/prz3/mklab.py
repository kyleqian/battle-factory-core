#!/usr/bin/env python3
"""prz3: write tools/battle-lab/prz3-sbell-s<seed>-<scene>.json, a fast Shell Bell holder (Dragonite: Thunder Wave, Body Slam x3) vs a Tackle x4 Snorlax, N turns.
  Turn 1 paralyses the foe, the foe's Tackle hurts the holder, then every Body Slam turn's Shell Bell heal (`ItemHealHP_Ret`) is followed by the foe's `BattleScript_MoveUsedIsParalyzed` head when its full-paralysis roll hits.
  usage: mklab.py SEED SCENE [TURNS=4] [WAIT=1100]"""
import json, sys
seed, scene = int(sys.argv[1]), sys.argv[2]
turns = int(sys.argv[3]) if len(sys.argv) > 3 else 4
wait = int(sys.argv[4]) if len(sys.argv) > 4 else 1100
base = json.load(open("tools/battle-lab/fbs1e-icebeam-opponent-on.json"))
ivs = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
evs = {k: 0 for k in ivs}
def mon(species, moves, item=0):
    return {"species": species, "level": 50, "nature": 0, "ivs": ivs, "evs": evs, "moves": moves, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": 0}
player = [mon(149, [86, 34, 34, 34], 219) for _ in range(3)]
foe = [mon(143, [33] * 4) for _ in range(3)]
segs = []
for turn in range(turns):
    pick = [{"frames": 2, "buttons": ["A"]}] if turn == 0 else [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 8, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
    segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + pick + [{"frames": wait, "buttons": []}]
lab = dict(base, profile="battle-scene-" + scene, seed=seed)
lab["overrides"] = {"parties": {"player": player, "opponent": foe}}
lab["trace"] = {"segments": segs}
name = f"prz3-sbell-s{seed}-{scene}"
json.dump(lab, open(f"tools/battle-lab/{name}.json", "w"))
print(name)
