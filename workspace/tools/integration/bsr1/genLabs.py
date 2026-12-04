#!/usr/bin/env python3
"""bsr1: Scene OFF stat-raise berry (BattleScript_BerryStatRaiseEnd2: Pausex20 before the raise) after a Rain Dance tick with no hp bar. Run from workspace/.
Carrier Rattata L25 (max hp 57, pinch 14) holds Liechi / Salac / Petaya (168 / 170 / 171); the other side's Seismic Toss L43 (43 damage) takes it straight to 14.
  bsr1-rwf-{berry}-{scene}: the carrier is the foe (single move Splash). Player Rattata L43 [Rain Dance, Seismic Toss]: turn 1 Rain Dance, turn 2 Seismic Toss, the rain tick (continues) -> the berry.
  bsr1-rwe-{berry}-{scene}: the rain ENDS on the berry's turn (no "continues" animation). Player Rattata L14 [Rain Dance, Seismic Toss]: turn 1 Rain Dance, turns 2-5 Seismic Toss 14 (57 -> 15 after turn 4, -> 1 on turn 5 = the last rain turn).
  bsr1-dt5-{scene}: Double Team x5 (control: the ROM plays SE 239 every turn). bsr1-dts-{scene}: Substitute, then Double Team x2 behind it (the ROM skips the stats animation, no SE 239).
  bsr1-rwp-{berry}-{scene}: the carrier is the player [Rain Dance]; the L43 foe's Seismic Toss hits first, Rain Dance follows, the tick -> the berry."""
import json, copy
BASE = json.load(open("tools/battle-lab/wsh1-wish-on.json"))
IVS = dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31)
EVS = dict(hp=0, attack=0, defense=0, speed=0, spAttack=0, spDefense=0)
def mon(species, level, moves, item=0):
    moves = (list(moves) * 4)[:4] if len(moves) < 4 else list(moves)
    return dict(species=species, level=level, nature=0, ivs=IVS, evs=EVS, moves=moves, ppUps=[0, 0, 0, 0], item=item, abilitySlot=0)
RATTATA = 19
RAINDANCE, SEISMIC, SPLASH, GROWL = 240, 69, 150, 45
BERRIES = {"liechi": 168, "salac": 170, "petaya": 171}
def seg(frames, *buttons): return {"frames": frames, "buttons": list(buttons)}
def finish(scene, player, opp, segments):
    d = copy.deepcopy(BASE); d["profile"] = "battle-scene-" + scene
    d["overrides"] = {"parties": {"player": player, "opponent": opp}}; d["trace"] = {"segments": segments}
    return d
fill = lambda lv, mv: [mon(RATTATA, lv, [mv])] * 2
labs = {}
for scene in ("off", "on"):
    for name, item in BERRIES.items():
        foe_move = GROWL if scene == "on" else SPLASH
        labs[f"bsr1-rwf-{name}-{scene}"] = finish(scene, [mon(RATTATA, 43, [RAINDANCE, SEISMIC, SEISMIC, SEISMIC])] + fill(43, SEISMIC), [mon(RATTATA, 25, [foe_move], item)] + fill(25, foe_move),
            [seg(2, "A"), seg(18), seg(2, "A"), seg(1500), seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(10), seg(2, "A"), seg(1900)])
        labs[f"bsr1-rwp-{name}-{scene}"] = finish(scene, [mon(RATTATA, 25, [RAINDANCE], item)] + fill(25, RAINDANCE), [mon(RATTATA, 43, [SEISMIC])] + fill(43, SEISMIC),
            [seg(2, "A"), seg(18), seg(2, "A"), seg(1900)])
        if scene == "off":
            labs[f"bsr1-rwe-{name}-{scene}"] = finish(scene, [mon(RATTATA, 14, [RAINDANCE, SEISMIC, SEISMIC, SEISMIC])] + fill(14, SEISMIC), [mon(RATTATA, 25, [SPLASH], item)] + fill(25, SPLASH),
                [seg(2, "A"), seg(18), seg(2, "A"), seg(1200), seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(10), seg(2, "A"), seg(1200)]
                + [x for _ in range(2) for x in (seg(2, "A"), seg(18), seg(2, "A"), seg(1200))] + [seg(2, "A"), seg(18), seg(2, "A"), seg(1900)])
DOUBLETEAM = 104
for scene in ("off", "on"):
    foe_move = GROWL if scene == "on" else SPLASH
    labs[f"bsr1-dt5-{scene}"] = finish(scene, [mon(RATTATA, 50, [DOUBLETEAM])] + fill(50, DOUBLETEAM), [mon(RATTATA, 50, [foe_move])] + fill(50, foe_move),
        [x for _ in range(4) for x in (seg(2, "A"), seg(18), seg(2, "A"), seg(900))] + [seg(2, "A"), seg(18), seg(2, "A"), seg(900)])
    SUBSTITUTE = 164
    labs[f"bsr1-dts-{scene}"] = finish(scene, [mon(RATTATA, 50, [SUBSTITUTE, DOUBLETEAM])] + fill(50, DOUBLETEAM), [mon(RATTATA, 50, [foe_move])] + fill(50, foe_move),
        [seg(2, "A"), seg(18), seg(2, "A"), seg(900)] + [x for _ in range(2) for x in (seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(10), seg(2, "A"), seg(900))])
for n, d in labs.items():
    json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
print("\n".join(labs))
