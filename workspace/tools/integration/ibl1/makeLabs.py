#!/usr/bin/env python3
"""ibl1 labs: the player's locked Ice Ball (301) / Rollout (205) chain with a weather / damaging foe (T2M s4963 d0: +4 rows per locked turn in Scene ON).
Same damage-matchable shape as rsl2 (a level-5 Rattata locker against a level-100 target) but the target uses RAIN (Rain Dance, weather tick at every turn end) or SUN (Sunny Day, 241).
usage: makeLabs.py  (run from workspace/; writes tools/battle-lab/ibl1-*-{on,off}.json)"""
import copy
import json
from pathlib import Path

LAB = Path(__file__).resolve().parent.parent.parent / "battle-lab"
base = json.load(open(LAB / "pic7-player-faint-send-in-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
IV0 = {k: 0 for k in IV}
EV = {k: 0 for k in IV}
EVSPE = dict(EV, speed=252)


def lmon(species, level, move, nature=0, ivs=IV, evs=EV):
    return {"species": species, "level": level, "nature": nature, "ivs": ivs, "evs": evs, "moves": [move] * 4, "ppUps": [0] * 4, "item": 0, "abilitySlot": 0}


def lab(profile, player, opponent, tr):
    d = copy.deepcopy(base)
    d["profile"] = profile
    d["overrides"]["parties"] = {"player": player, "opponent": opponent}
    d["trace"] = tr
    return d


def put(name, d):
    (LAB / f"ibl1-{name}.json").write_text(json.dumps(d) + "\n")


RAIN, SUN, WISH = 240, 241, 273
LOCK = {"ib": 301, "ro": 205}
for scene in ("on", "off"):
    prof = f"battle-scene-{scene}"
    for mname, mid in LOCK.items():
        fast = lmon(19, 5, mid, nature=10, evs=EVSPE)
        slow = lmon(19, 5, mid)
        for tag, locker, tgt_species, nature, ivs in (("a", fast, 213, 7, IV0), ("c", slow, 143, 0, IV)):
            for fname, fmove in (("rain", RAIN), ("sun", SUN), ("wish", WISH)):
                tgt = lmon(tgt_species, 100, fmove, nature=nature, ivs=ivs)
                segs = [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 2200, "buttons": []}]
                put(f"{mname}-{tag}-{fname}-{scene}", lab(prof, [locker] * 3, [tgt] * 3, {"segments": segs}))

