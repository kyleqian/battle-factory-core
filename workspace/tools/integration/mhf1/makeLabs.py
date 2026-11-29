#!/usr/bin/env python3
"""mhf1: multi-hit kill labs tools/battle-lab/mhf1-<move>-<p|f>-{on,off}.json (T2T s8651 d4 OFF: the faint chain after a multi-hit kill, SE 16 +15; ISSUES #219).
A Rattata (fast) uses one move on a Dunsparce whose level is chosen so hit 1 never kills and hit 2 always does (any damage roll; a crit on hit 1 can still kill early: the ROM seed is checked).
  dk = Double Kick (24, super effective on the Normal Dunsparce: a result print), dn = Double Kick on a Mudkip (neutral: no result print), fa = Fury Attack (31), bm = Bonemerang (155), pm = Pin Missile (42), k1 variants (dk1 fa1 bm1 pm1) = the same move on a Dunsparce L10 that dies on hit 1 (T2T s8651 d4 is this shape: one `DoMultiHit+0x1b`, then `MultiHitPrintStrings`); t1 = Tackle (33, single-hit kill control, target L10)
  p = the player's Rattata kills the foe (foe faint chain), f = the foe's Rattata kills the player's Dunsparce (the player then picks a replacement).
usage: makeLabs.py [seeds.json]   ({"<lab name without scene>": seed}; default 1; existing files are kept unless a seeds.json is given)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, move):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


RAT, DUN, MUD = 19, 206, 283
KINDS = {"dk": (24, 50, 19), "dn": (24, 50, 18), "fa": (31, 50, 11), "bm": (155, 50, 17), "pm": (42, 100, 18), "t1": (33, 50, 10),
         "dk1": (24, 50, 10), "fa1": (31, 50, 10), "bm1": (155, 50, 10), "pm1": (42, 50, 10)}
seeds = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
for kind, (move, la, lt) in KINDS.items():
    species = MUD if kind == "dn" else DUN
    for side in "pf":
        lname = f"{kind}-{side}"
        for scene in ("on", "off"):
            name = f"mhf1-{lname}-{scene}"
            if (LAB / f"{name}.json").exists() and not seeds:
                continue
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = seeds.get(f"mhf1-{lname}", 1)
            att, tgt = mon(RAT, la, move), mon(species, lt, 33)
            sides = ("player", "opponent") if side == "p" else ("opponent", "player")
            lab["overrides"] = {"parties": {sides[0]: [att] * 3, sides[1]: [tgt] * 3}}
            segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
            if side == "p":
                segs.append({"frames": 1500, "buttons": []})
            else:
                segs += [{"frames": 1000, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 60, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1000, "buttons": []}]
            lab["trace"] = {"segments": segs}
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
