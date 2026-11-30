#!/usr/bin/env python3
"""sws1: ROM labs for a subbed attacker's STATUS bodies (dlk1 "Left" (a)). Usage (from workspace/): python3 tools/integration/sws1/makeLabs.py
Writes tools/battle-lab/sws1-*.json from jyx1-jynx-doll-player-on.json (same stage, Scene ON): the player Jynx Substitutes, then uses status moves at a Splash Onix (Toxic, Confuse Ray) or Snorlax (Thunder Wave)."""
import copy, json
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
# A: Substitute, Toxic (Onix: Snorlax has Immunity), Confuse Ray (slot order: RIGHT = slot 1, then DOWN = slot 3).
lab("sws1-jynx-toxic-confuse-player-on", mon(124, [164, 92, 150, 109], jynx), splash(95, onix), turn([], 750) + turn(["RIGHT"], 800) + turn(["DOWN"], 800))
# B: Substitute, Thunder Wave.
lab("sws1-jynx-thunderwave-player-on", mon(124, [164, 86, 150, 150], jynx), splash(143, onix), turn([], 750) + turn(["RIGHT"], 800))
# C: Substitute, Sing (55% accurate: vary the seed until the ROM's Sing hits).
for s in (305419898, 1, 2, 3):
    lab(f"sws1-jynx-sing-player-on" if s == 305419898 else f"sws1-jynx-sing-s{s}-player-on", mon(124, [164, 47, 150, 150], jynx), splash(143, onix), turn([], 750) + turn(["RIGHT"], 800), seed=s)
