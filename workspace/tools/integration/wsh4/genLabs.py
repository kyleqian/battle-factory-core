#!/usr/bin/env python3
"""wsh4: generate the Wish-heal lab matrix into tools/battle-lab/ (run from workspace/). Fixed-damage moves (Seismic Toss 69 = the attacker's level, Sonic Boom 49 = 20, Dragon Rage 82 = 40) set the hit's hp-bar length exactly (ROM bar rows = damage + 1 while max hp >= 48), so no damage matching is needed.
Names (each -on / -off):
  wsh4-p{L} / wsh4-f{L}: the wisher (p = player, f = foe, Rattata L50, Wish x4) is hit by a Seismic Toss of an attacker of level L on the heal turn (the hit target is the wisher).
  wsh4-x{20|40|50}: player Snorlax L50 [Wish, move, move, move] vs a faster foe Raticate L50 Seismic Toss: turn 1 Wish, turn 2 the player's Sonic Boom (20) / Dragon Rage (40) / Seismic Toss (50) hits the FOE last, then the Wish heals the player (the last hit's target is not the wisher).
  wsh4-s{20|50}: as x, with a Sandstorm turn first (player [Sandstorm, Wish, move, move]): turn 1 Sandstorm, turn 2 Wish, turn 3 the player's Sonic Boom / Seismic Toss; the heal is followed by a Sandstorm tick in the same end turn (ENDTURN_WISH, then ENDTURN_SANDSTORM)."""
import json, copy
BASE = json.load(open("tools/battle-lab/wsh1-wish-on.json"))
IVS = dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31)
EVS = dict(hp=0, attack=0, defense=0, speed=0, spAttack=0, spDefense=0)
def mon(species, level, moves):
    moves = (list(moves) * 4)[:4] if len(moves) < 4 else list(moves)
    return dict(species=species, level=level, nature=0, ivs=IVS, evs=EVS, moves=moves, ppUps=[0, 0, 0, 0], item=0, abilitySlot=0)
RATTATA, RATICATE, SNORLAX = 19, 20, 143
WISH, SEISMIC, SONICBOOM, DRAGONRAGE, SANDSTORM, TACKLE = 273, 69, 49, 82, 201, 33
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
def finish(d, scene, party_player, party_opp, segments=None):
    d = copy.deepcopy(d); d["profile"] = "battle-scene-" + scene
    d["overrides"] = {"parties": {"player": party_player, "opponent": party_opp}}
    if segments: d["trace"] = {"segments": segments}
    return d
fill = lambda sp, lv, mv: [mon(sp, lv, [mv])] * 2
labs = {}
for scene in ("on", "off"):
    for L in (12, 20, 24, 28, 29, 50):
        labs[f"wsh4-p{L}-{scene}"] = finish(BASE, scene, [mon(RATTATA, 50, [WISH])] + fill(RATTATA, 50, 2), [mon(RATTATA, L, [SEISMIC])] + fill(RATTATA, 50, SEISMIC))
    for L in (12, 28, 50):
        labs[f"wsh4-f{L}-{scene}"] = finish(BASE, scene, [mon(RATTATA, L, [SEISMIC])] + fill(RATTATA, 50, SEISMIC), [mon(RATTATA, 50, [WISH])] + fill(RATTATA, 50, 2))
    for tag, mv in (("20", SONICBOOM), ("40", DRAGONRAGE), ("50", SEISMIC)):
        labs[f"wsh4-x{tag}-{scene}"] = finish(BASE, scene, [mon(SNORLAX, 50, [WISH, mv, mv, mv])] + fill(RATTATA, 50, 2), [mon(RATICATE, 50, [SEISMIC])] + fill(RATTATA, 50, SEISMIC),
            [seg(2, "A"), seg(18), seg(2, "A"), seg(700), seg(2, "A"), seg(18), seg(2, "DOWN"), seg(10), seg(2, "A"), seg(1800)])
    for tag, mv in (("20", SONICBOOM), ("50", SEISMIC)):
        labs[f"wsh4-s{tag}-{scene}"] = finish(BASE, scene, [mon(SNORLAX, 50, [SANDSTORM, WISH, mv, mv])] + fill(RATTATA, 50, 2), [mon(RATICATE, 50, [SEISMIC])] + fill(RATTATA, 50, SEISMIC),
            [seg(2, "A"), seg(18), seg(2, "A"), seg(1900), seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(10), seg(2, "A"), seg(1300),
             seg(2, "A"), seg(18), seg(2, "DOWN"), seg(10), seg(2, "A"), seg(2600)])
for n, d in labs.items():
    json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
print("\n".join(labs))
