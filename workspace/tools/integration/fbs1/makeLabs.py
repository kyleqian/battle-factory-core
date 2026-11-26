#!/usr/bin/env python3
"""fbs1: write the secondary-effect status labs tools/battle-lab/fbs1[e]-<move>-<side>-<scene>.json: a level-50 Dunsparce (Serene Grace: the 10 % freeze / burn chance doubles)
uses the move on a level-50 Chansey (tank: no KO, so the secondary runs); the other side is the Chansey with Seismic Toss. `seed` is the ROM lab seed (romSeek.py picks the one that procs).
usage: makeLabs.py [seeds.json]   (seeds.json: {"<lab name>": seed}; default seed 1)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
MOVES = {"icebeam": 58, "blizzard": 59, "flamethrower": 53, "fireblast": 126}


def mon(species, moves):
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": EV, "moves": [moves] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


TARGETS = {"fbs1": 113, "fbs1e": 45}  # fbs1e: Vileplume (Grass / Poison): Ice and Fire moves are super effective, so the effectiveness message sits in front of the secondary (the T2 shape)
seeds = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
for prefix, tank_species in TARGETS.items():
  for move, mid in MOVES.items():
    for side in ("player", "opponent"):
        for scene in ("on", "off"):
            name = f"{prefix}-{move}-{side}-{scene}"
            attacker = [mon(206, mid)] * 3
            tank = [mon(tank_species, 69)] * 3
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = seeds.get(name, 1)
            lab["overrides"] = {"parties": {"player": attacker if side == "player" else tank, "opponent": tank if side == "player" else attacker}}
            lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]}
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
