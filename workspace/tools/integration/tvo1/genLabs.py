#!/usr/bin/env python3
"""tvo1: Sandstorm-ends-on-a-Wish-cast-turn labs (T2V s192 d13 OFF shape) into tools/battle-lab/ (run from workspace/).
Names (each -on / -off): tvo1-sep, tvo1-sept: the player Snorlax casts Wish on turn 5, the turn the 5-turn Sandstorm (cast turn 1) ends; the foe is a Chansey Harden tank.
  turn 1 Sandstorm, turns 2-4 Seismic Toss (sept: turn 2 Toxic), turn 5 Wish, turn 6 Seismic Toss (the Wish heals at the end of turn 6)."""
import json, copy
BASE = json.load(open("tools/battle-lab/wsh1-wish-on.json"))
IVS = dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31)
EVS = dict(hp=0, attack=0, defense=0, speed=0, spAttack=0, spDefense=0)
def mon(species, level, moves):
    moves = (list(moves) * 4)[:4] if len(moves) < 4 else list(moves)
    return dict(species=species, level=level, nature=0, ivs=IVS, evs=EVS, moves=moves, ppUps=[0, 0, 0, 0], item=0, abilitySlot=0)
RATTATA, CHANSEY, SNORLAX = 19, 113, 143
WISH, SEISMIC_TOSS, SANDSTORM, HARDEN, TOXIC = 273, 69, 201, 106, 92
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
def finish(d, scene, pp, po, segments):
    d = copy.deepcopy(d); d["profile"] = "battle-scene-" + scene
    d["overrides"] = {"parties": {"player": pp, "opponent": po}}
    d["trace"] = {"segments": segments}
    return d
fill = lambda sp, lv, mv: [mon(sp, lv, [mv])] * 2
turn = lambda wait, *nav: [seg(2, "A"), seg(18)] + [x for b in nav for x in (seg(2, b), seg(10))] + [seg(2, "A"), seg(wait)]
labs = {}
for scene in ("on", "off"):
    # player wisher: moves [Sandstorm, SonicBoom, SonicBoom, Wish]
    segs = turn(1500) + turn(1300, "RIGHT") + turn(1300) + turn(1300) + turn(2000, "DOWN") + turn(2600, "LEFT")
    labs[f"tvo1-sep-{scene}"] = finish(BASE, scene, [mon(SNORLAX, 50, [SANDSTORM, SEISMIC_TOSS, SEISMIC_TOSS, WISH])] + fill(RATTATA, 50, 2), [mon(CHANSEY, 50, [HARDEN])] + fill(RATTATA, 50, HARDEN), segs)
    # tvo1-sept: as sep, but turn 2 is Toxic (the foe's poison tick follows the Sandstorm-ends print in turn 5's end turn: a ROM SE row after the print)
    segs = turn(1500) + turn(1500, "RIGHT") + turn(1300, "DOWN", "LEFT") + turn(1300) + turn(2000, "RIGHT") + turn(2600, "LEFT")
    labs[f"tvo1-sept-{scene}"] = finish(BASE, scene, [mon(SNORLAX, 50, [SANDSTORM, TOXIC, SEISMIC_TOSS, WISH])] + fill(RATTATA, 50, 2), [mon(CHANSEY, 50, [HARDEN])] + fill(RATTATA, 50, HARDEN), segs)
for n, d in labs.items():
    json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
print("\n".join(labs))
