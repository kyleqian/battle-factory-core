#!/usr/bin/env python3
"""lfh1: ROM labs for the end-turn Leftovers heal after a hit-SE action / a Truant print (tools/battle-lab/lfh1-*-{on,off}.json).
From wtl1-rain-player-on.json like ark1MakeLabs.py. Per scenario: player (species, level, moves, item), foe (same), slot per turn (0 / 1 = the move cursor), optional ROM seed.
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, fast=False):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


LEFTOVERS = 200
# name: (player species, level, moves, item, foe species, level, moves, item, slot per turn)
S = {
    # Onix (rock / ground: immune) holds Leftovers; the player's Tackle chips it, Sandstorm turn 2, then the sand hits the Rattata and Onix's Leftovers heals (the heal follows the OTHER battler's SE 13 hit)
    "sandother": (19, 50, [44, 201], 0, 95, 50, [111], LEFTOVERS, [0, 1, 0, 0]),
    # the player's Rattata holds Leftovers: the sand hits it, then its own heal (the foe's Defense Curl hurts nobody)
    "sandself": (19, 50, [201], LEFTOVERS, 95, 50, [111], 0, [0, 0, 0]),
    # Truant Slakoth (364; lfh1 used 287, which is not Slakoth) holds Leftovers: the foe's Dragon Rage chips it, turn 1 Dragon Rage (the lead's truantCounter is 0), turn 2 loafing around, then the end-turn heal after the print
    "truant": (364, 50, [82], LEFTOVERS, 19, 50, [82], 0, [0, 0, 0]),
    # trt1: the faster Slaking (366) holds Leftovers: it acts first, loafs first on turn 2, the foe's Dragon Rage lands after the print
    "truantfast": (366, 50, [82], LEFTOVERS, 19, 50, [82], 0, [0, 0, 0]),
    # trt1: the foe is the Truant Slakoth with Leftovers (slower than the player's Rattata)
    "truantfoe": (19, 50, [82], 0, 364, 50, [82], LEFTOVERS, [0, 0, 0]),
    # trt1: s5281 d45 / d49 / d57 / d63 shape: the faster mon's Dream Eater fails ("It wasn't affected"), then the slower Truant Slakoth (Leftovers) loafs on turn 2 and the end-turn heal follows the print
    "truantde": (19, 50, [82, 138], 0, 364, 50, [82], LEFTOVERS, [0, 1, 1]),
    "truantdeself": (364, 50, [82], LEFTOVERS, 19, 50, [138], 0, [0, 0, 0]),
    # trt1: the foe is the faster Slaking with Leftovers (acts first, loafs first on turn 2)
    "truantfoefast": (19, 50, [82], 0, 366, 50, [82], LEFTOVERS, [0, 0, 0]),
    # confusion: the faster player's Rattata confuses the foe (Confuse Ray, then Dragon Rage), the foe's Leftovers heals after its own last-acting self-hit
    "confself": (19, 50, [109, 82], 0, 95, 50, [82], LEFTOVERS, [0, 1, 1, 1]),
}
FAST = {"confself"}  # the player outspeeds the foe, so the confused foe's self-hit is the turn's last hit
want = sys.argv[1:] or list(S)
for name in want:
    us, ul, um, ui, ts, tl, tm, ti, slots = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(us, ul, um, ui, name in FAST)] * 3, "opponent": [mon(ts, tl, tm, ti)] * 3}
        seg = []
        for slot in slots:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"lfh1-{name}-{scene}.json", "w"))
    print("lfh1-" + name)
