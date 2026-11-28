#!/usr/bin/env python3
"""pmc2: ROM labs for the poison tick after an end-turn Sitrus heal (`BattleScript_ItemHealHP_RemoveItem` -> `PoisonTurnDmg`), one lab per ROM seed.
The PLAYER Lv50 Rattata holds the Sitrus Berry (the lab's foe-side item is not honoured) and uses Seismic Toss each turn; the Lv50 foe Rattata has Toxic / Seismic Toss (the AI picks by seed): once the foe's Toxic landed, its Seismic Toss takes the player under 50% (berry at MoveEnd) and the poison ticks at end turn.
usage: makeLabs.py SCENE SEED... -> tools/battle-lab/pmc2-psb-sK-SCENE.json"""
import json, sys
from pathlib import Path
LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}
base = json.load(open(LAB / "etk1b-sitrustox-on.json"))
scene = sys.argv[1]
for seed in map(int, sys.argv[2:]):
    lab = json.loads(json.dumps(base))
    lab["profile"] = f"battle-scene-{scene}"
    lab["seed"] = seed
    lab["overrides"]["parties"] = {"player": [mon(19, 50, [69], 142)] * 3, "opponent": [mon(19, 50, [92, 69])] * 3}
    go = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
    lab["trace"]["segments"] = go * 3
    json.dump(lab, open(LAB / f"pmc2-psb-s{seed}-{scene}.json", "w"))
    print(f"pmc2-psb-s{seed}-{scene}")
