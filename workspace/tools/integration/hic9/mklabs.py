#!/usr/bin/env python3
"""hic9 labs (tools/battle-lab/hic9-*-{on,off}.json), from wtl1-rain-player-on.json like hic6/mklabs.py.
para-plr / para-foe: the slower Snorlax's Body Slam (secondary Paralysis, the turn's last move) paralyses the faster Leftovers holder (Chansey), whose end-turn heal follows the
paralysis status icon (T2G s5663 d40 / s9420 d6).
fly-plr / fly-foe: the faster Belly Drum holder (Raticate, Leftovers) heals at the end of the turn in which the slower mon (Pidgeot) only charged Fly (T2N s3937 d13, T2Q s4333 d26).
wrap-plr / wrap-foe: the slower Chansey (Wrap user, Sitrus Berry, max HP 325) Wraps the faster level-100 Tentacool; its Seismic Toss (100) takes the Chansey to 125 (below half) before its own move on turn 2,
so the berry waits for the end of the turn: the Wrap tick on the Tentacool (BattleScript_WrapTurnDmg -> DoTurnDmg -> DoTurnDmgEnd), then the berry (ItemHealHP_RemoveItem) (T2M s1698 d13, T2Q s1921 d28).
herb-plr / herb-foe: the slower Flareon's Overheat (SAtkDown2, the turn's last move) with a White Herb hits the faster Sitrus Berry Machamp below half: BattleScript_WhiteHerbRet, then the end-of-turn berry (ENDTURN_ITEMS1, ItemHealHP_RemoveItem) right after MoveEnd (T2O s9300 d7, T2J s4649 d0).
curse-plr: Snorlax (speed 252 not needed) Swords Dance x3 and Iron Defense x3 (+6 / +6), then Curse (Speed -1, 'Attack won't go higher', 'Defense won't go higher') (T2Q s8373 d16 / d20 / d23).
usage: mklabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0, speed=0, slot=0, hp=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": {**EV, "speed": speed, "hp": hp}, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": slot}


LEFTOVERS, SITRUS, WHITE_HERB = 200, 142, 180
S = {
    "para-plr": dict(player=[mon(113, 50, [69], LEFTOVERS, 252)] * 3, opp=[mon(143, 50, [34])] * 3, turns=4),
    "para-foe": dict(player=[mon(143, 50, [34])] * 3, opp=[mon(113, 50, [69], LEFTOVERS, 252)] * 3, turns=4),
    "fly-plr": dict(player=[mon(19, 50, [187], LEFTOVERS, 252)] * 3, opp=[mon(18, 50, [19])] * 3, turns=1),
    "fly-foe": dict(player=[mon(18, 50, [19])] * 3, opp=[mon(19, 50, [187], LEFTOVERS, 252)] * 3, turns=1),
    "herb-plr": dict(player=[mon(136, 50, [315], WHITE_HERB)] * 3, opp=[mon(68, 50, [69], SITRUS, 252)] * 3, turns=1),
    "herb-foe": dict(player=[mon(68, 50, [69], SITRUS, 252)] * 3, opp=[mon(136, 50, [315], WHITE_HERB)] * 3, turns=1),
    "curse-plr": dict(player=[mon(143, 50, [14, 334, 174, 116])] * 3, opp=[mon(113, 100, [116])] * 3, turns=7, picks=[[], [], [], ["RIGHT"], ["RIGHT"], ["RIGHT"], ["DOWN", "LEFT"]]),
    "sdmax-plr": dict(player=[mon(143, 50, [14, 334, 174, 116])] * 3, opp=[mon(113, 100, [116])] * 3, turns=5, picks=[[]] * 5),
    "ingr-plr": dict(player=[mon(113, 50, [275, 116], SITRUS)] * 3, opp=[mon(72, 100, [69])] * 3, turns=3, picks=[[], ["RIGHT"], ["RIGHT"]]),
    "ingr-foe": dict(player=[mon(72, 100, [69])] * 3, opp=[mon(113, 50, [275, 116], SITRUS)] * 3, turns=3, picks=[[], [], []]),
    "wrap-plr": dict(player=[mon(113, 50, [35], SITRUS)] * 3, opp=[mon(72, 100, [69])] * 3, turns=2),
    "wrap-foe": dict(player=[mon(72, 100, [69])] * 3, opp=[mon(113, 50, [35], SITRUS)] * 3, turns=2),
}
want = sys.argv[1:] or list(S)
for name in want:
    s = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        lab["overrides"]["parties"] = {"player": s["player"], "opponent": s["opp"]}
        seg = []
        for turn in range(s["turns"]):
            pick = s["picks"][turn] if "picks" in s else (["RIGHT"] if turn == s.get("last_slot") else [])
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            for button in pick:
                seg += [{"frames": 2, "buttons": [button]}, {"frames": 10, "buttons": []}]
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        seg[-1]["frames"] = 1500
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"hic9-{name}-{scene}.json", "w"))
    print("hic9-" + name)
