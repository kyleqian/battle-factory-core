#!/usr/bin/env python3
"""frz1: write tools/battle-lab/frz1-<shape>-s<seed>-<scene>.json, an Ice Beam x4 (player) vs Recover x4 (foe Slowbro) lab, N turns.
  shape: after = fast player Jolteon, the frozen foe acts second (head after a body); first = slow player Slowpoke, the frozen foe acts first.
  usage: mklab.py SHAPE SEED SCENE [TURNS=7] [WAIT=1100]"""
import json, sys
shape, seed, scene = sys.argv[1], int(sys.argv[2]), sys.argv[3]
turns = int(sys.argv[4]) if len(sys.argv) > 4 else 7
wait = int(sys.argv[5]) if len(sys.argv) > 5 else 1100
base = json.load(open("tools/battle-lab/fbs1e-icebeam-opponent-on.json"))
ivs = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
evs = {k: 0 for k in ivs}
def mon(species, moves):
    return {"species": species, "level": 50, "nature": 0, "ivs": ivs, "evs": evs, "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0}
psp = 135 if shape == "after" else 79
player = [mon(psp, [58] * 4), mon(psp, [33] * 4), mon(psp, [33] * 4)]
foe = [mon(80, [105] * 4), mon(80, [105] * 4), mon(80, [105] * 4)]
segs = []
for _ in range(turns):
    segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
lab = dict(base, profile="battle-scene-" + scene, seed=seed)
lab["overrides"] = {"parties": {"player": player, "opponent": foe}}
lab["trace"] = {"segments": segs}
name = f"frz1-{shape}-s{seed}-{scene}"
json.dump(lab, open(f"tools/battle-lab/{name}.json", "w"))
print(name)
