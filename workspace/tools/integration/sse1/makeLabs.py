#!/usr/bin/env python3
"""sse1: write the Scene OFF / ON labs tools/battle-lab/sse1-<case>-<side>-<scene>.json for the stat SE (239) that follows a damaging hit:
  sb-*: Speed Boost (Ninjask 302) at the end of the turn right after the turn's last hit (sb-hit: the Ninjask's Tackle goes first, Chansey's Tackle hits it last; sb-atk: Chansey's Quick Attack goes first, the Ninjask's Tackle hits last);
  bry-*: a Liechi Berry (168) holder (level 30 Magikarp, HP 61) is hit by a level-50 Chansey's Seismic Toss (50) down to 11 HP <= 1/4, so BattleScript_BerryStatRaiseEnd2 runs after MoveEnd.
`side` = the side of the Ninjask / berry holder. usage: makeLabs.py"""
import json
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [moves] * 4, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


CASES = {
    "sb-hit": (mon(302, 33), mon(113, 33)),
    "sb-atk": (mon(302, 33), mon(113, 98)),
    "bry-liechi": (mon(129, 33, 30, 168), mon(113, 69)),
}
for case, (holder, other) in CASES.items():
    for side in ("player", "opponent"):
        for scene in ("on", "off"):
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = 1
            h, o = [holder] * 3, [other] * 3
            lab["overrides"] = {"parties": {"player": h if side == "player" else o, "opponent": o if side == "player" else h}}
            lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]}
            name = f"sse1-{case}-{side}-{scene}"
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
