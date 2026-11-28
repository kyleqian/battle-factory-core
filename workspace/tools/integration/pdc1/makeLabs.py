#!/usr/bin/env python3
"""pdc1: the foe's locked Rampage continuation, then the player's action (T2V s4941 d12: ROM gap 17 rows MoveEnd -> EffectRollout, engine 3).
foe = Rattata L100 (fast) with Petal Dance (80) / Thrash (37) / Outrage (200); the player = Snorlax L100 (slow) with Rollout (205) or Dragon Rage (82, the A press every 30 frames).
Controls: pdc1-dr-ro = the foe uses Dragon Rage (ordinary action), the player locks Rollout; pdc1-pdfirst-dr = the player is fast (Rattata) with Dragon Rage, the foe (Snorlax) locks Petal Dance.
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


RAT, SNO = (19, 100), (143, 100)
# name: (player mon, player move, foe mon, foe move)
LABS = {
    "pdc1-pd-ro": (SNO, 205, RAT, 80),
    "pdc1-pd-dr": (SNO, 82, RAT, 80),
    "pdc1-th-ro": (SNO, 205, RAT, 37),
    "pdc1-ou-ro": (SNO, 205, RAT, 200),
    "pdc1-dr-ro": (SNO, 205, RAT, 82),
    "pdc1-pdfirst-dr": (RAT, 82, SNO, 80),
    "pdc1-pdfirst-ro": (RAT, 205, SNO, 80),
}
want = sys.argv[1:]
for name, (pm, pmv, fm, fmv) in LABS.items():
    if want and name not in want:
        continue
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        pmon, fmon = mon(pm[0], pm[1], [pmv]), mon(fm[0], fm[1], [fmv])
        lab["overrides"]["parties"] = {"player": [pmon] * 3, "opponent": [fmon] * 3}
        lab["trace"]["segments"] = [s for _ in range(60) for s in ({"frames": 2, "buttons": ["A"]}, {"frames": 28, "buttons": []})]
        json.dump(lab, open(LAB / f"{name}-{scene}.json", "w"))
    print(name)
