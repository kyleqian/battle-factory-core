#!/usr/bin/env python3
"""hyp1: Hypnosis (95) / Sleep Powder (79) + a sleep-curing berry labs tools/battle-lab/hyp1-<kind>-<scene>.json (T2V s2746 d3 shape: BattleScript_BerryCureSlpRet after the sleep status icon).
A level-50 Dunsparce (252 Speed EVs, acts first) uses one sleep move on a Chansey tank holding the berry; the tank answers with Seismic Toss. `-f` = the sides swapped (the foe attacks).
Kinds: hyp-chesto / hyp-lum / spw-chesto / spw-lum / hyp-none (Hypnosis, no berry), plus `hyp-rest` (Chansey asleep from Hypnosis cannot be re-hit; not built).
usage: makeLabs.py [seeds.json]  ({"<lab name>": seed}; default 1)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, move, item=0, fast=False):
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


DUN, CHA = 206, 113
HYP, SPW, TOSS = 95, 79, 69
CHESTO, LUM = 134, 141
KINDS = {"hyp-chesto": (HYP, CHESTO), "hyp-lum": (HYP, LUM), "spw-chesto": (SPW, CHESTO), "spw-lum": (SPW, LUM), "hyp-none": (HYP, 0)}
seeds = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
for kind, (move, berry) in KINDS.items():
    for foe_attacks in (False, True):
        for scene in ("on", "off"):
            lname = f"{kind}-f" if foe_attacks else kind
            name = f"hyp1-{lname}-{scene}"
            attacker, tank = mon(DUN, move, fast=True), mon(CHA, TOSS, berry)
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = seeds.get(f"hyp1-{lname}", seeds.get(name, 1))
            sides = ("opponent", "player") if foe_attacks else ("player", "opponent")
            lab["overrides"] = {"parties": {sides[0]: [attacker] * 3, sides[1]: [tank] * 3}}
            lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1300, "buttons": []}]}
            if (LAB / f"{name}.json").exists() and not seeds:
                continue
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
