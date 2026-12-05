#!/usr/bin/env python3
"""bsr3: Scene OFF stat berry (BattleScript_BerryStatRaiseEnd2: Pausex20 before the raise) after a White Herb restore / a Wish heal. Run from workspace/ -> tools/battle-lab/bsr3-*.json.
  bsr3-wh-{scene}: foe Alakazam L50 holds White Herb [Overheat]; the player Rattata L50 holds Petaya [Endure]: Overheat's SAtkDown2, White Herb, then the player's Petaya (T2O 9300 d7 shape).
  bsr3-whhit-{scene}: the foe's Overheat + White Herb, then the player's Earthquake (T2N 3937 d0 shape: the next action's head after the OFF held-item print).
  bsr3-sbell-{scene}: the foe's Seismic Toss, then the player's Shell Bell Icy Wind: StatDown print -> MoveEnd -> ItemHealHP_Ret (T2L 8996 d10 shape).
  bsr3-wish-{berry}-{scene}: player Rattata L43 [Wish, Seismic Toss]: turn 1 Wish, turn 2 Seismic Toss (foe 57 -> 14 = pinch), the Wish heal print, then the foe's berry (T2M 8103 d12 shape); the foe's Seismic Toss hurts the player so the Wish heals for real."""
import json, copy
BASE = json.load(open("tools/battle-lab/wsh1-wish-on.json"))
IVS = dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31)
EVS = dict(hp=0, attack=0, defense=0, speed=0, spAttack=0, spDefense=0)
def mon(species, level, moves, item=0):
    moves = (list(moves) * 4)[:4] if len(moves) < 4 else list(moves)
    return dict(species=species, level=level, nature=0, ivs=IVS, evs=EVS, moves=moves, ppUps=[0, 0, 0, 0], item=item, abilitySlot=0)
RATTATA, ALAKAZAM, SNORLAX = 19, 65, 143
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
def finish(scene, player, opp, segments):
    d = copy.deepcopy(BASE); d["profile"] = "battle-scene-" + scene
    d["overrides"] = {"parties": {"player": player, "opponent": opp}}; d["trace"] = {"segments": segments}
    return d
fill = lambda lv, mv: [mon(RATTATA, lv, [mv])] * 2
EARTHQUAKE = 89
ICY_WIND, SHELL_BELL = 196, 219
OVERHEAT, ENDURE, WISH, SEISMIC, SPLASH, GROWL = 315, 203, 273, 69, 150, 45
WHITE_HERB, PETAYA, LIECHI = 180, 171, 168
labs = {}
for scene in ("off", "on"):
    labs[f"bsr3-wh-{scene}"] = finish(scene, [mon(RATTATA, 50, [ENDURE], PETAYA)] + fill(50, ENDURE), [mon(ALAKAZAM, 50, [OVERHEAT], WHITE_HERB)] + fill(50, OVERHEAT),
        [seg(2, "A"), seg(18), seg(2, "A"), seg(1900)])
    labs[f"bsr3-whhit-{scene}"] = finish(scene, [mon(SNORLAX, 60, [EARTHQUAKE])] + fill(60, EARTHQUAKE), [mon(ALAKAZAM, 50, [OVERHEAT], WHITE_HERB)] + fill(50, OVERHEAT),
        [seg(2, "A"), seg(18), seg(2, "A"), seg(1900)])
    labs[f"bsr3-sbell-{scene}"] = finish(scene, [mon(RATTATA, 50, [ICY_WIND], SHELL_BELL)] + fill(50, ICY_WIND), [mon(ALAKAZAM, 50, [SEISMIC])] + fill(50, SEISMIC),
        [seg(2, "A"), seg(18), seg(2, "A"), seg(1900)])
    for name, item in (("petaya", PETAYA), ("liechi", LIECHI)):
        foe = SEISMIC
        labs[f"bsr3-wish-{name}-{scene}"] = finish(scene, [mon(RATTATA, 43, [WISH, SEISMIC, SEISMIC, SEISMIC])] + fill(43, SEISMIC), [mon(RATTATA, 25, [foe], item)] + fill(25, foe),
            [seg(2, "A"), seg(18), seg(2, "A"), seg(1500), seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(10), seg(2, "A"), seg(1900)])
if __name__ == "__main__":
    for n, d in labs.items():
        json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
    print(" ".join(labs))
