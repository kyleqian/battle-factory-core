#!/usr/bin/env python3
"""ofp1: write Scene OFF / ON labs tools/battle-lab/ofp1-<case>-<side>-<scene>.json: one side (`side`) uses MOVE (a status-only move with an attackanimation but no damage / stat change), the other side uses Tackle (33).
usage: makeLabs.py [case=moveid[:otherMoveId] ...]   default: splash=150"""
import json, sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": moves if isinstance(moves, list) else [moves] * 4, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


args = sys.argv[1:] or ["splash=150"]
for a in args:
    case, spec = a.split("=")
    mv, _, other = spec.partition(":")
    for side in ("player", "opponent"):
        for scene in ("on", "off"):
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = 1
            user, foe = [mon(113, int(mv))] * 3, [mon(113, int(other or 33))] * 3
            lab["overrides"] = {"parties": {"player": user if side == "player" else foe, "opponent": foe if side == "player" else user}}
            lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 900, "buttons": []}]}
            name = f"ofp1-{case}-{side}-{scene}"
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
