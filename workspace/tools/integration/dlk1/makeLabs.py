#!/usr/bin/env python3
"""dlk1: ROM labs for a subbed attacker's body SEs (jyx1 residual). Usage (from workspace/): python3 tools/integration/dlk1/makeLabs.py
Writes tools/battle-lab/dlk1-*.json from jyx1-jynx-doll-player-on.json (same stage, Scene ON)."""
import copy, json, os
BASE = "tools/battle-lab/jyx1-jynx-doll-player-on.json"
OUT = "tools/battle-lab"
base = json.load(open(BASE))

def mon(species, moves, tmpl):
    m = copy.deepcopy(tmpl)
    m["species"] = species
    m["moves"] = moves
    return m

jynx = base["overrides"]["parties"]["player"][0]
onix = base["overrides"]["parties"]["opponent"][0]

def seg(frames, buttons):
    return {"frames": frames, "buttons": buttons}

def turn(buttons, wait):
    return [seg(2, ["A"]), seg(30, [])] + sum(([seg(2, [b]), seg(30, [])] for b in buttons), []) + [seg(2, ["A"]), seg(wait, [])]

def lab(name, player, opponent, trace, seed=305419898):
    d = copy.deepcopy(base)
    d["seed"] = seed
    d["overrides"]["parties"]["player"][0] = player
    d["overrides"]["parties"]["opponent"][0] = opponent
    d["trace"] = {"segments": trace}
    json.dump(d, open(f"{OUT}/{name}.json", "w"), indent=1)
    open(f"{OUT}/{name}.json", "a").write("\n")

splash = lambda sp, tmpl: mon(sp, [150, 150, 150, 150], tmpl)
# A: the foe Jynx stands behind its own Substitute (the corpus T2W s2440 shape) and uses Lovely Kiss / Dream Eater on a Splash player.
foe = mon(124, [164, 142, 138, 150], jynx)
trace = turn([], 800) * 6
lab("dlk1-foe-jynx-doll-on", splash(95, onix), foe, trace)
# B: the player Jynx behind a Substitute with three more swap-cell bodies (Psychic, Thunderbolt, Ice Beam) against a Splash Snorlax.
pj = mon(124, [164, 94, 58, 85], jynx)
lab("dlk1-jynx-bodies-player-on", pj, splash(143, onix), turn([], 750) + turn(["RIGHT"], 800) + turn(["DOWN"], 800) + turn(["LEFT"], 800))
