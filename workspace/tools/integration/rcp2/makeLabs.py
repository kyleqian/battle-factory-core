#!/usr/bin/env python3
"""rcp2 item (1): rampage-end confusion labs tools/battle-lab/rcp2t-<move>-<tank>-<side>-<scene>.json.
A level-50 Dunsparce (the thrasher) uses Thrash / Petal Dance / Outrage against a level-50 tank that answers every turn (no KO):
tank s = Snorlax + Seismic Toss, f = Shuckle + Seismic Toss (Seismic Toss moves after the thrasher in this ROM: the turn's last hit is the tank's), q = Snorlax + Quick Attack (+1 priority: the thrasher moves last,
so ThrashConfuses follows the thrasher's own hit, the T2Z s1564 d17 shape; its Quick Attack rolls defeat --match-damage), m = Miltank + Seismic Toss (faster than the thrasher: the thrasher moves last and the tank's damage is fixed, so --match-damage can find a seed). The rampage lasts 2-3 turns and ends with
BattleScript_ThrashConfuses (the confusion status animation + "became confused due to fatigue!"). side = which side the thrasher is on; when it is the foe, the player mashes A every 30 frames.
usage: makeLabs.py [seeds.json]  ({"<lab name>": seed}; default 1)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
MOVES = {"thrash": 37, "petaldance": 80, "outrage": 200}
TANKS = {"s": (143, 69), "f": (213, 69), "q": (143, 98), "m": (241, 69)}  # (species Snorlax / Shuckle / Snorlax / Miltank, tank move Seismic Toss / Seismic Toss / Quick Attack / Seismic Toss)


def mon(species, moves):
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": EV, "moves": [moves] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


seeds = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
for move, mid in MOVES.items():
    for tank, (species, tank_move) in TANKS.items():
        for side in ("player", "opponent"):
            for scene in ("on", "off"):
                name = f"rcp2t-{move}-{tank}-{side}-{scene}"
                thrasher, tk = [mon(206, mid)] * 3, [mon(species, tank_move)] * 3
                lab = dict(base)
                lab["profile"] = f"battle-scene-{scene}"
                lab["seed"] = seeds.get(name, 1)
                lab["overrides"] = {"parties": {"player": thrasher if side == "player" else tk, "opponent": tk if side == "player" else thrasher}}
                if side == "player":
                    seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 3000, "buttons": []}]
                else:
                    seg = [s for _ in range(100) for s in ({"frames": 2, "buttons": ["A"]}, {"frames": 28, "buttons": []})]
                lab["trace"] = {"segments": seg}
                (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
                print(name)
