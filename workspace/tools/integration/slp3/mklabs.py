#!/usr/bin/env python3
"""slp3 labs (tools/battle-lab/slp3-*-{on,off}.json), built from hbt1-asleep-foe-on.json like slp2.
ywx: player (faster) Yawn, Sandstorm; the foe splashes: turn 2's end-turn Sandstorm tick is followed by BattleScript_YawnMakesAsleep (the T2L 1609 d21 shape: weather tick -> Yawn sleep).
ywy: a Golem player (sand-immune, slower than the Snorlax foe): the foe's tick is the only hit and the player's skipped iteration follows it (the seg127 receipt shape).
usage: mklabs.py NAME ROM_SEED [name seed ...]"""
import json, sys
base = json.load(open("tools/battle-lab/hbt1-asleep-foe-on.json"))
RESET = [{"frames": 2, "buttons": ["UP"]}, {"frames": 10, "buttons": []}, {"frames": 2, "buttons": ["LEFT"]}, {"frames": 10, "buttons": []}]
def press(slot, wait=1100):
    go = [{"frames": 2, "buttons": ["RIGHT" if slot == 1 else "DOWN"]}, {"frames": 10, "buttons": []}] if slot else []
    return [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}] + RESET + go + [{"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
FIRST = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
def mk(moves, slots, foe_moves=(49, 49, 49, 49), seed=1, tail=1900, foe_species=None, swap=None):
    def make(scene):
        d = json.loads(json.dumps(base)); d["profile"] = f"battle-scene-{scene}"; d["seed"] = seed
        for mon in d["overrides"]["parties"]["player"]:
            mon["moves"] = list(moves)
            if swap: mon["species"] = swap; mon["evs"]["speed"] = 0
        for mon in d["overrides"]["parties"]["opponent"]:
            mon["moves"] = list(foe_moves)
            if foe_species: mon["species"] = foe_species
            if swap: mon["evs"]["speed"] = 252
        d["trace"]["segments"] = FIRST + sum((press(s, 1100 if i < len(slots) - 1 else tail) for i, s in enumerate(slots)), [])
        return d
    return make
LABS = {"ywx": mk([281, 201, 150, 150], [1]),
        "ywy": mk([281, 201, 150, 150], [1], swap=76)}
args = sys.argv[1:]
for name, make in LABS.items():
    if args and name not in args: continue
    for scene in ("on", "off"):
        out = f"tools/battle-lab/slp3-{name}-{scene}.json"
        json.dump(make(scene), open(out, "w")); print(out)
