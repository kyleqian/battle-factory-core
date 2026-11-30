#!/usr/bin/env python3
"""fcr1: faint-cry timing labs (t2k19 leads 1 / 2). From workspace/: python3 tools/integration/fcr1/makeLabs.py
Shedinja (HP 1) is the low-HP mon: lead 1 = Double-Edge / Take Down / Submission from Shedinja into a level-5 Rattata (recoil KOs the attacker, the hit KOs the target; plr = player attacks, foe = opponent attacks);
lead 2 = a confused Shedinja's self-hit KO (the foe Supersonic's the player's Shedinja / the player Supersonic's the foe's Shedinja). A taps every 40 frames after 420 idle, as rsx1."""
import copy, json, sys
BASE = "tools/battle-lab/rsx1-ex-player-on.json"
OUT = "tools/battle-lab"
base = json.load(open(BASE))
tmpl = base["overrides"]["parties"]["player"][0]
SHED = 303

def mon(species, level, moves):
    m = copy.deepcopy(tmpl); m["species"] = species; m["level"] = level; m["moves"] = moves
    return m

def seg(f, b): return {"frames": f, "buttons": b}
def taps(n=24): return [seg(2, ["A"]), seg(18, []), seg(2, ["A"]), seg(420, [])] + [s for _ in range(n) for s in (seg(2, ["A"]), seg(38, []))]

def lab(name, profile, player, opponent, seed=1, n=24):
    d = copy.deepcopy(base)
    d["profile"] = "battle-scene-on" if profile == "on" else "battle-scene-off"
    d["seed"] = seed
    d["overrides"]["parties"]["player"][0] = player
    d["overrides"]["parties"]["opponent"][0] = opponent
    d["trace"] = {"segments": taps(n)}
    json.dump(d, open(f"{OUT}/{name}.json", "w"), indent=1); open(f"{OUT}/{name}.json", "a").write("\n")

splash = 150
for scene in ("on", "off"):
    for tag, mv in (("de", 38), ("td", 36), ("sub", 66)):
        lab(f"fcr1-{tag}-plr-{scene}", scene, mon(SHED, 50, [mv] * 4), mon(19, 5, [splash] * 4))
        lab(f"fcr1-{tag}-foe-{scene}", scene, mon(19, 5, [splash] * 4), mon(SHED, 50, [mv] * 4))
if len(sys.argv) > 1:  # confusion: python3 makeLabs.py conf SEED...
    for s in sys.argv[2:]:
        for scene in ("on", "off"):
            lab(f"fcr1-conf-plr-s{s}-{scene}", scene, mon(SHED, 50, [splash] * 4), mon(19, 5, [48] * 4), seed=int(s), n=40)
            lab(f"fcr1-conf-foe-s{s}-{scene}", scene, mon(19, 5, [48, 48, 48, 48][:1] + [splash] * 3), mon(SHED, 50, [splash] * 4), seed=int(s), n=40)
