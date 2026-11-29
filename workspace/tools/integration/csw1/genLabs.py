#!/usr/bin/env python3
"""csw1: first action after a switch-in cry (ISSUES #219 T2 corpora "first move body after a cry@switch-in") labs into tools/battle-lab/ (run from workspace/).
Names (each -on / -off):
  csw1-aif: foe AI switch (Perish Song count 1, asr1's trigger); the player's turn-4 Earthquake hits the switched-in foe.
  csw1-ffo: foe faint replacement (turn-1 Seismic Toss KOs a Rattata lead); the player's turn-2 Earthquake hits the replacement.
  csw1-pvs: player voluntary switch; the foe's Earthquake is the first action after the player's cry.
  csw1-pfr: player forced replacement after a faint (foe Earthquake KOs the lead); turn 2 the foe's Earthquake is first."""
import json, copy, sys
BASE = json.load(open("tools/battle-lab/wsh1-wish-on.json"))
IVS = dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31)
EVS = dict(hp=0, attack=0, defense=0, speed=0, spAttack=0, spDefense=0)
def mon(species, level, moves):
    moves = (list(moves) * 4)[:4] if len(moves) < 4 else list(moves)
    return dict(species=species, level=level, nature=0, ivs=IVS, evs=EVS, moves=moves, ppUps=[0, 0, 0, 0], item=0, abilitySlot=0)
RATTATA, CHANSEY, SNORLAX = 19, 113, 143
SPLASH, SEISMIC, EARTHQUAKE, PERISH = 150, 69, 89, 195
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
def finish(d, scene, pp, po, segments):
    d = copy.deepcopy(d); d["profile"] = "battle-scene-" + scene
    d["overrides"] = {"parties": {"player": pp, "opponent": po}}
    d["trace"] = {"segments": segments}
    return d
turn = lambda wait, *nav: [seg(2, "A"), seg(18)] + [x for b in nav for x in (seg(2, b), seg(10))] + [seg(2, "A"), seg(wait)]
switch = lambda wait: [seg(2, "DOWN"), seg(38), seg(2, "A"), seg(118), seg(2, "RIGHT"), seg(38), seg(2, "A"), seg(38), seg(2, "A"), seg(wait)]
labs = {}
MOVES = {"": EARTHQUAKE, "-bs": 34, "-sb": 188, "-st": 69}
for scene, (tag, EARTHQUAKE) in ((sc, t) for sc in ("on", "off") for t in MOVES.items()):
    pp = [mon(SNORLAX, 50, [PERISH, SPLASH, SPLASH, EARTHQUAKE]), mon(RATTATA, 50, [SPLASH]), mon(RATTATA, 50, [SPLASH])]
    po = [mon(CHANSEY, 50, [SPLASH]), mon(CHANSEY, 50, [SPLASH]), mon(CHANSEY, 50, [SPLASH])]
    labs[f"csw1-aif{tag}-{scene}"] = finish(BASE, scene, pp, po, turn(1500) + turn(1300, "DOWN") + turn(1300) + turn(2000, "RIGHT"))
    pp = [mon(SNORLAX, 50, [SEISMIC, SPLASH, SPLASH, EARTHQUAKE]), mon(RATTATA, 50, [SPLASH]), mon(RATTATA, 50, [SPLASH])]
    po = [mon(RATTATA, 5, [SPLASH]), mon(CHANSEY, 50, [SPLASH]), mon(CHANSEY, 50, [SPLASH])]
    labs[f"csw1-ffo{tag}-{scene}"] = finish(BASE, scene, pp, po, turn(500) + [seg(2, "A"), seg(1500)] + turn(2000, "DOWN", "RIGHT"))
    pp = [mon(RATTATA, 50, [SPLASH]), mon(SNORLAX, 50, [SPLASH]), mon(RATTATA, 50, [SPLASH])]
    po = [mon(CHANSEY, 50, [EARTHQUAKE]), mon(CHANSEY, 50, [EARTHQUAKE]), mon(CHANSEY, 50, [EARTHQUAKE])]
    labs[f"csw1-pvs{tag}-{scene}"] = finish(BASE, scene, pp, po, switch(2000))
    pp = [mon(RATTATA, 5, [SPLASH]), mon(SNORLAX, 50, [SPLASH]), mon(RATTATA, 50, [SPLASH])]
    po = [mon(CHANSEY, 50, [EARTHQUAKE]), mon(CHANSEY, 50, [EARTHQUAKE]), mon(CHANSEY, 50, [EARTHQUAKE])]
    labs[f"csw1-pfr{tag}-{scene}"] = finish(BASE, scene, pp, po, turn(500) + [seg(2, "A"), seg(400), seg(2, "DOWN"), seg(20), seg(2, "A"), seg(38), seg(2, "A"), seg(1500)] + turn(2000))
for n, d in labs.items():
    json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
print("\n".join(labs))
