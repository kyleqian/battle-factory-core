#!/usr/bin/env python3
"""mhf1 (b): Leech Seed body labs tools/battle-lab/mhf1-ls-<after|first>-{on,off}.json (T2U s2058 d1: the foe's Leech Seed right after a hit, body SEs -11; T2T s8651 d8: after a PSN tick + replacement, -16).
after = the player's fast Rattata hits first (Scratch, which has a body adapter; Tackle has none), then the foe's Dunsparce Leech Seeds (the first action after a hit); first = the foe goes first (a Rattata foe, slow player Dunsparce)."""
import json
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, move):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


RAT, DUN = 19, 206
for kind in ("after", "first"):
    for scene in ("on", "off"):
        lab = dict(base)
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = 1
        player, foe = (mon(RAT, 50, 10), mon(DUN, 50, 73)) if kind == "after" else (mon(DUN, 50, 10), mon(RAT, 50, 73))
        lab["overrides"] = {"parties": {"player": [player] * 3, "opponent": [foe] * 3}}
        lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1500, "buttons": []}]}
        (LAB / f"mhf1-ls-{kind}-{scene}.json").write_text(json.dumps(lab) + "\n")
