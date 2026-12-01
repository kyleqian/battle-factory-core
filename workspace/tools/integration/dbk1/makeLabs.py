#!/usr/bin/env python3
"""dbk1: Destiny Bond KO faint-cry labs (t2k20 lead 2) and Mirror Coat / Counter KO labs (lead 7). From workspace/: python3 tools/integration/dbk1/makeLabs.py
A fast Destiny Bond user (move 194 x4) goes first and the slower Slowbro (80, L50) KOs it with Surf (57): se = Arcanine (59, L50; Surf is super effective, so the "super effective" print comes before the Destiny Bond message), ef = Ninjask (302, L15; plain effective).
plr = the player has Destiny Bond, foe = the opponent has. A taps every 40 frames after 420 idle, as fcr1."""
import copy, json, sys
BASE = "tools/battle-lab/rsx1-ex-player-on.json"
OUT = "tools/battle-lab"
base = json.load(open(BASE))
tmpl = base["overrides"]["parties"]["player"][0]
def mon(species, level, moves, item=0):
    m = copy.deepcopy(tmpl); m["species"] = species; m["level"] = level; m["moves"] = moves; m["item"] = item
    return m
def seg(f, b): return {"frames": f, "buttons": b}
def taps(n): return [seg(2, ["A"]), seg(18, []), seg(2, ["A"]), seg(420, [])] + [s for _ in range(n) for s in (seg(2, ["A"]), seg(38, []))]
def lab(name, profile, player, opponent, seed=1, n=44):
    d = copy.deepcopy(base)
    d["profile"] = "battle-scene-on" if profile == "on" else "battle-scene-off"
    d["seed"] = seed
    d["overrides"]["parties"]["player"][0] = player
    d["overrides"]["parties"]["opponent"][0] = opponent
    d["trace"] = {"segments": taps(n)}
    json.dump(d, open(f"{OUT}/{name}.json", "w"), indent=1); open(f"{OUT}/{name}.json", "a").write("\n")
SLOWBRO = 80
USERS = {"se": (59, 50), "ef": (302, 15)}
for scene in ("on", "off"):
    for tag, (sp, lv) in USERS.items():
        lab(f"dbk1-db-{tag}-plr-{scene}", scene, mon(sp, lv, [194] * 4), mon(SLOWBRO, 50, [57] * 4))
        lab(f"dbk1-db-{tag}-foe-{scene}", scene, mon(SLOWBRO, 50, [57] * 4), mon(sp, lv, [194] * 4))
# lead 7: a Mirror Coat KO. The faster Abra (63, L50) hits Wobbuffet (202, Mirror Coat x4) with Surf first; the returned 2x damage KOs Abra (HP ~100 vs ~140).
for scene in ("on", "off"):
    lab(f"dbk1-mc-plr-{scene}", scene, mon(202, 50, [243] * 4), mon(63, 50, [57] * 4))
    lab(f"dbk1-mc-foe-{scene}", scene, mon(63, 50, [57] * 4), mon(202, 50, [243] * 4))
