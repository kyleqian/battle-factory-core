#!/usr/bin/env python3
"""oxr1: write the Scene OFF / ON labs tools/battle-lab/oxr1-<case>-<side>-<scene>.json:
  bry-se: a stat berry after a PRINT-ended hit (sse1's bry-* labs end the hit on `datahpupdate`):
a Liechi Berry (168) holder (level 30 Magikarp) is hit by a level-41 Chansey's Thunder Shock (84, super effective on Water: the effectiveness message ends the hit), down to <= 1/4 HP, so BattleScript_BerryStatRaiseEnd2 runs after MoveEnd.
  bry-sb: a level-22 Ninjask (Speed Boost) holding a Liechi Berry is hit by a level-50 Chansey's Seismic Toss (50) down to <= 1/4 HP: Speed Boost's print, then BattleScript_BerryStatRaiseEnd2.
  ovh: a hit that falls straight into its own stat drop (no MoveEnd between): a level-50 Magikarp's Overheat (315) on a level-50 Chansey, then BattleScript_SAtkDown2.
`side` = the side of the berry / Chansey (the Overheat target). usage: makeLabs.py"""
import json
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, moves, level=50, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [moves] * 4, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


CASES = {
    "bry-se": (mon(129, 33, 30, 168), mon(113, 84, 41)),
    "bry-sb": (mon(302, 33, 22, 168), mon(113, 69)),
    "ovh": (mon(113, 33), mon(129, 315)),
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
            name = f"oxr1-{case}-{side}-{scene}"
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
