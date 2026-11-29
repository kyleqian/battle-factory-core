#!/usr/bin/env python3
"""eti2: ROM labs for the end-turn poison / burn tick after a weather tick (T2V s5090 gen:148 -6 after gen:127 = SE_M_RAIN_DANCE) and the Leech Seed drain labs.
Rattata Lv50 vs Rattata Lv50 (252 Speed EVs on the fast side), four turns, turn 1 casts, turns 2 - 4 the player Hardens (RIGHT = move 2).
usage: makeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}
FUTURE_SIGHT, LEECH_SEED, TOXIC, HARDEN, WILL_O_WISP, RAIN_DANCE, SUNNY_DAY, TACKLE, CONFUSE_RAY, SCRATCH = 248, 73, 92, 106, 261, 240, 241, 33, 109, 10
PERSIM = 140


def mon(species, level, moves, fast, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": dict(EV, speed=252) if fast else EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (player moves, foe moves, player fast, turns [slot per turn], player item, foe item)
S = {
    # rain (player's Rain Dance, turn 1) then the player's Toxic tick (the foe's Toxic lands turn 1)
    "rain-psn-pl": ([RAIN_DANCE, HARDEN], [TOXIC], True, [0, 1, 1, 1], 0, 0),
    # rain (foe's Rain Dance) then the foe's tick (player's Toxic)
    "rain-psn-fo": ([TOXIC, HARDEN], [RAIN_DANCE], True, [0, 1, 1, 1], 0, 0),
    "rain-brn-pl": ([RAIN_DANCE, HARDEN], [WILL_O_WISP], True, [0, 1, 1, 1], 0, 0),
    "rain-brn-fo": ([WILL_O_WISP, HARDEN], [RAIN_DANCE], True, [0, 1, 1, 1], 0, 0),
    # sun (SunlightContinues, a general animation of its own SE) then the tick
    # Future Sight cast (turn 1) and landing (end of turn 3) next to a poison tick
    "fs-psn-pl": ([FUTURE_SIGHT, HARDEN], [TOXIC], True, [0, 1, 1, 1], 0, 0),
    "fs-psn-fo": ([TOXIC, HARDEN], [FUTURE_SIGHT], True, [0, 1, 1, 1], 0, 0),
    # Confuse Ray + the foe's Persim Berry cure, then the Leech Seed drain (T2U s2058 d2): the foe seeds the player (A) / the player seeded the foe on turn 1 (B)
    "cr-berry-seed": ([CONFUSE_RAY, HARDEN], [LEECH_SEED], True, [0, 1, 1, 1], 0, PERSIM),
    "cr-berry-drain": ([LEECH_SEED, CONFUSE_RAY], [HARDEN], True, [0, 1, 1, 1], 0, PERSIM),
    # the seeded foe's drain after a plain hit (no other end-turn row)
    "hit-drain-pl": ([LEECH_SEED, TACKLE], [HARDEN], True, [0, 1, 1, 1], 0, 0),
    # eti1's tick-then-drain (td) / drain-then-tick (dt) shapes with a burn (Will-O-Wisp) in place of the poison
    "brn-td-pf": ([LEECH_SEED, HARDEN], [WILL_O_WISP], True, [0, 1, 1, 1], 0, 0),
    "brn-td-ff": ([WILL_O_WISP, HARDEN], [LEECH_SEED], False, [0, 1, 1, 1], 0, 0),
    "brn-dt-pf": ([WILL_O_WISP, HARDEN], [LEECH_SEED], True, [0, 1, 1, 1], 0, 0),
    "brn-dt-ff": ([LEECH_SEED, HARDEN], [WILL_O_WISP], False, [0, 1, 1, 1], 0, 0),
    "sun-psn-pl": ([SUNNY_DAY, HARDEN], [TOXIC], True, [0, 1, 1, 1], 0, 0),
}
want = sys.argv[1:] or list(S)
for name in want:
    pm, fm, pfast, turns, pitem, fitem = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": [mon(19, 50, pm, pfast, pitem)] * 3, "opponent": [mon(19, 50, fm, not pfast, fitem)] * 3}
        seg = []
        for slot in turns:
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1450, "buttons": []}]
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"eti2-{name}-{scene}.json", "w"))
    print("eti2-" + name)
