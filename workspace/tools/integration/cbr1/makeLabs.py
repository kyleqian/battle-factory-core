#!/usr/bin/env python3
"""cbr1: cure-berry-after-a-status-application-move labs tools/battle-lab/cbr1-<kind>-<scene>.json (T2T s6096 d7 / T2U s2142 d4 shape: the SE 152 / 228 / 102 chain after `BattleScript_UpdateEffectStatusIconRet`).
A level-50 Serene Grace Dunsparce (252 Speed EVs, acts first) uses one status-application move on a Chansey tank that holds the cure berry; the tank answers with Seismic Toss. Kinds:
  bslam-cheri / bslam-lum   Body Slam (30% x2 paralysis) -> Chansey + Cheri / Lum        (the player attacks, the foe holds the berry)
  flame-rawst / flame-lum   Flamethrower (10% x2 burn) -> Chansey + Rawst / Lum
  tw-cheri / tw-lum         Thunder Wave (primary paralysis) -> Chansey + Cheri / Lum
  tox-pecha / tox-lum / wow-rawst   Toxic -> Chansey + Pecha / Lum, Will-O-Wisp -> Chansey + Rawst (primary status moves)
  <kind>-f                  the same with the sides swapped (the foe attacks, the player's Chansey holds the berry)
`seed` is the ROM lab seed; seekSeed.py searches one that lands the status. usage: makeLabs.py [seeds.json]  ({"<lab name>": seed}; default 1)"""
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
BSLAM, FLAME, TWAVE, TOSS, TOXIC, WOW = 34, 53, 86, 69, 92, 261
CHERI, PECHA, RAWST, LUM = 133, 135, 136, 141
KINDS = {
    "bslam-cheri": (BSLAM, CHERI), "bslam-lum": (BSLAM, LUM),
    "flame-rawst": (FLAME, RAWST), "flame-lum": (FLAME, LUM),
    "tw-cheri": (TWAVE, CHERI), "tw-lum": (TWAVE, LUM),
    "tox-pecha": (TOXIC, PECHA), "wow-rawst": (WOW, RAWST), "tox-lum": (TOXIC, LUM),
}
seeds = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
for kind, (move, berry) in KINDS.items():
    for foe_attacks in (False, True):
        for scene in ("on", "off"):
            lname = f"{kind}-f" if foe_attacks else kind
            name = f"cbr1-{lname}-{scene}"
            attacker, tank = mon(DUN, move, fast=True), mon(CHA, TOSS, berry)
            lab = dict(base)
            lab["profile"] = f"battle-scene-{scene}"
            lab["seed"] = seeds.get(f"cbr1-{lname}", seeds.get(name, 1))
            sides = ("opponent", "player") if foe_attacks else ("player", "opponent")
            lab["overrides"] = {"parties": {sides[0]: [attacker] * 3, sides[1]: [tank] * 3}}
            lab["trace"] = {"segments": [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1300, "buttons": []}]}
            if (LAB / f"{name}.json").exists() and not seeds:
                continue  # keep the searched seeds; pass a seeds.json to rewrite
            (LAB / f"{name}.json").write_text(json.dumps(lab) + "\n")
            print(name)
