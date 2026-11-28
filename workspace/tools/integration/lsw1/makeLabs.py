#!/usr/bin/env python3
"""lsw1: ROM labs for the Leech Seed body after a hit and the end-turn drain after a failed Leech Seed (T2U s2058 d1 / d2).
The Lv50 PLAYER Rattata (faster than the foe) uses Seismic Toss (fixed damage, hit SE 12 vs Pidgey / 14 vs Rattata) each turn; the foe has Leech Seed in all four slots
(turn 1: the seed lands after the player's hit; turn 2: it fails on the already seeded player, then the drain).
usage: makeLabs.py SCENE NAME FOE_SPECIES TURNS [PLAYER_MOVE] -> tools/battle-lab/lsw1-NAME-SCENE.json"""
import json, sys
from pathlib import Path
LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}
base = json.load(open(LAB / "etk1b-sitrustox-on.json"))
scene, name, foe, turns = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
pm = int(sys.argv[5]) if len(sys.argv) > 5 else 69
lab = json.loads(json.dumps(base))
lab["profile"] = f"battle-scene-{scene}"
lab["seed"] = 1
lab["overrides"]["parties"] = {"player": [mon(19, 50, [pm])] * 3, "opponent": [mon(foe, 50, [73])] * 3}
go = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
lab["trace"]["segments"] = go * turns
json.dump(lab, open(LAB / f"lsw1-{name}-{scene}.json", "w"))
print(f"lsw1-{name}-{scene}")
