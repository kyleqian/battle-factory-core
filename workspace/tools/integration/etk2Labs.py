#!/usr/bin/env python3
"""etk2: labs for a win by an end-of-turn KO of the foe's last Pokemon (docs/etk2-end-turn-ko-win.md), both scenes -> tools/battle-lab/etk2-<case>-{on,off}.json.
The foe's three Pokemon are Shedinja L50 (HP 1, Bug/Ghost: immune to Seismic Toss, killed by any end-turn tick); the player's Rattata L50 presses slot 0 every turn.
Cases: sand (foe Sandstorm), psn (player Toxic), leech (player Leech Seed), ctl (control: player Seismic Toss vs three Rattata L12 = a direct-hit win).  usage: etk2Labs.py [case ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent / "battle-lab"
base = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
RATTATA, SHEDINJA = 19, 303
SPLASH, SEISMIC, LEECH, TOXIC, SANDSTORM = 150, 69, 73, 92, 201


def mon(species, level, move):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


def spam(n):
    return [{"frames": 2, "buttons": ["A"]}, {"frames": 16, "buttons": []}] * n


LONG = {"sand": 420}  # sandstorm kills one Shedinja per cast, so Scene ON needs more presses to reach the last one
CASES = {
    "sand": ([mon(RATTATA, 50, SPLASH)] * 3, [mon(SHEDINJA, 50, SANDSTORM)] * 3),
    "psn": ([mon(RATTATA, 50, TOXIC)] * 3, [mon(SHEDINJA, 50, SPLASH)] * 3),
    "leech": ([mon(RATTATA, 50, LEECH)] * 3, [mon(SHEDINJA, 50, SPLASH)] * 3),
    "ctl": ([mon(RATTATA, 50, SEISMIC)] * 3, [mon(RATTATA, 12, SPLASH)] * 3),
}
SEEDS = {"psn": 2, "leech": 2}  # lab seeds whose ROM accuracy rolls land every Toxic / Leech Seed on its first cast
for name in sys.argv[1:] or list(CASES):
    plr, foe = CASES[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": plr, "opponent": foe}
        lab["trace"]["segments"] = spam(LONG.get(name, 230))
        lab["seed"] = SEEDS.get(name, lab["seed"])
        json.dump(lab, open(LAB / f"etk2-{name}-{scene}.json", "w"))
    print("etk2-" + name)
