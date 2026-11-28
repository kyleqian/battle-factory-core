#!/usr/bin/env python3
"""t2k16: ROM labs for the Shell Bell held-item chain (SE 152 x3, 228, 102) after a script segment that ends in an effect message (recoil, T2 / T2X / T2Y / T2Z / T2W / T2V: engine -3 early) and after Mirror Coat (T2X s4774 d4 / d12, T2V s3878 d6: engine -7 early) (tools/battle-lab/t2k16-*-{on,off}.json).
From wtl1-rain-player-on.json like t2k15/makeLabs.py; the player's mon has 252 Speed EVs. Per scenario: player (species, level, moves, item), foe (same), slot per turn.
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


SHELL_BELL, TACKLE, DOUBLE_EDGE, HARDEN, MIRROR_COAT, DRAGON_CLAW = 219, 33, 38, 106, 243, 337
STRENGTH, GIGA_DRAIN = 70, 202
TAUROS, SNORLAX = 128, 143
# name: (player species, level, moves, item, foe species, level, moves, item, slot per turn)
S = {
    # recoil then Shell Bell heal (the engine's item chain starts 3 rows early after the recoil message)
    "recoil": (TAUROS, 50, [DOUBLE_EDGE], SHELL_BELL, SNORLAX, 50, [HARDEN], 0, [0, 0, 0]),
    # the player hits first (special Dragon Claw), the foe's Shell Bell Mirror Coat reflects it
    "mirror": (SNORLAX, 50, [DRAGON_CLAW], 0, SNORLAX, 50, [MIRROR_COAT], SHELL_BELL, [0, 0, 0]),
    # control: the same without the item
    "mirrornone": (SNORLAX, 50, [DRAGON_CLAW], 0, SNORLAX, 50, [MIRROR_COAT], 0, [0, 0, 0]),
    # shb1: the foe (faster) hits first with Strength, so the player's Giga Drain + Shell Bell has hp to heal (drain message, then the bell chain); the player is not fast
    "drain": (SNORLAX, 50, [GIGA_DRAIN], SHELL_BELL, TAUROS, 50, [DOUBLE_EDGE], 0, [0], False),
}
want = sys.argv[1:] or list(S)
for name in want:
    us, ul, um, ui, ts, tl, tm, ti, slots, *fast = S[name]
    pfast = fast[0] if fast else True
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(us, ul, um, ui, pfast)] * 3, "opponent": [mon(ts, tl, tm, ti)] * 3}
        seg = []
        for slot in slots:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"t2k16-{name}-{scene}.json", "w"))
    print("t2k16-" + name)
