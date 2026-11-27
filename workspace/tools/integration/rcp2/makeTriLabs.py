#!/usr/bin/env python3
"""rcp2 item (2): Tri Attack secondary-status labs tools/battle-lab/rcp2tri-<kind>-<side>-<scene>.json (kind burn / paralysis / freeze = which status the ROM seed must land).
A level-50 Dunsparce with Serene Grace (Tri Attack's 20 % secondary doubles to 40 %, then a random BRN / PRZ / FRZ) uses Tri Attack once on a level-50 Chansey (Normal: no effectiveness message, the T2 s3815 d14 shape; the other side is
the Chansey with Seismic Toss); one turn, 1,100 frames. `seed` is the ROM lab seed: `seekTri.py` searches the one that lands KIND on the target.
usage: makeTriLabs.py [seeds.json]   ({"<lab name>": seed}; default 1)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves):
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": EV, "moves": [moves] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


seeds = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
for kind in ("burn", "paralysis", "freeze"):
    for side in ("player", "opponent"):
        for scene in ("on", "off"):
            name = f"rcp2tri-{kind}-{side}-{scene}"
            attacker, tank = [mon(206, 161)] * 3, [mon(113, 69)] * 3
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = seeds.get(name, 1)
            lab["overrides"] = {"parties": {"player": attacker if side == "player" else tank, "opponent": tank if side == "player" else attacker}}
            lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]}
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
