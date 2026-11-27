#!/usr/bin/env python3
"""cvt1: write the item-steal sound-event labs (tools/battle-lab/cvt1-*.json, mechanicLab overrides.parties, one turn): Covet (343) / Thief (168) by a
Rattata (no item) at a Chansey holding an Oran Berry (133), both attacker sides, Scene ON / OFF, plus a control per move where the target holds nothing (nothing is stolen).
usage: cvt1/makeLabs.py"""
import json
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base = json.load(open(LAB / "aud261-covet-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, move, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


def lab(move, attacker, target_item, side, scene):
    atk = mon(19, 50, move)
    tgt = mon(113, 50, 33, target_item)
    pad = mon(19, 50, 33)
    own, foe = ([atk, pad, pad], [tgt, pad, pad]) if side == "player" else ([tgt, pad, pad], [atk, pad, pad])
    d = json.loads(json.dumps(base))
    d["profile"] = f"battle-scene-{scene}"
    d["overrides"]["parties"] = {"player": own, "opponent": foe}
    d["trace"]["segments"][-1]["frames"] = 900
    return d


for name, move in (("covet", 343), ("thief", 168)):
    for side in ("player", "opponent"):
        for scene in ("on", "off"):
            for kind, item in (("", 133), ("control", 0)):
                n = f"cvt1-{name}-{side}{('-' + kind) if kind else ''}-{scene}"
                json.dump(lab(move, side, item, side, scene), open(LAB / f"{n}.json", "w"))
                print(n)
