#!/usr/bin/env python3
"""lfo1 (c): the foe's Toxic as the second mover after a different first action; one turn. Names lfo1-tx-<shape>-s<seed>-{on,off}; shapes: fe (player fast Focus Energy), de (player fast Double-Edge), sb (player fast Solar Beam charge, rsk1-toxsb without Lum), sbl (as sb, foe holds Leftovers), rw (Razor Wind charge), sk (Skull Bash charge), ff (foe fast: Toxic first, player Focus Energy).
usage: makeToxLabs.py shape seed [seed ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).resolve().parents[2] / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
FOCUS_ENERGY, DOUBLE_EDGE, SOLAR_BEAM, TOXIC, RATTATA, LEFTOVERS, RAZOR_WIND, SKULL_BASH = 116, 38, 76, 92, 19, 200, 13, 130
SHAPES = {"fe": (FOCUS_ENERGY, 0, True), "de": (DOUBLE_EDGE, 0, True), "sb": (SOLAR_BEAM, 0, True), "sbl": (SOLAR_BEAM, LEFTOVERS, True), "rw": (RAZOR_WIND, 0, True), "sk": (SKULL_BASH, 0, True), "ff": (FOCUS_ENERGY, 0, False)}


def mon(move, item, fast):
    return {"species": RATTATA, "level": 50, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


shape = sys.argv[1]
pm, foe_item, player_fast = SHAPES[shape]
for seed in (int(x) for x in sys.argv[2:]):
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["seed"] = seed
        lab["overrides"]["parties"] = {"player": [mon(pm, 0, player_fast)] * 3, "opponent": [mon(TOXIC, foe_item, not player_fast)] * 3}
        press = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}]
        lab["trace"]["segments"] = press + [{"frames": 1000, "buttons": []}]
        json.dump(lab, open(LAB / f"lfo1-tx-{shape}-s{seed}-{scene}.json", "w"))
    print(f"lfo1-tx-{shape}-s{seed}")
