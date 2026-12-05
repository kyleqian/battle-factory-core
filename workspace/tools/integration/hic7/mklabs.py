#!/usr/bin/env python3
"""hic7 labs (tools/battle-lab/hic7-*-{on,off}.json), from bcm1-bounce-leftovers-plr-on.json.
fpbounce: player Rattata + Leftovers [Belly Drum, Bounce] vs foe Focus Punch x4. Turn 1 Belly Drum (the foe's Focus Punch hits and chips the player), turn 2 Bounce charge (the foe's
Focus Punch set-up, then it misses), the end-turn Leftovers heal (no HELD_ITEM_EFFECT animation while airborne), turn 3 = Bounce's second turn (the foe's next Focus Punch set-up).
sleep-/recoil-/hit-{foe,plr}: one turn from wtl1-rain-player-on.json; the faster Rattata Seismic Tosses the slower Leftovers holder, who then casts Hypnosis (sleep icon) / Double-Edge / Struggle (recoil print); miss-{a..d}: the faster Dynamic Punch (50%) may miss, then the holder's Struggle (the trace is delayed to vary the ROM roll), and the end-turn heal follows its MoveEnd.
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "bcm1-bounce-leftovers-plr-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, speed=0, slot=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": {**EV, "speed": speed}, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


LEFTOVERS, BELLY_DRUM, BOUNCE, FOCUS_PUNCH = 200, 187, 340, 264
S = {
    "fpbounce": dict(player=[mon(143, 50, [BELLY_DRUM, BOUNCE], LEFTOVERS)] * 3, opp=[mon(19, 50, [FOCUS_PUNCH])] * 3),
}
base_wtl = json.load(open(LAB / "wtl1-rain-player-on.json"))
HYPNOSIS, DOUBLE_EDGE, STRUGGLE, SEISMIC_TOSS = 95, 38, 165, 69
FAST = mon(19, 50, [SEISMIC_TOSS], 0, 252)
for kind, holder in (("sleep", mon(19, 50, [HYPNOSIS], LEFTOVERS)), ("recoil", mon(19, 50, [DOUBLE_EDGE], LEFTOVERS)), ("strug", mon(19, 50, [STRUGGLE], LEFTOVERS))):
    S[kind + "-plr"] = dict(player=[holder] * 3, opp=[FAST] * 3, wtl=True)
    S[kind + "-foe"] = dict(player=[FAST] * 3, opp=[holder] * 3, wtl=True)
DYNAMIC_PUNCH = 223
for n, move in (("a", DYNAMIC_PUNCH), ("b", 12), ("c", 90), ("d", 329), ("e", 32), ("f", 38)):
    S["miss-" + n] = dict(player=[mon(19, 50, [move], 0, 252)] * 3, opp=[mon(19, 50, [STRUGGLE], LEFTOVERS)] * 3, wtl=True)
S["bounce-foe"] = dict(player=[FAST] * 3, opp=[mon(19, 50, [340], LEFTOVERS)] * 3, wtl=True, turns=2)
S["bounce-plr"] = dict(player=[mon(19, 50, [340], LEFTOVERS)] * 3, opp=[FAST] * 3, wtl=True, turns=2)
SPORE, REFLECT = 147, 115
SLEEPWO_HOLDER = mon(113, 50, [REFLECT, SPORE], LEFTOVERS)
SLEEPWO_FAST = mon(19, 50, [SEISMIC_TOSS], 0, 252)
S["sleepwo-plr"] = dict(player=[SLEEPWO_HOLDER] * 3, opp=[SLEEPWO_FAST] * 3, wtl=True, turns=5, last_right=True)
want = sys.argv[1:] or list(S)
for name in want:
    s = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_wtl if s.get("wtl") else base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": s["player"], "opponent": s["opp"]}
        if s.get("wtl"):
            lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1700 if s.get("turns", 1) > 1 else 1500, "buttons": []}] * s.get("turns", 1)
        else:
          lab["trace"]["segments"] = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1700, "buttons": []},
                                    {"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 2600, "buttons": []}]
        if s.get("last_right"):
            seg = []
            for turn in range(s["turns"]):
                seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
                if turn == s["turns"] - 1:
                    seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
                seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100 if turn < s["turns"] - 1 else 1500, "buttons": []}]
            lab["trace"]["segments"] = seg
        if s.get("delay"):
            lab["trace"]["segments"].insert(0, {"frames": s["delay"], "buttons": []})
        json.dump(lab, open(LAB / f"hic7-{name}-{scene}.json", "w"))
    print("hic7-" + name)
