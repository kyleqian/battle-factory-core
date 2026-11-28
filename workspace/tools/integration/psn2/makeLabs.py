#!/usr/bin/env python3
"""psn2: poison secondary labs tools/battle-lab/psn2-<kind>-<scene>.json (ldl1's three Scene ON poison terms, ISSUES #219).
A level-50 Serene Grace attacker (Dunsparce / Chansey) uses the poison move once on the tank; the attacker has 252 Speed EVs (acts first, so the tank's Seismic Toss is the action after the poison); the tank answers with Seismic Toss. kind:
  sludge-neutral  Dunsparce Sludge Bomb -> Chansey (neutral, no effectiveness message)
  sludge-se       Dunsparce Sludge Bomb -> Tangela (super effective message)
  fang-neutral    Dunsparce Poison Fang -> Chansey (Toxic secondary)
  point           Chansey Mega Punch -> Nidorina (Poison Point, contact, neutral; Tackle, Pound, Scratch and Strength have no live body adapter)
  point-eff       Chansey Cross Chop -> Nidorina (Poison Point, 'not very effective' message first)
  pecha / lum     sludge-neutral with the Chansey holding a Pecha (135) / Lum (141) Berry
  fang-pecha      fang-neutral with Pecha
`seed` is the ROM lab seed; seekPsn.py searches one that lands the status on the target.
usage: makeLabs.py [seeds.json]   ({"<lab name>": seed}; default 1)"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base = json.load(open(LAB / "etp1-willowisp-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, move, item=0, slot=0, fast=False):
    return {"species": species, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


DUN, CHA, TAN, NID = 206, 113, 114, 30
SLUDGE, FANG, MEGAPUNCH, CROSSCHOP, TOSS = 188, 305, 5, 238, 69
KINDS = {
    "sludge-neutral": (mon(DUN, SLUDGE, fast=True), mon(CHA, TOSS)),
    "sludge-se": (mon(DUN, SLUDGE, fast=True), mon(TAN, TOSS)),
    "fang-neutral": (mon(DUN, FANG, fast=True), mon(CHA, TOSS)),
    "point": (mon(CHA, MEGAPUNCH, fast=True), mon(NID, TOSS)),
    "point-eff": (mon(CHA, CROSSCHOP, fast=True), mon(NID, TOSS)),
    "pecha": (mon(DUN, SLUDGE, fast=True), mon(CHA, TOSS, 135)),
    "lum": (mon(DUN, SLUDGE, fast=True), mon(CHA, TOSS, 141)),
    "fang-pecha": (mon(DUN, FANG, fast=True), mon(CHA, TOSS, 135)),
}
seeds = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
for kind, (attacker, tank) in KINDS.items():
    for scene in ("on", "off"):
        name = f"psn2-{kind}-{scene}"
        lab = dict(base)
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seeds.get(f"psn2-{kind}", seeds.get(name, 1))
        lab["overrides"] = {"parties": {"player": [attacker] * 3, "opponent": [tank] * 3}}
        lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]}
        (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
        print(name)
