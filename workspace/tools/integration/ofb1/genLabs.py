#!/usr/bin/env python3
"""ofb1: Scene OFF stat-raise berry (BattleScript_BerryStatRaiseEnd2: Pausex20 before the raise) after a Sandstorm tick that takes the carrier to its pinch HP. Run from workspace/.
Carrier Rattata L25 (max hp 57, pinch 14, Sandstorm tick 3) holds Liechi / Salac / Petaya (items 168 / 170 / 171; Ganlon / Apicot are barriered in the end-turn reducer: no Factory carrier).
  ofb1-swp-{berry}-{scene}: the carrier is the player. Player [Sandstorm, ...]; foe Rattata L50 Dragon Rage (40): turn 1 hit leaves 17, the end-turn tick (3) takes it to 14 -> the berry.
  ofb1-sb{f,p}-{berry}-{scene}: the carrier is the foe / the player, the other side holds a Shell Bell (the heal row before the berry): see the comment below.
  ofb1-swf-{berry}-{scene}: the carrier is the foe (single move Splash). Player Rattata L38 [Sandstorm, Seismic Toss]: turn 1 Sandstorm (tick -> 54), turn 2 Seismic Toss 38 leaves 16, the tick -> 13 -> the berry."""
import json, copy
BASE = json.load(open("tools/battle-lab/wsh1-wish-on.json"))
IVS = dict(hp=31, attack=31, defense=31, speed=31, spAttack=31, spDefense=31)
EVS = dict(hp=0, attack=0, defense=0, speed=0, spAttack=0, spDefense=0)
def mon(species, level, moves, item=0):
    moves = (list(moves) * 4)[:4] if len(moves) < 4 else list(moves)
    return dict(species=species, level=level, nature=0, ivs=IVS, evs=EVS, moves=moves, ppUps=[0, 0, 0, 0], item=item, abilitySlot=0)
RATTATA = 19
SANDSTORM, DRAGONRAGE, SEISMIC, SPLASH = 201, 82, 69, 150
SHELL_BELL = 219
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
        # Scene ON (ofb2): Dragon Rage's own hit SE 13 is +2 on the ROM (pmc2), so the ON swp foe is a L40 Seismic Toss (40 damage); the ON swf foe has no Splash body adapter, so it plays Growl.
        foe_swp = [mon(RATTATA, 40, [SEISMIC])] + fill(40, SEISMIC) if scene == "on" else [mon(RATTATA, 50, [DRAGONRAGE])] + fill(50, DRAGONRAGE)
        foe_swf_move = SEISMIC if scene == "on" else SPLASH
        labs[f"ofb1-swp-{name}-{scene}"] = finish(scene, [mon(RATTATA, 25, [SANDSTORM], item)] + fill(25, SANDSTORM), foe_swp,
            [seg(2, "A"), seg(18), seg(2, "A"), seg(1900)])
        labs[f"ofb1-swf-{name}-{scene}"] = finish(scene, [mon(RATTATA, 38, [SANDSTORM, SEISMIC, SEISMIC, SEISMIC])] + fill(38, SEISMIC), [mon(RATTATA, 25, [foe_swf_move], item)] + fill(25, foe_swf_move),
            [seg(2, "A"), seg(18), seg(2, "A"), seg(1500), seg(2, "A"), seg(18), seg(2, "RIGHT"), seg(10), seg(2, "A"), seg(1900)])
        # Shell Bell attacker (L15, hurt first by the faster L20 foe) whose Dragon Rage 40 takes the L20 carrier (48 hp, pinch 12) to 8: the Shell Bell heal (5) is the hp row before the berry.
        labs[f"ofb1-sbf-{name}-{scene}"] = finish(scene, [mon(RATTATA, 15, [DRAGONRAGE], SHELL_BELL)] + fill(15, DRAGONRAGE), [mon(RATTATA, 20, [SEISMIC], item)] + fill(20, SEISMIC),
            [seg(2, "A"), seg(18), seg(2, "A"), seg(1900)])
        labs[f"ofb1-sbp-{name}-{scene}"] = finish(scene, [mon(RATTATA, 20, [SEISMIC], item)] + fill(20, SEISMIC), [mon(RATTATA, 15, [DRAGONRAGE], SHELL_BELL)] + fill(15, DRAGONRAGE),
            [seg(2, "A"), seg(18), seg(2, "A"), seg(1900)])
for n, d in labs.items():
    json.dump(d, open(f"tools/battle-lab/{n}.json", "w"), indent=1)
print("\n".join(labs))
