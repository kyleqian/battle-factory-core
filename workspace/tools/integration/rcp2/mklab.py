#!/usr/bin/env python3
"""rcp2: write tools/battle-lab/rcp2-<kind>-<scene>.json (t2k26 lead 5, Facade as the SECOND action of a turn).
  kind: ko = player Farfetch'd (Stick, crit stage +2: a crit seed scan) Knock Off (foe Azumarill holds item 142) then Azumarill Facade (the T2W s2299 d10 shape);
        splash = player Splash (faster) then the foe's Facade (second action, no status);
        toxic / wisp / twave = a faster player Jolteon inflicts Toxic / Will-O-Wisp / Thunder Wave, then the foe Raticate's Facade (status-doubled power);
        kop = the foe's Farfetch'd (Stick) Knock Off knocks the player Azumarill's item (player-target animation), then the player's Facade;
        kofirst = the Facade user is faster: Facade first, then the Knock Off;
        dkp / tkp / fsp = (item b) the faster player Farfetch'd (Stick, crit stage +2) uses Double Kick / Triple Kick / Fury Swipes on the foe Venusaur (Giga Drain): crit seed scan, a non-final crit;
  usage: mklab.py KIND SCENE [SEED=1] [TURNS=1] [WAIT=900]"""
import json, sys
kind, scene = sys.argv[1], sys.argv[2]
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
turns = int(sys.argv[4]) if len(sys.argv) > 4 else 1
wait = int(sys.argv[5]) if len(sys.argv) > 5 else 900
base = json.load(open("tools/battle-lab/fcl1-facade-plr-on.json"))
ivs = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
evs = {k: 0 for k in ivs}
def mon(species, moves, **kw):
    return dict({"species": species, "level": 50, "nature": 0, "ivs": ivs, "evs": evs, "moves": moves, "ppUps": [0, 0, 0, 0], "item": 0, "abilitySlot": 0, "friendship": 70, "gender": "male", "shiny": False}, **kw)
FILL = [(1, 33), (4, 10)]
if kind in ("ko", "kofirst"):
    lead = mon(83, [282] * 4, abilitySlot=0, item=225)
    foe0 = mon(184, [263] * 4, abilitySlot=1, item=142)
    if kind == "kofirst":
        lead = mon(83, [282] * 4, abilitySlot=0, level=40, item=225)
elif kind in ("dkp", "tkp", "fsp"):
    lead = dict(mon(83, [{"dkp": 24, "tkp": 167, "fsp": 154}[kind]] * 4, item=225), evs=dict(evs, speed=252))
    foe0 = mon(3, [202] * 4)
elif kind == "kop":
    lead = mon(184, [263] * 4, abilitySlot=1, item=142, level=40)
    foe0 = mon(83, [282] * 4, abilitySlot=0, item=225)
elif kind == "splash":
    lead = mon(83, [150] * 4)
    foe0 = mon(184, [263] * 4, abilitySlot=1, item=142, level=40)
    lead["level"] = 50
else:
    mv = {"toxic": 92, "wisp": 261, "twave": 86}[kind]
    lead = mon(135, [mv] * 4)
    foe0 = mon(19, [263] * 4)
player = [lead] + [mon(s, [m] * 4) for s, m in FILL]
foe = [foe0] + [mon(s, [m] * 4) for s, m in FILL]
segs = []
for _ in range(turns):
    segs += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": wait, "buttons": []}]
lab = dict(base, profile="battle-scene-" + scene, seed=seed)
lab["overrides"] = {"parties": {"player": player, "opponent": foe}}
lab["trace"] = {"segments": segs}
name = f"rcp2-{kind}-{scene}" + (f"-s{seed}" if seed != 1 else "")
json.dump(lab, open(f"tools/battle-lab/{name}.json", "w"))
print(name)
