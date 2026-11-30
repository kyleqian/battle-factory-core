#!/usr/bin/env python3
"""hyp1 (b): Earthquake (89) + the attacker's Shell Bell (219) labs tools/battle-lab/hyp1-eqsb-<scene>.json (T2V s7770 d54 shape: BattleScript_DoHitAllWithUndergroundBonus -> ItemHealHP_Ret).
A slower Rattata L50 holding the bell uses Earthquake on a faster Rattata (252 Speed EVs) that opens with Seismic Toss, so the holder is damaged and the bell heals. `-f` = the sides swapped.
Kinds: eqsb (Earthquake + bell), eqsb-none (same, no bell). usage: makeEqLabs.py"""
import json
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(move, item=0, fast=False):
    return {"species": 19, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


for kind, bell in (("eqsb", 219), ("eqsb-none", 0)):
    for foe_holds in (False, True):
        for scene in ("on", "off"):
            lname = f"{kind}-f" if foe_holds else kind
            name = f"hyp1-{lname}-{scene}"
            holder, fast = mon(89, bell), mon(69, 0, fast=True)
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = 1
            sides = ("opponent", "player") if foe_holds else ("player", "opponent")
            lab["overrides"] = {"parties": {sides[0]: [holder] * 3, sides[1]: [fast] * 3}}
            lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1300, "buttons": []}]}
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
