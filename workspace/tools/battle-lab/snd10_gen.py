#!/usr/bin/env python3
"""snd10 lab generator: tools/battle-lab/snd10-<name>-s<seed>.json. The snd9 locked Solar Beam handoff (player Venusaur charges Solar Beam on battle turn 1 vs a slower Snorlax (so the release follows the end-of-turn handoff directly), challenge 4 battle 0 so the AI mask is on, Scene ON/OFF via labCompare --scene both)
with the foe holding FOUR DISTINCT moves (the corpus sets always do), one slot varied at a time against the fixed base set [Splash, Double Team, Harden, Growl].
name = base | <slot><letter>: slot 0-3 replaced by the letter's move (MOVES below). usage: snd10_gen.py SEED NAME... (writes into --out DIR, default this directory)."""
import json, os, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from snd9_gen import build  # noqa: E402

BASE = [150, 104, 106, 45]
MOVES = {"p": 182, "t": 92, "c": 109, "r": 156, "w": 86, "m": 243, "s": 150, "d": 104, "h": 106, "g": 45, "l": 39, "e": 43, "a": 28, "k": 108, "u": 110, "i": 111, "y": 133, "n": 47, "x": 14, "f": 113, "q": 164, "z": 14, "o": 105, "b": 261, "D": 33, "E": 52, "L": 73, "S": 79, "F": 10, "G": 1, "H": 55, "I": 84, "J": 40, "K": 17, "M": 181, "N": 94, "O": 189, "P": 71, "Q": 58, "R": 53, "T": 98, "U": 22}


def foe_moves(name):
    if name == "base":
        return list(BASE)
    ms = list(BASE)
    for i in range(0, len(name), 2):  # name = pairs of slot digit + move letter
        ms[int(name[i])] = MOVES[name[i + 1]]
    return ms


def lab(name, seed, scene="on"):
    d = build("s1s", scene, seed)
    d["overrides"]["parties"]["opponent"][0]["moves"] = foe_moves(name)
    return d


if __name__ == "__main__":
    args = sys.argv[1:]
    out = os.path.dirname(os.path.abspath(__file__))
    if args[0] == "--out":
        out, args = args[1], args[2:]
    seed = int(args[0])
    for name in args[1:]:
        with open(os.path.join(out, f"snd10-{name}-s{seed}.json"), "w") as f:
            json.dump(lab(name, seed), f, separators=(",", ":"))
