#!/usr/bin/env python3
"""rcp11b labs (tools/battle-lab/rcp11-bsr-*-off.json), Scene OFF stat-berry raise (BerryStatRaiseEnd2) behind a non-bar predecessor.
 sun-{plr,foe}: from bsr1-rwp/rwf-liechi-off with Sunny Day (241) instead of Rain Dance (240): the berry after SunlightContinues's print.
 fnt-{plr,foe}: a Shedinja (1 HP, Ghost) lead on one side uses Seismic Toss (fastest) to drop a lvl 12 Liechi Rattata (HP 32) to 7; the Rattata's Bite (Dark, super effective) KOs the Shedinja,
   the replacement is sent out and the end-turn berry fires after BattleScript_FaintedMonEnd. fnt-foe needs a party-menu A press for the player's replacement.
usage: mklabsb.py"""
import json
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
MON = lambda sp, lv, moves, item=0: {"species": sp, "level": lv, "nature": 0, "ivs": dict.fromkeys(("hp", "attack", "defense", "speed", "spAttack", "spDefense"), 31), "evs": dict.fromkeys(("hp", "attack", "defense", "speed", "spAttack", "spDefense"), 0), "moves": moves, "ppUps": [0, 0, 0, 0], "item": item, "abilitySlot": 0}
A = lambda n=2: {"frames": n, "buttons": ["A"]}
W = lambda n: {"frames": n, "buttons": []}
for scene in ("off", "on"):
    for who, src in (("plr", "bsr1-rwp-liechi"), ("foe", "bsr1-rwf-liechi")):
        lab = json.load(open(LAB / f"{src}-off.json"))
        lab["profile"] = f"battle-scene-{scene}"
        for side in lab["overrides"]["parties"].values():
            for mon in side:
                mon["moves"] = [241 if m == 240 else m for m in mon["moves"]]
        json.dump(lab, open(LAB / f"rcp11-bsr-sun-{who}-{scene}.json", "w"))
        base = json.load(open(LAB / f"{src}-off.json"))
        lab = {k: v for k, v in base.items() if k not in ("overrides", "trace")}
        lab["profile"] = f"battle-scene-{scene}"
        shed = lambda: MON(303, 25, [69, 69, 69, 69])
        rat = lambda item=0: MON(19, 12, [44, 44, 44, 44], item)
        if who == "plr":
            parties = {"player": [rat(168), rat(), rat()], "opponent": [shed(), MON(19, 25, [69] * 4), MON(19, 25, [69] * 4)]}
            segs = [A(), W(18), A(), W(700)] + [A(), W(120)] * 14 + [W(900)]
        else:
            shed2 = MON(303, 25, [69, 69, 69, 69])
            parties = {"player": [shed2, MON(19, 25, [69] * 4), MON(19, 25, [69] * 4)], "opponent": [rat(168), rat(), rat()]}
            segs = [A(), W(18), A(), W(700)] + [A(), W(120)] * 14 + [W(900)]
        lab["overrides"] = {"parties": parties}
        lab["trace"] = {"segments": segs}
        json.dump(lab, open(LAB / f"rcp11-bsr-fnt-{who}-{scene}.json", "w"))
print("ok")
