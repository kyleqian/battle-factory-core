#!/usr/bin/env python3
"""dig5b labs (tools/battle-lab/dig5b-*-on.json), from dig5/mklabs.py: the player's locked Dig release behind the FOE's first action of the turn (T2J s3431 d19 / d1 shape).
Turn 1: the faster foe acts, the slower player charges Dig (menu); turn 2: no player menu, the foe acts first again, then the player's Dig release (its used print follows the foe's action chain).
dig5b-fs-dig: Slowpoke L100 [Dig] vs Rattata L50 Future Sight x4 (turn 2: "But it failed!"); dig5b-withdraw-dig: Withdraw x4, a self-targeting body with no BODY_LEAD_RULE whose stat tail is short (the placeholder cover stays);
dig5b-bp-dig: the foe's Baton Pass x4 (T2J s3431 d1); dig5b-sboost-dig: dig5-rain-digslow's shape with Yanma's Speed Boost tail ending the foe-locked turn.
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


def turn(wait, slot=0):
    seg = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
    for b in ["UP", "LEFT"] + (["RIGHT"] if slot == 1 else []):
        seg += [{"frames": 2, "buttons": [b]}, {"frames": 10, "buttons": []}]
    return seg + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]


RATTATA, SLOWPOKE, YANMA = 19, 79, 193
DIG, FUTURE_SIGHT, WITHDRAW, BATON_PASS, HARDEN = 91, 248, 110, 226, 106
S = {
    "dig5b-fs-dig": (SLOWPOKE, 100, [DIG], RATTATA, 50, [FUTURE_SIGHT]),
    "dig5b-withdraw-dig": (SLOWPOKE, 100, [DIG], RATTATA, 50, [WITHDRAW]),
    "dig5b-bp-dig": (SLOWPOKE, 100, [DIG], RATTATA, 50, [BATON_PASS]),
    # the dig5 shape (foe locked on turn 2, its Dig release) with Yanma's Speed Boost as the turn-2 tail instead of the rain tick: turns Harden / Dig / (locked)
    "dig5b-sboost-dig": (SLOWPOKE, 100, [HARDEN, DIG], YANMA, 50, [DIG]),
}
SLOTS = {"dig5b-sboost-dig": (0, 1, 1)}
for name in sys.argv[1:] or list(S):
    ps, pl, pm, fs, fl, fm = S[name]
    lab = json.loads(json.dumps(base_on))
    lab["profile"] = "battle-scene-on"
    lab["overrides"]["parties"] = {"player": [mon(ps, pl, pm)] * 3, "opponent": [mon(fs, fl, fm)] * 3}
    lab["trace"]["segments"] = [s for slot in SLOTS.get(name, (0, 0)) for s in turn(2400, slot)]
    json.dump(lab, open(LAB / f"{name}-on.json", "w"))
    print(f"{name}-on")
