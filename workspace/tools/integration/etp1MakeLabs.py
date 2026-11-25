#!/usr/bin/env python3
"""etp1: write the end-turn print labs (tools/battle-lab/etp1-*-{on,off}.json): a Rattata (Gastly for Curse) user and a Rattata / Chansey target, from
wtl1-rain-player-on.json. Per scenario: user moves (slot order), target level / species / item, number of turns, and the per-turn slot to press.
usage: etp1MakeLabs.py [name ...]"""
import json
import sys
from pathlib import Path

LAB = Path(__file__).parent.parent / "battle-lab"
base_on = json.load(open(LAB / "wtl1-rain-player-on.json"))
IV = {k: 31 for k in ("hp", "attack", "defense", "speed", "spAttack", "spDefense")}
EV = {k: 0 for k in IV}


def mon(species, level, moves, item=0):
    return {"species": species, "level": level, "nature": 0, "ivs": IV, "evs": EV, "moves": (moves + [moves[0]] * 4)[:4], "ppUps": [0] * 4, "item": item, "abilitySlot": 0}


# name: (user species, user level, user moves, user item, target species, target level, target moves, target item, slot per turn)
S = {
    "sandstorm": (19, 50, [201], 0, 19, 12, [69], 0, [0]),
    "hail": (19, 50, [258], 0, 19, 12, [69], 0, [0]),
    "sun": (19, 50, [241], 0, 19, 12, [69], 0, [0]),
    "sandstorm5": (19, 50, [201], 0, 19, 12, [69], 0, [0] * 5),
    "hail5": (19, 50, [258], 0, 19, 12, [69], 0, [0] * 5),
    "sun5": (19, 50, [241], 0, 19, 12, [69], 0, [0] * 5),
    "rain5": (19, 50, [240], 0, 19, 12, [69], 0, [0] * 5),
    "leechseed": (19, 50, [73], 0, 19, 12, [69], 0, [0]),
    "leechseed2": (19, 50, [73], 0, 19, 12, [69], 0, [0, 0]),
    "leechseedc": (19, 50, [73], 0, 113, 50, [69], 0, [0]),
    "ingrain": (19, 50, [275], 0, 19, 12, [69], 0, [0]),
    "leftovers": (19, 50, [69], 200, 113, 50, [69], 0, [0, 0]),
    "shellbell": (19, 50, [69], 219, 113, 50, [69], 0, [0]),
    "curse": (92, 50, [174], 0, 19, 12, [247], 0, [0] * 3),
    "perish": (19, 50, [195], 0, 19, 12, [69], 0, [0] * 4),
    "futuresight": (19, 50, [248], 0, 19, 12, [69], 0, [0] * 3),
    "wish": (19, 50, [273], 0, 19, 12, [69], 0, [0] * 2),
    "uproar": (19, 50, [253], 0, 113, 50, [69], 0, [0] * 2),
    "taunt": (19, 50, [269], 0, 19, 12, [69], 0, [0] * 3),
    "disable": (19, 50, [50], 0, 19, 12, [69], 0, [0] * 6),
    "encore": (19, 50, [227], 0, 19, 12, [69], 0, [0] * 6),
    "toxic": (19, 50, [92], 0, 19, 12, [69], 0, [0]),
    "willowisp": (19, 50, [261], 0, 19, 12, [69], 0, [0]),
    "poison": (19, 50, [92], 0, 19, 12, [69], 0, [0]),
    "toxic3": (19, 50, [92], 0, 19, 12, [69], 0, [0] * 3),
    "willowisp3": (19, 50, [261], 0, 19, 12, [69], 0, [0] * 3),
    "wrap": (19, 50, [35], 0, 113, 50, [69], 0, [0, 0, 0]),
    "firespin": (19, 50, [83], 0, 113, 50, [69], 0, [0, 0, 0]),
    "whirlpool": (19, 50, [250], 0, 113, 50, [69], 0, [0, 0, 0]),
    "twave": (19, 50, [86], 0, 19, 12, [69], 0, [0]),
    "roar": (19, 50, [201, 46], 0, 19, 12, [69], 0, [0, 2]),
    "whirlwind": (19, 50, [201, 18], 0, 19, 12, [69], 0, [0, 2]),
    "spore": (19, 50, [147], 0, 19, 12, [69], 0, [0]),
    # etp3: a Sandshrew (immune) user moves first, so the first damaging-weather pass is skipped; screens expiring on turn 5
    "sandstormu3": (27, 50, [201], 0, 19, 12, [69], 0, [0] * 3),
    "lightscreen6": (19, 50, [113], 0, 19, 12, [69], 0, [0] * 6),
    "reflect6": (19, 50, [115], 0, 19, 12, [69], 0, [0] * 6),
    # a foe's Leech Seed drain follows the side-status wear-off print in the same end turn
    "lightscreenls6": (19, 50, [113], 0, 19, 12, [73], 0, [0] * 6),
    "reflectls6": (19, 50, [115], 0, 19, 12, [73], 0, [0] * 6),
    # sep1: the foe's Recover (it is seeded, so damaged) followed by the end-turn drain
    "recoverls4": (19, 50, [73], 0, 19, 12, [105], 0, [0] * 4),
    # rcv1: the foe's restore-HP move after the drain damaged it (turn 2): hp -> "regained health" print
    "slackoffls2": (19, 50, [73], 0, 19, 12, [303], 0, [0] * 2),
    # ldw1: a seeded foe's weather move (first turn sets it, every end turn ticks the weather and then drains)
    "sunls3": (19, 50, [73], 0, 19, 12, [241], 0, [0] * 3),
    "haills3": (19, 50, [73], 0, 19, 12, [258], 0, [0] * 3),
    "sandls3": (19, 50, [73], 0, 19, 12, [201], 0, [0] * 3),
    # ldw1: the foe is KOed on turn 2 and replaced; the seeded player's drain follows the foe's send-in
    "foesendls2": (19, 50, [106, 69], 0, 19, 12, [73], 0, [0, 1]),
    # ldw2: the same with an immune battler (Sandshrew / Snorunt): p = the seeding player immune, f = the seeded foe immune, b = both
    "sandls3p": (27, 50, [73], 0, 19, 12, [201], 0, [0] * 3),
    "sandls3f": (19, 50, [73], 0, 27, 12, [201], 0, [0] * 3),
    "sandls3b": (27, 50, [73], 0, 27, 12, [201], 0, [0] * 3),
    # a long weather bar (Chansey): the hit SE has ended before the script's exec row, so only the undamaged trailing iteration (6 rows) is left
    "sandls3fc": (113, 50, [73], 0, 27, 12, [201], 0, [0] * 3),
    "haills3p": (346, 50, [73], 0, 19, 12, [258], 0, [0] * 3),
    "haills3f": (19, 50, [73], 0, 346, 12, [258], 0, [0] * 3),
    "haills3b": (346, 50, [73], 0, 346, 12, [258], 0, [0] * 3),
    # ptc2: a side condition wears off (Reflect turn 5, Safeguard cast on turn 1 ends turn 5 (the Toxic / wisp the player casts on turn 2 poisons the foe)) on the turn a poisoned / burned battler takes its tick
    "reflecttox5": (19, 50, [115], 0, 19, 12, [92], 0, [0] * 5),
    "reflectwisp5": (19, 50, [115], 0, 19, 12, [261], 0, [0] * 5),
    "safeguardtox5": (19, 50, [219, 92], 0, 113, 50, [106], 0, [0, 1, 0, 0, 0]),
    "safeguardwisp5": (19, 50, [219, 261], 0, 113, 50, [106], 0, [0, 1, 0, 0, 0]),
    # ptc2: the foe's Reflect wears off (end of turn 5) before the weather the player set on turn 1 ends / ticks; "ls" = the player also seeds the foe on turn 2 (the drain follows)
    "reflectsun5": (19, 50, [241], 0, 19, 12, [115], 0, [0] * 5),
    "reflectsunls5": (19, 50, [241, 73], 0, 19, 12, [115], 0, [0, 1, 0, 0, 0]),
    "reflectrain5": (19, 50, [240], 0, 19, 12, [115], 0, [0] * 5),
    "reflectsand5": (19, 50, [201], 0, 19, 12, [115], 0, [0] * 5),
    "reflectsandls5": (19, 50, [201, 73], 0, 19, 12, [115], 0, [0, 1, 0, 0, 0]),
    "morningsunls2": (19, 50, [73], 0, 19, 12, [234], 0, [0] * 2),
    "synthesisls2": (19, 50, [73], 0, 19, 12, [235], 0, [0] * 2),
    "moonlightls2": (19, 50, [73], 0, 19, 12, [236], 0, [0] * 2),
    "softboiledls2": (19, 50, [73], 0, 19, 12, [135], 0, [0] * 2),
    "milkdrinkls2": (19, 50, [73], 0, 19, 12, [208], 0, [0] * 2),
    # fkt1: a 1-HP Shedinja foe is KOed by the first end-turn tick (drain / poison / sandstorm; "first" = Lv100 so the foe is first in the turn order), then replaced
    "kols": (19, 50, [73], 0, 303, 5, [33], 0, [0]),
    "kotoxic": (19, 50, [92], 0, 303, 5, [33], 0, [0]),
    "kosand": (19, 50, [201], 0, 303, 5, [33], 0, [0]),
    "kosandfirst": (74, 50, [201], 0, 303, 100, [150], 0, [0]),
    # sdt1: the player sets Sandstorm (turn 1) then Dig (turn 2 charge, turn 3 strike: no menu) / a plain move (control); the foe is an L12 Snorlax with four Seismic Toss, so no AI choice is needed
    "digsand": (19, 50, [201, 91], 0, 143, 12, [69], 0, [0, 1]),
    "plainsand": (19, 50, [201, 69], 0, 143, 12, [69], 0, [0, 1]),
    # sdt1: an L20 Skarmory (Steel / Flying: immune to the sandstorm and to Dig) so the Dig user is the only battler the weather could hit, and it is underground on the charge turn
    "digsandimm": (19, 50, [201, 91], 0, 227, 20, [69], 0, [0, 1]),
    "plainsandimm": (19, 50, [201, 69], 0, 227, 20, [69], 0, [0, 1]),
    # sdt1 (the T2 s8108 shape): the Sandshrew (immune) player casts Sandstorm, then Light Screen; the foe, slower, has four Dig slots (charge, strike, charge, strike), so no AI choice is needed
    "foedig": (27, 50, [201, 113], 0, 19, 12, [91], 0, [0, 1, 1, 1]),
    "foefly": (27, 50, [201, 113], 0, 19, 12, [19], 0, [0, 1, 1, 1]),
    "foebounce": (27, 50, [201, 113], 0, 19, 12, [340], 0, [0, 1, 1, 1]),
    "foeplain": (27, 50, [201, 113], 0, 19, 12, [69], 0, [0, 1, 1, 1]),
    # sdt1 (T2 s2741 d9): the foe is KOed on turn 2 and replaced, then the weather ticks (hail 10-SE animation / sandstorm)
    "hailko": (19, 50, [258, 69], 0, 19, 12, [69], 0, [0, 1]),
    "sandko": (19, 50, [201, 69], 0, 19, 12, [69], 0, [0, 1]),
    # ctp1: the Curse / Nightmare end-turn tick without the Shadow Ball foe's hit-timing carry (etp1-curse): the foe's only move is Seismic Toss / Splash
    "cursest": (92, 50, [174], 0, 19, 12, [69], 0, [0] * 3),
    "foecurse": (19, 12, [69], 0, 92, 50, [174], 0, [0] * 3),
    # ctp1: Spore (turn 1) then Nightmare (turns 2-3); the ROM lab's seed decides the sleep length (seeds 2 / 4 / 6 reach a Nightmare tick)
    "nmare2": (19, 50, [147, 171], 0, 19, 12, [69], 0, [0, 1, 1]),
    "nmare4": (19, 50, [147, 171], 0, 19, 12, [69], 0, [0, 1, 1]),
    "nmare6": (19, 50, [147, 171], 0, 19, 12, [69], 0, [0, 1, 1]),
}
CTP1 = {"cursest", "foecurse", "nmare2", "nmare4", "nmare6"}
LAB_SEED = {"nmare2": 2, "nmare4": 4, "nmare6": 6}
SDT1 = {"foefly", "foebounce", "digsand", "plainsand", "digsandimm", "plainsandimm", "foedig", "foeplain", "hailko", "sandko"}
KOTURN = {"foesendls2", "hailko", "sandko"}
ETP3 = {"reflectsun5", "reflectsunls5", "reflectrain5", "reflectsand5", "reflectsandls5", "reflecttox5", "reflectwisp5", "safeguardtox5", "safeguardwisp5", "sandstormu3", "lightscreen6", "reflect6", "lightscreenls6", "reflectls6", "recoverls4", "sunls3", "haills3", "sandls3", "foesendls2", "sandls3p", "sandls3f", "sandls3b", "sandls3fc", "haills3p", "haills3f", "haills3b", "slackoffls2", "morningsunls2", "synthesisls2", "moonlightls2", "softboiledls2", "milkdrinkls2"}
FKT1 = {"kols", "kotoxic", "kosand", "kosandfirst"}
want = sys.argv[1:] or list(S)
for name in want:
    us, ul, um, ui, ts, tl, tm, ti, slots = S[name]
    for scene in ("on", "off"):
        lab = json.loads(json.dumps(base_on))
        lab["profile"] = f"battle-scene-{scene}"
        if name in LAB_SEED:
            lab["seed"] = LAB_SEED[name]
        lab["overrides"]["parties"] = {"player": [mon(us, ul, um, ui)] * 3, "opponent": [mon(ts, tl, tm, ti)] * 3}
        seg = []
        for slot in slots:
            if slot and seg:
                seg[-1]["frames"] += 600
            seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 18, "buttons": []}]
            if slot:
                seg += [{"frames": 2, "buttons": ["RIGHT"]}, {"frames": 10, "buttons": []}]
            if slot == 2:
                seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 700, "buttons": []}, {"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
            else:
                seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 1100, "buttons": []}]
        if name in KOTURN or name in FKT1:  # the KO turn: the faint box waits for A presses (swt1-foe-faint-poison's tail)
            seg[-1]["frames"] = (650 if scene == "on" else 900) if name in ("kosand", "kosandfirst") else 400
            for _ in range(6):
                seg += [{"frames": 2, "buttons": ["A"]}, {"frames": 120, "buttons": []}]
            seg += [{"frames": 1200, "buttons": []}]
        if name in SDT1 and name not in KOTURN:
            seg[-1]["frames"] = 2400
        lab["trace"]["segments"] = seg
        json.dump(lab, open(LAB / f"{'ctp1' if name in CTP1 else 'sdt1' if name in SDT1 else 'fkt1' if name in FKT1 else 'etp3' if name in ETP3 else 'etp1'}-{name}-{scene}.json", "w"))
    print(("ctp1-" if name in CTP1 else "sdt1-" if name in SDT1 else "fkt1-" if name in FKT1 else "etp3-" if name in ETP3 else "etp1-") + name)
