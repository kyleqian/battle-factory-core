#!/usr/bin/env python3
"""ofp1: Scene OFF labs tools/battle-lab/ofp1-sb-<case>-<side>-off.json: a Speed Boost Ninjask (302, Tackle, faster) vs a Chansey (113) whose move is the non-damaging MOVE, so the turn's last action is MOVE's print chain
(no hit) and Speed Boost (BattleScript_SpeedBoostActivates) runs right after its MoveEnd rows. `side` = the Ninjask's side. usage: makeSbLabs.py [case=moveid ...] (default splash=150 harden=106 butfail=100)"""
import json, sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, move):
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


for a in sys.argv[1:] or ["splash=150", "harden=106", "butfail=100"]:
    case, mv = a.split("=")
    for side in ("player", "opponent"):
        lab = dict(base)
        lab["profile"] = "battle-scene-off"
        lab["seed"] = 1
        n, c = [mon(302, 33)] * 3, [mon(113, int(mv))] * 3
        lab["overrides"] = {"parties": {"player": n if side == "player" else c, "opponent": c if side == "player" else n}}
        lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]}
        name = f"ofp1-sb-{case}-{side}-off"
        (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
        print(name)
